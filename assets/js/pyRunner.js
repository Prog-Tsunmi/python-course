// Pyodide 运行器：在浏览器里本地执行 Python，并用「隐藏判题脚本」自动判分
const VERSION = 'v0.26.4';
// jsDelivr 有多个接入节点，国内网络下速度差别很大：按顺序试，先用能通的
const BASES = [
  `https://gcore.jsdelivr.net/pyodide/${VERSION}/full/`,
  `https://testingcf.jsdelivr.net/pyodide/${VERSION}/full/`,
  `https://cdn.jsdelivr.net/pyodide/${VERSION}/full/`,
];
let BASE = BASES[0];

let pyodide = null;
let booting = null;
const loadedPkgs = new Set();
let statusCb = () => {};

// 统一的执行入口：支持普通代码，也支持顶层 await（async 章节）
// 用户代码与判题代码在同一个全新命名空间里执行，两次运行之间不会串变量
const HARNESS = `
import ast, contextlib, inspect, json, sys, traceback

class __Tee__:
    def __init__(self):
        self.parts = []
    def write(self, s):
        self.parts.append(str(s))
        try:
            _real_stdout.write(s)
        except Exception:
            pass
        return len(s)
    def flush(self):
        try:
            _real_stdout.flush()
        except Exception:
            pass
    def getvalue(self):
        return "".join(self.parts)

async def __py_harness__():
    _g = {"__name__": "__main__"}
    _res = {"status": "ok", "message": "", "line": 0}
    global _real_stdout
    _real_stdout = sys.stdout
    _tee = __Tee__()
    try:
        _code = compile(__SRC__, "<你的代码>", "exec", flags=ast.PyCF_ALLOW_TOP_LEVEL_AWAIT)
        with contextlib.redirect_stdout(_tee):
            _ret = eval(_code, _g)
            if inspect.isawaitable(_ret):
                await _ret
    except BaseException as _e:
        _res["status"] = "error"
        _res["message"] = type(_e).__name__ + ": " + str(_e)
        if isinstance(_e, SyntaxError) and getattr(_e, "lineno", None):
            _res["line"] = _e.lineno
        _tb = _e.__traceback__
        while _tb is not None:
            if _tb.tb_frame.f_code.co_filename == "<你的代码>":
                _res["line"] = _tb.tb_lineno
            _tb = _tb.tb_next
    _g["out_text"] = _tee.getvalue()
    if _res["status"] == "ok" and __TSTS__:
        try:
            _tcode = compile(__TSTS__, "<判题>", "exec", flags=ast.PyCF_ALLOW_TOP_LEVEL_AWAIT)
            _tret = eval(_tcode, _g)
            if inspect.isawaitable(_tret):
                await _tret
            _res["status"] = "pass"
            _res["message"] = "全部检查点通过"
        except AssertionError as _e:
            _res["status"] = "fail"
            _res["message"] = str(_e) or "结果不符合题目要求"
        except BaseException as _e:
            _res["status"] = "fail"
            _res["message"] = "判题脚本遇到 " + type(_e).__name__ + ": " + str(_e)
    _res["stdout"] = _tee.getvalue()
    print("__PYRESULT__" + json.dumps(_res, ensure_ascii=False))

await __py_harness__()
`;

export function setStatusHandler(fn) { statusCb = fn || (() => {}); }

function loadScript(src, timeout = 12000) {
  return new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = src;
    s.async = true;
    const timer = setTimeout(() => { s.remove(); reject(new Error(`加载超时：${src}`)); }, timeout);
    s.onload = () => { clearTimeout(timer); resolve(); };
    s.onerror = () => { clearTimeout(timer); s.remove(); reject(new Error(`无法加载 ${src}`)); };
    document.head.appendChild(s);
  });
}

async function loadRuntime() {
  let lastErr = null;
  for (const base of BASES) {
    try {
      await loadScript(base + 'pyodide.js');
      BASE = base;
      return;
    } catch (e) {
      lastErr = e;
    }
  }
  throw lastErr || new Error('所有 Pyodide CDN 节点都不可用');
}

export async function ensurePyodide() {
  if (pyodide) return pyodide;
  if (booting) return booting;

  booting = (async () => {
    statusCb('boot');
    if (!window.loadPyodide) await loadRuntime();
    const py = await window.loadPyodide({ indexURL: BASE });
    pyodide = py;
    statusCb('ready');
    return py;
  })();

  try {
    return await booting;
  } catch (e) {
    booting = null;
    statusCb('error');
    throw new Error(
      'Python 运行环境加载失败：' + (e && e.message ? e.message : e) +
      '\n常见原因：网络无法访问 jsDelivr（Pyodide 从 CDN 加载），或被公司/校园网拦截。站点会自动尝试 gcore / testingcf / cdn 三个节点。' +
      '\n可以换网络后刷新重试。'
    );
  }
}

export async function ensurePackages(packages = []) {
  const py = await ensurePyodide();
  for (const name of packages) {
    if (loadedPkgs.has(name)) continue;
    statusCb('pkg', name);
    try {
      await py.loadPackage(name, { messageCallback: () => {} });
    } catch (err) {
      // 兜底：Pyodide 自带的包里没有时，用 micropip 从 PyPI 装纯 Python 包
      statusCb('pkg', name + '（改用 micropip）');
      await py.loadPackage('micropip', { messageCallback: () => {} });
      const micropip = py.pyimport('micropip');
      await micropip.install(name);
    }
    loadedPkgs.add(name);
  }
  statusCb('ready');
}

function collectStdout(py) {
  const buf = { chunks: [] };
  py.setStdout({ batched: (s) => buf.chunks.push(s) });
  py.setStderr({ batched: (s) => buf.chunks.push(s) });
  return buf;
}

/**
 * 执行代码
 * @param {string} source 用户代码
 * @param {{tests?: string, packages?: string[]}} opts
 * @returns {{status:'ok'|'error'|'pass'|'fail', message:string, line:number, output:string}}
 */
export async function execute(source, opts = {}) {
  const py = await ensurePyodide();
  await ensurePackages(opts.packages || []);

  py.globals.set('__SRC__', source);
  py.globals.set('__TSTS__', opts.tests || '');

  const buf = collectStdout(py);
  try {
    await py.runPythonAsync(HARNESS);
  } catch (e) {
    return {
      status: 'error',
      message: '执行环境异常：' + (e && e.message ? e.message : String(e)),
      line: 0,
      output: buf.chunks.join('')
    };
  }

  const text = buf.chunks.join('');
  const idx = text.lastIndexOf('__PYRESULT__');
  if (idx === -1) {
    return { status: 'error', message: '没有得到运行结果（可能是代码被强制中断）', line: 0, output: text };
  }
  let res = { status: 'error', message: '结果解析失败', line: 0 };
  try {
    res = JSON.parse(text.slice(idx + '__PYRESULT__'.length).trim());
  } catch (e) { /* 保留默认 */ }
  // 以 tee 捕获的文本为准：Pyodide 的 batched stdout 会丢掉换行
  const output = typeof res.stdout === 'string' ? res.stdout : text.slice(0, idx);
  return { ...res, output };
}

export function isReady() { return !!pyodide; }

/** 首页预热：把 Pyodide 提前下载好，用户点「运行」时更快 */
export function warmup() {
  ensurePyodide().catch(() => {});
}
