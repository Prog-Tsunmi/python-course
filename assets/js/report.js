// 学习报告（Markdown）与通关证书（Canvas PNG）。
// 全部本地生成，不依赖网络、不引入第三方绘图库。
import { chapters, boards } from '../../content/curriculum.js';
import { exams } from '../../content/exams.js';
import { progress } from './progress.js';
import { prefsApi } from './prefs.js';

function chapterTasks(ch) { return ch.tasks || []; }
function isDone(ch) {
  const tasks = chapterTasks(ch);
  if (tasks.length) return tasks.every(t => progress.taskDone(t.id));
  return progress.chapterDone(ch.id);
}

function fmtDate(ts) {
  const d = new Date(ts);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function buildReportMarkdown() {
  const totalTasks = chapters.reduce((n, c) => n + chapterTasks(c).length, 0);
  const doneTasks = chapters.reduce((n, c) => n + chapterTasks(c).filter(t => progress.taskDone(t.id)).length, 0);
  const doneChapters = chapters.filter(isDone).length;
  const series = progress.activitySeries(30);
  const passes = series.reduce((n, d) => n + d.passes, 0);
  const fails = series.reduce((n, d) => n + d.fails, 0);
  const accuracy = passes + fails ? Math.round((passes / (passes + fails)) * 100) : 0;
  const wrong = progress.wrongList(true);
  const due = progress.dueList();
  const today = progress.todayStats();
  const lines = [];

  lines.push('# 小白学 Python · 学习报告');
  lines.push('');
  lines.push(`- 生成日期：${fmtDate(Date.now())}`);
  lines.push(`- 昵称：${prefsApi.name() || 'Python 学习者'}`);
  lines.push(`- 站点版本：1.9.0`);
  lines.push('');
  lines.push('## 总体进度');
  lines.push('');
  lines.push(`- 已通关章节：${doneChapters} / ${chapters.length}（${Math.round((doneChapters / chapters.length) * 100)}%）`);
  lines.push(`- 已通过练习：${doneTasks} / ${totalTasks}`);
  lines.push(`- 连续学习：${progress.streak()} 天（历史最长 ${progress.streakBest()} 天）`);
  lines.push(`- 今日：通过 ${today.passes} 题 · 学习 ${today.minutes} 分钟`);
  lines.push(`- 近 30 天判题正确率：${accuracy}%（${passes} 通过 / ${fails} 失败）`);
  lines.push('');
  lines.push('## 板块进度');
  lines.push('');
  lines.push('| 板块 | 已通关 | 总章节 | 完成度 |');
  lines.push('| --- | --- | --- | --- |');
  boards.forEach(b => {
    const d = b.chapters.filter(isDone).length;
    lines.push(`| ${b.name} | ${d} | ${b.chapters.length} | ${Math.round((d / b.chapters.length) * 100)}% |`);
  });
  lines.push('');
  lines.push('## 错题与复习');
  lines.push('');
  lines.push(`- 错题总数：${wrong.length}`);
  lines.push(`- 今日待复习：${due.length}`);
  lines.push(`- 已毕业（连续答对多轮）：${progress.graduatedList().length}`);
  const unresolved = wrong.filter(w => !w.resolved).slice(0, 12);
  if (unresolved.length) {
    lines.push('');
    lines.push('待解决错题（最多 12 条）：');
    unresolved.forEach(w => {
      lines.push(`- ${w.id}：错 ${w.count} 次，档位 ${w.box || 1}`);
    });
  }
  lines.push('');
  lines.push('## 考试记录');
  lines.push('');
  if (!exams.length) lines.push('- 暂无试卷');
  exams.forEach(def => {
    const rec = progress.exam(def.id);
    if (rec) lines.push(`- ${def.title}：最好 ${rec.best}/${def.taskIds.length}，${rec.passed ? '已通过' : '未通过'}，共 ${rec.attempts} 次`);
    else lines.push(`- ${def.title}：未参加`);
  });
  lines.push('');
  lines.push('## 近 7 天活动');
  lines.push('');
  lines.push('| 日期 | 运行 | 通过 | 失败 | 学习分钟 |');
  lines.push('| --- | --- | --- | --- | --- |');
  progress.activitySeries(7).forEach(d => {
    lines.push(`| ${d.key} | ${d.runs} | ${d.passes} | ${d.fails} | ${d.minutes || 0} |`);
  });
  lines.push('');
  lines.push('---');
  lines.push('');
  lines.push('本报告由浏览器本地数据生成，不含任何上传记录。');
  return lines.join('\n');
}

export function downloadReport() {
  const text = buildReportMarkdown();
  const blob = new Blob([text], { type: 'text/markdown;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  const stamp = fmtDate(Date.now());
  a.href = url;
  a.download = `python-course-report-${stamp}.md`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
  return text;
}

/* ============================== 通关证书 ============================== */

const PASS_COUNT = 6;

export function certificateStatus() {
  const doneChapters = chapters.filter(isDone).length;
  const passedExams = exams.filter(def => {
    const rec = progress.exam(def.id);
    return !!rec && rec.passed;
  }).length;
  return {
    doneChapters,
    totalChapters: chapters.length,
    passedExams,
    totalExams: exams.length,
    needChapters: doneChapters === chapters.length,
    needExams: passedExams >= PASS_COUNT,
    unlocked: doneChapters === chapters.length && passedExams >= PASS_COUNT
  };
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

// 用设备像素比放大画布，保证 2x 屏下载下来仍清晰
export function renderCertificate(canvas, { dpr = 2 } = {}) {
  const W = 1000;
  const H = 640;
  canvas.width = W * dpr;
  canvas.height = H * dpr;
  canvas.style.width = '100%';
  canvas.style.maxWidth = W + 'px';
  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  const st = certificateStatus();
  const totalTasks = chapters.reduce((n, c) => n + chapterTasks(c).length, 0);

  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, '#04121b');
  bg.addColorStop(0.55, '#08202b');
  bg.addColorStop(1, '#04161f');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // 装饰：右上角光晕 + 细网格
  const glow = ctx.createRadialGradient(W - 120, 40, 10, W - 120, 40, 460);
  glow.addColorStop(0, 'rgba(0,210,148,0.30)');
  glow.addColorStop(1, 'rgba(0,210,148,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = 'rgba(255,255,255,0.045)';
  ctx.lineWidth = 1;
  for (let x = 0; x < W; x += 40) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke();
  }
  for (let y = 0; y < H; y += 40) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
  }

  // 边框
  ctx.strokeStyle = 'rgba(0,210,148,0.55)';
  ctx.lineWidth = 2;
  roundRect(ctx, 26, 26, W - 52, H - 52, 18);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.10)';
  ctx.lineWidth = 1;
  roundRect(ctx, 36, 36, W - 72, H - 72, 14);
  ctx.stroke();

  const fontSans = '"PingFang SC","Microsoft YaHei",system-ui,sans-serif';

  ctx.textAlign = 'center';
  ctx.fillStyle = '#5ee9b5';
  ctx.font = `600 16px ${fontSans}`;
  ctx.fillText('小白学 Python · 通关证书', W / 2, 92);

  ctx.fillStyle = '#ffffff';
  ctx.font = `700 40px ${fontSans}`;
  ctx.fillText(prefsApi.name() || 'Python 学习者', W / 2, 158);

  ctx.fillStyle = '#a9b6c6';
  ctx.font = `400 15px ${fontSans}`;
  ctx.fillText('已完成全部课程并由自动判题验证', W / 2, 196);

  // 数据块
  const stats = [
    { label: '课程章节', value: `${st.doneChapters} / ${st.totalChapters}` },
    { label: '练习题', value: `${totalTasks} 道` },
    { label: '通过试卷', value: `${st.passedExams} 套` },
    { label: '连续学习', value: `${progress.streakBest()} 天` }
  ];
  const boxW = 190;
  const gap = 22;
  const startX = (W - (boxW * stats.length + gap * (stats.length - 1))) / 2;
  stats.forEach((s, i) => {
    const x = startX + i * (boxW + gap);
    const y = 240;
    ctx.fillStyle = 'rgba(255,255,255,0.045)';
    roundRect(ctx, x, y, boxW, 92, 12);
    ctx.fill();
    ctx.strokeStyle = 'rgba(0,210,148,0.24)';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.fillStyle = '#e8eef6';
    ctx.font = `600 24px ${fontSans}`;
    ctx.fillText(s.value, x + boxW / 2, y + 44);
    ctx.fillStyle = '#8af0cf';
    ctx.font = `400 12px ${fontSans}`;
    ctx.fillText(s.label, x + boxW / 2, y + 70);
  });

  // 印章
  ctx.save();
  ctx.translate(W - 172, H - 152);
  ctx.rotate(-0.18);
  ctx.strokeStyle = 'rgba(0,210,148,0.75)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(0, 0, 62, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(0,210,148,0.45)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(0, 0, 54, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = 'rgba(0,210,148,0.9)';
  ctx.font = `700 22px ${fontSans}`;
  ctx.textAlign = 'center';
  ctx.fillText('PASS', 0, 2);
  ctx.font = `400 11px ${fontSans}`;
  ctx.fillText('2026', 0, 22);
  ctx.restore();

  ctx.textAlign = 'left';
  ctx.fillStyle = '#c8d4e2';
  ctx.font = `400 14px ${fontSans}`;
  ctx.fillText('签发日期', 84, H - 128);
  ctx.fillStyle = '#ffffff';
  ctx.font = `600 20px ${fontSans}`;
  ctx.fillText(fmtDate(Date.now()), 84, H - 100);
  ctx.fillStyle = '#7f8ea1';
  ctx.font = `400 12px ${fontSans}`;
  ctx.fillText('prog-tsunmi.github.io/python-course', 84, H - 74);

  return canvas;
}

export function downloadCertificate() {
  const canvas = document.createElement('canvas');
  renderCertificate(canvas);
  const url = canvas.toDataURL('image/png');
  const a = document.createElement('a');
  a.href = url;
  a.download = `python-course-certificate-${fmtDate(Date.now())}.png`;
  document.body.appendChild(a);
  a.click();
  a.remove();
}