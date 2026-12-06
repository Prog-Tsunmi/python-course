import json, time, sys
from playwright.sync_api import sync_playwright

TASKS = {t['id']: t for t in json.load(open('/tmp/tasks.json', encoding='utf-8'))}

def fill_and_judge(page, task_id, code, timeout=120):
    wrap = page.locator(f'.task[data-task="{task_id}"]')
    wrap.locator('.ed-area').fill(code)
    wrap.locator('[data-act="judge-task"]').click()
    wrap.locator('.ed-out.ok').wait_for(timeout=timeout * 1000)

errors = []
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/local/bin/chromium', args=['--no-sandbox'])
    page = b.new_page()
    page.on('console', lambda m: errors.append(f'{m.type}: {m.text}') if m.type in ('error',) else None)
    page.on('pageerror', lambda e: errors.append(f'pageerror: {e}'))

    page.goto('http://127.0.0.1:8123/', wait_until='domcontentloaded')
    page.locator('.hero h1').wait_for(timeout=15000)
    boards = page.locator('.board-section').count()
    print('首页板块数:', boards)
    print('统计条:', page.locator('.hero-stats').inner_text().replace('\n', ' | '))

    # 先标记第 0 节读完，解锁第 1 节
    page.goto('http://127.0.0.1:8123/#/lesson/basic00', wait_until='domcontentloaded')
    page.locator('.lesson-main').wait_for(timeout=15000)
    page.locator('[data-act="mark-read"]').click()
    time.sleep(0.6)
    print('basic00 标记后状态:', page.locator('[data-role="chapter-state"]').inner_text())

    # 第一节
    page.goto('http://127.0.0.1:8123/#/lesson/basic01', wait_until='domcontentloaded')
    page.locator('.lesson-main').wait_for(timeout=15000)
    print('章节标题:', page.locator('.lesson-head h1').inner_text())
    print('侧栏项数:', page.locator('.lesson-sidebar .sb-item').count())
    print('目录项数:', page.locator('#lesson-toc .toc-item').count())

    # 逐个做题（basic01 三题）
    for tid in ['basic01-t1', 'basic01-t2']:
        fill_and_judge(page, tid, TASKS[tid]['solution'], timeout=180)
        print('通过:', tid, '| 状态:', page.locator(f'.task[data-task="{tid}"] .task-state').inner_text())

    time.sleep(1)
    state = page.locator('[data-role="chapter-state"]').inner_text()
    print('章节状态:', state)
    print('下一节按钮:', page.locator('.lt-nav a').last.inner_text())

    # 刷新后进度保留
    page.reload(wait_until='domcontentloaded')
    page.locator('.lesson-main').wait_for(timeout=15000)
    print('刷新后章节状态:', page.locator('[data-role="chapter-state"]').inner_text())
    print('刷新后题目状态:', page.locator('.task[data-task="basic01-t1"] .task-state').inner_text())
    print('刷新后草稿:', page.locator('.task[data-task="basic01-t1"] .ed-area').input_value()[:30].replace('\n','|'))

    # 解锁验证：下一节可点
    page.goto('http://127.0.0.1:8123/#/lesson/basic02', wait_until='domcontentloaded')
    page.locator('.lesson-main').wait_for(timeout=15000)
    print('basic02 是否可进:', page.locator('.lesson-head h1').count() > 0)

    # 自由模式 + pandas 判题
    page.goto('http://127.0.0.1:8123/#/lesson/basic01', wait_until='domcontentloaded')
    page.locator('[data-act="free-mode"]').first.click()
    time.sleep(0.5)
    print('自由模式后 basic02 侧栏是否仍锁:', 'locked' in (page.locator('.sb-item[data-sb="basic02"]').get_attribute('class') or ''))

    page.goto('http://127.0.0.1:8123/#/lesson/data1', wait_until='domcontentloaded')
    page.locator('.lesson-main').wait_for(timeout=15000)
    t0 = time.time()
    fill_and_judge(page, 'data1-t1', TASKS['data1-t1']['solution'], timeout=300)
    print('data1-t1 通过，耗时 %.1fs' % (time.time() - t0))

    # 示例代码内联运行 + 复制按钮
    page.goto('http://127.0.0.1:8123/#/lesson/basic01', wait_until='domcontentloaded')
    page.locator('.lesson-main').wait_for(timeout=15000)
    page.locator('[data-run]').first.click()
    page.locator('.cb-out.ok').first.wait_for(timeout=300000)
    print('示例代码运行输出:', page.locator('.cb-out.ok').first.inner_text()[:60].replace('\n','|'))

    print('console errors:', len(errors))
    for e in errors[:10]:
        print('  ', e[:200])
    b.close()
