# 小白学 Python · 浏览器里就能跑

**语言 / Language：** [English](./README.en.md) · [Français](./README.fr.md) · [Español](./README.es.md) · [粵語](./README.yue.md) · [中文](./README.md)

> Copyright (c) 2026 tsunmi. Licensed under the [Tsunmi Source Available License v3.5](https://github.com/Prog-Tsunmi/About-Me/blob/main/LICENSE). This license is applicable for this project.

一个**纯静态、无后端**的闯关式 Python 教程站：78 节课、165 道可自动判分的练习，覆盖 Python 基础 / 进阶 / 工程化与发布 / 爬虫 / 数据分析 / Pygame 游戏开发 / API 接入实战七个板块。所有代码都在浏览器里用 [Pyodide](https://pyodide.org/) 本地运行，学习进度存在 `localStorage`，不需要注册、不需要服务器、不需要数据库。

站点内置「使用说明」页（`#/about`），用一句话讲清怎么判题、怎么解锁、有哪些限制。

## 多语言（1.5.0 起，1.9.0 补齐新功能文案）

站点内置简体中文、English、Français、Español、粵語五种界面语言。语言包在构建期固化到 `assets/i18n/*.js`，不在运行时调用在线翻译，离线 PWA、CSP 与隐私边界不变。

- 切换方式：地址参数 `?lang=en|fr|es|yue`，或页面右上角语言选择器；选择会写入 `localStorage` 的 `pycourse.lang`。
- 英文、法文、西班牙文由机器翻译生成，术语经过人工覆盖校正；粤语为香港繁体加粤语常用字词，属于“繁体书面粤语”，不是完整口语粤语。
- 代码块、判题脚本、运行输出、输入框等不参与翻译；`PRE / CODE / TEXTAREA / INPUT` 等内容保持原样。

## 稳定版功能
- **1.9.0 新增六项**：浅色主题与阅读设置（字号 15/16/18、行高三档，偏好独立存 `pycourse.prefs`，与学习进度分离）；错题间隔重复队列（1/3/7/21/45 天五档，连续答对 5 轮毕业，复习页 `#/review`）；每日目标与连续学习（目标条、🔥 连续天数、12 周 84 格热力图）；练习中心（`#/practice`，按板块/难度/题量/筛选组卷，一轮一结）；编辑器增强（行号、Tab/Shift+Tab 缩进、`Ctrl+/` 注释、括号引号配对、耗时显示）；学习报告导出（`.md`）与通关证书（Canvas 生成 PNG，需 78 节全通过 + ≥6 套试卷通过）。


- **1.9.2 安全整改**：逐条处理 Code scanning 的 15 条告警——Pyodide CDN 主机白名单（`sw.js` / `pyWorker.js`）、Service Worker 消息校验同源、复习卡文案改为稳定剥离标签、报错示例正则补锚点、i18n 日志改参数化输出、搜索索引单趟解实体、工具脚本中间产物改到 `.tmp/`；另开启 Dependabot malware alerts。功能与课程内容不变。详见 [`docs/SECURITY-REVIEW-1.9.2.md`](./docs/SECURITY-REVIEW-1.9.2.md)。
- **1.9.1 加固**：依赖漏洞清零（`tar` 覆盖到 8.1.8）、新增 Dependabot 与 `SECURITY.md`、CI 质量门禁（内容/文案/语法/示例可运行性）、CodeQL 改用 `security-extended`、工作流最小权限 + action 固定 SHA、Android 关闭系统备份。站点功能与课程内容不变。

站点在 1.4.0 起只保留一个稳定版，不再提供 Beta 频道切换，原 Beta 功能全部转为默认能力：

- 完整离线 PWA：缓存站点外壳、Pyodide 核心与课程依赖，断网也能打开课程并运行 Python。
- 随机刷题：可从「未解决错题」或「全部练习」抽题，支持换一题并累计本次通过数。
- 全站搜索：`⌘K` / `Ctrl+K` 唤起，按章节、小节、练习题三类检索；索引在构建期由 `tools/build-search-index.mjs` 生成到 `assets/search-index.json`，运行时本地匹配，断网可用。
- 错题本强化：按板块筛选、按最近出错或错误次数排序、显示已解决记录、手动标记已解决。
- 学习统计增强：28 天累计通过、活跃天数、单日最高练习、最薄弱板块，以及 28 天学习日历。
- 学习进度仍然只存在本机浏览器，不注册账号、不上传服务器；Python 运行时按需加载。

安全与 SEO 加固：CSP 限制脚本/连接来源、HTTPS 升级、页面用途与版权声明、`robots.txt`、`sitemap.xml`、标准 meta 描述。Pyodide 严格在用户点击「运行 / 提交判题」后才加载。

页面结构与视觉参考 <https://learn-py.org/>：深色底 + 薄荷绿强调色，首页 = 大标题 + 可运行示例卡 + 七大板块课程目录；章节页 = 左侧章节列表 + 中间正文/练习 + 右侧本节目录。

---

## 1. 文件结构

```
python-course/
├── index.html                  # 唯一入口页（站点壳：品牌、导航、总进度、#view、footer、toast）
├── assets/
│   ├── css/
│   │   └── style.css           # 全站样式（深色主题、三栏章节布局、代码块、练习卡、响应式）
│   ├── icons/                  # PWA 192 / 512 SVG 图标
│   ├── i18n/                  # 五语言静态语言包（en / fr / es / yue）
│   └── js/
│       ├── app.js              # 路由、首页、章节页渲染、判题、解锁、交互（ES module 入口）
│       ├── i18n.js             # 语言选择、静态字典加载、DOM/标题/属性本地化
│       ├── pyRunner.js         # 主线程侧：Worker 生命周期、超时、串行队列、对外 API
│       ├── pyWorker.js         # Web Worker 内：加载 Pyodide、执行代码与判题 harness
│       ├── progress.js         # localStorage 进度层 v2（完成、草稿、笔记、错题、考试、活动、快照导入）
│       └── highlight.js        # 自包含 Python 语法高亮（无第三方依赖）
├── content/
│   ├── curriculum.js           # 总装：合并七个板块、扁平顺序、_sid 注入、查询函数
│   ├── exams.js                # 7 张考试卷：6 个板块单元考 + 1 个结业综合考试（引用已有题目）
│   ├── basic.js                # Python 基础（14 节）
│   ├── advanced.js             # Python 进阶（13 节）
│   ├── engineering.js          # 工程化与发布（6 节）
│   ├── crawler.js              # Python 爬虫（11 节）
│   ├── data.js                 # Python 数据分析（10 节）
│   └── pygame.js               # Pygame 游戏开发（12 节）
├── tools/                      # 仅开发自测用，部署时可以整目录删掉
│   ├── dump-tasks.mjs          # 把全部题目导出成 .tmp/tasks.json
│   ├── validate.py             # 用本机 Python 跑「参考答案 + 判题脚本」，确认每题必过
│   ├── browser-test.py         # Playwright 端到端测试（首页/判题/解锁/刷新/草稿）
│   ├── check-exams.mjs         # 代码匹配测试：考试题引用、板块归属、结业覆盖
│   ├── feature-test.py         # 新功能端到端测试（模式/笔记/错题/统计/复习卡/考试/导入导出）
│   ├── stable-test.py          # 稳定版 PWA、CSP、离线包、断网 Python、刷题与日历测试
│   ├── dump-blocks.mjs         # 把可运行的示例代码块导出成 .tmp/blocks.json
│   ├── run-blocks.py           # 批量执行全部示例代码块
│   ├── check-blocks.py         # 在浏览器里逐块比对实际输出与静态参考输出
│   └── build-mobile.mjs        # 把站点复制到 www/，供 Capacitor 打包
├── manifest.webmanifest        # PWA 清单（稳定版安装、独立窗口）
├── sw.js                       # 离线 Service Worker（站点外壳 + Pyodide 运行时）
├── robots.txt / sitemap.xml    # 搜索引擎说明
├── capacitor.config.json       # Capacitor Android 壳配置（appId / webDir / https scheme）
├── .github/workflows/android.yml # GitHub Actions：构建并发布稳定版 debug APK
├── package.json                # ESM 标记 + Capacitor 依赖与安卓构建脚本
└── README.md
```

**浏览器预览没有构建步骤**：直接加载 ES module，改完文件刷新即可，也不需要安装依赖。只有要打安卓 APK 时才需要 `npm install`、Capacitor 和 Android SDK。

### 安卓 APK

项目用 **Capacitor WebView 壳**打包，不是把 Python 教程改写成原生 Android：

- App 仍然是同一个静态站点，运行在系统 WebView 里；`localStorage` 进度、笔记、错题和考试记录会保存在 App 沙盒中。
- `npm run build:mobile` 把 `index.html`、`assets/`、`content/` 复制到 `www/`，不注入任何频道变量。
- GitHub Actions 工作流 `.github/workflows/android.yml` 会安装 Node 22、Java 21、Android SDK，临时生成 `android/` 工程并执行 `gradle assembleDebug`，上传 `app-debug.apk` 作为 Actions artifact。
- APK 与网站同源同功能，首次启动即进入稳定版；版本由 `package.json` 驱动，当前为 `1.9.0`，发布为 `v1.9.0-android`；本机可用 `npm run android:apk` 一并完成网页同步、版本写入与 APK 构建。
- 手动构建（本机需 Java 17+、Android SDK 35）：

```bash
npm install
npx cap add android      # 首次
npm run android:apk      # 同步网页、写入 versionCode/versionName、构建 debug APK
# 产物：android/app/build/outputs/apk/debug/app-debug.apk
```

- debug APK 可直接侧载测试；正式发布包需要自己的 keystore 签名，不能把密钥提交到仓库。
- **首次运行仍需联网下载 Pyodide**（约 10 MB）；完全离线使用需要把 Pyodide 及 pandas / BeautifulSoup 预装进 APK，体积会明显增大。
- 导出进度在 App 内会调用系统分享面板，把 JSON 备份保存到文件或发送到其他 App；导入仍走系统文件选择器。
- Android 返回键已接到站点路由：有上一页就返回上一页，在首页再按一次退出 App。

---

## 2. 本地预览

必须用 HTTP 服务打开（ES module 与 `fetch` 在 `file://` 下会被浏览器拦截）。

```bash
cd python-course
python3 -m http.server 8000
# 打开 http://localhost:8000
```

也可以用：

```bash
npx serve .          # 或 npx http-server -p 8000
```

> 首次点「运行」需要从 CDN 下载 Pyodide（约 10 MB），等 5–20 秒；之后再点就很快。pandas / beautifulsoup4 第一次加载也要额外下载，页面顶部/判题区会显示「正在加载 xxx」。

---

## 3. 部署到 GitHub Pages

1. 新建仓库（或使用已有的个人站点仓库），把 `python-course/` 里的全部文件推到仓库。
   - 如果希望站点在根路径 `https://用户名.github.io/`：直接把 `index.html`、`assets/`、`content/` 放在仓库根目录。
   - 如果希望站点在子路径 `https://用户名.github.io/python-course/`：把整个 `python-course/` 目录推上去即可（所有引用都是相对路径，无需改配置）。
2. 仓库 **Settings → Pages**：Source 选 `Deploy from a branch`，Branch 选 `main`，目录选 `/ (root)`（或你放文件的目录）。
3. 等 1–2 分钟，访问 Pages 给出的地址。
4. 建议顺手删掉 `tools/` 和 `package.json`（不影响运行，但没必要公开）。

注意：GitHub Pages 走 HTTPS，Pyodide 也从 HTTPS CDN 加载，不存在混合内容问题。自定义域名同理。

---

## 4. 功能与实现要点

### 路由

- `#/` 首页；`#/lesson/<chapterId>` 章节页；`#catalog-<tag>` 首页板块锚点。
- `#/stats` 学习统计；`#/wrong` 错题本；`#/notes` 我的笔记；`#/exams` 考试中心；`#/exam/<examId>` 单场考试。
- `#/lesson/<id>?task=<taskId>` 会聚焦指定错题；`?focus=notes` 会滚到本节笔记区。
- 章节顺序由 `content/curriculum.js` 决定（基础 → 进阶 → 工程化 → 爬虫 → 数据分析）。

### 学习模式、闯关与解锁

- 一节的所有练习都通过（`task` 全部标记 done）→ 该节完成；无练习的章节用「标记本节已完成」。
- 三种学习模式，状态持久化在 `mode` 字段：
  - **闯关版 `guided`**：前一节完成后才解锁下一节，适合从零系统学；
  - **自由版 `free`**：全部章节解锁，练习仍照常判题，适合查漏补缺；
  - **复习版 `review`**：全部章节解锁，页面会突出复习卡与笔记入口，适合作考前快速回顾。
- 兼容旧字段 `free`：`free=true` 等价于自由版，旧进度文件仍可读取。
- 进度键：`localStorage['pycourse.progress.v1']`，v2 结构：

```json
{
  "v": 2, "mode": "guided", "free": false, "last": "basic01",
  "done": {"basic00": true}, "task": {"basic01-t1": true},
  "drafts": {"basic01-t2": "print(...)"},
  "notes": {"basic01": "我的理解……"},
  "wrong": {"basic01-t2": {"count": 1, "lastAt": 0, "message": "…", "resolved": false}},
  "exams": {"unit-basic": {"best": 3, "bestTotal": 4, "passed": true, "attempts": 1}},
  "activity": {"2026-12-07": {"runs": 1, "passes": 2, "fails": 1}},
  "updated": 0
}
```

刷新后：完成状态、草稿代码、笔记、错题、考试记录、活动统计和上次访问章节都在。

### 辅助教学、笔记、错题与统计

- **难度标记**：自动按题量/时长标 `入门 / 进阶 / 挑战`，出现在课程卡片和章节标题栏。
- **自动复习卡**：从每节的小标题、要点列表、提示/警告和首段提取，弹层展示；不额外维护一套手写复习资料。
- **笔记**：每节正文底部有 textarea，输入自动保存；`#/notes` 统一查看、删除和跳回章节。
- **错题本**：判题失败自动记录失败原因、次数和最近时间；同一道题通过后标记为已解决；`#/wrong` 可以跳回原题并聚焦。
- **学习统计**：`#/stats` 展示通关章节、通过练习、连续天数、近 7 天正确率、七大板块进度、近 7 天活动柱状图和考试记录。

### 进度备份与迁移

侧栏底部、使用说明页和锁页都提供「导出进度 / 导入进度」：

- **导出**：把 `localStorage` 里的 v2 进度快照打包成 `xiaobai-python-progress-YYYY-MM-DD.json`，包含完成章节、通过题目、全部代码草稿、笔记、错题、考试记录、活动统计、上次访问章节与学习模式，并带 `app / v / exportedAt / counts` 元信息。
- **导入**：选文件后先校验来源与版本（兼容 v1/v2），再显示「N 节已完成 / N 题已通过 / N 份草稿 / N 份笔记 / N 道错题 / 导出时间」摘要和无法对应到当前课程的记录数；确认时可选：
  - **合并**：保留本机进度，完成状态、草稿、笔记、错题、考试和活动取并集（同 id 以导入文件为准）；适合两台设备各学一半。
  - **覆盖**：用文件整体替换完成状态、笔记、错题、考试、活动与学习模式，适合恢复备份；未勾选「同时导入草稿 / 笔记」时保留本机对应数据，避免误删。
- 导入完成后重新渲染当前页面，顶部进度、侧栏锁状态、题目状态和编辑器草稿立即生效；格式不对、来源不是本站、版本不是 v1/v2 时只提示、不写入。
- 仍然完全离线、无账号，跨设备迁移靠这个 JSON 文件。

### 单元考与结业考

- `content/exams.js` 定义 8 张卷：`unit-basic / unit-advanced / unit-engineering / unit-crawler / unit-data / unit-pygame / unit-api` 七个板块单元考，以及 `final` 结业综合考试。
- 所有 `taskIds` 只引用已有题目，不新增题库，避免考试题无法判题；`tools/check-exams.mjs` 会校验引用完整性、板块归属和结业覆盖。
- 解锁：单元考要求对应板块全部章节通关，结业考要求全部 78 节通关；自由版 / 复习版可提前体验。
- 考试使用独立 `examSession`：逐题提交、独立判题、独立计时、时间到自动交卷；成绩记录在 `exams`，不写普通练习进度，但错题会进入错题本。
- 单元考和结业考均以 60% 为通过线；可以重考，保留历史最好成绩和通过状态。

### 判题协议

题目对象字段：

```js
{
  id: 'data6-t1', title: '按类别分组求和多指标',
  mode: 'tests',            // 'tests' 跑隐藏断言；'output' 比对打印输出
  prompt: '<p>题面 HTML</p>',
  starter: '...',           // 初始代码
  tests: '...',             // Python 断言脚本（与用户代码同一命名空间）
  expect: '...',            // output 模式下期望的标准输出
  hint: '...', solution: '...',
  packages: ['pandas']      // 需要预加载的 Pyodide 包
}
```

执行流程（`pyRunner.js` 负责调度，`pyWorker.js` 里的 `HARNESS` 负责执行）：

0. Pyodide 和用户代码都跑在独立的 Web Worker 里；主线程只负责发消息、显示状态和 30 秒超时计时。超时后直接 `terminate()` Worker，死循环不会冻结页面；下一次运行会自动重建运行环境。
1. 用户代码编译时带 `ast.PyCF_ALLOW_TOP_LEVEL_AWAIT`，所以 `async/await` 章节可以直接写顶层 `await`。
2. 在一个**全新的命名空间** `{"__name__": "__main__"}` 里 `exec`，两次运行之间不串变量。
3. `print` 被 tee 到缓冲区，运行结束后赋予 `out_text`，判题脚本可以断言输出内容。
4. 判题脚本紧随用户代码在同一命名空间执行，`assert` 失败即 `fail`，全部通过即 `pass`。
5. 结果用 `__PYRESULT__ + json` 回传；界面拿到 `status/output/message/line`。

`output` 模式会做归一化后逐行严格比较（去行尾空格、去首尾空行）。

### 代码高亮

`highlight.js` 是手写词法扫描（关键字、内置名、字符串含三引号与前缀、数字、注释、运算符、函数调用），不引第三方库，因此断网也能正常显示（只是代码跑不了）。

### 第三方包

`ensurePackages()` 在 Worker 内先 `pyodide.loadPackage(name)`；如果官方分发里没有这个包，自动兜底用 `micropip.install(name)`。进入章节时会在后台预取本章需要的包，避免点「运行」才开始下载。

---

## 5. 自己加课

在 `content/*.js` 里追加一个对象即可（`curriculum.js` 会自动收编并注入 `_sid`）：

```js
{
  id: 'basic10', num: '基础 10', title: '新的一节', type: 'practice', minutes: 30,
  desc: '一句话简介',
  intro: '本节导语',
  sections: [
    { h: '小节标题', p: ['段落…'], code: [{ cap: '示例', run: true, code: String.raw`print(1)`, out: '1' }],
      tip: '提示', warn: '警告', list: ['要点'] }
  ],
  tasks: [ /* 见上面的判题协议 */ ]
}
```

加完跑一遍自测（第 6 节），确认参考答案能过。

---

## 6. 自测命令（开发用）

```bash
# 1) 导出题目
node tools/dump-tasks.mjs

# 2) 用本机 Python 验证：165 条参考答案全部通过、starter 不会直接通过
python3 tools/validate.py

# 3) 起服务后跑端到端（需 playwright + 本机 chromium）
python3 -m http.server 8123 &
python3 tools/browser-test.py

# 4) 新功能端到端测试（模式、笔记、错题、统计、复习卡、考试、导入导出）
python3 tools/feature-test.py

# 5) 考试定义与题库的代码匹配测试
node tools/check-exams.mjs

# 6) 批量跑全部可运行示例代码块，并逐块比对静态输出
node tools/dump-blocks.mjs
python3 tools/run-blocks.py
python3 tools/check-blocks.py

# 7) 考试卷结构与引用匹配
node tools/check-exams.mjs

# 8) 五语言键集合一致性（与 CI 同一脚本，缺译即退出码 1）
node tools/check-i18n.mjs
```

**提交前必过（与 `.github/workflows/ci.yml` 一致）**：搜索索引无漂移（`npm run build:index` 后 `git diff --exit-code -- assets/search-index.json`）、全量 JS 语法 `node --check`、`validate.py`、`check-exams.mjs`、`check-i18n.mjs`。这几项在 CI 上自动跑。

**发布前本地必跑**（浏览器端 E2E，需要真实 Chromium 与 Pyodide CDN，不进 CI）：`dump-blocks.mjs` + `check-blocks.py`（150/150）、`stable-test.py`、`feature-test.py`、`search-test.py`、`theme-test.py`、`srs-test.py`、`goal-test.py`、`practice-test.py`、`editor-test.py`、`report-test.py`。

安全策略与漏洞上报见 [`SECURITY.md`](./SECURITY.md)；1.9.1 的核查结论见 [`docs/SECURITY-REVIEW-1.9.1.md`](./docs/SECURITY-REVIEW-1.9.1.md)，1.9.2 的告警分级与整改见 [`docs/SECURITY-REVIEW-1.9.2.md`](./docs/SECURITY-REVIEW-1.9.2.md)。

本次交付前的实测结果：

- 165 / 165 条参考答案通过本地判题；无 starter 直接通过。
- 8 张考试卷全部 `taskIds` 可解析，板块归属正确，结业考覆盖七个板块；`node tools/check-exams.mjs` 通过。
- 新功能浏览器实测（`tools/feature-test.py` 21/21 通过）：三档模式切换；笔记自动保存与刷新保留；判题失败进入错题本、通过后自动解决；统计页数据；复习卡弹层；单元考逐题判分、交卷记录与交卷后再考一次；v2 导出导入（含笔记/错题）正常；320px 无横向溢出。
- 浏览器端：首页 7 个板块、78 节、165 题；章节页侧栏 15 项（14 节 + 全部目录）；
- `basic00` 标记完成 → `basic01` 解锁 → 两题连续通过 → 章节「✓ 已通关」→ 下一节按钮可点；
- 刷新后章节状态、题目状态、草稿代码都还在；刷新后直接访问 `basic02` 也正常；
- 自由模式可解锁锁定章节；pandas 判题通过（首次约 10.7 秒，含加载）；示例代码块内联运行有输出；控制台 0 报错；
- 死循环 `while True: pass` 会在 30 秒后被强制终止并提示，页面不冻结；随后再运行普通代码能正常恢复；
- 进度导出/导入：导出文件元信息与统计正确；空进度合并后完成状态、草稿、顶部进度一致；覆盖模式正确替换完成状态、未勾草稿时保留本机草稿；非法文件被拒绝且不弹确认框；
- 78 章逐页渲染无异常；150 个「可运行」代码块在浏览器里批量执行，0 报错，且与静态参考输出逐块比对 150/150 匹配（集合顺序、计时值、logging 时间戳做规范化）；另有 38 个代码块不给运行按钮（依赖 input()、sqlite3、真实网络/文件，或本身就是故意展示报错的片段）。

---

## 7. 已知局限（提前说明）

1. **必须联网**：Pyodide 运行时（约 10 MB）与 pandas / beautifulsoup4 都从 jsDelivr CDN 下载。`pyRunner.js` 会依次尝试 `gcore.jsdelivr.net`、`testingcf.jsdelivr.net`、`cdn.jsdelivr.net` 三个节点，哪个通用哪个；都不可用时给出明确提示。第一次要等几秒到几十秒，第二次起走浏览器缓存。
2. **不支持 `input()`**：浏览器里没有 stdin，练习都设计成不需要交互输入。需要输入的场景请本地运行。
3. **`sqlite3` 在 Pyodide 里不可用**：爬虫 08 的建表/插入/查询示例标了「需本地运行」，练习改成写 SQL 字符串来判题。
4. **网络请求类示例不能跑**：爬虫章节的真实 `requests` / `urllib` 抓取代码标了「需本地运行」，因为 Pyodide 的 socket 受限、且有同源/CORS 限制。判题只用本地字符串和纯逻辑，能正常判。
5. **线程 / 进程章节的限制**：Pyodide 没有真正的多线程与多进程，`threading` 示例标了「需本地运行」；`async/await` 是完整支持的，所以异步练习可以在浏览器里做。
6. **进度不跨设备自动同步**：没有账号与云端；换设备请用「导出进度 / 导入进度」手动迁移（草稿也一并带走）。
7. **matplotlib 不在浏览器里跑**：包太大、渲染路径不同，绘图示例标「需本地运行」；判题只考「图表数据准备」（分组、分箱、环比），这些是纯 pandas。
8. **进度只在本机**：`localStorage` 是浏览器本地存储，换浏览器/清缓存/换设备都会丢；建议定期用「导出进度」留一份 JSON。
9. **判题是「跑断言」而不是沙箱**：判题脚本与用户代码在同一命名空间，用户理论上可以改写判题用到的变量。这是学习站，不是考试系统。
10. **没有账号、没有排行榜、没有后端**：这是给个人网站用的静态站，全部逻辑在浏览器里。
11. **首次加载慢**：Pyodide 冷启动 5–20 秒（网络差更久），属正常现象；页面会显示状态文案。
12. **单次运行最多 30 秒**：代码在 Web Worker 里执行，超过 30 秒会被强制停止并提示「是否有死循环或超长计算」。这是为了保护页面不被卡死；正常练习远低于这个上限。确实需要跑更久的计算，请拆小或在本机运行。
13. **Pygame 窗口与声音**：浏览器的 Pygame 课程在离屏 Surface 上运行，可自动判题；`display.set_mode()`、真实键盘鼠标事件和音频设备需要本地安装 `pygame-ce` 运行。
14. **移动端**：布局做了响应式（<1080px 折叠侧栏、<720px 单栏），但手机上写代码体验有限，建议桌面端学习。

---

## 8. 内容地图

| 板块 | 节数 | 代表章节 |
| --- | --- | --- |
| Python 基础 | 14 | 安装与第一个程序 / List 与 Tuple / 函数 / 面向对象 / 文件读写与 json-csv |
| Python 进阶 | 13 | 魔法方法 / 元类 / 线程与进程 / 装饰器 / dataclass / async-await |
| 工程化与发布 | 6 | pyproject.toml / ruff / pytest / logging / 打包发布到 PyPI |
| Python 爬虫 | 11 | 合规边界 / BeautifulSoup / 翻页与退避 / 接口抓取 / sqlite3 / 综合实战 |
| Python 数据分析 | 10 | DataFrame / 筛选 / 清洗 / 透视表 / 合并 / 可视化 / 两个综合项目 |
| Pygame 游戏开发 | 12 | Surface / 绘图 / 文字 HUD / 精灵 / 碰撞 / 动画 / 瓦片地图 / 接金币综合项目 |
