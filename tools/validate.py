import json, io, os, sys, contextlib, ast, asyncio, inspect
os.environ.setdefault('PYGAME_HIDE_SUPPORT_PROMPT', '1')

tasks = json.load(open('.tmp/tasks.json', encoding='utf-8'))

def norm(s):
    lines = [l.rstrip() for l in str(s).replace('\r','').split('\n')]
    return '\n'.join(lines).strip('\n')

async def _exec(code, g, fname):
    c = compile(code, fname, 'exec', flags=ast.PyCF_ALLOW_TOP_LEVEL_AWAIT)
    r = eval(c, g, g)
    if inspect.isawaitable(r):
        await r

def run_task(t):
    g = {'__name__': '__main__'}
    buf = io.StringIO()
    real = sys.stdout
    class Tee:
        def write(self, s):
            buf.write(s); return real.write(s)
        def flush(self): real.flush()
    sys.stdout = Tee()
    try:
        try:
            asyncio.run(_exec(t['solution'], g, '<sol>'))
        except BaseException as e:
            return False, 'solution_error: %s: %s' % (type(e).__name__, e), ''
        g['out_text'] = buf.getvalue()
        if t['mode'] == 'output':
            got, want = norm(g['out_text']), norm(t['expect'])
            return (got == want), ('ok' if got == want else 'output_mismatch'), ('want=%r got=%r' % (want, got))
        if t['tests']:
            try:
                asyncio.run(_exec(t['tests'], g, '<tests>'))
            except AssertionError as e:
                return False, 'assert: %s' % (e or ''), buf.getvalue()
            except BaseException as e:
                return False, 'test_error: %s: %s' % (type(e).__name__, e), buf.getvalue()
        return True, 'ok', buf.getvalue()
    finally:
        sys.stdout = real

fails = []
for t in tasks:
    ok, why, info = run_task(t)
    if not ok:
        fails.append((t['id'], why, info))

print('total %d, passed %d, failed %d' % (len(tasks), len(tasks)-len(fails), len(fails)))
for tid, why, info in fails:
    print('---', tid, '|', why, '|', (info or '')[:300].replace('\n',' / '))
