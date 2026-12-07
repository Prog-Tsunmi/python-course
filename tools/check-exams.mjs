// 代码匹配测试：考试卷只允许引用真实存在的题目，卷面结构、板块归属、分值线必须自洽。
import { chapters, boards, stats } from '../content/curriculum.js';
import { exams } from '../content/exams.js';

const taskMap = new Map();
for (const ch of chapters) for (const t of ch.tasks || []) if (!taskMap.has(t.id)) taskMap.set(t.id, { task: t, chapter: ch });

let failed = 0;
const ok = (cond, msg) => { if (!cond) { failed++; console.log('FAIL', msg); } };

ok(chapters.length === 54, `chapters expected 54, got ${chapters.length}`);
ok(stats.totalTasks === 117, `tasks expected 117, got ${stats.totalTasks}`);

const ids = new Set();
for (const e of exams) {
  ok(!ids.has(e.id), `duplicate exam id: ${e.id}`);
  ids.add(e.id);
  ok(e.taskIds.length > 0, `${e.id}: no tasks`);
  ok(new Set(e.taskIds).size === e.taskIds.length, `${e.id}: duplicate taskIds`);
  ok(e.minutes >= 10 && e.minutes <= 120, `${e.id}: minutes ${e.minutes}`);
  ok(e.pass >= 1 && e.pass <= 100, `${e.id}: pass ${e.pass}`);
  for (const taskId of e.taskIds) {
    const entry = taskMap.get(taskId);
    ok(!!entry, `${e.id}: missing task ${taskId}`);
    if (entry && e.type === 'unit') ok(entry.chapter.board === e.board, `${e.id}: ${taskId} belongs to ${entry.chapter.board}, not ${e.board}`);
  }
  if (e.type === 'unit') {
    ok(boards.some(b => b.id === e.board), `${e.id}: unknown board ${e.board}`);
  } else {
    ok(e.type === 'final', `${e.id}: unknown type ${e.type}`);
    // 结业考应覆盖每个板块至少一题
    const covered = new Set(e.taskIds.map(id => taskMap.get(id)?.chapter.board).filter(Boolean));
    for (const b of boards) ok(covered.has(b.id), `final: board ${b.id} not covered`);
  }
  console.log(`${e.id}: ${e.taskIds.length} 题 · ${e.minutes} 分钟 · ${e.pass}% 通过线 · 全部题目存在`);
}
ok(exams.length === 6, `exams expected 6, got ${exams.length}`);
if (failed) { console.log(`\n${failed} 个问题`); process.exit(1); }
console.log('\n代码匹配测试通过：6 张考试卷、全部 taskIds 可解析、板块归属与结业覆盖正确');
