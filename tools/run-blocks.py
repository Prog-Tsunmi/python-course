import json, time
from playwright.sync_api import sync_playwright
blocks = json.load(open('/tmp/blocks.json', encoding='utf-8'))
with sync_playwright() as p:
    ctx = p.chromium.launch_persistent_context('/tmp/pwprofile', executable_path='/usr/local/bin/chromium', args=['--no-sandbox'])
    pg = ctx.pages[0]
    pg.goto('http://127.0.0.1:8123/', wait_until='domcontentloaded')
    results = pg.evaluate("""async (blocks) => {
      const m = await import('./assets/js/pyRunner.js');
      const out = [];
      for (const b of blocks) {
        const t0 = performance.now();
        const r = await m.execute(b.code, { packages: b.pkgs });
        out.push({ch: b.ch, cap: b.cap, status: r.status, msg: (r.message||'').slice(0,200), ms: Math.round(performance.now()-t0)});
      }
      return out;
    }""", blocks)
    bad = [r for r in results if r['status'] != 'ok']
    print('总块数', len(results), '出错', len(bad))
    for r in bad:
        print(f"[{r['ch']}] {r['cap']} -> {r['status']} {r['msg']}")
    print('累计耗时 %.0fs' % (sum(r['ms'] for r in results)/1000))
    ctx.close()
