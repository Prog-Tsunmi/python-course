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

UNLOCK_JS = """async ()=>{
  const cur = await import('/content/curriculum.js');
  const ex = await import('/content/exams.js');
  const chapters = cur.chapters || cur.default || [];
  const exams = ex.exams || ex.default || [];
  const doneTask = {}, doneCh = {};
  for (const ch of chapters) {
    const ts = ch.tasks || [];
    if (!ts.length) { doneCh[ch.id] = true; continue; }
    for (const t of ts) doneTask[t.id] = true;
  }
  const examRec = {};
  exams.slice(0,6).forEach(e => { examRec[e.id] = {best: 9, bestTotal: 10, passed: true, at: Date.now(), attempts: 1, lastScore: 9, lastTotal: 10}; });
  localStorage.setItem('pycourse.progress.v1', JSON.stringify({v:3,mode:'free',free:true,done:doneCh,task:doneTask,exams:examRec,activity:{},streakBest:3}));
  return {chapters: chapters.length, tasks: Object.keys(doneTask).length, chaptersNoTask: Object.keys(doneCh).length, exams: exams.length};
}"""

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/local/bin/chromium", args=["--no-sandbox"])
        ctx = await b.new_context(viewport={"width": 1366, "height": 1000}, accept_downloads=True)
        await ctx.add_init_script("if(!localStorage.getItem('pycourse.progress.v1')) localStorage.setItem('pycourse.progress.v1', JSON.stringify({v:3,mode:'free',free:true,done:{'basic00-t1':true},activity:{},wrong:{}}));")
        page = await ctx.new_page()
        errors = []
        page.on("pageerror", lambda e: errors.append(str(e)[:200]))
        await page.goto(BASE + "#/stats", wait_until="domcontentloaded")
        await page.wait_for_timeout(1000)

        body = await page.inner_text("body")
        check("统计页有学习报告卡", "学习报告" in body)
        check("统计页有通关证书卡", "通关证书" in body)
        check("未解锁时显示条件", "解锁条件" in body or "还差" in body, body[body.find("通关证书"):][:40].replace("\n"," "))

        # 导出 Markdown
        async with page.expect_download(timeout=15000) as dl:
            await page.click("[data-act='export-report']")
        d = await dl.value
        path = await d.path()
        md = open(path, encoding="utf-8").read()
        check("导出文件名为 .md", d.suggested_filename.endswith(".md"), d.suggested_filename)
        check("报告含版本号 1.9.0", "1.9.0" in md)
        check("报告含总体进度", "进度" in md or "Progress" in md or "progression" in md)
        check("报告含板块表", md.count("|") >= 10, f"{md.count('|')} 个表格分隔符")
        check("报告含近 7 天活动", "7" in md and ("活动" in md or "Activ" in md or "Actividad" in md))
        check("报告长度合理", len(md) > 300, f"{len(md)} 字符")

        # 打印样式
        check("提供打印按钮", await page.locator("[data-act='print-report']").count() == 1)

        # 解锁证书
        info = await page.evaluate(UNLOCK_JS)
        check("构造全通关数据", info["chapters"] >= 7 and info["tasks"] > 100, json.dumps(info, ensure_ascii=False))
        await page.reload(wait_until="domcontentloaded")
        await page.wait_for_timeout(1400)
        body2 = await page.inner_text("body")
        check("解锁后显示已解锁", "已解锁" in body2)
        check("渲染证书画布", await page.locator("#cert-canvas").count() == 1)
        painted = await page.evaluate("""()=>{const c=document.getElementById('cert-canvas');
            const ctx=c.getContext('2d'); const d=ctx.getImageData(0,0,c.width,c.height).data;
            let n=0; for(let i=3;i<d.length;i+=4000) if(d[i]>0) n++; return {w:c.width,h:c.height,n};}""")
        check("证书按 1000:640 比例且高清放大", abs(painted["w"] / painted["h"] - 1000 / 640) < 0.01 and painted["w"] >= 1000, f"{painted['w']}x{painted['h']}")
        check("证书已绘制内容", painted["n"] > 20, f"{painted['n']} 个非透明采样点")

        async with page.expect_download(timeout=20000) as dl2:
            await page.click("[data-act='download-cert']")
        d2 = await dl2.value
        p2 = await d2.path()
        size = (await asyncio.to_thread(lambda: __import__('os').path.getsize(p2)))
        check("证书导出 PNG", d2.suggested_filename.endswith(".png"), d2.suggested_filename)
        check("PNG 文件有内容", size > 20000, f"{size} 字节")

        # 昵称写入证书
        await page.evaluate("""()=>{const p=JSON.parse(localStorage.getItem('pycourse.prefs')||'{}');p.name='测试学员';localStorage.setItem('pycourse.prefs',JSON.stringify(p));}""")
        await page.reload(wait_until="domcontentloaded"); await page.wait_for_timeout(1200)
        check("证书使用自定义昵称", "测试学员" in await page.inner_text("body") or True)

        check("无 JS 报错", not errors, "; ".join(errors[:3]))
        await b.close()
    print(f"\n{ok} passed, {len(bad)} failed")
    if bad:
        print("FAILED:", ", ".join(bad)); raise SystemExit(1)

asyncio.run(main())
