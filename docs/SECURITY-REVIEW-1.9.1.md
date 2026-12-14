# 安全与质量核查 · 1.9.1

核查时间：2026-12-14（HKT）
核查范围：`Prog-Tsunmi/python-course` 仓库、GitHub Pages 站点、Capacitor APK 构建链
基线提交：`646ae91`（Add CodeQL analysis workflow configuration）

## 一、结论摘要

| 维度 | 核查前 | 核查后 |
| --- | --- | --- |
| 依赖漏洞（生产） | 1 high（`tar@7.5.24`，经 `@capacitor/cli` 传递） | 0 |
| Dependabot 配置 | 无 | npm + github-actions 双生态 |
| 安全策略文件 | 无 | `SECURITY.md`（含边界声明与上报流程） |
| 工作流权限 | 顶层 `contents: write`，全部步骤共享 | 默认 `contents: read`，仅发布 job 提权 |
| action 引用方式 | tag（`@v4`/`@v5`，可被上游改动） | commit SHA 固定 |
| CodeQL 查询集 | 默认 | `security-extended` + 排除构建产物 |
| CI 质量门禁 | 无 | 内容/文案/语法 2 个 job，5 类检查 |
| i18n 键一致性 | en/fr/es/yue 键集合不一致（`节` 缺失于 fr/es，`節課程` 仅存于 yue） | 四语言完全一致，4198 键 |
| Android 备份面 | `allowBackup="true"` | `false` |

## 二、发现与处置

### 1. 依赖漏洞：`tar` ≤8.0.1（high，24 条 GHSA）

- 路径：`@capacitor/cli@7.6.11 → tar@7.5.24`。
- 判定：`tar` 7.x 全系列均在受影响区间，**没有**可用的 7.x 修复版本（7.5.24 已是最新 7.x）；
  `@capacitor/cli` 的依赖范围是 `^7.5.3`，故无法靠常规升级解决。
- 处置：在 `package.json` 增加 `"overrides": { "tar": "^8.1.8" }`，锁定到 8.1.8。
- 影响面：`tar` 只在 `npx cap add android` 解包模板时使用，属构建期、处理自有可信内容。
- 验证：`npm audit` → `found 0 vulnerabilities`；`npm ci` 可还原（93 包）；在临时工程跑 `npx cap add android` 成功；`patch-android.mjs` 正常执行。

### 2. 工作流权限过宽（P0）

- 原状：`android.yml` 顶层 `permissions: contents: write`，checkout、`npm ci`、SDK 安装、Gradle 构建全都拿着可写 token。
- 处置：拆成 `build`（`contents: read`）与 `release`（`contents: write`）两个 job；checkout 加 `persist-credentials: false`；版本号由 build job 通过 `outputs` 传给 release job，发布 job 不再需要 checkout。
- 附带：加 `concurrency` 防止重复排队；`[skip apk]` 判断加空值保护。

### 3. action 未固定版本（供应链）

- 6 个第三方 action 全部改为 40 位 commit SHA，注释保留人类可读版本号。
- 已逐个用 `git ls-remote --tags` 校验 SHA 与 tag 的真实对应关系（全部 OK）。
- 升级改由 Dependabot 提 PR，不再直接跟 tag 漂移。

### 4. 无依赖更新与漏洞上报通道

- 新增 `.github/dependabot.yml`：npm（周更、分组、`@capacitor/*` 只放行 patch）+ github-actions（周更、全组）。
- 未配置 gradle 生态：`android/` 目录不纳入版本控制，由 `cap add android` 从模板生成，其 Gradle 依赖跟随 `@capacitor/android` 版本，Dependabot 扫不到稳定目标。
- 新增 `SECURITY.md`：支持版本、私密上报流程、响应时限、安全边界（判题沙箱非隔离、数据仅存本机、debug 签名、CDN 无 SRI、CSP 已知限制）、不在范围内的项。

### 5. 无质量门禁

新增 `.github/workflows/ci.yml`（单 job，纯静态、确定性）：

- 搜索索引与仓库一致（`npm run build:index` 后 `git diff --exit-code`）
- 全量 JS 语法 `node --check`（`assets/**/*.js`、`content/**/*.js`、`tools/**/*.mjs`）
- `dump-tasks.mjs`（78 章 / 165 题）
- `validate.py`（165 题参考答案与 starter 校验）
- `check-exams.mjs`（8 卷结构、taskIds、板块归属）
- `check-i18n.mjs`（四语言键集合一致 + catalog 全覆盖）
- 负例验证：往 catalog 塞一个不存在于语言包的键，`check-i18n.mjs` 退出码 1 并逐语言列出缺失项；复原后退出码 0。

**浏览器端 E2E（`check-blocks.py`、`*-test.py`）不进 CI**，原因：它们依赖真实 Chromium 与 jsDelivr 上的 Pyodide，在托管 runner 上实测 29 秒即失败且无法读取日志定位（本仓库工具链没有 Actions 日志读取权限）。这组测试改为发布前本地必跑，README 第 6 节已写明；本地实测 150/150 与 35/35 等全部通过。已推送的 CI 首轮即通过（content job，10s）。

### 6. i18n 键集合漂移（真实 bug）

- 发现：`节` 在 en 为空串、在 fr/es 完全缺失；`節課程` 只存在于 yue。三者都不会在页面出现（源码里没有独立 `节` 文本节点），属历史遗留脏键。
- 处置：删除 `节`（en/yue/catalog）与 `節課程`（yue），四语言键集合统一为 4192；随后新增的安全段落 6 条文案补齐五语言，统一为 4198。
- 验证：五语言 `#/about` 实测渲染，安全段落标题与 5 条要点全部本地化，en/fr/es 段落内无中文字符，控制台 0 报错。

### 7. CodeQL 配置调优

- 保留 `actions` / `javascript-typescript` / `python` 三语言矩阵。
- 启用 `security-extended` 查询集；`paths-ignore` 排除 `www`、`android`、`node_modules`、`assets/i18n`、`tools/i18n-cache.json`。
- 权限收敛到 job 级，`persist-credentials: false`，action 固定 SHA，加 `concurrency`。
- 未启用 `security-and-quality`：本项目是教学站，质量类告警音量会盖过安全类；需要时把 `security-and-quality` 追加到 `queries` 即可（文件内已注释说明）。

### 8. 站点安全声明缺失

- `#/about` 新增「安全与隐私」段：数据仅存本机、运行时来自固定版本 CDN 且受 CSP 约束、判题环境不是隔离沙箱、APK 为 debug 签名、漏洞上报走私密通道。

### 9. Android 备份面

- `allowBackup="true"` → `false`（学习数据属个人数据，不参与系统备份与 `adb backup`）。
- 通过 `tools/patch-android.mjs` 在构建期改写，**幂等**已验证（连续执行两次，`allowBackup` 仍只出现一次，XML 结构正确）。

## 三、验证记录

全部在本地 `http://127.0.0.1:8123` 上实测：

| 检查 | 结果 |
| --- | --- |
| `npm audit` | 0 vulnerabilities |
| `npm ci`（锁文件还原） | 93 包，tar 8.1.8 |
| `npx cap add android`（临时工程） | 成功，3 插件识别正常 |
| `tools/patch-android.mjs` | versionCode 14 / versionName 1.9.1 / adjustResize / allowBackup=false |
| `dump-tasks.mjs` | 78 章 · 165 题 |
| `validate.py` | 165/165 |
| `dump-blocks.mjs` + `check-blocks.py` | 150/150 |
| `check-exams.mjs` | 8 卷全部通过 |
| `check-i18n.mjs` | 4198 键 × 4 语言一致（含负例） |
| `stable-test.py` | 35/35 |
| `browser-test.py` | 通过，控制台 0 报错 |
| `search-test.py` | 15/15 |
| `feature-test.py` | 21/21 |
| `theme-test.py` | 13/13 |
| `srs-test.py` | 19/19 |
| `goal-test.py` | 14/14 |
| `practice-test.py` | 18/18 |
| `editor-test.py` | 16/16 |
| `report-test.py` | 19/19 |

## 四、需要你在网页侧手动开启（我无法代操作）

1. Settings → Code security：开启 **Dependabot alerts**、**Dependabot security updates**、**Secret scanning**、**Push protection**、**Private vulnerability reporting**。
2. Rulesets（或 Branch protection）针对 `main`：禁止 force push、禁止删除分支、要求 PR 且要求 CodeQL / CI 通过。
3. 首次 CodeQL 跑完后到 Security → Code scanning 看一眼告警清单。我这边没有读取告警 API 的授权，无法代你逐条定性；把清单发我可以一起定修复或 dismiss 理由。
4. 残留分支 `diag/1704`、`diag/sync`、`fix/progress-activity-accounting` 需要你确认是否已合并，再决定删除。

## 五、残留风险（已接受或待决策）

| 风险 | 现状 | 建议 |
| --- | --- | --- |
| Pyodide 无 SRI | 版本固定 `v0.26.4`，三源回退，worker 内加载不便加 SRI | 接受；可考虑自托管运行时换取完整性校验，代价是仓库体积 |
| CSP 含 `unsafe-eval` / `unsafe-inline` | Pyodide 与内联样式硬性要求 | 接受，文档已声明；`unsafe-inline` 可通过抽离样式逐步去掉 |
| 无法下发安全响应头 | GitHub Pages 限制 | 若要 HSTS/`X-Content-Type-Options`，需迁到 Cloudflare Pages 或自建前置 |
| APK 为 debug 签名 | 发布流程即 `assembleDebug` | 若要正式分发，需引入 release keystore + CI 密钥托管 |
| `@capacitor/*` 停留 7.x | 8/9 为大版本，需重建 android 工程并回归 | 单独立项升级，不在本次范围内 |
| 无告警数据 | CodeQL/Dependabot 告警需要管理员权限读取 | 待你提供清单或授权 |

## 六、回滚

本次改动全部为配置与文案，回滚点 `646ae91`。站点回滚只需 revert 提交并推送；工作流回滚不影响已发布产物。APK 若新版本构建失败，上一版 `v1.9.0-android` 资产仍在，可直接回退下载链接。