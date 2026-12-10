#!/usr/bin/env python3
"""稳定版全链路测试：单版本、PWA 离线、错题强化、随机刷题、统计日历与安全策略。
前置：python3 -m http.server 8123 --bind 127.0.0.1（在站点根目录运行）。
"""
import os
from playwright.sync_api import sync_playwright

BASE = os.environ.get('BASE', 'http://127.0.0.1:8123')
import json
PKG = json.load(open(os.path.join(os.path.dirname(__file__), '..', 'package.json')))
VERSION = PKG['version']
CACHE_NAME = 'pycourse-v' + VERSION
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

    # 先制造旧 Beta 缓存，验证升级后会清理
    page.goto(BASE + '/robots.txt', wait_until='load')
    page.evaluate("() => caches.open('pycourse-beta-v1.3.0-beta.2').then(c => c.put('./', new Response('old')))")
    # 纯文本 robots.txt 没有图标，浏览器会额外请求 /favicon.ico；这一步不计入站点控制台错误
    errors.clear()

    page.goto(BASE + '/', wait_until='load')
    page.wait_for_timeout(2500)
    check('稳定版标记', page.evaluate("document.documentElement.dataset.channel") == 'stable')
    check('网站没有版本切换', page.locator('[data-channel-set]').count() == 0)
    check('首页显示离线能力卡', page.locator('.offline-home').count() == 1)
    check('离线卡版本与 package.json 一致', page.locator('.offline-badge').inner_text().strip() == 'v' + VERSION, page.locator('.offline-badge').inner_text().strip())
    check('刷题导航默认可见', page.locator('a[data-nav="quiz"]').is_visible())
    check('稳定版注册 Service Worker', page.evaluate("navigator.serviceWorker.getRegistration().then(r => !!r)"))
    cache_keys = page.evaluate("caches.keys()")
    check('当前稳定版缓存已建立', CACHE_NAME in cache_keys, str(cache_keys))
    check('旧 Beta 缓存已清理', 'pycourse-beta-v1.3.0-beta.2' not in cache_keys, str(cache_keys))
    check('不自动加载 Pyodide', len(pyodide_requests) == 0, f'{len(pyodide_requests)} 个 Pyodide 请求')
    page.goto(BASE + '/#/lesson/data1', wait_until='load'); page.wait_for_timeout(600)
    check('打开含 pandas 的章节也不自动下载运行时', len(pyodide_requests) == 0, f'{len(pyodide_requests)} 个 Pyodide 请求')
    page.goto(BASE + '/', wait_until='load'); page.wait_for_timeout(400)
    csp = page.evaluate("document.querySelector('meta[http-equiv=Content-Security-Policy]')?.content || ''")
    check('CSP 限制脚本来源', "script-src 'self'" in csp and 'jsdelivr.net' in csp)
    check('HTTPS 升级指令', 'upgrade-insecure-requests' in csp)
    check('标准 meta 描述', len(page.locator('meta[name=description]').get_attribute('content') or '') > 40)
    check('canonical / robots / manifest', page.locator('link[rel=canonical]').count() == 1 and page.locator('meta[name=robots]').count() == 1 and page.locator('link[rel=manifest]').count() == 1)

    # 旧链接 ?channel=beta 不能再进入 Beta
    page.goto(BASE + '/?channel=beta', wait_until='load'); page.wait_for_timeout(500)
    check('旧 ?channel=beta 链接回落稳定版', page.evaluate("document.documentElement.dataset.channel") == 'stable' and page.locator('[data-channel-set]').count() == 0)
    check('旧链接没有 Beta 功能锁', page.locator('.beta-gate, .beta-home').count() == 0 and '只在 Beta 频道开放' not in page.locator('body').inner_text())

    # 新用户没有错题记录时，随机刷题默认也能抽到「全部练习」
    page.goto(BASE + '/#/quiz', wait_until='load'); page.wait_for_timeout(500)
    check('新用户随机刷题默认可用', page.locator('.quiz-task .task').count() == 1)

    # 错题强化
    seed(page)
    page.reload(wait_until='load'); page.wait_for_timeout(500)
    page.goto(BASE + '/#/wrong', wait_until='load'); page.wait_for_timeout(500)
    check('错题工具栏默认显示', page.locator('.wrong-toolbar').count() == 1)
    check('错题卡片数量', page.locator('.wrong-card').count() == 2, str(page.locator('.wrong-card').count()))
    page.locator('[data-wrong-board]').select_option('basic'); page.wait_for_timeout(300)
    check('按板块筛选错题', page.locator('.wrong-card').count() == 1)
    page.locator('[data-act="wrong-show-resolved"]').click(); page.wait_for_timeout(300)
    check('显示已解决开关', 'active' in (page.locator('[data-act="wrong-show-resolved"]').get_attribute('class') or ''))
    page.locator('[data-wrong-board]').select_option('all'); page.wait_for_timeout(300)
    page.locator('[data-act="resolve-wrong"]').first.click(); page.wait_for_timeout(300)
    check('标记错题已解决', page.locator('.wrong-card.is-resolved').count() >= 1)

    # 随机刷题
    page.goto(BASE + '/#/quiz', wait_until='load'); page.wait_for_timeout(500)
    check('随机刷题默认可用', page.locator('.quiz-task .task').count() == 1)
    page.locator('[data-act="quiz-source"][data-source="all"]').click(); page.wait_for_timeout(300)
    check('切换到全部练习池', page.locator('.quiz-task .task').count() == 1)
    second = page.locator('.quiz-task .task').get_attribute('data-task')
    page.locator('[data-act="quiz-next"]').click(); page.wait_for_timeout(300)
    check('换一题可用', page.locator('.quiz-task .task').count() == 1 and page.locator('.quiz-task .task').get_attribute('data-task') != second)

    # 统计增强与学习日历
    page.goto(BASE + '/#/stats', wait_until='load'); page.wait_for_timeout(500)
    check('统计页仍是四张主卡', page.locator('.stat-card').count() == 4)
    check('洞察卡片默认显示', page.locator('.insight-card').count() == 4)
    check('28 天学习日历默认显示', page.locator('.calendar-cell').count() == 28)
    check('7 天活动图保留', page.locator('.activity-day').count() == 7)

    # 真实离线包与断网运行
    page.goto(BASE + '/', wait_until='load'); page.wait_for_timeout(800)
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
        page.goto(BASE + '/', wait_until='domcontentloaded', timeout=30000)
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
    page.goto(BASE + '/', wait_until='load'); page.wait_for_timeout(800)
    check('恢复联网后 PWA 仍启用', page.evaluate("navigator.serviceWorker.getRegistration().then(r => !!r) && caches.keys().then(k => k.includes('" + CACHE_NAME + "'))"))
    check('控制台 0 报错', len(errors) == 0, '; '.join(errors[:3]))

    browser.close()

failed = [c for c in checks if not c[1]]
print(f'\n{len(checks) - len(failed)}/{len(checks)} 项通过')
raise SystemExit(1 if failed else 0)
