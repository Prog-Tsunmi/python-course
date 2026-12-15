// 构建期生成全站搜索索引：章节 / 小节 / 练习三类条目，运行时只做本地匹配。
// 输出 assets/search-index.json，随站点一起进 Service Worker 预缓存。
import { writeFileSync, statSync } from 'node:fs';
import { chapters, boards } from '../content/curriculum.js';

const MAX_TEXT = 120;
const boardName = new Map(boards.map(b => [b.id, b.name]));

// prompt 里可能混着 <code>、<ul> 等标签；去掉标签并压缩空白，避免索引里塞 HTML
const ENTITIES = new Map([
  ['nbsp', ' '], ['lt', '<'], ['gt', '>'], ['amp', '&'], ['quot', '"'], ['#39', "'"], ['#x27', "'"],
]);
// 单趟解码实体：先剥标签，再用一次 replace 处理所有实体。
// 逐条链式 replace 会把 `&amp;lt;` 解成 `<`（双重反转义），这里只解一层。
function plain(html) {
  if (!html) return '';
  return String(html)
    .replace(/<[^>]*>/g, ' ')
    .replace(/&(#?x?[0-9a-z]+);/gi, (whole, name) => {
      const hit = ENTITIES.get(String(name).toLowerCase());
      return hit === undefined ? whole : hit;
    })
    .replace(/\s+/g, ' ')
    .trim();
}

const items = [];
const dropped = [];

for (const ch of chapters) {
  items.push({
    t: 'c',
    id: ch.id,
    b: ch.board,
    bn: boardName.get(ch.board) || '',
    n: ch.num,
    title: ch.title,
    text: plain(ch.desc || '').slice(0, MAX_TEXT),
  });

  (ch.sections || []).forEach((sec, i) => {
    const title = plain(sec.h || '');
    if (!title) {
      dropped.push(`${ch.id}#s${i}`);
      return;
    }
    // 小节没有稳定 id 时按章节 id + 序号造一个，跳转用它定位
    const sid = sec._sid || `${ch.id}-s${i}`;
    const first = plain((sec.p || [])[0] || '').slice(0, MAX_TEXT);
    items.push({ t: 's', id: sid, b: ch.board, bn: boardName.get(ch.board) || '', ch: ch.id, title, text: first });
  });

  for (const task of ch.tasks || []) {
    const title = plain(task.title || '');
    if (!title) {
      dropped.push(task.id);
      continue;
    }
    items.push({
      t: 'q',
      id: task.id,
      b: ch.board,
      bn: boardName.get(ch.board) || '',
      ch: ch.id,
      title,
      text: plain(task.prompt || '').slice(0, MAX_TEXT),
    });
  }
}

// 不写构建时间：同样输入应得到同样的索引文件，避免每次构建都产生无意义 diff
const payload = {
  version: 1,
  counts: {
    chapters: items.filter(i => i.t === 'c').length,
    sections: items.filter(i => i.t === 's').length,
    tasks: items.filter(i => i.t === 'q').length,
  },
  items,
};

const out = new URL('../assets/search-index.json', import.meta.url);
writeFileSync(out, JSON.stringify(payload));
const size = statSync(out).size;

console.log('search-index:', payload.counts, 'entries:', items.length, 'bytes:', size);
if (dropped.length) console.warn('跳过无标题条目:', dropped.length, dropped.slice(0, 5));