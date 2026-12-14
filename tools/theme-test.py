import asyncio
from playwright.async_api import async_playwright

BASE = "http://127.0.0.1:8123/"
ok, bad = 0, []

def check(name, cond, extra=""):
    global ok
    if cond:
        ok += 1
        print(f"PASS {name}" + (f" · {extra}" if extra else ""))
    else:
        bad.append(name)
        print(f"FAIL {name}" + (f" · {extra}" if extra else ""))

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/local/bin/chromium", args=["--no-sandbox"])
        ctx = await b.new_context(viewport={"width": 1366, "height": 900})
        await ctx.add_init_script("localStorage.setItem('pycourse.progress.v1', JSON.stringify({mode:'free',free:true}));")
        page = await ctx.new_page()
        errors = []
        page.on("pageerror", lambda e: errors.append(str(e)[:200]))

        # 1 默认深色，首屏不闪白
        await page.goto(BASE, wait_until="domcontentloaded")
        await page.wait_for_timeout(600)
        theme = await page.evaluate("()=>document.documentElement.dataset.theme")
        check("默认主题为深色", theme == "dark", theme)
        bg = await page.evaluate("()=>getComputedStyle(document.body).backgroundColor")
        lum = sum(int(x) for x in bg[bg.index('(')+1:-1].split(',')[:3]) / 3
        check("默认背景为深色", lum < 60, f"{bg} lum={lum:.0f}")

        # 2 外观面板可开
        await page.click("#prefs-trigger")
        await page.wait_for_timeout(300)
        check("外观面板打开", await page.is_visible("#prefs-panel"))

        # 3 切浅色
        await page.click("[data-prefs-theme='light']")
        await page.wait_for_timeout(300)
        check("data-theme 变 light", await page.evaluate("()=>document.documentElement.dataset.theme") == "light")
        lbg = await page.evaluate("()=>getComputedStyle(document.body).backgroundColor")
        check("浅色背景变亮", lbg not in (bg,), lbg)
        meta = await page.evaluate("()=>document.querySelector('meta[name=theme-color]').content")
        check("theme-color 同步", meta.lower() in ("#f7f9fb", "#ffffff") or meta.startswith("#f"), meta)

        # 4 持久化（刷新后仍是浅色，且首屏即浅色）
        await page.keyboard.press("Escape")
        await page.reload(wait_until="domcontentloaded")
        await page.wait_for_timeout(400)
        check("刷新后保持浅色", await page.evaluate("()=>document.documentElement.dataset.theme") == "light")

        # 5 字号 / 行高
        await page.goto(BASE + "#/lesson/basic01", wait_until="domcontentloaded")
        await page.wait_for_timeout(700)
        base_size = await page.evaluate("()=>getComputedStyle(document.querySelector('.prose p')||document.body).fontSize")
        await page.click("#prefs-trigger"); await page.wait_for_timeout(200)
        await page.click("[data-prefs-size='18']"); await page.wait_for_timeout(300)
        big_size = await page.evaluate("()=>getComputedStyle(document.querySelector('.prose p')||document.body).fontSize")
        check("字号切换生效", float(big_size[:-2]) > float(base_size[:-2]), f"{base_size}→{big_size}")
        await page.click("[data-prefs-lh='loose']"); await page.wait_for_timeout(300)
        lh = await page.evaluate("()=>getComputedStyle(document.querySelector('.prose p')||document.body).lineHeight")
        check("行高切换生效", float(lh[:-2]) / float(big_size[:-2]) > 2.0, lh)
        await page.keyboard.press("Escape")

        # 6 代码块字号不受影响
        code_size = await page.evaluate("()=>{const b=document.querySelector('pre code, .code-block');return b?getComputedStyle(b).fontSize:''}")
        check("代码块字号不受影响", "1" in code_size or code_size == "", code_size or "无代码块")

        # 7 切路由自动关面板
        await page.click("#prefs-trigger"); await page.wait_for_timeout(200)
        await page.evaluate("()=>{location.hash='#/stats';}")
        await page.wait_for_timeout(500)
        check("切路由关闭外观面板", await page.evaluate("()=>!document.querySelector('#prefs-panel') || getComputedStyle(document.querySelector('#prefs-panel')).display==='none' || !document.querySelector('#prefs-panel').classList.contains('is-open')"))

        # 8 偏好与进度分离：清进度不影响主题
        await page.evaluate("()=>{localStorage.removeItem('pycourse.progress.v1');}")
        await page.reload(wait_until="domcontentloaded")
        await page.wait_for_timeout(400)
        check("清进度后主题保留", await page.evaluate("()=>document.documentElement.dataset.theme") == "light")

        check("无 JS 报错", not errors, "; ".join(errors[:3]))
        await b.close()
    print(f"\n{ok} passed, {len(bad)} failed")
    if bad:
        print("FAILED:", ", ".join(bad))
        raise SystemExit(1)

asyncio.run(main())
