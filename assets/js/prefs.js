// 外观与阅读偏好：主题、字号、行高，以及每日目标与证书昵称。
// 独立于学习进度（pycourse.progress.v1），避免「重置进度」把外观设置一起清掉。
const KEY = 'pycourse.prefs';

export const DEFAULT_PREFS = {
  theme: 'dark',          // dark | light | auto（跟随系统）
  fontSize: 16,           // 15 | 16 | 18
  lineHeight: 'normal',   // compact | normal | loose
  goal: { type: 'tasks', value: 10 }, // tasks: 5/10/20；minutes: 10/20/30
  name: ''
};

const THEMES = ['auto', 'dark', 'light'];
const FONT_SIZES = [15, 16, 18];
const LINE_HEIGHTS = ['compact', 'normal', 'loose'];

let prefs = read();
let mediaBound = false;

function isPlainObject(v) { return !!v && typeof v === 'object' && !Array.isArray(v); }

function normalize(p) {
  const out = { ...DEFAULT_PREFS, goal: { ...DEFAULT_PREFS.goal } };
  if (!isPlainObject(p)) return out;
  if (THEMES.includes(p.theme)) out.theme = p.theme;
  const size = Number(p.fontSize);
  if (FONT_SIZES.includes(size)) out.fontSize = size;
  if (LINE_HEIGHTS.includes(p.lineHeight)) out.lineHeight = p.lineHeight;
  if (isPlainObject(p.goal)) {
    out.goal.type = p.goal.type === 'minutes' ? 'minutes' : 'tasks';
    const v = Number(p.goal.value);
    if (out.goal.type === 'tasks' && [5, 10, 20].includes(v)) out.goal.value = v;
    else if (out.goal.type === 'minutes' && [10, 20, 30].includes(v)) out.goal.value = v;
    else out.goal.value = out.goal.type === 'minutes' ? 20 : 10;
  }
  if (typeof p.name === 'string') out.name = p.name.slice(0, 24);
  return out;
}

function read() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return { ...DEFAULT_PREFS, goal: { ...DEFAULT_PREFS.goal } };
    return normalize(JSON.parse(raw));
  } catch (e) {
    return { ...DEFAULT_PREFS, goal: { ...DEFAULT_PREFS.goal } };
  }
}

function write() {
  try { localStorage.setItem(KEY, JSON.stringify(prefs)); } catch (e) { /* 隐私模式下忽略 */ }
}

function prefersLight() {
  try {
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches;
  } catch (e) {
    return false;
  }
}

export function resolvedTheme() {
  if (prefs.theme === 'light' || prefs.theme === 'dark') return prefs.theme;
  return prefersLight() ? 'light' : 'dark';
}

// 把偏好写进 <html> 的 data-*，样式层只认这几个属性，避免运行时要读 JS
export function applyPrefs() {
  const root = document.documentElement;
  const theme = resolvedTheme();
  root.dataset.theme = theme;
  root.dataset.themeMode = prefs.theme;
  root.dataset.fontSize = String(prefs.fontSize);
  root.dataset.lineHeight = prefs.lineHeight;
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', theme === 'light' ? '#f6f8fa' : '#020618');
  updateThemeButton();
}

function updateThemeButton() {
  const btn = document.getElementById('prefs-trigger');
  if (btn) btn.dataset.themeState = resolvedTheme();
}

export function bindSystemTheme() {
  if (mediaBound) return;
  mediaBound = true;
  try {
    const mq = window.matchMedia('(prefers-color-scheme: light)');
    const onChange = () => { if (prefs.theme === 'auto') applyPrefs(); };
    if (mq.addEventListener) mq.addEventListener('change', onChange);
    else if (mq.addListener) mq.addListener(onChange);
  } catch (e) { /* 老浏览器忽略 */ }
}

export const prefsApi = {
  get() { return prefs; },
  theme() { return prefs.theme; },
  setTheme(theme) {
    if (!THEMES.includes(theme)) return;
    prefs.theme = theme;
    write();
    applyPrefs();
  },
  fontSize() { return prefs.fontSize; },
  setFontSize(size) {
    const n = Number(size);
    if (!FONT_SIZES.includes(n)) return;
    prefs.fontSize = n;
    write();
    applyPrefs();
  },
  lineHeight() { return prefs.lineHeight; },
  setLineHeight(v) {
    if (!LINE_HEIGHTS.includes(v)) return;
    prefs.lineHeight = v;
    write();
    applyPrefs();
  },
  goal() { return prefs.goal; },
  setGoal(type, value) {
    const t = type === 'minutes' ? 'minutes' : 'tasks';
    const v = Number(value);
    const allowed = t === 'minutes' ? [10, 20, 30] : [5, 10, 20];
    prefs.goal = { type: t, value: allowed.includes(v) ? v : allowed[1] };
    write();
  },
  name() { return prefs.name; },
  setName(name) {
    prefs.name = String(name || '').slice(0, 24);
    write();
  },
  reset() {
    prefs = { ...DEFAULT_PREFS, goal: { ...DEFAULT_PREFS.goal } };
    write();
    applyPrefs();
  }
};

/* ============================== 外观面板 ============================== */

const THEME_OPTIONS = [
  { value: 'auto', label: '跟随系统' },
  { value: 'dark', label: '深色' },
  { value: 'light', label: '浅色' }
];
const SIZE_OPTIONS = [
  { value: 15, label: '小' },
  { value: 16, label: '标准' },
  { value: 18, label: '大' }
];
const LH_OPTIONS = [
  { value: 'compact', label: '紧凑' },
  { value: 'normal', label: '舒适' },
  { value: 'loose', label: '宽松' }
];

let panelEl = null;

function ensurePanel() {
  if (panelEl) return panelEl;
  panelEl = document.createElement('div');
  panelEl.className = 'prefs-mask';
  panelEl.id = 'prefs-panel';
  panelEl.hidden = true;
  panelEl.innerHTML = `
    <div class="prefs-card" role="dialog" aria-modal="true" aria-label="外观与阅读设置">
      <div class="prefs-head">
        <h2>外观与阅读</h2>
        <button type="button" class="prefs-close" data-prefs-close aria-label="关闭">×</button>
      </div>
      <div class="prefs-row">
        <span class="prefs-label">主题</span>
        <div class="prefs-seg" role="group" aria-label="主题">
          ${THEME_OPTIONS.map(o => `<button type="button" data-prefs-theme="${o.value}">${o.label}</button>`).join('')}
        </div>
      </div>
      <div class="prefs-row">
        <span class="prefs-label">正文字号</span>
        <div class="prefs-seg" role="group" aria-label="正文字号">
          ${SIZE_OPTIONS.map(o => `<button type="button" data-prefs-size="${o.value}">${o.label}</button>`).join('')}
        </div>
      </div>
      <div class="prefs-row">
        <span class="prefs-label">行高</span>
        <div class="prefs-seg" role="group" aria-label="行高">
          ${LH_OPTIONS.map(o => `<button type="button" data-prefs-lh="${o.value}">${o.label}</button>`).join('')}
        </div>
      </div>
      <div class="prefs-row prefs-row-col">
        <span class="prefs-label">每日目标</span>
        <div class="prefs-seg" role="group" aria-label="目标类型">
          <button type="button" data-prefs-goaltype="tasks">每天做题</button>
          <button type="button" data-prefs-goaltype="minutes">每天学习</button>
        </div>
        <div class="prefs-seg prefs-seg-sub" data-prefs-goalvalues role="group" aria-label="目标数值"></div>
      </div>
      <div class="prefs-row prefs-row-col">
        <label class="prefs-label" for="prefs-name">证书昵称</label>
        <input type="text" id="prefs-name" class="prefs-input" maxlength="24" placeholder="留空则显示「Python 学习者」">
        <p class="prefs-note">证书昵称只保存在本机，会印在通关证书上。</p>
      </div>
      <p class="prefs-note">所有偏好只保存在当前浏览器，不上传服务器。</p>
    </div>`;
  document.body.appendChild(panelEl);

  panelEl.addEventListener('click', (e) => {
    if (e.target === panelEl) close();
  });
  panelEl.querySelector('[data-prefs-close]').addEventListener('click', close);
  panelEl.querySelectorAll('[data-prefs-theme]').forEach(btn => {
    btn.addEventListener('click', () => { prefsApi.setTheme(btn.dataset.prefsTheme); renderPanel(); });
  });
  panelEl.querySelectorAll('[data-prefs-size]').forEach(btn => {
    btn.addEventListener('click', () => { prefsApi.setFontSize(btn.dataset.prefsSize); renderPanel(); });
  });
  panelEl.querySelectorAll('[data-prefs-lh]').forEach(btn => {
    btn.addEventListener('click', () => { prefsApi.setLineHeight(btn.dataset.prefsLh); renderPanel(); });
  });
  panelEl.querySelectorAll('[data-prefs-goaltype]').forEach(btn => {
    btn.addEventListener('click', () => {
      const type = btn.dataset.prefsGoaltype;
      prefsApi.setGoal(type, type === 'minutes' ? 20 : 10);
      renderPanel();
    });
  });
  const nameInput = panelEl.querySelector('#prefs-name');
  nameInput.addEventListener('input', () => prefsApi.setName(nameInput.value));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !panelEl.hidden) close();
  });
  return panelEl;
}

function renderPanel() {
  if (!panelEl) return;
  const p = prefsApi.get();
  panelEl.querySelectorAll('[data-prefs-theme]').forEach(b => {
    b.classList.toggle('active', b.dataset.prefsTheme === p.theme);
  });
  panelEl.querySelectorAll('[data-prefs-size]').forEach(b => {
    b.classList.toggle('active', Number(b.dataset.prefsSize) === p.fontSize);
  });
  panelEl.querySelectorAll('[data-prefs-lh]').forEach(b => {
    b.classList.toggle('active', b.dataset.prefsLh === p.lineHeight);
  });
  panelEl.querySelectorAll('[data-prefs-goaltype]').forEach(b => {
    b.classList.toggle('active', b.dataset.prefsGoaltype === p.goal.type);
  });
  const values = p.goal.type === 'minutes' ? [10, 20, 30] : [5, 10, 20];
  const holder = panelEl.querySelector('[data-prefs-goalvalues]');
  holder.innerHTML = values.map(v => {
    const active = Number(p.goal.value) === v;
    return `<button type="button" data-prefs-goalvalue="${v}" class="${active ? 'active' : ''}">${v}${p.goal.type === 'minutes' ? ' 分钟' : ' 题'}</button>`;
  }).join('');
  holder.querySelectorAll('[data-prefs-goalvalue]').forEach(btn => {
    btn.addEventListener('click', () => {
      prefsApi.setGoal(p.goal.type, btn.dataset.prefsGoalvalue);
      renderPanel();
    });
  });
  const nameInput = panelEl.querySelector('#prefs-name');
  if (nameInput && document.activeElement !== nameInput) nameInput.value = p.name;
}

function open() {
  ensurePanel();
  renderPanel();
  panelEl.hidden = false;
  panelEl.classList.add('is-open');
  document.body.classList.add('prefs-open');
}

function close() {
  if (!panelEl) return;
  panelEl.hidden = true;
  panelEl.classList.remove('is-open');
  document.body.classList.remove('prefs-open');
  const btn = document.getElementById('prefs-trigger');
  if (btn) btn.focus();
}

export function initPrefs() {
  applyPrefs();
  bindSystemTheme();
  const btn = document.getElementById('prefs-trigger');
  if (btn) {
    btn.hidden = false;
    btn.addEventListener('click', open);
  }
}

export function openPrefs() { open(); }
export function closePrefs() { if (panelEl && !panelEl.hidden) close(); }