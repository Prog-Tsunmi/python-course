import { boards, chapters, chapterById, boardById, chapterIndex } from '../../content/curriculum.js';
import { exams, examById } from '../../content/exams.js';
import { highlightPython } from './highlight.js';
import { progress } from './progress.js';
import { execute, setStatusHandler } from './pyRunner.js';
import { initI18n, setupLocalizer, t, tn, LANGS, getLang } from './i18n.js';
import { initSearch } from './search.js';
import { prefsApi, initPrefs, openPrefs, closePrefs } from './prefs.js';
import { enhanceEditor, showRunTime, refreshGutter } from './editor.js';
import { buildRound, collectTasks } from './practice.js';
import { buildReportMarkdown, downloadReport, renderCertificate, certificateStatus, downloadCertificate } from './report.js';

const view = document.getElementById('view');
const toastEl = document.getElementById('toast');
const hpFill = document.getElementById('hp-fill');
const hpNum = document.getElementById('hp-num');
const codeStore = new Map();

/* ============================== 站点版本 ============================== */
// 与 package.json / sw.js 的缓存版本保持一致；版本号变化时同步更新这三处。
const SITE_VERSION = '1.9.2';
// 1.4.0 起取消 Beta 频道：原先的 Beta 功能全部转为稳定版默认能力。
document.documentElement.dataset.channel = 'stable';

let pyStatus = 'idle';
let pyPkgName = '';
let toastTimer = null;

/* 离线 PWA / 离线包状态。稳定版默认注册 Service Worker。 */
const pwaState = {
  supported: typeof navigator !== 'undefined' && 'serviceWorker' in navigator,
  registered: false,
  installPrompt: null,
  cacheCount: 0,
  runtimeCount: 0,
  downloading: false,
  offline: typeof navigator !== 'undefined' ? !navigator.onLine : false,
  message: ''
};
let swRegistration = null;
let wrongView = { board: 'all', sort: 'recent', showResolved: false };
let quizState = { source: 'all', taskId: null, done: 0, tried: 0 };
// 练习中心：本轮抽题只存在内存里，刷新即重置
let practiceState = { board: 'all', level: 'all', size: 10, filter: 'all', picked: [], index: 0, done: 0, tried: 0, started: false };
// SRS 复习视图筛选
let reviewView = { board: 'all' };

window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  pwaState.installPrompt = e;
  updatePwaUI();
});
window.addEventListener('online', () => { pwaState.offline = false; updatePwaUI(); });
window.addEventListener('offline', () => { pwaState.offline = true; updatePwaUI(); });


/* ============================== 基础工具 ============================== */

function toast(msg, kind = '') {
  msg = t(msg);
  toastEl.textContent = msg;
  toastEl.className = 'toast show' + (kind ? ' ' + kind : '');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { toastEl.className = 'toast'; }, 3200);
}

function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

// 把带标签的文案转成纯文本：反复剥标签直到稳定，再删掉残留尖括号，
// 避免只跑一次正则时 `<<b>b>` 这类嵌套写法漏网。渲染时另外还会走 esc()。
function plainText(value) {
  let out = String(value == null ? '' : value);
  for (let i = 0; i < 3 && /<[^>]*>/.test(out); i += 1) {
    out = out.replace(/<[^>]*>/g, '');
  }
  return out.replace(/[<>]/g, '');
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

function chapterDifficulty(ch) {
  const tasks = chapterTasks(ch);
  if (!tasks.length) return '入门';
  if (tasks.length >= 3 || (ch.minutes || 0) >= 45) return '挑战';
  return '进阶';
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

function reviewCardsOf(ch) {
  return (ch.sections || []).filter(sec => sec.h).map(sec => {
    const points = [];
    (sec.list || []).slice(0, 3).forEach(x => points.push(String(x)));
    if (sec.tip) points.push(String(sec.tip));
    if (sec.warn) points.push(String(sec.warn));
    if (!points.length && sec.p && sec.p[0]) {
      points.push(plainText(sec.p[0]).slice(0, 110));
    }
    return { title: sec.h, points: points.slice(0, 4) };
  });
}

function examUnlocked(def) {
  if (!def) return false;
  if (progress.mode() !== 'guided') return true;
  if (def.type === 'final') return chapters.every(isChapterDone);
  const board = boardById(def.board);
  return !!board && board.chapters.every(isChapterDone);
}

function examTaskObjects(def) {
  if (!def) return [];
  const wanted = new Set(def.taskIds || []);
  const out = [];
  chapters.forEach(ch => chapterTasks(ch).forEach(t => {
    if (wanted.has(t.id)) out.push({ task: t, chapter: ch });
  }));
  return out;
}

function renderModeSwitch() {
  const mode = progress.mode();
  return `<div class="mode-switch" role="group" aria-label="学习版本">
    <button class="mode-btn ${mode === 'guided' ? 'active' : ''}" data-mode="guided" title="按顺序解锁章节">闯关版</button>
    <button class="mode-btn ${mode === 'free' ? 'active' : ''}" data-mode="free" title="全部章节可浏览，练习照常判题">自由版</button>
    <button class="mode-btn ${mode === 'review' ? 'active' : ''}" data-mode="review" title="全部解锁，突出复习卡与笔记">复习版</button>
  </div>`;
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

/* ============================== 离线 PWA 与离线包 ============================== */

function pwaSummary() {
  if (!pwaState.supported) return '当前浏览器不支持 Service Worker，无法启用离线模式。';
  if (pwaState.downloading) return pwaState.message || '正在下载离线包…';
  if (pwaState.runtimeCount >= 5) return `离线包已就绪：共缓存 ${pwaState.cacheCount} 个文件，断网也能打开课程并运行 Python。`;
  if (pwaState.cacheCount > 0) return `站点外壳已缓存 ${pwaState.cacheCount} 个文件；再点「下载离线包」即可补上 Python 运行环境。`;
  return '还没下载离线包。下载后课程、练习题与 Python 核心运行环境可离线使用。';
}

function updatePwaUI() {
  document.querySelectorAll('[data-pwa-summary]').forEach(el => {
    el.textContent = pwaSummary();
  });
  document.querySelectorAll('[data-pwa-state]').forEach(el => {
    el.textContent = pwaState.offline ? '当前离线' : (pwaState.registered ? '离线模式已启用' : '离线模式未启用');
    el.classList.toggle('is-offline', pwaState.offline);
  });
  document.querySelectorAll('[data-act="download-offline"]').forEach(btn => {
    btn.disabled = pwaState.downloading || !pwaState.supported;
    btn.textContent = pwaState.downloading ? '正在下载…' : (pwaState.runtimeCount >= 5 ? '更新离线包' : '下载离线包');
  });
  document.querySelectorAll('[data-act="install-pwa"]').forEach(btn => {
    btn.disabled = false;
    btn.title = pwaState.installPrompt ? '把站点安装到桌面或手机' : '浏览器暂未提供安装入口，可从浏览器菜单选择“安装应用”';
  });
}

function swPost(message) {
  const target = (swRegistration && (swRegistration.active || swRegistration.waiting)) || (navigator.serviceWorker && navigator.serviceWorker.controller);
  if (!target) return false;
  target.postMessage(message);
  return true;
}

function handleSwMessage(event) {
  const msg = event.data || {};
  if (msg.type === 'CACHE_STATUS') {
    pwaState.cacheCount = Number(msg.count) || 0;
    pwaState.runtimeCount = Number(msg.runtimeCount) || 0;
    pwaState.registered = true;
    updatePwaUI();
  } else if (msg.type === 'OFFLINE_PROGRESS') {
    pwaState.downloading = true;
    pwaState.message = msg.label || `正在下载 ${msg.done}/${msg.total}`;
    updatePwaUI();
  } else if (msg.type === 'OFFLINE_DONE') {
    pwaState.downloading = false;
    pwaState.cacheCount = Number(msg.count) || pwaState.cacheCount;
    pwaState.runtimeCount = Number(msg.runtimeCount) || pwaState.runtimeCount;
    pwaState.message = msg.error ? ('离线包未完整下载：' + msg.error) : '离线包已就绪。';
    updatePwaUI();
    toast(msg.error ? '离线包未完整下载，请联网后重试' : '离线包已就绪：断网也能打开课程和运行 Python', msg.error ? 'warn' : '');
  }
}

async function initPWA() {
  if (!pwaState.supported) { updatePwaUI(); return; }
  try {
    swRegistration = await navigator.serviceWorker.register('sw.js', { scope: './' });
    pwaState.registered = true;
    navigator.serviceWorker.addEventListener('message', handleSwMessage);
    await navigator.serviceWorker.ready;
    const target = swRegistration.active || navigator.serviceWorker.controller;
    if (target) target.postMessage({ type: 'CACHE_STATUS' });
    else setTimeout(() => swPost({ type: 'CACHE_STATUS' }), 600);
  } catch (e) {
    console.warn('Service Worker 注册失败：', e);
    pwaState.registered = false;
    pwaState.message = '离线模式注册失败：' + (e.message || e);
  }
  updatePwaUI();
}

async function installPWA() {
  if (!pwaState.installPrompt) {
    toast('当前浏览器没有提供安装入口，可从浏览器菜单选择“安装应用/添加到主屏幕”', 'warn');
    return;
  }
  pwaState.installPrompt.prompt();
  const choice = await pwaState.installPrompt.userChoice.catch(() => null);
  if (choice && choice.outcome === 'accepted') toast('已开始安装到桌面');
  pwaState.installPrompt = null;
  updatePwaUI();
}

async function downloadOffline() {
  if (!pwaState.supported) {
    toast('当前浏览器不支持离线缓存', 'warn');
    return;
  }
  try {
    if (!swRegistration) swRegistration = await navigator.serviceWorker.register('sw.js', { scope: './' });
    await navigator.serviceWorker.ready;
    pwaState.registered = true;
    pwaState.downloading = true;
    pwaState.message = '正在准备离线包…';
    updatePwaUI();
    if (!swPost({ type: 'PRECACHE_OFFLINE' })) throw new Error('Service Worker 尚未就绪，请刷新页面后重试');
  } catch (e) {
    pwaState.downloading = false;
    pwaState.message = '无法开始下载：' + (e.message || e);
    updatePwaUI();
    toast(pwaState.message, 'warn');
  }
}

/* ============================== 进度导出 / 导入 ============================== */

const PROGRESS_APP_ID = 'xiaobai-python-course';
const PROGRESS_FILE_VERSION = 2;

function pad2(n) { return String(n).padStart(2, '0'); }

function safeDecode(s) {
  try { return decodeURIComponent(s); } catch (e) { return s; }
}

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
      drafts: Object.keys(snap.drafts || {}).length,
      notes: Object.keys(snap.notes || {}).length,
      wrong: Object.values(snap.wrong || {}).filter(w => w && !w.resolved).length,
      exams: Object.keys(snap.exams || {}).length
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
  if (version !== 1 && version !== PROGRESS_FILE_VERSION) throw new Error('进度文件版本不支持（需要 v1 或 v2）');
  const hasData = [root.done, root.task, root.drafts, root.notes, root.wrong, root.exams, root.activity]
    .some(o => o && typeof o === 'object' && Object.keys(o).length);
  if (!hasData) throw new Error('文件里没有可识别的学习进度');

  const chapterIds = new Set(chapters.map(c => c.id));
  const taskIds = new Set(chapters.flatMap(c => chapterTasks(c).map(t => t.id)));
  const done = {};
  const task = {};
  const drafts = {};
  const notes = {};
  const wrong = {};
  const examRecords = {};
  const activity = {};
  const examIds = new Set(exams.map(e => e.id));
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
  Object.keys(root.notes || {}).forEach(id => {
    const text = root.notes[id];
    if (typeof text === 'string' && chapterIds.has(id) && text.trim()) notes[id] = text; else ignored++;
  });
  Object.keys(root.wrong || {}).forEach(id => {
    const item = root.wrong[id];
    if (!taskIds.has(id) || !item || typeof item !== 'object') { ignored++; return; }
    const count = Math.max(1, Number(item.count) || 1);
    wrong[id] = {
      count,
      lastAt: Number(item.lastAt) || 0,
      message: String(item.message || '').slice(0, 500),
      resolved: !!item.resolved,
      resolvedAt: Number(item.resolvedAt) || undefined
    };
  });
  Object.keys(root.exams || {}).forEach(id => {
    const item = root.exams[id];
    if (!examIds.has(id) || !item || typeof item !== 'object') { ignored++; return; }
    examRecords[id] = {
      best: Math.max(0, Number(item.best) || 0),
      bestTotal: Math.max(0, Number(item.bestTotal) || 0),
      passed: !!item.passed,
      at: Number(item.at) || 0,
      attempts: Math.max(0, Number(item.attempts) || 0),
      lastScore: Math.max(0, Number(item.lastScore) || 0),
      lastTotal: Math.max(0, Number(item.lastTotal) || 0)
    };
  });
  Object.keys(root.activity || {}).forEach(key => {
    const item = root.activity[key];
    if (!/^\d{4}-\d{2}-\d{2}$/.test(key) || !item || typeof item !== 'object') { ignored++; return; }
    activity[key] = {
      runs: Math.max(0, Number(item.runs) || 0),
      passes: Math.max(0, Number(item.passes) || 0),
      fails: Math.max(0, Number(item.fails) || 0)
    };
  });

  const last = chapterIds.has(root.last) ? root.last : null;
  const mode = root.mode === 'free' || root.mode === 'review' ? root.mode : (root.free ? 'free' : 'guided');
  const snap = { v: PROGRESS_FILE_VERSION, done, task, drafts, notes, wrong, exams: examRecords, activity, last, mode, free: mode !== 'guided', updated: 0 };
  return {
    snap,
    ignored,
    exportedAt: obj.exportedAt || null,
    counts: {
      chapters: chapters.filter(c => chapterDoneInSnapshot(c, snap)).length,
      tasks: Object.keys(task).length,
      drafts: Object.keys(drafts).length,
      notes: Object.keys(notes).length,
      wrong: Object.values(wrong).filter(w => !w.resolved).length,
      exams: Object.keys(examRecords).length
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
  const whenText = when && !isNaN(when) ? when.toLocaleString((LANGS[getLang()] || LANGS.zh).locale.replace('_', '-')) : '未知时间';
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
        <span><b>${counts.notes || 0}</b> 份笔记</span>
        <span><b>${counts.wrong || 0}</b> 道错题</span>
        ${counts.exams ? `<span><b>${counts.exams}</b> 条考试记录</span>` : ''}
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
      ${counts.notes ? `<label class="import-drafts"><input type="checkbox" id="import-notes" checked> 同时导入 ${counts.notes} 份章节笔记</label>` : ''}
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
    const notesBox = mask.querySelector('#import-notes');
    const includeDrafts = draftsBox ? draftsBox.checked : false;
    const includeNotes = notesBox ? notesBox.checked : false;
    progress.applySnapshot(parsed.snap, { mode, includeDrafts, includeNotes });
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

        <h2>稳定版功能</h2>
        <ul>
          <li>站点只保留一个稳定版，不再提供 Beta 切换；原 Beta 功能已全部转为默认能力。</li>
          <li>完整离线 PWA、随机刷题、错题筛选与 28 天学习日历都已纳入稳定版，并随版本更新。</li>
          <li>离线缓存与学习进度都保存在当前浏览器，不需要账号，也不会上传服务器。</li>
        </ul>

        <h2>三步开始</h2>
        <ol>
          <li>点首页的「开始第一节」按顺序学；想先随便翻，可以在任意章节侧栏点「解锁全部章节」。</li>
          <li>读正文，遇到代码块点 <strong>▶ 运行</strong>，看输出对不对。</li>
          <li>做练习题：在编辑器里写代码，点 <strong>✓ 提交判题</strong>；全部通过就通关，下一节自动解锁。</li>
        </ol>

        <h2>学习中心</h2>
        <ul>
          <li><strong>三档学习模式</strong>：首页可切闯关版 / 自由版 / 复习版。闯关版按顺序解锁；自由版和复习版解锁全部章节，适合查漏补缺与考前回顾。</li>
          <li><strong>复习卡</strong>：章节标题栏的「🧠 复习卡」会自动整理本节的小标题、要点、提示和警告，点开即可快速过一遍。</li>
          <li><strong>笔记</strong>：每节正文底部都能写笔记，自动保存；在「笔记」页统一查看、删除和跳回原章节。</li>
          <li><strong>错题本</strong>：判题失败会自动收进错题本，记录失败原因与次数；同一道题通过后自动标记为已解决。</li>
          <li><strong>学习统计</strong>：查看通关章节、通过练习、连续学习天数、近 7 天正确率和活动柱状图。</li>
          <li><strong>单元考 + 结业考</strong>：板块全部通关后解锁单元考，全部 78 节通关后解锁结业考；60% 通过，考试错题也会进入错题本。</li>
        </ul>

        <h2>判题与解锁规则</h2>
        <ul>
          <li>判题有两种：<strong>比对输出</strong>（你打印的内容要和期望完全一致）和<strong>跑隐藏断言</strong>（用你的变量/函数去验证结果）。</li>
          <li>一节的所有题都「✓ 已通过」才算通关；没有练习的章节（如第 0 节）读完后点「标记本节已完成」即可。</li>
          <li>闯关版中只有前一节通关，下一节才解锁；想随便翻，可以在首页或侧栏切到自由版/复习版，随时切回闯关版。</li>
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
          <li>存在浏览器 <code>localStorage</code> 的 <code>pycourse.progress.v1</code> 里：完成状态、草稿、笔记、错题、考试记录、学习活动、上次访问章节与学习模式。</li>
          <li>换浏览器、清缓存、换设备都会丢；这是纯静态站的取舍（没有账号系统）。</li>
          <li>侧栏底部有「重置学习进度」，会清空所有记录。</li>
        </ul>

        <h2>备份与迁移</h2>
        <ul>
          <li>侧栏底部或本页下方可以<strong>导出进度</strong>：生成一个 v2 JSON 文件，含完成状态、每道题草稿、笔记、错题、考试记录、活动统计、上次访问章节与学习模式。</li>
          <li><strong>导入进度</strong>时可以选择「合并」（保留本机进度、取并集）或「覆盖」（整体恢复备份），并决定是否带入代码草稿与章节笔记；旧 v1 文件也能导入。</li>
          <li>适合换电脑、换浏览器、重装系统前备份；导入完成后页面会立即刷新。</li>
        </ul>
        <div class="about-backup">
          <button class="btn btn-sm" data-act="export-progress">导出当前进度</button>
          <button class="btn btn-sm" data-act="import-progress">导入进度文件</button>
        </div>

        <h2>已知限制（重要）</h2>
        <ul>
          <li><strong>默认按需联网</strong>：只有点击「运行 / 提交判题」才会加载 Pyodide；首次会从 CDN 下载运行时与 pandas / beautifulsoup4，可能需要几秒到几十秒。</li>
          <li><strong>离线模式</strong>：在首页点「下载离线包」，会缓存站点文件、Pyodide 核心和课程依赖；之后断网也能打开课程并运行 Python。</li>
          <li><strong>不支持 input()</strong>：浏览器里没有标准输入，练习都不需要你输入。</li>
          <li><strong>真实网络请求、线程/进程、matplotlib 绘图</strong>：这些示例标了「需本地运行」，请在本地 Python 里跑；判题本身仍然可以在浏览器完成。</li>
          <li><strong>不同步</strong>：没有账号、没有云端备份、没有排行榜。</li>
        </ul>

        <h2>安全与隐私</h2>
        <ul>
          <li>所有学习数据（完成状态、草稿、笔记、错题、每日目标、考试记录）都保存在本机浏览器里，没有账号，也不会上传到任何服务器。</li>
          <li>Python 运行时从 jsDelivr 的 Pyodide 官方 CDN 按固定版本加载；页面用 Content-Security-Policy 限定可加载的来源，禁止外部脚本与内联事件。</li>
          <li>判题在浏览器内的 WebAssembly 环境里执行，但它不是安全隔离环境，请不要在里面运行来路不明的代码。</li>
          <li>Android 安装包是 debug 签名版本，适合个人安装与内部测试，不建议对外分发或用于处理敏感内容。</li>
          <li>发现安全问题请通过 GitHub 的私密漏洞上报提交，不要开公开 Issue；细节见仓库根目录 SECURITY.md。</li>
        </ul>

        <h2>版权与用途</h2>
        <ul>
          <li>本站是纯前端 Python 学习工具，不提供账号、支付、下载器或软件分发，不收集账号与个人数据。</li>
          <li>代码与课程内容版权归 <strong>tsunmi</strong> 所有，按 <a href="https://github.com/Prog-Tsunmi/About-Me/blob/main/LICENSE" target="_blank" rel="noopener">Tsunmi Source Available License v3.5</a> 授权；完整文本见仓库根目录 <code>LICENSE</code>。</li>
          <li>页面只从本站和 jsDelivr 的 Pyodide 官方 CDN 加载资源，已启用 Content-Security-Policy 限制来源。</li>
        </ul>

        <h2>七大板块</h2>
        ${boards.map(b => `<p><strong>${b.name}</strong>（${b.chapters.length} 节）—— ${b.desc}</p>`).join('')}

        <p style="margin-top:32px"><a class="btn btn-primary" href="#/">开始学习 →</a></p>
      </main>
    </div>`;
  bindCommonEvents();
}

function renderOfflinePanel() {
  return `
    <section class="offline-home card">
      <div class="offline-home-head">
        <div>
          <div class="crumb">离线学习 · 稳定版功能</div>
          <h2>离线包、随机刷题、学习日历</h2>
          <p>下载离线包后，课程与 Python 核心环境可以断网使用。当前状态：<b data-pwa-state>${pwaState.offline ? '当前离线' : (pwaState.registered ? '离线模式已启用' : '正在启用离线模式')}</b></p>
        </div>
        <span class="offline-badge">v${SITE_VERSION}</span>
      </div>
      <p class="offline-home-summary" data-pwa-summary>${pwaSummary()}</p>
      <div class="offline-home-actions">
        <button class="btn btn-primary btn-sm" data-act="download-offline">下载离线包</button>
        <button class="btn btn-sm" data-act="install-pwa">安装到桌面</button>
        <a class="btn btn-sm" href="#/quiz">随机刷题</a>
        <a class="btn btn-sm" href="#/wrong">强化错题本</a>
      </div>
      <p class="offline-home-note">离线包包含站点文件、Pyodide 核心运行时，以及课程用到的 pandas / beautifulsoup4 依赖。首次下载体积较大，建议在 Wi‑Fi 下完成。</p>
    </section>`;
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
        七大板块、<strong>${chapters.length}</strong> 节课、<strong>${totalTasks}</strong> 道自动判题练习。
        代码<strong>当场学、当场跑</strong>，做完整节练习就解锁下一节，像游戏通关一样把 Python 学扎实。
        不用装环境，浏览器里就能运行真正的 Python。
      </p>
      <div class="hero-actions">
        <a class="btn btn-primary" href="#/lesson/${startCh.id}">${doneTasks === 0 ? '开始第一节' : '继续学习'} →</a>
        <a class="btn" href="#catalog-${boards[0].tag}">查看课程目录</a>
        <a class="btn" href="#/stats">学习统计</a>
        <a class="btn" href="#/exams">考试中心</a>
      </div>
      <div class="hero-mode">${renderModeSwitch()}<span class="hero-mode-note">可随时切换第 1 节到全部章节的解锁方式</span></div>
      <div class="hero-stats">
        <span><b>${boards.length}</b> 个板块</span>
        <span><b>${chapters.length}</b> 节课程</span>
        <span><b>${totalTasks}</b> 道练习</span>
        <span>练习进度 <b>${doneTasks}/${totalTasks}</b></span>
        <span>Pyodide <b>${pyStatus === 'ready' ? '已就绪' : '点击后加载'}</b></span>
      </div>
    </section>

    ${renderGoalStrip()}

    ${renderOfflinePanel()}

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
  bindCommonEvents();
  updatePwaUI();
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
  const difficulty = chapterDifficulty(ch);

  return `
    <a class="chapter-card ${done ? 'is-done' : ''} ${unlocked ? '' : 'is-locked'}"
       href="#/lesson/${ch.id}">
      <div class="cc-top">
        <span class="cc-num"><b>${ch.num}</b></span>
        ${typePill}
        <span class="pill pill-diff">${difficulty}</span>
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
            ? `<a class="btn btn-sm ${isUnlocked(next) ? '' : 'is-locked'}" href="#/lesson/${next.id}" ${isUnlocked(next) ? '' : 'data-act="locked-next"'}>${t('下一节')} ${isUnlocked(next) ? '→' : '🔒'}</a>`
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
              <span class="pill pill-diff">${chapterDifficulty(ch)}</span>
              <span class="pill ${isChapterDone(ch) ? 'pill-done' : ''}" data-role="chapter-state">${isChapterDone(ch) ? '✓ 已通关' : '未完成'}</span>
              <button class="btn btn-sm" data-act="review-cards" data-ch="${ch.id}">🧠 复习卡</button>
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

          <section class="notes-panel" id="notes">
            <div class="notes-head">
              <h2>📝 我的笔记</h2>
              <span class="notes-count" data-note-count="${ch.id}">${progress.getNote(ch.id).length} 字符</span>
            </div>
            <p class="notes-hint">只保存在当前浏览器；写完后自动保存，也会跟随进度一起导出。可以记录自己的理解、易错点或补充例子。</p>
            <textarea class="note-area" data-note-editor="${ch.id}" placeholder="这一节你记住了什么？有哪些地方还想再确认？">${esc(progress.getNote(ch.id))}</textarea>
          </section>

          <nav class="lesson-footnav">
            ${prev ? `<a class="footnav-card" href="#/lesson/${prev.id}">
              <span class="fn-dir">← 上一节</span><span class="fn-title">${prev.title}</span></a>`
              : `<a class="footnav-card" href="#/"><span class="fn-dir">← 返回</span><span class="fn-title">课程目录</span></a>`}
            ${next
              ? `<a class="footnav-card next ${isUnlocked(next) ? '' : 'locked'}" href="#/lesson/${next.id}" data-role="foot-next" ${isUnlocked(next) ? '' : 'data-act="locked-next"'}>
                  <span class="fn-dir">${t('下一节')} ${isUnlocked(next) ? '→' : '🔒' + t('（先完成本节）')}</span><span class="fn-title">${next.title}</span></a>`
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
  // 只有以 Traceback / Error: 开头的行才算「报错示例」，否则正文里出现 Error: 也会被误标红
  const isErrOut = !!item.out && /^(?:Traceback|Error:)/m.test(item.out);
  const outHtml = item.out
    ? `<div class="cb-out ${isErrOut ? 'err' : 'ok'}"><span class="o-label">${t(isErrOut ? '报错示例' : '输出')}</span>${esc(item.out)}</div>`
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
    <div class="task ${passed ? 'passed' : ''}" data-task="${task.id}" data-task-mode="${task.mode}"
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
          <div class="ed-body">
            <div class="ed-gutter" aria-hidden="true"></div>
            <textarea class="ed-area" spellcheck="false" autocapitalize="off" autocomplete="off"
              aria-label="代码编辑器" placeholder="# 在这里写代码"></textarea>
          </div>
          <p class="ed-tip">Tab 缩进 · Ctrl+/ 注释 · Ctrl+Enter 判题</p>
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
  view.querySelectorAll('[data-note-editor]').forEach(ta => {
    ta.addEventListener('input', () => {
      progress.setNote(ta.dataset.noteEditor, ta.value);
      const count = view.querySelector(`[data-note-count="${ta.dataset.noteEditor}"]`);
      if (count) count.textContent = ta.value.length + ' 字符';
    });
  });
  view.querySelectorAll('.task').forEach(wrap => {
    const ta = wrap.querySelector('.ed-area');
    if (!ta) return;
    const saveDraft = () => {
      // 示例题不写入正式草稿；正式题立即更新内存，落盘由 progress 合并写入，刷新/关页不丢最后输入
      if (wrap.dataset.demo !== '1' && wrap.dataset.exam !== '1') progress.setDraft(wrap.dataset.task, ta.value);
    };
    ta.addEventListener('input', () => {
      autoGrow(ta);
      saveDraft();
    });
    enhanceEditor(ta, wrap, {
      onChange: () => {
        autoGrow(ta);
        saveDraft();
      },
      onSubmit: () => {
        if (wrap.dataset.exam === '1') judgeExamTask(wrap); else judgeTask(wrap);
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
  refreshGutter(ta, wrap);
}

function taskObjOf(wrap) {
  return findTaskContext(wrap.dataset.task);
}

function findTaskContext(id) {
  for (const ch of chapters) {
    const task = chapterTasks(ch).find(x => x.id === id);
    if (task) return { task, chapter: ch };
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
  if (pyStatus === 'boot') return t('正在启动 Python 环境（第一次大约 5–15 秒）…');
  if (pyStatus === 'pkg') return t('正在加载所需库（第一次要从 CDN 下载，可能几十秒）…') + (pyPkgName ? ` (${pyPkgName})` : '');
  if (pyStatus === 'error') return t('Python 环境正在重置…');
  return t('正在运行…');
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
  const isDemo = wrap.dataset.demo === '1';
  if (!isDemo) progress.setDraft(task.id, code);

  const judgeBtn = wrap.querySelector('[data-act="judge-task"]');
  const runBtn = wrap.querySelector('[data-act="run-task"]');
  judgeBtn.disabled = true;
  if (runBtn) runBtn.disabled = true;
  const startedAt = performance.now();
  setOut(wrap, `<span class="o-label">${t('判题中')}</span>${pyStatusText()}`, '');

  try {
    if (task.mode === 'output') {
      const res = await execute(code, { packages: packagesOf(task, chapter) });
      if (res.status === 'error') {
        setOut(wrap, `<span class="o-label">${t('运行出错')}</span>${esc(composeError(res))}`, 'err');
        markTaskUI(wrap, task, false, '运行出错');
        if (!isDemo) { progress.markWrong(task.id, composeError(res)); progress.recordActivity('fail'); }
        return;
      }
      const actual = normalizeOutput(res.output);
      const expect = normalizeOutput(task.expect || '');
      if (actual === expect) {
        setOut(wrap, `<span class="o-label">${t('✓ 判分通过')}</span>${t('输出与预期一致：')}\n${esc(actual || t('(空输出)'))}`, 'ok');
        onTaskPassed(wrap, task, chapter, wrap.dataset.demo === '1');
      } else {
        const empty = t('(空输出)');
        const msg = `${t('期望输出：')}\n${expect || empty}\n\n${t('你的输出：')}\n${actual || empty}`;
        setOut(wrap, `<span class="o-label">${t('✗ 还没通过')}</span>${esc(msg)}`, 'err');
        markTaskUI(wrap, task, false, '输出不一致');
        if (!isDemo) { progress.markWrong(task.id, msg); progress.recordActivity('fail'); }
      }
    } else {
      const res = await execute(code, {
        tests: task.tests || '',
        packages: packagesOf(task, chapter)
      });
      if (res.status === 'pass') {
        const extra = res.output ? `\n\n${t('你的输出：')}\n${res.output}` : '';
        setOut(wrap, `<span class="o-label">${t('✓ 判分通过')}</span>${esc(t(res.message))}${esc(extra)}`, 'ok');
        onTaskPassed(wrap, task, chapter, wrap.dataset.demo === '1');
      } else if (res.status === 'error') {
        setOut(wrap, `<span class="o-label">${t('运行出错')}</span>${esc(composeError(res))}`, 'err');
        markTaskUI(wrap, task, false, '运行出错');
        if (!isDemo) { progress.markWrong(task.id, composeError(res)); progress.recordActivity('fail'); }
      } else {
        const msg = (humanizeJudge(res.message) || t('结果不符合题目要求')) + (res.output ? `\n\n${t('你的输出：')}\n` + res.output : '');
        setOut(wrap, `<span class="o-label">${t('✗ 还没通过')}</span>${esc(msg)}`, 'err');
        markTaskUI(wrap, task, false, '未通过');
        if (!isDemo) { progress.markWrong(task.id, msg); progress.recordActivity('fail'); }
      }
    }
  } catch (e) {
    const timeout = isTimeoutError(e);
    setOut(wrap, `<span class="o-label">${t(timeout ? '运行超时' : '环境出错')}</span>${esc(e.message || String(e))}`, 'err');
    toast(timeout ? '运行超过 30 秒，已强制停止；请检查是否有死循环或超长计算' : 'Python 环境加载失败，请检查网络后刷新', 'warn');
  } finally {
    wrap.dataset.busy = '0';
    judgeBtn.disabled = false;
    if (runBtn) runBtn.disabled = false;
    showRunTime(wrap, performance.now() - startedAt);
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
  if (m) return `${t('还缺少')} \`${m[1]}\`${t('：你的代码里没有定义这个变量/函数，判题需要用到它。')}`;
  if (/^判题脚本遇到 /.test(msg || '')) return t('你的代码还差一点：') + msg.replace(/^判题脚本遇到 /, '');
  return msg;
}

function errorHint(message) {
  const m = ERROR_HINTS.find(([re]) => re.test(message));
  return m ? m[1] : '';
}

function composeError(res) {
  let msg = t((res.message || '未知错误').replace(/<你的代码>/g, '你的代码'));
  if (res.line) msg += `\n${t('位置：第 ' + res.line + ' 行')}`;
  const hint = errorHint(msg);
  msg += hint ? `\n\n${t(hint)}` : `\n\n${t('提示：从报错的最后一行往上读，通常会告诉你错在哪一行、是哪类错误。')}`;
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
  const startedAt = performance.now();
  setOut(wrap, `<span class="o-label">${t('运行中')}</span>${pyStatusText()}`, '');
  try {
    const res = await execute(ta.value, { packages: packagesOf(data.task, data.chapter) });
    if (wrap.dataset.demo !== '1') progress.recordActivity('run');
    if (res.status === 'error') {
      setOut(wrap, `<span class="o-label">${t('运行出错')}</span>${esc(composeError(res))}`, 'err');
    } else {
      const out = normalizeOutput(res.output);
      setOut(wrap, `<span class="o-label">${t('输出')}</span>${esc(out || t('(没有输出，代码正常执行完毕)'))}`, '');
    }
  } catch (e) {
    setOut(wrap, `<span class="o-label">${t(isTimeoutError(e) ? '运行超时' : '环境出错')}</span>${esc(e.message || String(e))}`, 'err');
  } finally {
    btn.disabled = false;
    if (judgeBtn) judgeBtn.disabled = false;
    showRunTime(wrap, performance.now() - startedAt);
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
  progress.clearWrong(task.id);
  progress.recordActivity('pass');
  const onQuiz = location.hash.startsWith('#/quiz');
  const roundCtx = practiceState.started ? practiceCurrent() : null;
  const inRound = !!(roundCtx && roundCtx.task && roundCtx.task.id === task.id);
  const onPractice = location.hash.startsWith('#/practice') || inRound;
  if (onQuiz) {
    quizState.done += 1;
    toast('✓ 这题通过了，可以换下一题');
  }
  if (onPractice) {
    practiceState.tried += 1;
    practiceState.done += 1;
    practiceState.index += 1;
    if (!live) return;
    const foot = wrap.querySelector('.task-foot');
    if (foot && !foot.querySelector('[data-act="practice-next"]')) {
      const next = document.createElement('button');
      next.className = 'btn btn-primary btn-sm';
      next.dataset.act = 'practice-next';
      next.textContent = practiceState.index >= practiceState.picked.length ? '查看本轮小结 →' : '下一题 →';
      next.onclick = () => {
        if (location.hash.startsWith('#/practice')) route(true);
        else gotoPracticeTask();
      };
      foot.appendChild(next);
    }
    return;
  }
  if (live) {
    markTaskUI(wrap, task, true);
    syncChapterState(chapter);
  }
  const tasks = chapterTasks(chapter);
  const allDone = tasks.every(t => progress.taskDone(t.id));
  if (allDone) {
    const wasDone = progress.chapterDone(chapter.id);
    progress.markChapter(chapter.id, true);
    if (!wasDone && !onQuiz) {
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
    foot.querySelector('.fn-dir').textContent = `${t('下一节')} ${unlocked ? '→' : '🔒' + t('（先完成本节）')}`;
  }
  if (next && isUnlocked(next)) {
    // 顶部「下一节」按钮解锁
    view.querySelectorAll('.lt-nav a[data-act="locked-next"]').forEach(a => {
      a.removeAttribute('data-act');
      a.classList.remove('is-locked');
      if (!a.textContent.includes('→')) a.textContent = t('下一节') + ' →';
    });
  }
}

/* ============================== 交互绑定 ============================== */

function bindCommonEvents() {
  document.querySelectorAll('.mode-btn[data-mode]').forEach(btn => {
    btn.onclick = () => {
      const mode = btn.dataset.mode;
      if (mode === progress.mode()) return;
      progress.setMode(mode);
      toast(mode === 'guided' ? '已切到闯关版：按顺序解锁' : (mode === 'free' ? '已切到自由版：全部章节解锁' : '已切到复习版：全部章节解锁，重点看复习卡与笔记'));
      route(true);
    };
  });
  document.querySelectorAll('[data-act="start-exam"]').forEach(btn => { btn.onclick = startExam; });
  document.querySelectorAll('[data-act="submit-exam"]').forEach(btn => { btn.onclick = () => submitExam(false); });
  document.querySelectorAll('[data-act="restart-exam"]').forEach(btn => {
    btn.onclick = () => {
      const def = examSession && examSession.def;
      if (!def) return;
      location.hash = '#/exam/' + def.id;
      // 同 hash 不会触发 hashchange（例如刚交卷后点「再考一次」），显式重渲染一次
      route(true);
    };
  });
  document.querySelectorAll('[data-act="delete-note"]').forEach(btn => {
    btn.onclick = () => {
      const id = btn.dataset.ch;
      if (!confirm(t('删除这一节的笔记？此操作不可撤销。'))) return;
      progress.setNote(id, '');
      toast('笔记已删除');
      route(true);
    };
  });
  document.querySelectorAll('[data-act="review-cards"]').forEach(btn => {
    btn.onclick = () => {
      const ch = chapterById(btn.dataset.ch);
      if (ch) openReviewDialog(ch);
    };
  });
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
      if (!confirm(t('确定要清空所有学习进度和已保存的代码吗？此操作不可撤销。'))) return;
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

  document.querySelectorAll('[data-act="install-pwa"]').forEach(btn => {
    btn.onclick = installPWA;
  });
  document.querySelectorAll('[data-act="download-offline"]').forEach(btn => {
    btn.onclick = downloadOffline;
  });

  const wrongBoard = view.querySelector('[data-wrong-board]');
  if (wrongBoard) wrongBoard.onchange = () => { wrongView.board = wrongBoard.value; route(true); };
  const wrongSort = view.querySelector('[data-wrong-sort]');
  if (wrongSort) wrongSort.onchange = () => { wrongView.sort = wrongSort.value; route(true); };
  document.querySelectorAll('[data-act="wrong-show-resolved"]').forEach(btn => {
    btn.onclick = () => { wrongView.showResolved = !wrongView.showResolved; route(true); };
  });
  document.querySelectorAll('[data-act="resolve-wrong"]').forEach(btn => {
    btn.onclick = () => {
      progress.clearWrong(btn.dataset.task);
      toast('已标记为已解决');
      route(true);
    };
  });
  document.querySelectorAll('[data-act="quiz-from-wrong"]').forEach(btn => {
    btn.onclick = () => {
      quizState.source = 'wrong';
      quizState.taskId = null;
      if (location.hash === '#/quiz') route(true); else location.hash = '#/quiz';
    };
  });
  document.querySelectorAll('[data-act="quiz-source"]').forEach(btn => {
    btn.onclick = () => {
      quizState.source = btn.dataset.source === 'all' ? 'all' : 'wrong';
      quizState.taskId = null;
      route(true);
    };
  });
  document.querySelectorAll('[data-act="quiz-next"]').forEach(btn => {
    btn.onclick = () => {
      pickQuizTask(quizPool());
      route(true);
    };
  });

  /* ---------- 外观面板 / 报告 / 证书 ---------- */
  document.querySelectorAll('[data-act="open-prefs"]').forEach(btn => {
    btn.onclick = () => openPrefs();
  });
  document.querySelectorAll('[data-act="export-report"]').forEach(btn => {
    btn.onclick = () => {
      downloadReport();
      toast('学习报告已导出（.md）');
    };
  });
  document.querySelectorAll('[data-act="print-report"]').forEach(btn => {
    btn.onclick = () => window.print();
  });
  document.querySelectorAll('[data-act="download-cert"]').forEach(btn => {
    btn.onclick = () => {
      downloadCertificate();
      toast('证书已导出（PNG）');
    };
  });

  /* ---------- 复习队列 ---------- */
  const reviewBoard = view.querySelector('[data-review-board]');
  if (reviewBoard) reviewBoard.onchange = () => { reviewView.board = reviewBoard.value; route(true); };
  document.querySelectorAll('[data-act="review-start"]').forEach(btn => {
    btn.onclick = () => {
      const n = startReviewRound();
      if (!n) { toast('今天没有到期的题目', 'warn'); return; }
      gotoPracticeTask();
    };
  });

  /* ---------- 练习中心 ---------- */
  const pBoard = view.querySelector('[data-practice-board]');
  if (pBoard) pBoard.onchange = () => { practiceState.board = pBoard.value; practiceState.started = false; practiceState.picked = []; route(true); };
  const pLevel = view.querySelector('[data-practice-level]');
  if (pLevel) pLevel.onchange = () => { practiceState.level = pLevel.value; practiceState.started = false; practiceState.picked = []; route(true); };
  document.querySelectorAll('[data-act="practice-size"]').forEach(btn => {
    btn.onclick = () => { practiceState.size = Number(btn.dataset.size) || 0; practiceState.started = false; practiceState.picked = []; route(true); };
  });
  document.querySelectorAll('[data-act="practice-filter"]').forEach(btn => {
    btn.onclick = () => { practiceState.filter = btn.dataset.filter || 'all'; practiceState.started = false; practiceState.picked = []; route(true); };
  });
  document.querySelectorAll('[data-act="practice-start"]').forEach(btn => {
    btn.onclick = () => {
      const round = startPracticeRound();
      if (!round.picked.length) { toast('这个条件下没有可抽的题，换个筛选试试', 'warn'); }
      route(true);
    };
  });
  document.querySelectorAll('[data-act="practice-skip"]').forEach(btn => {
    btn.onclick = () => {
      if (practiceState.index < practiceState.picked.length) practiceState.index += 1;
      route(true);
    };
  });
  document.querySelectorAll('[data-act="practice-reset"]').forEach(btn => {
    btn.onclick = () => { practiceState.started = false; practiceState.picked = []; practiceState.index = 0; route(true); };
  });
}

function openReviewDialog(ch) {
  const cards = reviewCardsOf(ch);
  const mask = document.createElement('div');
  mask.className = 'modal-mask';
  mask.innerHTML = `
    <div class="modal-card review-card-modal" role="dialog" aria-modal="true" aria-labelledby="review-title" tabindex="-1">
      <div class="review-modal-head">
        <div>
          <div class="crumb">${esc(boardById(ch.board).name)} / ${esc(ch.num)}</div>
          <h3 id="review-title">🧠 ${esc(ch.title)} · 复习卡</h3>
        </div>
        <button class="modal-x" data-modal="close" aria-label="关闭">×</button>
      </div>
      <p class="review-intro">按小节自动整理，适合考前快速过一遍。想补充自己的理解，往下滑到「我的笔记」。</p>
      <div class="review-grid">
        ${cards.length ? cards.map((c, i) => `
          <article class="review-item">
            <span class="review-no">${String(i + 1).padStart(2, '0')}</span>
            <h4>${c.title}</h4>
            ${c.points.length ? `<ul>${c.points.map(p => `<li>${p}</li>`).join('')}</ul>` : '<p class="review-empty">这一节以正文和代码示例为主，建议回看代码块。</p>'}
          </article>`).join('') : '<p class="review-empty">这一节还没有可提炼的小节标题。</p>'}
      </div>
      <div class="modal-actions">
        <button class="btn" data-modal="close">关闭</button>
        <a class="btn btn-primary" href="#/lesson/${ch.id}" data-modal="close">回到本节</a>
      </div>
    </div>`;
  document.body.appendChild(mask);
  const previous = document.activeElement;
  const card = mask.querySelector('.modal-card');
  card.focus();
  const close = () => {
    mask.remove();
    document.removeEventListener('keydown', onKey);
    if (previous && previous.isConnected && previous.focus) previous.focus();
  };
  const onKey = (e) => {
    if (e.key === 'Escape') { close(); return; }
    if (e.key !== 'Tab') return;
    const items = [...mask.querySelectorAll('button, [href]')].filter(el => !el.disabled);
    if (!items.length) return;
    const first = items[0], last = items[items.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  };
  document.addEventListener('keydown', onKey);
  mask.addEventListener('click', (e) => {
    if (e.target === mask) { close(); return; }
    const btn = e.target.closest('[data-modal="close"]');
    if (btn) { if (btn.tagName !== 'A') e.preventDefault(); close(); }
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

  if (act === 'judge-task' && wrap) { if (wrap.dataset.exam === '1') judgeExamTask(wrap); else judgeTask(wrap); return; }
  if (act === 'judge-exam' && wrap) { judgeExamTask(wrap); return; }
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
    if (!confirm(t('确定把代码恢复成初始模板？你当前写的内容会丢失。'))) return;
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
  out.innerHTML = `<span class="o-label">${t('运行中')}</span>${pyStatusText()}`;
  btn.disabled = true;
  const t0 = performance.now();
  try {
    const res = await execute(item.code, { packages: item.packages || [] });
    progress.recordActivity('run');
    const ms = Math.round(performance.now() - t0);
    if (res.status === 'error') {
      out.className = 'cb-out err';
      out.innerHTML = `<span class="o-label">${t('运行出错')}</span>${esc(composeError(res))}`;
    } else {
      const text = normalizeOutput(res.output);
      out.className = 'cb-out ok';
      out.innerHTML = `<span class="o-label">${t('输出')} · ${ms}ms</span>${esc(text || '(没有输出，代码正常执行完毕)')}`;
    }
  } catch (e) {
    const timeout = isTimeoutError(e);
    out.className = 'cb-out err';
    out.innerHTML = `<span class="o-label">${t(timeout ? '运行超时' : '环境出错')}</span>${esc(e.message || String(e))}`;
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

/* ============================== 学习中心：统计 / 错题 / 笔记 ============================== */

function pctText(n, d) { return d ? Math.round((n / d) * 100) + '%' : '0%'; }

function weekdayLabels() {
  return {
    zh: ['一','二','三','四','五','六','日'],
    yue: ['一','二','三','四','五','六','日'],
    en: ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'],
    fr: ['Lun','Mar','Mer','Jeu','Ven','Sam','Dim'],
    es: ['Lun','Mar','Mié','Jue','Vie','Sáb','Dom']
  }[getLang()] || ['一','二','三','四','五','六','日'];
}

function shortDate(ts) {
  if (!ts) return '—';
  const d = new Date(ts);
  if (isNaN(d)) return '—';
  return `${d.getMonth() + 1}/${d.getDate()} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

/* ============================== 学习日历 / 随机刷题 ============================== */

function studyCalendar(days = 28) {
  const recent = progress.activitySeries(days);
  const known = new Map(progress.activitySeries(35).map(d => [d.key, d]));
  const today = new Date();
  const dayStart = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const mondayOffset = (dayStart.getDay() + 6) % 7; // 周一 = 0
  const gridStart = new Date(dayStart.getFullYear(), dayStart.getMonth(), dayStart.getDate() - mondayOffset - 21);
  const cells = [];
  for (let i = 0; i < 28; i++) {
    const d = new Date(gridStart.getFullYear(), gridStart.getMonth(), gridStart.getDate() + i);
    const key = progressKey(d);
    const v = known.get(key) || { runs: 0, passes: 0, fails: 0 };
    cells.push({
      key,
      day: d.getDate(),
      runs: Number(v.runs) || 0,
      passes: Number(v.passes) || 0,
      fails: Number(v.fails) || 0,
      total: (Number(v.runs) || 0) + (Number(v.passes) || 0) + (Number(v.fails) || 0),
      future: d > dayStart
    });
  }
  const max = Math.max(1, ...cells.map(d => d.total));
  const totals = recent.reduce((acc, d) => ({
    runs: acc.runs + d.runs,
    passes: acc.passes + d.passes,
    fails: acc.fails + d.fails,
    total: acc.total + d.total
  }), { runs: 0, passes: 0, fails: 0, total: 0 });
  return {
    series: cells,
    max,
    totals,
    activeDays: recent.filter(d => d.total > 0).length,
    bestDay: recent.reduce((best, d) => d.total > best.total ? d : best, { total: 0, key: '', label: '' }),
    today: recent[recent.length - 1] || { total: 0 }
  };
}

function progressKey(d) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function calendarLevel(total, max) {
  if (!total) return 0;
  const ratio = total / max;
  if (ratio >= 0.75) return 4;
  if (ratio >= 0.45) return 3;
  if (ratio >= 0.2) return 2;
  return 1;
}

function quizPool() {
  if (quizState.source === 'wrong') {
    return progress.wrongList().map(w => findTaskContext(w.id)).filter(Boolean);
  }
  const all = [];
  chapters.forEach(ch => chapterTasks(ch).forEach(task => {
    if (task.solution || task.tests) all.push({ task, chapter: ch });
  }));
  return all;
}

function pickQuizTask(pool) {
  if (!pool.length) { quizState.taskId = null; return; }
  const candidate = pool.filter(x => x.task.id !== quizState.taskId);
  const list = candidate.length ? candidate : pool;
  quizState.taskId = list[Math.floor(Math.random() * list.length)].task.id;
}

function renderQuiz() {
  setNavActive('quiz');
  document.title = '随机刷题 · 小白学 Python';
  const pool = quizPool();
  let ctx = quizState.taskId ? findTaskContext(quizState.taskId) : null;
  if (!ctx || !pool.some(x => x.task.id === quizState.taskId)) {
    pickQuizTask(pool);
    ctx = quizState.taskId ? findTaskContext(quizState.taskId) : null;
  }
  const wrongLeft = progress.wrongCount();
  const totalTasks = chapters.reduce((n, c) => n + chapterTasks(c).length, 0);
  const sourceLabel = quizState.source === 'wrong' ? '未解决错题' : '全部练习';
  view.innerHTML = `
    <div class="dash-shell">
      <div class="lesson-toolbar">
        <a class="lt-back" href="#/">← 课程目录</a>
        <span class="lt-board">随机刷题</span>
        <span class="lt-pos">答对即计入进度</span>
      </div>
      <main class="dash-main">
        <div class="dash-head">
          <div><div class="crumb">专项练习</div><h1>随机刷题</h1>
          <p>从${sourceLabel}里随机抽一题，提交判题后可以立刻换下一题。答对会正常计入章节进度，错题通过后也会自动移出错题本。</p></div>
          <div class="dash-actions"><a class="btn btn-sm" href="#/wrong">错题本 ${wrongLeft ? `<b>${wrongLeft}</b>` : ''}</a><a class="btn btn-sm" href="#/stats">学习统计</a></div>
        </div>
        <div class="quiz-toolbar card">
          <div class="quiz-sources" role="group" aria-label="抽题范围">
            <button class="quiz-chip ${quizState.source === 'wrong' ? 'active' : ''}" data-act="quiz-source" data-source="wrong">错题抽题 · ${wrongLeft}</button>
            <button class="quiz-chip ${quizState.source === 'all' ? 'active' : ''}" data-act="quiz-source" data-source="all">全部练习 · ${totalTasks}</button>
          </div>
          <div class="quiz-score">本次已通过 <b>${quizState.done}</b> 题</div>
          <button class="btn btn-primary btn-sm" data-act="quiz-next" ${pool.length ? '' : 'disabled'}>换一题 ↻</button>
        </div>
        ${ctx ? `
          <div class="quiz-context"><span class="pill pill-lock">${ctx.chapter.num}</span><span class="pill">${esc(ctx.chapter.title)}</span><span class="quiz-context-note">${pool.length} 道题可抽</span></div>
          <div class="quiz-task">${renderTask(ctx.task, { index: 1 })}</div>
        ` : `<div class="empty-state card"><div>✓</div><h2>${quizState.source === 'wrong' ? '错题本已经清空' : '暂时没有可抽的练习题'}</h2><p>${quizState.source === 'wrong' ? '所有错题都通过了。可以切到「全部练习」继续随机巩固。' : '课程里还没有可判题的练习。'}</p><button class="btn btn-primary" data-act="quiz-source" data-source="all">去全部练习抽题 →</button></div>`}
      </main>
    </div>`;
  bindEditorEvents();
  bindCommonEvents();
}

function renderStats() {
  setNavActive('stats');
  document.title = '学习统计 · 小白学 Python';
  const totalTasks = chapters.reduce((n, c) => n + chapterTasks(c).length, 0);
  const doneTasks = chapters.reduce((n, c) => n + chapterTaskDone(c), 0);
  const doneChapters = chapters.filter(isChapterDone).length;
  const activity = progress.activitySeries(7);
  const maxDay = Math.max(1, ...activity.map(d => d.total));
  const wrong = progress.wrongCount();
  const notes = progress.notesCount();
  const streak = progress.streak();
  const recent = progress.wrongList().slice(0, 4);
  const passed = activity.reduce((n, d) => n + d.passes, 0);
  const failed = activity.reduce((n, d) => n + d.fails, 0);
  const accuracy = passed + failed ? Math.round((passed / (passed + failed)) * 100) : 0;
  const calendar = studyCalendar(28);
  const dueCount = progress.dueCount();
  const upcomingCount = progress.upcomingList().length;
  const graduatedCount = progress.graduatedList().length;
  const weakest = boards
    .map(b => ({ name: b.name, done: b.chapters.filter(isChapterDone).length, total: b.chapters.length, pct: Math.round((b.chapters.filter(isChapterDone).length / b.chapters.length) * 100) }))
    .sort((a, b) => a.pct - b.pct)[0];

  view.innerHTML = `
    <div class="dash-shell">
      <div class="lesson-toolbar">
        <a class="lt-back" href="#/">← 课程目录</a>
        <span class="lt-board">学习中心</span>
        <span class="lt-pos">进度 · 笔记 · 考试</span>
      </div>
      <main class="dash-main">
        <div class="dash-head">
          <div>
            <div class="crumb">学习数据</div>
            <h1>学习统计</h1>
            <p>所有数字都来自当前浏览器的本地记录，不上传服务器。换设备请用「导出进度」迁移。</p>
          </div>
          <div class="dash-actions">
            <a class="btn btn-sm" href="#/wrong">错题本 ${wrong ? `<b>${wrong}</b>` : ''}</a>
            <a class="btn btn-sm" href="#/notes">我的笔记 ${notes ? `<b>${notes}</b>` : ''}</a>
            <a class="btn btn-primary btn-sm" href="#/exams">考试中心</a>
          </div>
        </div>

        <div class="stat-grid">
          <div class="stat-card"><span>已通关章节</span><b>${doneChapters}<small>/${chapters.length}</small></b><i>${pctText(doneChapters, chapters.length)}</i></div>
          <div class="stat-card"><span>已通过练习</span><b>${doneTasks}<small>/${totalTasks}</small></b><i>${pctText(doneTasks, totalTasks)}</i></div>
          <div class="stat-card"><span>连续学习</span><b>${streak}<small> 天</small></b><i>最近 7 天有 ${activity.filter(d => d.total).length} 天在学习</i></div>
          <div class="stat-card"><span>近 7 天判题正确率</span><b>${accuracy}<small>%</small></b><i>${passed} 通过 / ${failed} 失败</i></div>
        </div>

        <div class="insight-strip">
          <div class="insight-card"><span>28 天累计通过</span><b>${calendar.totals.passes}</b><i>运行 ${calendar.totals.runs} 次</i></div>
          <div class="insight-card"><span>学习活跃天数</span><b>${calendar.activeDays}<small> / 28</small></b><i>连续 ${streak} 天</i></div>
          <div class="insight-card"><span>单日最高练习</span><b>${calendar.bestDay.total}</b><i>${calendar.bestDay.key ? calendar.bestDay.key.slice(5) : '还没有记录'}</i></div>
          <div class="insight-card"><span>最薄弱板块</span><b class="insight-name">${esc(weakest.name)}</b><i>${weakest.done}/${weakest.total} 节 · ${weakest.pct}%</i></div>
        </div>

        <section class="dash-card card calendar-card">
          <div class="dash-card-head"><h2>学习日历</h2><span>最近 4 周 · 运行 / 通过 / 失败都计入</span></div>
          <div class="calendar-weekdays">${weekdayLabels().map(x => `<span>${x}</span>`).join('')}</div>
          <div class="calendar-grid">
            ${calendar.series.map(d => `<div class="calendar-cell lv-${calendarLevel(d.total, calendar.max)}${d.future ? ' is-future' : ''}" title="${d.key}${d.future ? '（未来）' : ''}：运行 ${d.runs} / 通过 ${d.passes} / 失败 ${d.fails}"><span>${d.day}</span></div>`).join('')}
          </div>
          <div class="calendar-legend"><span>少</span><i class="lv-0"></i><i class="lv-1"></i><i class="lv-2"></i><i class="lv-3"></i><i class="lv-4"></i><span>多</span><em>今天 ${calendar.today.total} 次操作</em></div>
        </section>

        <section class="dash-card card">
          <div class="dash-card-head"><h2>七大板块进度</h2><span>按通关章节数计算</span></div>
          <div class="board-bars">
            ${boards.map(b => {
              const d = b.chapters.filter(isChapterDone).length;
              const p = Math.round((d / b.chapters.length) * 100);
              return `<div class="board-bar-row">
                <div class="board-bar-label"><span>${b.name}</span><em>${d}/${b.chapters.length} 节 · ${p}%</em></div>
                <div class="mini-track large"><i style="width:${p}%"></i></div>
              </div>`;
            }).join('')}
          </div>
        </section>

        <section class="dash-card card">
          <div class="dash-card-head"><h2>最近 7 天活动</h2><span>运行、通过、失败都计入</span></div>
          <div class="activity-chart">
            ${activity.map(d => `<div class="activity-day" title="${d.key}：运行 ${d.runs} / 通过 ${d.passes} / 失败 ${d.fails}">
              <div class="activity-stack"><i class="a-pass" style="height:${d.passes ? Math.max(4, Math.round((d.passes / maxDay) * 100)) : 0}%"></i><i class="a-fail" style="height:${d.fails ? Math.max(4, Math.round((d.fails / maxDay) * 100)) : 0}%"></i><i class="a-run" style="height:${d.runs ? Math.max(4, Math.round((d.runs / maxDay) * 100)) : 0}%"></i></div>
              <span>${d.label}</span>
            </div>`).join('')}
          </div>
          <div class="activity-legend"><span><i class="a-pass"></i>通过</span><span><i class="a-fail"></i>失败</span><span><i class="a-run"></i>运行</span></div>
        </section>

        <section class="dash-card card">
          <div class="dash-card-head"><h2>考试记录</h2><a href="#/exams">去考试中心 →</a></div>
          <div class="mini-exam-list">
            ${exams.map(def => {
              const rec = progress.exam(def.id);
              return `<div class="mini-exam-row">
                <span>${def.type === 'final' ? '🏁' : '📘'} ${def.title}</span>
                ${rec ? `<b>${rec.best}/${def.taskIds.length}</b><small>${rec.passed ? '已通过' : '未通过'} · ${rec.attempts} 次</small>` : '<em>未参加</em>'}
              </div>`;
            }).join('')}
          </div>
        </section>

        <section class="dash-card card">
          <div class="dash-card-head"><h2>学习热力图</h2><span>最近 12 周 · 每周一列</span></div>
          ${renderHeatmap()}
        </section>

        <section class="dash-card card">
          <div class="dash-card-head"><h2>复习计划</h2><a href="#/review">去复习 →</a></div>
          <div class="insight-strip srs-strip">
            <div class="srs-stat"><span>今日到期</span><b>${dueCount}</b><i>答错的题按间隔回来</i></div>
            <div class="srs-stat"><span>已安排</span><b>${upcomingCount}</b><i>还没到期的复习</i></div>
            <div class="srs-stat"><span>已毕业</span><b>${graduatedCount}</b><i>连续答对 5 轮</i></div>
          </div>
        </section>

        <section class="dash-card card">
          <div class="dash-card-head"><h2>最近错题</h2><a href="#/wrong">查看全部 →</a></div>
          ${recent.length ? `<div class="mini-wrong-list">${recent.map(w => {
            const ctx = findTaskContext(w.id);
            return ctx ? `<a class="mini-wrong-row" href="#/lesson/${ctx.chapter.id}?task=${w.id}"><span>${t(ctx.chapter.num)} · ${t(ctx.task.title)}</span><b>${w.count} 次</b></a>` : '';
          }).join('')}</div>` : '<p class="empty-line">还没有错题，继续保持。</p>'}
        </section>

        ${renderReportSection()}
      </main>
    </div>`;
  bindCommonEvents();
  afterRenderReport();
}

function renderWrongBook() {
  setNavActive('wrong');
  document.title = '错题本 · 小白学 Python';
  const all = progress.wrongList(true);
  const list = progress.wrongList();
  const resolvedCount = all.filter(w => w.resolved).length;
  const visible = all.filter(w => {
    const ctx = findTaskContext(w.id);
    if (!ctx) return false;
    if (wrongView.board !== 'all' && ctx.chapter.board !== wrongView.board) return false;
    if (!wrongView.showResolved && w.resolved) return false;
    return true;
  }).sort((a, b) => wrongView.sort === 'count'
    ? (b.count - a.count) || (b.lastAt - a.lastAt)
    : (b.lastAt - a.lastAt));
  const toolbar = `
    <div class="wrong-toolbar card">
      <div class="wrong-toolbar-row">
        <label>板块
          <select data-wrong-board>
            <option value="all" ${wrongView.board === 'all' ? 'selected' : ''}>全部板块</option>
            ${boards.map(b => `<option value="${b.id}" ${wrongView.board === b.id ? 'selected' : ''}>${esc(b.name)}</option>`).join('')}
          </select>
        </label>
        <label>排序
          <select data-wrong-sort>
            <option value="recent" ${wrongView.sort === 'recent' ? 'selected' : ''}>最近出错</option>
            <option value="count" ${wrongView.sort === 'count' ? 'selected' : ''}>错误次数</option>
          </select>
        </label>
        <button class="quiz-chip ${wrongView.showResolved ? 'active' : ''}" data-act="wrong-show-resolved">${wrongView.showResolved ? '✓ 显示已解决' : '显示已解决'}</button>
        <span class="wrong-toolbar-count">${visible.length} / ${all.length} 道</span>
        <button class="btn btn-primary btn-sm" data-act="quiz-from-wrong" ${list.length ? '' : 'disabled'}>随机刷错题 →</button>
      </div>
    </div>`;
  view.innerHTML = `
    <div class="dash-shell">
      <div class="lesson-toolbar">
        <a class="lt-back" href="#/">← 课程目录</a>
        <span class="lt-board">学习中心</span>
        <span class="lt-pos">错题本</span>
      </div>
      <main class="dash-main">
        <div class="dash-head">
          <div><div class="crumb">针对性复习</div><h1>错题本</h1>
          <p>提交判题失败会自动收进来；在同一道题上通过后自动标记为已解决。共 ${list.length} 道待解决${resolvedCount ? `，另有 ${resolvedCount} 道已解决` : ''}。</p></div>
          <div class="dash-actions"><a class="btn btn-sm" href="#/quiz">随机刷题</a><a class="btn btn-sm" href="#/stats">看统计</a><a class="btn btn-primary btn-sm" href="#/lesson/${firstUnfinished().id}">继续学习</a></div>
        </div>
        ${toolbar}
        ${visible.length ? `<div class="wrong-list">${visible.map(w => {
          const ctx = findTaskContext(w.id);
          if (!ctx) return '';
          const isResolved = !!w.resolved;
          return `<div class="wrong-card card ${isResolved ? 'is-resolved' : ''}">
            <div class="wrong-main">
              <div class="wrong-top"><span class="pill pill-lock">${t(ctx.chapter.num)}</span><span class="pill">${t(ctx.chapter.title)}</span><b>${t(ctx.task.title)}</b>${w.count >= 3 && !isResolved ? '<span class="pill pill-warn">高频错题</span>' : ''}${isResolved ? '<span class="pill pill-done">✓ 已解决</span>' : ''}</div>
              <div class="wrong-msg">${esc(w.message || '上次判题未通过')}</div>
              <div class="wrong-meta">错 ${w.count} 次 · 最近 ${shortDate(w.lastAt)}${isResolved && w.resolvedAt ? ` · 解决于 ${shortDate(w.resolvedAt)}` : ''}</div>
            </div>
            <div class="wrong-actions">${!isResolved ? `<button class="btn btn-sm" data-act="resolve-wrong" data-task="${w.id}">标记已解决</button>` : ''}<a class="btn btn-primary btn-sm" href="#/lesson/${ctx.chapter.id}?task=${ctx.task.id}">去重做 →</a></div>
          </div>`;
        }).join('')}</div>` : `<div class="empty-state card"><div>✓</div><h2>${all.length ? '当前筛选下没有错题' : '错题本是空的'}</h2><p>${all.length ? '换个板块，或打开「显示已解决」看看历史记录。' : '做题时判题失败会自动记录；通过后自动解决。继续去学下一节吧。'}</p><a class="btn btn-primary" href="#/lesson/${firstUnfinished().id}">去学习 →</a></div>`}
      </main>
    </div>`;
  bindCommonEvents();
}

function renderNotes() {
  setNavActive('notes');
  document.title = '我的笔记 · 小白学 Python';
  const list = progress.noteList();
  view.innerHTML = `
    <div class="dash-shell">
      <div class="lesson-toolbar">
        <a class="lt-back" href="#/">← 课程目录</a>
        <span class="lt-board">学习中心</span>
        <span class="lt-pos">我的笔记</span>
      </div>
      <main class="dash-main">
        <div class="dash-head">
          <div><div class="crumb">个人学习记录</div><h1>我的笔记</h1><p>每节正文底部都可以写笔记，自动保存在当前浏览器，也会跟随进度一起导出。</p></div>
          <div class="dash-actions"><a class="btn btn-sm" href="#/stats">看统计</a><a class="btn btn-primary btn-sm" href="#/lesson/${firstUnfinished().id}">继续学习</a></div>
        </div>
        ${list.length ? `<div class="notes-list">${list.map(n => {
          const ch = chapterById(n.id);
          if (!ch) return '';
          return `<article class="note-card card">
            <div class="note-card-head"><a href="#/lesson/${ch.id}">${t(ch.num)} · ${t(ch.title)}</a>
              <button class="link-btn" data-act="delete-note" data-ch="${ch.id}">删除</button></div>
            <pre class="note-preview">${esc(n.text.slice(0, 500))}${n.text.length > 500 ? '\n…' : ''}</pre>
            <div class="note-card-foot"><span>${n.text.length} 字符</span><a href="#/lesson/${ch.id}?focus=notes">继续编辑 →</a></div>
          </article>`;
        }).join('')}</div>` : `<div class="empty-state card"><div>✎</div><h2>还没有笔记</h2><p>在任意章节底部写下自己的理解，它会出现在这里。</p><a class="btn btn-primary" href="#/lesson/${chapters[0].id}?focus=notes">去第一节写笔记 →</a></div>`}
      </main>
    </div>`;
  bindCommonEvents();
}

/* ============================== 每日目标 / 学习热力图 ============================== */

function goalProgress() {
  const goal = prefsApi.goal();
  const today = progress.todayStats();
  const current = goal.type === 'minutes' ? today.minutes : today.passes;
  const target = Math.max(1, Number(goal.value) || 1);
  return {
    type: goal.type,
    current,
    target,
    pct: Math.min(100, Math.round((current / target) * 100)),
    done: current >= target,
    unit: goal.type === 'minutes' ? '分钟' : '题',
    today
  };
}

function renderGoalStrip() {
  const g = goalProgress();
  const st = progress.streak();
  const badge = g.done
    ? `<span class="goal-badge is-done">${t('✓ 今日目标达成')}</span>`
    : (g.current === 0
      ? `<span class="goal-badge is-idle">${t('今日还没开始')}</span>`
      : `<span class="goal-badge">${tn('gapLeft', Math.max(0, g.target - g.current), t(g.unit))}</span>`);
  return `
    <section class="goal-strip card">
      <div class="goal-main">
        <div class="goal-title">
          ${t('今日目标')} <b>${g.current} / ${g.target} ${t(g.unit)}</b>
          ${st ? `<span class="streak-flame">${tn('streakLine', st)}</span>` : ''}
        </div>
        <div class="goal-track"><i style="width:${g.pct}%"></i></div>
        <div class="goal-meta">目标可在「外观与阅读」面板里调整 · 通过一题算 1 题，或者按学习分钟算</div>
      </div>
      ${badge}
      <a class="btn btn-sm" href="#/review">${tn('dueBadge', progress.dueCount())}</a>
      <button class="btn btn-sm" data-act="open-prefs">调整目标</button>
    </section>`;
}

function heatmapCells(days = 84) {
  const today = new Date();
  const dayStart = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const cells = [];
  const cols = Math.ceil(days / 7);
  // 固定 cols*7 格，最后一列为本週：从本週周一往前推 (cols-1) 週
  const offset = (dayStart.getDay() + 6) % 7;
  const gridStart = new Date(dayStart.getFullYear(), dayStart.getMonth(), dayStart.getDate() - offset - (cols - 1) * 7);
  const total = cols * 7;
  let max = 1;
  for (let i = 0; i < total; i++) {
    const d = new Date(gridStart.getFullYear(), gridStart.getMonth(), gridStart.getDate() + i);
    const key = progressKey(d);
    const v = progress.activityDay(key);
    const totalOps = v.passes + v.fails + v.runs;
    if (totalOps > max) max = totalOps;
    cells.push({ key, date: d, ops: totalOps, minutes: v.minutes, future: d > dayStart, isToday: +d === +dayStart });
  }
  const level = (n) => {
    if (!n) return 0;
    const r = n / max;
    if (r >= 0.75) return 4;
    if (r >= 0.45) return 3;
    if (r >= 0.2) return 2;
    return 1;
  };
  return cells.map(c => ({ ...c, lv: level(c.ops) }));
}

function renderHeatmap() {
  const cells = heatmapCells(84);
  const active = cells.filter(c => !c.future && c.ops > 0).length;
  const totalOps = cells.reduce((n, c) => n + c.ops, 0);
  return `
    <div class="heatmap-wrap">
      <div class="heatmap" role="img" aria-label="最近 12 周学习热力图">
        ${cells.map(c => `<i class="lv-${c.lv}${c.isToday ? ' is-today' : ''}" data-heat="${c.key}"
          title="${c.key}：${c.ops} 次操作 / ${c.minutes} 分钟${c.future ? '（未来）' : ''}"></i>`).join('')}
      </div>
    </div>
    <div class="heatmap-foot">
      <span>${tn('heatFoot', active, totalOps)}</span>
      <span class="heatmap-legend">少<i class="lv-0"></i><i class="lv-1"></i><i class="lv-2"></i><i class="lv-3"></i><i class="lv-4"></i>多</span>
    </div>`;
}

/* ============================== SRS 复习队列 ============================== */

function srsDots(box) {
  const b = Math.max(1, Math.min(5, Number(box) || 1));
  return `<span class="srs-box" title="复习档位 ${b}/5">${[1, 2, 3, 4, 5].map(i => `<i class="${i <= b ? 'on' : ''}"></i>`).join('')}</span>`;
}

function dueLabel(due) {
  const n = Number(due) || 0;
  if (!n) return tn('dueSoon');
  const diff = Date.now() - n;
  const day = 24 * 60 * 60 * 1000;
  if (diff >= 0) {
    if (diff < 60 * 60 * 1000) return tn('dueNow');
    if (diff < day) return tn('duePastHours', Math.round(diff / (60 * 60 * 1000)));
    return tn('duePastDays', Math.round(diff / day));
  }
  const ahead = -diff;
  if (ahead < day) return tn('dueInHours', Math.max(1, Math.round(ahead / (60 * 60 * 1000))));
  return tn('dueInDays', Math.round(ahead / day));
}

function renderReview() {
  setNavActive('review');
  document.title = '复习队列 · 小白学 Python';
  const due = progress.dueList();
  const upcoming = progress.upcomingList().slice(0, 6);
  const graduated = progress.graduatedList();
  const boardFilter = reviewView.board;
  const visible = due.filter(w => {
    if (boardFilter === 'all') return true;
    const ctx = findTaskContext(w.id);
    return ctx && ctx.chapter.board === boardFilter;
  });
  const groups = new Map();
  visible.forEach(w => {
    const ctx = findTaskContext(w.id);
    if (!ctx) return;
    const key = ctx.chapter.board;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push({ ...w, ctx });
  });

  view.innerHTML = `
    <div class="dash-shell">
      <div class="lesson-toolbar">
        <a class="lt-back" href="#/">← 课程目录</a>
        <span class="lt-board">学习中心</span>
        <span class="lt-pos">复习队列</span>
      </div>
      <main class="dash-main">
        <div class="dash-head">
          <div>
            <div class="crumb">间隔重复</div>
            <h1>复习队列</h1>
            <p>答错的题会按 1 / 3 / 7 / 21 / 45 天的间隔回到这里；连续答对 5 轮后毕业，不再打扰你。只显示今天到期的题。</p>
          </div>
          <div class="dash-actions">
            <a class="btn btn-sm" href="#/wrong">错题本</a>
            <button class="btn btn-primary btn-sm" data-act="review-start" ${visible.length ? '' : 'disabled'}>开始复习这批 →</button>
          </div>
        </div>

        <div class="review-intro-strip">
          <div class="insight-card"><span>今日到期</span><b>${due.length}</b><i>按最久未复习排序</i></div>
          <div class="insight-card"><span>已安排下次</span><b>${progress.upcomingList().length}</b><i>还没到期</i></div>
          <div class="insight-card"><span>已毕业</span><b>${graduated.length}</b><i>连续答对 5 轮</i></div>
        </div>

        <div class="wrong-toolbar card">
          <div class="wrong-toolbar-row">
            <label>板块
              <select data-review-board>
                <option value="all" ${boardFilter === 'all' ? 'selected' : ''}>全部板块</option>
                ${boards.map(b => `<option value="${b.id}" ${boardFilter === b.id ? 'selected' : ''}>${esc(b.name)}</option>`).join('')}
              </select>
            </label>
            <span class="wrong-toolbar-count">${tn('dueCount', visible.length)}</span>
          </div>
        </div>

        ${groups.size ? [...groups.entries()].map(([bid, rows]) => {
          const b = boardById(bid);
          return `<section class="review-group">
            <div class="review-group-head"><b>${esc(b ? b.name : bid)}</b><em>${tn('itemCount', rows.length)}</em></div>
            ${rows.map(w => `
              <div class="srs-row">
                <div class="srs-main">
                  <div class="srs-title">${t(w.ctx.chapter.num)} · ${t(w.ctx.task.title)}</div>
                  <div class="srs-sub">${tn('wrongLine', w.count, dueLabel(w.due))}${w.resolved ? ' · ' + t('曾通过') : ''}</div>
                </div>
                ${srsDots(w.box)}
                <div class="srs-actions">
                  <a class="btn btn-primary btn-sm" href="#/lesson/${w.ctx.chapter.id}?task=${w.ctx.task.id}">去重做 →</a>
                </div>
              </div>`).join('')}
          </section>`;
        }).join('') : `<div class="empty-state card"><div>✓</div><h2>${due.length ? '这个板块今天没有到期题目' : '今天没有到期复习'}</h2><p>${due.length ? '换个板块看看，或者去做新练习。' : '做错的题会按间隔自动排回队列。也可以去练习中心手动抽题巩固。'}</p><a class="btn btn-primary" href="#/practice">去练习中心 →</a></div>`}

        ${upcoming.length ? `<section class="dash-card card">
          <div class="dash-card-head"><h2>接下来几天</h2><span>按到期时间排序</span></div>
          <div class="mini-wrong-list">
            ${upcoming.map(w => {
              const ctx = findTaskContext(w.id);
              if (!ctx) return '';
              return `<div class="mini-wrong-row"><span>${t(ctx.chapter.num)} · ${t(ctx.task.title)}</span><b class="srs-due-time">${dueLabel(w.due)}</b></div>`;
            }).join('')}
          </div>
        </section>` : ''}
      </main>
    </div>`;
  bindCommonEvents();
}

function updateReviewBadge() {
  const dot = document.getElementById('nav-review-dot');
  if (!dot) return;
  const n = progress.dueCount();
  dot.hidden = n === 0;
  dot.title = n ? `${n} 道题今天到期` : '';
}

/* ============================== 练习中心 ============================== */

function practiceCurrent() {
  return practiceState.picked[practiceState.index] || null;
}

function startPracticeRound() {
  const round = buildRound({
    board: practiceState.board,
    level: practiceState.level,
    size: practiceState.size,
    filter: practiceState.filter
  }, Date.now() % 2147483647);
  practiceState.picked = round.picked;
  practiceState.index = 0;
  practiceState.done = 0;
  practiceState.tried = 0;
  practiceState.started = true;
  return round;
}

function gotoPracticeTask() {
  const ctx = practiceCurrent();
  if (!ctx) { location.hash = '#/practice'; route(true); return; }
  location.hash = `#/lesson/${ctx.chapter.id}?task=${ctx.task.id}`;
  route(true);
}

function startReviewRound() {
  const due = progress.dueList();
  const picked = due.map(w => findTaskContext(w.id)).filter(Boolean);
  practiceState.picked = picked;
  practiceState.index = 0;
  practiceState.done = 0;
  practiceState.tried = 0;
  practiceState.started = true;
  practiceState.filter = 'wrong';
  return picked.length;
}

function renderPractice() {
  setNavActive('practice');
  document.title = '练习中心 · 小白学 Python';
  if (!practiceState.started) {
    const poolSize = collectTasks({ board: practiceState.board, level: practiceState.level, filter: practiceState.filter }).length;
    practiceState.poolHint = poolSize;
  }
  const ctx = practiceCurrent();
  const total = practiceState.picked.length;
  const acc = practiceState.tried ? Math.round((practiceState.done / practiceState.tried) * 100) : 0;
  const finished = practiceState.started && total > 0 && practiceState.index >= total;
  const filters = [
    { id: 'all', label: '全部题' },
    { id: 'wrong', label: '只练错题' },
    { id: 'undone', label: '只练没做过的' }
  ];
  const sizes = [10, 20, 0];

  view.innerHTML = `
    <div class="dash-shell">
      <div class="lesson-toolbar">
        <a class="lt-back" href="#/">← 课程目录</a>
        <span class="lt-board">学习中心</span>
        <span class="lt-pos">练习中心</span>
      </div>
      <main class="dash-main">
        <div class="dash-head">
          <div>
            <div class="crumb">专项练习</div>
            <h1>练习中心</h1>
            <p>按板块、难度、题量自己组一套题。答完一轮给正确率小结，随时可以再来一轮。</p>
          </div>
          <div class="dash-actions">
            <a class="btn btn-sm" href="#/review">${t('复习队列')} <b>${progress.dueCount()}</b></a>
            <a class="btn btn-sm" href="#/quiz">随机刷题</a>
          </div>
        </div>

        <section class="practice-panel card">
          <div class="practice-row">
            <label>板块
              <select data-practice-board>
                <option value="all" ${practiceState.board === 'all' ? 'selected' : ''}>全部板块</option>
                ${boards.map(b => `<option value="${b.id}" ${practiceState.board === b.id ? 'selected' : ''}>${esc(b.name)}</option>`).join('')}
              </select>
            </label>
            <label>难度
              <select data-practice-level>
                <option value="all" ${practiceState.level === 'all' ? 'selected' : ''}>全部难度</option>
                <option value="easy" ${practiceState.level === 'easy' ? 'selected' : ''}>入门</option>
                <option value="mid" ${practiceState.level === 'mid' ? 'selected' : ''}>进阶</option>
                <option value="hard" ${practiceState.level === 'hard' ? 'selected' : ''}>挑战</option>
              </select>
            </label>
            <span class="practice-summary">${tn('poolCount', collectTasks({ board: practiceState.board, level: practiceState.level, filter: practiceState.filter }).length)}</span>
          </div>
          <div class="practice-row">
            <span>题量</span>
            ${sizes.map(n => `<button class="quiz-chip ${practiceState.size === n ? 'active' : ''}" data-act="practice-size" data-size="${n}">${n ? n + ' 题' : '全部'}</button>`).join('')}
            ${filters.map(f => `<button class="quiz-chip ${practiceState.filter === f.id ? 'active' : ''}" data-act="practice-filter" data-filter="${f.id}">${f.label}</button>`).join('')}
            <button class="btn btn-primary btn-sm" data-act="practice-start">开始本轮 →</button>
          </div>
        </section>

        ${finished ? `
          <section class="card practice-panel">
            <div class="dash-card-head"><h2>本轮小结</h2><span>${total} 题</span></div>
            <div class="insight-strip">
              <div class="insight-card"><span>${t('本轮通过')}</span><b>${practiceState.done}<small>/${total}</small></b><i>${t('提交判题通过')}</i></div>
              <div class="insight-card"><span>${t('正确率')}</span><b>${acc}<small>%</small></b><i>${tn('submitCount', practiceState.tried)}</i></div>
            </div>
            <div class="practice-row">
              <button class="btn btn-primary btn-sm" data-act="practice-start">再来一轮 ↻</button>
              <a class="btn btn-sm" href="#/stats">看统计</a>
              <button class="btn btn-sm" data-act="practice-reset">回到设置</button>
            </div>
          </section>` : (ctx ? `
          <div class="practice-round">
            <span>${tn('roundPos', practiceState.index + 1, total)}</span>
            <span>${tn('roundPass', practiceState.done)}</span>
            <span>${tn('accuracy', acc)}</span>
            <span class="quiz-context-note">${esc(ctx.chapter.title)}</span>
            <button class="btn btn-sm" data-act="practice-skip" style="margin-left:auto">跳过这题 →</button>
          </div>
          <div class="quiz-task">${renderTask(ctx.task, { index: practiceState.index + 1 })}</div>` : `
          <div class="empty-state card"><div>◎</div><h2>${practiceState.started ? '这个条件下没有题了' : '选好条件后开始'}</h2>
            <p>${practiceState.started ? '换个板块或难度，或者放宽筛选条件。' : '选板块、难度、题量和筛选条件，点「开始本轮」会抽题组成一套练习。'}</p>
            <button class="btn btn-primary" data-act="practice-start">开始本轮 →</button></div>`)}
      </main>
    </div>`;
  bindEditorEvents();
  bindCommonEvents();
}

/* ============================== 学习报告 / 通关证书 ============================== */

function renderReportSection() {
  const st = certificateStatus();
  return `
    <section class="dash-card card">
      <div class="dash-card-head"><h2>学习报告</h2><span>Markdown，可直接放进作业或笔记</span></div>
      <div class="report-actions">
        <button class="btn btn-sm btn-primary" data-act="export-report">导出学习报告（.md）</button>
        <button class="btn btn-sm" data-act="print-report">打印 / 存为 PDF</button>
      </div>
      <p class="dash-footnote">报告内容：进度、板块完成度、错题与复习状态、考试记录、近 7 天活动。全部来自本机记录。</p>
    </section>
    <section class="cert-card card">
      <div class="cert-head"><h2>通关证书</h2><span>${st.unlocked ? t('已解锁') : tn('certGap', Math.max(0, st.totalChapters - st.doneChapters), Math.max(0, 6 - st.passedExams))}</span></div>
      ${st.unlocked
        ? `<canvas id="cert-canvas" class="cert-preview" width="1000" height="640"></canvas>
           <div class="cert-actions">
             <button class="btn btn-primary btn-sm" data-act="download-cert">下载证书 PNG</button>
             <button class="btn btn-sm" data-act="open-prefs">修改证书昵称</button>
           </div>`
        : `<div class="cert-locked">
             <b>解锁条件</b>
             <ul>
               <li>${tn('certChapters', st.totalChapters, st.doneChapters)}</li>
               <li>${tn('certExams', 6, st.passedExams, st.totalExams)}</li>
             </ul>
           </div>`}
    </section>`;
}

function afterRenderReport() {
  const canvas = view.querySelector('#cert-canvas');
  if (canvas) {
    try { renderCertificate(canvas); } catch (e) { console.warn('证书绘制失败', e); }
  }
}

/* ============================== 考试中心 ============================== */

let examSession = null;

function stopExamTimer() {
  if (examSession && examSession.timer) clearInterval(examSession.timer);
  if (examSession) examSession.timer = null;
}

function renderExams() {
  stopExamTimer();
  examSession = null;
  setNavActive('exams');
  document.title = '考试中心 · 小白学 Python';
  const doneAll = chapters.every(isChapterDone);
  view.innerHTML = `
    <div class="dash-shell">
      <div class="lesson-toolbar">
        <a class="lt-back" href="#/">← 课程目录</a>
        <span class="lt-board">学习中心</span>
        <span class="lt-pos">考试中心</span>
      </div>
      <main class="dash-main">
        <div class="dash-head">
          <div><div class="crumb">单元考 + 结业考</div><h1>考试中心</h1>
          <p>题目全部来自已学章节，提交后自动判题。单元考在整块学完后解锁；结业考在全部 78 节通关后解锁。自由版/复习版可以提前体验。</p></div>
          <div class="dash-actions"><a class="btn btn-sm" href="#/stats">看统计</a><a class="btn btn-primary btn-sm" href="#/wrong">错题本 ${progress.wrongCount() ? `<b>${progress.wrongCount()}</b>` : ''}</a></div>
        </div>
        <div class="exam-grid">
          ${exams.map(def => {
            const unlocked = examUnlocked(def);
            const rec = progress.exam(def.id);
            const board = def.board ? boardById(def.board) : null;
            const doneCount = board ? board.chapters.filter(isChapterDone).length : chapters.filter(isChapterDone).length;
            const req = board ? `${board.name} 全部 ${board.chapters.length} 节通关` : `全部 ${chapters.length} 节通关`;
            return `<article class="exam-card card ${unlocked ? '' : 'is-locked'}">
              <div class="exam-card-top"><span class="pill ${def.type === 'final' ? 'pill-task' : 'pill-accent'}">${def.type === 'final' ? '结业考' : '单元考'}</span><span class="pill">${def.minutes} 分钟</span>${rec ? `<span class="pill pill-done">${rec.best}/${def.taskIds.length}</span>` : ''}</div>
              <h3>${def.title}</h3>
              <p>${def.desc}</p>
              <div class="exam-card-meta"><span>${def.taskIds.length} 题</span><span>60% 通过</span><span>${doneCount}/${board ? board.chapters.length : chapters.length} 节</span></div>
              ${unlocked ? `<a class="btn btn-primary btn-sm" href="#/exam/${def.id}">${rec ? '再考一次' : '开始考试'} →</a>` : `<div class="exam-lock"><span>🔒 ${req}后解锁</span><a class="link-btn" href="#/stats">看还差哪几节</a></div>`}
            </article>`;
          }).join('')}
        </div>
        <p class="dash-footnote">考试判题不会把结果写进普通练习进度，但会记录每次成绩；考试中做错的题会进入错题本。${doneAll ? ' 你已经通关全部章节，可以参加结业考了。' : ''}</p>
      </main>
    </div>`;
  bindCommonEvents();
}

function renderExamQuestion(obj, index, def) {
  const task = obj.task;
  return `
    <div class="task exam-question" data-task="${task.id}" data-exam="1" data-exam-id="${def.id}">
      <div class="task-head">
        <span class="task-idx">${t('第 ' + (index + 1) + ' 题')}</span>
        <span class="task-title">${task.title}</span>
        <span class="task-state s0" data-exam-state>未提交</span>
      </div>
      <div class="task-body">
        <div class="task-prompt">${task.prompt}</div>
        <div class="editor">
          <div class="ed-bar"><span>python</span><span class="ed-pos"></span></div>
          <div class="ed-body">
            <div class="ed-gutter" aria-hidden="true"></div>
            <textarea class="ed-area" spellcheck="false" autocapitalize="off" autocomplete="off" aria-label="考试代码编辑器">${esc(task.starter || '')}</textarea>
          </div>
          <p class="ed-tip">Tab 缩进 · Ctrl+/ 注释 · Ctrl+Enter 提交本题</p>
          <div class="ed-out" hidden></div>
        </div>
      </div>
      <div class="task-foot">
        <button class="btn btn-run btn-sm" data-act="run-task">▶ 运行</button>
        <button class="btn btn-primary btn-sm" data-act="judge-exam">✓ 提交本题</button>
        <span class="spacer"></span>
        <span class="exam-q-hint">判题通过后计 1 分</span>
      </div>
    </div>`;
}

function renderExamPage(def) {
  stopExamTimer();
  setNavActive('exams');
  document.title = def.title + ' · 小白学 Python';
  examSession = { def, started: false, submitted: false, answers: {}, timer: null, endsAt: 0, startAt: 0 };

  if (!examUnlocked(def)) {
    const board = def.board ? boardById(def.board) : null;
    const req = board ? `《${board.name}》全部 ${board.chapters.length} 节通关` : `全部 ${chapters.length} 节通关`;
    view.innerHTML = `
      <div class="dash-shell">
        <div class="lesson-toolbar"><a class="lt-back" href="#/exams">← 考试中心</a><span class="lt-board">${def.title}</span></div>
        <main class="dash-main"><div class="empty-state card"><div>🔒</div><h2>还没解锁</h2><p>${req}后自动解锁；也可以切到自由版/复习版提前体验。</p>${renderModeSwitch()}<a class="btn" href="#/exams">返回考试中心</a></div></main>
      </div>`;
    bindCommonEvents();
    return;
  }

  const questions = examTaskObjects(def);
  const topics = questions.map((q, i) => `<li><span>${t('第 ' + (i + 1) + ' 题')}</span>${t(q.chapter.num)} · ${t(q.task.title)}</li>`).join('');
  view.innerHTML = `
    <div class="dash-shell exam-shell">
      <div class="lesson-toolbar">
        <a class="lt-back" href="#/exams">← 考试中心</a>
        <span class="lt-board">${def.title}</span>
        <span class="lt-pos"><span data-role="exam-timer">--:--</span></span>
      </div>
      <main class="dash-main">
        <div id="exam-body">
          <div class="exam-brief card">
            <div class="exam-brief-head"><div><div class="crumb">${def.type === 'final' ? '结业综合考试' : '单元考试'}</div><h1>${def.title}</h1></div><span class="exam-score-badge">${def.taskIds.length} 题 · ${def.minutes} 分钟</span></div>
            <p>${def.desc}</p>
            <div class="exam-rules">
              <span>✓ 每题独立提交，通过计 1 分</span>
              <span>✓ ${def.pass}% 通过</span>
              <span>✓ 时间到自动交卷</span>
              <span>✓ 不写入普通练习进度</span>
            </div>
            <h3>题目范围</h3>
            <ul class="exam-topics">${topics}</ul>
            <div class="exam-brief-actions"><button class="btn btn-primary" data-act="start-exam">开始计时 →</button><a class="btn" href="#/exams">先不考</a></div>
          </div>
        </div>
      </main>
    </div>`;
  bindCommonEvents();
}

function startExam() {
  if (!examSession || examSession.started) return;
  const { def } = examSession;
  examSession.started = true;
  examSession.startAt = Date.now();
  examSession.endsAt = Date.now() + def.minutes * 60 * 1000;
  const questions = examTaskObjects(def);
  const body = view.querySelector('#exam-body');
  body.innerHTML = `
    <div class="exam-run-head card">
      <div><span class="pill pill-accent">考试进行中</span><h2>${def.title}</h2></div>
      <div class="exam-run-stats"><span data-role="exam-score">0 / ${def.taskIds.length}</span><span data-role="exam-timer">--:--</span></div>
    </div>
    ${questions.map((q, i) => renderExamQuestion(q, i, def)).join('')}
    <div class="exam-submit-bar"><span>可以逐题提交，也可以最后统一交卷；未提交的题按 0 分计。</span><button class="btn btn-primary" data-act="submit-exam">交卷并查看成绩 →</button></div>`;
  bindEditorEvents();
  bindCommonEvents();
  // 考试题刚渲染出来时也按 starter 内容撑开编辑器
  view.querySelectorAll('.exam-question').forEach(w => {
    const ta = w.querySelector('.ed-area');
    if (ta) { autoGrow(ta); syncEditorChrome(w, ta); }
  });
  tickExam();
  examSession.timer = setInterval(tickExam, 1000);
  window.scrollTo({ top: 0 });
}

function tickExam() {
  if (!examSession || !examSession.started) return;
  const left = Math.max(0, examSession.endsAt - Date.now());
  const text = `${String(Math.floor(left / 60000)).padStart(2, '0')}:${String(Math.floor((left % 60000) / 1000)).padStart(2, '0')}`;
  view.querySelectorAll('[data-role="exam-timer"]').forEach(el => { el.textContent = text; });
  if (left <= 0 && !examSession.submitted) submitExam(true);
}

function updateExamScore() {
  if (!examSession) return;
  const passed = Object.values(examSession.answers).filter(a => a && a.passed).length;
  view.querySelectorAll('[data-role="exam-score"]').forEach(el => { el.textContent = `${passed} / ${examSession.def.taskIds.length}`; });
}

async function judgeExamTask(wrap) {
  if (!examSession || examSession.submitted) return;
  const data = taskObjOf(wrap);
  if (!data) return;
  if (wrap.dataset.busy === '1') return;
  wrap.dataset.busy = '1';
  const ta = wrap.querySelector('.ed-area');
  const code = ta.value;
  const judgeBtn = wrap.querySelector('[data-act="judge-exam"]');
  const runBtn = wrap.querySelector('[data-act="run-task"]');
  judgeBtn.disabled = true;
  if (runBtn) runBtn.disabled = true;
  setOut(wrap, `<span class="o-label">${t('判题中')}</span>${pyStatusText()}`, '');
  let result = { passed: false, message: '', output: '' };
  try {
    if (data.task.mode === 'output') {
      const res = await execute(code, { packages: packagesOf(data.task, data.chapter) });
      if (res.status === 'error') {
        result = { passed: false, message: composeError(res), output: res.output || '' };
      } else {
        const actual = normalizeOutput(res.output);
        const expect = normalizeOutput(data.task.expect || '');
        result = actual === expect
          ? { passed: true, message: t('输出与预期一致'), output: actual }
          : { passed: false, message: `${t('期望输出：')}\n${expect || t('(空输出)')}\n\n${t('你的输出：')}\n${actual || t('(空输出)')}`, output: actual };
      }
    } else {
      const res = await execute(code, { tests: data.task.tests || '', packages: packagesOf(data.task, data.chapter) });
      if (res.status === 'pass') result = { passed: true, message: res.message || t('全部检查点通过'), output: res.output || '' };
      else if (res.status === 'error') result = { passed: false, message: composeError(res), output: res.output || '' };
      else result = { passed: false, message: (humanizeJudge(res.message) || t('结果不符合题目要求')) + (res.output ? `\n\n${t('你的输出：')}\n${res.output}` : ''), output: res.output || '' };
    }
  } catch (e) {
    result = { passed: false, message: isTimeoutError(e) ? t('本题运行超时，已强制停止') : (e.message || String(e)), output: '' };
  } finally {
    wrap.dataset.busy = '0';
    judgeBtn.disabled = false;
    if (runBtn) runBtn.disabled = false;
  }
  // 判题期间可能已经交卷或离开考试页，此时 examSession 已失效，不能再写它的 answers
  if (!examSession || examSession.submitted) return;
  examSession.answers[data.task.id] = result;
  if (result.passed) {
    progress.clearWrong(data.task.id);
    progress.recordActivity('pass');
    setOut(wrap, `<span class="o-label">${t('✓ 本题通过')}</span>${esc(result.message)}${result.output ? `\n\n你的输出：\n${esc(result.output)}` : ''}`, 'ok');
  } else {
    progress.markWrong(data.task.id, result.message);
    progress.recordActivity('fail');
    setOut(wrap, `<span class="o-label">${t('✗ 本题未通过')}</span>${esc(result.message)}`, 'err');
  }
  const state = wrap.querySelector('[data-exam-state]');
  state.className = 'task-state ' + (result.passed ? 's2' : 's1');
  state.textContent = result.passed ? '✓ 已通过' : '未通过';
  wrap.classList.toggle('passed', result.passed);
  updateExamScore();
}

function submitExam(auto = false) {
  if (!examSession || examSession.submitted || !examSession.started) return;
  const { def } = examSession;
  const total = def.taskIds.length;
  const answered = Object.keys(examSession.answers).length;
  if (!auto && answered < total && !confirm(t(`还有 ${total - answered} 题没提交，未提交的题按 0 分计。确定交卷吗？`))) return;
  examSession.submitted = true;
  stopExamTimer();
  const passed = Object.values(examSession.answers).filter(a => a && a.passed).length;
  const pct = Math.round((passed / total) * 100);
  const ok = pct >= (def.pass || 60);
  const duration = Math.round((Date.now() - examSession.startAt) / 1000);
  progress.recordExam(def.id, { score: passed, total, passed: ok });
  progress.recordActivity('exam');
  view.querySelectorAll('[data-act="judge-exam"], [data-act="run-task"]').forEach(btn => { btn.disabled = true; });
  const result = `
    <div class="exam-result card ${ok ? 'ok' : 'fail'}">
      <div class="exam-result-top"><span class="exam-result-icon">${ok ? '🏁' : '📘'}</span><div><h2>${ok ? '通过考试' : '还没达到通过线'}</h2><p>${def.title}</p></div><b>${passed}<small>/${total}</small></b></div>
      <div class="exam-result-bar"><i style="width:${pct}%"></i></div>
      <div class="exam-result-meta"><span>得分 ${pct}%</span><span>通过线 ${def.pass || 60}%</span><span>用时 ${Math.floor(duration / 60)} 分 ${duration % 60} 秒</span><span>${auto ? '时间到自动交卷' : '手动交卷'}</span></div>
      <div class="exam-result-actions"><button class="btn btn-primary" data-act="restart-exam">再考一次</button><a class="btn" href="#/exams">返回考试中心</a><a class="btn btn-ghost" href="#/wrong">查看错题本</a></div>
    </div>`;
  const body = view.querySelector('#exam-body');
  body.insertAdjacentHTML('afterbegin', result);
  document.querySelectorAll('[data-act="submit-exam"]').forEach(el => { el.remove(); });
  // 结果里的「再考一次」是交卷后才插入的，需要重新绑定事件
  bindCommonEvents();
  body.querySelector('.exam-result').scrollIntoView({ behavior: 'smooth', block: 'start' });
}

/* ============================== 路由 ============================== */

function route(force) {
  const hash = location.hash || '#/';
  stopExamTimer();
  closePrefs();
  updateHeaderProgress();
  const navName = hash === '#/about' ? 'about'
    : hash.startsWith('#/lesson') ? 'lesson'
    : hash.startsWith('#/stats') ? 'stats'
    : hash.startsWith('#/wrong') ? 'wrong'
    : hash.startsWith('#/notes') ? 'notes'
    : hash.startsWith('#/review') ? 'review'
    : hash.startsWith('#/practice') ? 'practice'
    : hash.startsWith('#/exam') ? 'exams'
    : hash.startsWith('#/quiz') ? 'quiz' : 'home';
  setNavActive(navName);
  updateReviewBadge();
  document.querySelectorAll('.site-nav a[data-nav="lesson"]').forEach(a => {
    a.href = '#/lesson/' + firstUnfinished().id;
  });

  if (hash.startsWith('#/lesson/')) {
    const raw = hash.replace('#/lesson/', '');
    const [rawId, query] = raw.split('?');
    const id = safeDecode(rawId);
    const ch = chapterById(id);
    if (!ch) {
      history.replaceState(null, '', '#/');
      renderHome();
      toast('找不到这一节，已回到目录', 'warn');
      return;
    }
    renderLesson(ch);
    const focusTask = new URLSearchParams(query || '').get('task');
    const focusSec = new URLSearchParams(query || '').get('sec');
    const focusNotes = new URLSearchParams(query || '').get('focus') === 'notes';
    if (focusNotes) {
      setTimeout(() => {
        const el = view.querySelector('#notes');
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 80);
    } else if (focusSec) {
      // 搜索面板跳到某个小节：小节标题的锚点是 sec-<sid>
      setTimeout(() => {
        const el = document.getElementById('sec-' + focusSec);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
          el.classList.add('is-focus');
          setTimeout(() => el.classList.remove('is-focus'), 1600);
        }
      }, 80);
    } else if (focusTask) {
      setTimeout(() => {
        const el = view.querySelector(`.task[data-task="${focusTask}"]`);
        if (el) {
          el.classList.add('is-focus');
          el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      }, 80);
    } else {
      window.scrollTo({ top: 0 });
    }
    return;
  }
  if (hash === '#/quiz') { renderQuiz(); window.scrollTo({ top: 0 }); return; }
  if (hash === '#/stats') { renderStats(); window.scrollTo({ top: 0 }); return; }
  if (hash === '#/wrong') { renderWrongBook(); window.scrollTo({ top: 0 }); return; }
  if (hash === '#/notes') { renderNotes(); window.scrollTo({ top: 0 }); return; }
  if (hash === '#/review') { renderReview(); window.scrollTo({ top: 0 }); return; }
  if (hash === '#/practice') { renderPractice(); window.scrollTo({ top: 0 }); return; }
  if (hash === '#/exams') { renderExams(); window.scrollTo({ top: 0 }); return; }
  if (hash.startsWith('#/exam/')) {
    const def = examById(safeDecode(hash.replace('#/exam/', '').split('?')[0]));
    if (!def) {
      history.replaceState(null, '', '#/exams');
      renderExams();
      toast('找不到这张试卷，已回到考试中心', 'warn');
      return;
    }
    renderExamPage(def);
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
    const el = document.getElementById(hash.slice(1));
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    return;
  }
  renderHome();
  if (force) {
    const el = document.getElementById('catalog');
    if (el && hash.startsWith('#catalog')) el.scrollIntoView({ block: 'start' });
  }
}

window.addEventListener('hashchange', () => route());

/* ============================== 学习时长心跳 ============================== */

let lastInteractionAt = Date.now();
['pointerdown', 'keydown', 'wheel', 'touchstart'].forEach(evt => {
  window.addEventListener(evt, () => { lastInteractionAt = Date.now(); }, { passive: true });
});

function refreshGoalUI() {
  const host = view.querySelector('.goal-strip');
  if (!host) return;
  const holder = document.createElement('div');
  holder.innerHTML = renderGoalStrip();
  host.replaceWith(holder.firstElementChild);
  bindCommonEvents();
}

// 每整分钟检查一次：页面在前台、且最近 5 分钟有操作，才计入学习时长，
// 避免开着页面挂一晚上把「今日目标」刷满。
function startStudyClock() {
  setInterval(() => {
    if (document.visibilityState !== 'visible') return;
    if (Date.now() - lastInteractionAt > 5 * 60 * 1000) return;
    progress.addStudyMinutes(1);
    refreshGoalUI();
    updateReviewBadge();
  }, 60 * 1000);
}

/* ============================== 启动 ============================== */

setStatusHandler((s, pkg) => {
  pyStatus = s === 'pkg' ? 'pkg' : s;
  if (pkg) pyPkgName = pkg;
  if (s === 'ready' && view.querySelector('.hero-stats')) {
    const stat = [...view.querySelectorAll('.hero-stats span')].find(x => x.textContent.includes('Pyodide'));
    if (stat) stat.innerHTML = 'Pyodide <b>已就绪</b>';
  }
});

await initI18n();
setupLocalizer();
initPrefs();
initSearch();
route();
startStudyClock();
// 稳定版默认启用离线 PWA；Python 运行时仍严格按需加载，只有点击「运行 / 提交判题」才启动 Worker
initPWA();
