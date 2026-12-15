import { writeFileSync, mkdirSync } from 'node:fs';
import { chapters } from '../content/curriculum.js';

const tasks = [];
for (const ch of chapters) {
  for (const t of ch.tasks || []) {
    tasks.push({
      chapter: ch.id,
      id: t.id,
      mode: t.mode,
      starter: t.starter || '',
      solution: t.solution || '',
      tests: t.tests || '',
      expect: t.expect || '',
      packages: t.packages || ch.packages || [],
    });
  }
}
// 落在仓库内的 .tmp/ 而不是权限宽松的 /tmp，避免固定路径被他人预先放符号链接覆盖文件
mkdirSync('.tmp', { recursive: true });
writeFileSync('.tmp/tasks.json', JSON.stringify(tasks, null, 2));
console.log('chapters:', chapters.length, 'tasks:', tasks.length);
const modes = {};
for (const t of tasks) modes[t.mode] = (modes[t.mode] || 0) + 1;
console.log('modes:', modes);
