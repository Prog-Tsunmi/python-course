# 安全策略 / Security Policy

**语言 / Language：** [English](./SECURITY.en.md) · [Français](./SECURITY.fr.md) · [Español](./SECURITY.es.md) · [粵語](./SECURITY.yue.md) · [中文](./SECURITY.md)

## 支持范围

| 版本 | 状态 | 说明 |
| --- | --- | --- |
| 1.9.x | ✅ 接受漏洞报告 | 当前线上站点与 APK |
| ≤ 1.8.x | ❌ 不再维护 | 请升级到 1.9.x |

站点通过 GitHub Pages 发布，APK 通过 GitHub Releases 发布。老版本的离线缓存会被 Service Worker 自动替换，无需手动处理。

## 如何上报漏洞

请**不要**开公开 Issue。按优先顺序：

1. **GitHub 私密漏洞上报**：仓库 `Security` → `Report a vulnerability`（Private vulnerability reporting）。
2. 若该入口不可用，用仓库 `Security` 页给出的联系方式，标题以 `[SECURITY]` 开头。

请尽量包含：受影响的版本 / 入口（网页、PWA、APK、构建脚本）、复现步骤或最小 PoC、影响判断（信息泄露 / 篡改 / 拒绝服务）、你的环境（浏览器版本或 Android 版本）。

**响应时限**：收到后 3 个工作日内确认，7 个工作日内给出初步评估，修复发布后会在 Release 说明中致谢（除非你要求匿名）。

## 安全边界（请先读，能省一轮沟通）

**这个项目是教学站点，不是安全边界。**

- **判题沙箱不是隔离环境。** 练习题在 Pyodide（WebAssembly 版 CPython）里执行，运行在你自己的浏览器进程内。它能读写的是页面的虚拟文件系统，不会碰你的真实磁盘；但**不要**把它当作运行不可信第三方代码的沙箱。
- **学习数据只在本机。** 进度、笔记、错题、每日目标等全部存在浏览器 `localStorage` / IndexedDB，APK 内存在应用私有目录。没有账号体系，**不会**上传到任何服务器。清除浏览器数据或卸载应用即丢失，这是设计如此，不是缺陷。
- **APK 是 debug 签名。** Release 里的 APK 用 Android 默认 debug keystore 签名（`android:debuggable` 为真），面向个人安装与内测，**不适合**对外分发或用于处理敏感数据。
- **第三方运行时。** Python 运行时（Pyodide）从 jsDelivr 加载并固定版本 `v0.26.4`，带三源回退。当前未加 SRI 校验（worker 内加载限制），这是一个已知的供应链暴露面：若 CDN 被投毒，风险落在运行时上。缓解方式是站点 CSP 只放行 jsDelivr 域，且可用离线缓存继续运行已下载版本。
- **CSP 现状。** `default-src 'self'`、`object-src 'none'`、`base-uri 'self'`、`frame-src 'none'`；但 `script-src` 必须保留 `'unsafe-eval'` 与 `'wasm-unsafe-eval'`（Pyodide 编译 Python 的硬性要求），`style-src` 保留 `'unsafe-inline'`。这是权衡后的已知限制，不接受"去掉 eval"类报告。
- **GitHub Pages 不下发安全响应头。** 无法设置 `X-Content-Type-Options`、`Strict-Transport-Security`、`Content-Security-Policy` 响应头；站点侧的安全策略只能通过 `index.html` 的 CSP `<meta>` 生效。

## 不在范围内

- 需要已 root / 已越狱设备才能触发的问题。
- 依赖包自身的公开 CVE（由 Dependabot 跟踪，欢迎提 PR 一起升级）。
- 教学内容的正确性、翻译质量、UI 体验问题 → 走普通 Issue。
- 社会工程、物理访问、对 GitHub 账号本身的攻击。

## 供应链与仓库加固现状

- 依赖漏洞由 `npm audit` 与 Dependabot 双轨跟踪；`@capacitor/*` 只自动升 patch，大版本手动升级并回归测试。
- 工作流默认 `contents: read`，只有发布 job 提权到 `contents: write`；所有第三方 action 按 commit SHA 固定，升级只通过 Dependabot PR。
- CodeQL 覆盖 `actions` / `javascript-typescript` / `python` 三语言，使用 `security-extended` 查询集。
- 提交前建议本地跑一遍内容完整性与语法检查（见 `.github/workflows/ci.yml`）。

## 许可证

本项目采用 Tsunmi Source Available License v3.5（非 OSI 开源许可），条款见仓库根 `LICENSE`。安全研究在合理范围内不受限制：允许在**你自己的**部署或本地副本上做测试，但不得据此分发修改版。

Copyright (c) 2026 tsunmi.