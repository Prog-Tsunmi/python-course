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

NOW = int(time.time() * 1000)
OLD = {"v": 2, "mode": "free", "free": True, "wrong": {
    "basic01-t1": {"count": 2, "lastAt": NOW - 86400000, "message": "旧版未解决", "resolved": False},
    "basic02-t1": {"count": 1, "lastAt": NOW - 3*86400000, "message": "旧版已解决", "resolved": True, "resolvedAt": NOW - 2*86400000},
}}

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/local/bin/chromium", args=["--no-sandbox"])
        ctx = await b.new_context(viewport={"width": 1366, "height": 900})
        await ctx.add_init_script("if(!localStorage.getItem('pycourse.progress.v1')) localStorage.setItem('pycourse.progress.v1', %s);" % json.dumps(json.dumps(OLD)))
        page = await ctx.new_page()
        errors = []
        page.on("pageerror", lambda e: errors.append(str(e)[:200]))
        await page.goto(BASE + "#/review", wait_until="domcontentloaded")
        await page.wait_for_timeout(800)

        st = await page.evaluate("()=>JSON.parse(localStorage.getItem('pycourse.progress.v1'))")
        check("存储版本迁移到 v3", st.get("v") == 3, str(st.get("v")))
        w1 = st["wrong"].get("basic01-t1", {})
        w2 = st["wrong"].get("basic02-t1", {})
        check("未解决错题 → box1 且立即到期", w1.get("box") == 1 and w1.get("due", 0) <= time.time()*1000, f"box={w1.get('box')}")
        check("已解决错题 → box2 并写入到期时间", w2.get("box") == 2 and w2.get("due", 0) > 0, f"box={w2.get('box')} due={w2.get('due')}")
        check("迁移写入 reviews 字段", "reviews" in w1 and "reviews" in w2)

        # 复习页只列到期题
        count = await page.locator(".srs-row").count()
        check("复习页列出到期错题", count >= 1, f"{count} 条")
        check("已通过的错题标注「曾通过」", "曾通过" in await page.inner_text("body"))
        check("复习页显示间隔重复说明", "间隔重复" in await page.inner_text("body"))

        # 导航红点
        dot = await page.evaluate("()=>{const d=document.getElementById('nav-review-dot');return d?d.hidden:null}")
        check("导航复习红点显隐正确", dot is False or dot is None, str(dot))

        # 通过模块 API 验证升级 / 降级（与页面同一份 state）
        esc = await page.evaluate("""async ()=>{
          const m = await import('/assets/js/progress.js');
          const p = m.progress || m.default;
          const before = p.wrongList(true).find(w=>w.id==='basic01-t1');
          p.clearWrong('basic01-t1');
          const after = p.wrongList(true).find(w=>w.id==='basic01-t1');
          const now = Date.now();
          p.markWrong('basic01-t1','再错一次');
          const reborn = p.wrongList().find(w=>w.id==='basic01-t1');
          return {beforeBox: before && before.box, afterBox: after && after.box, afterDue: after && after.due,
                  rebornBox: reborn && reborn.box, rebornDue: reborn && reborn.due, now};
        }""")
        check("答对后 box+1", esc["afterBox"] == (esc["beforeBox"] or 0) + 1, f"{esc['beforeBox']}→{esc['afterBox']}")
        check("答对后到期时间推后", (esc["afterDue"] or 0) > esc["now"], str(esc["afterDue"]))
        check("再次答错回到 box1 且立即到期", esc["rebornBox"] == 1 and (esc["rebornDue"] or 0) <= esc["now"] + 1000, f"box={esc['rebornBox']}")

        # 复习轮次入口可用
        await page.goto(BASE + "#/review", wait_until="domcontentloaded")
        await page.reload(wait_until="domcontentloaded"); await page.wait_for_timeout(800)
        start = page.locator("[data-act='review-start']")
        check("复习入口可用", await start.count() == 1 and not await start.is_disabled())
        await start.click(); await page.wait_for_timeout(900)
        check("复习进入做题页", "/lesson/" in page.url and "task=" in page.url, page.url.split('#')[-1][:40])

        # 空态：新开一个上下文，错题全部未到期
        ctx2 = await b.new_context(viewport={"width": 1366, "height": 900})
        await ctx2.add_init_script("""localStorage.setItem('pycourse.progress.v1', JSON.stringify({v:3,mode:'free',free:true,wrong:{'basic01-t1':{count:1,lastAt:Date.now()-1000,message:'x',resolved:false,box:2,due:Date.now()+86400000,reviews:1}}}));""")
        page2 = await ctx2.new_page()
        await page2.goto(BASE + "#/review", wait_until="domcontentloaded"); await page2.wait_for_timeout(800)
        left = await page2.locator(".srs-row").count()
        empty_txt = await page2.inner_text("body")
        check("到期清空后显示空态", left == 0 and "今天没有到期" in empty_txt, f"{left} 条")
        check("空态提供练习入口", await page2.locator("a[href='#/practice']").count() > 0)
        await ctx2.close()

        # 统计页展示复习计划分组
        await page.goto(BASE + "#/stats", wait_until="domcontentloaded")
        await page.wait_for_timeout(700)
        txt = await page.inner_text("body")
        check("统计页有复习计划", "复习计划" in txt)
        check("统计页显示已安排分组", "已安排" in txt)

        # 上限：连续 5 次后毕业
        await page.evaluate("""()=>{const s=JSON.parse(localStorage.getItem('pycourse.progress.v1'));
            s.wrong['basic03-t1']={count:1,lastAt:Date.now(),message:'x',resolved:false,box:6,due:Date.now()-1000,reviews:5};
            localStorage.setItem('pycourse.progress.v1', JSON.stringify(s));}""")
        await page.reload(wait_until="domcontentloaded"); await page.wait_for_timeout(700)
        txt2 = await page.inner_text("body")
        check("box6 计入已毕业", "已毕业" in txt2)

        check("无 JS 报错", not errors, "; ".join(errors[:3]))
        await b.close()
    print(f"\n{ok} passed, {len(bad)} failed")
    if bad:
        print("FAILED:", ", ".join(bad)); raise SystemExit(1)

asyncio.run(main())
