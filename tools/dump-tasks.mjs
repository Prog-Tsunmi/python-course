import { writeFileSync } from 'node:fs';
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
writeFileSync('/tmp/tasks.json', JSON.stringify(tasks, null, 2));
console.log('chapters:', chapters.length, 'tasks:', tasks.length);
const modes = {};
for (const t of tasks) modes[t.mode] = (modes[t.mode] || 0) + 1;
console.log('modes:', modes);
