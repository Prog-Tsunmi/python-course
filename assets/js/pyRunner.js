// Pyodide 运行器：在浏览器里本地执行 Python，并用「隐藏判题脚本」自动判分
// 真正执行放在 Web Worker 里：死循环/超长计算可以直接 terminate 掉，不会把整个页面卡死
const VERSION = 'v0.26.4';
// jsDelivr 有多个接入节点，国内网络下速度差别很大：按顺序试，先用能通的
const BASES = [
  `https://gcore.jsdelivr.net/pyodide/${VERSION}/full/`,
  `https://testingcf.jsdelivr.net/pyodide/${VERSION}/full/`,
  `https://cdn.jsdelivr.net/pyodide/${VERSION}/full/`,
];

const RUN_TIMEOUT_MS = 30000;
const PKG_TIMEOUT_MS = 90000;
const BOOT_TIMEOUT_MS = 90000;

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

/* ============================== Worker 生命周期 ============================== */

let worker = null;
let ready = false;
let readyPromise = null;
let readyResolve = null;
let readyReject = null;
let readyTimer = null;
let seq = 0;
const pending = new Map();
let execQueue = Promise.resolve();

function resetWorker(reason) {
  ready = false;
  if (readyTimer) clearTimeout(readyTimer);
  readyTimer = null;
  readyResolve = null;
  if (readyReject) {
    try { readyReject(reason instanceof Error ? reason : new Error(String(reason || 'Python 运行环境已重置'))); } catch (e) {}
  }
  readyReject = null;
  readyPromise = null;
  if (worker) {
    try { worker.terminate(); } catch (e) {}
  }
  worker = null;
  for (const { reject, timer } of pending.values()) {
    clearTimeout(timer);
    try { reject(new Error('Python 运行环境已重置，请重试')); } catch (e) {}
  }
  pending.clear();
}

function handleMessage(e) {
  const msg = e.data || {};
  if (msg.type === 'status') {
    statusCb(msg.s, msg.pkg);
    return;
  }
  if (msg.type === 'error' && !msg.id) {
    const err = new Error(msg.message || 'Python 运行环境加载失败');
    resetWorker(err);
    statusCb('error');
    return;
  }
  if (msg.type === 'ready') {
    ready = true;
    if (readyTimer) clearTimeout(readyTimer);
    readyTimer = null;
    if (readyResolve) {
      const fn = readyResolve;
      readyResolve = null;
      readyPromise = null;
      readyReject = null;
      fn();
    }
    statusCb('ready');
    return;
  }
  const item = pending.get(msg.id);
  if (!item) return;
  pending.delete(msg.id);
  clearTimeout(item.timer);
  if (msg.type === 'result') item.resolve(msg.result);
  else item.reject(new Error(msg.message || 'Python Worker 执行失败'));
}

function bootWorker() {
  worker = new Worker(new URL('./pyWorker.js', import.meta.url));
  worker.addEventListener('message', handleMessage);
  worker.addEventListener('error', (e) => {
    const err = new Error('Python Worker 出错：' + (e.message || '未知错误'));
    resetWorker(err);
    statusCb('error');
  });
  statusCb('boot');
  worker.postMessage({ type: 'init', harness: HARNESS, bases: BASES, version: VERSION });
  readyPromise = new Promise((resolve, reject) => {
    readyResolve = resolve;
    readyReject = reject;
  });
  readyTimer = setTimeout(() => {
    resetWorker(new Error('Python 运行环境加载超时，请检查网络'));
  }, BOOT_TIMEOUT_MS);
}

function ensureWorker() {
  if (worker && ready) return Promise.resolve(worker);
  if (worker && readyPromise) return readyPromise;
  bootWorker();
  return readyPromise;
}

function callWorker(payload, timeoutMs, timeoutMessage) {
  return ensureWorker().then(w => {
    if (!w) throw new Error('Python 运行环境不可用');
    const id = ++seq;
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        pending.delete(id);
        resetWorker(new Error(timeoutMessage));
        statusCb('error');
        reject(new Error(timeoutMessage));
      }, timeoutMs);
      pending.set(id, { resolve, reject, timer });
      w.postMessage({ ...payload, id });
    });
  });
}

/* ============================== 对外 API ============================== */

export async function ensurePackages(packages = []) {
  const names = [...new Set(packages || [])];
  if (!names.length) return;
  await ensureWorker();
  await callWorker({ type: 'packages', packages: names }, PKG_TIMEOUT_MS, '依赖库加载超时，请检查网络后重试');
}

export function execute(source, opts = {}) {
  const job = execQueue.then(() => executeExclusive(source, opts));
  execQueue = job.then(() => {}, () => {});
  return job;
}

async function executeExclusive(source, opts = {}) {
  await ensureWorker();
  const result = await callWorker({
    type: 'run',
    source,
    tests: opts.tests || '',
    packages: opts.packages || [],
  }, RUN_TIMEOUT_MS, '运行超过 30 秒，已强制停止；请检查代码里是否有死循环或超长计算');
  return result;
}

export function isReady() { return ready; }

/** 首页预热：把 Pyodide 和 Worker 提前启动好，用户点「运行」时更快 */
export function warmup() {
  ensureWorker().catch(() => {});
}
