import asyncio, sys
from playwright.async_api import async_playwright

BASE = "http://127.0.0.1:8123/"
ok = 0
bad = []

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
        ctx = await b.new_context(viewport={"width": 1400, "height": 900})
        await ctx.add_init_script(
            "localStorage.setItem('pycourse.progress.v1', JSON.stringify({mode:'free',free:true}));"
        )
        page = await ctx.new_page()
        errors = []
        page.on("pageerror", lambda e: errors.append(str(e)[:200]))
        page.on("console", lambda m: errors.append("console:" + m.text[:150]) if m.type == "error" else None)

        await page.goto(BASE, wait_until="domcontentloaded")
        await page.wait_for_timeout(2000)

        # 1 头部入口可见
        check("头部搜索入口可见", await page.is_visible("#search-trigger"))

        # 2 ⌘K 唤起
        await page.keyboard.press("Control+k")
        await page.wait_for_timeout(500)
        check("Ctrl+K 唤起面板", await page.is_visible(".search-mask"))
        check("输入框自动聚焦", await page.evaluate("()=>document.activeElement.classList.contains('search-input')"))

        # 3 关键词命中
        await page.fill(".search-input", "重试")
        await page.wait_for_timeout(600)
        titles = await page.evaluate("()=>Array.from(document.querySelectorAll('.search-item-title')).map(e=>e.innerText)")
        check("关键词命中结果", len(titles) >= 3, f"{len(titles)} 条：{titles[:2]}")
        check("命中片段高亮", await page.evaluate("()=>!!document.querySelector('.search-item mark')"))

        # 4 Enter 跳转到题目
        await page.keyboard.press("Enter")
        await page.wait_for_timeout(1500)
        h = await page.evaluate("()=>location.hash")
        check("Enter 跳转题目", "?task=" in h, h)
        check("面板已关闭", not await page.is_visible(".search-mask"))
        focus = await page.evaluate("()=>{const el=document.querySelector('.task.is-focus');return el?el.dataset.task:null}")
        check("目标题获得焦点样式", bool(focus), str(focus))

        # 5 小节跳转
        await page.keyboard.press("Control+k")
        await page.wait_for_timeout(300)
        await page.fill(".search-input", "超时、重试与退避")
        await page.wait_for_timeout(600)
        await page.keyboard.press("Enter")
        await page.wait_for_timeout(1200)
        h2 = await page.evaluate("()=>location.hash")
        sec = await page.evaluate("""()=>{const m=location.hash.match(/sec=([^&]+)/);if(!m)return null;
            const el=document.getElementById('sec-'+m[1]);return el?{top:Math.round(el.getBoundingClientRect().top),tag:el.tagName}:null}""")
        check("小节跳转参数", "?sec=" in h2, h2)
        check("小节已滚动到视口", bool(sec) and abs(sec["top"]) < 400, str(sec))

        # 6 Esc 关闭
        await page.keyboard.press("Control+k")
        await page.wait_for_timeout(300)
        await page.keyboard.press("Escape")
        await page.wait_for_timeout(300)
        check("Esc 关闭面板", not await page.is_visible(".search-mask"))

        # 7 点击结果跳转
        await page.keyboard.press("Control+k")
        await page.wait_for_timeout(300)
        await page.fill(".search-input", "JSON")
        await page.wait_for_timeout(600)
        await page.click(".search-item")
        await page.wait_for_timeout(1200)
        check("点击结果跳转", await page.evaluate("()=>location.hash.startsWith('#/lesson/')"), await page.evaluate("()=>location.hash"))

        # 8 代码编辑器里不抢快捷键
        await page.goto(BASE + "#/lesson/basic01", wait_until="domcontentloaded")
        await page.wait_for_timeout(2000)
        area = await page.query_selector("textarea")
        if area:
            await area.click()
            await page.keyboard.press("Control+k")
            await page.wait_for_timeout(400)
            check("输入框内不触发搜索", not await page.is_visible(".search-mask"))
        else:
            print("SKIP 输入框内快捷键（本页无可编辑区）")

        # 9 空结果提示
        await page.goto(BASE, wait_until="domcontentloaded")
        await page.wait_for_timeout(1200)
        await page.keyboard.press("Control+k")
        await page.wait_for_timeout(300)
        await page.fill(".search-input", "zzzz不存在zzzz")
        await page.wait_for_timeout(600)
        empty = await page.evaluate("()=>document.querySelector('.search-empty')?.innerText||''")
        check("空结果提示", "没有找到" in empty, empty)
        await page.keyboard.press("Escape")

        check("控制台无报错", not errors, str(errors[:2]))
        await b.close()

    print(f"\n{ok}/{ok + len(bad)} 项通过")
    if bad:
        print("失败项：", bad)
        sys.exit(1)

asyncio.run(main())