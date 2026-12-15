# 安全与质量核查 · 1.9.2（告警分级与整改）

核查范围：仓库 `Prog-Tsunmi/python-course` 的 **Security and quality** 页（Code scanning 15 条、Dependabot、Secret scanning、Push protection、Private vulnerability reporting）与仓库级保护设置。
结论：15 条告警中 **12 条已在本版修复或加固**，**3 条判定为「有意设计/扫描噪音」并写入接受理由**；依赖侧 `npm audit` 为 0 漏洞；仓库设置项中除「分支规则集」外均已开启。

## 1. 仓库安全开关现状

| 设置项 | 状态 | 说明 |
| --- | --- | --- |
| Dependency graph | On | 依赖图可用 |
| Dependabot alerts | On | 依赖漏洞告警 |
| Dependabot malware alerts | On（1.9.2 新开） | 之前为 Off |
| Dependabot security updates | On | 有补丁时自动开 PR |
| Grouped security updates | On | 按包管理器合并成一个 PR |
| Dependabot version updates | On | 由 `dependabot.yml` 驱动（npm + github-actions） |
| CodeQL analysis | Advanced setup | `security-extended`，扫 actions / javascript-typescript / python |
| AI Scan（仓库 / PR / AI 应用） | On | 预览特性，会产生 AI 类告警 |
| Copilot Autofix | On | 对 CodeQL 告警给建议补丁 |
| Secret scanning / Push protection | On | 公共仓库默认开启，推送含密钥即拦截 |
| Private vulnerability reporting | On | 社区可私密上报（流程见 `SECURITY.md`） |
| Branch ruleset（main） | 待管理员二次验证后启用 | 参数已填好：禁删除、禁强推、要求 PR、要求 4 个必需检查 |

## 2. 15 条 Code scanning 告警逐条定性

判定口径：**真问题**＝在当前部署形态下可被外部输入触发或有正确性缺陷；**噪音**＝扫描器对测试脚本/工具链的通用规则命中；**有意设计**＝产品决策，已声明边界。

| # | 规则 | 位置 | 判定 | 处置 |
| --- | --- | --- | --- | --- |
| 10 | Double escaping or unescaping | `tools/build-search-index.mjs` | 真问题（构建期） | 改为单趟实体解码，`&amp;lt;` 不再二次解成 `<` |
| 9 | Incomplete multi-character sanitization | `assets/js/app.js`（复习卡文案） | 真问题 | 新增 `plainText()`：循环剥标签直到稳定，再删残留尖括号；渲染仍走 `esc()` |
| 8 | Incomplete URL substring sanitization | `sw.js`（缓存统计） | 真问题 | 统一用 `isPyodideUrl()`：`new URL` + 精确 hostname 白名单 + `/pyodide/` 前缀 |
| 7 | Incomplete URL substring sanitization | `sw.js`（fetch 分支） | 真问题 | 同上，`endsWith('jsdelivr.net')` 改为白名单精确匹配 |
| 6 | Use of externally-controlled format string | `assets/js/i18n.js` | 真问题（低危） | 语言码不再拼进格式串，改为 `console.warn('…%s', wanted, e)` |
| 4 | Incomplete URL substring sanitization | `tools/stable-test.py` | 噪音 | 测试断言字符串比对，不参与运行时逻辑 |
| 13 | Missing regular expression anchor | `assets/js/app.js` | 真问题 | `/^Traceback|Error:/m` → `/^(?:Traceback|Error:)/m`，避免正文里的 `Error:` 被误判成报错示例 |
| 12 | Insecure temporary file | `tools/dump-tasks.mjs` | 真问题（工具链） | 输出改到仓库内 `.tmp/tasks.json`（`.gitignore` 已忽略），不再写真机共享 `/tmp` |
| 11 | Insecure temporary file | `tools/dump-blocks.mjs` | 真问题（工具链） | 同上，改 `.tmp/blocks.json` |
| 5 | Client-side URL redirect / 任意脚本加载 | `assets/js/pyWorker.js` | 真问题 | `importScripts` 前用 `safeBase()` 校验：必须 https、host 在三个 CDN 白名单内、路径以 `/pyodide/` 开头 |
| 15 | Missing origin verification in `postMessage` | `sw.js` | 真问题（低危） | message 事件先校验 `event.origin === self.location.origin`，跨源 iframe 消息直接丢弃 |
| 14 | Missing origin verification in `postMessage` | `assets/js/pyWorker.js` | 真问题（低危） | `onmessage` 校验 `e.source === self` 与 `data` 结构，只接受字符串型 `harness` 与 `bases` |
| 3 | CWE-377 Insecure Temporary File | `tools/validate.py` | 真问题（工具链） | 与 11/12 同步改为读 `.tmp/tasks.json` |
| 2 | CWE-489 Active Debug Code | `.github/workflows/android.yml` | 有意设计 | 产物是 **debug 签名的教学 APK**（无发布密钥），已在 `SECURITY.md` 的“安全边界”里声明 |
| 1 | CWE-653 Improper Isolation | `assets/js/pyRunner.js` | 有意设计 | Pyodide 在 Web Worker 内运行，只用于超时隔离，**不是安全沙箱**；判题代码与课程代码同源，已在 `SECURITY.md` 声明“不要运行来路不明的代码” |

修复合计触及 9 个源码/脚本文件 + `sw.js`、`pyWorker.js` 的输入校验，均为最小改动，不改变既有功能行为。

## 3. 分支规则集（等你点一次通过）

GitHub 对仓库设置的写操作要求 **sudo 模式二次验证（Passkey / 验证器 / 邮箱验证码）**，这一步无法由自动化代替。表单已按下列参数填好，只差你在弹出的 “Confirm access” 里验一次身份并点 **Create**：

- 名称 `main-protection`，执行状态 **Active**
- 目标分支：**Default（main）**
- 规则：`Restrict deletions`、`Block force pushes`、`Require a pull request before merging`（所需的批准数 0，允许自己合并自己的 PR）、`Require status checks to pass`
- 必需检查：`内容与文案一致性`、`Analyze (actions)`、`Analyze (python)`、`Analyze (javascript-typescript)`
- 例外名单：仅 `Repository admin`（保留维护者直推发布的能力，其余写入必须走 PR + 检查）

## 4. 残留风险（本版未处理）

1. **Pyodide 从 CDN 加载，未做 SRI**：`importScripts` 无法带 `integrity`；缓解是 host 白名单 + CSP `script-src` 限制。
2. **GitHub Pages 不下发安全响应头**：CSP/HSTS 只能靠 `index.html` 的 meta 声明，`frame-ancestors`、`X-Content-Type-Options` 无法生效。
3. **APK 为 debug 签名**：仅供学习安装，不能上架；升级需重装。
4. **判题不是安全沙箱**：Worker 只能防死循环与卡顿，不能拦 `network`/文件系统访问（Pyodide 本身无真实 FS 删除能力，但仍可发网络请求）。
5. **AI Scan 为预览特性**：其告警（#1/#2/#3）判定标准不稳定，已在上面逐条定性，后续若同一规则持续误报可考虑关闭该来源。

## 5. 复验记录（本地）

| 项目 | 结果 |
| --- | --- |
| `npm run build:index` | 440 条索引，git diff 无漂移 |
| `node --check`（全部 `assets/**/*.js`、`content/**/*.js`、`tools/**/*.mjs`） | 通过 |
| `dump-tasks.mjs` + `validate.py` | 78 章 / 165 题，165/165 通过 |
| `check-exams.mjs` | 8 卷通过 |
| `check-i18n.mjs` | 5 语言 → 4 语言键集合一致，各 4198 键，catalog 4190 |
| `dump-blocks.mjs` + `check-blocks.py` | 150/150 |
| `browser-test.py` | 通过，控制台 0 报错 |
| `feature-test.py` | 21/21 |
| `search-test.py` | 15/15 |
| `theme-test.py` | 13 passed |
| `srs-test.py` | 19 passed |
| `goal-test.py` | 14 passed |
| `practice-test.py` | 18 passed |
| `editor-test.py` | 16 passed |
| `report-test.py` | 19 passed |
| `stable-test.py` | 35/35（离线包、断网运行、缓存清理） |