#!/usr/bin/env python3
"""代码匹配测试：在浏览器里执行全部可运行示例，并比对页面上的静态参考输出。

前置：
  node tools/dump-blocks.mjs          # 生成 /tmp/blocks.json
  python3 -m http.server 8123         # 在站点根目录
用法：
  python3 tools/check-blocks.py

集合顺序、计时值、logging 时间戳这三类结果本身不稳定，比较时会被规范化；
其余差异视为真实不一致，脚本以非 0 退出。
"""
import json, os, re, sys
from playwright.sync_api import sync_playwright

BASE = os.environ.get('BASE', 'http://127.0.0.1:8123')
BLOCKS = '/tmp/blocks.json'

def canon(s):
    s = (s or '').replace('\r', '')
    s = '\n'.join(line.rstrip() for line in s.split('\n')).strip('\n')
    lines = []
    for line in s.split('\n'):
        # 计时值每次运行都不同
        line = re.sub(r'耗时\s+[0-9x.]+(?:\s*s)?', '耗时 <time> s', line)
        # logging 的时间戳每次运行都不同
        line = re.sub(r'\b\d{2}:\d{2}:\d{2}\b', 'HH:MM:SS', line)
        # 集合的打印顺序不保证；只规范化「整行就是一个集合字面量」的情况
        m = re.match(r'^(\{[^{}]*\})(.*)$', line)
        if m and ':' not in m.group(1):
            items = [x.strip() for x in m.group(1)[1:-1].split(',') if x.strip()]
            if items:
                line = '{' + ', '.join(sorted(items)) + '}' + m.group(2)
        lines.append(line)
    return '\n'.join(lines)

def main():
    if not os.path.exists(BLOCKS):
        sys.exit('缺少 /tmp/blocks.json，请先运行 node tools/dump-blocks.mjs')
    blocks = json.load(open(BLOCKS, encoding='utf-8'))
    with sync_playwright() as p:
        ctx = p.chromium.launch_persistent_context(
            '/tmp/pwprofile', executable_path='/usr/local/bin/chromium', args=['--no-sandbox'])
        page = ctx.pages[0]
        page.goto(BASE + '/', wait_until='domcontentloaded')
        results = page.evaluate("""async (blocks) => {
          const m = await import('./assets/js/pyRunner.js');
          const out = [];
          for (const b of blocks) {
            let r;
            try { r = await m.execute(b.code, { packages: b.pkgs }); }
            catch (e) { r = { status: 'throw', message: String(e), output: '' }; }
            out.push({ ch: b.ch, cap: b.cap, status: r.status,
                       message: r.message || '', output: r.output || '', expect: b.out || '' });
          }
          return out;
        }""", blocks)
        ctx.close()

    bad = [r for r in results if r['status'] != 'ok']
    mismatches = [r for r in results if r['status'] == 'ok' and canon(r['output']) != canon(r['expect'])]

    print(f'示例代码块：{len(results)} 个；执行出错：{len(bad)} 个；输出不一致：{len(mismatches)} 个')
    for r in bad:
        print(f"  [出错] {r['ch']} | {r['cap']} | {r['status']} | {r['message'][:160]}")
    for r in mismatches:
        print(f"  [不一致] {r['ch']} | {r['cap']}")
        print('    --- 静态参考 ---')
        print('\n'.join('    ' + x for x in canon(r['expect']).split('\n')[:12]))
        print('    --- 实际输出 ---')
        print('\n'.join('    ' + x for x in canon(r['output']).split('\n')[:12]))

    failed = len(bad) + len(mismatches)
    print(f'\n{"通过" if not failed else "失败"}：{len(results) - failed}/{len(results)} 个示例与静态输出匹配')
    if failed:
        sys.exit(1)

if __name__ == '__main__':
    main()
