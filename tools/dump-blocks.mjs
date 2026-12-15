import { writeFileSync, mkdirSync } from 'node:fs';
import { chapters } from '../content/curriculum.js';

// 导出所有「可以在浏览器里运行」的示例代码块，供 tools/run-blocks.py 批量执行
const blocks = [];
for (const ch of chapters) {
  for (const sec of ch.sections || []) {
    for (const item of sec.code || []) {
      if (item.run === false) continue;
      if (typeof item.code !== 'string' || !item.code.trim()) continue;
      blocks.push({
        ch: ch.id,
        cap: item.cap || '',
        code: item.code,
        out: item.out || '',
        pkgs: [...new Set([...(ch.packages || []), ...(item.packages || [])])],
      });
    }
  }
}
mkdirSync('.tmp', { recursive: true });
writeFileSync('.tmp/blocks.json', JSON.stringify(blocks, null, 2));
console.log('blocks:', blocks.length);
