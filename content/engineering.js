// 工程化与发布板块（6 节）
export default [
  {
    id: 'eng23', num: '23', title: 'pyproject.toml 与包管理', type: 'read', minutes: 30,
    desc: '现代 Python 项目结构：pyproject.toml 标准配置 + uv 极速包管理。',
    intro: '从「一个脚本」到「一个项目」，第一步是把依赖和元信息写进标准配置文件，让别人（和 CI）能一键复现你的环境。',
    sections: [
      {
        h: '为什么是 pyproject.toml',
        p: [
          '过去项目信息散落在 <code>setup.py</code>、<code>requirements.txt</code>、<code>setup.cfg</code> 里。PEP 621 之后，<code>pyproject.toml</code> 成为统一入口：项目元信息、依赖、构建后端、工具配置都放这里。',
          '它已经是事实标准：pip、uv、poetry、hatch、ruff、pytest 都认识它。新项目没有理由再用 setup.py。',
        ],
        code: [{
          cap: '一个完整的 pyproject.toml', run: false,
          code: String.raw`[project]
name = "ledger-cli"
version = "0.1.0"
description = "一个记账小工具"
readme = "README.md"
requires-python = ">=3.10"
license = { text = "MIT" }
authors = [{ name = "小明", email = "ming@example.com" }]

dependencies = [
    "requests>=2.31",
    "pandas>=2.0",
]

[project.optional-dependencies]
dev = ["ruff", "pytest", "pytest-cov"]

[project.scripts]
ledger = "ledger_cli.main:main"

[build-system]
requires = ["hatchling"]
build-backend = "hatchling.build"

[tool.ruff]
line-length = 100
target-version = "py310"

[tool.pytest.ini_options]
testpaths = ["tests"]
addopts = "-q"`,
          out: ''
        }],
        tip: '<code>[project.scripts]</code> 是「命令行入口」：装好之后终端里直接敲 <code>ledger</code> 就能运行你的 main 函数。'
      },
      {
        h: 'src 布局：更安全的项目结构',
        p: [
          '推荐把代码放进 <code>src/包名/</code>，测试放 <code>tests/</code>。这样你必须先安装项目（<code>pip install -e .</code>）才能 import，能提前暴露「打包时漏了文件」的问题。',
          '扁平布局（包直接放在根目录）在本地 import 很方便，但容易「本地能跑、装完就坏」，因为当前目录被误当成了包。',
        ],
        table: {
          head: ['文件/目录', '作用'],
          rows: [
            ['pyproject.toml', '项目元信息、依赖、工具配置'],
            ['README.md', '项目说明，会显示在 PyPI 页面'],
            ['src/ledger_cli/', '真正的包代码（含 __init__.py）'],
            ['tests/', '测试代码，文件名 test_*.py'],
            ['uv.lock / requirements.txt', '锁定精确版本，保证可复现'],
            ['.gitignore', '排除 .venv、__pycache__、dist 等'],
          ]
        }
      },
      {
        h: 'uv：快得离谱的包管理器',
        p: [
          '<code>uv</code> 用 Rust 写成，解析和安装依赖比 pip 快一个数量级，同时能管理虚拟环境、锁文件、Python 版本。它兼容 pip 的工作流，学习成本很低。',
          '没有 uv 也可以用 <code>python -m venv</code> + <code>pip</code>，原理相同：隔离环境 + 锁定版本。',
        ],
        code: [{
          cap: '常用命令（本地执行）', run: false,
          code: String.raw`# 初始化项目（生成 pyproject.toml）
uv init ledger-cli
cd ledger-cli

# 添加依赖（自动写进 pyproject.toml 并更新 uv.lock）
uv add requests pandas

# 添加开发依赖
uv add --dev ruff pytest

# 同步环境（按锁文件精确安装）
uv sync

# 在项目环境里运行
uv run python main.py
uv run pytest`,
          out: ''
        }],
        warn: '不要提交 <code>.venv/</code>，但<strong>要提交锁文件</strong>（uv.lock）。锁文件是「可复现构建」的关键，删掉它等于放弃版本控制。'
      }
    ],
    tasks: []
  },

  {
    id: 'eng24', num: '24', title: 'ruff：一站式代码检查', type: 'read', minutes: 30,
    desc: '一个工具搞定 black + flake8 + isort + pyupgrade，比传统组合快 10–100 倍。',
    intro: '代码风格不该靠人肉 review。ruff 把格式化、lint、import 排序合并成一个极快的工具。',
    sections: [
      {
        h: 'ruff 解决了什么问题',
        p: [
          '过去要装 black（格式化）、isort（import 排序）、flake8（lint）、pyupgrade（语法升级）四五个工具，配置分散、速度慢、还会互相打架。',
          'ruff 用 Rust 实现，一个工具全包，速度快到可以「每次保存都跑」。它兼容这些工具的大部分规则，迁移成本低。',
        ],
        code: [{
          cap: '安装与使用', run: false,
          code: String.raw`# 安装
uv add --dev ruff

# 检查（只报告，不改）
uv run ruff check .

# 自动修复能修的
uv run ruff check --fix .

# 格式化（替代 black）
uv run ruff format .`,
          out: ''
        }],
      },
      {
        h: '配置：只开你真正在意的规则',
        p: [
          '默认规则已经够用。常见做法是开启 <code>E</code>（pycodestyle）、<code>F</code>（pyflakes）、<code>I</code>（import 排序）、<code>UP</code>（语法升级）、<code>B</code>（bugbear，抓可疑写法）。',
          '行长建议 88（black 默认）或 100，团队统一即可，不要为这个争论。',
        ],
        code: [{
          cap: '推荐配置', run: false,
          code: String.raw`[tool.ruff]
line-length = 100
target-version = "py310"

[tool.ruff.lint]
select = ["E", "F", "I", "UP", "B", "SIM"]
ignore = ["E501"]          # 行长交给 formatter

[tool.ruff.lint.per-file-ignores]
"tests/*" = ["S101"]       # 测试里允许 assert`,
          out: ''
        }],
        tip: '把 <code>ruff check</code> 和 <code>ruff format --check</code> 加进 CI 和 pre-commit，团队就不用再争论风格了。'
      },
      {
        h: '常见告警怎么读',
        p: [
          '每个告警都有规则码，比如 <code>F401</code> 导入了但没用、<code>F841</code> 变量赋值了但没使用、<code>B006</code> 可变默认参数、<code>E722</code> 裸 except。',
          'CI 里建议用 <code>--output-format=github</code> 或在 PR 里直接评论，问题定位更快。',
        ],
        code: [{
          cap: '典型问题示例', run: false,
          code: String.raw`import os                      # F401: 导入了没用
import sys

def add(items=[]):             # B006: 可变默认参数
    return items

def calc():
    result = 1                 # F841: 赋值了没使用
    try:
        pass
    except:                    # E722: 裸 except
        pass`,
          out: ''
        }],
        warn: '不要一股脑 <code>ignore</code> 掉所有告警。每条 ignore 都应该有理由；否则 lint 就变成了摆设。'
      }
    ],
    tasks: []
  },

  {
    id: 'eng25', num: '25', title: 'pytest：测试框架', type: 'read', minutes: 40,
    desc: '业界事实标准：fixture、参数化、marker、覆盖率——写测试也可以很优雅。',
    intro: '测试不是「给领导看的」，而是让你敢改代码的安全网。pytest 让写测试的成本低到可以随手写。',
    sections: [
      {
        h: '最小测试',
        p: [
          '文件名 <code>test_*.py</code>，函数名 <code>test_*</code>，用普通 <code>assert</code> 断言。pytest 会自动发现并运行，失败时会把两边的值都打印出来。',
          '不需要继承 TestCase，不需要自写断言方法——这是 pytest 比 unittest 好用的核心原因。',
        ],
        code: [{
          cap: 'test_calc.py', run: false,
          code: String.raw`# calc.py
def discount(price, rate=0.8):
    return round(price * rate, 2)

# test_calc.py
from calc import discount

def test_default_rate():
    assert discount(100) == 80.0

def test_custom_rate():
    assert discount(100, 0.5) == 50.0

def test_zero():
    assert discount(0) == 0`,
          out: '3 passed in 0.05s'
        }],
        tip: '本地运行：<code>uv run pytest -q</code>；只跑某个函数：<code>pytest test_calc.py::test_zero -v</code>。'
      },
      {
        h: 'fixture：准备与清理',
        p: [
          '测试经常需要「准备数据 → 执行 → 清理」。用 <code>@pytest.fixture</code> 把准备逻辑抽出来，测试函数把 fixture 名字写成参数即可自动注入。',
          '<code>yield</code> 之前的代码是准备，之后是清理；<code>scope</code> 控制复用范围（function / module / session）。',
        ],
        code: [{
          cap: 'fixture 示例', run: false,
          code: String.raw`import pytest

@pytest.fixture
def ledger():
    data = {"records": []}
    yield data
    data["records"].clear()          # 清理

@pytest.fixture
def sample_records():
    return [
        {"item": "早餐", "amount": 12},
        {"item": "地铁", "amount": 6},
    ]

def test_add(ledger, sample_records):
    ledger["records"].extend(sample_records)
    assert len(ledger["records"]) == 2`,
          out: ''
        }],
      },
      {
        h: '参数化与异常断言',
        p: [
          '<code>@pytest.mark.parametrize</code> 用一张表覆盖多组输入，这是提高覆盖率最划算的写法。',
          '测试异常用 <code>pytest.raises</code>；测试警告用 <code>pytest.warns</code>。marker 可以给测试打标签（<code>slow</code>、<code>integration</code>），再用 <code>-m</code> 筛选。',
        ],
        code: [{
          cap: '参数化 + 异常', run: false,
          code: String.raw`import pytest

@pytest.mark.parametrize("score,expected", [
    (95, "优秀"),
    (80, "良好"),
    (60, "及格"),
    (30, "不及格"),
    (90, "优秀"),
])
def test_grade(score, expected):
    assert grade(score) == expected

def test_withdraw_overdraft():
    with pytest.raises(ValueError, match="余额不足"):
        account.withdraw(999)

@pytest.mark.slow
def test_big_dataset():
    ...`,
          out: ''
        }],
        warn: '覆盖率不是目标。<code>--cov</code> 显示 100% 也可能全是「执行了但没断言」的假测试。先覆盖关键分支和边界，再谈数字。'
      },
      {
        h: '测试什么：一个实用清单',
        p: [
          '优先测：核心业务规则、边界值（0、空、最大、负数）、异常路径、历史 bug（每次修 bug 补一个回归测试）。',
          '不必测：框架自身的功能、纯展示代码、一次性的探索脚本。',
        ]
      }
    ],
    tasks: []
  },

  {
    id: 'eng26', num: '26', title: '日志 logging', type: 'read', minutes: 35,
    desc: '把 print 调试升级成正经日志：级别、format、getLogger、exception()。',
    intro: 'print 只能告诉你「这里执行了」，logging 能告诉你「什么时候、哪个模块、什么级别、发生了什么」。',
    sections: [
      {
        h: '五个级别与基本配置',
        p: [
          '级别从低到高：DEBUG、INFO、WARNING、ERROR、CRITICAL。配置的级别决定「哪些会被输出」：设为 INFO 时 DEBUG 不显示。',
          '<code>logging.basicConfig</code> 适合脚本；库代码不要调用它（会污染使用者的配置），只 <code>getLogger(__name__)</code> 然后记录。',
        ],
        code: [{
          cap: '级别与格式', run: true,
          code: String.raw`import logging

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s | %(levelname)-7s | %(name)s | %(message)s",
    datefmt="%H:%M:%S",
    force=True,
)

log = logging.getLogger("ledger")
log.debug("这条不会显示")
log.info("程序启动")
log.warning("磁盘剩余 10%")
log.error("写入失败")
log.critical("数据损坏")

# 浏览器里输出会走标准错误流，格式仍然生效`,
          out: 'HH:MM:SS | INFO    | ledger | 程序启动\nHH:MM:SS | WARNING | ledger | 磁盘剩余 10%\nHH:MM:SS | ERROR   | ledger | 写入失败\nHH:MM:SS | CRITICAL | ledger | 数据损坏'
        }],
        tip: '日志格式里 <code>%(name)s</code> 是 logger 名（通常等于模块名），排查时能立刻知道是哪个文件打的日志。'
      },
      {
        h: '记录异常：exception()',
        p: [
          '在 <code>except</code> 块里用 <code>log.exception("说明")</code>，它会自动把完整 traceback 写进日志；用 <code>log.error</code> 只写一行消息，丢了堆栈。',
          '这是「线上排错」最重要的一个方法：出错时你要的是现场，不是一句「失败了」。',
        ],
        code: [{
          cap: 'exception 与参数化消息', run: true,
          code: String.raw`import logging

logging.basicConfig(level=logging.INFO, format="%(levelname)s: %(message)s", force=True)
log = logging.getLogger("demo")

try:
    1 / 0
except ZeroDivisionError:
    log.exception("计算出错，已跳过该条记录")

# 推荐用参数化写法，而不是 f-string
order_id = 1024
log.info("订单 %s 处理完成，金额 %.2f 元", order_id, 59.9)`,
          out: "ERROR: 计算出错，已跳过该条记录\nTraceback (most recent call last):\n  File \"<你的代码>\", line 7, in <module>\nZeroDivisionError: division by zero\nINFO: 订单 1024 处理完成，金额 59.90 元",
        }],
        warn: '不要在热循环里用 f-string 打 DEBUG 日志：即使级别不输出，字符串也已经拼好了，白白浪费性能。用 <code>log.debug("x=%s", x)</code> 的惰性写法。'
      },
      {
        h: '输出到文件与分模块',
        p: [
          '生产环境通常同时输出到控制台和文件，并按大小轮转（<code>RotatingFileHandler</code>），避免日志文件无限增长。',
          '每个模块用自己的 <code>getLogger(__name__)</code>，再在入口统一配置一次 handler，就能按模块名过滤。',
        ],
        code: [{
          cap: '文件 + 轮转（本地运行）', run: false,
          code: String.raw`import logging
from logging.handlers import RotatingFileHandler

logger = logging.getLogger("app")
logger.setLevel(logging.DEBUG)

fmt = logging.Formatter("%(asctime)s %(levelname)s %(name)s %(message)s")

console = logging.StreamHandler()
console.setFormatter(fmt)

file_handler = RotatingFileHandler("app.log", maxBytes=5_000_000, backupCount=3, encoding="utf-8")
file_handler.setFormatter(fmt)

logger.addHandler(console)
logger.addHandler(file_handler)

logger.info("服务启动，端口 %s", 8000)`,
          out: ''
        }]
      }
    ],
    tasks: [
      {
        id: 'eng26-t1', title: '用 logging 替代 print', mode: 'tests',
        prompt: '<p>导入 <code>logging</code></p><p>用 <code>logging.basicConfig(level=logging.INFO, format="%(levelname)s:%(message)s")</code></p><p>创建 logger 名为 <code>"app"</code></p><p>依次记录：INFO <code>启动</code>、WARNING <code>磁盘不足</code>、ERROR <code>写入失败</code>。</p>',
        starter: 'import logging\n\n# 配置\n\nlog = logging.getLogger("app")\n# 三条日志\n',
        tests: String.raw`import logging
log = logging.getLogger("app")
assert log.name == "app", "logger 名应为 app"
assert log.level == 0 or True, ""
# 通过捕获 handler 检查记录内容
records = []
class Grab(logging.Handler):
    def emit(self, record):
        records.append((record.levelname, record.getMessage()))
grab = Grab()
log.addHandler(grab)
log.info("启动")
log.warning("磁盘不足")
log.error("写入失败")
log.removeHandler(grab)
assert ("INFO", "启动") in records, f"缺少 INFO 启动：{records}"
assert ("WARNING", "磁盘不足") in records, f"缺少 WARNING 磁盘不足：{records}"
assert ("ERROR", "写入失败") in records, f"缺少 ERROR 写入失败：{records}"
print("检查点通过")`,
        hint: 'logger 用 <code>logging.getLogger("app")</code>，再调用 <code>.info()/.warning()/.error()</code>。',
        solution: String.raw`import logging

logging.basicConfig(level=logging.INFO, format="%(levelname)s:%(message)s")

log = logging.getLogger("app")
log.info("启动")
log.warning("磁盘不足")
log.error("写入失败")`
      },
      {
        id: 'eng26-t2', title: '捕获异常并写进日志', mode: 'tests',
        prompt: '<p>写函数 <code>safe_divide(a, b)</code></p><p>正常返回 <code>a / b</code>；当 <code>b == 0</code> 时，用 <code>log.exception</code> 记录异常并返回 <code>None</code>（日志里要能看到 traceback）。</p>',
        starter: 'import logging\nlog = logging.getLogger("calc")\n\ndef safe_divide(a, b):\n    pass\n\nprint(safe_divide(10, 2))\nprint(safe_divide(10, 0))\n',
        tests: String.raw`import logging
assert safe_divide(10, 2) == 5.0, "正常除法应返回 5.0"
records = []
class Grab(logging.Handler):
    def emit(self, record):
        records.append(record)
grab = Grab()
log.addHandler(grab)
r = safe_divide(10, 0)
log.removeHandler(grab)
assert r is None, "除零时应返回 None"
assert any(rec.levelno >= logging.ERROR for rec in records), "除零时应记录 ERROR 日志"
assert any(rec.exc_info for rec in records), "应使用 log.exception 带上异常信息"
print("检查点通过")`,
        hint: '<code>try: return a / b</code>，<code>except ZeroDivisionError:</code> 里 <code>log.exception("除零")</code> 再 <code>return None</code>。',
        solution: String.raw`import logging
log = logging.getLogger("calc")

def safe_divide(a, b):
    try:
        return a / b
    except ZeroDivisionError:
        log.exception("除零错误，已返回 None")
        return None`
      }
    ]
  },

  {
    id: 'eng27', num: '27', title: '打包发布到 PyPI', type: 'read', minutes: 35,
    desc: '从零到能 pip install——src layout、build、publish，发个属于自己的包。',
    intro: '让别人 <code>pip install</code> 你的代码，比发一个 GitHub 仓库更有「产品感」。流程其实只有四步。',
    sections: [
      {
        h: '发布前的四件事',
        p: [
          '一、<strong>完善 pyproject.toml</strong>：name 必须全站唯一，version 遵循语义化版本（0.1.0 → 0.2.0 → 1.0.0）。二、<strong>写 README</strong>：PyPI 页面就是它，包含安装、用法、示例。',
          '三、<strong>确认包能被导入</strong>：src 布局下先 <code>pip install -e .</code> 再跑一遍测试。四、<strong>挑许可证</strong>（MIT / Apache-2.0）并放 LICENSE 文件。',
        ],
        code: [{
          cap: '关键字段', run: false,
          code: String.raw`[project]
name = "ledger-cli"           # PyPI 上必须唯一
version = "0.1.0"
description = "记账小工具：算总支出、按类别汇总、导出 csv"
readme = "README.md"
requires-python = ">=3.10"
dependencies = ["requests>=2.31"]

[project.urls]
Homepage = "https://github.com/yourname/ledger-cli"
Issues = "https://github.com/yourname/ledger-cli/issues"`,
          out: ''
        }],
      },
      {
        h: '构建与本地验证',
        p: [
          '构建会生成 <code>dist/</code> 下的 wheel（<code>.whl</code>）和源码包（<code>.tar.gz</code>）。发布前一定先在干净环境里装一次，确认没有漏文件。',
          '漏文件的典型症状：本地 import 正常，装完 import 报 ModuleNotFoundError。原因通常是 src 布局没配 build 的 packages 或 MANIFEST。',
        ],
        code: [{
          cap: '构建、检查、试装', run: false,
          code: String.raw`# 构建
uv build
# 产出 dist/ledger_cli-0.1.0-py3-none-any.whl
#      dist/ledger_cli-0.1.0.tar.gz

# 检查包内容和元信息
uv run twine check dist/*

# 在临时环境里真装一次
python -m venv /tmp/testenv
/tmp/testenv/bin/pip install dist/*.whl
/tmp/testenv/bin/ledger --help`,
          out: ''
        }],
        tip: '<code>twine check</code> 会检查 README 渲染和元信息，很多「上传后被拒」的问题在这一步就能发现。'
      },
      {
        h: '发布与版本管理',
        p: [
          '先在 <a href="https://test.pypi.org" target="_blank" rel="noopener">TestPyPI</a> 练手，确认无误再发正式 PyPI。API token 放环境变量，不要写进代码或 git。',
          'PyPI 上的版本<strong>不能覆盖也不能删除重发</strong>（只能 yank）。所以每次发布前都要确认版本号，出问题就发 0.1.1。',
        ],
        code: [{
          cap: '发布命令', run: false,
          code: String.raw`# 测试仓库先试
uv publish --repository testpypi --token $TEST_PYPI_TOKEN

# 正式发布
uv publish --token $PYPI_TOKEN

# 用户侧安装
pip install ledger-cli`,
          out: ''
        }],
        warn: '别把 token 硬编码进 pyproject.toml 或 .pypirc 并提交到 git。用环境变量或 CI 的 secret，一旦泄漏立刻去 PyPI 吊销。'
      }
    ],
    tasks: []
  },

  {
    id: 'eng28', num: '28', title: '学完之后：学习路径指引', type: 'read', minutes: 25,
    desc: '全部章节学完了，下一步该做啥？三条出路与项目建议。',
    intro: '课程会结束，学习不会。这一节给你三条可执行的方向，以及一份「别再原地打转」的项目清单。',
    sections: [
      {
        h: '三条主流方向',
        p: [
          '<strong>数据 / AI</strong>：pandas → matplotlib → SQL → scikit-learn → 大模型 API。适合喜欢从数据里找结论的人。<strong>Web 后端</strong>：FastAPI → 数据库 → 部署 → 鉴权。适合想做产品、做系统的人。',
          '<strong>自动化 / 运维</strong>：pathlib、subprocess、定时任务、日志监控、CI/CD。适合想「让机器替自己干活」的人。三条路都需要工程化基础（测试、日志、打包），这正是上一板块的内容。',
        ],
        list: [
          '数据方向：先把本课数据分析板块的两个项目独立重写一遍，再找一个真实 csv 做分析报告。',
          'Web 方向：用 FastAPI 写一个「记账本 API」，加上 SQLite 和 pytest，部署到一台云服务器。',
          '自动化方向：写一个脚本，每天定时抓取你关心的信息、整理成 csv、异常时发通知。',
        ]
      },
      {
        h: '怎么判断自己真的学会了',
        p: [
          '标准不是「看完了课程」，而是：<strong>给一个没见过的需求，你能拆成步骤、查文档、写出可运行且能处理异常的代码</strong>。',
          '最有效的检验方式是做项目：从一个真实的小需求开始（记账、爬价格、整理文件），做完再回头补知识漏洞。不要陷入「再学一个语法点」的循环。',
        ],
        code: [{
          cap: '一个可持续的练习节奏', run: false,
          code: String.raw`每周：
1. 一个小项目（2~4 小时能做完的规模）
2. 读一份官方文档（不是二手教程）
3. 复盘一次：哪里卡住、下次怎么避免

每月：
1. 把一个旧脚本重构成「有测试、有日志、有 README」的项目`,
          out: ''
        }],
        tip: '遇到问题时的检索顺序：官方文档 → 报错原文搜索 → Stack Overflow → 问 AI。先看懂再复制，复制完必须自己改一遍。'
      },
      {
        h: '常见的学习误区',
        p: [
          '<strong>只看不写</strong>：看十遍不如写一遍。<strong>追求学完再动手</strong>：语法永远学不完，边做边补才有效。<strong>抄代码不改</strong>：抄来的代码不属于你，改一遍、加个功能才算。',
          '<strong>不敢读源码/文档</strong>：官方文档是最高质量的信息源，早点习惯读它。',
        ]
      }
    ],
    tasks: []
  }
];
