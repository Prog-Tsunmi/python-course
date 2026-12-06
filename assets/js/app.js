import { boards, chapters, chapterById, boardById, chapterIndex } from '../../content/curriculum.js';
import { highlightPython } from './highlight.js';
import { progress } from './progress.js';
import { execute, ensurePackages, warmup, setStatusHandler } from './pyRunner.js';

const view = document.getElementById('view');
const toastEl = document.getElementById('toast');
const hpFill = document.getElementById('hp-fill');
const hpNum = document.getElementById('hp-num');
const codeStore = new Map();
let pyStatus = 'idle';
let pyPkgName = '';
let toastTimer = null;

/* ============================== 基础工具 ============================== */

function toast(msg, kind = '') {
  toastEl.textContent = msg;
  toastEl.className = 'toast show' + (kind ? ' ' + kind : '');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { toastEl.className = 'toast'; }, 3200);
}

function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function chapterTasks(ch) { return ch.tasks || []; }

function isChapterDone(ch) {
  const tasks = chapterTasks(ch);
  if (tasks.length) return tasks.every(t => progress.taskDone(t.id));
  return progress.chapterDone(ch.id);
}

function isUnlocked(ch) {
  if (progress.isFree()) return true;
  const i = chapterIndex(ch.id);
  if (i <= 0) return true;
  return isChapterDone(chapters[i - 1]);
}

function chapterTaskDone(ch) {
  const tasks = chapterTasks(ch);
  return tasks.filter(t => progress.taskDone(t.id)).length;
}

function chapterPct(ch) {
  if (isChapterDone(ch)) return 100;
  const tasks = chapterTasks(ch);
  if (!tasks.length) return 0;
  return Math.round((chapterTaskDone(ch) / tasks.length) * 100);
}

function nextChapterOf(ch) {
  const i = chapterIndex(ch.id);
  return i >= 0 && i < chapters.length - 1 ? chapters[i + 1] : null;
}
function prevChapterOf(ch) {
  const i = chapterIndex(ch.id);
  return i > 0 ? chapters[i - 1] : null;
}

function firstUnfinished() {
  for (const ch of chapters) {
    if (!isChapterDone(ch) && isUnlocked(ch)) return ch;
  }
  return chapters[chapters.length - 1];
}

function updateHeaderProgress() {
  const done = chapters.filter(isChapterDone).length;
  const total = chapters.length;
  hpFill.style.width = (total ? (done / total) * 100 : 0) + '%';
  hpNum.textContent = done + '/' + total;
  hpNum.title = '已通关章节 / 全部章节';
}

function setNavActive(name) {
  document.querySelectorAll('.site-nav a[data-nav]').forEach(a => {
    a.classList.toggle('active', a.dataset.nav === name);
  });
  const cont = document.querySelector('.site-nav a[data-nav="lesson"]');
  if (cont) cont.href = '#/lesson/' + firstUnfinished().id;
}

/* ============================== 进度导出 / 导入 ============================== */

const PROGRESS_APP_ID = 'xiaobai-python-course';
const PROGRESS_FILE_VERSION = 1;

function pad2(n) { return String(n).padStart(2, '0'); }

function chapterDoneInSnapshot(ch, snap) {
  const tasks = chapterTasks(ch);
  return tasks.length
    ? tasks.every(t => snap.task[t.id])
    : !!snap.done[ch.id];
}

function exportProgress() {
  const snap = progress.snapshot();
  const payload = {
    app: PROGRESS_APP_ID,
    kind: 'progress',
    v: PROGRESS_FILE_VERSION,
    exportedAt: new Date().toISOString(),
    site: location.origin + location.pathname,
    counts: {
      chapters: chapters.filter(c => chapterDoneInSnapshot(c, snap)).length,
      tasks: chapters.reduce((n, c) => n + chapterTasks(c).filter(t => snap.task[t.id]).length, 0),
      drafts: Object.keys(snap.drafts || {}).length
    },
    progress: snap
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const d = new Date();
  const name = `xiaobai-python-progress-${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}.json`;
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = name;
  a.rel = 'noopener';
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  toast(`已导出进度：${payload.counts.chapters} 节 / ${payload.counts.tasks} 题`);
}

function parseProgressFile(text) {
  let obj;
  try { obj = JSON.parse(text); } catch (e) { throw new Error('文件不是合法的 JSON'); }
  if (!obj || typeof obj !== 'object') throw new Error('文件内容为空或格式不对');
  if (obj.app && obj.app !== PROGRESS_APP_ID) throw new Error('这不是本站导出的进度文件');
  const root = obj.progress && typeof obj.progress === 'object' ? obj.progress : obj;
  const version = Number(obj.v != null ? obj.v : root.v);
  if (version !== PROGRESS_FILE_VERSION) throw new Error('进度文件版本不支持（需要 v1）');
  if (!root.done && !root.task && !root.drafts) throw new Error('文件里没有可识别的学习进度');

  const chapterIds = new Set(chapters.map(c => c.id));
  const taskIds = new Set(chapters.flatMap(c => chapterTasks(c).map(t => t.id)));
  const done = {};
  const task = {};
  const drafts = {};
  let ignored = 0;

  Object.keys(root.done || {}).forEach(id => {
    if (root.done[id] && chapterIds.has(id)) done[id] = true; else ignored++;
  });
  Object.keys(root.task || {}).forEach(id => {
    if (root.task[id] && taskIds.has(id)) task[id] = true; else ignored++;
  });
  Object.keys(root.drafts || {}).forEach(id => {
    const code = root.drafts[id];
    if (typeof code === 'string' && taskIds.has(id) && code) drafts[id] = code; else ignored++;
  });

  const last = chapterIds.has(root.last) ? root.last : null;
  const snap = { v: PROGRESS_FILE_VERSION, done, task, drafts, last, free: !!root.free, updated: 0 };
  return {
    snap,
    ignored,
    exportedAt: obj.exportedAt || null,
    counts: {
      chapters: chapters.filter(c => chapterDoneInSnapshot(c, snap)).length,
      tasks: Object.keys(task).length,
      drafts: Object.keys(drafts).length
    }
  };
}

function pickProgressFile() {
  return new Promise(resolve => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'application/json,.json';
    input.style.display = 'none';
    let settled = false;
    const finish = (file) => {
      if (settled) return;
      settled = true;
      input.remove();
      resolve(file || null);
    };
    document.body.appendChild(input);
    input.addEventListener('change', () => finish(input.files && input.files[0]));
    // Chrome / Edge / Safari 支持 cancel：用户点了取消也要把 Promise 收掉，避免留下未完成的输入框
    input.addEventListener('cancel', () => finish(null));
    input.click();
  });
}

async function importProgress() {
  const file = await pickProgressFile();
  if (!file) return;
  if (file.size > 5 * 1024 * 1024) {
    toast('进度文件超过 5 MB，请确认选的是本站导出的 JSON', 'warn');
    return;
  }
  let parsed;
  try {
    parsed = parseProgressFile(await file.text());
  } catch (e) {
    toast(e.message || '导入失败：文件格式不对', 'warn');
    return;
  }
  openImportDialog(parsed, file.name);
}

function openImportDialog(parsed, fileName) {
  const { counts, ignored } = parsed;
  const when = parsed.exportedAt ? new Date(parsed.exportedAt) : null;
  const whenText = when && !isNaN(when) ? when.toLocaleString('zh-CN') : '未知时间';
  const mask = document.createElement('div');
  mask.className = 'modal-mask';
  mask.innerHTML = `
    <div class="modal-card import-card" role="dialog" aria-modal="true" aria-labelledby="import-title" tabindex="-1">
      <h3 id="import-title">导入学习进度</h3>
      <div class="import-file">文件：${esc(fileName)}</div>
      <div class="import-stats">
        <span><b>${counts.chapters}</b> 节已完成</span>
        <span><b>${counts.tasks}</b> 题已通过</span>
        <span><b>${counts.drafts}</b> 份草稿</span>
      </div>
      <div class="import-note">导出时间：${esc(whenText)}${ignored ? ` · 已忽略 ${ignored} 条无法对应到当前课程的记录` : ''}</div>
      <div class="import-modes">
        <label class="import-mode">
          <input type="radio" name="import-mode" value="merge" checked>
          <span><b>合并</b><small>保留现有进度，把文件里的完成状态和草稿并进来</small></span>
        </label>
        <label class="import-mode">
          <input type="radio" name="import-mode" value="overwrite">
          <span><b>覆盖</b><small>用文件里的进度替换当前进度，适合恢复备份</small></span>
        </label>
      </div>
      ${counts.drafts ? `<label class="import-drafts"><input type="checkbox" id="import-drafts" checked> 同时导入 ${counts.drafts} 份代码草稿</label>` : ''}
      <p class="import-warn">导入后当前页面会立即刷新；建议先导出一次现有进度做备份。</p>
      <div class="modal-actions">
        <button class="btn btn-ghost" data-modal="cancel">取消</button>
        <button class="btn btn-primary" data-modal="confirm">确认导入</button>
      </div>
    </div>`;
  document.body.appendChild(mask);
  const previousFocus = document.activeElement;
  const card = mask.querySelector('.modal-card');
  const firstRadio = mask.querySelector('input[name="import-mode"]');
  if (firstRadio) firstRadio.focus(); else card.focus();

  const close = () => {
    mask.remove();
    document.removeEventListener('keydown', onKey);
    if (previousFocus && previousFocus.isConnected && previousFocus.focus) previousFocus.focus();
  };
  const onKey = (e) => {
    if (e.key === 'Escape') { close(); return; }
    if (e.key !== 'Tab') return;
    const items = [...mask.querySelectorAll('button, input, [href], select, textarea')].filter(el => !el.disabled);
    if (!items.length) return;
    const first = items[0], last = items[items.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  };
  document.addEventListener('keydown', onKey);
  mask.addEventListener('click', (e) => { if (e.target === mask) close(); });
  mask.querySelector('[data-modal="cancel"]').onclick = close;
  mask.querySelector('[data-modal="confirm"]').onclick = () => {
    const mode = mask.querySelector('input[name="import-mode"]:checked').value;
    const draftsBox = mask.querySelector('#import-drafts');
    const includeDrafts = draftsBox ? draftsBox.checked : false;
    progress.applySnapshot(parsed.snap, { mode, includeDrafts });
    close();
    route(true);
    window.scrollTo({ top: 0 });
    toast(mode === 'overwrite' ? '进度已覆盖，页面已刷新' : '进度已合并，页面已刷新');
  };
}

/* ============================== 首页 ============================== */

function renderAbout() {
  document.title = '使用说明 · 小白学 Python';
  const total = chapters.length;
  const tasks = chapters.reduce((s, c) => s + (c.tasks || []).length, 0);
  view.innerHTML = `
    <div class="lesson-shell about-shell">
      <div class="lesson-toolbar">
        <a class="lt-back" href="#/">← 回到课程目录</a>
        <span class="lt-board">使用说明</span>
      </div>
      <main class="lesson-main prose about-main">
        <div class="lesson-head">
          <div class="crumb">关于这个站点</div>
          <h1>怎么用、怎么算通过、有什么限制</h1>
          <div class="lesson-meta">
            <span class="pill">${total} 节</span>
            <span class="pill">${tasks} 道练习</span>
            <span class="pill">纯静态 · 无后端</span>
          </div>
        </div>

        <div class="lesson-intro">所有 Python 代码都在你的浏览器里运行（Pyodide + WebAssembly），代码和进度都不会上传到任何服务器。</div>

        <h2>三步开始</h2>
        <ol>
          <li>点首页的「开始第一节」按顺序学；想先随便翻，可以在任意章节侧栏点「解锁全部章节」。</li>
          <li>读正文，遇到代码块点 <strong>▶ 运行</strong>，看输出对不对。</li>
          <li>做练习题：在编辑器里写代码，点 <strong>✓ 提交判题</strong>；全部通过就通关，下一节自动解锁。</li>
        </ol>

        <h2>判题与解锁规则</h2>
        <ul>
          <li>判题有两种：<strong>比对输出</strong>（你打印的内容要和期望完全一致）和<strong>跑隐藏断言</strong>（用你的变量/函数去验证结果）。</li>
          <li>一节的所有题都「✓ 已通过」才算通关；没有练习的章节（如第 0 节）读完后点「标记本节已完成」即可。</li>
          <li>只有前一节通关，下一节才解锁。想随便翻，可以点侧栏的「解锁全部章节（自由浏览）」，随时能切回闯关模式。</li>
          <li>卡住时先点「💡 提示」，再不行点「👀 参考答案」，看懂后自己重写一遍。</li>
        </ul>

        <h2>快捷键</h2>
        <ul>
          <li><code>Ctrl / ⌘ + Enter</code>：直接提交判题（在编辑器内）。</li>
          <li><code>Tab</code> / <code>Shift + Tab</code>：缩进或反缩进；选中多行时会整块移动。</li>
          <li>代码会自动存草稿，刷新页面不丢；点「↺ 重置代码」回到初始状态。</li>
        </ul>

        <h2>进度存在哪儿</h2>
        <ul>
          <li>存在浏览器 <code>localStorage</code> 的 <code>pycourse.progress.v1</code> 里：完成状态、草稿、上次访问的章节。</li>
          <li>换浏览器、清缓存、换设备都会丢；这是纯静态站的取舍（没有账号系统）。</li>
          <li>侧栏底部有「重置学习进度」，会清空所有记录。</li>
        </ul>

        <h2>备份与迁移</h2>
        <ul>
          <li>侧栏底部或本页下方可以<strong>导出进度</strong>：生成一个 JSON 文件，含完成状态、每道题草稿、上次访问章节。</li>
          <li><strong>导入进度</strong>时可以选择「合并」（保留本机进度、取并集）或「覆盖」（整体恢复备份），并决定是否带入代码草稿。</li>
          <li>适合换电脑、换浏览器、重装系统前备份；导入完成后页面会立即刷新。</li>
        </ul>
        <div class="about-backup">
          <button class="btn btn-sm" data-act="export-progress">导出当前进度</button>
          <button class="btn btn-sm" data-act="import-progress">导入进度文件</button>
        </div>

        <h2>已知限制（重要）</h2>
        <ul>
          <li><strong>需要联网</strong>：Pyodide 运行时与 pandas / beautifulsoup4 从 CDN 下载，第一次点运行要等几秒到几十秒。</li>
          <li><strong>不支持 input()</strong>：浏览器里没有标准输入，练习都不需要你输入。</li>
          <li><strong>真实网络请求、线程/进程、matplotlib 绘图</strong>：这些示例标了「需本地运行」，请在本地 Python 里跑；判题本身仍然可以在浏览器完成。</li>
          <li><strong>不同步</strong>：没有账号、没有云端备份、没有排行榜。</li>
        </ul>

        <h2>五个板块</h2>
        ${boards.map(b => `<p><strong>${b.name}</strong>（${b.chapters.length} 节）—— ${b.desc}</p>`).join('')}

        <p style="margin-top:32px"><a class="btn btn-primary" href="#/">开始学习 →</a></p>
      </main>
    </div>`;
  bindCommonEvents();
}

function renderHome() {
  setNavActive('home');
  document.title = '小白学 Python · 浏览器里就能跑';

  const totalTasks = chapters.reduce((s, c) => s + chapterTasks(c).length, 0);
  const doneTasks = chapters.reduce((s, c) => s + chapterTaskDone(c), 0);
  const startCh = firstUnfinished();
  const demoCh = chapters.find(c => c.id === 'basic01') || chapters[0];
  const demoTask = chapterTasks(demoCh)[0];

  view.innerHTML = `
    <section class="hero">
      <span class="hero-eyebrow">从零基础到工程实践 · 闯关式学习</span>
      <h1>小白学 Python</h1>
      <p class="hero-sub">
        五大板块、<strong>${chapters.length}</strong> 节课、<strong>${totalTasks}</strong> 道自动判题练习。
        代码<strong>当场学、当场跑</strong>，做完整节练习就解锁下一节，像游戏通关一样把 Python 学扎实。
        不用装环境，浏览器里就能运行真正的 Python。
      </p>
      <div class="hero-actions">
        <a class="btn btn-primary" href="#/lesson/${startCh.id}">${doneTasks === 0 ? '开始第一节' : '继续学习'} →</a>
        <a class="btn" href="#catalog-basics">查看课程目录</a>
      </div>
      <div class="hero-stats">
        <span><b>${boards.length}</b> 个板块</span>
        <span><b>${chapters.length}</b> 节课程</span>
        <span><b>${totalTasks}</b> 道练习</span>
        <span>练习进度 <b>${doneTasks}/${totalTasks}</b></span>
        <span>Pyodide <b>${pyStatus === 'ready' ? '已就绪' : '按需加载'}</b></span>
      </div>
    </section>

    <section class="demo-wrap">
      <div class="demo-card">
        <div class="demo-head">
          <span class="dot-live"></span>
          <b>第 1 题 · 向 Python 打个招呼</b>
          <span>不用注册、不用安装，先跑一行代码试试</span>
        </div>
        <div class="demo-body">
          ${renderTask(demoTask, { compact: true, demo: true })}
        </div>
        <div class="demo-foot">
          <span>试运行不计入进度 · Ctrl / ⌘ + Enter 提交判题</span>
        </div>
      </div>
    </section>

    <section class="catalog" id="catalog">
      <div class="catalog-head">
        <h2>课程目录</h2>
        <p>从零基础到工程实践分段循序渐进，章节之间穿插实战，每章配渐进练习题。学完基础，可以接着学爬虫和数据分析。</p>
        <div class="board-tabs">
          ${boards.map(b => `<a href="#catalog-${b.tag}">${b.name}<span>${b.chapters.length} 节</span></a>`).join('')}
        </div>
      </div>
      ${boards.map(renderBoardSection).join('')}
    </section>
  `;

  bindEditorEvents();
  initDemoTask(demoTask);
}

function renderBoardSection(board) {
  const done = board.chapters.filter(isChapterDone).length;
  const pct = Math.round((done / board.chapters.length) * 100);
  return `
    <div class="board-section" id="catalog-${board.tag}">
      <div class="board-title">
        <h3>${board.name}</h3>
        <p>${board.desc}</p>
        <span class="board-pct">${done}/${board.chapters.length}</span>
        <span class="board-count">${pct}%</span>
      </div>
      <div class="chapter-list">
        ${board.chapters.map(renderChapterCard).join('')}
      </div>
    </div>
  `;
}

function renderChapterCard(ch) {
  const done = isChapterDone(ch);
  const unlocked = isUnlocked(ch);
  const tasks = chapterTasks(ch);
  const typePill = tasks.length
    ? `<span class="pill pill-task">实战 · ${tasks.length} 题</span>`
    : `<span class="pill pill-read">概念阅读</span>`;
  const meta = done
    ? `<span class="pill pill-done">✓ 已完成</span>`
    : (unlocked ? '' : `<span class="pill pill-lock">🔒 未解锁</span>`);

  return `
    <a class="chapter-card ${done ? 'is-done' : ''} ${unlocked ? '' : 'is-locked'}"
       href="#/lesson/${ch.id}">
      <div class="cc-top">
        <span class="cc-num"><b>${ch.num}</b></span>
        ${typePill}
        <span class="cc-type">${meta}</span>
      </div>
      <h4 class="cc-title">${ch.title}</h4>
      <p class="cc-desc">${ch.desc}</p>
      <div class="cc-meta">
        <span>⏱ ${ch.minutes} 分钟</span>
        ${tasks.length ? '' : '<span>📖 无练习题</span>'}
      </div>
      <div class="cc-bar"><span class="mini-track"><i style="width:${chapterPct(ch)}%"></i></span></div>
      <div class="cc-foot">
        <span class="cc-go">${done ? '复习 →' : (unlocked ? '先通读 →' : '完成后解锁')}</span>
        <span class="cc-lock">${done ? '✓' : (unlocked ? '' : '🔒')}</span>
      </div>
    </a>
  `;
}

// 首页示例题用一个轻量任务卡：不做判题解锁，只演示运行 + 判分
function initDemoTask(task) {
  const wrap = document.querySelector('[data-demo-task="' + task.id + '"]');
  if (!wrap) return;
  const ta = wrap.querySelector('.ed-area');
  if (!ta) return;
  // 示例题不读正式草稿，避免把用户正在做的题目代码带到首页
  ta.value = task.starter || '';
  autoGrow(ta);
  syncEditorChrome(wrap, ta);
}

/* ============================== 章节页 ============================== */

function renderLesson(ch) {
  setNavActive('lesson');
  document.title = ch.title + ' · 小白学 Python';

  if (!isUnlocked(ch)) {
    const prev = prevChapterOf(ch);
    view.innerHTML = `
      <div class="lesson-shell">
        <div class="lesson-toolbar">
          <a class="lt-back" href="#/">← 课程目录</a>
          <span class="lt-board">${boardById(ch.board).name}</span>
          <span class="lt-pos">第 ${chapterIndex(ch.id) + 1} / ${chapters.length} 节</span>
        </div>
        <div class="card" style="margin:48px auto;max-width:560px;padding:32px;text-align:center">
          <div style="font-size:34px;line-height:1">🔒</div>
          <h2 style="margin:14px 0 8px;color:var(--fg);font-size:19px">《${ch.title}》还没解锁</h2>
          <p style="margin:0;color:var(--fg-subtle);font-size:14px;line-height:1.85">
            ${prev
              ? (chapterTasks(prev).length
                  ? `先把《${prev.title}》的 ${chapterTasks(prev).length} 道练习做完，就会自动解锁这一节。`
                  : `先读完《${prev.title}》并点「标记本节已完成」，就会解锁这一节。`)
              : '完成上一节即可解锁。'}
          </p>
          <div style="margin-top:20px;display:flex;gap:10px;justify-content:center;flex-wrap:wrap">
            ${prev ? `<a class="btn btn-primary" href="#/lesson/${prev.id}">${chapterTasks(prev).length ? '去做上一节的练习' : '去读上一节'}</a>` : ''}
            <a class="btn" href="#/">回到课程目录</a>
            <button class="btn btn-ghost" data-act="free-mode">解锁全部章节（自由浏览）</button>
          </div>
          <div class="lock-tools">
            <button class="link-btn" data-act="import-progress">导入进度</button>
            <button class="link-btn" data-act="export-progress">导出当前进度</button>
          </div>
        </div>
      </div>`;
    bindCommonEvents();
    return;
  }

  progress.setLast(ch.id);
  const board = boardById(ch.board);
  const idx = chapterIndex(ch.id);
  const prev = prevChapterOf(ch);
  const next = nextChapterOf(ch);
  const tasks = chapterTasks(ch);
  const doneCount = chapterTaskDone(ch);

  view.innerHTML = `
    <div class="lesson-shell">
      <div class="lesson-toolbar">
        <a class="lt-back" href="#/">← 课程目录</a>
        <span class="lt-board">${board.name}</span>
        <span class="lt-pos">第 ${idx + 1} / ${chapters.length} 节</span>
        <div class="lt-nav">
          ${prev ? `<a class="btn btn-sm" href="#/lesson/${prev.id}">← 上一节</a>` : ''}
          ${next
            ? `<a class="btn btn-sm ${isUnlocked(next) ? '' : 'is-locked'}" href="#/lesson/${next.id}" ${isUnlocked(next) ? '' : 'data-act="locked-next"'}>下一节 ${isUnlocked(next) ? '→' : '🔒'}</a>`
            : ''}
        </div>
      </div>

      <div class="lesson-columns">
        <aside class="lesson-sidebar">
          ${renderSidebar(ch)}
        </aside>

        <main class="lesson-main">
          <div class="lesson-head">
            <div class="crumb">${board.name} / ${ch.num}</div>
            <h1>${ch.title}</h1>
            <div class="lesson-meta">
              ${tasks.length ? `<span class="pill pill-task">实战章节 · ${tasks.length} 题</span>` : `<span class="pill pill-read">概念阅读</span>`}
              <span class="pill">⏱ ${ch.minutes} 分钟</span>
              ${tasks.length ? '' : '<span class="pill">📖 无练习题</span>'}
              <span class="pill ${isChapterDone(ch) ? 'pill-done' : ''}" data-role="chapter-state">${isChapterDone(ch) ? '✓ 已通关' : '未完成'}</span>
            </div>
          </div>

          ${ch.intro ? `<div class="lesson-intro">${ch.intro}</div>` : ''}

          <article class="prose">
            ${ch.sections.map(sec => renderSection(sec, ch)).join('')}
          </article>

          ${tasks.length ? `
          <section class="tasks" id="tasks">
            <div class="tasks-head">
              <h2>✍️ 练习题 <span class="tcount">${tasks.length} 题</span></h2>
              <span class="tprog" data-role="task-progress">${doneCount} / ${tasks.length} 已通过</span>
            </div>
            <p style="margin:0;color:var(--fg-subtle);font-size:13px;line-height:1.8">
              在编辑器里写代码，点「提交判题」。全部通过后本节自动通关，并解锁下一节。代码会随输入自动保存。
            </p>
            ${tasks.map((t, i) => renderTask(t, { index: i + 1 })).join('')}
          </section>` : `
          <section class="tasks" id="tasks">
            <div class="tasks-head"><h2>📖 本节没有练习题</h2></div>
            <p style="color:var(--fg-subtle);font-size:13.5px;line-height:1.85;margin:0 0 14px">
              这一节是概念与工具介绍，读完后点下面的按钮标记完成，即可解锁下一节。
            </p>
            ${progress.chapterDone(ch.id)
              ? `<span class="pill pill-done" style="font-size:13px;padding:7px 12px">✓ 本节已完成</span>`
              : `<button class="btn btn-primary" data-act="mark-read" data-ch="${ch.id}">标记本节已完成</button>`}
          </section>`}

          <nav class="lesson-footnav">
            ${prev ? `<a class="footnav-card" href="#/lesson/${prev.id}">
              <span class="fn-dir">← 上一节</span><span class="fn-title">${prev.title}</span></a>`
              : `<a class="footnav-card" href="#/"><span class="fn-dir">← 返回</span><span class="fn-title">课程目录</span></a>`}
            ${next
              ? `<a class="footnav-card next ${isUnlocked(next) ? '' : 'locked'}" href="#/lesson/${next.id}" data-role="foot-next" ${isUnlocked(next) ? '' : 'data-act="locked-next"'}>
                  <span class="fn-dir">下一节 ${isUnlocked(next) ? '→' : '🔒（先完成本节）'}</span><span class="fn-title">${next.title}</span></a>`
              : `<a class="footnav-card next" href="#/"><span class="fn-dir">已经是最后一节</span><span class="fn-title">去课程目录复习 →</span></a>`}
          </nav>
        </main>

        <aside class="lesson-toc" id="lesson-toc">
          ${renderToc(ch)}
        </aside>
      </div>
    </div>`;

  bindEditorEvents();
  bindCommonEvents();
  setupTocScroll();
  const activeSb = view.querySelector('.sb-item.active');
  if (activeSb && activeSb.scrollIntoView) activeSb.scrollIntoView({ block: 'nearest' });
  // 提前把本节要用的库下载好：用户读正文时就开始，点「运行」时不用干等
  const pkgs = [...new Set([...(ch.packages || []), ...tasks.flatMap(t => t.packages || [])])];
  if (pkgs.length) ensurePackages(pkgs).catch(() => {});

  // 恢复草稿并渲染
  tasks.forEach(t => {
    const wrap = document.querySelector(`[data-task="${t.id}"]`);
    if (!wrap) return;
    const ta = wrap.querySelector('.ed-area');
    ta.value = progress.getDraft(t.id) || t.starter || '';
    autoGrow(ta);
    syncEditorChrome(wrap, ta);
    if (progress.taskDone(t.id)) markTaskUI(wrap, t, true);
  });
}

function renderSidebar(ch) {
  const board = boardById(ch.board);
  const done = board.chapters.filter(isChapterDone).length;
  const pct = Math.round((done / board.chapters.length) * 100);
  return `
    <div class="sb-board">${board.tag}</div>
    <div class="sb-title">${board.name}</div>
    <div class="sb-progress">
      <span class="mini-track"><i style="width:${pct}%"></i></span>
      <span>${done}/${board.chapters.length}</span>
    </div>
    ${board.chapters.map(c => {
      const isDone = isChapterDone(c);
      const unlocked = isUnlocked(c);
      return `<a class="sb-item ${c.id === ch.id ? 'active' : ''} ${isDone ? 'done' : ''} ${unlocked ? '' : 'locked'}"
        href="#/lesson/${c.id}" data-sb="${c.id}" ${unlocked ? '' : 'data-act="locked-next"'}>
        <span class="sb-num">${c.num}</span>
        <span class="sb-name">${c.title}</span>
        <span class="sb-state">${isDone ? '✓' : (unlocked ? '' : '🔒')}</span>
      </a>`;
    }).join('')}
    <div style="margin-top:16px;padding-top:14px;border-top:1px solid var(--line)">
      <a class="sb-item" href="#/"><span class="sb-num">↩</span><span class="sb-name">全部课程目录</span></a>
      <div class="sb-tools">
        <button class="link-btn" data-act="free-mode">${progress.isFree() ? '恢复闯关模式' : '解锁全部章节'}</button>
        <button class="link-btn" data-act="export-progress">导出进度</button>
        <button class="link-btn" data-act="import-progress">导入进度</button>
        <button class="link-btn" data-act="reset-progress">重置学习进度</button>
      </div>
    </div>
  `;
}

function renderSection(sec, ch) {
  let html = '';
  if (sec.h) html += `<h2 id="sec-${sec._sid}">${sec.h}</h2>`;
  if (sec.p) html += sec.p.map(t => `<p>${t}</p>`).join('');
  if (sec.list) html += `<ul>${sec.list.map(t => `<li>${t}</li>`).join('')}</ul>`;
  if (sec.table) {
    html += `<div class="table-wrap"><table><thead><tr>${sec.table.head.map(h => `<th>${h}</th>`).join('')}</tr></thead>
      <tbody>${sec.table.rows.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  }
  if (sec.code) html += sec.code.map(item => renderCodeBlock(item, ch)).join('');
  if (sec.tip) html += `<div class="note note-tip"><span class="n-ico">💡</span><div>${sec.tip}</div></div>`;
  if (sec.warn) html += `<div class="note note-warn"><span class="n-ico">⚠️</span><div>${sec.warn}</div></div>`;
  return html;
}

function renderCodeBlock(item, ch) {
  const key = 'cb' + Math.random().toString(36).slice(2, 9);
  // 章节级依赖（pandas / bs4）要跟着代码块一起带上，否则点了「运行」才发现缺包
  const packages = [...new Set([...(ch && ch.packages || []), ...(item.packages || [])])];
  codeStore.set(key, { ...item, packages });
  const runBtn = item.run === false
    ? `<span class="pill" style="font-size:10.5px" title="这段代码依赖本地环境（如文件、sqlite），浏览器里不能直接跑">需本地运行</span>`
    : `<button class="cb-btn run" data-run="${key}">▶ 运行</button>`;
  const isErrOut = item.out && /^Traceback|Error:/m.test(item.out);
  const outHtml = item.out
    ? `<div class="cb-out ${isErrOut ? 'err' : 'ok'}"><span class="o-label">${isErrOut ? '报错示例' : '输出'}</span>${esc(item.out)}</div>`
    : '';
  return `
    <div class="codeblock">
      <div class="cb-bar">
        <div class="cb-dots"><i></i><i></i><i></i></div>
        <span class="cb-lang">python</span>
        ${item.cap ? `<span class="cb-cap">· ${item.cap}</span>` : ''}
        <div class="cb-actions">
          <button class="cb-btn" data-copy="${key}">复制</button>
          ${runBtn}
        </div>
      </div>
      <pre class="cb-code"><code>${highlightPython(item.code)}</code></pre>
      ${outHtml}
    </div>`;
}

function renderToc(ch) {
  const items = ch.sections.filter(s => s.h).map(s => {
    const sid = 'sec-' + s._sid;
    return `<a class="toc-item" href="#${sid}" data-toc="${sid}">${s.h}</a>`;
  });
  const tasks = chapterTasks(ch).length;
  return `
    <div class="toc-title">本节目录</div>
    ${items.join('')}
    <div class="toc-sep"></div>
    ${tasks ? `<a class="toc-item" href="#tasks" data-toc="tasks">✍️ 练习题（${tasks}）</a>` : ''}
  `;
}

function renderTask(task, opts = {}) {
  // 首页示例题只是试玩，不读取正式进度，避免把示例状态当成学习记录
  const passed = opts.demo ? false : progress.taskDone(task.id);
  return `
    <div class="task ${passed ? 'passed' : ''}" data-task="${task.id}" data-mode="${task.mode}"
      ${opts.demo ? `data-demo-task="${task.id}" data-demo="1"` : ''}>
      <div class="task-head">
        ${opts.demo ? '' : `<span class="task-idx">任务 ${opts.index || 1}</span>`}
        <span class="task-title">${task.title}</span>
        <span class="task-state ${passed ? 's2' : 's0'}">${passed ? '✓ 已通过' : '未完成'}</span>
      </div>
      <div class="task-body">
        <div class="task-prompt">${task.prompt}</div>
        <div class="editor">
          <div class="ed-bar">
            <span>python</span>
            <span class="ed-pos"></span>
          </div>
          <textarea class="ed-area" spellcheck="false" autocapitalize="off" autocomplete="off"
            aria-label="代码编辑器" placeholder="# 在这里写代码"></textarea>
          <div class="ed-out" hidden></div>
        </div>
      </div>
      <div class="task-foot">
        <button class="btn btn-run btn-sm" data-act="run-task">▶ 运行</button>
        <button class="btn btn-primary btn-sm" data-act="judge-task">✓ 提交判题</button>
        <span class="spacer"></span>
        ${task.hint ? `<button class="link-btn" data-act="toggle-hint">💡 提示</button>` : ''}
        ${task.solution ? `<button class="link-btn" data-act="toggle-solution">👀 参考答案</button>` : ''}
        <button class="link-btn" data-act="reset-task">↺ 重置代码</button>
      </div>
      ${task.hint ? `<div class="drawer" data-drawer="hint" hidden>${task.hint}</div>` : ''}
      ${task.solution ? `<pre class="drawer solution" data-drawer="solution" hidden>${esc(task.solution)}</pre>` : ''}
    </div>`;
}

/* ============================== 编辑器与判题 ============================== */

function bindEditorEvents() {
  view.querySelectorAll('.task').forEach(wrap => {
    const ta = wrap.querySelector('.ed-area');
    if (!ta) return;
    ta.addEventListener('input', () => {
      autoGrow(ta);
      syncEditorChrome(wrap, ta);
      // 示例题不写入正式草稿；正式题立即更新内存，落盘由 progress 合并写入，刷新/关页不丢最后输入
      if (wrap.dataset.demo !== '1') progress.setDraft(wrap.dataset.task, ta.value);
    });
    ta.addEventListener('keydown', (e) => {
      if (e.key === 'Tab') {
        e.preventDefault();
        const v = ta.value, s0 = ta.selectionStart, s1 = ta.selectionEnd;
        const lineStart = v.lastIndexOf('\n', s0 - 1) + 1;
        const nlAfter = v.indexOf('\n', s1);
        const lineEnd = nlAfter === -1 ? v.length : nlAfter;
        const block = v.slice(lineStart, lineEnd);
        if (e.shiftKey) {
          const removed = block.split('\n').map(l => {
            const m = l.match(/^ {1,4}/);
            return m ? l.slice(m[0].length) : l;
          });
          const nb = removed.join('\n');
          ta.value = v.slice(0, lineStart) + nb + v.slice(lineEnd);
          ta.selectionStart = ta.selectionEnd = Math.max(lineStart, s0 - (block.length - nb.length));
        } else {
          const nb = block.split('\n').map(l => '    ' + l).join('\n');
          ta.value = v.slice(0, lineStart) + nb + v.slice(lineEnd);
          ta.selectionStart = s0 + 4;
          ta.selectionEnd = s1 + (nb.length - block.length);
        }
        autoGrow(ta);
        syncEditorChrome(wrap, ta);
      }
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        e.preventDefault();
        judgeTask(wrap);
      }
    });
  });
}

function autoGrow(ta) {
  ta.style.height = 'auto';
  const h = Math.min(ta.scrollHeight + 2, Math.round(window.innerHeight * 0.62));
  ta.style.height = Math.max(128, h) + 'px';
}

function syncEditorChrome(wrap, ta) {
  const pos = wrap.querySelector('.ed-pos');
  if (!pos) return;
  const lines = ta.value.split('\n').length;
  pos.textContent = `${lines} 行 · ${ta.value.length} 字符`;
}

function taskObjOf(wrap) {
  const id = wrap.dataset.task;
  for (const ch of chapters) {
    const t = chapterTasks(ch).find(x => x.id === id);
    if (t) return { task: t, chapter: ch };
  }
  return null;
}

function setOut(wrap, text, kind) {
  const out = wrap.querySelector('.ed-out');
  out.hidden = false;
  out.className = 'ed-out ' + (kind || '');
  out.innerHTML = text;
}

function pyStatusText() {
  if (pyStatus === 'boot') return '正在启动 Python 环境（第一次大约 5–15 秒）…';
  if (pyStatus === 'pkg') return `正在加载 ${pyPkgName || '所需库'}（第一次要从 CDN 下载，可能几十秒）…`;
  if (pyStatus === 'error') return 'Python 环境正在重置…';
  return '正在运行…';
}

function isTimeoutError(e) {
  return /运行超过|强制停止/.test(String(e && e.message || e || ''));
}

function normalizeOutput(s) {
  return String(s)
    .replace(/\r/g, '')
    .split('\n')
    .map(l => l.replace(/\s+$/g, ''))
    .join('\n')
    .replace(/^\n+/, '')
    .replace(/\n+$/, '');
}

function packagesOf(task, chapter) {
  return [...new Set([...(chapter && chapter.packages || []), ...(task.packages || [])])];
}

async function judgeTask(wrap) {
  const data = taskObjOf(wrap);
  if (!data) return;
  if (wrap.dataset.busy === '1') return;
  wrap.dataset.busy = '1';
  const { task, chapter } = data;
  const ta = wrap.querySelector('.ed-area');
  const code = ta.value;
  if (wrap.dataset.demo !== '1') progress.setDraft(task.id, code);

  const judgeBtn = wrap.querySelector('[data-act="judge-task"]');
  const runBtn = wrap.querySelector('[data-act="run-task"]');
  judgeBtn.disabled = true;
  if (runBtn) runBtn.disabled = true;
  setOut(wrap, `<span class="o-label">判题中</span>${pyStatusText()}`, '');

  try {
    if (task.mode === 'output') {
      const res = await execute(code, { packages: packagesOf(task, chapter) });
      if (res.status === 'error') {
        setOut(wrap, `<span class="o-label">运行出错</span>${esc(composeError(res))}`, 'err');
        markTaskUI(wrap, task, false, '运行出错');
        return;
      }
      const actual = normalizeOutput(res.output);
      const expect = normalizeOutput(task.expect || '');
      if (actual === expect) {
        setOut(wrap, `<span class="o-label">✓ 判分通过</span>输出与预期一致：\n${esc(actual || '(空输出)')}`, 'ok');
        onTaskPassed(wrap, task, chapter, wrap.dataset.demo === '1');
      } else {
        setOut(wrap, `<span class="o-label">✗ 还没通过</span>期望输出：\n${esc(expect || '(空输出)')}\n\n你的输出：\n${esc(actual || '(空输出)')}`, 'err');
        markTaskUI(wrap, task, false, '输出不一致');
      }
    } else {
      const res = await execute(code, {
        tests: task.tests || '',
        packages: packagesOf(task, chapter)
      });
      if (res.status === 'pass') {
        const extra = res.output ? `\n\n你的输出：\n${res.output}` : '';
        setOut(wrap, `<span class="o-label">✓ 判分通过</span>${esc(res.message)}${esc(extra)}`, 'ok');
        onTaskPassed(wrap, task, chapter, wrap.dataset.demo === '1');
      } else if (res.status === 'error') {
        setOut(wrap, `<span class="o-label">运行出错</span>${esc(composeError(res))}`, 'err');
        markTaskUI(wrap, task, false, '运行出错');
      } else {
        setOut(wrap, `<span class="o-label">✗ 还没通过</span>${esc(humanizeJudge(res.message) || '结果不符合题目要求')}${res.output ? '\n\n你的输出：\n' + esc(res.output) : ''}`, 'err');
        markTaskUI(wrap, task, false, '未通过');
      }
    }
  } catch (e) {
    const timeout = isTimeoutError(e);
    setOut(wrap, `<span class="o-label">${timeout ? '运行超时' : '环境出错'}</span>${esc(e.message || String(e))}`, 'err');
    toast(timeout ? '运行超过 30 秒，已强制停止；请检查是否有死循环或超长计算' : 'Python 环境加载失败，请检查网络后刷新', 'warn');
  } finally {
    wrap.dataset.busy = '0';
    judgeBtn.disabled = false;
    if (runBtn) runBtn.disabled = false;
  }
}

const ERROR_HINTS = [
  [/SyntaxError/, '语法错误：检查括号、引号、冒号是否配对，这一行的写法是否合法。'],
  [/IndentationError/, '缩进错误：同一层代码要用相同的缩进（建议统一 4 个空格），别混用 Tab。'],
  [/NameError/, '名字未定义：变量名拼错了，或者用在了赋值之前。'],
  [/TypeError/, '类型不匹配：比如把字符串和数字相加、给函数传错参数个数。'],
  [/IndexError/, '下标越界：列表/字符串没有这么长的下标，记得从 0 开始数。'],
  [/KeyError/, '键不存在：字典里没有这个 key，先用 in 判断或 get()。'],
  [/AttributeError/, '属性不存在：对象没有这个属性/方法，检查拼写和类型。'],
  [/ZeroDivisionError/, '除以零：做除法前先判断分母是否为 0。'],
  [/ModuleNotFoundError/, '缺少库：这个库在当前浏览器环境里不可用，需要在本地安装运行。']
];
function humanizeJudge(msg) {
  const m = /判题脚本遇到 NameError: name '([^']+)' is not defined/.exec(msg || '');
  if (m) return `还缺少 \`${m[1]}\`：你的代码里没有定义这个变量/函数，判题需要用到它。`;
  if (/^判题脚本遇到 /.test(msg || '')) return '你的代码还差一点：' + msg.replace(/^判题脚本遇到 /, '');
  return msg;
}

function errorHint(message) {
  const m = ERROR_HINTS.find(([re]) => re.test(message));
  return m ? m[1] : '';
}

function composeError(res) {
  let msg = (res.message || '未知错误').replace(/<你的代码>/g, '你的代码');
  if (res.line) msg += `\n位置：第 ${res.line} 行`;
  const hint = errorHint(msg);
  msg += hint ? `\n\n${hint}` : '\n\n提示：从报错的最后一行往上读，通常会告诉你错在哪一行、是哪类错误。';
  return msg;
}

async function runTaskOnly(wrap) {
  const data = taskObjOf(wrap);
  if (!data) return;
  const ta = wrap.querySelector('.ed-area');
  const btn = wrap.querySelector('[data-act="run-task"]');
  const judgeBtn = wrap.querySelector('[data-act="judge-task"]');
  btn.disabled = true;
  if (judgeBtn) judgeBtn.disabled = true;
  setOut(wrap, `<span class="o-label">运行中</span>${pyStatusText()}`, '');
  try {
    const res = await execute(ta.value, { packages: packagesOf(data.task, data.chapter) });
    if (res.status === 'error') {
      setOut(wrap, `<span class="o-label">运行出错</span>${esc(composeError(res))}`, 'err');
    } else {
      const out = normalizeOutput(res.output);
      setOut(wrap, `<span class="o-label">输出</span>${esc(out || '(没有输出，代码正常执行完毕)')}`, '');
    }
  } catch (e) {
    setOut(wrap, `<span class="o-label">${isTimeoutError(e) ? '运行超时' : '环境出错'}</span>${esc(e.message || String(e))}`, 'err');
  } finally {
    btn.disabled = false;
    if (judgeBtn) judgeBtn.disabled = false;
  }
}

function markTaskUI(wrap, task, passed, msg) {
  // 已经通过的题，后面改坏了也不回退状态，避免「进度凭空倒退」的错觉
  const keepPassed = !passed && !wrap.dataset.demo && progress.taskDone(task.id);
  if (keepPassed) passed = true;
  wrap.classList.toggle('passed', passed);
  const st = wrap.querySelector('.task-state');
  st.className = 'task-state ' + (passed ? 's2' : 's1');
  st.textContent = passed ? '✓ 已通过' : (msg || '未通过');
}

function onTaskPassed(wrap, task, chapter, demo) {
  const live = wrap.isConnected;
  if (demo) {
    if (live) markTaskUI(wrap, task, true);
    toast('示例题通过！正式学习从第 0 节开始，去目录挑一节吧');
    return;
  }
  progress.markTask(task.id, true);
  if (live) {
    markTaskUI(wrap, task, true);
    syncChapterState(chapter);
  }
  const tasks = chapterTasks(chapter);
  const allDone = tasks.every(t => progress.taskDone(t.id));
  if (allDone) {
    const wasDone = progress.chapterDone(chapter.id);
    progress.markChapter(chapter.id, true);
    if (!wasDone) {
      const nx = nextChapterOf(chapter);
      toast(nx && !progress.isFree() ? '🎉 本节全部通过，下一节已解锁！'
        : (nx ? '🎉 本节全部通过！' : '🎉 本节全部通过，整个课程都通关了！'));
    }
  }
  updateHeaderProgress();
  // 提交后立刻切到别的章节时，异步判题结果不能再去改当前页面的状态徽标
  if (live) syncChapterState(chapter);
}

function syncChapterState(chapter) {
  // 本节状态
  const statePill = view.querySelector('[data-role="chapter-state"]');
  if (statePill) {
    const done = isChapterDone(chapter);
    statePill.className = 'pill ' + (done ? 'pill-done' : '');
    statePill.textContent = done ? '✓ 已通关' : '未完成';
  }
  const tp = view.querySelector('[data-role="task-progress"]');
  if (tp) tp.textContent = `${chapterTaskDone(chapter)} / ${chapterTasks(chapter).length} 已通过`;

  // 侧边栏
  view.querySelectorAll('[data-sb]').forEach(el => {
    const c = chapterById(el.dataset.sb);
    if (!c) return;
    el.classList.toggle('done', isChapterDone(c));
    el.classList.toggle('locked', !isUnlocked(c));
    const s = el.querySelector('.sb-state');
    if (s) s.textContent = isChapterDone(c) ? '✓' : (isUnlocked(c) ? '' : '🔒');
  });
  const sbProg = view.querySelector('.sb-progress');
  if (sbProg) {
    const board = boardById(chapter.board);
    const d = board.chapters.filter(isChapterDone).length;
    sbProg.querySelector('i').style.width = Math.round((d / board.chapters.length) * 100) + '%';
    sbProg.querySelector('span:last-child').textContent = `${d}/${board.chapters.length}`;
  }

  // 底部下一节
  const next = nextChapterOf(chapter);
  const foot = view.querySelector('[data-role="foot-next"]');
  if (next && foot) {
    const unlocked = isUnlocked(next);
    foot.classList.toggle('locked', !unlocked);
    foot.querySelector('.fn-dir').textContent = `下一节 ${unlocked ? '→' : '🔒（先完成本节）'}`;
  }
  if (next && isUnlocked(next)) {
    // 顶部「下一节」按钮解锁
    view.querySelectorAll('.lt-nav a[data-act="locked-next"]').forEach(a => {
      a.removeAttribute('data-act');
      a.classList.remove('is-locked');
      if (!a.textContent.includes('→')) a.textContent = '下一节 →';
    });
  }
}

/* ============================== 交互绑定 ============================== */

function bindCommonEvents() {
  document.querySelectorAll('[data-act="free-mode"]').forEach(btn => {
    btn.onclick = () => {
      progress.setFree(!progress.isFree());
      toast(progress.isFree() ? '已切换为自由浏览：全部章节解锁' : '已恢复闯关模式');
      route(true);
    };
  });
  document.querySelectorAll('[data-act="export-progress"]').forEach(btn => {
    btn.onclick = exportProgress;
  });
  document.querySelectorAll('[data-act="import-progress"]').forEach(btn => {
    btn.onclick = importProgress;
  });
  document.querySelectorAll('[data-act="reset-progress"]').forEach(btn => {
    btn.onclick = () => {
      if (!confirm('确定要清空所有学习进度和已保存的代码吗？此操作不可撤销。')) return;
      progress.reset();
      toast('进度已重置');
      route(true);
    };
  });
  document.querySelectorAll('[data-act="locked-next"]').forEach(el => {
    el.onclick = (e) => {
      // 解锁后同一个链接会继续留在 DOM 里，点击时按当前状态判断，不能永久拦截
      const href = el.getAttribute('href') || '';
      const id = href.startsWith('#/lesson/') ? decodeURIComponent(href.slice(9)) : '';
      const target = id ? chapterById(id) : null;
      if (target && isUnlocked(target)) return;
      e.preventDefault();
      toast('先完成上一节的练习（或标记读完），才会解锁这一节', 'warn');
    };
  });
  document.querySelectorAll('[data-act="mark-read"]').forEach(btn => {
    btn.onclick = () => {
      const ch = chapterById(btn.dataset.ch);
      progress.markChapter(ch.id, true);
      updateHeaderProgress();
      toast(progress.isFree() ? '已标记完成' : '已标记完成，下一节解锁');
      route(true);
    };
  });
}

view.addEventListener('click', (e) => {
  const toc = e.target.closest('[data-toc]');
  if (toc) {
    e.preventDefault();
    const target = document.getElementById(toc.dataset.toc);
    if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    return;
  }

  const run = e.target.closest('[data-run]');
  if (run) { runInlineCode(run); return; }

  const copy = e.target.closest('[data-copy]');
  if (copy) {
    const item = codeStore.get(copy.dataset.copy);
    if (item) copyText(item.code).then(ok => toast(ok ? '已复制代码' : '复制失败，请手动选中', ok ? '' : 'warn'));
    return;
  }

  const taskBtn = e.target.closest('[data-act]');
  if (!taskBtn) return;
  const act = taskBtn.dataset.act;
  const wrap = taskBtn.closest('.task');

  if (act === 'judge-task' && wrap) { judgeTask(wrap); return; }
  if (act === 'run-task' && wrap) { runTaskOnly(wrap); return; }
  if (act === 'toggle-hint' && wrap) {
    const d = wrap.querySelector('[data-drawer="hint"]');
    d.hidden = !d.hidden; return;
  }
  if (act === 'toggle-solution' && wrap) {
    const d = wrap.querySelector('[data-drawer="solution"]');
    d.hidden = !d.hidden; return;
  }
  if (act === 'reset-task' && wrap) {
    const data = taskObjOf(wrap);
    if (!data) return;
    if (!confirm('确定把代码恢复成初始模板？你当前写的内容会丢失。')) return;
    const ta = wrap.querySelector('.ed-area');
    ta.value = data.task.starter || '';
    if (wrap.dataset.demo !== '1') progress.setDraft(data.task.id, ta.value);
    autoGrow(ta);
    syncEditorChrome(wrap, ta);
    const out = wrap.querySelector('.ed-out');
    out.hidden = true;
    toast('已恢复初始代码');
    return;
  }
});

async function runInlineCode(btn) {
  const key = btn.dataset.run;
  const item = codeStore.get(key);
  if (!item) return;
  const box = btn.closest('.codeblock');
  let out = box.querySelector('.cb-out');
  if (!out) {
    // 兼容没有预置输出区的代码块（例如未来加了「无 out」的示例）
    out = document.createElement('div');
    out.className = 'cb-out';
    box.appendChild(out);
  }
  out.hidden = false;
  out.className = 'cb-out';
  out.innerHTML = `<span class="o-label">运行中</span>${pyStatusText()}`;
  btn.disabled = true;
  const t0 = performance.now();
  try {
    const res = await execute(item.code, { packages: item.packages || [] });
    const ms = Math.round(performance.now() - t0);
    if (res.status === 'error') {
      out.className = 'cb-out err';
      out.innerHTML = `<span class="o-label">运行出错</span>${esc(composeError(res))}`;
    } else {
      const text = normalizeOutput(res.output);
      out.className = 'cb-out ok';
      out.innerHTML = `<span class="o-label">输出 · ${ms}ms</span>${esc(text || '(没有输出，代码正常执行完毕)')}`;
    }
  } catch (e) {
    const timeout = isTimeoutError(e);
    out.className = 'cb-out err';
    out.innerHTML = `<span class="o-label">${timeout ? '运行超时' : '环境出错'}</span>${esc(e.message || String(e))}`;
    toast(timeout ? '运行超过 30 秒，已强制停止；请检查是否有死循环或超长计算' : 'Python 环境加载失败，请检查网络后刷新', 'warn');
  } finally {
    btn.disabled = false;
  }
}

async function copyText(text) {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
    throw new Error('fallback');
  } catch (e) {
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand('copy');
      document.body.removeChild(ta);
      return ok;
    } catch (e2) { return false; }
  }
}

/* ============================== 右侧目录高亮 ============================== */

let tocScrollBound = false;
function setupTocScroll() {
  if (tocScrollBound) return;
  tocScrollBound = true;
  let raf = null;
  window.addEventListener('scroll', () => {
    if (raf) return;
    raf = requestAnimationFrame(() => {
      raf = null;
      const items = document.querySelectorAll('[data-toc]');
      if (!items.length) return;
      const offset = 130;
      let current = null;
      items.forEach(a => {
        const id = a.dataset.toc;
        const target = document.getElementById(id);
        if (!target) return;
        if (target.getBoundingClientRect().top <= offset) current = a;
      });
      items.forEach(a => a.classList.toggle('active', a === current));
    });
  }, { passive: true });
}

/* ============================== 路由 ============================== */

function route(force) {
  const hash = location.hash || '#/';
  updateHeaderProgress();
  setNavActive(hash === '#/about' ? 'about' : (hash.startsWith('#/lesson') ? 'lesson' : 'home'));
  document.querySelectorAll('.site-nav a[data-nav="lesson"]').forEach(a => {
    a.href = '#/lesson/' + firstUnfinished().id;
  });

  if (hash.startsWith('#/lesson/')) {
    const id = decodeURIComponent(hash.replace('#/lesson/', '').split('?')[0]);
    const ch = chapterById(id);
    if (!ch) {
      history.replaceState(null, '', '#/');
      renderHome();
      toast('找不到这一节，已回到目录', 'warn');
      return;
    }
    renderLesson(ch);
    window.scrollTo({ top: 0 });
    return;
  }
  if (hash === '#/about') {
    renderAbout();
    window.scrollTo({ top: 0 });
    return;
  }
  if (hash.startsWith('#catalog')) {
    const same = view.querySelector('#catalog');
    if (!same) renderHome();
    const el = document.querySelector(hash);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    return;
  }
  renderHome();
  if (force) {
    const el = document.querySelector('#catalog');
    if (el && hash.startsWith('#catalog')) el.scrollIntoView({ block: 'start' });
  }
}

window.addEventListener('hashchange', () => route());

/* ============================== 启动 ============================== */

setStatusHandler((s, pkg) => {
  pyStatus = s === 'pkg' ? 'pkg' : s;
  if (pkg) pyPkgName = pkg;
  if (s === 'ready' && view.querySelector('.hero-stats')) {
    const stat = [...view.querySelectorAll('.hero-stats span')].find(x => x.textContent.includes('Pyodide'));
    if (stat) stat.innerHTML = 'Pyodide <b>已就绪</b>';
  }
});

route();
// 稍后预热 Python 环境，让第一次点击「运行」尽量快
setTimeout(() => warmup(), 1800);
