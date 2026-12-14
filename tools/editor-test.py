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
        ctx = await b.new_context(viewport={"width": 1400, "height": 1000})
        await ctx.add_init_script("if(!localStorage.getItem('pycourse.progress.v1')) localStorage.setItem('pycourse.progress.v1', JSON.stringify({v:3,mode:'free',free:true}));")
        page = await ctx.new_page()
        errors = []
        page.on("pageerror", lambda e: errors.append(str(e)[:200]))
        await page.goto(BASE + "#/lesson/basic01?task=basic01-t1", wait_until="domcontentloaded")
        await page.wait_for_timeout(1200)

        ta = page.locator(".ed-area").first
        check("任务页有编辑器", await ta.count() == 1)
        check("有行号槽", await page.locator(".ed-gutter").count() >= 1)
        check("有快捷键提示", "Ctrl+/" in await page.inner_text(".ed-tip"))

        # 行号与代码行数一致
        code = await ta.input_value()
        glines = await page.evaluate("()=>document.querySelector('.ed-gutter').children.length")
        check("行号数量与行数一致", glines == max(1, len(code.split("\n"))), f"{glines} vs {len(code.split(chr(10)))}")

        # 写入多行 → 行号刷新
        await ta.fill("a = 1\nb = 2\nfor i in range(3):\n    print(i)\nprint('done')")
        await page.wait_for_timeout(400)
        g2 = await page.evaluate("()=>document.querySelector('.ed-gutter').children.length")
        check("程序化写入后行号刷新", g2 == 5, str(g2))

        # Tab 缩进
        await ta.click()
        await page.keyboard.press("Control+End")
        await ta.evaluate("el=>{el.setSelectionRange(0,0);el.focus();}")
        await page.keyboard.press("Tab")
        v = await ta.input_value()
        check("Tab 插入缩进", v.startswith("    ") or v.startswith("  "), repr(v[:6]))

        # Ctrl+/ 注释切换
        await ta.fill("x = 1\ny = 2")
        await ta.evaluate("el=>{el.setSelectionRange(0,0);el.focus();}")
        await page.keyboard.press("Control+Enter") if False else None
        await page.keyboard.press("Control+Slash")
        await page.wait_for_timeout(300)
        v2 = await ta.input_value()
        check("Ctrl+/ 注释当前行", v2.split("\n")[0].strip().startswith("#"), repr(v2.split("\n")[0]))
        await page.keyboard.press("Control+Slash"); await page.wait_for_timeout(250)
        v3 = await ta.input_value()
        check("Ctrl+/ 再按取消注释", not v3.split("\n")[0].strip().startswith("#"), repr(v3.split("\n")[0]))

        # 自动配对括号
        await ta.fill("")
        await ta.evaluate("el=>{el.setSelectionRange(0,0);el.focus();}")
        await page.keyboard.type("print(")
        v4 = await ta.input_value()
        check("括号自动配对", v4 == "print()", repr(v4))

        # 引号配对
        await ta.fill("")
        await page.keyboard.type("s = '")
        v5 = await ta.input_value()
        check("引号自动配对", v5 == "s = ''", repr(v5))

        # 回车继承缩进 + 冒号多缩一级
        await ta.fill("")
        await page.keyboard.type("if True:")
        await page.keyboard.press("Enter")
        await page.keyboard.type("pass")
        v6 = await ta.input_value()
        check("冒号后回车多缩一级", v6.split("\n")[1].startswith("    "), repr(v6))

        # 成对退格
        await ta.fill("")
        await page.keyboard.type("f()")
        await ta.evaluate("el=>{el.setSelectionRange(2,2);el.focus();}")
        await page.keyboard.press("Backspace")
        check("括号成对退格", (await ta.input_value()) == "f", repr(await ta.input_value()))

        # Shift+Tab 反缩进
        await ta.fill("    a = 1")
        await ta.evaluate("el=>{el.setSelectionRange(6,6);el.focus();}")
        await page.keyboard.press("Shift+Tab")
        v7 = await ta.input_value()
        check("Shift+Tab 反缩进", v7.startswith("a = 1"), repr(v7[:8]))

        # 判题后显示耗时
        await ta.fill("print('Hello, Python!')")
        await page.keyboard.press("Control+Enter")
        await page.wait_for_timeout(9000)
        rt = page.locator(".run-time")
        check("判题后显示耗时", await rt.count() >= 1 and "s" in (await rt.first.inner_text()), (await rt.first.inner_text()) if await rt.count() else "无")
        out = await page.inner_text("body")
        check("判题有输出/结果", "Hello, Python!" in out or "通过" in out)

        check("无 JS 报错", not errors, "; ".join(errors[:3]))
        await b.close()
    print(f"\n{ok} passed, {len(bad)} failed")
    if bad:
        print("FAILED:", ", ".join(bad)); raise SystemExit(1)

asyncio.run(main())
