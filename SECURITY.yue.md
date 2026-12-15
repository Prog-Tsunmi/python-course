# 安全政策

**語言：** [English](./SECURITY.en.md) · [Français](./SECURITY.fr.md) · [Español](./SECURITY.es.md) · [粵語](./SECURITY.yue.md) · [中文](./SECURITY.md)

## 支援版本

| 版本 | 狀態 | 備註 |
| --- | --- | --- |
| 1.9.x | ✅ 接受漏洞回報 | 現時線上網站同 APK |
| ≤ 1.8.x | ❌ 唔再維護 | 請升級到 1.9.x |

網站經 GitHub Pages 發佈；APK 經 GitHub Releases 發佈。舊版本嘅離線快取會由 Service Worker 自動取代，唔使人手處理。

## 點樣回報漏洞

**唔好**開公開 Issue。按優先次序：

1. **GitHub 私密漏洞回報**：repo 嘅 `Security` → `Report a vulnerability`（Private vulnerability reporting）。
2. 如果見唔到呢個入口，就用 repo `Security` 頁面顯示嘅聯絡方法，主旨加前綴 `[SECURITY]`。

麻煩盡量提供：受影響版本／入口（web、PWA、APK、build 腳本）、重現步驟或者最小 PoC、影響評估（資料外洩／篡改／拒絕服務），同埋你嘅環境（瀏覽器版本或者 Android 版本）。

**回覆時限**：3 個工作天內確認收到，7 個工作天內初步評估；修復發佈之後會喺 Release 筆記入面鳴謝（如果你想匿名就唔使寫名）。

## 安全邊界（先讀呢段，慳返一輪溝通）

**呢個項目係教學網站，唔係安全邊界。**

- **批改沙箱唔係隔離環境。** 習題喺你自己瀏覽器入面嘅 Pyodide（CPython 編譯做 WebAssembly）度跑，只可以讀寫頁面嘅虛擬檔案系統，碰唔到你真實硬碟；不過**唔好**當佢係跑唔可信第三方代碼嘅沙箱。
- **學習資料留喺你部裝置。** 進度、筆記、錯題本、每日目標等等全部存喺瀏覽器 `localStorage`／IndexedDB，或者 APK 入面 app 嘅私有目錄。冇帳號系統，亦都唔會將任何資料上傳伺服器。清走瀏覽器資料或者刪咗個 app 就會全部冇晒——呢個係設計咁，唔係缺陷。
- **APK 係 debug 簽名。** Releases 入面嘅 APK 用 Android 預設 debug keystore 簽名（`android:debuggable` 係 true），只係畀個人側載同內部測試用，**唔適合**公開分發，亦唔可以處理敏感資料。
- **第三方 runtime。** Python runtime（Pyodide）由 jsDelivr 載入，鎖定版本 `v0.26.4`，有三個來源備援。而家未用 SRI（受 worker 入面載入限制）；呢個係已知嘅供應鏈暴露：如果 CDN 被攻破，風險會落到 runtime 度。緩解措施：網站 CSP 只准 jsDelivr 來源，已下載嘅版本可以由離線快取繼續用。
- **CSP 狀態。** `default-src 'self'`、`object-src 'none'`、`base-uri 'self'`、`frame-src 'none'`；但 `script-src` 必須保留 `'unsafe-eval'` 同 `'wasm-unsafe-eval'`（Pyodide 編譯 Python 嘅硬性要求），`style-src` 保留 `'unsafe-inline'`。呢啲係刻意取捨，要求「移除 eval」嘅回報唔會受理。
- **GitHub Pages 唔可以送安全回應標頭。** `X-Content-Type-Options`、`Strict-Transport-Security`、`Content-Security-Policy` 呢啲回應標頭設唔到；網站側政策只靠 `index.html` 入面嘅 CSP `<meta>` 標籤生效。

## 唔屬於範圍

- 需要 root／越獄裝置先出現嘅問題。
- 依賴包本身嘅公開 CVE（由 Dependabot 跟進，歡迎提 PR 升級）。
- 課文內容正確性、翻譯質素、介面體驗 → 開普通 Issue 就得。
- 社會工程、實體接觸，或者攻擊 GitHub 帳號本身。

## 供應鏈同 repo 加固現狀

- 依賴漏洞由 `npm audit` 同 Dependabot 雙重跟進；`@capacitor/*` 只自動更新 patch，大版本人手升級並做回歸測試。
- workflow 預設 `contents: read`，只有 release job 先升到 `contents: write`；第三方 action 全部鎖 commit SHA，升級只經 Dependabot PR 引入。
- CodeQL 覆蓋 `actions`／`javascript-typescript`／`python`，用 `security-extended` 查詢集。
- 提交前請跑本地內容一致性同語法檢查（見 `.github/workflows/ci.yml`）。

## 授權

本項目採用 Tsunmi Source Available License v3.5（唔係 OSI 開源授權），詳見 repo 根目錄 `LICENSE`。合理範圍內嘅安全研究不受限制：你可以喺**自己**嘅部署或者本地副本上測試，但唔可以以此分發修改版本。

Copyright (c) 2026 tsunmi.
