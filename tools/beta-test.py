#!/usr/bin/env python3
"""稳定版 / Beta 频道、安全策略与 Beta 功能端到端测试。
前置：python3 -m http.server 8123（在站点根目录运行）。
"""
import os, time
from playwright.sync_api import sync_playwright

BASE = os.environ.get('BASE', 'http://127.0.0.1:8123')
checks = []

def check(name, cond, detail=''):
    checks.append((name, bool(cond), detail))
    print(('PASS ' if cond else 'FAIL ') + name + ((' · ' + detail) if detail else ''))

def seed(page):
    page.evaluate("""() => {
      const now = Date.now();
      const day = (offset) => {
        const d = new Date(); d.setDate(d.getDate() - offset);
        return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
      };
      const activity = { [day(0)]: { runs: 3, passes: 2, fails: 1 }, [day(1)]: { runs: 1, passes: 1, fails: 0 }, [day(6)]: { runs: 2, passes: 1, fails: 1 } };
      localStorage.setItem('pycourse.progress.v1', JSON.stringify({
        v: 2, mode: 'free', free: true, done: {}, task: { 'basic01-t1': true },
        drafts: {}, notes: { basic01: '测试笔记' }, activity,
        wrong: {
          'basic01-t1': { count: 4, lastAt: now, message: '输出不一致', resolved: false },
          'data1-t1': { count: 1, lastAt: now - 1000, message: '判题未通过', resolved: false }
        },
        exams: {}, last: 'basic01', updated: now
      }));
    }""")

with sync_playwright() as p:
    browser = p.chromium.launch(executable_path='/usr/local/bin/chromium', args=['--no-sandbox'])
    ctx = browser.new_context()
    page = ctx.new_page()
    errors = []
    pyodide_requests = []
    page.on('console', lambda m: errors.append(f'{m.type}:{m.text}') if m.type == 'error' else None)
    page.on('pageerror', lambda e: errors.append('pageerror:' + str(e)))
    page.on('request', lambda r: pyodide_requests.append(r.url) if 'pyodide/' in r.url else None)

    # 稳定版：Beta 入口隐藏、没有自动加载 Pyodide、CSP 与 SEO 元信息存在
    page.goto(BASE + '/?channel=stable', wait_until='load')
    page.wait_for_timeout(2000)
    check('稳定版频道标记', page.evaluate("document.documentElement.dataset.channel") == 'stable')
    check('稳定版隐藏 Beta 首页卡', page.locator('.beta-home').count() == 0)
    check('稳定版隐藏刷题导航', not page.locator('a[data-nav="quiz"]').is_visible())
    check('稳定版不注册 Service Worker', page.evaluate("navigator.serviceWorker.getRegistration().then(r => !r)"))
    check('稳定版不自动加载 Pyodide', len(pyodide_requests) == 0, f'{len(pyodide_requests)} 个 Pyodide 请求')
    csp = page.evaluate("document.querySelector('meta[http-equiv=Content-Security-Policy]')?.content || ''")
    check('CSP 限制脚本来源', "script-src 'self'" in csp and 'jsdelivr.net' in csp)
    check('HTTPS 升级指令', 'upgrade-insecure-requests' in csp)
    check('标准 meta 描述', len(page.locator('meta[name=description]').get_attribute('content') or '') > 40)
    check('canonical / robots / manifest', page.locator('link[rel=canonical]').count() == 1 and page.locator('meta[name=robots]').count() == 1 and page.locator('link[rel=manifest]').count() == 1)

    # 页头切换 Beta
    page.locator('.channel-switch button[data-channel-set="beta"]').click()
    page.wait_for_function("document.documentElement.dataset.channel === 'beta'", timeout=15000)
    page.wait_for_load_state('load')
    page.wait_for_timeout(1200)
    check('页头可切换 Beta', page.evaluate("document.documentElement.dataset.channel") == 'beta')
    check('Beta 首页显示离线卡', page.locator('.beta-home').count() == 1)
    check('Beta 显示刷题导航', page.locator('a[data-nav="quiz"]').is_visible())
    check('Beta 注册 Service Worker', page.evaluate("navigator.serviceWorker.getRegistration().then(r => !!r)"))
    check('Beta 不自动加载 Pyodide', len(pyodide_requests) == 0, f'{len(pyodide_requests)} 个 Pyodide 请求')

    # 错题强化
    seed(page)
    page.reload(wait_until='load'); page.wait_for_timeout(500)
    page.goto(BASE + '/?channel=beta#/wrong', wait_until='load'); page.wait_for_timeout(500)
    check('Beta 错题工具栏', page.locator('.wrong-toolbar').count() == 1)
    check('错题卡片数量', page.locator('.wrong-card').count() == 2, str(page.locator('.wrong-card').count()))
    page.locator('[data-wrong-board]').select_option('basic')
    page.wait_for_timeout(300)
    check('按板块筛选错题', page.locator('.wrong-card').count() == 1)
    page.locator('[data-act="wrong-show-resolved"]').click(); page.wait_for_timeout(300)
    check('显示已解决开关', 'active' in (page.locator('[data-act="wrong-show-resolved"]').get_attribute('class') or ''))
    page.locator('[data-wrong-board]').select_option('all'); page.wait_for_timeout(300)
    page.locator('[data-act="resolve-wrong"]').first.click(); page.wait_for_timeout(300)
    check('标记错题已解决', page.locator('.wrong-card.is-resolved').count() >= 1)

    # 随机刷题
    page.goto(BASE + '/?channel=beta#/quiz', wait_until='load'); page.wait_for_timeout(500)
    check('随机刷题错题池', page.locator('.quiz-task .task').count() == 1)
    first = page.locator('.quiz-task .task').get_attribute('data-task')
    page.locator('[data-act="quiz-source"][data-source="all"]').click(); page.wait_for_timeout(300)
    check('切换到全部练习池', page.locator('.quiz-task .task').count() == 1)
    second = page.locator('.quiz-task .task').get_attribute('data-task')
    page.locator('[data-act="quiz-next"]').click(); page.wait_for_timeout(300)
    check('换一题可用', page.locator('.quiz-task .task').count() == 1 and page.locator('.quiz-task .task').get_attribute('data-task') != second)

    # 统计增强与学习日历
    page.goto(BASE + '/?channel=beta#/stats', wait_until='load'); page.wait_for_timeout(500)
    check('统计页仍是四张主卡', page.locator('.stat-card').count() == 4)
    check('Beta 洞察卡片', page.locator('.insight-card').count() == 4)
    check('28 天学习日历', page.locator('.calendar-cell').count() == 28)
    check('7 天活动图保留', page.locator('.activity-day').count() == 7)

    # 真实离线包与断网运行
    page.goto(BASE + '/?channel=beta', wait_until='load'); page.wait_for_timeout(800)
    page.locator('[data-act="download-offline"]').click()
    try:
        page.wait_for_function("document.body.innerText.includes('离线包已就绪')", timeout=180000)
        check('离线包下载完成', True, page.locator('[data-pwa-summary]').inner_text())
    except Exception as e:
        check('离线包下载完成', False, str(e)[:160])
    page.reload(wait_until='load'); page.wait_for_timeout(500)
    check('页面受 Service Worker 控制', page.evaluate('!!navigator.serviceWorker.controller'))
    ctx.set_offline(True)
    try:
        page.goto(BASE + '/?channel=beta', wait_until='domcontentloaded', timeout=30000)
        page.locator('.hero h1').wait_for(timeout=15000)
        check('断网可打开站点', True)
        demo = page.locator('.task[data-demo-task]')
        demo.locator('.ed-area').fill('print("你好，Python！")')
        demo.locator('[data-act="run-task"]').click()
        page.wait_for_function("el => el && !el.hidden && el.innerText.includes('输出')", arg=demo.locator('.ed-out').element_handle(), timeout=120000)
        check('断网可运行 Python', '你好，Python！' in demo.locator('.ed-out').inner_text(), demo.locator('.ed-out').inner_text()[:80].replace('\n', '|'))
    except Exception as e:
        check('断网可打开站点/运行 Python', False, str(e)[:160])
    ctx.set_offline(False)
    page.goto(BASE + '/?channel=beta', wait_until='load'); page.wait_for_timeout(500)
    page.locator('.channel-switch button[data-channel-set="stable"]').click()
    page.wait_for_function("document.documentElement.dataset.channel === 'stable'", timeout=15000)
    page.wait_for_function("navigator.serviceWorker.getRegistrations().then(rs => rs.length === 0) && caches.keys().then(k => k.length === 0)", timeout=15000)
    check('切回稳定版清理 Service Worker 与缓存', True)
    check('控制台 0 报错', len(errors) == 0, '; '.join(errors[:3]))

    browser.close()

failed = [c for c in checks if not c[1]]
print(f'\n{len(checks) - len(failed)}/{len(checks)} 项通过')
raise SystemExit(1 if failed else 0)
