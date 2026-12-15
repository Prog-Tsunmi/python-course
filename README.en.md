# Learn Python for Beginners · Runs right in your browser

> Copyright (c) 2026 tsunmi. Licensed under the [Tsunmi Source Available License v3.5](https://github.com/Prog-Tsunmi/About-Me/blob/main/LICENSE). This license is applicable for this project.

**Language:** [English](./README.en.md) · [Français](./README.fr.md) · [Español](./README.es.md) · [粵語](./README.yue.md) · [中文](./README.md)

A **pure-static, backend-free** level-based Python tutorial site: 78 lessons, 165 auto-graded exercises, covering seven sections — Python basics / advanced / engineering & publishing / web scraping / data analysis / Pygame game development / API integration practice. All code runs locally in the browser with [Pyodide](https://pyodide.org/); learning progress is stored in `localStorage`. No sign-up, no server, no database.

The site has a built-in guide page (`#/about`) that explains in one line how grading works, how unlocking works, and what the limits are.

## Languages (since 1.5.0; new feature copy completed in 1.9.0)

The built-in UI supports Simplified Chinese, English, Français, Español, and 粵語. Language packs are baked into `assets/i18n/*.js` at build time; no online translation is called at runtime, so the offline PWA, CSP, and privacy boundaries are unchanged.

- Switching: URL parameter `?lang=en|fr|es|yue`, or the language selector in the top-right of the page; the choice is saved to `localStorage['pycourse.lang']`.
- English, French, and Spanish are machine translations with manually overridden terminology; Cantonese uses Hong Kong traditional characters with common Cantonese wording — a "written Cantonese", not full spoken Cantonese.
- Code blocks, grading scripts, runtime output, and input boxes are not translated; `PRE / CODE / TEXTAREA / INPUT` content stays as-is.

## Stable-release features

- **1.9.0 added six features:** light theme and reading settings (font size 15/16/18, three line-height levels; preferences stored separately in `pycourse.prefs`, independent of learning progress); spaced-repetition wrong-answer queue (5 intervals of 1/3/7/21/45 days; graduates after 5 consecutive correct rounds; review page `#/review`); daily goal and streak (goal bar, 🔥 streak days, 12-week 84-cell heatmap); practice center (`#/practice`, build a paper by section/difficulty/count/filter, one round at a time); enhanced editor (line numbers, Tab/Shift+Tab indent, `Ctrl+/` comment, bracket & quote matching, elapsed-time display); learning report export (`.md`) and completion certificate (Canvas-generated PNG; requires all 78 lessons passed + ≥6 exam papers passed).

- **1.9.2 security remediation:** handled the 15 Code scanning alerts one by one — Pyodide CDN host allowlist (`sw.js` / `pyWorker.js`), same-origin validation of Service Worker messages, review-card copy changed to stable tag stripping, anchored regex for error examples, parameterized i18n logging, single-pass entity-decoding for the search index, tool-script intermediate products moved to `.tmp/`; Dependabot malware alerts also enabled. Features and course content are unchanged. See [`docs/SECURITY-REVIEW-1.9.2.md`](./docs/SECURITY-REVIEW-1.9.2.md).
- **1.9.1 hardening:** dependency vulnerabilities cleared (pinned `tar` to 8.1.8), added Dependabot and `SECURITY.md`, CI quality gates (content/copy/syntax/executable examples), CodeQL switched to `security-extended`, workflows least privilege + action SHA pinning, Android disabled system backup. Site features and course content are unchanged.

Since 1.4.0 the site keeps only one stable build; there is no Beta channel switch anymore, and the former Beta features are all default capabilities:

- Full offline PWA: caches the site shell, Pyodide core, and course dependencies; lessons open and Python runs even offline.
- Random practice: draw questions from "unsolved wrong answers" or "all exercises"; can skip a question and accumulate this round's passes.
- Site-wide search: invoked with `⌘K` / `Ctrl+K`; searches chapters, sections, and exercises; the index is generated at build time by `tools/build-search-index.mjs` into `assets/search-index.json`, matched locally at runtime, usable offline.
- Enhanced wrong-answer book: filter by section, sort by most recent error or error count, show solved records, mark solved manually.
- Enhanced stats: 28-day cumulative passes, active days, best single-day count, weakest section, and a 28-day learning calendar.
- Progress stays only on the local device; no account, no server upload; the Python runtime loads on demand.

Security and SEO hardening: CSP restricts script/connection origins, HTTPS upgrade, page purpose and copyright notices, `robots.txt`, `sitemap.xml`, standard meta description. Pyodide loads strictly only after the user clicks "Run / Submit for grading".

Layout and visuals reference <https://learn-py.org/>: dark background + mint-green accent; home = large title + runnable example cards + seven-section catalog; chapter page = left chapter list + center body/exercises + right section TOC.

---

## 1. File structure

```
python-course/
├── index.html                  # Single entry page (site shell: brand, nav, overall progress, #view, footer, toast)
├── assets/
│   ├── css/
│   │   └── style.css           # Site-wide styles (dark theme, three-column chapter layout, code blocks, exercise cards, responsive)
│   ├── icons/                  # PWA 192 / 512 SVG icons
│   ├── i18n/                  # Five-language static packs (en / fr / es / yue)
│   └── js/
│       ├── app.js              # Routing, home, chapter rendering, grading, unlocking, interaction (ES module entry)
│       ├── i18n.js             # Language selection, static dictionary loading, DOM/title/attribute localization
│       ├── pyRunner.js         # Main-thread side: Worker lifecycle, timeout, serial queue, public API
│       ├── pyWorker.js         # Inside Web Worker: load Pyodide, run code and grading harness
│       ├── progress.js         # localStorage progress layer v2 (done, drafts, notes, wrong answers, exams, activity, snapshot import)
│       └── highlight.js        # Self-contained Python syntax highlighting (no third-party dependency)
├── content/
│   ├── curriculum.js           # Assembly: merge seven sections, flat order, _sid injection, query functions
│   ├── exams.js                # 8 exam papers: 6 section unit tests + 1 final comprehensive exam (reuse existing questions)
│   ├── basic.js                # Python basics (14 lessons)
│   ├── advanced.js             # Python advanced (13 lessons)
│   ├── engineering.js          # Engineering & publishing (6 lessons)
│   ├── crawler.js              # Python web scraping (11 lessons)
│   ├── data.js                 # Python data analysis (10 lessons)
│   └── pygame.js               # Pygame game development (12 lessons)
├── tools/                      # Development self-test only; the whole dir can be removed at deploy time
│   ├── dump-tasks.mjs          # Export all questions to .tmp/tasks.json
│   ├── validate.py             # Run "reference answer + grading script" with local Python; confirm every question passes
│   ├── browser-test.py         # Playwright end-to-end test (home/grading/unlock/refresh/draft)
│   ├── check-exams.mjs         # Code-matching test: exam references, section ownership, final coverage
│   ├── feature-test.py         # New-feature E2E test (mode/notes/wrong/stats/review card/exam/import-export)
│   ├── stable-test.py          # Stable PWA, CSP, offline pack, offline Python, random practice & calendar tests
│   ├── dump-blocks.mjs         # Export runnable example code blocks to .tmp/blocks.json
│   ├── run-blocks.py           # Batch-execute all example code blocks
│   ├── check-blocks.py         # Compare actual output against static reference output block-by-block in the browser
│   └── build-mobile.mjs        # Copy the site to www/ for Capacitor packaging
├── manifest.webmanifest        # PWA manifest (stable install, standalone window)
├── sw.js                       # Offline Service Worker (site shell + Pyodide runtime)
├── robots.txt / sitemap.xml    # Search-engine instructions
├── capacitor.config.json       # Capacitor Android shell config (appId / webDir / https scheme)
├── .github/workflows/android.yml # GitHub Actions: build and release stable debug APK
├── package.json                # ESM flag + Capacitor dependencies and Android build scripts
└── README.md
```

**The browser preview has no build step:** ES modules load directly; just refresh after editing, and no dependency installation is needed. Only when building the Android APK do you need `npm install`, Capacitor, and the Android SDK.

### Android APK

The project is packaged with a **Capacitor WebView shell**, not by rewriting the Python tutorial as native Android:

- The app is still the same static site, running inside the system WebView; `localStorage` progress, notes, wrong answers, and exam records are saved in the app sandbox.
- `npm run build:mobile` copies `index.html`, `assets/`, and `content/` into `www/`, injecting no channel variables.
- The GitHub Actions workflow `.github/workflows/android.yml` installs Node 22, Java 21, and the Android SDK, generates a temporary `android/` project, runs `gradle assembleDebug`, and uploads `app-debug.apk` as an Actions artifact.
- The APK shares the same source and features as the website; first launch enters the stable build. The version is driven by `package.json`; currently `1.9.0`, released as `v1.9.0-android`. Locally, `npm run android:apk` does web sync, version write, and APK build in one step.
- Manual build (requires Java 17+, Android SDK 35 locally):

```bash
npm install
npx cap add android      # first time only
npm run android:apk      # sync web, write versionCode/versionName, build debug APK
# Output: android/app/build/outputs/apk/debug/app-debug.apk
```

- The debug APK can be side-loaded directly for testing; a release package needs your own keystore signing, and keys must never be committed to the repository.
- **First run still needs network to download Pyodide** (~10 MB); fully offline use requires pre-bundling Pyodide and pandas / BeautifulSoup into the APK, which noticeably increases size.
- Progress export in-app calls the system share panel to save the JSON backup to a file or send it to another app; import still uses the system file picker.
- The Android back button is wired to site routing: go back one page if there is one; press again on the home page to exit the app.

---

## 2. Local preview

You must open it over an HTTP server (ES modules and `fetch` are blocked by the browser under `file://`).

```bash
cd python-course
python3 -m http.server 8000
# Open http://localhost:8000
```

Alternatively:

```bash
npx serve .          # or npx http-server -p 8000
```

> The first "Run" click downloads Pyodide from the CDN (~10 MB), wait 5–20 seconds; later clicks are fast. pandas / beautifulsoup4 also download on first load; the page top / grading area shows "Loading xxx".

---

## 3. Deploy to GitHub Pages

1. Create a repository (or use an existing personal-site repo) and push all files from `python-course/`.
   - To host at the root path `https://username.github.io/`: place `index.html`, `assets/`, `content/` directly in the repo root.
   - To host at a subpath `https://username.github.io/python-course/`: push the whole `python-course/` directory (all references are relative, no config change needed).
2. Repo **Settings → Pages**: Source = `Deploy from a branch`, Branch = `main`, folder = `/ (root)` (or wherever you put the files).
3. Wait 1–2 minutes and visit the address Pages gives you.
4. Optionally delete `tools/` and `package.json` (doesn't affect running, but needn't be public).

Note: GitHub Pages uses HTTPS, and Pyodide loads from an HTTPS CDN, so there are no mixed-content issues; a custom domain works the same way.

---

## 4. Features and implementation notes

### Routing

- `#/` home; `#/lesson/<chapterId>` chapter page; `#catalog-<tag>` home section anchor.
- `#/stats` learning stats; `#/wrong` wrong-answer book; `#/notes` my notes; `#/exams` exam center; `#/exam/<examId>` single exam.
- `#/lesson/<id>?task=<taskId>` focuses a specific wrong answer; `?focus=notes` scrolls to this lesson's notes area.
- Chapter order is decided by `content/curriculum.js` (basics → advanced → engineering → scraping → data analysis).

### Learning modes, levels, and unlocking

- All exercises in a lesson pass (every `task` marked done) → the lesson completes; lessons without exercises use "Mark this lesson complete".
- Three learning modes, persisted in the `mode` field:
  - **Guided `guided`:** the next lesson unlocks only after the previous one completes; good for systematic learning from zero.
  - **Free `free`:** all lessons unlocked; exercises are still graded; good for gap-filling.
  - **Review `review`:** all lessons unlocked; the page highlights review cards and note entries; good for quick pre-exam revision.
- Legacy field `free` compatibility: `free=true` equals Free mode; old progress files still read.
- Progress key: `localStorage['pycourse.progress.v1']`, v2 structure:

```json
{
  "v": 2, "mode": "guided", "free": false, "last": "basic01",
  "done": {"basic00": true}, "task": {"basic01-t1": true},
  "drafts": {"basic01-t2": "print(...)"},
  "notes": {"basic01": "My understanding..."},
  "wrong": {"basic01-t2": {"count": 1, "lastAt": 0, "message": "…", "resolved": false}},
  "exams": {"unit-basic": {"best": 3, "bestTotal": 4, "passed": true, "attempts": 1}},
  "activity": {"2026-12-07": {"runs": 1, "passes": 2, "fails": 1}},
  "updated": 0
}
```

After refresh: completion state, draft code, notes, wrong answers, exam records, activity stats, and last-visited chapter are all retained.

### Teaching aids, notes, wrong answers, and stats

- **Difficulty tags:** auto-marked `Beginner / Intermediate / Challenge` by question count/time; shown on course cards and chapter title bars.
- **Auto review cards:** extracted from each lesson's subheadings, key-point lists, tips/warnings, and first paragraph, shown in a popup; no separate hand-written review material.
- **Notes:** a textarea at the bottom of each lesson body; input autosaves; `#/notes` shows, deletes, and jumps back to lessons.
- **Wrong-answer book:** failed grading auto-records the reason, count, and latest time; once the same question passes it's marked solved; `#/wrong` jumps back and focuses the original question.
- **Learning stats:** `#/stats` shows completed chapters, passed exercises, streak days, recent-7-day accuracy, seven-section progress, recent-7-day activity bar chart, and exam records.

### Progress backup and migration

The sidebar bottom, guide page, and lock page all offer "Export progress / Import progress":

- **Export:** pack the v2 progress snapshot from `localStorage` into `xiaobai-python-progress-YYYY-MM-DD.json`, containing completed chapters, passed questions, all code drafts, notes, wrong answers, exam records, activity stats, last-visited chapter, and learning mode, with `app / v / exportedAt / counts` metadata.
- **Import:** after picking a file, verify source and version first (v1/v2 compatible), then show a summary "N lessons completed / N questions passed / N drafts / N notes / N wrong answers / export time" and the count of records that don't match the current course; on confirm, choose:
  - **Merge:** keep local progress; union completion, drafts, notes, wrong answers, exams, and activity (same id prefers the imported file); good when two devices each studied half.
  - **Overwrite:** replace completion, notes, wrong answers, exams, activity, and mode wholesale with the file; good for restoring a backup; when "also import drafts / notes" is unchecked, corresponding local data is kept to avoid accidental deletion.
- After import, the current page re-renders; top progress, sidebar lock state, question state, and editor drafts take effect immediately; wrong format, non-site source, or non-v1/v2 version only warns and writes nothing.
- Still fully offline, no account; cross-device migration relies on this JSON file.

### Unit and final exams

- `content/exams.js` defines 8 papers: `unit-basic / unit-advanced / unit-engineering / unit-crawler / unit-data / unit-pygame / unit-api` seven section unit tests, plus the `final` comprehensive exam.
- All `taskIds` reference existing questions only, adding no question bank, so exam questions can always be graded; `tools/check-exams.mjs` validates reference integrity, section ownership, and final coverage.
- Unlock: a unit test requires all chapters of its section completed; the final exam requires all 78 chapters completed; Free/Review modes allow early trial.
- Exams use an independent `examSession`: submit question by question, independent grading, independent timer, auto-submit when time's up; scores record in `exams`, don't write normal exercise progress, but wrong answers enter the book.
- Both unit and final exams pass at 60%; retakes allowed, best historical score and pass state are kept.

### Grading protocol

Question object fields:

```js
{
  id: 'data6-t1', title: 'Group-by multi-metric sum',
  mode: 'tests',            // 'tests' runs hidden assertions; 'output' compares printed output
  prompt: '<p>Question HTML</p>',
  starter: '...',           // starter code
  tests: '...',             // Python assertion script (same namespace as user code)
  expect: '...',            // expected stdout in output mode
  hint: '...', solution: '...',
  packages: ['pandas']      // Pyodide packages to preload
}
```

Execution flow (`pyRunner.js` schedules; `HARNESS` in `pyWorker.js` executes):

0. Both Pyodide and user code run in an isolated Web Worker; the main thread only sends messages, shows status, and runs the 30-second timeout. On timeout the Worker is `terminate()`d directly; an infinite loop won't freeze the page; the next run rebuilds the environment automatically.
1. User code compiles with `ast.PyCF_ALLOW_TOP_LEVEL_AWAIT`, so `async/await` lessons can write top-level `await` directly.
2. `exec` in a **fresh namespace** `{"__name__": "__main__"}`; variables don't leak between runs.
3. `print` is tee'd to a buffer and assigned to `out_text` after the run; the grading script can assert on the output.
4. The grading script runs right after user code in the same namespace; a failed `assert` → `fail`, all pass → `pass`.
5. Results are returned as `__PYRESULT__ + json`; the UI receives `status/output/message/line`.

`output` mode normalizes then compares line by line strictly (trim trailing whitespace, strip leading/trailing blank lines).

### Syntax highlighting

`highlight.js` is a hand-written lexer scan (keywords, built-ins, strings incl. triple quotes and prefixes, numbers, comments, operators, function calls); no third-party library, so it displays fine offline (code just can't run).

### Third-party packages

`ensurePackages()` first calls `pyodide.loadPackage(name)` inside the Worker; if the package isn't in the official distribution, it falls back to `micropip.install(name)`. Entering a chapter pre-fetches that chapter's packages in the background, avoiding a download when "Run" is clicked.

---

## 5. Adding your own lessons

Append an object in `content/*.js` (`curriculum.js` auto-collects it and injects `_sid`):

```js
{
  id: 'basic10', num: 'Basics 10', title: 'A new lesson', type: 'practice', minutes: 30,
  desc: 'One-line intro',
  intro: 'This lesson's lead-in',
  sections: [
    { h: 'Subsection title', p: ['Paragraph…'], code: [{ cap: 'Example', run: true, code: String.raw`print(1)`, out: '1' }],
      tip: 'Tip', warn: 'Warning', list: ['Key point'] }
  ],
  tasks: [ /* see the grading protocol above */ ]
}
```

After adding, run the self-tests (section 6) and confirm the reference answer passes.

---

## 6. Self-test commands (development)

```bash
# 1) Export questions
node tools/dump-tasks.mjs

# 2) Verify with local Python: all 165 reference answers pass; starter doesn't pass directly
python3 tools/validate.py

# 3) Serve, then run E2E (needs playwright + local chromium)
python3 -m http.server 8123 &
python3 tools/browser-test.py

# 4) New-feature E2E test (mode, notes, wrong answers, stats, review card, exam, import/export)
python3 tools/feature-test.py

# 5) Code-matching test for exam definitions and question bank
node tools/check-exams.mjs

# 6) Batch-run all runnable example blocks and compare static output block by block
node tools/dump-blocks.mjs
python3 tools/run-blocks.py
python3 tools/check-blocks.py

# 7) Exam paper structure and reference matching
node tools/check-exams.mjs

# 8) Five-language key-set consistency (same script as CI; exit code 1 on missing translations)
node tools/check-i18n.mjs
```

**Must pass before commit (matches `.github/workflows/ci.yml`):** search-index no drift (`npm run build:index` then `git diff --exit-code -- assets/search-index.json`), full JS syntax `node --check`, `validate.py`, `check-exams.mjs`, `check-i18n.mjs`. These run automatically on CI.

**Must run locally before release** (browser E2E, needs real Chromium and Pyodide CDN, not in CI): `dump-blocks.mjs` + `check-blocks.py` (150/150), `stable-test.py`, `feature-test.py`, `search-test.py`, `theme-test.py`, `srs-test.py`, `goal-test.py`, `practice-test.py`, `editor-test.py`, `report-test.py`.

Security policy and vulnerability reporting: see [`SECURITY.md`](./SECURITY.md); 1.9.1 review conclusions in [`docs/SECURITY-REVIEW-1.9.1.md`](./docs/SECURITY-REVIEW-1.9.1.md), and 1.9.2 alert grading & remediation in [`docs/SECURITY-REVIEW-1.9.2.md`](./docs/SECURITY-REVIEW-1.9.2.md).

Measured results before this delivery:

- 165 / 165 reference answers passed local grading; no starter passed directly.
- All 8 exam papers' `taskIds` resolvable, correct section ownership, final exam covers seven sections; `node tools/check-exams.mjs` passed.
- New-feature browser test (`tools/feature-test.py` 21/21 passed): three-mode switching; note autosave and refresh retention; failed grading enters the book, auto-resolves on pass; stats page data; review-card popup; unit test question-by-question grading, submission record and re-take after submit; v2 export/import (incl. notes/wrong answers) works; no horizontal overflow at 320px.
- Browser side: home 7 sections, 78 lessons, 165 questions; chapter page sidebar 15 items (14 lessons + full catalog);
- Mark `basic00` complete → `basic01` unlocks → two questions pass in a row → chapter "✓ Completed" → next-lesson button clickable;
- After refresh, chapter state, question state, and draft code remain; directly visiting `basic02` after refresh works;
- Free mode unlocks locked chapters; pandas grading passed (~10.7 s first time incl. loading); inline example blocks run with output; 0 console errors;
- Infinite loop `while True: pass` is force-terminated after 30 s with a prompt; page doesn't freeze; subsequent normal runs recover;
- Progress export/import: exported metadata and stats correct; after merge with empty progress, completion/drafts/top progress consistent; overwrite mode correctly replaces completion; local drafts kept when drafts unchecked; invalid file rejected without confirm dialog;
- All 78 chapters render without error; 150 "runnable" blocks executed in batch in-browser, 0 errors, and 150/150 matched static reference output block-by-block (set order, timing values, logging timestamps normalized); another 38 blocks have no run button (depend on `input()`, sqlite3, real network/files, or deliberately show errors).

---

## 7. Known limitations (stated up front)

1. **Network required:** Pyodide runtime (~10 MB) and pandas / beautifulsoup4 download from the jsDelivr CDN. `pyRunner.js` tries `gcore.jsdelivr.net`, `testingcf.jsdelivr.net`, `cdn.jsdelivr.net` in order; whichever works; if none works a clear prompt shows. First time takes seconds to tens of seconds; after that the browser cache serves it.
2. **No `input()` support:** there's no stdin in the browser; exercises are designed to need no interactive input. For input scenarios, run locally.
3. **`sqlite3` unavailable in Pyodide:** the crawler-08 create-table/insert/query examples are marked "run locally"; exercises instead write SQL strings for grading.
4. **Network-request examples can't run:** real `requests` / `urllib` fetch code in the scraping chapter is marked "run locally" because Pyodide sockets are restricted and same-origin/CORS limits apply. Grading uses only local strings and pure logic, so it works normally.
5. **Thread/process chapter limits:** Pyodide has no real multithreading/multiprocessing; `threading` examples are marked "run locally"; `async/await` is fully supported, so async exercises can be done in the browser.
6. **No automatic cross-device sync:** no account or cloud; switch devices via manual "Export progress / Import progress" (drafts travel too).
7. **matplotlib doesn't run in the browser:** package too big, different render path; plotting examples marked "run locally"; grading tests only "chart data preparation" (grouping, binning, period-over-period), which is pure pandas.
8. **Progress is local only:** `localStorage` is browser-local storage; changing browser/clearing cache/changing device loses it; periodically export a JSON backup.
9. **Grading "runs assertions", not a sandbox:** the grading script and user code share a namespace; in theory the user could rewrite variables used by grading. This is a learning site, not an exam system.
10. **No account, no leaderboard, no backend:** a static site for personal websites; all logic runs in the browser.
11. **Slow first load:** Pyodide cold start 5–20 s (longer on poor networks); normal; the page shows status text.
12. **Max 30 s per run:** code executes in a Web Worker; over 30 s it's force-stopped with "possible infinite loop or oversized computation" prompt. This protects the page from freezing; normal practice is far below the cap. For genuinely longer computations, split them or run locally.
13. **Pygame windows and sound:** the browser Pygame lessons run on an off-screen Surface and can be graded automatically; `display.set_mode()`, real keyboard/mouse events, and audio devices require local `pygame-ce`.
14. **Mobile:** layout is responsive (sidebar collapses <1080px, single column <720px), but coding on a phone is limited; study on desktop recommended.

---

## 8. Content map

| Section | Lessons | Representative chapters |
| --- | --- | --- |
| Python Basics | 14 | Install & first program / List & Tuple / Functions / OOP / file I/O & json-csv |
| Python Advanced | 13 | Magic methods / metaclasses / threads & processes / decorators / dataclass / async-await |
| Engineering & Publishing | 6 | pyproject.toml / ruff / pytest / logging / package & publish to PyPI |
| Web Scraping | 11 | Compliance boundaries / BeautifulSoup / pagination & backoff / API fetch / sqlite3 / capstone |
| Data Analysis | 10 | DataFrame / filtering / cleaning / pivot tables / merge / visualization / two capstone projects |
| Pygame Development | 12 | Surface / drawing / text HUD / sprites / collision / animation / tile maps / coin-collecting capstone |
