// 课程总装：把七个板块合并成一条有序的章节链
import basic from './basic.js';
import advanced from './advanced.js';
import engineering from './engineering.js';
import crawler from './crawler.js';
import data from './data.js';
import pygameCourse from './pygame.js';
import apiCourse from './api.js';

const meta = [
  { id: 'basic', name: 'Python 基础', tag: 'basics', desc: '从第一个 print 到面向对象与文件读写，零基础也能扎实走完。' },
  { id: 'advanced', name: 'Python 进阶', tag: 'advanced', desc: '魔法方法、装饰器、异步协程——把「会用」升级成「懂原理」。' },
  { id: 'engineering', name: '工程化与发布', tag: 'engineering', desc: '依赖管理、代码检查、测试、日志、打包发布——让项目能被别人用。' },
  { id: 'crawler', name: 'Python 爬虫', tag: 'crawler', desc: '从合规边界到 BeautifulSoup、翻页、接口、存储，最后完成一个书店项目。' },
  { id: 'data', name: 'Python 数据分析', tag: 'data', desc: 'pandas 清洗、筛选、分组、合并、可视化，用两个真实项目收尾。' },
  { id: 'pygame', name: 'Pygame 游戏开发', tag: 'pygame', desc: '从 Surface、绘图、文字到精灵、碰撞、动画与完整小游戏，用浏览器里的 pygame-ce 学会游戏循环。' },
  { id: 'api', name: 'API 接入实战', tag: 'api', desc: 'HTTP 与 REST、JSON、鉴权、重试、分页、缓存、幂等与 Webhook 签名，最后拼成一个可测的数据同步器。' },
];

// 参考答案要能独立运行：把 starter 里「数据准备部分」（第一个占位符之前）带到答案前面
function withFixture(starter, solution) {
  if (!starter || !solution) return solution;
  const lines = starter.split('\n');
  const idx = lines.findIndex(l => /\?\s*$/.test(l));
  if (idx <= 0) return solution;
  const fixture = lines.slice(0, idx).join('\n').replace(/\n+$/, '');
  if (!fixture.trim()) return solution;
  const firstAssign = fixture.match(/^([A-Za-z_]\w*)\s*=/m);
  if (firstAssign && new RegExp('^' + firstAssign[1] + '\\s*=', 'm').test(solution)) return solution;
  return fixture + '\n\n' + solution;
}

const raw = { basic, advanced, engineering, crawler, data, pygame: pygameCourse, api: apiCourse };

export const boards = meta.map(m => ({ ...m, chapters: [] }));

const flat = [];

for (const board of boards) {
  const list = raw[board.id] || [];
  for (const ch of list) {
    ch.board = board.id;
    // 给每个小节分配一个稳定的锚点 id，供右侧目录跳转
    ch.sections = (ch.sections || []).map((s, i) => {
      s._sid = `${ch.id}-s${i}`;
      return s;
    });
    for (const t of ch.tasks || []) {
      t.solution = withFixture(t.starter, t.solution);
    }
    board.chapters.push(ch);
    flat.push(ch);
  }
}

export const chapters = flat;

const byId = new Map(flat.map(c => [c.id, c]));
export function chapterById(id) { return byId.get(id) || null; }
export function chapterIndex(id) { return flat.findIndex(c => c.id === id); }
export function boardById(id) { return boards.find(b => b.id === id) || boards[0]; }

export const stats = {
  totalChapters: flat.length,
  totalTasks: flat.reduce((s, c) => s + (c.tasks || []).length, 0),
  totalMinutes: flat.reduce((s, c) => s + (c.minutes || 0), 0),
};
