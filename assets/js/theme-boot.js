/* 首屏主题引导：在样式表之前同步执行，避免浅色用户看到一帧深色。
   逻辑与 prefs.js 的 resolvedTheme 保持一致，这里刻意精简、不引入模块。 */
(function () {
  var theme = 'dark';
  try {
    var raw = localStorage.getItem('pycourse.prefs');
    var p = raw ? JSON.parse(raw) : null;
    var mode = p && p.theme;
    if (mode === 'light' || mode === 'dark') theme = mode;
    else if (mode === 'auto' && window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches) theme = 'light';
    if (p) {
      if ([15, 16, 18].indexOf(Number(p.fontSize)) >= 0) document.documentElement.dataset.fontSize = String(Number(p.fontSize));
      if (p.lineHeight === 'compact' || p.lineHeight === 'normal' || p.lineHeight === 'loose') document.documentElement.dataset.lineHeight = p.lineHeight;
    }
  } catch (e) { /* 隐私模式或数据损坏时退回默认深色 */ }
  document.documentElement.dataset.theme = theme;
})();