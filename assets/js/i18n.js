/* 静态多语言层：语言包在构建时固化，运行时不访问翻译接口。 */
export const LANGS = {
  zh: { label: '中文', html: 'zh-CN', locale: 'zh_CN' },
  en: { label: 'English', html: 'en', locale: 'en_US' },
  fr: { label: 'Français', html: 'fr', locale: 'fr_FR' },
  es: { label: 'Español', html: 'es', locale: 'es_ES' },
  yue: { label: '粵語', html: 'yue-HK', locale: 'zh_HK' },
};

const CJK = /[\u3400-\u9fff]/;
const SKIP_TAGS = new Set(['PRE', 'CODE', 'SCRIPT', 'STYLE', 'TEXTAREA', 'INPUT', 'KBD', 'SAMP']);
const SKIP_CLASSES = new Set(['cb-out', 'ed-out', 'ed-area', 'calendar-weekdays']);
const ATTRS = ['title', 'aria-label', 'placeholder', 'alt'];

let current = 'zh';
let dict = null;
let observer = null;

function pickLang() {
  const q = new URLSearchParams(location.search).get('lang');
  if (q && LANGS[q]) return q;
  try {
    const saved = localStorage.getItem('pycourse.lang');
    if (saved && LANGS[saved]) return saved;
  } catch (_) {}
  return 'zh';
}


const DYNAMIC = {
  en: {
    brand: 'Python from Zero',
    locked: (t) => `「${t}」 is locked`,
    tasks: (t, n) => `Complete the ${n} exercises in 《${t}》 to unlock this lesson automatically.`,
    read: (t) => `Read 《${t}》 and mark it completed to unlock this lesson.`,
    first: () => 'Complete the previous lesson to unlock this one.',
    exam: (t, n) => `Pass all ${n} lessons in 《${t}》 to unlock this exam automatically. You can also switch to Free or Review mode to try it early.`,
    examAll: (n) => `Pass all ${n} lessons to unlock this exam automatically. You can also switch to Free or Review mode to try it early.`,
    examBadge: (t, n) => `🔒 ${t}: pass all ${n} lessons`,
    examBadgeAll: (n) => `🔒 Pass all ${n} lessons`,
    offlineReady: (n) => `Offline package ready: ${n} files cached. Courses and Python still work without a network.`,
    offlineShell: (n) => `Site shell cached (${n} files). Tap “Download offline package” to add the Python runtime.`,
    offlinePreparing: (n) => `Preparing offline package: ${n} files`,
    offlineProgress: (a, b) => `Downloading offline package ${a}/${b}`,
    offlineIncomplete: (n) => `Offline package incomplete: ${n} files failed to download.`,
    calendarHint: () => 'Last 4 weeks · runs / passes / failures all count',
    dayStats: (d, f, r, p, x) => `${d}${f ? ' (future)' : ''}: ${r} runs / ${p} passes / ${x} failures`,
    errorLine: (n) => `Location: line ${n}`,
    questionNo: (n) => `Question ${n}`,
    questionMeta: (n, m) => `${n} questions · ${m} min`,
    passLine: (n) => `✓ ${n}% to pass`,
    chapterNum: (name, n) => `${t(name)} ${n}`,
    examConfirm: (n) => `You still have ${n} unanswered question(s). Unanswered questions score 0. Submit anyway?`,
    exportDone: (c, t) => `Progress exported: ${c} chapters / ${t} tasks.`,
    sectionCount: n => `${n} section${n === '1' ? '' : 's'}`,
    questionCount: n => `${n} question${n === '1' ? '' : 's'}`,
    allPractice: n => `All exercises · ${n}`,
    taskDraw: n => `${n} questions available`,
    unitExam: 'unit exam',
    boardAbout: (n, d) => ` (${n} lessons) — ${t(d)}`,
    clockMinutes: n => `⏱ ${n} min`,
    crumb: (name, rest) => `${t(name)} / ${rest}`,
    minuteCount: n => `${n} min`,
    dayCount: n => `${n} day${n === '1' ? '' : 's'}`,
    timeCount: n => `${n} time${n === '1' ? '' : 's'}`,
    fileCount: n => `${n} file${n === '1' ? '' : 's'}`,
    exerciseCount: n => `${n} exercise${n === '1' ? '' : 's'}`,
    lessonPos: (i, total) => `Section ${i} / ${total}`,
    recentActive: n => `Active ${n} day${n === '1' ? '' : 's'} in the last 7 days`,
    passFail: (p, f) => `${p} passed / ${f} failed`,
    runCount: n => `${n} run${n === '1' ? '' : 's'}`,
    streak: n => `${n}-day streak`,
    todayOps: n => `${n} action${n === '1' ? '' : 's'} today`,
    wrongMeta: (n, d, r) => `Mistake ${n} · last ${d}` + (r ? ` · resolved ${r}` : ''),
    wrongQuiz: n => `Mistakes · ${n}`,
    wrongCount: (v, total) => `${v} / ${total} questions`,
    wrongIntro: (p, r) => `Failed attempts are collected automatically; passing the same question resolves it. ${p} unresolved${r ? `, ${r} resolved` : ''}.`,
    boardProgress: (i, total, pct) => `${i}/${total} sections · ${pct}%`,
    sectionFraction: (i, total) => `${i}/${total} sections`,
    examRecord: n => `Passed · ${n} attempts`,
    examFailRecord: n => `Not passed · ${n} attempt${n === '1' ? '' : 's'}`,
    taskProgress: (d, total) => `${d} / ${total} passed`,
    editorPos: (l, c) => `${l} lines · ${c} chars`,
    charCount: (n) => `${n} chars`,
  },
  fr: {
    brand: 'Python pour débutants',
    locked: (t) => `« ${t} » est verrouillé`,
    tasks: (t, n) => `Terminez les ${n} exercices de « ${t} » pour débloquer cette leçon automatiquement.`,
    read: (t) => `Lisez « ${t} » et marquez-la comme terminée pour débloquer cette leçon.`,
    first: () => 'Terminez la leçon précédente pour débloquer celle-ci.',
    exam: (t, n) => `Terminez les ${n} leçons de « ${t} » pour débloquer cet examen. Vous pouvez aussi passer en mode Libre ou Révision pour l’essayer plus tôt.`,
    examAll: (n) => `Terminez les ${n} leçons pour débloquer cet examen. Vous pouvez aussi passer en mode Libre ou Révision pour l’essayer plus tôt.`,
    examBadge: (t, n) => `🔒 ${t} : réussir les ${n} leçons`,
    examBadgeAll: (n) => `🔒 Réussir les ${n} leçons`,
    offlineReady: (n) => `Pack hors ligne prêt : ${n} fichiers en cache. Les cours et Python fonctionnent hors ligne.`,
    offlineShell: (n) => `Cache du site : ${n} fichiers. Appuyez sur « Télécharger le pack hors ligne » pour ajouter l’environnement Python.`,
    offlinePreparing: (n) => `Préparation du pack hors ligne : ${n} fichiers`,
    offlineProgress: (a, b) => `Téléchargement du pack hors ligne ${a}/${b}`,
    offlineIncomplete: (n) => `Pack hors ligne incomplet : ${n} fichiers n’ont pas pu être téléchargés.`,
    calendarHint: () => '4 dernières semaines · exécutions, réussites et échecs comptés',
    dayStats: (d, f, r, p, x) => `${d}${f ? ' (à venir)' : ''} : ${r} exécutions / ${p} réussites / ${x} échecs`,
    errorLine: (n) => `Ligne ${n}`,
    questionNo: (n) => `Question ${n}`,
    questionMeta: (n, m) => `${n} questions · ${m} min`,
    passLine: (n) => `✓ ${n} % pour réussir`,
    chapterNum: (name, n) => `${t(name)} ${n}`,
    examConfirm: (n) => `Il reste ${n} question(s) sans réponse. Elles compteront 0 point. Remettre maintenant ?`,
    exportDone: (c, t) => `Progression exportée : ${c} chapitres / ${t} exercices.`,
    sectionCount: n => `${n} section${n === '1' ? '' : 's'}`,
    questionCount: n => `${n} question${n === '1' ? '' : 's'}`,
    allPractice: n => `Tous les exercices · ${n}`,
    taskDraw: n => `${n} questions disponibles`,
    unitExam: 'examen d’unité',
    boardAbout: (n, d) => ` (${n} leçons) — ${t(d)}`,
    clockMinutes: n => `⏱ ${n} min`,
    crumb: (name, rest) => `${t(name)} / ${rest}`,
    minuteCount: n => `${n} min`,
    dayCount: n => `${n} jour${n === '1' ? '' : 's'}`,
    timeCount: n => `${n} fois`,
    fileCount: n => `${n} fichier${n === '1' ? '' : 's'}`,
    exerciseCount: n => `${n} exercice${n === '1' ? '' : 's'}`,
    lessonPos: (i, total) => `Section ${i} / ${total}`,
    recentActive: n => `Actif ${n} jour${n === '1' ? '' : 's'} sur les 7 derniers jours`,
    passFail: (p, f) => `${p} réussites / ${f} échecs`,
    runCount: n => `${n} exécution${n === '1' ? '' : 's'}`,
    streak: n => `${n} jour${n === '1' ? '' : 's'} d’affilée`,
    todayOps: n => `${n} action${n === '1' ? '' : 's'} aujourd’hui`,
    wrongMeta: (n, d, r) => `Erreur ${n} · dernière ${d}` + (r ? ` · résolue ${r}` : ''),
    wrongQuiz: n => `Erreurs · ${n}`,
    wrongCount: (v, total) => `${v} / ${total} questions`,
    wrongIntro: (p, r) => `Les échecs sont collectés automatiquement ; réussir la même question la résout. ${p} non résolue(s)${r ? `, ${r} résolue(s)` : ''}.`,
    boardProgress: (i, total, pct) => `${i}/${total} sections · ${pct} %`,
    sectionFraction: (i, total) => `${i}/${total} sections`,
    examRecord: n => `Réussi · ${n} tentative(s)`,
    examFailRecord: n => `Non validé · ${n} tentative(s)`,
    taskProgress: (d, total) => `${d} / ${total} validés`,
    editorPos: (l, c) => `${l} lignes · ${c} caractères`,
    charCount: (n) => `${n} caractères`,
  },
  es: {
    brand: 'Python desde cero',
    locked: (t) => `«${t}» está bloqueado`,
    tasks: (t, n) => `Completa los ${n} ejercicios de «${t}» para desbloquear esta lección automáticamente.`,
    read: (t) => `Lee «${t}» y márcala como completada para desbloquear esta lección.`,
    first: () => 'Completa la lección anterior para desbloquear esta.',
    exam: (t, n) => `Completa las ${n} lecciones de «${t}» para desbloquear este examen. También puedes cambiar al modo Libre o Repaso para probarlo antes.`,
    examAll: (n) => `Completa las ${n} lecciones para desbloquear este examen. También puedes cambiar al modo Libre o Repaso para probarlo antes.`,
    examBadge: (t, n) => `🔒 ${t}: supera las ${n} lecciones`,
    examBadgeAll: (n) => `🔒 Supera las ${n} lecciones`,
    offlineReady: (n) => `Paquete sin conexión listo: ${n} archivos en caché. Los cursos y Python funcionan sin conexión.`,
    offlineShell: (n) => `Caché del sitio: ${n} archivos. Pulsa «Descargar paquete sin conexión» para añadir el entorno de Python.`,
    offlinePreparing: (n) => `Preparando el paquete sin conexión: ${n} archivos`,
    offlineProgress: (a, b) => `Descargando paquete sin conexión ${a}/${b}`,
    offlineIncomplete: (n) => `Paquete sin conexión incompleto: ${n} archivos no se pudieron descargar.`,
    calendarHint: () => 'Últimas 4 semanas · ejecuciones, aprobados y fallos cuentan',
    dayStats: (d, f, r, p, x) => `${d}${f ? ' (futuro)' : ''}: ${r} ejecuciones / ${p} aciertos / ${x} fallos`,
    errorLine: (n) => `Línea ${n}`,
    questionNo: (n) => `Pregunta ${n}`,
    questionMeta: (n, m) => `${n} preguntas · ${m} min`,
    passLine: (n) => `✓ ${n}% para aprobar`,
    chapterNum: (name, n) => `${t(name)} ${n}`,
    examConfirm: (n) => `Quedan ${n} preguntas sin enviar; contarán 0 puntos. ¿Entregar de todos modos?`,
    exportDone: (c, t) => `Progreso exportado: ${c} capítulos / ${t} ejercicios.`,
    sectionCount: n => `${n} sección${n === '1' ? '' : 'es'}`,
    questionCount: n => `${n} pregunta${n === '1' ? '' : 's'}`,
    allPractice: n => `Todos los ejercicios · ${n}`,
    taskDraw: n => `${n} preguntas disponibles`,
    unitExam: 'examen de unidad',
    boardAbout: (n, d) => ` (${n} lecciones) — ${t(d)}`,
    clockMinutes: n => `⏱ ${n} min`,
    crumb: (name, rest) => `${t(name)} / ${rest}`,
    minuteCount: n => `${n} min`,
    dayCount: n => `${n} día${n === '1' ? '' : 's'}`,
    timeCount: n => `${n} ${n === '1' ? 'vez' : 'veces'}`,
    fileCount: n => `${n} archivo${n === '1' ? '' : 's'}`,
    exerciseCount: n => `${n} ejercicio${n === '1' ? '' : 's'}`,
    lessonPos: (i, total) => `Sección ${i} / ${total}`,
    recentActive: n => `Activo ${n} día${n === '1' ? '' : 's'} en los últimos 7 días`,
    passFail: (p, f) => `${p} aprobados / ${f} fallos`,
    runCount: n => `${n} ejecución${n === '1' ? '' : 'es'}`,
    streak: n => `racha de ${n} día${n === '1' ? '' : 's'}`,
    todayOps: n => `${n} acción${n === '1' ? '' : 'es'} hoy`,
    wrongMeta: (n, d, r) => `Fallo ${n} · último ${d}` + (r ? ` · resuelto ${r}` : ''),
    wrongQuiz: n => `Errores · ${n}`,
    wrongCount: (v, total) => `${v} / ${total} preguntas`,
    wrongIntro: (p, r) => `Los fallos se recopilan automáticamente; aprobar la misma pregunta la resuelve. ${p} sin resolver${r ? `, ${r} resueltas` : ''}.`,
    boardProgress: (i, total, pct) => `${i}/${total} secciones · ${pct}%`,
    sectionFraction: (i, total) => `${i}/${total} secciones`,
    examRecord: n => `Aprobado · ${n} intento(s)`,
    examFailRecord: n => `No aprobado · ${n} intento(s)`,
    taskProgress: (d, total) => `${d} / ${total} aprobados`,
    editorPos: (l, c) => `${l} líneas · ${c} caracteres`,
    charCount: (n) => `${n} caracteres`,
  },
  yue: {
    brand: '由零開始學 Python',
    locked: (t) => `《${t}》未解鎖`,
    tasks: (t, n) => `做埋《${t}》嘅 ${n} 道練習，就會自動解鎖呢一節。`,
    read: (t) => `讀完《${t}》並撳「標記本節已完成」，就會解鎖呢一節。`,
    first: () => '完成上一節就可以解鎖。',
    exam: (t, n) => `《${t}》全部 ${n} 節通關後自動解鎖；亦可以切去自由版／複習版提早體驗。`,
    examAll: (n) => `全部 ${n} 節通關後自動解鎖；亦可以切去自由版／複習版提早體驗。`,
    examBadge: (t, n) => `🔒 ${t}：全部 ${n} 節通關後解鎖`,
    examBadgeAll: (n) => `🔒 全部 ${n} 節通關後解鎖`,
    offlineReady: (n) => `離線套件已就緒：共快取 ${n} 個檔案，斷網都開到課程同跑 Python。`,
    offlineShell: (n) => `站點外殼已快取 ${n} 個檔案；再撳「下載離線套件」就可以補上 Python 運行環境。`,
    offlinePreparing: (n) => `準備離線套件：共 ${n} 個檔案`,
    offlineProgress: (a, b) => `正喺下載離線套件 ${a}/${b}`,
    offlineIncomplete: (n) => `離線套件未完整下載：有 ${n} 個檔案下載失敗。`,
    calendarHint: () => '最近 4 週 · 運行／通過／失敗都計',
    dayStats: (d, f, r, p, x) => `${d}${f ? '（未來）' : ''}：運行 ${r} / 通過 ${p} / 失敗 ${x}`,
    errorLine: (n) => `位置：第 ${n} 行`,
    questionNo: (n) => `第 ${n} 題`,
    questionMeta: (n, m) => `${n} 題 · ${m} 分鐘`,
    passLine: (n) => `✓ ${n}% 通過`,
    chapterNum: (name, n) => `${t(name)} ${n}`,
    examConfirm: (n) => `仲有 ${n} 題未提交，未提交嘅題會按 0 分計。確定交卷？`,
    exportDone: (c, t) => `已導出進度：${c} 節 / ${t} 題。`,
    sectionCount: n => `${n} 節`,
    questionCount: n => `${n} 題`,
    allPractice: n => `全部練習 · ${n}`,
    taskDraw: n => `${n} 題可抽`,
    unitExam: '單元考試',
    boardAbout: (n, d) => `（${n} 節）—— ${t(d)}`,
    clockMinutes: n => `⏱ ${n} 分鐘`,
    crumb: (name, rest) => `${t(name)} / ${rest}`,
    minuteCount: n => `${n} 分鐘`,
    dayCount: n => `${n} 天`,
    timeCount: n => `${n} 次`,
    fileCount: n => `${n} 個檔案`,
    exerciseCount: n => `${n} 道練習`,
    lessonPos: (i, total) => `第 ${i} / ${total} 節`,
    recentActive: n => `最近 7 天有 ${n} 天在學習`,
    passFail: (p, f) => `${p} 通過 / ${f} 失敗`,
    runCount: n => `運行 ${n} 次`,
    streak: n => `連續 ${n} 天`,
    todayOps: n => `今日 ${n} 次操作`,
    wrongMeta: (n, d, r) => `錯 ${n} 次 · 最近 ${d}` + (r ? ` · 解決於 ${r}` : ''),
    wrongQuiz: n => `錯題抽題 · ${n}`,
    wrongCount: (v, total) => `${v} / ${total} 道`,
    wrongIntro: (p, r) => `提交判題失敗會自動收進來；喺同一道題通過後自動標記為已解決。共 ${p} 道待解決${r ? `，另有 ${r} 道已解決` : ''}。`,
    boardProgress: (i, total, pct) => `${i}/${total} 節 · ${pct}%`,
    sectionFraction: (i, total) => `${i}/${total} 節`,
    examRecord: n => `已通過 · ${n} 次`,
    examFailRecord: n => `未通過 · ${n} 次`,
    taskProgress: (d, total) => `${d} / ${total} 已通過`,
    editorPos: (l, c) => `${l} 行 · ${c} 字元`,
    charCount: (n) => `${n} 字元`,
  },
};


/* 短词条的机器翻译容易脱离语境（如“运行超时”被译成“Output ·”）。
   这里放人工校订的固定键，优先于语言包；覆盖只针对界面标签，不改课程正文。 */
const OVERRIDE = {
  en: {
    '下一节': 'Next lesson',
    '（先完成本节）': '(finish this section first)',
    '运行出错': 'Run error',
    '运行超时': 'Timed out',
    '环境出错': 'Environment error',
    '判题中': 'Grading…',
    '运行中': 'Running…',
    '正在运行…': 'Running…',
    '正在启动 Python 环境（第一次大约 5–15 秒）…': 'Starting Python (about 5–15 seconds the first time)…',
    '正在加载所需库（第一次要从 CDN 下载，可能几十秒）…': 'Loading required libraries (first download from CDN, may take tens of seconds)…',
    'Python 环境正在重置…': 'Resetting the Python environment…',
    '✓ 判分通过': '✓ Passed',
    '✗ 还没通过': '✗ Not passed yet',
    '✓ 本题通过': '✓ Question passed',
    '✗ 本题未通过': '✗ Question not passed',
    '未通过': 'Not passed',
    '✓ 已通关': '✓ Completed',
    '✓ 已通过': '✓ Passed',
    '未参加': 'Not taken',
    '报错示例': 'Error output',
    '判分通过': 'Passed',
    '还没解锁': 'Locked',
    '还没通过': 'Not passed yet',
    '输出': 'Output',
    '输出 ·': 'Output ·',
    '随机刷题': 'Random practice',
    '考试中心': 'Exam center',
    '错题本': 'Mistake notebook',
    '使用说明': 'About',
    '学习统计': 'Learning stats',
    '我的笔记': 'My notes',
    '选择语言 / Language': 'Select language / Language',
    '代码编辑器': 'Code editor',
    '考试代码编辑器': 'Exam code editor',
    '# 在这里写代码': '# Write code here',
    '这一节你记住了什么？有哪些地方还想再确认？': 'What did you learn in this section? Anything you want to check again?',
    '已通关章节 / 全部章节': 'Completed chapters / All chapters',
    '浏览器暂未提供安装入口，可从浏览器菜单选择“安装应用”': 'This browser has no install prompt; choose “Install app” from the browser menu.',
    '期望输出：': 'Expected output:',
    '你的输出：': 'Your output:',
    '(空输出)': '(empty output)',
    '(没有输出，代码正常执行完毕)': '(no output; code finished successfully)',
    '结果不符合题目要求': 'Result does not meet the requirements',
    '全部检查点通过': 'All checkpoints passed',
    '未知错误': 'Unknown error',
    '继续学习 →': 'Continue learning →',
    '✓ 已完成': '✓ Completed',
    '复习 →': 'Review →',
    '再考一次 →': 'Retake →',
    '再考一次': 'Retake',
    '去重做 →': 'Redo →',
    '标记已解决': 'Mark as resolved',
    '继续编辑 →': 'Continue editing →',
    '✓ 这题通过了，可以换下一题': '✓ Correct! You can try another question.',
    '已恢复初始代码': 'Starter code restored.',
    '已标记为已解决': 'Marked as resolved.',
    '已恢复闯关模式': 'Guided mode restored.',
    '进度已覆盖，页面已刷新': 'Progress overwritten; page refreshed.',
    '进度已合并，页面已刷新': 'Progress merged; page refreshed.',
    '删除这一节的笔记？此操作不可撤销。': "Delete this section's note? This cannot be undone.",
    '确定要清空所有学习进度和已保存的代码吗？此操作不可撤销。': 'Clear all learning progress and saved code? This cannot be undone.',
    '确定把代码恢复成初始模板？你当前写的内容会丢失。': 'Reset the code to the starter template? Your current work will be lost.',
    '本题运行超时，已强制停止': 'This question timed out and was stopped.',
    '开始计时 →': 'Start timing →',
    '数据': 'Data',
    '实战': 'Practice',
    '✓ 每题独立提交，通过计 1 分': '✓ Each question is submitted separately; each pass scores 1 point.',
    '✓ 时间到自动交卷': '✓ Auto-submit when time runs out',
    '✓ 不写入普通练习进度': '✓ Does not affect normal practice progress',
    '题目范围': 'Question scope',
    '考试进行中': 'Exam in progress',
    '单元考试': 'Unit exam',
    '结业综合考试': 'Final comprehensive exam',
    '60% 通过': '60% to pass',
    '还缺少': 'Missing',
    '：你的代码里没有定义这个变量/函数，判题需要用到它。': ': your code does not define this variable/function, but the grading checks need it.',
    '你的代码还差一点：': 'Almost there: ',
    '输出与预期一致：': 'Output matches the expected result:',
    '语法错误：检查括号、引号、冒号是否配对，这一行的写法是否合法。': 'Syntax error: check brackets, quotes and colons, and whether this line is valid.',
    '缩进错误：同一层代码要用相同的缩进（建议统一 4 个空格），别混用 Tab。': 'Indentation error: use the same indentation at each level (4 spaces recommended); do not mix tabs.',
    '名字未定义：变量名拼错了，或者用在了赋值之前。': 'Name not defined: check the spelling, or you used it before assigning it.',
    '类型不匹配：比如把字符串和数字相加、给函数传错参数个数。': 'Type mismatch: for example adding text and a number, or passing the wrong number of arguments.',
    '下标越界：列表/字符串没有这么长的下标，记得从 0 开始数。': 'Index out of range: the list/string is shorter; indexes start at 0.',
    '键不存在：字典里没有这个 key，先用 in 判断或 get()。': 'Key not found: use `in` or `.get()` before accessing it.',
    '属性不存在：对象没有这个属性/方法，检查拼写和类型。': 'Attribute not found: check the spelling and the object type.',
    '除以零：做除法前先判断分母是否为 0。': 'Division by zero: check the denominator before dividing.',
    '缺少库：这个库在当前浏览器环境里不可用，需要在本地安装运行。': 'Missing library: not available in this browser environment; run it locally.',
    '提示：从报错的最后一行往上读，通常会告诉你错在哪一行、是哪类错误。': 'Tip: read from the last error line upwards; it usually tells you the line and error type.'
  },
  fr: {
    '下一节': 'Leçon suivante',
    '（先完成本节）': '(terminez cette section d’abord)',
    '运行出错': 'Erreur d’exécution',
    '运行超时': 'Délai dépassé',
    '环境出错': 'Erreur d’environnement',
    '判题中': 'Évaluation…',
    '运行中': 'Exécution…',
    '正在运行…': 'Exécution…',
    '正在启动 Python 环境（第一次大约 5–15 秒）…': 'Démarrage de Python (environ 5 à 15 secondes la première fois)…',
    '正在加载所需库（第一次要从 CDN 下载，可能几十秒）…': 'Chargement des bibliothèques (premier téléchargement depuis le CDN, quelques dizaines de secondes)…',
    'Python 环境正在重置…': 'Réinitialisation de l’environnement Python…',
    '✓ 判分通过': '✓ Validé',
    '✗ 还没通过': '✗ Pas encore validé',
    '✓ 本题通过': '✓ Question validée',
    '✗ 本题未通过': '✗ Question non validée',
    '未通过': 'Non validé',
    '✓ 已通关': '✓ Terminé',
    '✓ 已通过': '✓ Validé',
    '未参加': 'Non passé',
    '报错示例': 'Exemple d’erreur',
    '判分通过': 'Validé',
    '还没解锁': 'Verrouillé',
    '还没通过': 'Pas encore validé',
    '输出': 'Résultat',
    '输出 ·': 'Résultat ·',
    '随机刷题': 'Entraînement aléatoire',
    '考试中心': 'Centre d’examens',
    '错题本': 'Carnet d’erreurs',
    '使用说明': 'À propos',
    '学习统计': 'Statistiques',
    '我的笔记': 'Mes notes',
    '选择语言 / Language': 'Choisir la langue / Language',
    '代码编辑器': 'Éditeur de code',
    '考试代码编辑器': 'Éditeur de code d’examen',
    '# 在这里写代码': '# Écrivez le code ici',
    '这一节你记住了什么？有哪些地方还想再确认？': 'Qu’avez-vous retenu de cette section ? Que voulez-vous vérifier à nouveau ?',
    '已通关章节 / 全部章节': 'Chapitres terminés / Tous les chapitres',
    '浏览器暂未提供安装入口，可从浏览器菜单选择“安装应用”': 'Ce navigateur ne propose pas d’installation ; choisissez « Installer l’application » dans son menu.',
    '期望输出：': 'Résultat attendu :',
    '你的输出：': 'Votre résultat :',
    '(空输出)': '(résultat vide)',
    '(没有输出，代码正常执行完毕)': '(aucune sortie ; le code s’est exécuté correctement)',
    '结果不符合题目要求': 'Le résultat ne répond pas aux exigences',
    '全部检查点通过': 'Tous les points de contrôle sont validés',
    '未知错误': 'Erreur inconnue',
    '继续学习 →': 'Continuer →',
    '✓ 已完成': '✓ Terminé',
    '复习 →': 'Réviser →',
    '再考一次 →': 'Repasser →',
    '再考一次': 'Repasser',
    '去重做 →': 'Refaire →',
    '标记已解决': 'Marquer comme résolu',
    '继续编辑 →': 'Continuer la modification →',
    '✓ 这题通过了，可以换下一题': '✓ Correct ! Vous pouvez passer à une autre question.',
    '已恢复初始代码': 'Code de départ restauré.',
    '已标记为已解决': 'Marqué comme résolu.',
    '已恢复闯关模式': 'Mode guidé restauré.',
    '进度已覆盖，页面已刷新': 'Progression remplacée ; page actualisée.',
    '进度已合并，页面已刷新': 'Progression fusionnée ; page actualisée.',
    '删除这一节的笔记？此操作不可撤销。': 'Supprimer la note de cette section ? Cette action est irréversible.',
    '确定要清空所有学习进度和已保存的代码吗？此操作不可撤销。': 'Effacer toute la progression et le code enregistré ? Cette action est irréversible.',
    '确定把代码恢复成初始模板？你当前写的内容会丢失。': 'Réinitialiser le code au modèle de départ ? Votre travail actuel sera perdu.',
    '本题运行超时，已强制停止': 'Cette question a dépassé le temps limite et a été arrêtée.',
    '开始计时 →': 'Démarrer →',
    '数据': 'Données',
    '实战': 'Pratique',
    '✓ 每题独立提交，通过计 1 分': '✓ Chaque question est soumise séparément ; chaque réussite vaut 1 point.',
    '✓ 时间到自动交卷': '✓ Remise automatique à la fin du temps',
    '✓ 不写入普通练习进度': '✓ N’affecte pas la progression normale',
    '题目范围': 'Programme des questions',
    '考试进行中': 'Examen en cours',
    '单元考试': 'Examen d’unité',
    '结业综合考试': 'Examen final complet',
    '60% 通过': '60 % pour réussir',
    '还缺少': 'Il manque',
    '：你的代码里没有定义这个变量/函数，判题需要用到它。': ' : votre code ne définit pas cette variable/fonction, mais le correcteur en a besoin.',
    '你的代码还差一点：': 'Presque : ',
    '输出与预期一致：': 'Le résultat correspond à la sortie attendue :',
    '语法错误：检查括号、引号、冒号是否配对，这一行的写法是否合法。': 'Erreur de syntaxe : vérifiez les parenthèses, guillemets et deux-points, ainsi que la validité de cette ligne.',
    '缩进错误：同一层代码要用相同的缩进（建议统一 4 个空格），别混用 Tab。': 'Erreur d’indentation : utilisez la même indentation à chaque niveau (4 espaces recommandés), sans mélanger les tabulations.',
    '名字未定义：变量名拼错了，或者用在了赋值之前。': 'Nom non défini : vérifiez l’orthographe, ou il est utilisé avant l’affectation.',
    '类型不匹配：比如把字符串和数字相加、给函数传错参数个数。': 'Type incompatible : par exemple additionner un texte et un nombre, ou passer un mauvais nombre d’arguments.',
    '下标越界：列表/字符串没有这么长的下标，记得从 0 开始数。': 'Indice hors limites : la liste/chaîne est plus courte ; les indices commencent à 0.',
    '键不存在：字典里没有这个 key，先用 in 判断或 get()。': 'Clé absente : utilisez `in` ou `.get()` avant l’accès.',
    '属性不存在：对象没有这个属性/方法，检查拼写和类型。': 'Attribut inexistant : vérifiez l’orthographe et le type de l’objet.',
    '除以零：做除法前先判断分母是否为 0。': 'Division par zéro : vérifiez le dénominateur avant de diviser.',
    '缺少库：这个库在当前浏览器环境里不可用，需要在本地安装运行。': 'Bibliothèque manquante : indisponible dans ce navigateur ; exécutez-la localement.',
    '提示：从报错的最后一行往上读，通常会告诉你错在哪一行、是哪类错误。': 'Conseil : lisez la dernière ligne vers le haut ; elle indique souvent la ligne et le type d’erreur.'
  },
  es: {
    '下一节': 'Siguiente lección',
    '（先完成本节）': '(termina esta sección primero)',
    '运行出错': 'Error de ejecución',
    '运行超时': 'Tiempo agotado',
    '环境出错': 'Error de entorno',
    '判题中': 'Evaluando…',
    '运行中': 'Ejecutando…',
    '正在运行…': 'Ejecutando…',
    '正在启动 Python 环境（第一次大约 5–15 秒）…': 'Iniciando Python (unos 5–15 segundos la primera vez)…',
    '正在加载所需库（第一次要从 CDN 下载，可能几十秒）…': 'Cargando bibliotecas (primera descarga desde CDN, puede tardar decenas de segundos)…',
    'Python 环境正在重置…': 'Restableciendo el entorno de Python…',
    '✓ 判分通过': '✓ Aprobado',
    '✗ 还没通过': '✗ Aún no aprobado',
    '✓ 本题通过': '✓ Pregunta aprobada',
    '✗ 本题未通过': '✗ Pregunta no aprobada',
    '未通过': 'No aprobado',
    '✓ 已通关': '✓ Completado',
    '✓ 已通过': '✓ Aprobado',
    '未参加': 'No realizado',
    '报错示例': 'Ejemplo de error',
    '判分通过': 'Aprobado',
    '还没解锁': 'Bloqueado',
    '还没通过': 'Aún no aprobado',
    '输出': 'Salida',
    '输出 ·': 'Salida ·',
    '随机刷题': 'Práctica aleatoria',
    '考试中心': 'Centro de exámenes',
    '错题本': 'Cuaderno de errores',
    '使用说明': 'Acerca de',
    '学习统计': 'Estadísticas',
    '我的笔记': 'Mis notas',
    '选择语言 / Language': 'Elegir idioma / Language',
    '代码编辑器': 'Editor de código',
    '考试代码编辑器': 'Editor de código del examen',
    '# 在这里写代码': '# Escribe el código aquí',
    '这一节你记住了什么？有哪些地方还想再确认？': '¿Qué has aprendido en esta sección? ¿Qué quieres comprobar de nuevo?',
    '已通关章节 / 全部章节': 'Capítulos completados / Todos los capítulos',
    '浏览器暂未提供安装入口，可从浏览器菜单选择“安装应用”': 'Este navegador no ofrece instalación; elige «Instalar aplicación» en su menú.',
    '期望输出：': 'Salida esperada:',
    '你的输出：': 'Tu salida:',
    '(空输出)': '(salida vacía)',
    '(没有输出，代码正常执行完毕)': '(sin salida; el código terminó correctamente)',
    '结果不符合题目要求': 'El resultado no cumple los requisitos',
    '全部检查点通过': 'Todas las comprobaciones pasaron',
    '未知错误': 'Error desconocido',
    '继续学习 →': 'Seguir aprendiendo →',
    '✓ 已完成': '✓ Completado',
    '复习 →': 'Repasar →',
    '再考一次 →': 'Repetir →',
    '再考一次': 'Repetir',
    '去重做 →': 'Rehacer →',
    '标记已解决': 'Marcar como resuelto',
    '继续编辑 →': 'Seguir editando →',
    '✓ 这题通过了，可以换下一题': '✓ ¡Correcto! Puedes probar otra pregunta.',
    '已恢复初始代码': 'Código inicial restaurado.',
    '已标记为已解决': 'Marcado como resuelto.',
    '已恢复闯关模式': 'Modo guiado restaurado.',
    '进度已覆盖，页面已刷新': 'Progreso sobrescrito; página actualizada.',
    '进度已合并，页面已刷新': 'Progreso combinado; página actualizada.',
    '删除这一节的笔记？此操作不可撤销。': '¿Eliminar la nota de esta sección? Esta acción no se puede deshacer.',
    '确定要清空所有学习进度和已保存的代码吗？此操作不可撤销。': '¿Borrar todo el progreso y el código guardado? Esta acción no se puede deshacer.',
    '确定把代码恢复成初始模板？你当前写的内容会丢失。': '¿Restablecer el código a la plantilla inicial? Se perderá tu trabajo actual.',
    '本题运行超时，已强制停止': 'Esta pregunta superó el tiempo límite y se detuvo.',
    '开始计时 →': 'Comenzar →',
    '数据': 'Datos',
    '实战': 'Práctica',
    '✓ 每题独立提交，通过计 1 分': '✓ Cada pregunta se envía por separado; cada aprobado suma 1 punto.',
    '✓ 时间到自动交卷': '✓ Entrega automática al agotarse el tiempo',
    '✓ 不写入普通练习进度': '✓ No afecta el progreso normal',
    '题目范围': 'Alcance de las preguntas',
    '考试进行中': 'Examen en curso',
    '单元考试': 'Examen de unidad',
    '结业综合考试': 'Examen final completo',
    '60% 通过': '60% para aprobar',
    '还缺少': 'Falta',
    '：你的代码里没有定义这个变量/函数，判题需要用到它。': ': tu código no define esta variable/función, pero la comprobación la necesita.',
    '你的代码还差一点：': 'Casi: ',
    '输出与预期一致：': 'La salida coincide con la esperada:',
    '语法错误：检查括号、引号、冒号是否配对，这一行的写法是否合法。': 'Error de sintaxis: comprueba paréntesis, comillas y dos puntos, y que esta línea sea válida.',
    '缩进错误：同一层代码要用相同的缩进（建议统一 4 个空格），别混用 Tab。': 'Error de indentación: usa la misma indentación en cada nivel (4 espacios recomendados); no mezcles tabulaciones.',
    '名字未定义：变量名拼错了，或者用在了赋值之前。': 'Nombre no definido: revisa la ortografía o úsalo antes de asignarlo.',
    '类型不匹配：比如把字符串和数字相加、给函数传错参数个数。': 'Tipo incompatible: por ejemplo sumar texto y número, o pasar un número incorrecto de argumentos.',
    '下标越界：列表/字符串没有这么长的下标，记得从 0 开始数。': 'Índice fuera de rango: la lista/cadena es más corta; los índices empiezan en 0.',
    '键不存在：字典里没有这个 key，先用 in 判断或 get()。': 'Clave inexistente: usa `in` o `.get()` antes de acceder.',
    '属性不存在：对象没有这个属性/方法，检查拼写和类型。': 'Atributo inexistente: revisa la ortografía y el tipo del objeto.',
    '除以零：做除法前先判断分母是否为 0。': 'División por cero: comprueba el denominador antes de dividir.',
    '缺少库：这个库在当前浏览器环境里不可用，需要在本地安装运行。': 'Biblioteca ausente: no está disponible en este navegador; ejecútala localmente.',
    '提示：从报错的最后一行往上读，通常会告诉你错在哪一行、是哪类错误。': 'Consejo: lee desde la última línea hacia arriba; suele indicar la línea y el tipo de error.'
  },
  yue: {
    '下一節 →': '下一節 →',
    '下一节': '下一節',
    '（先完成本节）': '（先完成呢一節）',
    '运行出错': '運行出錯',
    '运行超时': '運行超時',
    '环境出错': '環境出錯',
    '判题中': '判題中',
    '运行中': '運行中',
    '正在运行…': '正喺運行…',
    '正在启动 Python 环境（第一次大约 5–15 秒）…': '正喺啟動 Python（第一次大約 5–15 秒）…',
    '正在加载所需库（第一次要从 CDN 下载，可能几十秒）…': '正喺載入所需庫（第一次要從 CDN 下載，可能幾十秒）…',
    'Python 环境正在重置…': 'Python 環境正喺重置…',
    '✓ 判分通过': '✓ 判分通過',
    '✗ 还没通过': '✗ 仲未通過',
    '✓ 本题通过': '✓ 呢題通過',
    '✗ 本题未通过': '✗ 呢題未通過',
    '报错示例': '報錯範例',
    '判分通过': '判分通過',
    '还没解锁': '未解鎖',
    '还没通过': '仲未通過',
    '输出': '輸出',
    '输出 ·': '輸出 ·',
    '随机刷题': '隨機刷題',
    '考试中心': '考試中心',
    '错题本': '錯題簿',
    '使用说明': '使用說明',
    '学习统计': '學習統計',
    '我的笔记': '我嘅筆記',
    '选择语言 / Language': '選擇語言 / Language',
    '代码编辑器': '程式碼編輯器',
    '考试代码编辑器': '考試程式碼編輯器',
    '# 在这里写代码': '# 喺呢度寫程式碼',
    '这一节你记住了什么？有哪些地方还想再确认？': '呢一節你記住咗啲乜？有邊度想再確認？',
    '已通关章节 / 全部章节': '已通關章節 / 全部章節',
    '浏览器暂未提供安装入口，可从浏览器菜单选择“安装应用”': '呢個瀏覽器未提供安裝入口，可以喺瀏覽器選單揀「安裝應用」。',
    '期望输出：': '期望輸出：',
    '你的输出：': '你嘅輸出：',
    '(空输出)': '（空輸出）',
    '(没有输出，代码正常执行完毕)': '（冇輸出，程式碼正常執行完）',
    '结果不符合题目要求': '結果唔符合題目要求',
    '全部检查点通过': '全部檢查點通過',
    '未知错误': '未知錯誤',
    '继续学习 →': '繼續學習 →',
    '✓ 已完成': '✓ 已完成',
    '复习 →': '複習 →',
    '再考一次 →': '再考一次 →',
    '再考一次': '再考一次',
    '去重做 →': '去重做 →',
    '标记已解决': '標記已解決',
    '继续编辑 →': '繼續編輯 →',
    '✓ 这题通过了，可以换下一题': '✓ 呢題通過咗，可以換下一題。',
    '已恢复初始代码': '已還原初始程式碼。',
    '已标记为已解决': '已標記為已解決。',
    '已恢复闯关模式': '已恢復闖關模式。',
    '进度已覆盖，页面已刷新': '進度已覆蓋，頁面已刷新。',
    '进度已合并，页面已刷新': '進度已合併，頁面已刷新。',
    '删除这一节的笔记？此操作不可撤销。': '刪除呢一節嘅筆記？呢個操作唔可以撤銷。',
    '确定要清空所有学习进度和已保存的代码吗？此操作不可撤销。': '確定清空所有學習進度同已保存嘅程式碼？呢個操作唔可以撤銷。',
    '确定把代码恢复成初始模板？你当前写的内容会丢失。': '確定將程式碼還原成初始模板？你而家寫嘅內容會冇咗。',
    '本题运行超时，已强制停止': '呢題運行超時，已強制停止。',
    '开始计时 →': '開始計時 →',
    '数据': '數據',
    '实战': '實戰',
    '✓ 每题独立提交，通过计 1 分': '✓ 每題獨立提交，通過計 1 分',
    '✓ 时间到自动交卷': '✓ 時間到自動交卷',
    '✓ 不写入普通练习进度': '✓ 唔寫入普通練習進度',
    '题目范围': '題目範圍',
    '考试进行中': '考試進行中',
    '单元考试': '單元考試',
    '结业综合考试': '結業綜合考試',
    '60% 通过': '60% 通過',
    '还缺少': '仲爭',
    '：你的代码里没有定义这个变量/函数，判题需要用到它。': '：你嘅程式碼未定義呢個變數／函數，判題要用到佢。',
    '你的代码还差一点：': '差少少：',
    '输出与预期一致：': '輸出同預期一致：',
    '语法错误：检查括号、引号、冒号是否配对，这一行的写法是否合法。': '語法錯誤：檢查括號、引號、冒號有冇配對，呢一行寫法係咪合法。',
    '缩进错误：同一层代码要用相同的缩进（建议统一 4 个空格），别混用 Tab。': '縮排錯誤：同一層程式碼要用相同縮排（建議統一 4 個空格），唔好混用 Tab。',
    '名字未定义：变量名拼错了，或者用在了赋值之前。': '名字未定義：變數名串錯，或者喺賦值之前就用咗。',
    '类型不匹配：比如把字符串和数字相加、给函数传错参数个数。': '類型唔匹配：例如將字串同數字相加、傳錯參數數量。',
    '下标越界：列表/字符串没有这么长的下标，记得从 0 开始数。': '下標越界：列表／字串冇咁長，記住由 0 開始數。',
    '键不存在：字典里没有这个 key，先用 in 判断或 get()。': '鍵唔存在：字典冇呢個 key，先用 in 判斷或者 get()。',
    '属性不存在：对象没有这个属性/方法，检查拼写和类型。': '屬性唔存在：物件冇呢個屬性／方法，檢查串法同類型。',
    '除以零：做除法前先判断分母是否为 0。': '除以零：做除法前先判斷分母係咪 0。',
    '缺少库：这个库在当前浏览器环境里不可用，需要在本地安装运行。': '缺少庫：呢個庫喺瀏覽器環境用唔到，要喺本地安裝運行。',
    '提示：从报错的最后一行往上读，通常会告诉你错在哪一行、是哪类错误。': '提示：由報錯最後一行向上讀，通常會講你知錯喺邊行、係邊類錯誤。'
  }
};

function lookup(key) {
  const fixed = OVERRIDE[current];
  if (fixed && Object.prototype.hasOwnProperty.call(fixed, key)) return fixed[key];
  return dict ? dict[key] : null;
}

function dynamicText(s) {
  const rules = DYNAMIC[current];
  if (!rules) return null;
  let m;
  if ((m = s.match(/^《(.+)》还没解锁$/))) return rules.locked(t(m[1]));
  if ((m = s.match(/^先把《(.+)》的 (\d+) 道练习做完，就会自动解锁这一节。$/))) return rules.tasks(t(m[1]), m[2]);
  if ((m = s.match(/^先读完《(.+)》并点「标记本节已完成」，就会解锁这一节。$/))) return rules.read(t(m[1]));
  if (s === '完成上一节即可解锁。') return rules.first();
  if ((m = s.match(/^《(.+)》全部 (\d+) 节通关后自动解锁；也可以切到自由版\/复习版提前体验。$/))) return rules.exam(t(m[1]), m[2]);
  if ((m = s.match(/^全部 (\d+) 节通关后自动解锁；也可以切到自由版\/复习版提前体验。$/))) return rules.examAll(m[1]);
  if ((m = s.match(/^离线包已就绪：共缓存 (\d+) 个文件，断网也能打开课程并运行 Python。$/))) return rules.offlineReady(m[1]);
  if ((m = s.match(/^站点外壳已缓存 (\d+) 个文件；再点「下载离线包」即可补上 Python 运行环境。$/))) return rules.offlineShell(m[1]);
  if ((m = s.match(/^准备离线包：共 (\d+) 个文件$/))) return rules.offlinePreparing(m[1]);
  if ((m = s.match(/^正在下载离线包 (\d+)\/(\d+)$/))) return rules.offlineProgress(m[1], m[2]);
  if ((m = s.match(/^正在下载 (\d+)\/(\d+)$/))) return rules.offlineProgress(m[1], m[2]);
  if ((m = s.match(/^离线包未完整下载：(\d+) 个文件下载失败$/))) return rules.offlineIncomplete(m[1]);
  if (s === '最近 4 周 · 运行 / 通过 / 失败都计入') return rules.calendarHint();
  if ((m = s.match(/^(\d{4}-\d{2}-\d{2})(（未来）)?：运行 (\d+) \/ 通过 (\d+) \/ 失败 (\d+)$/))) return rules.dayStats(m[1], !!m[2], m[3], m[4], m[5]);
  if ((m = s.match(/^位置：第 (\d+) 行$/))) return rules.errorLine(m[1]);
  if ((m = s.match(/^第 (\d+) 题$/))) return rules.questionNo(m[1]);
  if ((m = s.match(/^(\d+) 题 · (\d+) 分钟$/))) return rules.questionMeta(m[1], m[2]);
  if ((m = s.match(/^✓ (\d+)% 通过$/))) return rules.passLine(m[1]);
  if ((m = s.match(/^还有 (\d+) 题没提交，未提交的题按 0 分计。确定交卷吗？$/))) return rules.examConfirm(m[1]);
  if ((m = s.match(/^已导出进度：(\d+) 节 \/ (\d+) 题$/))) return rules.exportDone(m[1], m[2]);
  if ((m = s.match(/^第 (\d+) \/ (\d+) 节$/))) return rules.lessonPos(m[1], m[2]);
  if ((m = s.match(/^最近 7 天有 (\d+) 天在学习$/))) return rules.recentActive(m[1]);
  if ((m = s.match(/^(\d+) 通过 \/ (\d+) 失败$/))) return rules.passFail(m[1], m[2]);
  if ((m = s.match(/^运行 (\d+) 次$/))) return rules.runCount(m[1]);
  if ((m = s.match(/^连续 (\d+) 天$/))) return rules.streak(m[1]);
  if ((m = s.match(/^今天 (\d+) 次操作$/))) return rules.todayOps(m[1]);
  if ((m = s.match(/^错 (\d+) 次 · 最近 (.+) · 解决于 (.+)$/))) return rules.wrongMeta(m[1], m[2], m[3]);
  if ((m = s.match(/^错 (\d+) 次 · 最近 (.+)$/))) return rules.wrongMeta(m[1], m[2], '');
  if ((m = s.match(/^错题抽题 · (\d+)$/))) return rules.wrongQuiz(m[1]);
  if ((m = s.match(/^(\d+) \/ (\d+) 道$/))) return rules.wrongCount(m[1], m[2]);
  if ((m = s.match(/^提交判题失败会自动收进来；在同一道题上通过后自动标记为已解决。共 (\d+) 道待解决，另有 (\d+) 道已解决。$/))) return rules.wrongIntro(m[1], m[2]);
  if ((m = s.match(/^提交判题失败会自动收进来；在同一道题上通过后自动标记为已解决。共 (\d+) 道待解决。$/))) return rules.wrongIntro(m[1], '');
  if ((m = s.match(/^(\d+)\/(\d+) 节 · (\d+)%$/))) return rules.boardProgress(m[1], m[2], m[3]);
  if ((m = s.match(/^(\d+)\/(\d+) 节$/))) return rules.sectionFraction(m[1], m[2]);
  if ((m = s.match(/^已通过 · (\d+) 次$/))) return rules.examRecord(m[1]);
  if ((m = s.match(/^未通过 · (\d+) 次$/))) return rules.examFailRecord(m[1]);
  if ((m = s.match(/^(\d+) \/ (\d+) 已通过$/))) return rules.taskProgress(m[1], m[2]);
  if ((m = s.match(/^(\d+) 节$/))) return rules.sectionCount(m[1]);
  if ((m = s.match(/^(\d+) 题$/))) return rules.questionCount(m[1]);
  if ((m = s.match(/^全部练习 · (\d+)$/))) return rules.allPractice(m[1]);
  if ((m = s.match(/^(\d+) 道题可抽$/))) return rules.taskDraw(m[1]);
  if ((m = s.match(/^(📘 )?(.+) · 单元考试$/))) return `${m[1] || ''}${t(m[2])} · ${rules.unitExam}`;
  if ((m = s.match(/^（(\d+) 节）—— (.+)$/))) return rules.boardAbout(m[1], m[2]);
  if ((m = s.match(/^⏱ (\d+) 分钟$/))) return rules.clockMinutes(m[1]);
  if ((m = s.match(/^(.+) \/ ((?:实战|爬虫|数据|Pygame) \d+)$/))) return `${t(m[1])} / ${t(m[2])}`;
  if ((m = s.match(/^(Python 基础|Python 进阶|数据与算法|Web 与网络|工程实战|Pygame 游戏开发) \/ (.+)$/))) return rules.crumb(m[1], m[2]);
  if ((m = s.match(/^· (.+)$/))) { const inner = t(m[1]); return inner !== m[1] ? '· ' + inner : null; }
  if ((m = s.match(/^(\d+) 分钟$/))) return rules.minuteCount(m[1]);
  if ((m = s.match(/^(\d+) 天$/))) return rules.dayCount(m[1]);
  if ((m = s.match(/^(\d+) 次$/))) return rules.timeCount(m[1]);
  if ((m = s.match(/^(\d+) 个文件$/))) return rules.fileCount(m[1]);
  if ((m = s.match(/^(\d+) 道练习$/))) return rules.exerciseCount(m[1]);
  if ((m = s.match(/^(\d+) 行 · (\d+) 字符$/))) return rules.editorPos(m[1], m[2]);
  if ((m = s.match(/^(\d+) 字符$/))) return rules.charCount(m[1]);
  if ((m = s.match(/^(实战|爬虫|数据) (\d+)$/))) return rules.chapterNum(m[1], m[2]);
  if ((m = s.match(/^(.+) · 小白学 Python · (.+)$/))) return `${t(m[1])} · ${rules.brand} · ${t(m[2])}`;
  if ((m = s.match(/^(.+) · 小白学 Python$/))) return `${t(m[1])} · ${rules.brand}`;
  if ((m = s.match(/^🔒 (.+) 全部 (\d+) 节通关后解锁$/))) return rules.examBadge(t(m[1]), m[2]);
  if ((m = s.match(/^🔒 全部 (\d+) 节通关后解锁$/))) return rules.examBadgeAll(m[1]);
  return null;
}

function plain(s) {
  return String(s || '').replace(/\s+/g, ' ').trim();
}

/* 带数字的复合文案：这类文字会在运行时拼出不同的数字组合，静态词典匹配不到，
   所以按语言写成模板函数，由 tn(name, ...args) 直接产出已本地化的完整句子。 */
const NUM_TEMPLATES = {
  zh: {
    dueSoon: () => '随时',
    dueNow: () => '刚刚到期',
    duePastHours: (n) => `${n} 小时前到期`,
    duePastDays: (n) => `${n} 天前到期`,
    dueInHours: (n) => `${n} 小时后`,
    dueInDays: (n) => `${n} 天后`,
    streakLine: (n) => `🔥 连续 ${n} 天`,
    gapLeft: (n, unit) => `还差 ${n} ${unit}`,
    dueBadge: (n) => `待复习 ${n}`,
    heatFoot: (a, b) => `最近 12 周有 ${a} 天在学习，累计 ${b} 次操作`,
    dueCount: (n) => `${n} 道到期`,
    itemCount: (n) => `${n} 道`,
    wrongLine: (c, due) => `错 ${c} 次 · ${due}`,
    submitCount: (n) => `${n} 次提交`,
    roundPos: (i, total) => `第 ${i} / ${total} 题`,
    roundPass: (n) => `本轮通过 ${n}`,
    accuracy: (p) => `正确率 ${p}%`,
    certGap: (a, b) => `还差 ${a} 节 + ${b} 张试卷`,
    certChapters: (t, cur) => `全部 ${t} 节课程通关（当前 ${cur} 节）`,
    certExams: (need, got, total) => `至少 ${need} 套试卷通过（当前 ${got} 套，共 ${total} 套）`,
    poolCount: (n) => `可抽题库 ${n} 道`
  },
  en: {
    dueSoon: () => 'Anytime',
    dueNow: () => 'Due now',
    duePastHours: (n) => `Due ${n}h ago`,
    duePastDays: (n) => `Due ${n}d ago`,
    dueInHours: (n) => `in ${n}h`,
    dueInDays: (n) => `in ${n}d`,
    streakLine: (n) => `🔥 ${n}-day streak`,
    gapLeft: (n, unit) => `${n} ${unit} to go`,
    dueBadge: (n) => `${n} due`,
    heatFoot: (a, b) => `${a} active days in the last 12 weeks · ${b} actions`,
    dueCount: (n) => `${n} due`,
    itemCount: (n) => `${n}`,
    wrongLine: (c, due) => `Missed ${c}× · ${due}`,
    submitCount: (n) => `${n} submissions`,
    roundPos: (i, total) => `Question ${i} / ${total}`,
    roundPass: (n) => `${n} passed this round`,
    accuracy: (p) => `Accuracy ${p}%`,
    certGap: (a, b) => `${a} lessons + ${b} exams to go`,
    certChapters: (t, cur) => `Complete all ${t} lessons (now ${cur})`,
    certExams: (need, got, total) => `Pass at least ${need} exams (now ${got} of ${total})`,
    poolCount: (n) => `${n} questions available`
  },
  fr: {
    dueSoon: () => 'Quand vous voulez',
    dueNow: () => 'À réviser maintenant',
    duePastHours: (n) => `Due depuis ${n} h`,
    duePastDays: (n) => `Due depuis ${n} j`,
    dueInHours: (n) => `dans ${n} h`,
    dueInDays: (n) => `dans ${n} j`,
    streakLine: (n) => `🔥 ${n} jours d’affilée`,
    gapLeft: (n, unit) => `encore ${n} ${unit}`,
    dueBadge: (n) => `${n} à réviser`,
    heatFoot: (a, b) => `${a} jours actifs sur 12 semaines · ${b} actions`,
    dueCount: (n) => `${n} à réviser`,
    itemCount: (n) => `${n}`,
    wrongLine: (c, due) => `Erreur ${c}× · ${due}`,
    submitCount: (n) => `${n} soumissions`,
    roundPos: (i, total) => `Question ${i} / ${total}`,
    roundPass: (n) => `${n} validées cette série`,
    accuracy: (p) => `Précision ${p} %`,
    certGap: (a, b) => `${a} leçons + ${b} examens restants`,
    certChapters: (t, cur) => `Terminer les ${t} leçons (actuellement ${cur})`,
    certExams: (need, got, total) => `Réussir au moins ${need} examens (actuellement ${got} sur ${total})`,
    poolCount: (n) => `${n} questions disponibles`
  },
  es: {
    dueSoon: () => 'Cuando quieras',
    dueNow: () => 'Para repasar ahora',
    duePastHours: (n) => `Pendiente desde hace ${n} h`,
    duePastDays: (n) => `Pendiente desde hace ${n} d`,
    dueInHours: (n) => `en ${n} h`,
    dueInDays: (n) => `en ${n} d`,
    streakLine: (n) => `🔥 ${n} días seguidos`,
    gapLeft: (n, unit) => `faltan ${n} ${unit}`,
    dueBadge: (n) => `${n} por repasar`,
    heatFoot: (a, b) => `${a} días activos en 12 semanas · ${b} acciones`,
    dueCount: (n) => `${n} por repasar`,
    itemCount: (n) => `${n}`,
    wrongLine: (c, due) => `Fallada ${c}× · ${due}`,
    submitCount: (n) => `${n} envíos`,
    roundPos: (i, total) => `Pregunta ${i} / ${total}`,
    roundPass: (n) => `${n} superadas en esta ronda`,
    accuracy: (p) => `Precisión ${p}%`,
    certGap: (a, b) => `faltan ${a} lecciones + ${b} exámenes`,
    certChapters: (t, cur) => `Completar las ${t} lecciones (ahora ${cur})`,
    certExams: (need, got, total) => `Aprobar al menos ${need} exámenes (ahora ${got} de ${total})`,
    poolCount: (n) => `${n} preguntas disponibles`
  },
  yue: {
    dueSoon: () => '隨時',
    dueNow: () => '啱啱到期',
    duePastHours: (n) => `${n} 個鐘前到期`,
    duePastDays: (n) => `${n} 日前到期`,
    dueInHours: (n) => `${n} 個鐘後`,
    dueInDays: (n) => `${n} 日後`,
    streakLine: (n) => `🔥 連續 ${n} 日`,
    gapLeft: (n, unit) => `仲差 ${n} ${unit}`,
    dueBadge: (n) => `待複習 ${n}`,
    heatFoot: (a, b) => `最近 12 個星期有 ${a} 日喺度學，累計 ${b} 次操作`,
    dueCount: (n) => `${n} 道到期`,
    itemCount: (n) => `${n} 道`,
    wrongLine: (c, due) => `錯 ${c} 次 · ${due}`,
    submitCount: (n) => `${n} 次提交`,
    roundPos: (i, total) => `第 ${i} / ${total} 題`,
    roundPass: (n) => `本輪通過 ${n}`,
    accuracy: (p) => `正確率 ${p}%`,
    certGap: (a, b) => `仲差 ${a} 節 + ${b} 張試卷`,
    certChapters: (t, cur) => `全部 ${t} 節課程通關（而家 ${cur} 節）`,
    certExams: (need, got, total) => `最少 ${need} 套試卷通過（而家 ${got} 套，共 ${total} 套）`,
    poolCount: (n) => `可抽題庫 ${n} 道`
  }
};

export function tn(name, ...args) {
  const table = NUM_TEMPLATES[getLang()] || NUM_TEMPLATES.zh;
  const fn = table[name] || NUM_TEMPLATES.zh[name];
  return typeof fn === 'function' ? fn(...args) : '';
}

export function t(text) {
  if (!dict || !text) return text;
  const key = plain(text);
  const dyn = dynamicText(key);
  if (dyn) return dyn;
  if (!key || !CJK.test(key)) return text;
  return lookup(key) || text;
}

function localizeNode(node) {
  if (!dict || !node || node.nodeType !== 3) return false;
  const raw = node.nodeValue;
  if (!raw || !CJK.test(raw)) return false;
  if (node.__i18nSeen === raw) return false;
  const lead = raw.match(/^\s*/)[0];
  const trail = raw.match(/\s*$/)[0];
  const core = raw.slice(lead.length, raw.length - trail.length);
  // 粤语考试页的题号/题目名可能先由 t() 生成繁体，二次本地化不应再记为缺词。
  if (current === 'yue' && (/^第 \d+ 題$/.test(plain(core)) || /^(?:(?:爬蟲|數據|Pygame) )?\d{2} · .+/.test(plain(core)))) {
    node.__i18nSeen = raw;
    return false;
  }
  const dyn = dynamicText(plain(core));
  if (dyn && dyn !== plain(core)) {
    node.nodeValue = lead + dyn + trail;
    node.__i18nSeen = node.nodeValue;
    return true;
  }
  const next = lookup(plain(core));
  if (!next) {
    if (!window.__i18nMissing) window.__i18nMissing = new Set();
    if (plain(core).length < 400) window.__i18nMissing.add(plain(core));
    return false;
  }
  if (next === core) return false;
  let val = lead + next + trail;
  if (current !== 'zh' && current !== 'yue') {
    const prev = node.previousSibling;
    const isLatinStart = /^[A-Za-zÀ-ÿ0-9‘“¿¡]/u.test(next);
    if (prev && prev.nodeType === 1 && isLatinStart && !lead) val = ' ' + val;
    const nxt = node.nextSibling;
    const isLatinEnd = /[A-Za-zÀ-ÿ0-9.,;:!?…»”’]$/u.test(next);
    if (nxt && nxt.nodeType === 1 && isLatinEnd && !trail) val = val + ' ';
  }
  node.nodeValue = val;
  node.__i18nSeen = val;
  return true;
}

function localizeAttrs(el) {
  if (!dict) return;
  for (const name of ATTRS) {
    const val = el.getAttribute && el.getAttribute(name);
    if (!val || !CJK.test(val)) continue;
    const key = plain(val);
    const next = dynamicText(key) || lookup(key);
    if (next && next !== val) el.setAttribute(name, next);
  }
}

function skipped(el) {
  if (!el || el.nodeType !== 1) return true;
  if (SKIP_TAGS.has(el.tagName)) return true;
  for (const c of SKIP_CLASSES) if (el.classList && el.classList.contains(c)) return true;
  return false;
}

export function localizeDOM(root) {
  if (!dict || !root) return;
  // TreeWalker 不会访问根节点本身；动态改写的属性往往正好落在根节点上（如 #hp-num.title），
  // 因此必须先单独处理根的属性，再决定是否跳过它的文本内容。
  if (root.nodeType === 1) {
    localizeAttrs(root);
    if (skipped(root)) return;
  }
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT, {
    acceptNode(node) {
      if (node.nodeType === 1) {
        // 跳过 TEXTAREA / INPUT / PRE 等的文本，但它们的 placeholder、aria-label 仍应本地化
        localizeAttrs(node);
        if (skipped(node)) return NodeFilter.FILTER_REJECT;
        return NodeFilter.FILTER_SKIP;
      }
      return NodeFilter.FILTER_ACCEPT;
    },
  });
  while (walker.nextNode()) localizeNode(walker.currentNode);
}

function localizeTitle() {
  if (!dict) return;
  const key = plain(document.title);
  const dyn = dynamicText(key);
  if (dyn) { document.title = dyn; return; }
  const next = lookup(key);
  if (next) document.title = next;
}

let pending = new Set();
let scheduled = false;
function schedule(root) {
  pending.add(root || document.body);
  if (scheduled) return;
  scheduled = true;
  requestAnimationFrame(() => {
    scheduled = false;
    const roots = [...pending];
    pending.clear();
    roots.forEach(r => localizeDOM(r));
    localizeTitle();
  });
}

export function setupLocalizer() {
  localizeDOM(document.body);
  localizeTitle();
  const mo = new MutationObserver(muts => {
    for (const m of muts) {
      if (m.type === 'characterData') {
        if (!skipped(m.target.parentElement)) schedule(m.target.parentElement || document.body);
      } else if (m.type === 'attributes') {
        // 标题、aria-label、placeholder 等属性会被页面逻辑动态改写，必须单独监听；
        // 只监听本地化涉及的属性，避免把 Pyodide 运行输出等无关属性变成噪声。
        if (!skipped(m.target)) schedule(m.target);
      } else {
        for (const n of m.addedNodes) {
          if (n.nodeType === 1 && !skipped(n)) schedule(n);
          else if (n.nodeType === 3) schedule(n.parentElement || document.body);
        }
      }
    }
  });
  mo.observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS });
  observer = mo;
}

export function applyMeta() {
  const cfg = LANGS[current];
  document.documentElement.lang = cfg.html;
  document.documentElement.dataset.lang = current;
  const og = document.querySelector('meta[property="og:locale"]');
  if (og) og.setAttribute('content', cfg.locale);
  const desc = document.querySelector('meta[name="description"]');
  if (desc) {
    const next = dict && dict[plain(desc.getAttribute('content'))];
    if (next) desc.setAttribute('content', next);
  }
  const ogTitle = document.querySelector('meta[property="og:title"]');
  if (ogTitle) {
    const next = dict && dict[plain(ogTitle.getAttribute('content'))];
    if (next) ogTitle.setAttribute('content', next);
  }
  const ogDesc = document.querySelector('meta[property="og:description"]');
  if (ogDesc) {
    const next = dict && dict[plain(ogDesc.getAttribute('content'))];
    if (next) ogDesc.setAttribute('content', next);
  }
  const apple = document.querySelector('meta[name="apple-mobile-web-app-title"]');
  if (apple) {
    const next = dict && dict[plain(apple.getAttribute('content'))];
    if (next) apple.setAttribute('content', next);
  }
}

export function languageHref(lang) {
  const u = new URL(location.href);
  if (lang === 'zh') u.searchParams.delete('lang');
  else u.searchParams.set('lang', lang);
  return u.pathname + u.search + u.hash;
}

export function bindLanguageSelect(el) {
  if (!el) return;
  el.value = current;
  el.addEventListener('change', () => {
    const lang = el.value;
    try { localStorage.setItem('pycourse.lang', lang); } catch (_) {}
    location.href = languageHref(lang);
  });
}

export async function initI18n() {
  current = pickLang();
  if (current !== 'zh') {
    const wanted = current;
    try {
      const mod = await import(`../i18n/${wanted}.js`);
      dict = mod.default || mod;
    } catch (e) {
      // 语言包缺失或被网络拦截时不能让整站白屏：回退中文，至少保证课程可继续使用
      // 语言代码来自 URL/本地存储，用参数化输出而不是拼进格式串
      console.warn('语言包加载失败，已回退中文：%s', wanted, e);
      current = 'zh';
      dict = null;
    }
  }
  applyMeta();
  bindLanguageSelect(document.getElementById('lang-select'));
  return current;
}

export function getLang() { return current; }
