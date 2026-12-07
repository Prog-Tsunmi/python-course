(function () {
  let initialized = false;

  function init() {
    if (initialized) return;
    const cap = window.Capacitor;
    if (!cap || typeof cap.isNativePlatform !== 'function' || !cap.isNativePlatform()) return;
    initialized = true;

    function toast(message) {
      const el = document.getElementById('toast');
      if (!el) return;
      el.textContent = message;
      el.className = 'toast show';
      setTimeout(() => { el.className = 'toast'; }, 3200);
    }

    function plugins() {
      return (cap.Plugins && cap.Plugins.Filesystem && cap.Plugins.Share) ? cap.Plugins : null;
    }

    async function exportProgress(event) {
      const p = plugins();
      if (!p) return;
      event.preventDefault();
      event.stopPropagation();
      event.stopImmediatePropagation();

      let snapshot;
      try {
        snapshot = JSON.parse(localStorage.getItem('pycourse.progress.v1') || '{}');
      } catch (e) {
        toast('进度数据读取失败，请重试');
        return;
      }

      const hasData = ['done', 'task', 'drafts', 'notes', 'wrong', 'exams']
        .some(key => snapshot[key] && typeof snapshot[key] === 'object' && Object.keys(snapshot[key]).length);
      if (!hasData) {
        toast('还没有可导出的学习进度');
        return;
      }

      const date = new Date();
      const pad = n => String(n).padStart(2, '0');
      const filename = `xiaobai-python-progress-${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}.json`;
      const payload = {
        app: 'xiaobai-python-course',
        kind: 'progress',
        v: 2,
        exportedAt: date.toISOString(),
        site: location.origin + location.pathname,
        progress: snapshot
      };

      try {
        await p.Filesystem.writeFile({
          path: filename,
          data: JSON.stringify(payload, null, 2),
          directory: 'CACHE',
          encoding: 'utf8'
        });
        const { uri } = await p.Filesystem.getUri({ path: filename, directory: 'CACHE' });
        await p.Share.share({
          title: '学习进度备份',
          text: '小白学 Python 学习进度备份',
          url: uri,
          dialogTitle: '保存或分享进度备份'
        });
        toast('已导出学习进度备份');
      } catch (e) {
        console.warn('native export failed', e);
        toast('导出失败，请重试或改用浏览器版导出');
      }
    }

    // 捕获阶段接管「导出进度」，避免 Android WebView 不支持 Blob 下载。
    document.addEventListener('click', event => {
      const button = event.target.closest && event.target.closest('[data-act="export-progress"]');
      if (button) exportProgress(event);
    }, true);

    const app = cap.Plugins && cap.Plugins.App;
    if (app && typeof app.addListener === 'function') {
      app.addListener('backButton', ({ canGoBack } = {}) => {
        const hash = location.hash || '';
        if (canGoBack || (hash && hash !== '#/' && hash !== '#')) history.back();
        else if (typeof app.exitApp === 'function') app.exitApp();
      });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }
  // Capacitor 的桥接脚本在个别 WebView 上可能晚于页面脚本注入，补一次探测。
  setTimeout(init, 1500);
})();
