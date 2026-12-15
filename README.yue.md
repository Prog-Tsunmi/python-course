# 小白學 Python · 瀏覽器入面就跑得

> Copyright (c) 2026 tsunmi. 採用 [Tsunmi Source Available License v3.5](https://github.com/Prog-Tsunmi/About-Me/blob/main/LICENSE)。本項目適用此授權。

**語言：** [English](./README.en.md) · [Français](./README.fr.md) · [Español](./README.es.md) · [粵語](./README.yue.md) · [中文](./README.md)

一個**純靜態、無後端**嘅闖關式 Python 教程站：78 節課、165 道可以自動判分嘅練習，覆蓋七個板塊——Python 基礎／進階／工程化與發佈／爬蟲／數據分析／Pygame 遊戲開發／API 接入實戰。所有代碼都喺瀏覽器入面用 [Pyodide](https://pyodide.org/) 本地跑，學習進度存喺 `localStorage`，唔使註冊、唔使伺服器、唔使資料庫。

網站內置「使用說明」頁（`#/about`），一句話講清點樣判題、點樣解鎖、有咩限制。

## 多語言（1.5.0 起，1.9.0 補齊新功能文案）

介面內置簡體中文、English、Français、Español、粵語五種語言。語言包喺構建期固化到 `assets/i18n/*.js`，運行時唔會呼叫線上翻譯，離線 PWA、CSP 同私隱邊界不變。

- 切換方式：地址參數 `?lang=en|fr|es|yue`，或者頁面右上角語言選擇器；選擇寫入 `localStorage['pycourse.lang']`。
- 英文、法文、西班牙文由機器翻譯生成，術語經人手覆蓋校正；粵語用香港繁體加粵語常用字詞，屬於「繁體書面粵語」，唔係完整口語粵語。
- 代碼塊、判題腳本、運行輸出、輸入框唔參與翻譯；`PRE / CODE / TEXTAREA / INPUT` 內容保持原樣。

## 穩定版功能

- **1.9.0 新增六項**：淺色主題同閱讀設定（字號 15/16/18、行高三檔，偏好獨立存 `pycourse.prefs`，同學習進度分開）；錯題間隔重複隊列（1/3/7/21/45 天五檔，連續答對 5 輪畢業，複習頁 `#/review`）；每日目標同連續學習（目標條、🔥 連續日數、12 週 84 格熱力圖）；練習中心（`#/practice`，按板塊／難度／題量／篩選組卷，一輪一結）；編輯器增強（行號、Tab/Shift+Tab 縮排、`Ctrl+/` 註釋、括號引號配對、耗時顯示）；學習報告匯出（`.md`）同通關證書（Canvas 生成 PNG，要 78 節全通過 + ≥6 套試卷通過）。

- **1.9.2 安全整改**：逐條處理 Code scanning 嘅 15 條告警——Pyodide CDN 主機白名單（`sw.js`／`pyWorker.js`）、Service Worker 訊息校驗同源、複習卡文案改穩定剝離標籤、報錯示例 regex 補錨點、i18n 日誌改參數化輸出、搜尋索引單趟解實體、工具腳本中間產物改去 `.tmp/`；另開 Dependabot malware alerts。功能同課程內容不變。詳見 [`docs/SECURITY-REVIEW-1.9.2.md`](./docs/SECURITY-REVIEW-1.9.2.md)。
- **1.9.1 加固**：依賴漏洞清零（`tar` 鎖到 8.1.8）、新增 Dependabot 同 `SECURITY.md`、CI 質量門禁（內容／文案／語法／示例可運行性）、CodeQL 轉用 `security-extended`、工作流最小權限 + action 固定 SHA、Android 關閉系統備份。網站功能同課程內容不變。

由 1.4.0 起網站只保留一個穩定版，唔再提供 Beta 頻道切換，原本 Beta 功能全部變做預設能力：

- 完整離線 PWA：快取網站外殼、Pyodide 核心同課程依賴，斷網都可以開課同跑 Python。
- 隨機刷題：可以由「未解決錯題」或者「全部練習」抽題，可以換一題並累計今次通過數。
- 全站搜尋：`⌘K`／`Ctrl+K` 喚起，按章節、小節、練習題三類檢索；索引喺構建期由 `tools/build-search-index.mjs` 生成去 `assets/search-index.json`，運行時本地匹配，斷網可用。
- 錯題本強化：按板塊篩選、按最近出錯或者錯誤次數排序、顯示已解決記錄、人手標記已解決。
- 學習統計增強：28 天累計通過、活躍天數、單日最高練習、最弱板塊，同 28 天學習日曆。
- 學習進度仍然只存喺本機瀏覽器，唔註冊帳號、唔上傳伺服器；Python runtime 按需載入。

安全同 SEO 加固：CSP 限制腳本／連接來源、HTTPS 升級、頁面用途同版權聲明、`robots.txt`、`sitemap.xml`、標準 meta 描述。Pyodide 嚴格喺用戶撳「運行／提交判題」之後先載入。

頁面結構同視覺參考 <https://learn-py.org/>：深色底 + 薄荷綠強調色，首頁 = 大標題 + 可運行示例卡 + 七大板塊目錄；章節頁 = 左邊章節列表 + 中間正文／練習 + 右邊本節目錄。

---

## 1. 文件結構

```
python-course/
├── index.html                  # 唯一入口頁（網站殼：品牌、導航、總進度、#view、footer、toast）
├── assets/
│   ├── css/
│   │   └── style.css           # 全站樣式（深色主題、三欄章節佈局、代碼塊、練習卡、響應式）
│   ├── icons/                  # PWA 192 / 512 SVG 圖標
│   ├── i18n/                  # 五語言靜態語言包（en / fr / es / yue）
│   └── js/
│       ├── app.js              # 路由、首頁、章節頁渲染、判題、解鎖、交互（ES module 入口）
│       ├── i18n.js             # 語言選擇、靜態字典載入、DOM／標題／屬性本地化
│       ├── pyRunner.js         # 主線程側：Worker 生命週期、超時、串行隊列、對外 API
│       ├── pyWorker.js         # Web Worker 入面：載入 Pyodide、執行代碼同判題 harness
│       ├── progress.js         # localStorage 進度層 v2（完成、草稿、筆記、錯題、考試、活動、快照匯入）
│       └── highlight.js        # 自包含 Python 語法高亮（無第三方依賴）
├── content/
│   ├── curriculum.js           # 總裝：合併七個板塊、扁平順序、_sid 注入、查詢函數
│   ├── exams.js                # 8 張考試卷：6 個板塊單元考 + 1 個結業綜合考試（引用已有題目）
│   ├── basic.js                # Python 基礎（14 節）
│   ├── advanced.js             # Python 進階（13 節）
│   ├── engineering.js          # 工程化與發佈（6 節）
│   ├── crawler.js              # Python 爬蟲（11 節）
│   ├── data.js                 # Python 數據分析（10 節）
│   └── pygame.js               # Pygame 遊戲開發（12 節）
├── tools/                      # 只供開發自測，部署時成個目錄可以刪
│   ├── dump-tasks.mjs          # 將全部題目導出成 .tmp/tasks.json
│   ├── validate.py             # 用本機 Python 跑「參考答案 + 判題腳本」，確認每題必過
│   ├── browser-test.py         # Playwright 端到端測試（首頁／判題／解鎖／刷新／草稿）
│   ├── check-exams.mjs         # 代碼匹配測試：考試題引用、板塊歸屬、結業覆蓋
│   ├── feature-test.py         # 新功能端到端測試（模式／筆記／錯題／統計／複習卡／考試／匯入匯出）
│   ├── stable-test.py          # 穩定版 PWA、CSP、離線包、斷網 Python、刷題同日曆測試
│   ├── dump-blocks.mjs         # 將可運行示例代碼塊導出成 .tmp/blocks.json
│   ├── run-blocks.py           # 批量執行全部示例代碼塊
│   ├── check-blocks.py         # 喺瀏覽器逐塊比對實際輸出同靜態參考輸出
│   └── build-mobile.mjs        # 將網站複製去 www/，畀 Capacitor 打包
├── manifest.webmanifest        # PWA 清單（穩定版安裝、獨立視窗）
├── sw.js                       # 離線 Service Worker（網站外殼 + Pyodide runtime）
├── robots.txt / sitemap.xml    # 搜尋引擎說明
├── capacitor.config.json       # Capacitor Android 殼配置（appId / webDir / https scheme）
├── .github/workflows/android.yml # GitHub Actions：構建並發佈穩定版 debug APK
├── package.json                # ESM 標記 + Capacitor 依賴同安卓構建腳本
└── README.md
```

**瀏覽器預覽冇構建步驟**：直接載入 ES module，改完文件刷新就得，亦唔使安裝依賴。只有打安卓 APK 先需要 `npm install`、Capacitor 同 Android SDK。

### 安卓 APK

項目用 **Capacitor WebView 殼**打包，唔係將 Python 教程改寫做原生 Android：

- App 仍然係同一個靜態網站，跑喺系統 WebView 入面；`localStorage` 進度、筆記、錯題同考試記錄會存喺 App 沙盒入面。
- `npm run build:mobile` 將 `index.html`、`assets/`、`content/` 複製去 `www/`，唔注入任何頻道變量。
- GitHub Actions 工作流 `.github/workflows/android.yml` 會裝 Node 22、Java 21、Android SDK，臨時生成 `android/` 工程並執行 `gradle assembleDebug`，上傳 `app-debug.apk` 做 Actions artifact。
- APK 同網站同源同功能，首次啟動即入穩定版；版本由 `package.json` 驅動，而家係 `1.9.0`，發佈做 `v1.9.0-android`；本機可以用 `npm run android:apk` 一次過完成網頁同步、版本寫入同 APK 構建。
- 手動構建（本機要 Java 17+、Android SDK 35）：

```bash
npm install
npx cap add android      # 首次
npm run android:apk      # 同步網頁、寫入 versionCode/versionName、構建 debug APK
# 產物：android/app/build/outputs/apk/debug/app-debug.apk
```

- debug APK 可以直接側載測試；正式發佈包要自己 keystore 簽名，唔可以將密鑰提交去 repo。
- **首次運行仍然要聯網下載 Pyodide**（約 10 MB）；完全離線使用要將 Pyodide 同 pandas／BeautifulSoup 預裝入 APK，體積會明顯變大。
- 匯出進度喺 App 入面會呼叫系統分享面板，將 JSON 備份存去文件或者送去其他 App；匯入仍然走系統文件選擇器。
- Android 返回鍵已接到網站路由：有上一頁就返上一頁，喺首頁再撳一次就退出 App。

---

## 2. 本地預覽

一定要用 HTTP 服務打開（ES module 同 `fetch` 喺 `file://` 下會被瀏覽器攔截）。

```bash
cd python-course
python3 -m http.server 8000
# 打開 http://localhost:8000
```

亦可以用：

```bash
npx serve .          # 或者 npx http-server -p 8000
```

> 首次撳「運行」要由 CDN 下載 Pyodide（約 10 MB），等 5–20 秒；之後再撳就好快。pandas／beautifulsoup4 第一次載入都要額外下載，頁面頂部／判題區會顯示「正在載入 xxx」。

---

## 3. 部署去 GitHub Pages

1. 新建 repo（或者用已有個人網站 repo），將 `python-course/` 入面全部文件推上去。
   - 想喺根路徑 `https://用戶名.github.io/`：直接將 `index.html`、`assets/`、`content/` 放喺 repo 根目錄。
   - 想喺子路徑 `https://用戶名.github.io/python-course/`：成個 `python-course/` 目錄推上去就得（所有引用都係相對路徑，唔使改配置）。
2. repo **Settings → Pages**：Source 揀 `Deploy from a branch`，Branch 揀 `main`，目錄揀 `/ (root)`（或者你放文件嘅目錄）。
3. 等 1–2 分鐘，訪問 Pages 畀嘅地址。
4. 建議順手刪咗 `tools/` 同 `package.json`（唔影響運行，但唔使公開）。

注意：GitHub Pages 走 HTTPS，Pyodide 都由 HTTPS CDN 載入，冇混合內容問題。自訂域名同理。

---

## 4. 功能同實現要點

### 路由

- `#/` 首頁；`#/lesson/<chapterId>` 章節頁；`#catalog-<tag>` 首頁板塊錨點。
- `#/stats` 學習統計；`#/wrong` 錯題本；`#/notes` 我的筆記；`#/exams` 考試中心；`#/exam/<examId>` 單場考試。
- `#/lesson/<id>?task=<taskId>` 會聚焦指定錯題；`?focus=notes` 會滾去本節筆記區。
- 章節順序由 `content/curriculum.js` 決定（基礎 → 進階 → 工程化 → 爬蟲 → 數據分析）。

### 學習模式、闖關同解鎖

- 一節所有練習都通過（`task` 全部標 done）→ 該節完成；無練習嘅章節用「標記本節已完成」。
- 三種學習模式，狀態持久化喺 `mode` 欄位：
  - **闖關版 `guided`**：前一節完成先解鎖下一節，適合由零系統學；
  - **自由版 `free`**：全部章節解鎖，練習照常判題，適合查漏補缺；
  - **複習版 `review`**：全部章節解鎖，頁面突出複習卡同筆記入口，適合考前快速回顧。
- 兼容舊欄位 `free`：`free=true` 等於自由版，舊進度文件仍然可以讀。
- 進度鍵：`localStorage['pycourse.progress.v1']`，v2 結構：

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

刷新之後：完成狀態、草稿代碼、筆記、錯題、考試記錄、活動統計同上次訪問章節都喺。

### 輔助教學、筆記、錯題同統計

- **難度標記**：按題量／時長自動標 `入門／進階／挑戰`，出現喺課程卡同章節標題欄。
- **自動複習卡**：由每節小標題、要點列表、提示／警告同首段提取，彈層展示；唔另外維護一套手寫複習資料。
- **筆記**：每節正文底部有 textarea，輸入自動保存；`#/notes` 統一查看、刪除同跳回章節。
- **錯題本**：判題失敗自動記錄失敗原因、次數同最近時間；同一題通過後標已解決；`#/wrong` 可以跳回原題並聚焦。
- **學習統計**：`#/stats` 展示通關章節、通過練習、連續天數、近 7 天正確率、七大板塊進度、近 7 天活動柱狀圖同考試記錄。

### 進度備份同遷移

側欄底部、使用說明頁同鎖頁都提供「匯出進度／匯入進度」：

- **匯出**：將 `localStorage` 入面 v2 進度快照打包做 `xiaobai-python-progress-YYYY-MM-DD.json`，包含完成章節、通過題目、全部代碼草稿、筆記、錯題、考試記錄、活動統計、上次訪問章節同學習模式，並帶 `app / v / exportedAt / counts` 元信息。
- **匯入**：選文件後先校驗來源同版本（兼容 v1/v2），再顯示「N 節已完成／N 題已通過／N 份草稿／N 份筆記／N 道錯題／匯出時間」摘要同無法對應到當前課程嘅記錄數；確認時可選：
  - **合併**：保留本機進度，完成狀態、草稿、筆記、錯題、考試同活動取並集（同 id 以匯入文件為準）；適合兩部機各學一半。
  - **覆蓋**：用文件整體替換完成狀態、筆記、錯題、考試、活動同學習模式，適合恢復備份；未勾「同時匯入草稿／筆記」時保留本機對應數據，避免誤刪。
- 匯入完成後重新渲染當前頁面，頂部進度、側欄鎖狀態、題目狀態同編輯器草稿即時生效；格式唔對、來源唔係本站、版本唔係 v1/v2 時只提示、唔寫入。
- 仍然完全離線、無帳號，跨設備遷移靠呢個 JSON 文件。

### 單元考同結業考

- `content/exams.js` 定義 8 張卷：`unit-basic / unit-advanced / unit-engineering / unit-crawler / unit-data / unit-pygame / unit-api` 七個板塊單元考，以及 `final` 結業綜合考試。
- 所有 `taskIds` 只引用已有題目，唔新增題庫，避免考試題無法判題；`tools/check-exams.mjs` 會校驗引用完整性、板塊歸屬同結業覆蓋。
- 解鎖：單元考要求對應板塊全部章節通關，結業考要求全部 78 節通關；自由版／複習版可以提前體驗。
- 考試用獨立 `examSession`：逐題提交、獨立判題、獨立計時、時間到自動交卷；成績記喺 `exams`，唔寫普通練習進度，但錯題會入錯題本。
- 單元考同結業考都以 60% 做通過線；可以重考，保留歷史最好成績同通過狀態。

### 判題協議

題目對象欄位：

```js
{
  id: 'data6-t1', title: '按類別分組求和多指標',
  mode: 'tests',            // 'tests' 跑隱藏斷言；'output' 比對打印輸出
  prompt: '<p>題面 HTML</p>',
  starter: '...',           // 初始代碼
  tests: '...',             // Python 斷言腳本（同用戶代碼同一命名空間）
  expect: '...',            // output 模式下期望嘅標準輸出
  hint: '...', solution: '...',
  packages: ['pandas']      // 需要預載入嘅 Pyodide 包
}
```

執行流程（`pyRunner.js` 負責調度，`pyWorker.js` 入面 `HARNESS` 負責執行）：

0. Pyodide 同用戶代碼都跑喺獨立 Web Worker 入面；主線程只負責發訊息、顯示狀態同 30 秒超時計時。超時後直接 `terminate()` Worker，死循環唔會凍結頁面；下次運行會自動重建運行環境。
1. 用戶代碼編譯帶 `ast.PyCF_ALLOW_TOP_LEVEL_AWAIT`，所以 `async/await` 章節可以直接寫頂層 `await`。
2. 喺一個**全新命名空間** `{"__name__": "__main__"}` 入面 `exec`，兩次運行之間唔串變量。
3. `print` 被 tee 去緩衝區，運行結束後賦予 `out_text`，判題腳本可以斷言輸出內容。
4. 判題腳本緊隨用戶代碼喺同一命名空間執行，`assert` 失敗即 `fail`，全部通過即 `pass`。
5. 結果用 `__PYRESULT__ + json` 回傳；介面拿到 `status/output/message/line`。

`output` 模式會做歸一化後逐行嚴格比較（去行尾空格、去首尾空行）。

### 代碼高亮

`highlight.js` 係手寫詞法掃描（關鍵字、內置名、字符串含三引號同前綴、數字、註釋、運算符、函數調用），唔引第三方庫，所以斷網都可以正常顯示（只係代碼跑唔到）。

### 第三方包

`ensurePackages()` 喺 Worker 入面先 `pyodide.loadPackage(name)`；如果官方分發冇呢個包，自動兜底用 `micropip.install(name)`。進入章節時會喺後台預取本章需要嘅包，避免撳「運行」先開始下載。

---

## 5. 自己加課

喺 `content/*.js` 追加一個對象就得（`curriculum.js` 會自動收編並注入 `_sid`）：

```js
{
  id: 'basic10', num: '基礎 10', title: '新的一節', type: 'practice', minutes: 30,
  desc: '一句話簡介',
  intro: '本節導語',
  sections: [
    { h: '小節標題', p: ['段落…'], code: [{ cap: '示例', run: true, code: String.raw`print(1)`, out: '1' }],
      tip: '提示', warn: '警告', list: ['要點'] }
  ],
  tasks: [ /* 見上面嘅判題協議 */ ]
}
```

加完跑一遍自測（第 6 節），確認參考答案能過。

---

## 6. 自測命令（開發用）

```bash
# 1) 導出題目
node tools/dump-tasks.mjs

# 2) 用本機 Python 驗證：165 條參考答案全部通過、starter 唔會直接通過
python3 tools/validate.py

# 3) 起服務後跑端到端（要 playwright + 本機 chromium）
python3 -m http.server 8123 &
python3 tools/browser-test.py

# 4) 新功能端到端測試（模式、筆記、錯題、統計、複習卡、考試、匯入匯出）
python3 tools/feature-test.py

# 5) 考試定義同題庫嘅代碼匹配測試
node tools/check-exams.mjs

# 6) 批量跑全部可運行示例代碼塊，並逐塊比對靜態輸出
node tools/dump-blocks.mjs
python3 tools/run-blocks.py
python3 tools/check-blocks.py

# 7) 考試卷結構同引用匹配
node tools/check-exams.mjs

# 8) 五語言鍵集合一致性（同 CI 同一腳本，缺譯即退出碼 1）
node tools/check-i18n.mjs
```

**提交前必過（同 `.github/workflows/ci.yml` 一致）**：搜尋索引無漂移（`npm run build:index` 後 `git diff --exit-code -- assets/search-index.json`）、全量 JS 語法 `node --check`、`validate.py`、`check-exams.mjs`、`check-i18n.mjs`。呢幾項喺 CI 自動跑。

**發佈前本地必跑**（瀏覽器端 E2E，要真實 Chromium 同 Pyodide CDN，唔入 CI）：`dump-blocks.mjs` + `check-blocks.py`（150/150）、`stable-test.py`、`feature-test.py`、`search-test.py`、`theme-test.py`、`srs-test.py`、`goal-test.py`、`practice-test.py`、`editor-test.py`、`report-test.py`。

安全政策同漏洞上報見 [`SECURITY.md`](./SECURITY.md)；1.9.1 核查結論見 [`docs/SECURITY-REVIEW-1.9.1.md`](./docs/SECURITY-REVIEW-1.9.1.md)，1.9.2 告警分級同整改見 [`docs/SECURITY-REVIEW-1.9.2.md`](./docs/SECURITY-REVIEW-1.9.2.md)。

本次交付前實測結果：

- 165 / 165 條參考答案通過本地判題；無 starter 直接通過。
- 8 張考試卷全部 `taskIds` 可解析，板塊歸屬正確，結業考覆蓋七個板塊；`node tools/check-exams.mjs` 通過。
- 新功能瀏覽器實測（`tools/feature-test.py` 21/21 通過）：三檔模式切換；筆記自動保存同刷新保留；判題失敗入錯題本、通過後自動解決；統計頁數據；複習卡彈層；單元考逐題判分、交卷記錄同交卷後再考一次；v2 匯入匯出（含筆記／錯題）正常；320px 無橫向溢出。
- 瀏覽器端：首頁 7 個板塊、78 節、165 題；章節頁側欄 15 項（14 節 + 全部目錄）；
- `basic00` 標記完成 → `basic01` 解鎖 → 兩題連續通過 → 章節「✓ 已通關」→ 下一節按鈕可撳；
- 刷新後章節狀態、題目狀態、草稿代碼都仲喺；刷新後直接訪問 `basic02` 都正常；
- 自由模式可解鎖鎖定章節；pandas 判題通過（首次約 10.7 秒，含載入）；示例代碼塊內聯運行有輸出；控制台 0 報錯；
- 死循環 `while True: pass` 會喺 30 秒後被強制終止並提示，頁面唔凍結；之後再跑普通代碼能正常恢復；
- 進度匯出／匯入：匯出文件元信息同統計正確；空進度合併後完成狀態、草稿、頂部進度一致；覆蓋模式正確替換完成狀態、未勾草稿時保留本機草稿；非法文件被拒絕且唔彈確認框；
- 78 章逐頁渲染無異常；150 個「可運行」代碼塊喺瀏覽器批量執行，0 報錯，同靜態參考輸出逐塊比對 150/150 匹配（集合順序、計時值、logging 時間戳做規範化）；另有 38 個代碼塊唔給運行按鈕（依賴 input()、sqlite3、真實網絡／文件，或者本身就係故意展示報錯嘅片段）。

---

## 7. 已知局限（提前說明）

1. **一定要聯網**：Pyodide runtime（約 10 MB）同 pandas／beautifulsoup4 都由 jsDelivr CDN 下載。`pyRunner.js` 會依次試 `gcore.jsdelivr.net`、`testingcf.jsdelivr.net`、`cdn.jsdelivr.net` 三個節點，邊個通用邊個；都唔得就畀明確提示。第一次要等幾秒到幾十秒，第二次起走瀏覽器快取。
2. **唔支持 `input()`**：瀏覽器冇 stdin，練習都設計成唔需要交互輸入。要輸入嘅場景請本地跑。
3. **`sqlite3` 喺 Pyodide 入面唔可用**：爬蟲 08 嘅建表／插入／查詢示例標咗「需本地運行」，練習改成寫 SQL 字符串來判題。
4. **網絡請求類示例跑唔到**：爬蟲章節真實 `requests`／`urllib` 抓取代碼標咗「需本地運行」，因為 Pyodide socket 受限、且有同源／CORS 限制。判題只用本地字符串同純邏輯，能正常判。
5. **線程／進程章節限制**：Pyodide 冇真正多線程多進程，`threading` 示例標咗「需本地運行」；`async/await` 完整支持，所以異步練習可以喺瀏覽器做。
6. **進度唔跨設備自動同步**：冇帳號同雲端；換設備請用「匯出進度／匯入進度」人手遷移（草稿都一齊帶走）。
7. **matplotlib 唔喺瀏覽器跑**：包太大、渲染路徑唔同，繪圖示例標「需本地運行」；判題只考「圖表數據準備」（分組、分箱、環比），呢啲係純 pandas。
8. **進度只喺本機**：`localStorage` 係瀏覽器本地存儲，換瀏覽器／清快取／換設備都會丟；建議定期用「匯出進度」留一份 JSON。
9. **判題係「跑斷言」而唔係沙箱**：判題腳本同用戶代碼喺同一命名空間，用戶理論上可以改寫判題用到嘅變量。呢個係學習站，唔係考試系統。
10. **冇帳號、冇排行榜、冇後端**：呢個係畀個人網站用嘅靜態站，全部邏輯喺瀏覽器入面。
11. **首次載入慢**：Pyodide 冷啟動 5–20 秒（網絡差更耐），屬正常；頁面會顯示狀態文案。
12. **單次運行最多 30 秒**：代碼喺 Web Worker 入面執行，超過 30 秒會被強制停止並提示「是否有死循環或超長計算」。呢個係保護頁面唔被卡死；正常練習遠低於上限。真係要跑更耐嘅計算，請拆細或者喺本機跑。
13. **Pygame 視窗同聲音**：瀏覽器 Pygame 課程喺離屏 Surface 上跑，可以自動判題；`display.set_mode()`、真實鍵盤滑鼠事件同音頻設備需要本地裝 `pygame-ce` 運行。
14. **移動端**：佈局做咗響應式（<1080px 摺側欄、<720px 單欄），但手機上寫代碼體驗有限，建議桌面端學習。

---

## 8. 內容地圖

| 板塊 | 節數 | 代表章節 |
| --- | --- | --- |
| Python 基礎 | 14 | 安裝與第一個程序 / List 與 Tuple / 函數 / 面向對象 / 文件讀寫與 json-csv |
| Python 進階 | 13 | 魔法方法 / 元類 / 線程與進程 / 裝飾器 / dataclass / async-await |
| 工程化與發佈 | 6 | pyproject.toml / ruff / pytest / logging / 打包發佈到 PyPI |
| Python 爬蟲 | 11 | 合規邊界 / BeautifulSoup / 翻頁與退避 / 接口抓取 / sqlite3 / 綜合實戰 |
| Python 數據分析 | 10 | DataFrame / 篩選 / 清洗 / 透視表 / 合併 / 可視化 / 兩個綜合項目 |
| Pygame 遊戲開發 | 12 | Surface / 繪圖 / 文字 HUD / 精靈 / 碰撞 / 動畫 / 瓦片地圖 / 接金幣綜合項目 |
