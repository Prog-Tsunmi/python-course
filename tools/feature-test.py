#!/usr/bin/env python3
"""新功能端到端测试：模式切换、笔记、错题、统计、复习卡、单元考、导出导入。
前置：python3 -m http.server 8123（在站点根目录运行）。
依赖：pip install playwright && playwright install chromium（或系统 Chromium）。
"""
import json, os, sys
from playwright.sync_api import sync_playwright

BASE = os.environ.get('BASE', 'http://localhost:8123')
SOLUTION = 'print("你好，Python！")'
checks = []

def check(name, cond, detail=''):
    checks.append((name, bool(cond), detail))
    print(('PASS ' if cond else 'FAIL ') + name + ((' · ' + detail) if detail else ''))

def wait_judge(page, task):
    page.wait_for_function(
        "el => el && !el.textContent.includes('判题中') && el.textContent.trim()",
        arg=task.locator('.ed-out').element_handle(), timeout=45000)

def main():
    with sync_playwright() as p:
        browser = p.chromium.launch(executable_path='/usr/local/bin/chromium', args=['--no-sandbox'])
        ctx = browser.new_context()
        ctx.add_init_script("if (!localStorage.getItem('pycourse.progress.v1')) localStorage.setItem('pycourse.progress.v1', JSON.stringify({v:1, done:{}, task:{}, drafts:{}, free:true, updated:1}))")
        page = ctx.new_page()
        errors = []
        page.on('console', lambda m: errors.append(f'{m.type}:{m.text}') if m.type == 'error' else None)
        page.on('pageerror', lambda e: errors.append('pageerror:' + str(e)))
        page.on('dialog', lambda d: d.accept())

        # 模式切换
        page.goto(BASE + '/', wait_until='load'); page.wait_for_timeout(400)
        check('首页三档模式按钮', page.locator('.mode-btn').count() == 3)
        page.locator('.mode-btn[data-mode="guided"]').first.click(); page.wait_for_timeout(300)
        check('切换到闯关版', '闯关版' in page.locator('.mode-btn.active').first.inner_text())
        page.locator('.mode-btn[data-mode="free"]').first.click(); page.wait_for_timeout(300)

        # 笔记
        page.goto(BASE + '/#/lesson/basic01', wait_until='load'); page.wait_for_timeout(500)
        note = page.locator('[data-note-editor="basic01"]')
        note.fill('功能测试笔记：print 是函数。'); page.wait_for_timeout(700)
        page.reload(wait_until='load'); page.wait_for_timeout(500)
        check('笔记刷新保留', page.locator('[data-note-editor="basic01"]').input_value() == '功能测试笔记：print 是函数。')

        # 错题 → 错题本 → 通过 → 解决
        page.goto(BASE + '/#/lesson/basic01', wait_until='load'); page.wait_for_timeout(500)
        task = page.locator('.task[data-task="basic01-t1"]')
        task.locator('.ed-area').fill('print("错的")')
        task.locator('[data-act="judge-task"]').click(); wait_judge(page, task)
        check('判题失败写入错题本', '还没通过' in task.locator('.ed-out').inner_text())
        page.goto(BASE + '/#/wrong', wait_until='load'); page.wait_for_timeout(400)
        check('错题本显示失败记录', page.locator('.wrong-card').count() == 1)
        page.goto(BASE + '/#/lesson/basic01?task=basic01-t1', wait_until='load'); page.wait_for_timeout(500)
        task = page.locator('.task[data-task="basic01-t1"]')
        task.locator('.ed-area').fill(SOLUTION)
        task.locator('[data-act="judge-task"]').click(); wait_judge(page, task)
        check('通过后错题解决', '判分通过' in task.locator('.ed-out').inner_text())
        page.goto(BASE + '/#/wrong', wait_until='load'); page.wait_for_timeout(300)
        check('错题本清空待解决项', page.locator('.wrong-card').count() == 0)

        # 统计
        page.goto(BASE + '/#/stats', wait_until='load'); page.wait_for_timeout(400)
        check('统计页四张卡片', page.locator('.stat-card').count() == 4)
        check('统计页 7 天活动图', page.locator('.activity-day').count() == 7)
        check('统计页有笔记入口', '我的笔记' in page.locator('.dash-actions').inner_text())

        # 复习卡
        page.goto(BASE + '/#/lesson/basic03', wait_until='load'); page.wait_for_timeout(400)
        page.locator('[data-act="review-cards"]').first.click(); page.wait_for_timeout(200)
        check('复习卡弹层', page.locator('.review-card-modal').count() == 1)
        page.keyboard.press('Escape'); page.wait_for_timeout(100)
        check('复习卡可关闭', page.locator('.review-card-modal').count() == 0)

        # 单元考（自由版已解锁）
        page.goto(BASE + '/#/exam/unit-basic', wait_until='load'); page.wait_for_timeout(400)
        page.locator('[data-act="start-exam"]').click(); page.wait_for_timeout(500)
        check('单元考四题', page.locator('.exam-question').count() == 4)
        q = page.locator('.exam-question[data-task="basic01-t1"]')
        q.locator('.ed-area').fill(SOLUTION)
        q.locator('[data-act="judge-exam"]').click(); wait_judge(page, q)
        check('考试单题判分', '已通过' in q.locator('[data-exam-state]').inner_text())
        page.locator('[data-act="submit-exam"]').click(); page.wait_for_timeout(400)
        check('考试交卷记录', page.locator('.exam-result').count() == 1)
        page.locator('[data-act="restart-exam"]').click(); page.wait_for_timeout(500)
        check('交卷后可再考一次', page.locator('[data-act="start-exam"]').count() == 1)

        # 导出导入 v2（同一上下文导出，另一个上下文导入）
        page.goto(BASE + '/#/about', wait_until='load'); page.wait_for_timeout(300)
        with page.expect_download() as dl:
            page.locator('[data-act="export-progress"]').first.click()
        exported = json.load(open(dl.value.path(), encoding='utf-8'))
        check('导出 v2 含笔记/错题/考试', exported.get('v') == 2 and exported.get('progress', {}).get('notes') and exported.get('progress', {}).get('exams'))
        ctx2 = browser.new_context(); page2 = ctx2.new_page(); page2.on('dialog', lambda d: d.accept())
        page2.goto(BASE + '/#/about', wait_until='load'); page2.wait_for_timeout(300)
        with page2.expect_file_chooser() as fc:
            page2.locator('[data-act="import-progress"]').first.click()
        fc.value.set_files(dl.value.path()); page2.wait_for_timeout(300)
        page2.locator('[data-modal="confirm"]').click(); page2.wait_for_timeout(300)
        imported = page2.evaluate("JSON.parse(localStorage.getItem('pycourse.progress.v1'))")
        check('导入后笔记恢复', imported.get('notes', {}).get('basic01') == '功能测试笔记：print 是函数。')
        check('导入后考试记录恢复', 'unit-basic' in imported.get('exams', {}))

        # 覆盖导入一个「没有笔记」的备份时，不应清空本机已有笔记（回归 v1.5.1 数据丢失问题）
        no_notes = json.loads(json.dumps(exported, ensure_ascii=False))
        no_notes.get('progress', {}).pop('notes', None)
        kept = page2.evaluate("""async (snap) => {
          const { progress } = await import('/assets/js/progress.js');
          progress.setNote('basic01', '本机笔记必须保留');
          progress.applySnapshot(snap, { mode: 'overwrite', includeNotes: false });
          return progress.getNote('basic01');
        }""", no_notes['progress'])
        check('无笔记备份覆盖导入时保留本机笔记', kept == '本机笔记必须保留', str(kept))

        check('浏览器控制台 0 报错', not errors, '; '.join(errors[:3]))
        browser.close()

    failed = [c for c in checks if not c[1]]
    print(f'\n{len(checks) - len(failed)}/{len(checks)} 项通过')
    if failed:
        sys.exit(1)

if __name__ == '__main__':
    main()
