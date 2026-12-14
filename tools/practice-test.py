import asyncio, json
from playwright.async_api import async_playwright

BASE = "http://127.0.0.1:8123/"
ok, bad = 0, []

def check(name, cond, extra=""):
    global ok
    if cond:
        ok += 1; print(f"PASS {name}" + (f" · {extra}" if extra else ""))
    else:
        bad.append(name); print(f"FAIL {name}" + (f" · {extra}" if extra else ""))

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/local/bin/chromium", args=["--no-sandbox"])
        ctx = await b.new_context(viewport={"width": 1366, "height": 900})
        await ctx.add_init_script("if(!localStorage.getItem('pycourse.progress.v1')) localStorage.setItem('pycourse.progress.v1', JSON.stringify({v:3,mode:'free',free:true,wrong:{'basic01-t1':{count:2,lastAt:Date.now()-3600000,message:'x',resolved:false,box:1,due:Date.now()-1000,reviews:0}}}));")
        page = await ctx.new_page()
        errors = []
        page.on("pageerror", lambda e: errors.append(str(e)[:200]))
        await page.goto(BASE + "#/practice", wait_until="domcontentloaded")
        await page.wait_for_timeout(900)

        check("练习中心可打开", await page.locator(".dash-main").count() == 1)
        check("有开始按钮", await page.locator("[data-act='practice-start']").count() >= 1)
        check("显示可抽题池", "可抽题库" in await page.inner_text("body"))

        # 抽题算法（模块内）
        mod = await page.evaluate("""async ()=>{
          const m = await import('/assets/js/practice.js');
          const all = m.collectTasks({board:'all',level:'all',filter:'all'});
          const wrong = m.collectTasks({board:'all',level:'all',filter:'wrong'});
          const r1 = m.buildRound({board:'all',level:'all',size:10,filter:'all'}, 42);
          const r2 = m.buildRound({board:'all',level:'all',size:10,filter:'all'}, 42);
          const r3 = m.buildRound({board:'all',level:'all',size:10,filter:'all'}, 43);
          const big = m.buildRound({board:'all',level:'all',size:0,filter:'all'}, 7);
          const ids = a => a.picked.map(t=>t.task.id).join(',');
          return {all: all.length, wrong: wrong.length, r1: r1.picked.length, same: ids(r1)===ids(r2), diff: ids(r1)!==ids(r3), big: big.picked.length};
        }""")
        check("题库总数 165", mod["all"] == 165, str(mod["all"]))
        check("只练错题命中 1 题", mod["wrong"] == 1, str(mod["wrong"]))
        check("抽 10 题", mod["r1"] == 10, str(mod["r1"]))
        check("同 seed 结果一致", mod["same"])
        check("不同 seed 结果不同", mod["diff"])
        check("size=0 取全部", mod["big"] == 165, str(mod["big"]))

        # 开始一轮 → 页面内嵌题卡
        await page.click("[data-act='practice-start']")
        await page.wait_for_timeout(900)
        body0 = await page.inner_text("body")
        check("开始本轮在本页出题", "跳过这题" in body0 and page.url.endswith("#/practice"), page.url.split("#")[-1][:40])
        check("显示 1/10 进度", "1 / 10" in body0, "")

        # 直接判题：把当前题 starter 换成可通过代码不现实，改测「下一题」链路（练习态）
        st = await page.evaluate("""async ()=>{const m=await import('/assets/js/app.js').catch(()=>null); return null;}""")
        # 用界面上的跳过不可用（课程页），改为验证练习页内的轮次推进
        await page.goto(BASE + "#/practice", wait_until="domcontentloaded")
        await page.wait_for_timeout(800)
        body = await page.inner_text("body")
        check("练习页显示当前题位置", "1 / 10" in body or "第 1 / 10" in body, body[:40].replace("\n"," "))

        # 跳过 → 位置前进
        skip = page.locator("[data-act='practice-skip']")
        check("练习页有跳过按钮", await skip.count() == 1)
        await skip.click(); await page.wait_for_timeout(700)
        body2 = await page.inner_text("body")
        check("跳过后位置 2/10", "2 / 10" in body2, body2[:40].replace("\n"," "))

        # 筛选：只练错题（点筛选会回到设置态）
        await page.click("[data-act='practice-filter'][data-filter='wrong']"); await page.wait_for_timeout(600)
        check("筛选后题池收敛到 1", "1 道" in await page.inner_text("body") or "可抽题库 1" in (await page.inner_text("body")).replace(" ", ""), "")
        await page.click("[data-act='practice-start']"); await page.wait_for_timeout(900)
        body5 = await page.inner_text("body")
        check("只练错题轮次为 1 题", "1 / 1" in body5, body5[:30].replace("\n"," "))

        # 全部难度 + 全部题 → 轮次小结位置
        await page.goto(BASE + "#/practice", wait_until="domcontentloaded"); await page.wait_for_timeout(700)
        body4 = await page.inner_text("body")
        check("回到练习页仍保留本轮", "跳过这题" in body4)

        check("无 JS 报错", not errors, "; ".join(errors[:3]))
        await b.close()
    print(f"\n{ok} passed, {len(bad)} failed")
    if bad:
        print("FAILED:", ", ".join(bad)); raise SystemExit(1)

asyncio.run(main())
