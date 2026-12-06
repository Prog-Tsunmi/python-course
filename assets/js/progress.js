// 学习进度存取：只依赖 localStorage，键名固定，刷新/重开浏览器都不丢
const KEY = 'pycourse.progress.v1';

function blank() {
  return { v: 1, done: {}, task: {}, drafts: {}, last: null, free: false, updated: 0 };
}

function isPlainObject(v) { return !!v && typeof v === 'object' && !Array.isArray(v); }

function read() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return blank();
    const p = JSON.parse(raw);
    if (!isPlainObject(p)) return blank();
    // 容错：旧数据 / 手改过的 localStorage 里字段类型可能不对，逐项归一化，不要因为一个字段坏掉清空全部进度
    p.done = isPlainObject(p.done) ? p.done : {};
    p.task = isPlainObject(p.task) ? p.task : {};
    p.drafts = isPlainObject(p.drafts) ? p.drafts : {};
    p.free = !!p.free;
    if (typeof p.last !== 'string') p.last = null;
    return p;
  } catch (e) {
    console.warn('读取学习进度失败，已重置：', e);
    return blank();
  }
}

let state = read();
let saveTimer = null;

function write() {
  state.updated = Date.now();
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch (e) {
    console.warn('保存学习进度失败（可能是浏览器禁用了本地存储）：', e);
  }
}

function persist() {
  clearTimeout(saveTimer);
  saveTimer = null;
  write();
}

// 输入代码时逐字写 localStorage 会卡；内存里立刻更新，落盘合并成一次，并在关页/切后台时强制写完
function schedulePersist() {
  state.updated = Date.now();
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => { saveTimer = null; write(); }, 250);
}

function flushPersist() {
  if (!saveTimer) return;
  clearTimeout(saveTimer);
  saveTimer = null;
  write();
}

if (typeof window !== 'undefined') {
  window.addEventListener('pagehide', flushPersist);
  window.addEventListener('beforeunload', flushPersist);
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') flushPersist();
  });
}

export const progress = {
  all() { return state; },
  last() { return state.last; },
  setLast(id) { state.last = id; persist(); },

  isFree() { return state.free; },
  setFree(v) { state.free = !!v; persist(); },

  taskDone(id) { return !!state.task[id]; },
  markTask(id, ok = true) {
    if (ok) state.task[id] = true;
    else delete state.task[id];
    persist();
  },

  chapterDone(id) { return !!state.done[id]; },
  markChapter(id, ok = true) {
    if (ok) state.done[id] = true;
    else delete state.done[id];
    persist();
  },

  getDraft(id) { return state.drafts[id] || ''; },
  setDraft(id, code) {
    if (code) state.drafts[id] = code;
    else delete state.drafts[id];
    schedulePersist();
  },

  snapshot() {
    return JSON.parse(JSON.stringify(state));
  },

  // 把外部导入的数据写回本地；mode=merge 取并集，overwrite 整体替换
  applySnapshot(snap, { mode = 'merge', includeDrafts = true } = {}) {
    const prev = this.snapshot();
    const incoming = {
      v: 1,
      done: { ...(snap.done || {}) },
      task: { ...(snap.task || {}) },
      drafts: { ...(snap.drafts || {}) },
      last: snap.last || null,
      free: !!snap.free,
      updated: Date.now()
    };
    if (mode === 'overwrite') {
      state = {
        ...incoming,
        drafts: includeDrafts ? incoming.drafts : prev.drafts
      };
    } else {
      state = {
        ...state,
        done: { ...state.done, ...incoming.done },
        task: { ...state.task, ...incoming.task },
        drafts: includeDrafts ? { ...state.drafts, ...incoming.drafts } : state.drafts,
        last: incoming.last || state.last,
        updated: Date.now()
      };
    }
    persist();
    return prev;
  },

  reset() {
    state = blank();
    clearTimeout(saveTimer);
    saveTimer = null;
    try { localStorage.removeItem(KEY); } catch (e) { persist(); }
  },

  exportText() {
    return JSON.stringify(state, null, 2);
  }
};
