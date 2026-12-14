// 练习中心：按板块 / 难度 / 题量抽题，以及「只练错题」「只练没做过的题」两种快速入口。
// 抽题结果只存在内存里（刷新即重置），不写进学习进度，避免污染统计。
import { chapters } from '../../content/curriculum.js';
import { progress } from './progress.js';

const LEVELS = { easy: '入门', mid: '进阶', hard: '挑战' };

function tasksOf(ch) { return ch.tasks || []; }

export function levelOfChapter(ch) {
  const tasks = tasksOf(ch);
  if (!tasks.length) return 'easy';
  if (tasks.length >= 3 || (ch.minutes || 0) >= 45) return 'hard';
  return 'mid';
}

export function levelLabel(level) {
  return LEVELS[level] || LEVELS.easy;
}

function shuffle(list, seed) {
  const out = list.slice();
  let s = seed || 1;
  for (let i = out.length - 1; i > 0; i--) {
    s = (s * 1103515245 + 12345) % 2147483648;
    const j = s % (i + 1);
    const tmp = out[i];
    out[i] = out[j];
    out[j] = tmp;
  }
  return out;
}

// 可抽题池：有判题能力的题目（tests 或 solution 存在，output 模式由 expect 判分）
export function collectTasks({ board = 'all', level = 'all', filter = 'all' } = {}) {
  const out = [];
  chapters.forEach(ch => {
    if (board !== 'all' && ch.board !== board) return;
    if (level !== 'all' && levelOfChapter(ch) !== level) return;
    tasksOf(ch).forEach(task => {
      if (filter === 'wrong' && !progress.wrongEntry(task.id)) return;
      if (filter === 'undone' && progress.taskDone(task.id)) return;
      if (filter === 'todo' && progress.taskDone(task.id)) return;
      out.push({ task, chapter: ch });
    });
  });
  return out;
}

export function buildRound(opts = {}, seed) {
  const pool = collectTasks(opts);
  // size=0 表示「全部」；未传 size 时默认 10 题
  const raw = opts.size;
  const size = raw === 0 || raw === '0' ? pool.length : (Number(raw) || 10);
  const picked = shuffle(pool, seed || (Date.now() % 2147483647)).slice(0, size);
  return { pool, picked, opts: { ...opts, size } };
}