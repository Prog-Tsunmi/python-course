/* 小白学 Python · 离线 Service Worker
   缓存站点外壳，并按需缓存 Pyodide 核心运行时与课程依赖。
   稳定版默认注册本文件，提供完整的离线课程与 Python 运行环境。 */
const CACHE = 'pycourse-v1.9.2';
const PY_VERSION = 'v0.26.4';
const PY_BASE = `https://gcore.jsdelivr.net/pyodide/${PY_VERSION}/full/`;
// Pyodide 只可能来自这三个 CDN 主机；用精确主机名比对，不用字符串包含判断，
// 否则 `evil-jsdelivr.net` 这类域名也会被当成运行时资源。
const PY_HOSTS = new Set(['gcore.jsdelivr.net', 'testingcf.jsdelivr.net', 'cdn.jsdelivr.net']);
function isPyodideUrl(value) {
  try {
    const u = new URL(value, self.location.href);
    return PY_HOSTS.has(u.hostname) && u.pathname.startsWith('/pyodide/');
  } catch (e) {
    return false;
  }
}
const SHELL = [
  './',
  './index.html',
  './manifest.webmanifest',
  './assets/css/style.css',
  './assets/css/mobile.css',
  './assets/js/app.js',
  './assets/js/highlight.js',
  './assets/js/native.js',
  './assets/js/progress.js',
  './assets/js/pyRunner.js',
  './assets/js/pyWorker.js',
  './assets/js/search.js',
  './assets/js/theme-boot.js',
  './assets/js/prefs.js',
  './assets/js/editor.js',
  './assets/js/practice.js',
  './assets/js/i18n.js',
  './assets/js/report.js',
  './assets/i18n/en.js',
  './assets/i18n/fr.js',
  './assets/i18n/es.js',
  './assets/i18n/yue.js',
  './assets/icons/icon-192.svg',
  './assets/icons/icon-512.svg',
  './content/curriculum.js',
  './content/basic.js',
  './content/advanced.js',
  './content/engineering.js',
  './content/crawler.js',
  './content/data.js',
  './content/pygame.js',
  './content/api.js',
  './content/exams.js',
  './assets/search-index.json',
  './LICENSE'
];
const CORE = [
  'pyodide.js',
  'pyodide.asm.js',
  'pyodide.asm.wasm',
  'python_stdlib.zip',
  'pyodide-lock.json'
];
let offlineJob = null;

function absolute(path) {
  return new URL(path, self.registration.scope).toString();
}

async function cacheOne(cache, url) {
  const request = new Request(url, { mode: 'cors', credentials: 'omit' });
  const cached = await cache.match(request);
  if (cached) return cached;
  const response = await fetch(request, { cache: 'reload' });
  if (!response || (!response.ok && response.type !== 'opaque')) {
    throw new Error(`${response ? response.status : 'no response'} ${url}`);
  }
  await cache.put(request, response.clone());
  return response;
}

async function cacheStats() {
  const cache = await caches.open(CACHE);
  const keys = await cache.keys();
  const runtimeCount = keys.filter(key => isPyodideUrl(key.url)).length;
  return { count: keys.length, runtimeCount };
}

async function notifyAll(message) {
  const clients = await self.clients.matchAll({ includeUncontrolled: true, type: 'window' });
  clients.forEach(client => client.postMessage(message));
}

async function collectPackageUrls() {
  const urls = new Set();
  try {
    const lockUrl = PY_BASE + 'pyodide-lock.json';
    const lock = await fetch(lockUrl, { cache: 'reload' }).then(r => {
      if (!r.ok) throw new Error('lock ' + r.status);
      return r.json();
    });
    const packages = lock.packages || {};
    const visited = new Set();
    const visit = (name) => {
      if (!name || visited.has(name)) return;
      visited.add(name);
      const info = packages[name];
      if (!info) return;
      if (info.file_name) urls.add(PY_BASE + info.file_name);
      (info.depends || []).forEach(visit);
    };
    ['pandas', 'beautifulsoup4', 'micropip', 'pygame-ce'].forEach(visit);
  } catch (e) {
    console.warn('读取 Pyodide 依赖清单失败：', e);
  }
  return [...urls];
}

async function precacheOffline() {
  if (offlineJob) return offlineJob;
  offlineJob = (async () => {
    const cache = await caches.open(CACHE);
    const coreUrls = CORE.map(name => PY_BASE + name);
    const packageUrls = await collectPackageUrls();
    const urls = [...new Set([...coreUrls, ...packageUrls])];
    let done = 0;
    let failed = 0;
    await notifyAll({ type: 'OFFLINE_PROGRESS', done, total: urls.length, label: `准备离线包：共 ${urls.length} 个文件` });
    for (const url of urls) {
      try {
        await cacheOne(cache, url);
      } catch (e) {
        failed += 1;
        console.warn('离线缓存失败：', url, e);
      }
      done += 1;
      if (done % 4 === 0 || done === urls.length) {
        await notifyAll({ type: 'OFFLINE_PROGRESS', done, total: urls.length, label: `正在下载离线包 ${done}/${urls.length}` });
      }
    }
    const stats = await cacheStats();
    await notifyAll({
      type: 'OFFLINE_DONE',
      count: stats.count,
      runtimeCount: stats.runtimeCount,
      failed,
      error: failed ? `${failed} 个文件下载失败` : ''
    });
  })().finally(() => { offlineJob = null; });
  return offlineJob;
}

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await Promise.allSettled(SHELL.map(item => cacheOne(cache, absolute(item))));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(key => key.startsWith('pycourse-') && key !== CACHE).map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener('message', event => {
  // 只接受同源页面（本站窗口）发来的消息；跨源 iframe 的 postMessage 一律忽略
  if (event.origin && event.origin !== self.location.origin) return;
  const msg = event.data || {};
  if (msg.type === 'CACHE_STATUS') {
    event.waitUntil((async () => {
      const stats = await cacheStats();
      const payload = { type: 'CACHE_STATUS', count: stats.count, runtimeCount: stats.runtimeCount };
      if (event.source) event.source.postMessage(payload);
      else notifyAll(payload);
    })());
  }
  if (msg.type === 'PRECACHE_OFFLINE') {
    event.waitUntil(precacheOffline());
  }
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);

  if (url.origin === self.location.origin) {
    if (request.mode === 'navigate') {
      event.respondWith((async () => {
        try {
          const fresh = await fetch(request);
          // 先把响应交给页面，再把缓存写入挂到 waitUntil 上；既不拖慢首屏，也保证写入不被提前中断
          if (fresh && fresh.ok) {
            const copy = fresh.clone();
            event.waitUntil((async () => {
              try {
                const cache = await caches.open(CACHE);
                await cache.put(absolute('./index.html'), copy);
              } catch (e) { console.warn('写入页面缓存失败：', e); }
            })());
          }
          return fresh;
        } catch (e) {
          return (await caches.match(absolute('./index.html'))) || (await caches.match(absolute('./'))) || new Response('离线缓存尚未准备好，请联网后重试。', {
            status: 503,
            headers: { 'Content-Type': 'text/plain; charset=utf-8' }
          });
        }
      })());
      return;
    }
    if (url.pathname.endsWith('/sw.js')) return;
    event.respondWith((async () => {
      const cached = await caches.match(request);
      const network = fetch(request).then(async response => {
        if (response && response.ok) {
          try {
            const cache = await caches.open(CACHE);
            await cache.put(request, response.clone());
          } catch (e) { console.warn('写入资源缓存失败：', e); }
        }
        return response;
      }).catch(() => null);
      if (cached) {
        event.waitUntil(network);
        return cached;
      }
      return (await network) || new Response('资源尚未缓存', { status: 503 });
    })());
    return;
  }

  if (isPyodideUrl(url.href)) {
    event.respondWith((async () => {
      const cached = await caches.match(request);
      if (cached) return cached;
      try {
        const response = await fetch(request);
        if (response && (response.ok || response.type === 'opaque')) {
          const cache = await caches.open(CACHE);
          cache.put(request, response.clone()).catch(() => {});
        }
        return response;
      } catch (e) {
        return new Response('Pyodide 资源未缓存，联网后重试', { status: 503 });
      }
    })());
  }
});
