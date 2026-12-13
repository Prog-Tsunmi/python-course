// 考试定义：只引用已有题目，不新增题库，避免出现「考试题没法判」的情况。
// unit = 板块学完后的小测；final = 全部课程学完后的结业考。
export const exams = [
  {
    id: 'unit-basic', type: 'unit', board: 'basic',
    title: 'Python 基础 · 单元考试', desc: '变量、容器、循环、函数与面向对象，检查基础是否扎实。',
    minutes: 30, pass: 60,
    taskIds: ['basic01-t1', 'basic03-t2', 'basic06-t3', 'basic08-t2']
  },
  {
    id: 'unit-advanced', type: 'unit', board: 'advanced',
    title: 'Python 进阶 · 单元考试', desc: '魔法方法、正则、装饰器、异常与协程，检查进阶概念。',
    minutes: 30, pass: 60,
    taskIds: ['adv10-t2', 'adv14-t3', 'adv16-t2', 'adv22-t3']
  },
  {
    id: 'unit-engineering', type: 'unit', board: 'engineering',
    title: '工程化与发布 · 单元考试', desc: '日志、测试与工程习惯，检查能否把代码写成可交付的项目。',
    minutes: 20, pass: 60,
    taskIds: ['eng26-t1', 'eng26-t2']
  },
  {
    id: 'unit-crawler', type: 'unit', board: 'crawler',
    title: 'Python 爬虫 · 单元考试', desc: '请求、解析、翻页、接口与数据落地，检查完整抓取链路。',
    minutes: 30, pass: 60,
    taskIds: ['crawler2-t2', 'crawler5-t2', 'crawler8-t1', 'crawler11-t3']
  },
  {
    id: 'unit-data', type: 'unit', board: 'data',
    title: 'Python 数据分析 · 单元考试', desc: 'DataFrame、清洗、分组、合并与项目分析，检查数据分析流程。',
    minutes: 35, pass: 60,
    taskIds: ['data1-t1', 'data3-t2', 'data5-t3', 'data9-t2']
  },
  {
    id: 'unit-pygame', type: 'unit', board: 'pygame',
    title: 'Pygame 游戏开发 · 单元考试', desc: 'Surface、绘图、时间步、精灵碰撞与游戏状态机，检查游戏循环的关键环节。',
    minutes: 30, pass: 60,
    taskIds: ['pg02-t1', 'pg05-t1', 'pg09-t1', 'pg12-t1']
  },
  {
    id: 'unit-api', type: 'unit', board: 'api',
    title: 'API 接入实战 · 单元考试', desc: '响应解析、错误分层、条件缓存与同步报告，检查接口接入的完整链路。',
    minutes: 30, pass: 60,
    taskIds: ['api02-t2', 'api05-t1', 'api08-t2', 'api12-t2']
  },
  {
    id: 'final', type: 'final', board: null,
    title: '结业综合考试', desc: '从基础到工程、爬虫、数据分析、游戏开发与接口接入各抽一题，检查整门课的迁移能力。',
    minutes: 55, pass: 60,
    taskIds: ['basic02-t1', 'basic05-t2', 'basic08-t3', 'adv12-t2', 'adv19-t3',
      'eng26-t2', 'crawler6-t2', 'crawler10-t1', 'data4-t2', 'data10-t3', 'pg06-t1', 'api03-t2']
  }
];

export function examById(id) {
  return exams.find(e => e.id === id) || null;
}
