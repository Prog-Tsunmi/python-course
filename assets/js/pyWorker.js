// Web Worker：真正执行 Pyodide。主线程可以在 30 秒后直接 terminate 这个 Worker，
// 所以 `while True: pass` 之类死循环不会再冻结整个页面。
let HARNESS = '';
let bases = [];
let indexURL = '';
let py = null;
let pyPromise = null;
const loadedPkgs = new Set();
const pkgLoads = new Map();
let chain = Promise.resolve();

function post(msg) { self.postMessage(msg); }
function status(s, pkg) { post({ type: 'status', s, pkg }); }

// 主线程传进来的 CDN 基址必须先过白名单，避免消息被篡改后 importScripts 拉到任意脚本。
const PY_HOSTS = new Set(['gcore.jsdelivr.net', 'testingcf.jsdelivr.net', 'cdn.jsdelivr.net']);
function safeBase(value) {
  try {
    const u = new URL(String(value), self.location.href);
    if (u.protocol !== 'https:') return null;
    if (!PY_HOSTS.has(u.hostname)) return null;
    if (!u.pathname.startsWith('/pyodide/')) return null;
    return u.href.endsWith('/') ? u.href : u.href + '/';
  } catch (e) {
    return null;
  }
}

function loadRuntime() {
  let lastErr = null;
  for (const raw of bases) {
    const base = safeBase(raw);
    if (!base) continue;
    try {
      importScripts(base + 'pyodide.js');
      indexURL = base;
      return;
    } catch (e) {
      lastErr = e;
    }
  }
  throw lastErr || new Error('所有 Pyodide CDN 节点都不可用');
}

async function ensurePy() {
  if (py) return py;
  if (pyPromise) return pyPromise;
  pyPromise = (async () => {
    status('boot');
    loadRuntime();
    if (!self.loadPyodide) throw new Error('Pyodide 脚本没有正确加载');
    py = await self.loadPyodide({ indexURL });
    post({ type: 'ready' });
    status('ready');
    return py;
  })();
  try {
    return await pyPromise;
  } catch (e) {
    pyPromise = null;
    throw e;
  }
}

async function ensurePackages(packages = []) {
  const p = await ensurePy();
  for (const name of packages) {
    if (loadedPkgs.has(name)) continue;
    let loading = pkgLoads.get(name);
    if (!loading) {
      status('pkg', name);
      loading = (async () => {
        try {
          await p.loadPackage(name, { messageCallback: () => {} });
        } catch (err) {
          status('pkg', name + '（改用 micropip）');
          await p.loadPackage('micropip', { messageCallback: () => {} });
          const micropip = p.pyimport('micropip');
          await micropip.install(name);
        }
        loadedPkgs.add(name);
      })().finally(() => pkgLoads.delete(name));
      pkgLoads.set(name, loading);
    }
    await loading;
  }
  status('ready');
}

function cleanStderr(text) {
  // pandas 在 Pyodide 里加载时会直接往 stderr 打一段 pyarrow 弃用警告，与课程无关
  return text.replace(
    /^.*DeprecationWarning:[^\n]*\nPyarrow will become a required dependency[\s\S]*?issues\/54466\s*\n?/gm, ''
  );
}

async function handleRun(msg) {
  await ensurePy();
  await ensurePackages(msg.packages || []);
  status('ready');

  const outChunks = [];
  const errChunks = [];
  py.setStdout({ batched: (s) => { if (s) outChunks.push(s); } });
  py.setStderr({ batched: (s) => {
    if (!s) return;
    errChunks.push(/\n$/.test(s) ? s : s + '\n');
  } });

  py.globals.set('__SRC__', msg.source || '');
  py.globals.set('__TSTS__', msg.tests || '');

  try {
    await py.runPythonAsync(HARNESS);
  } catch (e) {
    post({
      type: 'result',
      id: msg.id,
      result: {
        status: 'error',
        message: '执行环境异常：' + (e && e.message ? e.message : String(e)),
        line: 0,
        output: cleanStderr(errChunks.join('')),
      },
    });
    return;
  }

  const text = outChunks.join('');
  const idx = text.lastIndexOf('__PYRESULT__');
  if (idx === -1) {
    post({
      type: 'result',
      id: msg.id,
      result: {
        status: 'error',
        message: '没有得到运行结果（可能是代码被强制中断）',
        line: 0,
        output: cleanStderr(errChunks.join('')),
      },
    });
    return;
  }
  let res = { status: 'error', message: '结果解析失败', line: 0 };
  try {
    res = JSON.parse(text.slice(idx + '__PYRESULT__'.length).trim());
  } catch (e) { /* 保留默认 */ }

  const stdout = typeof res.stdout === 'string' ? res.stdout : '';
  const stderr = cleanStderr(errChunks.join(''));
  let output = stdout;
  if (stderr) output = output ? output.replace(/\n*$/, '\n') + stderr : stderr;
  post({ type: 'result', id: msg.id, result: { ...res, output } });
}

async function handlePackages(msg) {
  await ensurePackages(msg.packages || []);
  post({ type: 'result', id: msg.id, result: { ok: true } });
}

self.onmessage = (e) => {
  // 专用 Worker 只应被自己的创建者（同源页面）投递消息；
  // 除结构校验外再挡住来源不是本 Worker 容器的消息，避免被第三方脚本注入执行请求。
  if (e.source && e.source !== self) return;
  const msg = e.data;
  if (!msg || typeof msg !== 'object') return;
  if (msg.type === 'init') {
    HARNESS = typeof msg.harness === 'string' ? msg.harness : '';
    bases = Array.isArray(msg.bases) ? msg.bases.filter(b => typeof b === 'string') : [];
    ensurePy().catch((err) => {
      post({ type: 'error', message: 'Python 运行环境加载失败：' + (err && err.message ? err.message : err) });
    });
    return;
  }
  if (msg.type !== 'run' && msg.type !== 'packages') return;
  chain = chain.then(() => (msg.type === 'run' ? handleRun(msg) : handlePackages(msg)))
    .catch((err) => post({ type: 'error', id: msg.id, message: err && err.message ? err.message : String(err) }));
};
