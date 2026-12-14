// 学习进度存取：只依赖 localStorage，键名固定，刷新/重开浏览器都不丢。
// v3 在 v2 的笔记/错题/考试/活动之上，给错题增加 SRS 档位（box / due / reviews），
// 并记录每日学习分钟数与最长连续学习天数。
const KEY = 'pycourse.progress.v1';
const VERSION = 3;

// 间隔重复档位：box 1..5 对应 1/3/7/21/45 天，box 6 视为毕业
export const SRS_INTERVALS = [1, 3, 7, 21, 45];
export const SRS_MAX_BOX = 6;
const DAY_MS = 24 * 60 * 60 * 1000;

function normBox(v) {
  const n = Math.round(Number(v));
  if (!Number.isFinite(n)) return 0;
  return Math.min(SRS_MAX_BOX, Math.max(0, n));
}

function dueFor(box, from = Date.now()) {
  if (box >= SRS_MAX_BOX) return Number.MAX_SAFE_INTEGER;
  const days = SRS_INTERVALS[Math.max(0, box - 1)] || 1;
  return from + days * DAY_MS;
}

function blank() {
  return {
    v: VERSION,
    done: {},
    task: {},
    drafts: {},
    last: null,
    free: false,
    mode: 'guided',
    notes: {},
    wrong: {},
    exams: {},
    activity: {},
    streakBest: 0,
    updated: 0
  };
}

function isPlainObject(v) { return !!v && typeof v === 'object' && !Array.isArray(v); }

function dateKey(d = new Date()) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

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
    // 笔记和错题条目也可能是手改坏的数据，逐条保留合法项，避免页面渲染时崩掉
    const notes = {};
    Object.keys(isPlainObject(p.notes) ? p.notes : {}).forEach(id => {
      if (typeof p.notes[id] === 'string') notes[id] = p.notes[id];
    });
    p.notes = notes;
    const wrong = {};
    Object.keys(isPlainObject(p.wrong) ? p.wrong : {}).forEach(id => {
      const w = p.wrong[id];
      if (!isPlainObject(w)) return;
      const lastAt = Number(w.lastAt) || 0;
      const resolved = !!w.resolved;
      const resolvedAt = Number(w.resolvedAt) || undefined;
      // v2 → v3 迁移：没有档位的旧错题补一个合理起点；已解决的从「已解决时间 + 1 档」开始算，
      // 未解决的立即可复习。迁移是幂等的：已有 box/due 的条目原样保留。
      let box = normBox(w.box);
      let due = Number(w.due);
      if (!box) {
        box = resolved ? 2 : 1;
        if (!Number.isFinite(due) || due <= 0) {
          due = resolved ? (resolvedAt || lastAt || Date.now()) : (lastAt || Date.now());
        }
      }
      if (!Number.isFinite(due) || due <= 0) due = dueFor(box);
      wrong[id] = {
        count: Math.max(1, Number(w.count) || 1),
        lastAt,
        message: String(w.message || '').slice(0, 500),
        resolved,
        resolvedAt,
        box,
        due,
        reviews: Math.max(0, Number(w.reviews) || 0)
      };
    });
    p.wrong = wrong;
    p.exams = isPlainObject(p.exams) ? p.exams : {};
    p.activity = isPlainObject(p.activity) ? p.activity : {};
    Object.keys(p.activity).forEach(key => {
      const d = p.activity[key];
      if (!isPlainObject(d)) { delete p.activity[key]; return; }
      p.activity[key] = {
        runs: Math.max(0, Number(d.runs) || 0),
        passes: Math.max(0, Number(d.passes) || 0),
        fails: Math.max(0, Number(d.fails) || 0),
        minutes: Math.max(0, Number(d.minutes) || 0)
      };
    });
    p.streakBest = Math.max(0, Number(p.streakBest) || 0);
    p.free = !!p.free;
    if (typeof p.last !== 'string') p.last = null;
    if (p.mode !== 'free' && p.mode !== 'review' && p.mode !== 'guided') {
      p.mode = p.free ? 'free' : 'guided';
    }
    p.free = p.mode !== 'guided';
    p.v = VERSION;
    return p;
  } catch (e) {
    console.warn('读取学习进度失败，已重置：', e);
    return blank();
  }
}

let state = read();
let saveTimer = null;

// 迁移写回：v2 及更早的数据在 read() 里补上了 SRS 档位，只在版本不一致时落盘一次，
// 避免每次启动都写 localStorage。
try {
  const raw = localStorage.getItem(KEY);
  if (raw) {
    const parsed = JSON.parse(raw);
    if (!isPlainObject(parsed) || parsed.v !== VERSION) {
      state.updated = Date.now();
      localStorage.setItem(KEY, JSON.stringify(state));
    }
  }
} catch (e) { /* 存储不可用时保持内存态 */ }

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

// 输入代码/笔记时逐字写 localStorage 会卡；内存里立刻更新，落盘合并成一次，并在关页/切后台时强制写完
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

function clone(v) { return JSON.parse(JSON.stringify(v)); }

function normalizeMode(mode) {
  return mode === 'free' || mode === 'review' ? mode : 'guided';
}

export const progress = {
  all() { return state; },
  last() { return state.last; },
  setLast(id) { state.last = id; persist(); },

  mode() { return normalizeMode(state.mode); },
  setMode(mode) {
    state.mode = normalizeMode(mode);
    state.free = state.mode !== 'guided';
    persist();
  },
  isFree() { return this.mode() !== 'guided'; },
  setFree(v) { this.setMode(v ? 'free' : 'guided'); },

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

  /* ---------- 笔记 ---------- */
  getNote(id) { return state.notes[id] || ''; },
  setNote(id, text) {
    if (typeof text === 'string' && text.trim()) state.notes[id] = text;
    else delete state.notes[id];
    schedulePersist();
  },
  notesCount() { return Object.values(state.notes).filter(t => typeof t === 'string' && t.trim()).length; },
  noteList() {
    return Object.keys(state.notes)
      .filter(id => typeof state.notes[id] === 'string' && state.notes[id].trim())
      .map(id => ({ id, text: state.notes[id] }));
  },

  /* ---------- 错题本 ---------- */
  markWrong(taskId, message = '') {
    const old = isPlainObject(state.wrong[taskId]) ? state.wrong[taskId] : {};
    const now = Date.now();
    state.wrong[taskId] = {
      count: (Number(old.count) || 0) + 1,
      lastAt: now,
      message: String(message || '').slice(0, 500),
      resolved: false,
      box: 1,
      due: now,
      reviews: Number(old.reviews) || 0
    };
    persist();
  },
  // 答对（或手动标记已解决）：推进一个档位并安排下次复习；box 到 6 视为毕业
  clearWrong(taskId) {
    const old = state.wrong[taskId];
    if (!old) return;
    const now = Date.now();
    const box = Math.min(SRS_MAX_BOX, (normBox(old.box) || 1) + (old.resolved ? 0 : 1));
    state.wrong[taskId] = {
      ...old,
      resolved: true,
      resolvedAt: old.resolvedAt || now,
      box,
      due: dueFor(box, now),
      reviews: (Number(old.reviews) || 0) + 1
    };
    persist();
  },
  wrongEntry(taskId) { return isPlainObject(state.wrong[taskId]) ? state.wrong[taskId] : null; },
  wrongList(includeResolved = false) {
    return Object.keys(state.wrong)
      .filter(id => isPlainObject(state.wrong[id]) && (includeResolved || !state.wrong[id].resolved))
      .map(id => ({ id, ...state.wrong[id] }))
      .sort((a, b) => (b.lastAt || 0) - (a.lastAt || 0));
  },
  wrongCount() { return this.wrongList().length; },

  /* ---------- SRS 复习队列 ---------- */
  srsBox(taskId) {
    const w = state.wrong[taskId];
    return w ? normBox(w.box) : 0;
  },
  dueList(now = Date.now()) {
    return Object.keys(state.wrong)
      .map(id => ({ id, ...state.wrong[id] }))
      .filter(w => isPlainObject(w) && normBox(w.box) < SRS_MAX_BOX && Number(w.due) <= now)
      .sort((a, b) => (Number(a.due) || 0) - (Number(b.due) || 0) || (Number(b.count) || 0) - (Number(a.count) || 0));
  },
  dueCount(now = Date.now()) { return this.dueList(now).length; },
  upcomingList() {
    return Object.keys(state.wrong)
      .map(id => ({ id, ...state.wrong[id] }))
      .filter(w => isPlainObject(w) && normBox(w.box) < SRS_MAX_BOX && Number(w.due) > Date.now())
      .sort((a, b) => Number(a.due) - Number(b.due));
  },
  graduatedList() {
    return Object.keys(state.wrong)
      .map(id => ({ id, ...state.wrong[id] }))
      .filter(w => isPlainObject(w) && normBox(w.box) >= SRS_MAX_BOX);
  },

  /* ---------- 考试 ---------- */
  exam(id) { return isPlainObject(state.exams[id]) ? state.exams[id] : null; },
  recordExam(id, result) {
    const old = isPlainObject(state.exams[id]) ? state.exams[id] : null;
    const score = Number(result.score) || 0;
    const total = Number(result.total) || 0;
    const passed = !!result.passed;
    const best = old ? Math.max(Number(old.best) || 0, score) : score;
    state.exams[id] = {
      best,
      bestTotal: total,
      passed: passed || !!(old && old.passed),
      at: Date.now(),
      attempts: (Number(old && old.attempts) || 0) + 1,
      lastScore: score,
      lastTotal: total
    };
    persist();
    return state.exams[id];
  },

  /* ---------- 学习活动 ---------- */
  today() { return dateKey(); },
  recordActivity(kind = 'run') {
    const key = dateKey();
    const day = isPlainObject(state.activity[key]) ? state.activity[key] : { runs: 0, passes: 0, fails: 0 };
    if (kind === 'pass') day.passes = (Number(day.passes) || 0) + 1;
    else if (kind === 'fail') day.fails = (Number(day.fails) || 0) + 1;
    else day.runs = (Number(day.runs) || 0) + 1;
    if (!Number.isFinite(Number(day.minutes))) day.minutes = 0;
    state.activity[key] = day;
    this.touchStreak();
    schedulePersist();
  },
  // 学习时长按「前台活跃的整分钟」累计，避免一次打开页面就记满一天
  addStudyMinutes(n = 1) {
    const mins = Math.max(0, Math.round(Number(n) || 0));
    if (!mins) return 0;
    const key = dateKey();
    const day = isPlainObject(state.activity[key]) ? state.activity[key] : { runs: 0, passes: 0, fails: 0 };
    day.minutes = Math.max(0, Number(day.minutes) || 0) + mins;
    state.activity[key] = day;
    schedulePersist();
    return day.minutes;
  },
  todayStats() {
    const v = state.activity[dateKey()] || {};
    const passes = Number(v.passes) || 0;
    const fails = Number(v.fails) || 0;
    const runs = Number(v.runs) || 0;
    return {
      passes,
      fails,
      runs,
      minutes: Number(v.minutes) || 0,
      total: passes + fails + runs
    };
  },
  touchStreak() {
    const n = this.streak();
    if (n > (Number(state.streakBest) || 0)) state.streakBest = n;
    return state.streakBest;
  },
  streakBest() {
    // 取「存储里记下的最好成绩」与「按当前活动记录重算出的最长连续」中的较大者，
    // 这样导入 / 迁移过来的历史活动也能算出正确的最好成绩
    const days = Object.keys(state.activity)
      .filter(k => {
        const v = state.activity[k];
        return isPlainObject(v) && ((Number(v.runs) || 0) + (Number(v.passes) || 0) + (Number(v.fails) || 0)) > 0;
      })
      .sort();
    let best = 0, run = 0, prev = null;
    for (const k of days) {
      const t = new Date(`${k}T00:00:00`);
      if (prev && +t - +prev === 86400000) run += 1;
      else run = 1;
      if (run > best) best = run;
      prev = t;
    }
    return Math.max(Number(state.streakBest) || 0, best);
  },
  activityDay(key) {
    const v = state.activity[key];
    return isPlainObject(v)
      ? { runs: Number(v.runs) || 0, passes: Number(v.passes) || 0, fails: Number(v.fails) || 0, minutes: Number(v.minutes) || 0 }
      : { runs: 0, passes: 0, fails: 0, minutes: 0 };
  },
  activitySeries(days = 7) {
    const out = [];
    const now = new Date();
    for (let i = days - 1; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
      const key = dateKey(d);
      const v = state.activity[key] || {};
      out.push({
        key,
        label: `${d.getMonth() + 1}/${d.getDate()}`,
        runs: Number(v.runs) || 0,
        passes: Number(v.passes) || 0,
        fails: Number(v.fails) || 0,
        minutes: Number(v.minutes) || 0,
        total: (Number(v.runs) || 0) + (Number(v.passes) || 0) + (Number(v.fails) || 0)
      });
    }
    return out;
  },
  streak() {
    let n = 0;
    const now = new Date();
    for (let i = 0; i < 400; i++) {
      const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
      const v = state.activity[dateKey(d)];
      if (v && ((Number(v.runs) || 0) + (Number(v.passes) || 0) + (Number(v.fails) || 0)) > 0) n++;
      else if (i === 0) continue; // 今天还没学，不打断昨天的连续记录
      else break;
    }
    return n;
  },

  snapshot() { return clone(state); },

  // 把外部导入的数据写回本地；mode=merge 取并集，overwrite 整体替换
  applySnapshot(snap, { mode = 'merge', includeDrafts = true, includeNotes = true } = {}) {
    const prev = this.snapshot();
    const incoming = {
      v: VERSION,
      mode: normalizeMode(snap.mode || (snap.free ? 'free' : 'guided')),
      done: { ...(snap.done || {}) },
      task: { ...(snap.task || {}) },
      drafts: { ...(snap.drafts || {}) },
      notes: { ...(snap.notes || {}) },
      wrong: { ...(snap.wrong || {}) },
      exams: { ...(snap.exams || {}) },
      activity: { ...(snap.activity || {}) },
      streakBest: Math.max(0, Number(snap.streakBest) || 0),
      last: snap.last || null,
      updated: Date.now()
    };
    incoming.free = incoming.mode !== 'guided';

    if (mode === 'overwrite') {
      state = {
        ...incoming,
        drafts: includeDrafts ? incoming.drafts : prev.drafts,
        notes: includeNotes ? incoming.notes : prev.notes
      };
    } else {
      const mergedWrong = { ...state.wrong };
      Object.keys(incoming.wrong).forEach(id => {
        const a = isPlainObject(mergedWrong[id]) ? mergedWrong[id] : null;
        const b = isPlainObject(incoming.wrong[id]) ? incoming.wrong[id] : null;
        if (!b) return;
        if (!a) { mergedWrong[id] = b; return; }
        const aLast = Number(a.lastAt) || 0;
        const bLast = Number(b.lastAt) || 0;
        const aResolvedAt = a.resolved ? (Number(a.resolvedAt) || aLast || 0) : 0;
        const bResolvedAt = b.resolved ? (Number(b.resolvedAt) || bLast || 0) : 0;
        // 只有「最近一次事件是解决」时才算已解决：避免旧备份把本机已解决的题重新变成待解决
        const latestResolvedAt = Math.max(aResolvedAt, bResolvedAt);
        const latestFailureAt = Math.max(a.resolved ? 0 : aLast, b.resolved ? 0 : bLast);
        const resolved = latestResolvedAt > 0 && latestResolvedAt >= latestFailureAt;
        const box = Math.max(normBox(a.box), normBox(b.box));
        mergedWrong[id] = {
          count: Math.max(Number(a.count) || 0, Number(b.count) || 0),
          lastAt: Math.max(aLast, bLast),
          message: (bLast >= aLast ? b.message : a.message) || b.message || a.message || '',
          resolved,
          resolvedAt: resolved ? latestResolvedAt : undefined,
          box,
          due: Math.min(Number(a.due) || Infinity, Number(b.due) || Infinity) || dueFor(box),
          reviews: Math.max(Number(a.reviews) || 0, Number(b.reviews) || 0)
        };
      });
      const mergedExams = { ...state.exams };
      Object.keys(incoming.exams).forEach(id => {
        const a = isPlainObject(mergedExams[id]) ? mergedExams[id] : null;
        const b = isPlainObject(incoming.exams[id]) ? incoming.exams[id] : null;
        if (!b) return;
        if (!a) { mergedExams[id] = b; return; }
        mergedExams[id] = {
          best: Math.max(Number(a.best) || 0, Number(b.best) || 0),
          bestTotal: Number(b.bestTotal) || Number(a.bestTotal) || 0,
          passed: !!(a.passed || b.passed),
          at: Math.max(Number(a.at) || 0, Number(b.at) || 0),
          attempts: Math.max(Number(a.attempts) || 0, Number(b.attempts) || 0),
          lastScore: Number(b.lastScore) || Number(a.lastScore) || 0,
          lastTotal: Number(b.lastTotal) || Number(a.lastTotal) || 0
        };
      });
      const mergedActivity = { ...state.activity };
      Object.keys(incoming.activity).forEach(key => {
        const a = isPlainObject(mergedActivity[key]) ? mergedActivity[key] : { runs: 0, passes: 0, fails: 0 };
        const b = isPlainObject(incoming.activity[key]) ? incoming.activity[key] : {};
        mergedActivity[key] = {
          runs: Math.max(Number(a.runs) || 0, Number(b.runs) || 0),
          passes: Math.max(Number(a.passes) || 0, Number(b.passes) || 0),
          fails: Math.max(Number(a.fails) || 0, Number(b.fails) || 0),
          minutes: Math.max(Number(a.minutes) || 0, Number(b.minutes) || 0)
        };
      });
      state = {
        ...state,
        // 「合并」只合并学习记录，保留本机当前的学习模式；覆盖才恢复备份里的模式
        mode: state.mode,
        free: state.free,
        done: { ...state.done, ...incoming.done },
        task: { ...state.task, ...incoming.task },
        drafts: includeDrafts ? { ...state.drafts, ...incoming.drafts } : state.drafts,
        notes: includeNotes ? { ...state.notes, ...incoming.notes } : state.notes,
        wrong: mergedWrong,
        exams: mergedExams,
        activity: mergedActivity,
        streakBest: Math.max(Number(state.streakBest) || 0, Number(incoming.streakBest) || 0),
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
