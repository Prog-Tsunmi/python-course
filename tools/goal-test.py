import asyncio, json, time
from playwright.async_api import async_playwright

BASE = "http://127.0.0.1:8123/"
ok, bad = 0, []

def check(name, cond, extra=""):
    global ok
    if cond:
        ok += 1; print(f"PASS {name}" + (f" · {extra}" if extra else ""))
    else:
        bad.append(name); print(f"FAIL {name}" + (f" · {extra}" if extra else ""))

def day(offset):
    d = time.localtime(time.time() + offset * 86400)
    return time.strftime("%Y-%m-%d", d)

SEED = {"v":3,"mode":"free","free":True,"done":{"basic00-t1":True},
        "activity":{day(-2):{"passes":2,"runs":1,"fails":0,"minutes":12},
                    day(-1):{"passes":1,"runs":0,"fails":0,"minutes":8}}}

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/local/bin/chromium", args=["--no-sandbox"])
        ctx = await b.new_context(viewport={"width": 1366, "height": 900})
        await ctx.add_init_script("if(!localStorage.getItem('pycourse.progress.v1')) localStorage.setItem('pycourse.progress.v1', %s);" % json.dumps(json.dumps(SEED)))
        page = await ctx.new_page()
        errors = []
        page.on("pageerror", lambda e: errors.append(str(e)[:200]))
        await page.goto(BASE, wait_until="domcontentloaded")
        await page.wait_for_timeout(800)

        strip = page.locator(".goal-strip")
        check("首页有每日目标条", await strip.count() == 1)
        txt = await strip.inner_text()
        check("目标条显示今日进度", "/" in txt.replace(" ", ""), txt.replace("\n"," ")[:60])
        check("目标条显示连续天数", "连续" in txt or "🔥" in txt, txt.replace("\n"," ")[:60])

        # streak 计算：昨天+前天有活动，今天没活动 → 连续 2 天
        st = await page.evaluate("""async ()=>{const m=await import('/assets/js/progress.js');
            const p=m.progress||m.default; return {streak:p.streak?p.streak():null, best:p.streakBest?p.streakBest():null, today:p.todayStats?p.todayStats():null};}""")
        check("连续天数为 2", st["streak"] == 2, str(st["streak"]))
        check("今日统计为 0", st["today"] and st["today"].get("passes") == 0, json.dumps(st["today"], ensure_ascii=False))
        check("历史最长连续 >= 2", (st["best"] or 0) >= 2, str(st["best"]))

        # 今天记录一次活动 → 连续 3 天
        await page.goto(BASE + "#/lesson/basic00", wait_until="domcontentloaded")
        await page.wait_for_timeout(700)
        await page.evaluate("""async ()=>{const m=await import('/assets/js/progress.js');const p=m.progress||m.default;p.recordActivity('pass');}""")
        st2 = await page.evaluate("""async ()=>{const m=await import('/assets/js/progress.js');const p=m.progress||m.default;return p.streak();}""")
        check("今日活动后连续 3 天", st2 == 3, str(st2))

        # 学习分钟累计
        await page.evaluate("""async ()=>{const m=await import('/assets/js/progress.js');const p=m.progress||m.default;p.addStudyMinutes(4);}""")
        mins = await page.evaluate("""async ()=>{const m=await import('/assets/js/progress.js');const p=m.progress||m.default;return p.todayStats().minutes;}""")
        check("学习分钟累加", mins >= 4, str(mins))

        # 目标达成：改成 5 题 + 已完成 1 题 → 未达标；再记录 4 次通过 → 达标
        await page.click("#prefs-trigger"); await page.wait_for_timeout(250)
        await page.click("[data-prefs-goaltype='tasks']"); await page.wait_for_timeout(200)
        await page.click("[data-prefs-goalvalue='5']"); await page.wait_for_timeout(200)
        await page.keyboard.press("Escape")
        await page.goto(BASE + "#/", wait_until="domcontentloaded")
        await page.reload(wait_until="domcontentloaded"); await page.wait_for_timeout(800)
        strip_txt = await page.locator(".goal-strip").inner_text()
        check("目标改为 5 题后显示 /5", "/5" in strip_txt.replace(" ", ""), strip_txt.replace("\n"," ")[:60])
        await page.evaluate("""async ()=>{const m=await import('/assets/js/progress.js');const p=m.progress||m.default;
            for(let i=0;i<5;i++) p.recordActivity('pass');}""")
        await page.wait_for_timeout(600)
        await page.goto(BASE + "#/", wait_until="domcontentloaded")
        await page.reload(wait_until="domcontentloaded"); await page.wait_for_timeout(700)
        strip2 = await page.locator(".goal-strip").inner_text()
        check("达标后出现达成标记", "达成" in strip2 or "✓" in strip2, strip2.replace("\n"," ")[:60])

        # 分钟目标
        await page.evaluate("""()=>{const p=JSON.parse(localStorage.getItem('pycourse.prefs')||'{}');p.goal={type:'minutes',value:10};localStorage.setItem('pycourse.prefs',JSON.stringify(p));}""")
        await page.goto(BASE + "#/stats", wait_until="domcontentloaded")
        await page.reload(wait_until="domcontentloaded"); await page.wait_for_timeout(800)
        await page.goto(BASE + "#/", wait_until="domcontentloaded")
        await page.reload(wait_until="domcontentloaded"); await page.wait_for_timeout(800)
        check("首页显示分钟目标", "分钟" in await page.locator(".goal-strip").inner_text())

        # 热力图
        await page.goto(BASE + "#/stats", wait_until="domcontentloaded")
        await page.reload(wait_until="domcontentloaded"); await page.wait_for_timeout(900)
        cells = await page.locator(".heatmap i[data-heat]").count()
        check("热力图 84 格", cells == 84, f"{cells} 格")
        lv = await page.evaluate("()=>[...document.querySelectorAll('.heatmap i[data-heat]')].map(c=>c.className).join(',')")
        check("热力图有分级着色", "lv-0" in lv and any(f"lv-{i}" in lv for i in (1,2,3,4)), lv[:80])

        check("无 JS 报错", not errors, "; ".join(errors[:3]))
        await b.close()
    print(f"\n{ok} passed, {len(bad)} failed")
    if bad:
        print("FAILED:", ", ".join(bad)); raise SystemExit(1)

asyncio.run(main())
