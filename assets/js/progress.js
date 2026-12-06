// 学习进度存取：只依赖 localStorage，键名固定，刷新/重开浏览器都不丢
const KEY = 'pycourse.progress.v1';

function blank() {
  return { v: 1, done: {}, task: {}, drafts: {}, last: null, free: false, updated: 0 };
}

function read() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return blank();
    const p = JSON.parse(raw);
    if (!p || typeof p !== 'object') return blank();
    p.done = p.done || {};
    p.task = p.task || {};
    p.drafts = p.drafts || {};
    p.free = !!p.free;
    return p;
  } catch (e) {
    console.warn('读取学习进度失败，已重置：', e);
    return blank();
  }
}

let state = read();

function persist() {
  state.updated = Date.now();
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch (e) {
    console.warn('保存学习进度失败（可能是浏览器禁用了本地存储）：', e);
  }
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
    persist();
  },

  reset() {
    state = blank();
    persist();
    try { localStorage.removeItem(KEY); } catch (e) {}
  },

  exportText() {
    return JSON.stringify(state, null, 2);
  }
};
