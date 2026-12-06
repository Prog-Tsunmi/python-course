// Python 基础板块（16 节）
export default [
  {
    id: 'basic00', num: '00', title: '为什么学 Python', type: 'read', minutes: 10,
    desc: '正式开课前的开胃菜——Python 为什么火、能干啥、值不值得学。',
    intro: '在写第一行代码之前，先搞清楚这门语言的位置：它擅长什么、不擅长什么，以及这门课打算怎么带你学。',
    sections: [
      {
        h: 'Python 是什么',
        p: [
          'Python 是一门通用编程语言，由 Guido van Rossum 在 1991 年发布。它最大的特点是<strong>代码接近自然语言</strong>：同样的功能，Python 往往比 C++、Java 少写一半以上的代码。',
          '它不追求最快的运行速度，而是追求<strong>最快的开发速度</strong>。这让它成为数据分析、人工智能、自动化脚本、Web 后端、爬虫这些领域的默认选择之一。',
        ],
        code: [{
          cap: '同样一件事，Python 只需要一行', run: true,
          code: String.raw`names = ["小明", "小红", "小刚"]
for name in names:
    print(f"你好，{name}！")`,
          out: '你好，小明！\n你好，小红！\n你好，小刚！'
        }],
      },
      {
        h: 'Python 能做什么',
        p: ['下面这些方向，学完本课都能摸到门槛；其中爬虫和数据分析，本课有完整板块。'],
        table: {
          head: ['方向', '典型用途', '常用工具'],
          rows: [
            ['数据分析', '清洗表格、算指标、出图表、写分析报告', 'pandas、matplotlib'],
            ['爬虫', '批量抓取网页/接口数据，做价格监控、信息聚合', 'requests、BeautifulSoup'],
            ['人工智能', '训练模型、调用大模型 API、图像识别', 'PyTorch、scikit-learn'],
            ['Web 后端', '网站接口、后台服务、内部系统', 'FastAPI、Django'],
            ['自动化办公', '批量改文件名、处理 Excel、发邮件、定时任务', 'pathlib、openpyxl'],
            ['工程与运维', '写命令行工具、打包发布、写测试和日志', 'pytest、ruff、logging'],
          ]
        }
      },
      {
        h: '为什么它适合零基础',
        p: [
          '第一，<strong>语法负担小</strong>：不用写分号、不用声明变量类型、不用管内存分配，你能把注意力放在「怎么解决问题」而不是「怎么讨好编译器」。',
          '第二，<strong>反馈快</strong>：写完立刻能跑，报错信息也相对好读。第三，<strong>生态大</strong>：你遇到的绝大多数需求，都已经有人写好了库。',
        ],
        tip: '别把「学语法」当成目标。真正的目标是：看到一个需求，能拆成几步，再挑合适的语法和库把它做出来。'
      },
      {
        h: '这门课怎么用',
        p: [
          '每节课由三部分组成：<strong>讲解</strong>（读）、<strong>示例代码</strong>（点「运行」当场看结果）、<strong>练习题</strong>（写完提交，系统自动判分）。',
          '练习全部通过，本节才算通关，下一节自动解锁。这样做的原因是：看懂和写出来是两种能力，只有写出来才算真的会。',
          '所有代码都在你的浏览器里运行，用的是编译成 WebAssembly 的 CPython，不需要安装任何东西，也不会把代码传到服务器。',
        ],
        list: [
          '读不懂的地方，先把示例代码改一改再运行，看结果怎么变——这是最快的理解方式。',
          '练习卡住时先看「提示」，实在不行再看「参考答案」，但看完要合上重写一遍。',
          '学习进度保存在本机浏览器里，换设备或清缓存会丢失（可以用「重置学习进度」重新开始）。',
        ]
      }
    ],
    tasks: []
  },

  {
    id: 'basic01', num: '01', title: 'Python 安装与第一个程序', type: 'read', minutes: 15,
    desc: '认识 Python，写下第一行代码——本课在浏览器里跑，不用装环境。',
    intro: '这一节解决两个问题：Python 到底怎么跑起来，以及 print 为什么是所有教程的第一行。',
    sections: [
      {
        h: '三个概念：解释器、终端、编辑器',
        p: [
          '<strong>解释器</strong>是真正执行 Python 代码的程序（Windows 上叫 python.exe）。<strong>终端</strong>是你输入命令、看到输出的黑窗口。<strong>编辑器</strong>是写代码的地方，比如 VS Code、PyCharm。',
          '本地学习的标准流程是：在编辑器里写好 .py 文件 → 在终端里输入 <code>python 文件名.py</code> → 解释器逐行执行 → 结果打印在终端。',
        ],
        code: [{
          cap: '本地安装与验证（这些命令在终端里执行）', run: false,
          code: String.raw`# 1. 到 python.org 下载 3.12 或更新版本，安装时勾选 "Add to PATH"
# 2. 安装完成后打开终端，验证版本
python --version
# Python 3.12.4

# 3. 新建 hello.py，写入下面两行，然后运行
# python hello.py`,
          out: 'Python 3.12.4'
        }],
        tip: 'macOS / Linux 上如果 <code>python</code> 不存在，试试 <code>python3</code>。Windows 装完没反应，多半是安装时没勾 PATH。'
      },
      {
        h: '第一个程序：print',
        p: [
          '<code>print()</code> 是 Python 最常用的函数，作用是把括号里的内容输出到屏幕上。字符串要用引号包起来，单引号和双引号都行，成对即可。',
        ],
        code: [{
          cap: '第一行代码', run: true,
          code: String.raw`print("Hello, Python!")
print('你好，世界')
print(1 + 2)`,
          out: 'Hello, Python!\n你好，世界\n3'
        }],
      },
      {
        h: 'print 的几个常用写法',
        p: [
          '多个值之间用逗号分隔，print 会自动加空格；想改变分隔符用 <code>sep</code>，想改变结尾用 <code>end</code>（默认是换行）。',
          'f-string 是目前最推荐的拼接方式：字符串前面加 <code>f</code>，花括号里可以直接写变量或表达式。',
        ],
        code: [{
          cap: '分隔符、结尾与 f-string', run: true,
          code: String.raw`name = "小明"
score = 92

print("姓名", name)                 # 逗号分隔，自动加空格
print("姓名", name, sep="：")       # 自定义分隔符
print("处理中", end="…")            # 不换行
print("完成")

print(f"{name} 的成绩是 {score} 分，比 60 分高 {score - 60} 分")`,
          out: '姓名 小明\n姓名：小明\n处理中…完成\n小明 的成绩是 92 分，比 60 分高 32 分'
        }],
        warn: "字符串里的引号必须成对：<code>print(\"你好)</code> 少一个右引号就会报 SyntaxError。中文引号“”不是合法引号，写代码时务必用英文引号。"
      },
      {
        h: '第一次读报错',
        p: [
          '新手最容易被报错吓住。其实报错信息结构固定：最后一行是<strong>错误类型和原因</strong>，上面几行是<strong>出错的调用路径</strong>，注意 <code>line N</code> 就是行号。',
          '下面这段代码故意少了一个右括号，运行一下看看报错长什么样——本课所有示例都可以点「运行」。',
        ],
        code: [{
          cap: '故意报错，认识 SyntaxError（不点运行，先看报错长什么样）', run: false,
          code: String.raw`print("你好"`,
          out: String.raw`  File "<你的代码>", line 1
    print("你好"
          ^
SyntaxError: '(' was never closed`,
        }],
        list: [
          '<code>SyntaxError</code>：语法写错了，通常是最容易修的，看行号即可。',
          '<code>NameError</code>：用了一个没定义的名字，常见于拼写错误。',
          '<code>TypeError</code>：类型对不上，比如字符串加数字。',
          '<code>IndentationError</code>：缩进不对，Python 用缩进表示代码块。',
        ]
      }
    ],
    tasks: [
      {
        id: 'basic01-t1', title: '向 Python 打个招呼', mode: 'output',
        prompt: '<p>用 <code>print()</code> 输出一行：<code>你好，Python！</code>（注意中文全角感叹号）。</p>',
        starter: '# 在下面写一行 print\n',
        expect: '你好，Python！',
        hint: '字符串要用引号包住，中文标点也要原样写在引号里。',
        solution: 'print("你好，Python！")'
      },
      {
        id: 'basic01-t2', title: '输出三行信息', mode: 'output',
        prompt: '<p>用三次 print，依次输出下面三行（内容一个字都不能差）：</p><ul><li><code>姓名：小明</code></li><li><code>年龄：13</code></li><li><code>城市：东莞</code></li></ul>',
        starter: '# 第一行已经写好了，补上后两行\nprint("姓名：小明")\n',
        expect: '姓名：小明\n年龄：13\n城市：东莞',
        hint: '年龄是数字，可以直接写在 print 里，print 会自动转成文字输出。',
        solution: 'print("姓名：小明")\nprint("年龄：13")\nprint("城市：东莞")'
      }
    ]
  },

  {
    id: 'basic02', num: '02', title: '基本数据类型与变量', type: 'read', minutes: 40,
    desc: '从 print 开始，掌握字符串、数字、变量赋值——能让 Python 开口说话。',
    intro: '编程的本质是「拿数据做计算」。这一节把 Python 最基础的五种数据摆清楚，并学会用变量给它们起名字。',
    sections: [
      {
        h: '五种最基础的类型',
        p: [
          'Python 里每个值都有类型，但变量不需要提前声明类型，赋值时自动确定。用 <code>type()</code> 可以查看一个值的类型。',
        ],
        table: {
          head: ['类型', '写法示例', '说明'],
          rows: [
            ['int（整数）', '<code>13</code>、<code>-7</code>', '没有大小限制，不会溢出'],
            ['float（浮点）', '<code>3.14</code>、<code>1.5e3</code>', '有精度误差，金额计算要小心'],
            ['str（字符串）', '<code>"小明"</code>、<code>\'abc\'</code>', '不可变，所有文本都是 str'],
            ['bool（布尔）', '<code>True</code> / <code>False</code>', '首字母大写，常用于判断'],
            ['NoneType（空值）', '<code>None</code>', '表示「还没有值」'],
          ]
        },
        code: [{
          cap: '查看类型', run: true,
          code: String.raw`print(type(13))
print(type(3.14))
print(type("13"))
print(type(True))
print(type(None))`,
          out: "<class 'int'>\n<class 'float'>\n<class 'str'>\n<class 'bool'>\n<class 'NoneType'>"
        }],
      },
      {
        h: '变量：给数据起个名字',
        p: [
          '用 <code>=</code> 把右边的值交给左边的名字。<code>=</code> 在这里不是「相等」，而是「赋值」，这是新手最容易误解的符号。',
          '命名规则：只能由字母、数字、下划线组成，不能以数字开头，区分大小写。习惯上用<strong>小写加下划线</strong>（snake_case），比如 <code>user_name</code>、<code>total_price</code>。',
        ],
        code: [{
          cap: '赋值、交换、增量', run: true,
          code: String.raw`price = 12.5
count = 3
total = price * count
print(f"总价 {total} 元")

# 交换两个变量，Python 不需要中间变量
a, b = 1, 2
a, b = b, a
print(a, b)

count += 1        # 等价于 count = count + 1
print(count)`,
          out: '总价 37.5 元\n2 1\n4'
        }],
        warn: '不要把变量名写成 <code>list</code>、<code>dict</code>、<code>type</code>、<code>sum</code> 这类内置名字，会把原来的函数覆盖掉，后面调用时就会报「不是可调用对象」。'
      },
      {
        h: '数字运算与精度陷阱',
        p: [
          '加减乘除之外，<code>//</code> 是整除、<code>%</code> 取余、<code>**</code> 是乘方。整数除以整数得到浮点数，这一点和 C 语言不同。',
          '浮点数在计算机里是二进制近似值，<code>0.1 + 0.2</code> 不等于 0.3。涉及金额时，通常用 <code>round()</code> 保留两位，或改用 <code>decimal</code> 模块。',
        ],
        code: [{
          cap: '运算与浮点误差', run: true,
          code: String.raw`print(7 / 2)        # 3.5
print(7 // 2)       # 3
print(7 % 2)        # 1
print(2 ** 10)      # 1024

print(0.1 + 0.2)            # 0.30000000000000004
print(round(0.1 + 0.2, 2))  # 0.3
print(round(2.675, 2))      # 2.67，二进制误差导致

from decimal import Decimal
print(Decimal("0.1") + Decimal("0.2"))   # 0.3，精确`,
          out: '3.5\n3\n1\n1024\n0.30000000000000004\n0.3\n2.67\n0.3'
        }],
        tip: '金额场景推荐：整数存「分」，展示时再除以 100；或者用 <code>decimal.Decimal</code>。不要用 float 直接累加金额。'
      },
      {
        h: '字符串的常用操作',
        p: [
          '字符串可以用 <code>+</code> 拼接、用 <code>*</code> 重复；<code>len()</code> 取长度；<code>[]</code> 取单个字符或切片。切片规则是<strong>左闭右开</strong>：<code>s[1:3]</code> 取下标 1、2 两个字符。',
          '常用的还有 <code>strip()</code> 去首尾空白、<code>replace()</code> 替换、<code>split()</code> 切分、<code>join()</code> 合并，以及大小写转换。',
        ],
        code: [{
          cap: '拼接、切片与方法', run: true,
          code: String.raw`s = "  Hello, Python  "
print(len(s))
print(repr(s.strip()))       # 去掉首尾空格
print(s.strip().lower())
print(s.strip().upper())
print(s.replace("Python", "World"))
print(s.strip()[0:5])        # 左闭右开：下标 0~4

csv_line = "小明,13,东莞"
parts = csv_line.split(",")
print(parts)
print(" | ".join(parts))
print("-" * 20)`,
          out: '17\n\'Hello, Python\'\nhello, python\nHELLO, PYTHON\n  Hello, World  \nHello\n[\'小明\', \'13\', \'东莞\']\n小明 | 13 | 东莞\n--------------------'
        }],
      },
      {
        h: '类型转换',
        p: [
          '输入的数据默认都是字符串（比如从文件、从网页、从输入框拿到的），要算数就必须先转成数字。三个最常用的转换函数是 <code>int()</code>、<code>float()</code>、<code>str()</code>。',
          '转换失败会抛 <code>ValueError</code>，所以真实项目里转换前通常要先校验格式。',
        ],
        code: [{
          cap: '转换与校验', run: true,
          code: String.raw`age_text = "13"
age = int(age_text)
print(age + 1)

price = "12.50"
print(float(price) * 2)

print(str(100) + "元")
print(int(" 42 "))          # 会自动忽略首尾空白

try:
    print(int("十三"))
except ValueError as e:
    print("转换失败：", e)`,
          out: '14\n25.0\n100元\n42\n转换失败： invalid literal for int() with base 10: \'十三\''
        }],
      }
    ],
    tasks: [
      {
        id: 'basic02-t1', title: '用 f-string 算总价', mode: 'tests',
        prompt: '<p>已知单价 <code>price = 12.5</code>、数量 <code>count = 4</code>，请计算总价并赋值给 <code>total</code>，然后用 f-string 打印：</p><p><code>总价：50.0 元</code></p><p>（total 必须是数字类型，不能是字符串。）</p>',
        starter: 'price = 12.5\ncount = 4\n\n# 计算总价，赋值给 total\ntotal = ?\n\n# 打印 f"总价：{total} 元"\n',
        tests: String.raw`assert isinstance(total, (int, float)), "total 应该是数字，不能用字符串拼接"
assert abs(total - 50.0) < 1e-9, f"总价应为 50.0，当前是 {total}"
assert "总价：50.0 元" in str(out_text), "输出格式应为：总价：50.0 元"`,
        hint: '乘法用 <code>*</code>；打印时把变量放进 f-string 的花括号里。判题会读取你打印的内容，所以这一题必须真的 print。',
        solution: String.raw`price = 12.5
count = 4
total = price * count
print(f"总价：{total} 元")`
      },
      {
        id: 'basic02-t2', title: '把文本转成数字再相加', mode: 'tests',
        prompt: '<p>下面两个值是字符串，请把它们转成整数，相加后赋值给 <code>result</code>，并打印 <code>result</code>。</p><p><code>a = "18"</code>，<code>b = "24"</code>，期望输出 <code>42</code>。</p>',
        starter: 'a = "18"\nb = "24"\n\n# 转成整数并相加\nresult = ?\nprint(result)\n',
        tests: String.raw`assert result == 42, f"result 应为整数 42，当前是 {result!r}（类型 {type(result).__name__}）"
print("检查点通过：result =", result)`,
        hint: '用 <code>int("18")</code> 把字符串转成整数，注意别写成 <code>a + b</code>，那会得到 "1824"。',
        solution: String.raw`a = "18"
b = "24"
result = int(a) + int(b)
print(result)`
      },
      {
        id: 'basic02-t3', title: '去掉空格并统计长度', mode: 'tests',
        prompt: '<p>给定 <code>text = "   Python 很有趣   "</code></p><p>1. 用 <code>strip()</code> 去掉首尾空格，结果存到 <code>clean</code>；<br>2. 统计 <code>clean</code> 的长度，存到 <code>length</code>；<br>3. 用 print 输出长度。</p>',
        starter: 'text = "   Python 很有趣   "\n\nclean = ?\nlength = ?\nprint(length)\n',
        tests: String.raw`assert clean == "Python 很有趣", f"clean 应该是去掉首尾空格后的文本，当前是 {clean!r}"
assert length == 10, f"length 应为 10，当前是 {length}"
print("检查点通过：长度", length)`,
        hint: '长度用 <code>len()</code>；「Python」6 个字符、「很有趣」3 个、中间空格 1 个，一共 10。',
        solution: String.raw`text = "   Python 很有趣   "
clean = text.strip()
length = len(clean)
print(length)`
      }
    ]
  },

  {
    id: 'basic03', num: '03', title: 'List 与 Tuple', type: 'read', minutes: 40,
    desc: '有序列表与不可变元组，最常用的两种容器类型。',
    intro: '一个变量只装一个值远远不够。列表让你把一串数据装在一起，元组则提供「不许改」的版本。',
    sections: [
      {
        h: '创建与访问',
        p: [
          '列表用方括号写，元素用逗号分隔，元素类型可以不同。下标从 <strong>0</strong> 开始，负数表示从末尾倒数：<code>-1</code> 是最后一个。',
          '切片 <code>lst[start:stop:step]</code> 同样是左闭右开，省略 start 表示从头，省略 stop 表示到尾。',
        ],
        code: [{
          cap: '索引与切片', run: true,
          code: String.raw`scores = [92, 78, 85, 66, 90]
print(scores[0], scores[-1])
print(scores[1:3])      # [78, 85]
print(scores[:2])       # [92, 78]
print(scores[::2])      # 每隔一个取
print(scores[::-1])     # 倒序
print(len(scores), max(scores), min(scores), sum(scores))`,
          out: "92 90\n[78, 85]\n[92, 78]\n[92, 85, 90]\n[90, 66, 85, 78, 92]\n5 92 66 411"
        }],
        tip: '切片永远返回新列表，不会改动原列表。这也是「复制一个列表」最常用的写法：<code>new = old[:]</code>。'
      },
      {
        h: '增、删、改',
        p: [
          '列表是<strong>可变</strong>的：<code>append</code> 末尾追加、<code>insert</code> 指定位置插入、<code>extend</code> 拼接另一个列表、<code>remove</code> 按值删除、<code>pop</code> 按下标弹出。',
          '注意：<code>append</code> 只加一个元素，如果塞进去的是列表，会变成「列表套列表」；想把元素摊平要用 <code>extend</code>。',
        ],
        code: [{
          cap: '常用增删改', run: true,
          code: String.raw`cart = ["苹果", "香蕉"]
cart.append("牛奶")
cart.insert(0, "面包")
cart.extend(["鸡蛋", "茶叶"])
print(cart)

cart.remove("香蕉")        # 按值删除，值不存在会报 ValueError
last = cart.pop()          # 弹出末尾
print(cart, "| 弹出：", last)

cart[0] = "全麦面包"        # 按下标修改
print(cart)
print("苹果" in cart, "西瓜" in cart)`,
          out: "['面包', '苹果', '香蕉', '牛奶', '鸡蛋', '茶叶']\n['面包', '苹果', '牛奶', '鸡蛋'] | 弹出： 茶叶\n['全麦面包', '苹果', '牛奶', '鸡蛋']\nTrue False"
        }],
        warn: '<code>remove</code> 按值删、<code>pop</code> 按下标删，两者搞混是高频 bug：<code>cart.remove(0)</code> 会去找值为 0 的元素并报错。'
      },
      {
        h: '排序与列表推导式',
        p: [
          '<code>sort()</code> 原地排序（改变原列表，返回 None），<code>sorted()</code> 返回新列表。两者都支持 <code>reverse</code> 和 <code>key</code> 参数。',
          '列表推导式是 Python 最优雅的语法之一：<code>[表达式 for 变量 in 可迭代对象 if 条件]</code>，一行完成「筛选 + 转换」。',
        ],
        code: [{
          cap: '排序与推导式', run: true,
          code: String.raw`scores = [92, 78, 85, 66, 90]
print(sorted(scores))
print(sorted(scores, reverse=True))

students = [("小明", 92), ("小红", 78), ("小刚", 85)]
print(sorted(students, key=lambda x: x[1], reverse=True))

passed = [s for s in scores if s >= 80]
print(passed)

doubled = [s * 2 for s in scores]
print(doubled)

names = [f"同学{i}" for i in range(1, 4)]
print(names)`,
          out: "[66, 78, 85, 90, 92]\n[92, 90, 85, 78, 66]\n[('小明', 92), ('小刚', 85), ('小红', 78)]\n[92, 85, 90]\n[184, 156, 170, 132, 180]\n['同学1', '同学2', '同学3']"
        }],
      },
      {
        h: 'Tuple：不可变的序列',
        p: [
          '元组用圆括号写，一旦创建就不能增删改。它的用途是表达「一组固定的值」，比如坐标 <code>(x, y)</code>、一条记录 <code>("小明", 13)</code>。',
          '单元素元组必须带逗号：<code>(1,)</code>，否则 <code>(1)</code> 只是一个加了括号的整数。元组可以解包，非常适合函数返回多个值。',
        ],
        code: [{
          cap: '元组与解包', run: true,
          code: String.raw`point = (3, 5)
x, y = point
print(x, y)

single = (1,)          # 注意逗号
print(type(single), len(single))
print(type((1)))       # 这是 int，不是 tuple

def min_max(nums):
    return min(nums), max(nums)

low, high = min_max([4, 8, 1, 9])
print(low, high)

# 元组不可变：下面这行会报错
try:
    point[0] = 10
except TypeError as e:
    print("不能修改元组：", e)`,
          out: '3 5\n<class \'tuple\'> 1\n<class \'int\'>\n1 9\n不能修改元组： \'tuple\' object does not support item assignment'
        }],
        tip: '经验法则：需要改动就用 list，需要固定、可当字典键、可安全共享就用 tuple。'
      }
    ],
    tasks: [
      {
        id: 'basic03-t1', title: '取出前三名', mode: 'tests',
        prompt: '<p>给定成绩列表 <code>scores = [92, 78, 85, 66, 90, 73]</code>：</p><ul><li>用排序得到从高到低的列表，存到 <code>ranked</code>（不要改动原列表）；</li><li>取前三名存到 <code>top3</code>；</li><li>打印 <code>top3</code>。</li></ul>',
        starter: 'scores = [92, 78, 85, 66, 90, 73]\n\nranked = ?\ntop3 = ?\nprint(top3)\n',
        tests: String.raw`assert scores == [92, 78, 85, 66, 90, 73], "不能改动原列表 scores"
assert ranked == [92, 90, 85, 78, 73, 66], f"ranked 应为降序排列，当前是 {ranked}"
assert top3 == [92, 90, 85], f"top3 应为前三名，当前是 {top3}"
print("检查点通过：", top3)`,
        hint: '用 <code>sorted(scores, reverse=True)</code> 得到降序新列表，再用切片 <code>[:3]</code> 取前三。',
        solution: String.raw`scores = [92, 78, 85, 66, 90, 73]
ranked = sorted(scores, reverse=True)
top3 = ranked[:3]
print(top3)`
      },
      {
        id: 'basic03-t2', title: '筛选与加倍', mode: 'tests',
        prompt: '<p>给定 <code>nums = [3, 8, 12, 5, 20, 2]</code>，请用<strong>列表推导式</strong>：</p><ul><li>把所有大于 6 的数挑出来，存到 <code>big</code>；</li><li>把 <code>big</code> 里每个数乘 2，存到 <code>doubled</code>。</li></ul>',
        starter: 'nums = [3, 8, 12, 5, 20, 2]\n\nbig = ?\ndoubled = ?\nprint(doubled)\n',
        tests: String.raw`assert big == [8, 12, 20], f"big 应为 [8, 12, 20]，当前是 {big}"
assert doubled == [16, 24, 40], f"doubled 应为 [16, 24, 40]，当前是 {doubled}"
print("检查点通过：", doubled)`,
        hint: '形式是 <code>[x for x in nums if x > 6]</code>，第二步再对 big 做一次推导。',
        solution: String.raw`nums = [3, 8, 12, 5, 20, 2]
big = [x for x in nums if x > 6]
doubled = [x * 2 for x in big]
print(doubled)`
      },
      {
        id: 'basic03-t3', title: '用元组返回两个结果', mode: 'tests',
        prompt: '<p>写一个函数 <code>stats(nums)</code>，用元组返回 <code>(最小值, 最大值)</code>。调用 <code>stats([4, 9, 2, 7])</code> 并把结果解包到 <code>low, high</code>。</p>',
        starter: 'def stats(nums):\n    # 返回 (最小值, 最大值)\n    pass\n\nlow, high = ?\nprint(low, high)\n',
        tests: String.raw`assert callable(stats), "需要定义函数 stats"
assert stats([4, 9, 2, 7]) == (2, 9), f"stats([4,9,2,7]) 应返回 (2, 9)，当前是 {stats([4, 9, 2, 7])}"
assert (low, high) == (2, 9), f"解包结果应为 2 和 9，当前是 {low} 和 {high}"
print("检查点通过：", low, high)`,
        hint: '<code>return min(nums), max(nums)</code> 会自动打包成一个元组；调用处写 <code>low, high = stats([4, 9, 2, 7])</code>。',
        solution: String.raw`def stats(nums):
    return min(nums), max(nums)

low, high = stats([4, 9, 2, 7])
print(low, high)`
      }
    ]
  },

  {
    id: 'basic04', num: '04', title: 'Dict 与 Set', type: 'read', minutes: 45,
    desc: '键值字典 + 去重集合，配合 List/Tuple 走遍数据世界。',
    intro: '字典解决「按名字查东西」，集合解决「去重与集合运算」。这两个结构在真实项目里的出场率极高。',
    sections: [
      {
        h: '字典：键值对',
        p: [
          '字典用花括号写，形如 <code>{键: 值}</code>。键必须是不可变类型（字符串、数字、元组），值可以是任何东西。查找是按下标/键直接定位，速度与数据量无关。',
          '读不存在的键会抛 <code>KeyError</code>。更安全的读法是 <code>get(键, 默认值)</code>，键不存在时返回默认值而不报错。',
        ],
        code: [{
          cap: '创建、读取、修改', run: true,
          code: String.raw`student = {"name": "小明", "age": 13, "city": "东莞"}
print(student["name"])
print(student.get("score"))          # None
print(student.get("score", 0))       # 0

student["score"] = 92                # 有则改，无则加
student["age"] += 1
print(student)

del student["city"]                  # 删除键
print(student)
print("name" in student, "city" in student)
print(len(student))`,
          out: "小明\nNone\n0\n{'name': '小明', 'age': 14, 'city': '东莞', 'score': 92}\n{'name': '小明', 'age': 14, 'score': 92}\nTrue False\n3"
        }],
      },
      {
        h: '遍历字典的三种姿势',
        p: [
          '直接 <code>for k in d</code> 拿到的是键；<code>d.keys()</code> 是键、<code>d.values()</code> 是值、<code>d.items()</code> 是键值对元组。需要同时拿键和值时用 <code>items()</code>。',
          '遍历时<strong>不能增删键</strong>，会抛 RuntimeError。要改就先整理好，再一次性更新。',
        ],
        code: [{
          cap: '遍历与统计', run: true,
          code: String.raw`prices = {"苹果": 5.5, "香蕉": 3.2, "牛奶": 12.0}

for name in prices:
    print(name, end=" ")
print()

for name, price in prices.items():
    print(f"{name}: {price} 元")

total = sum(prices.values())
print("合计", total)

# 词频统计：字典最常见的用法
words = ["苹果", "香蕉", "苹果", "牛奶", "苹果"]
counter = {}
for w in words:
    counter[w] = counter.get(w, 0) + 1
print(counter)`,
          out: '苹果 香蕉 牛奶 \n苹果: 5.5 元\n香蕉: 3.2 元\n牛奶: 12.0 元\n合计 20.7\n{\'苹果\': 3, \'香蕉\': 1, \'牛奶\': 1}'
        }],
        tip: '计数还可以用 <code>collections.Counter(words)</code>，一行搞定；<code>most_common(3)</code> 直接取前三。'
      },
      {
        h: '集合：自动去重与集合运算',
        p: [
          '集合用 <code>{1, 2, 3}</code> 或 <code>set(可迭代对象)</code> 创建。它<strong>没有顺序、没有下标、元素不重复</strong>，所以适合去重和成员判断。',
          '注意：<code>{}</code> 是空字典而不是空集合，空集合要写 <code>set()</code>。',
        ],
        code: [{
          cap: '去重与交并差', run: true,
          code: String.raw`tags = {"python", "爬虫", "python", "数据"}
print(tags, len(tags))

a = {1, 2, 3, 4}
b = {3, 4, 5}
print("交集", a & b)
print("并集", a | b)
print("差集", a - b)
print("对称差", a ^ b)

names = ["小明", "小红", "小明", "小刚"]
unique = set(names)
print(unique, len(unique))
print("小明" in unique)   # 判断比 list 快得多`,
          out: "{'python', '爬虫', '数据'} 3\n交集 {3, 4}\n并集 {1, 2, 3, 4, 5}\n差集 {1, 2}\n对称差 {1, 2, 5}\n{'小明', '小红', '小刚'} 3\nTrue"
        }],
        warn: '集合元素必须可哈希，list、dict 不能放进集合。打印顺序在不同版本可能不同，别依赖集合的「顺序」。'
      }
    ],
    tasks: [
      {
        id: 'basic04-t1', title: '安全读取与更新字典', mode: 'tests',
        prompt: '<p>给定 <code>book = {"title": "Python 入门", "price": 59}</code></p><p>1. 用 <code>get</code> 读取 <code>stock</code> 字段，不存在时默认 0，存到 <code>stock</code>；<br>2. 把 <code>stock</code> 加 10 后写回字典的 <code>"stock"</code> 键；<br>3. 打印字典。</p>',
        starter: 'book = {"title": "Python 入门", "price": 59}\n\nstock = ?\n# 写回字典\n\nprint(book)\n',
        tests: String.raw`assert stock == 0, f"stock 初始应为 0，当前是 {stock}"
assert book.get("stock") == 10, f"字典里的 stock 应为 10，当前是 {book.get('stock')}"
assert book["title"] == "Python 入门", "不要覆盖原来的字段"
print("检查点通过：", book)`,
        hint: '第一句用 <code>book.get("stock", 0)</code>；写回直接 <code>book["stock"] = stock + 10</code>。',
        solution: String.raw`book = {"title": "Python 入门", "price": 59}
stock = book.get("stock", 0)
book["stock"] = stock + 10
print(book)`
      },
      {
        id: 'basic04-t2', title: '统计词频', mode: 'tests',
        prompt: '<p>给定 <code>words = ["苹果", "香蕉", "苹果", "牛奶", "苹果", "香蕉"]</code>，统计每个词出现的次数存到字典 <code>counter</code>，并打印出现次数最多的词 <code>top_word</code>。</p>',
        starter: 'words = ["苹果", "香蕉", "苹果", "牛奶", "苹果", "香蕉"]\n\ncounter = {}\n# 用循环统计\n\ntop_word = ?\nprint(counter)\nprint(top_word)\n',
        tests: String.raw`assert counter == {"苹果": 3, "香蕉": 2, "牛奶": 1}, f"统计结果不对，当前是 {counter}"
assert top_word == "苹果", f"top_word 应为 苹果，当前是 {top_word}"
print("检查点通过：", counter)`,
        hint: '循环里用 <code>counter[w] = counter.get(w, 0) + 1</code> 计数。取最大可以 <code>max(counter, key=counter.get)</code>。',
        solution: String.raw`words = ["苹果", "香蕉", "苹果", "牛奶", "苹果", "香蕉"]
counter = {}
for w in words:
    counter[w] = counter.get(w, 0) + 1
top_word = max(counter, key=counter.get)
print(counter)
print(top_word)`
      },
      {
        id: 'basic04-t3', title: '共同标签', mode: 'tests',
        prompt: '<p>两个同学的技能标签：<code>a = {"python", "excel", "爬虫"}</code>、<code>b = {"python", "设计", "爬虫"}</code></p><p>求两人都会的标签存到 <code>common</code>，只有 a 会的存到 <code>only_a</code>。结果必须是集合。</p>',
        starter: 'a = {"python", "excel", "爬虫"}\nb = {"python", "设计", "爬虫"}\n\ncommon = ?\nonly_a = ?\nprint(common)\nprint(only_a)\n',
        tests: String.raw`assert common == {"python", "爬虫"}, f"common 应为 {{'python', '爬虫'}}，当前是 {common}"
assert only_a == {"excel"}, f"only_a 应为 {{'excel'}}，当前是 {only_a}"
assert isinstance(common, set) and isinstance(only_a, set), "结果必须是集合（set）"
print("检查点通过")`,
        hint: '交集用 <code>a & b</code>，差集用 <code>a - b</code>。',
        solution: String.raw`a = {"python", "excel", "爬虫"}
b = {"python", "设计", "爬虫"}
common = a & b
only_a = a - b
print(common)
print(only_a)`
      }
    ]
  },

  {
    id: 'basic05', num: '05', title: '条件与循环', type: 'read', minutes: 45,
    desc: 'if / for / while + Python 3.10 的 match/case。',
    intro: '程序会「判断」和「重复」，才有自动化的能力。这一节把 if、for、while 的边界情况一次讲清。',
    sections: [
      {
        h: 'if / elif / else 与真假值',
        p: [
          '条件为真执行 if 分支，否则看 elif，都不满足走 else。Python 用<strong>缩进</strong>表示归属，同一层代码必须缩进一致（推荐 4 个空格）。',
          '比较运算得到 bool；<code>and</code>/<code>or</code>/<code>not</code> 组合条件。Python 还允许链式比较：<code>0 <= score <= 100</code>。',
        ],
        code: [{
          cap: '分支与链式比较', run: true,
          code: String.raw`score = 78

if score >= 90:
    level = "优秀"
elif score >= 75:
    level = "良好"
elif score >= 60:
    level = "及格"
else:
    level = "不及格"

print(level)

age = 13
if 0 <= age <= 100 and age != 18:
    print("年龄在范围内且不是 18")
`,
          out: '良好\n年龄在范围内且不是 18'
        }],
      },
      {
        h: '什么算「真」',
        p: [
          'Python 里任何值都能当条件：<code>0</code>、<code>""</code>、<code>[]</code>、<code>{}</code>、<code>None</code>、<code>False</code> 都算<strong>假</strong>，其余算真。所以判断「列表是否为空」直接写 <code>if not items:</code> 即可。',
          '这也是新手最容易踩的坑：<code>if value:</code> 在 value 是 0 时不会进入分支，如果 0 是合法值，必须写成 <code>if value is not None:</code>。',
        ],
        code: [{
          cap: '真假值', run: true,
          code: String.raw`values = [0, "", [], {}, None, "0", 0.0, [0]]
for v in values:
    print(repr(v), "->", bool(v))

items = []
if not items:
    print("列表为空")

count = 0
if count is not None:
    print("count 存在，值是 0")`,
          out: "0 -> False\n'' -> False\n[] -> False\n{} -> False\nNone -> False\n'0' -> True\n0.0 -> False\n[0] -> True\n列表为空\ncount 存在，值是 0"
        }],
      },
      {
        h: 'for 循环与 range',
        p: [
          '<code>for 变量 in 可迭代对象</code> 是最常用的循环形式，能直接遍历列表、字符串、字典、文件行。',
          '<code>range(start, stop, step)</code> 生成整数序列，同样左闭右开：<code>range(1, 4)</code> 是 1、2、3。',
        ],
        code: [{
          cap: '遍历与累加', run: true,
          code: String.raw`total = 0
for n in range(1, 101):
    total += n
print("1 到 100 的和：", total)

for i, ch in enumerate("Python"):
    print(i, ch)

for i in range(3):
    for j in range(2):
        print(i, j, end="；")
print()`,
          out: '1 到 100 的和： 5050\n0 P\n1 y\n2 t\n3 h\n4 o\n5 n\n0 0；0 1；1 0；1 1；2 0；2 1；'
        }],
        tip: '需要「下标 + 值」时用 <code>enumerate()</code>，比 <code>range(len(...))</code> 更清楚，也不容易越界。'
      },
      {
        h: 'while、break、continue',
        p: [
          '<code>while 条件</code> 在条件为真时反复执行，常用于「不知道要循环几次」的场景，比如不断除以 2 直到小于 1。',
          '<code>break</code> 立即跳出整个循环，<code>continue</code> 跳过本轮进入下一轮。<code>for...else</code> 的 else 会在「没有 break」时执行，可用来判断「找没找到」。',
        ],
        code: [{
          cap: 'while 与 break/continue', run: true,
          code: String.raw`n = 100
steps = 0
while n > 1:
    n = n // 2
    steps += 1
print("折半次数：", steps)

for x in range(1, 10):
    if x % 2 == 0:
        continue
    if x > 7:
        break
    print(x, end=" ")
print()

targets = [3, 8, 12]
for t in targets:
    if t == 8:
        print("找到了 8")
        break
else:
    print("没找到")`,
          out: '折半次数： 6\n1 3 5 7 \n找到了 8'
        }],
        warn: '<code>while True:</code> 里一定要有能走到 <code>break</code> 的分支，否则就是死循环。浏览器里死循环会让页面卡住，只能刷新。'
      },
      {
        h: 'match/case（Python 3.10+）',
        p: [
          '当条件是对「一个值的多种情况」做分支时，<code>match/case</code> 比一长串 elif 更清楚。它支持字面量、序列模式、字典模式和通配符 <code>_</code>。',
        ],
        code: [{
          cap: 'match/case', run: true,
          code: String.raw`def describe(command):
    match command.split():
        case ["go", direction]:
            return f"向 {direction} 前进"
        case ["take", item]:
            return f"捡起 {item}"
        case ["quit"] | ["exit"]:
            return "退出"
        case _:
            return "听不懂"

print(describe("go north"))
print(describe("take key"))
print(describe("quit"))
print(describe("dance"))`,
          out: '向 north 前进\n捡起 key\n退出\n听不懂'
        }],
      }
    ],
    tasks: [
      {
        id: 'basic05-t1', title: '成绩等级判断', mode: 'tests',
        prompt: '<p>写一个函数 <code>grade(score)</code>，按下表返回等级字符串：</p><ul><li>90 分及以上 → <code>"优秀"</code></li><li>75~89 → <code>"良好"</code></li><li>60~74 → <code>"及格"</code></li><li>60 以下 → <code>"不及格"</code></li></ul><p>要求覆盖边界值：90、89、75、74、60、59。</p>',
        starter: 'def grade(score):\n    # 用 if / elif / else 判断\n    pass\n\nprint(grade(90), grade(89), grade(59))\n',
        tests: String.raw`for s, want in [(90, "优秀"), (89, "良好"), (75, "良好"), (74, "及格"), (60, "及格"), (59, "不及格")]:
    got = grade(s)
    assert got == want, f"grade({s}) 应为 {want}，当前是 {got!r}"
print("六个边界全部通过")`,
        hint: '从高到低判断：先 <code>if score >= 90</code>，再 <code>elif score >= 75</code>，依次往下。顺序反了会全判错。',
        solution: String.raw`def grade(score):
    if score >= 90:
        return "优秀"
    elif score >= 75:
        return "良好"
    elif score >= 60:
        return "及格"
    else:
        return "不及格"

print(grade(90), grade(89), grade(59))`
      },
      {
        id: 'basic05-t2', title: '累加偶数', mode: 'tests',
        prompt: '<p>用 for 循环算出 1 到 100 之间所有<strong>偶数</strong>的和，存到 <code>even_sum</code>（不能用 sum 直接算，必须用循环）。</p>',
        starter: 'even_sum = 0\n# 用 for 循环和 if 判断\n\nprint(even_sum)\n',
        tests: String.raw`assert even_sum == 2550, f"结果应为 2550，当前是 {even_sum}"
print("检查点通过：", even_sum)`,
        hint: '可以 <code>for n in range(1, 101)</code>，再用 <code>if n % 2 == 0</code> 筛选。',
        solution: String.raw`even_sum = 0
for n in range(1, 101):
    if n % 2 == 0:
        even_sum += n
print(even_sum)`
      },
      {
        id: 'basic05-t3', title: '用 while 找第一个平方数', mode: 'tests',
        prompt: '<p>从 <code>n = 1</code> 开始，用 while 循环不断加 1，直到找到一个<strong>大于 50 且是完全平方数</strong>的数，存到 <code>answer</code>，并打印它。</p><p>提示：可以用 <code>int(n ** 0.5) ** 2 == n</code> 判断平方数。</p>',
        starter: 'n = 1\n# while 循环，直到满足条件\n\nanswer = ?\nprint(answer)\n',
        tests: String.raw`assert answer == 64, f"应找到 64，当前是 {answer}"
assert n == 64, f"循环结束时 n 应为 64，当前是 {n}"
print("检查点通过：", answer)`,
        hint: '<code>while n <= 50 or int(n ** 0.5) ** 2 != n:</code> 一直加 1；循环结束后 <code>answer = n</code>。',
        solution: String.raw`n = 1
while n <= 50 or int(n ** 0.5) ** 2 != n:
    n += 1
answer = n
print(answer)`
      }
    ]
  },

  {
    id: 'basic06', num: '06', title: '函数', type: 'read', minutes: 45,
    desc: '把一段逻辑包起来反复用——Python 工程的基石。',
    intro: '函数是把「输入 → 处理 → 输出」封装起来的最小单位。会不会写函数，是脚本和工程的分界线。',
    sections: [
      {
        h: '定义、调用、返回值',
        p: [
          '用 <code>def 名字(参数):</code> 定义函数，函数体缩进。用 <code>return</code> 返回结果；没有 return 时函数返回 <code>None</code>。',
          '参数是函数的输入，return 是输出。<strong>函数应该只做一件事</strong>，并且通过 return 返回结果，而不是靠修改外部变量（那样很难测试）。',
        ],
        code: [{
          cap: '最基本的函数', run: true,
          code: String.raw`def total_price(price, count):
    """算总价：price 单价，count 数量，返回 float"""
    return price * count

print(total_price(12.5, 3))

def greet(name, greeting="你好"):
    return f"{greeting}，{name}！"

print(greet("小明"))
print(greet("小明", "早上好"))

def no_return(x):
    x * 2

print(no_return(5))   # None`,
          out: '37.5\n你好，小明！\n早上好，小明！\nNone'
        }],
        tip: 'docstring（三引号第一行）会被 <code>help()</code> 和编辑器提示读取，写清楚参数与返回值，比自己记有用得多。'
      },
      {
        h: '参数的各种写法',
        p: [
          '位置参数、默认参数、关键字参数之外，Python 还支持 <code>*args</code> 收集多余位置参数、<code>**kwargs</code> 收集多余关键字参数。',
          '<strong>默认参数不要用可变对象</strong>（list、dict），因为默认值只在定义时创建一次，会被多次调用共享——这是经典陷阱。',
        ],
        code: [{
          cap: '默认值陷阱与可变参数', run: true,
          code: String.raw`def add_item(item, bucket=[]):      # 错误示范
    bucket.append(item)
    return bucket

print(add_item("a"))
print(add_item("b"))   # 上一次的 a 还在里面

def add_item_ok(item, bucket=None):  # 正确写法
    if bucket is None:
        bucket = []
    bucket.append(item)
    return bucket

print(add_item_ok("a"))
print(add_item_ok("b"))

def summary(*scores, **info):
    print("分数：", scores)
    print("附加信息：", info)

summary(90, 85, 78, name="小明", city="东莞")`,
          out: "['a']\n['a', 'b']\n['a']\n['b']\n分数： (90, 85, 78)\n附加信息： {'name': '小明', 'city': '东莞'}"
        }],
        warn: '看到 <code>def f(x, items=[])</code> 就警觉：几乎所有情况下都应该改成 <code>items=None</code> 再在函数体里创建空列表。'
      },
      {
        h: '作用域与 lambda',
        p: [
          '函数内部赋值的变量是局部的，函数外看不到；要读外部变量可以直接读，要改外部变量必须用 <code>global</code>（不推荐）。更干净的做法是把需要的东西通过参数传进去。',
          '<code>lambda</code> 是「一句话的小函数」，主要用于排序的 key、回调等场合。复杂逻辑还是用 def。',
        ],
        code: [{
          cap: '作用域与 lambda', run: true,
          code: String.raw`count = 0

def increase():
    global count
    count += 1

increase()
increase()
print(count)

def outer():
    inner_value = 10
    def inner():
        return inner_value * 2
    return inner()

print(outer())

students = [("小明", 92), ("小红", 78), ("小刚", 85)]
best = max(students, key=lambda s: s[1])
print(best)

pairs = sorted([3, 1, 2], key=lambda x: -x)
print(pairs)`,
          out: '2\n20\n(\'小明\', 92)\n[3, 2, 1]'
        }],
      }
    ],
    tasks: [
      {
        id: 'basic06-t1', title: '写一个折扣计算函数', mode: 'tests',
        prompt: '<p>写函数 <code>final_price(price, discount=0.8)</code>：返回打折后的价格，保留两位小数。</p><p>要求：<code>final_price(100)</code> → <code>80.0</code>；<code>final_price(100, 0.5)</code> → <code>50.0</code>；<code>final_price(88.8, 0.5)</code> → <code>44.4</code>。</p>',
        starter: 'def final_price(price, discount=0.8):\n    # 返回保留两位小数的价格\n    pass\n\nprint(final_price(100), final_price(88.8, 0.5))\n',
        tests: String.raw`assert final_price(100) == 80.0, f"final_price(100) 应为 80.0，当前是 {final_price(100)}"
assert final_price(100, 0.5) == 50.0, f"final_price(100, 0.5) 应为 50.0，当前是 {final_price(100, 0.5)}"
assert final_price(88.8, 0.5) == 44.4, f"final_price(88.8, 0.5) 应为 44.4，当前是 {final_price(88.8, 0.5)}"
print("检查点通过")`,
        hint: '用 <code>round(price * discount, 2)</code>。默认参数 <code>discount=0.8</code> 要写在签名里。',
        solution: String.raw`def final_price(price, discount=0.8):
    return round(price * discount, 2)

print(final_price(100), final_price(88.8, 0.5))`
      },
      {
        id: 'basic06-t2', title: '可变参数求平均', mode: 'tests',
        prompt: '<p>写函数 <code>average(*nums)</code>，接收任意多个数字，返回平均值（保留两位小数）。空参数时返回 <code>0</code>。</p><p>验证：<code>average(80, 90, 100)</code> → <code>90.0</code>；<code>average()</code> → <code>0</code>。</p>',
        starter: 'def average(*nums):\n    # 处理空参数的情况\n    pass\n\nprint(average(80, 90, 100))\nprint(average())\n',
        tests: String.raw`assert average(80, 90, 100) == 90.0, f"average(80,90,100) 应为 90.0，当前是 {average(80, 90, 100)}"
assert average() == 0, f"average() 应为 0，当前是 {average()}"
assert average(1, 2) == 1.5, f"average(1,2) 应为 1.5，当前是 {average(1, 2)}"
print("检查点通过")`,
        hint: '<code>if not nums: return 0</code>，否则 <code>round(sum(nums) / len(nums), 2)</code>。',
        solution: String.raw`def average(*nums):
    if not nums:
        return 0
    return round(sum(nums) / len(nums), 2)

print(average(80, 90, 100))
print(average())`
      },
      {
        id: 'basic06-t3', title: '安全地给列表追加', mode: 'tests',
        prompt: '<p>写函数 <code>add_tag(tag, tags=None)</code>：把 tag 追加到 tags 列表并返回该列表。不传 tags 时新建一个空列表，连续调用两次不能互相影响。</p>',
        starter: 'def add_tag(tag, tags=None):\n    # 注意默认参数陷阱\n    pass\n\nprint(add_tag("python"))\nprint(add_tag("爬虫"))\n',
        tests: String.raw`assert add_tag("python") == ["python"], f"第一次调用结果不对：{add_tag('python')}"
assert add_tag("爬虫") == ["爬虫"], f"第二次调用应该是一个新列表，当前是 {add_tag('爬虫')}"
assert add_tag("x", ["a"]) == ["a", "x"], f"传入已有列表时应追加到该列表，当前是 {add_tag('x', ['a'])}"
print("检查点通过")`,
        hint: '函数体开头 <code>if tags is None: tags = []</code>，然后 <code>tags.append(tag)</code> 并 <code>return tags</code>。',
        solution: String.raw`def add_tag(tag, tags=None):
    if tags is None:
        tags = []
    tags.append(tag)
    return tags

print(add_tag("python"))
print(add_tag("爬虫"))`
      }
    ]
  },

  {
    id: 'basic07', num: '07', title: '迭代', type: 'read', minutes: 35,
    desc: 'for...in 怎么工作、自定义迭代器、生成器 yield。',
    intro: 'for 循环背后有一套「迭代协议」。理解它，你就能写出省内存的数据处理流程，也更容易看懂别人的代码。',
    sections: [
      {
        h: '可迭代对象与迭代器',
        p: [
          '<strong>可迭代对象</strong>是能被 for 遍历的东西（list、str、dict、文件、range）；<strong>迭代器</strong>是真正记住「走到哪了」的对象。',
          '<code>iter(x)</code> 把可迭代对象变成迭代器，<code>next(it)</code> 取下一个值；取完会抛 <code>StopIteration</code>，for 循环会捕获它并结束。',
        ],
        code: [{
          cap: '手动模拟 for 循环', run: true,
          code: String.raw`nums = [10, 20, 30]
it = iter(nums)
print(next(it))
print(next(it))
print(next(it))

try:
    next(it)
except StopIteration:
    print("迭代结束")

# 迭代器只能走一次
it2 = iter(nums)
print(list(it2))
print(list(it2))   # 空列表`,
          out: '10\n20\n30\n迭代结束\n[10, 20, 30]\n[]'
        }],
      },
      {
        h: 'enumerate、zip、reversed',
        p: [
          '<code>enumerate</code> 同时给下标和值；<code>zip</code> 把多个序列「拉链式」配对，长度不一致时以最短的为准；<code>reversed</code> 反序遍历。',
          '这些函数返回的都是<strong>惰性</strong>迭代器，不会一次生成所有结果，需要列表时用 <code>list()</code> 包一层。',
        ],
        code: [{
          cap: '常用迭代工具', run: true,
          code: String.raw`names = ["小明", "小红", "小刚"]
scores = [92, 78, 85]

for i, (name, score) in enumerate(zip(names, scores), start=1):
    print(f"{i}. {name}: {score}")

print(list(zip(names, scores)))

for ch in reversed("abc"):
    print(ch, end=" ")
print()`,
          out: '1. 小明: 92\n2. 小红: 78\n3. 小刚: 85\n[(\'小明\', 92), (\'小红\', 78), (\'小刚\', 85)]\nc b a '
        }],
      },
      {
        h: '生成器：用 yield 按需产出',
        p: [
          '普通函数用 <code>return</code> 一次返回；生成器函数用 <code>yield</code>，每次产出一个值后就暂停，下次 <code>next</code> 再从断点继续。',
          '好处是<strong>省内存</strong>：处理一亿行日志时，没必要一次性读进内存，边读边处理即可。',
        ],
        code: [{
          cap: '生成器与生成器表达式', run: true,
          code: String.raw`def countdown(n):
    while n > 0:
        yield n
        n -= 1

for x in countdown(3):
    print(x, end=" ")
print()

gen = (x * x for x in range(5))
print(next(gen), next(gen))
print(list(gen))     # 剩下的

# 无限序列也不会撑爆内存
def naturals():
    n = 1
    while True:
        yield n
        n += 1

it = naturals()
print([next(it) for _ in range(5)])`,
          out: '3 2 1 \n0 1\n[4, 9, 16]\n[1, 2, 3, 4, 5]'
        }],
        warn: '生成器只能遍历一次，遍历完就空了。需要重复使用就先 <code>list()</code> 存下来，或重新创建。'
      }
    ],
    tasks: [
      {
        id: 'basic07-t1', title: '自己写一个生成器', mode: 'tests',
        prompt: '<p>写生成器函数 <code>evens(limit)</code>，依次产出 1 到 limit 之间的偶数（含 limit）。用 <code>list(evens(10))</code> 得到 <code>[2, 4, 6, 8, 10]</code>。</p><p>要求必须用 <code>yield</code>，不能直接 return 列表。</p>',
        starter: 'def evens(limit):\n    # 用 yield 逐个产出偶数\n    pass\n\nprint(list(evens(10)))\n',
        tests: String.raw`assert list(evens(10)) == [2, 4, 6, 8, 10], f"结果不对：{list(evens(10))}"
assert list(evens(1)) == [], f"evens(1) 应为空列表，当前是 {list(evens(1))}"
import types
assert isinstance(evens(10), types.GeneratorType), "evens 必须是生成器函数（函数体里用 yield）"
print("检查点通过")`,
        hint: '循环 <code>for n in range(1, limit + 1)</code>，满足 <code>n % 2 == 0</code> 时 <code>yield n</code>。',
        solution: String.raw`def evens(limit):
    for n in range(1, limit + 1):
        if n % 2 == 0:
            yield n

print(list(evens(10)))`
      },
      {
        id: 'basic07-t2', title: '用 enumerate 生成编号', mode: 'tests',
        prompt: '<p>给定 <code>items = ["苹果", "香蕉", "牛奶"]</code>，用 <code>enumerate</code> 生成字符串列表 <code>lines</code>，格式为 <code>1. 苹果</code>（编号从 1 开始）。</p>',
        starter: 'items = ["苹果", "香蕉", "牛奶"]\n\nlines = ?\nprint(lines)\n',
        tests: String.raw`assert lines == ["1. 苹果", "2. 香蕉", "3. 牛奶"], f"结果不对：{lines}"
print("检查点通过")`,
        hint: '列表推导式 + <code>enumerate(items, start=1)</code>，f-string 里写 <code>{i}. {name}</code>。',
        solution: String.raw`items = ["苹果", "香蕉", "牛奶"]
lines = [f"{i}. {name}" for i, name in enumerate(items, start=1)]
print(lines)`
      }
    ]
  },

  {
    id: 'basic08', num: '08', title: '面向对象', type: 'read', minutes: 50,
    desc: '类、继承、多态——把数据和行为打包在一起。',
    intro: '当你有一堆「长得一样、只是数据不同」的东西，类就是最合适的组织方式。',
    sections: [
      {
        h: 'class 与 __init__',
        p: [
          '类是一张「模板」，实例是按模板创建出来的对象。<code>__init__</code> 在创建实例时自动执行，用来初始化属性；第一个参数 <code>self</code> 指向实例本身。',
          '属性用 <code>self.xxx</code> 定义和读取；方法就是类里的函数，第一个参数必须是 self。调用时不需要手动传 self。',
        ],
        code: [{
          cap: '第一个类', run: true,
          code: String.raw`class Book:
    def __init__(self, title, price):
        self.title = title
        self.price = price

    def describe(self):
        return f"《{self.title}》售价 {self.price} 元"

    def discount(self, rate=0.8):
        return round(self.price * rate, 2)

b = Book("Python 入门", 59)
print(b.describe())
print(b.discount())
print(b.discount(0.5))
b.price = 45          # 实例属性可以直接改
print(b.describe())`,
          out: '《Python 入门》售价 59 元\n47.2\n29.5\n《Python 入门》售价 45 元'
        }],
      },
      {
        h: '类属性 vs 实例属性',
        p: [
          '写在 <code>__init__</code> 里的是实例属性，每个对象各有一份；写在类里（方法外）的是类属性，所有实例共享。',
          '如果类属性是可变对象（如列表），一个实例改了它，其他实例也会看到——这又是一个高频陷阱。',
        ],
        code: [{
          cap: '共享与独立', run: true,
          code: String.raw`class Student:
    school = "同一所中学"        # 类属性，共享

    def __init__(self, name):
        self.name = name
        self.tags = []           # 实例属性，各自独立

a = Student("小明")
b = Student("小红")
a.tags.append("python")
print(a.name, a.tags)
print(b.name, b.tags)      # b 不受影响
print(a.school, b.school)
Student.school = "新校区"
print(a.school, b.school)  # 都变了`,
          out: '小明 [\'python\']\n小红 []\n同一所中学 同一所中学\n新校区 新校区'
        }],
      },
      {
        h: '继承与多态',
        p: [
          '子类继承父类的属性和方法，用 <code>class 子类(父类):</code>；需要扩展父类方法时先调 <code>super()</code> 再补充。',
          '<strong>多态</strong>的意思是：不同类可以有同名方法，外部调用方式一样，具体行为由对象自己决定。这让代码可以按「接口」组织，而不是按「类型」写死。',
        ],
        code: [{
          cap: '继承与多态', run: true,
          code: String.raw`class Animal:
    def __init__(self, name):
        self.name = name

    def speak(self):
        return f"{self.name} 发出了声音"

class Dog(Animal):
    def speak(self):
        return f"{self.name}：汪汪"

class Cat(Animal):
    def __init__(self, name, color="橘色"):
        super().__init__(name)
        self.color = color

    def speak(self):
        return f"{self.name}（{self.color}）：喵喵"

for pet in [Dog("旺财"), Cat("咪咪")]:
    print(pet.speak())
    print(isinstance(pet, Animal))`,
          out: '旺财：汪汪\nTrue\n咪咪（橘色）：喵喵\nTrue'
        }],
      },
      {
        h: '@property 与常见方法',
        p: [
          '把方法加上 <code>@property</code>，就能像读属性一样调用它（不带括号），适合做「计算属性」或「校验后再赋值」。',
          '<code>__str__</code> 决定 print 对象时显示什么，默认是一串内存地址——所以几乎每个自定义类都值得写一个。',
        ],
        code: [{
          cap: 'property 与 __str__', run: true,
          code: String.raw`class Order:
    def __init__(self, items):
        self.items = items

    @property
    def total(self):
        return sum(self.items)

    def __str__(self):
        return f"订单共 {len(self.items)} 件，合计 {self.total} 元"

o = Order([12, 30, 8])
print(o.total)      # 不带括号
print(o)`,
          out: '50\n订单共 3 件，合计 50 元'
        }],
        warn: '不要把 self 写成别的名字，也别在方法里漏写 self——调用时会报 <code>takes 0 positional arguments but 1 was given</code>。'
      }
    ],
    tasks: [
      {
        id: 'basic08-t1', title: '写一个 Account 类', mode: 'tests',
        prompt: '<p>写类 <code>Account</code>：</p><ul><li><code>__init__(self, owner, balance=0)</code> 保存 <code>owner</code> 和 <code>balance</code>；</li><li>方法 <code>deposit(amount)</code> 增加余额并返回新余额；</li><li>方法 <code>withdraw(amount)</code> 减少余额，<strong>余额不足时抛 ValueError</strong>；</li><li><code>__str__</code> 返回 <code>小明：余额 120 元</code> 这种格式。</li></ul>',
        starter: 'class Account:\n    def __init__(self, owner, balance=0):\n        pass\n\n    def deposit(self, amount):\n        pass\n\n    def withdraw(self, amount):\n        pass\n\n    def __str__(self):\n        pass\n',
        tests: String.raw`a = Account("小明", 100)
assert a.owner == "小明" and a.balance == 100, "初始化属性不对"
assert a.deposit(20) == 120, f"deposit 应返回 120，当前是 {a.deposit(20)}"
try:
    a.withdraw(500)
    raise AssertionError("余额不足时必须抛 ValueError")
except ValueError:
    pass
assert a.withdraw(20) == 100, f"正常取款后余额应为 100，当前是 {a.balance}"
assert str(a) == "小明：余额 100 元", f"__str__ 格式不对：{str(a)!r}"
print("检查点通过")`,
        hint: 'withdraw 里先 <code>if amount > self.balance: raise ValueError(...)</code>，再扣减并 return。',
        solution: String.raw`class Account:
    def __init__(self, owner, balance=0):
        self.owner = owner
        self.balance = balance

    def deposit(self, amount):
        self.balance += amount
        return self.balance

    def withdraw(self, amount):
        if amount > self.balance:
            raise ValueError("余额不足")
        self.balance -= amount
        return self.balance

    def __str__(self):
        return f"{self.owner}：余额 {self.balance} 元"`
      },
      {
        id: 'basic08-t2', title: '用继承扩展类', mode: 'tests',
        prompt: '<p>已有 <code>Book(title, price)</code> 类，请定义子类 <code>EBook(Book)</code>：</p><ul><li><code>__init__(self, title, price, size_mb)</code> 先用 <code>super()</code> 初始化父类，再保存 <code>size_mb</code>；</li><li>重写 <code>describe()</code>，返回 <code>《书名》电子版 59 元 / 12MB</code>。</li></ul>',
        starter: 'class Book:\n    def __init__(self, title, price):\n        self.title = title\n        self.price = price\n\n    def describe(self):\n        return f"《{self.title}》售价 {self.price} 元"\n\nclass EBook(Book):\n    # 补全 __init__ 与 describe\n    pass\n',
        tests: String.raw`e = EBook("Python 入门", 59, 12)
assert isinstance(e, Book), "EBook 必须继承 Book"
assert e.title == "Python 入门" and e.price == 59 and e.size_mb == 12, "属性不对"
assert e.describe() == "《Python 入门》电子版 59 元 / 12MB", f"describe 格式不对：{e.describe()!r}"
print("检查点通过")`,
        hint: '<code>super().__init__(title, price)</code> 之后 <code>self.size_mb = size_mb</code>；describe 里用 f-string 拼。',
        solution: String.raw`class Book:
    def __init__(self, title, price):
        self.title = title
        self.price = price

    def describe(self):
        return f"《{self.title}》售价 {self.price} 元"

class EBook(Book):
    def __init__(self, title, price, size_mb):
        super().__init__(title, price)
        self.size_mb = size_mb

    def describe(self):
        return f"《{self.title}》电子版 {self.price} 元 / {self.size_mb}MB"`
      },
      {
        id: 'basic08-t3', title: '给类加一个计算属性', mode: 'tests',
        prompt: '<p>写类 <code>Cart</code>：</p><ul><li><code>__init__(self, prices)</code> 保存价格列表；</li><li><code>@property total</code> 返回总和；</li><li>方法 <code>add(price)</code> 追加一个价格。</li></ul><p>验证：<code>Cart([10, 20]).total</code> 为 30；<code>add(5)</code> 后 total 为 35。</p>',
        starter: 'class Cart:\n    def __init__(self, prices):\n        pass\n\n    @property\n    def total(self):\n        pass\n\n    def add(self, price):\n        pass\n',
        tests: String.raw`c = Cart([10, 20])
assert c.total == 30, f"total 应为 30，当前是 {c.total}"
c.add(5)
assert c.total == 35, f"add 之后 total 应为 35，当前是 {c.total}"
assert isinstance(type(c).total, property), "total 必须是 @property 装饰的属性"
print("检查点通过")`,
        hint: '别忘了在 <code>__init__</code> 里 <code>self.prices = prices</code>，total 用 <code>sum(self.prices)</code>。',
        solution: String.raw`class Cart:
    def __init__(self, prices):
        self.prices = prices

    @property
    def total(self):
        return sum(self.prices)

    def add(self, price):
        self.prices.append(price)`
      }
    ]
  },

  {
    id: 'basic09', num: '09', title: '模块', type: 'read', minutes: 30,
    desc: 'import / from-import / 标准库速览，让代码组织起来。',
    intro: '当文件变长，就该拆成模块了。这一节把 import 的几种写法和最常用的标准库过一遍。',
    sections: [
      {
        h: 'import 的四种写法',
        p: [
          '<code>import math</code> 导入整个模块，用 <code>math.sqrt</code> 访问；<code>from math import sqrt</code> 只导入函数；<code>import numpy as np</code> 起别名；<code>from module import *</code> 不推荐，容易覆盖名字。',
          '模块名就是文件名（去掉 .py）。同一目录下的 <code>utils.py</code> 可以直接 <code>import utils</code>。',
        ],
        code: [{
          cap: '常用标准库', run: true,
          code: String.raw`import math
import random
import statistics
import datetime
from collections import Counter

print(math.sqrt(16), math.pi)
print(math.floor(3.9), math.ceil(3.1))

random.seed(42)                 # 固定随机种子，结果可复现
print(random.choice(["石头", "剪刀", "布"]))
print(random.randint(1, 6))
print(random.sample(range(1, 10), 3))

data = [78, 85, 92, 66]
print(statistics.mean(data), statistics.median(data))
print(statistics.stdev(data))

print(Counter(["a", "b", "a"]).most_common(1))

now = datetime.datetime(2026, 12, 6, 9, 30)
print(now.strftime("%Y年%m月%d日 %H:%M"))
print((now + datetime.timedelta(days=10)).date())`,
          out: "4.0 3.141592653589793\n3 4\n布\n1\n[1, 5, 2]\n80.25 81.5\n11.086778913041726\n[('a', 2)]\n2026年12月06日 09:30\n2026-12-16"
        }],
      },
      {
        h: '自己写模块与 __main__',
        p: [
          '一个 .py 文件就是一个模块。被 import 时，文件里的代码会执行，但通常你只想执行「定义」，不想执行「测试」。',
          '于是约定：把「直接运行这个文件才做的事」放在 <code>if __name__ == "__main__":</code> 下面。被 import 时 <code>__name__</code> 是模块名，不会进入该分支。',
        ],
        code: [{
          cap: '模块约定（这段模拟了 import 的效果）', run: true,
          code: String.raw`# utils.py 里通常这样写
def total(prices):
    return sum(prices)

def main():
    print("直接运行 utils.py 时才会执行这里")

if __name__ == "__main__":
    main()

# 作为模块被导入时，只会拿到 total 和 main，不会自动打印
print(total([10, 20]))`,
          out: '直接运行 utils.py 时才会执行这里\n30'
        }],
        tip: '浏览器环境里没有真实文件系统持久化，import 自己写的模块要靠本地练习；本课示例主要用标准库。'
      },
      {
        h: '虚拟环境：为每个项目隔离依赖',
        p: [
          '本地开发时，不要把所有库都装进系统 Python。用 <code>venv</code> 为每个项目建一个独立环境，再用 pip 装依赖。',
          '安装第三方库前先看官方文档，注意版本兼容。装完记得把依赖写进 <code>requirements.txt</code> 或 <code>pyproject.toml</code>（工程化板块会详细讲）。',
        ],
        code: [{
          cap: '本地命令（本课不执行）', run: false,
          code: String.raw`# 创建并激活虚拟环境
python -m venv .venv
source .venv/bin/activate      # Windows: .venv\Scripts\activate

# 安装依赖并锁定
pip install requests pandas
pip freeze > requirements.txt`,
          out: ''
        }]
      }
    ],
    tasks: [
      {
        id: 'basic09-t1', title: '用 random 生成抽奖结果', mode: 'tests',
        prompt: '<p>导入 <code>random</code></p><p>用 <code>random.seed(2026)</code> 固定随机种子，然后：</p><ul><li>从列表 <code>["一等奖", "二等奖", "三等奖"]</code> 中抽出 <code>prize</code>；</li><li>生成 1~100 的随机整数存到 <code>number</code>。</li></ul><p>（固定种子后结果可复现，判题会检查具体值。）</p>',
        starter: 'import random\nrandom.seed(2026)\n\nprize = ?\nnumber = ?\nprint(prize, number)\n',
        tests: String.raw`print(prize, number)
assert prize in ["一等奖", "二等奖", "三等奖"], f"prize 取值不对：{prize}"
assert 1 <= number <= 100, f"number 应在 1~100，当前是 {number}"
print("检查点通过（判题不限定具体随机结果）")`,
        hint: '<code>random.choice([...])</code> 抽一个；<code>random.randint(1, 100)</code> 生成整数。',
        solution: String.raw`import random
random.seed(2026)
prize = random.choice(["一等奖", "二等奖", "三等奖"])
number = random.randint(1, 100)
print(prize, number)`
      },
      {
        id: 'basic09-t2', title: '用 statistics 算统计量', mode: 'tests',
        prompt: '<p>给定 <code>scores = [88, 92, 79, 95, 88]</code>，导入 <code>statistics</code></p><p>求平均值 <code>mean</code>（保留两位小数）、中位数 <code>median</code>、众数 <code>mode</code>。</p>',
        starter: 'import statistics\nscores = [88, 92, 79, 95, 88]\n\nmean = ?\nmedian = ?\nmode = ?\nprint(mean, median, mode)\n',
        tests: String.raw`assert mean == 88.4, f"mean 应为 88.4，当前是 {mean}"
assert median == 88, f"median 应为 88，当前是 {median}"
assert mode == 88, f"mode 应为 88，当前是 {mode}"
print("检查点通过")`,
        hint: '分别用 <code>statistics.mean/median/mode</code>，mean 外面套 <code>round(..., 2)</code>。',
        solution: String.raw`import statistics
scores = [88, 92, 79, 95, 88]
mean = round(statistics.mean(scores), 2)
median = statistics.median(scores)
mode = statistics.mode(scores)
print(mean, median, mode)`
      }
    ]
  },

  /* ---------------- 实战：记账本 v0 ---------------- */
  {
    id: 'practice1', num: '实战 1', title: '记账本 v0：列表、字典与循环', type: 'practice', minutes: 50,
    desc: '把前 6 节学的容器和循环组合起来，做出第一个能算账的小工具。',
    intro: '需求：手上有一天的消费记录，要算出总支出、每个类别花多少、最大的一笔是多少。这就是最原始的数据处理。',
    sections: [
      {
        h: '先看数据长什么样',
        p: [
          '每条记录用字典表示：<code>{"item": "早餐", "category": "吃饭", "amount": 12}</code>。多条记录放在列表里，就得到一份「表格」——这正是后面 pandas 处理的数据形态。',
          '写这类代码的思路固定：先想清楚输入结构，再一次循环算出需要的指标。不要一上来就写循环，先把「要算什么」列清楚。',
        ],
        code: [{
          cap: '数据结构示例', run: true,
          code: String.raw`records = [
    {"item": "早餐", "category": "吃饭", "amount": 12},
    {"item": "午餐", "category": "吃饭", "amount": 28},
    {"item": "地铁", "category": "交通", "amount": 6},
    {"item": "笔记本", "category": "学习", "amount": 35},
]

total = sum(r["amount"] for r in records)
print("总支出", total)

by_cat = {}
for r in records:
    cat = r["category"]
    by_cat[cat] = by_cat.get(cat, 0) + r["amount"]
print(by_cat)

biggest = max(records, key=lambda r: r["amount"])
print("最大一笔：", biggest["item"], biggest["amount"])

for cat, amount in sorted(by_cat.items(), key=lambda kv: -kv[1]):
    print(f"{cat}: {amount} 元（{amount / total:.1%}）")`,
          out: '总支出 81\n{\'吃饭\': 40, \'交通\': 6, \'学习\': 35}\n最大一笔： 笔记本 35\n吃饭: 40 元（49.4%）\n学习: 35 元（43.2%）\n交通: 6 元（7.4%）'
        }],
        tip: '百分比格式 <code>{:.1%}</code> 会自动乘 100 并加百分号，比手写 <code>round(x*100,1) + "%"</code> 干净。'
      }
    ],
    tasks: [
      {
        id: 'practice1-t1', title: '算总支出与平均', mode: 'tests',
        prompt: '<p>给定 <code>records</code>（6 笔记录）：</p><p>算出总支出 <code>total</code> 和单笔平均值 <code>avg</code>（保留两位小数），并打印 <code>total</code> 与 <code>avg</code>。</p><p>预期：total = 146，avg = 24.33。</p>',
        starter: 'records = [\n    {"item": "早餐", "category": "吃饭", "amount": 12},\n    {"item": "午餐", "category": "吃饭", "amount": 28},\n    {"item": "地铁", "category": "交通", "amount": 6},\n    {"item": "笔记本", "category": "学习", "amount": 35},\n    {"item": "水果", "category": "吃饭", "amount": 20},\n    {"item": "电影", "category": "娱乐", "amount": 45},\n]\n\ntotal = ?\navg = ?\nprint(total, avg)\n',
        tests: String.raw`assert total == 146, f"total 应为 146，当前是 {total}"
assert avg == 24.33, f"avg 应为 24.33，当前是 {avg}"
print("检查点通过")`,
        hint: 'total 用 <code>sum(r["amount"] for r in records)</code>；avg 用 <code>round(total / len(records), 2)</code>。',
        solution: String.raw`total = sum(r["amount"] for r in records)
avg = round(total / len(records), 2)
print(total, avg)`
      },
      {
        id: 'practice1-t2', title: '按类别汇总', mode: 'tests',
        prompt: '<p>用同一份 <code>records</code>，统计每个类别的总金额，存到字典 <code>by_cat</code>，并打印<strong>按金额从高到低</strong>排序后的结果。</p><p>预期：吃饭 60、娱乐 45、学习 35、交通 6。</p>',
        starter: 'records = [\n    {"item": "早餐", "category": "吃饭", "amount": 12},\n    {"item": "午餐", "category": "吃饭", "amount": 28},\n    {"item": "地铁", "category": "交通", "amount": 6},\n    {"item": "笔记本", "category": "学习", "amount": 35},\n    {"item": "水果", "category": "吃饭", "amount": 20},\n    {"item": "电影", "category": "娱乐", "amount": 45},\n]\n\nby_cat = {}\n# 循环累加\n\n# 按金额降序打印\n',
        tests: String.raw`assert by_cat == {"吃饭": 60, "娱乐": 45, "学习": 35, "交通": 6}, f"汇总结果不对：{by_cat}"
print("检查点通过")`,
        hint: '循环里 <code>by_cat[cat] = by_cat.get(cat, 0) + r["amount"]</code>；排序用 <code>sorted(by_cat.items(), key=lambda kv: -kv[1])</code>。',
        solution: String.raw`records = [
    {"item": "早餐", "category": "吃饭", "amount": 12},
    {"item": "午餐", "category": "吃饭", "amount": 28},
    {"item": "地铁", "category": "交通", "amount": 6},
    {"item": "笔记本", "category": "学习", "amount": 35},
    {"item": "水果", "category": "吃饭", "amount": 20},
    {"item": "电影", "category": "娱乐", "amount": 45},
]

by_cat = {}
for r in records:
    cat = r["category"]
    by_cat[cat] = by_cat.get(cat, 0) + r["amount"]

for cat, amount in sorted(by_cat.items(), key=lambda kv: -kv[1]):
    print(f"{cat}: {amount} 元")`
      },
      {
        id: 'practice1-t3', title: '找出最贵的一笔并生成报告', mode: 'tests',
        prompt: '<p>用同一个 <code>records</code></p><p>1. 找到金额最大的一条记录，把它的 <code>item</code> 存到 <code>top_item</code>；<br>2. 生成一行报告字符串 <code>report</code>，格式：<code>共 6 笔，合计 146 元，最贵是 电影 45 元</code>。</p>',
        starter: 'records = [\n    {"item": "早餐", "category": "吃饭", "amount": 12},\n    {"item": "午餐", "category": "吃饭", "amount": 28},\n    {"item": "地铁", "category": "交通", "amount": 6},\n    {"item": "笔记本", "category": "学习", "amount": 35},\n    {"item": "水果", "category": "吃饭", "amount": 20},\n    {"item": "电影", "category": "娱乐", "amount": 45},\n]\ntotal = sum(r["amount"] for r in records)\n\ntop_item = ?\nreport = ?\nprint(report)\n',
        tests: String.raw`assert top_item == "电影", f"top_item 应为 电影，当前是 {top_item}"
assert report == "共 6 笔，合计 146 元，最贵是 电影 45 元", f"报告格式不对：{report!r}"
print("检查点通过")`,
        hint: '<code>max(records, key=lambda r: r["amount"])</code> 拿到整条记录；f-string 里依次放 <code>len(records)</code>、total、item、amount。',
        solution: String.raw`top = max(records, key=lambda r: r["amount"])
top_item = top["item"]
report = f"共 {len(records)} 笔，合计 {total} 元，最贵是 {top_item} {top['amount']} 元"
print(report)`
      }
    ]
  },

  /* ---------------- 实战：报错与调试 ---------------- */
  {
    id: 'practice2', num: '实战 2', title: '读懂报错与调试', type: 'practice', minutes: 50,
    desc: '从下往上读懂报错信息，修掉三个真实的 bug。',
    intro: '调试不是玄学：先定位哪一行、再判断哪类错误、最后验证修改。这一节的三道题都是「改坏了的代码」。',
    sections: [
      {
        h: '读报错的三步',
        p: [
          '<strong>第一步看最后一行</strong>：错误类型 + 原因。<strong>第二步看行号</strong>：报错里 <code>line N</code> 或指向的代码片段就是案发现场。<strong>第三步看调用链</strong>：如果错误发生在函数里，往上翻能找到是谁调用的。',
          '常见错误类型速查：<code>IndexError</code>（下标越界）、<code>KeyError</code>（字典没这个键）、<code>TypeError</code>（类型不匹配）、<code>ValueError</code>（值不合法）、<code>AttributeError</code>（对象没这个属性）。',
        ],
        code: [{
          cap: '三个典型报错', run: true,
          code: String.raw`nums = [10, 20, 30]

try:
    print(nums[3])            # IndexError
except IndexError as e:
    print("IndexError:", e)

info = {"name": "小明"}
try:
    print(info["age"])        # KeyError
except KeyError as e:
    print("KeyError:", e)

try:
    print("分数：" + 92)      # TypeError
except TypeError as e:
    print("TypeError:", e)`,
          out: "IndexError: list index out of range\nKeyError: 'age'\nTypeError: can only concatenate str (not \"int\") to str"
        }],
        tip: '调试最有效的手段是「打印中间值」：在可疑位置 <code>print(变量, type(变量))</code>，看它和你以为的是不是一样。'
      }
    ],
    tasks: [
      {
        id: 'practice2-t1', title: '修掉越界访问', mode: 'tests',
        prompt: '<p>下面代码想打印列表最后一个元素，但写错了下标。请修好它，让 <code>last</code> 等于 30，并且打印出来。</p>',
        starter: 'nums = [10, 20, 30]\nlast = nums[3]      # 这里会报 IndexError\nprint(last)\n',
        tests: String.raw`assert last == 30, f"last 应为 30，当前是 {last}"
print("检查点通过")`,
        hint: '列表长度是 3，合法下标是 0、1、2。想取最后一个，用负数下标 <code>-1</code> 最稳。',
        solution: String.raw`nums = [10, 20, 30]
last = nums[-1]
print(last)`
      },
      {
        id: 'practice2-t2', title: '修掉类型错误', mode: 'tests',
        prompt: '<p>下面代码想把分数拼进字符串，但直接相加会报 TypeError。请修好，让 <code>message</code> 等于 <code>小明的分数是 92</code>。</p>',
        starter: 'name = "小明"\nscore = 92\nmessage = name + "的分数是 " + score\nprint(message)\n',
        tests: String.raw`assert message == "小明的分数是 92", f"message 不对：{message!r}"
assert isinstance(message, str), "message 必须是字符串"
print("检查点通过")`,
        hint: '三种改法：<code>str(score)</code> 转换、f-string、或 <code>"..." + str(score)</code>。推荐 f-string。',
        solution: String.raw`name = "小明"
score = 92
message = f"{name}的分数是 {score}"
print(message)`
      },
      {
        id: 'practice2-t3', title: '修掉差一错误', mode: 'tests',
        prompt: '<p>下面代码想统计 1 到 10（含 10）的总和，但 <code>range(1, 10)</code> 少了最后一个数。请修好，使 <code>total</code> 等于 55。</p><p>要求仍然使用 for 循环。</p>',
        starter: 'total = 0\nfor n in range(1, 10):\n    total += n\nprint(total)\n',
        tests: String.raw`assert total == 55, f"total 应为 55，当前是 {total}"
print("检查点通过")`,
        hint: '<code>range</code> 是左闭右开，要包含 10 就写 <code>range(1, 11)</code>。这类 bug 叫 off-by-one。',
        solution: String.raw`total = 0
for n in range(1, 11):
    total += n
print(total)`
      }
    ]
  },

  /* ---------------- 实战：文件、csv 与 json ---------------- */
  {
    id: 'practice3', num: '实战 3', title: '文件读写与 json/csv', type: 'practice', minutes: 55,
    desc: '把数据存进文件，下次打开还在：文本、json、csv 三种格式。',
    intro: '程序关掉数据就没了，所以要落盘。这一节在浏览器虚拟文件系统里真实地写文件、读文件。',
    sections: [
      {
        h: 'open 的三个关键点',
        p: [
          '<code>open(路径, 模式, encoding)</code> 里，模式常用 <code>"r"</code> 读、<code>"w"</code> 覆盖写、<code>"a"</code> 追加。<strong>一定要指定 <code>encoding="utf-8"</code></strong>，否则中文在 Windows 上很容易乱码。',
          '推荐用 <code>with open(...) as f:</code>，代码块结束会自动关闭文件，异常时也能关。',
        ],
        code: [{
          cap: '写文本 → 读文本', run: true,
          code: String.raw`path = "note.txt"

with open(path, "w", encoding="utf-8") as f:
    f.write("第一行\n")
    f.write("第二行\n")

with open(path, "a", encoding="utf-8") as f:
    f.write("追加的一行\n")

with open(path, "r", encoding="utf-8") as f:
    text = f.read()
print(text)

with open(path, encoding="utf-8") as f:
    for i, line in enumerate(f, 1):
        print(i, line.strip())`,
          out: '第一行\n第二行\n追加的一行\n\n1 第一行\n2 第二行\n3 追加的一行'
        }],
        tip: '文件对象本身可迭代，<code>for line in f</code> 是一行一行读，比 <code>read()</code> 整个读进内存省资源。'
      },
      {
        h: 'json：结构化数据的通用格式',
        p: [
          '<code>json.dumps</code> 把 Python 对象转成字符串，<code>json.loads</code> 把字符串转回对象；带 <code>s</code> 的是字符串，不带的是文件。<code>ensure_ascii=False</code> 让中文正常显示，<code>indent=2</code> 让输出可读。',
          '注意：json 只支持 dict / list / str / int / float / bool / None，tuple 会变成 list，日期对象不能直接序列化。',
        ],
        code: [{
          cap: '对象 ⇄ json 文件', run: true,
          code: String.raw`import json

data = {
    "owner": "小明",
    "records": [
        {"item": "早餐", "amount": 12},
        {"item": "地铁", "amount": 6},
    ],
}

with open("ledger.json", "w", encoding="utf-8") as f:
    json.dump(data, f, ensure_ascii=False, indent=2)

with open("ledger.json", encoding="utf-8") as f:
    loaded = json.load(f)

print(type(loaded))
print(loaded["owner"], len(loaded["records"]))
print(json.dumps(loaded["records"][0], ensure_ascii=False))`,
          out: "<class 'dict'>\n小明 2\n{\"item\": \"早餐\", \"amount\": 12}"
        }],
      },
      {
        h: 'csv：表格数据的通用格式',
        p: [
          'csv 就是「逗号分隔的文本」，Excel 能直接打开。<code>csv.DictWriter</code> 按表头写，<code>csv.DictReader</code> 按表头读，读出来每一行都是字典——和前面记账本的数据结构完全对得上。',
          'csv 模块会自动处理字段里的逗号、引号，不要自己用 <code>split(",")</code> 硬切。',
        ],
        code: [{
          cap: '写 csv 再读回', run: true,
          code: String.raw`import csv

rows = [
    {"item": "早餐", "category": "吃饭", "amount": 12},
    {"item": "地铁", "category": "交通", "amount": 6},
]

with open("ledger.csv", "w", encoding="utf-8", newline="") as f:
    writer = csv.DictWriter(f, fieldnames=["item", "category", "amount"])
    writer.writeheader()
    writer.writerows(rows)

with open("ledger.csv", encoding="utf-8", newline="") as f:
    reader = csv.DictReader(f)
    for row in reader:
        print(row["item"], row["category"], int(row["amount"]))

# 注意：读出来所有值都是字符串，金额要自己转 int`,
          out: '早餐 吃饭 12\n地铁 交通 6'
        }],
        warn: 'csv 读出来的 <code>amount</code> 是 <code>"12"</code> 而不是 12，直接相加会变成字符串拼接。这是最常见的坑之一。'
      }
    ],
    tasks: [
      {
        id: 'practice3-t1', title: '写文件再统计行数', mode: 'tests',
        prompt: '<p>用 <code>open(..., "w", encoding="utf-8")</code> 写一个文件 <code>diary.txt</code>，内容为三行：<code>第一行</code>、<code>第二行</code>、<code>第三行</code>。</p><p>然后重新读回，统计行数存到 <code>line_count</code>（应为 3）。</p>',
        starter: 'path = "diary.txt"\n# 写入三行\n\n# 读回并统计行数\nline_count = ?\nprint(line_count)\n',
        tests: String.raw`assert line_count == 3, f"line_count 应为 3，当前是 {line_count}"
print("检查点通过")`,
        hint: '写入时每行末尾加 <code>\\n</code>；读回后 <code>len(f.readlines())</code> 或边读边计数。',
        solution: String.raw`path = "diary.txt"
with open(path, "w", encoding="utf-8") as f:
    f.write("第一行\n第二行\n第三行\n")

with open(path, encoding="utf-8") as f:
    line_count = len(f.readlines())
print(line_count)`
      },
      {
        id: 'practice3-t2', title: 'json 存盘再读回', mode: 'tests',
        prompt: '<p>把字典 <code>profile = {"name": "小明", "age": 13, "tags": ["python", "爬虫"]}</code></p><p>用 <code>json.dump</code> 存到 <code>profile.json</code>（<code>ensure_ascii=False</code>），再用 <code>json.load</code> 读回存到 <code>loaded</code></p><p>打印 <code>loaded["name"]</code> 与 <code>loaded["tags"]</code></p>',
        starter: 'import json\nprofile = {"name": "小明", "age": 13, "tags": ["python", "爬虫"]}\n\n# 写文件\n\n# 读回来\nloaded = ?\nprint(loaded["name"], loaded["tags"])\n',
        tests: String.raw`assert loaded == {"name": "小明", "age": 13, "tags": ["python", "爬虫"]}, f"读回内容不对：{loaded}"
print("检查点通过")`,
        hint: '写：<code>json.dump(profile, f, ensure_ascii=False)</code>；读：<code>json.load(f)</code>。',
        solution: String.raw`import json
profile = {"name": "小明", "age": 13, "tags": ["python", "爬虫"]}

with open("profile.json", "w", encoding="utf-8") as f:
    json.dump(profile, f, ensure_ascii=False)

with open("profile.json", encoding="utf-8") as f:
    loaded = json.load(f)

print(loaded["name"], loaded["tags"])`
      },
      {
        id: 'practice3-t3', title: 'csv 读入并汇总金额', mode: 'tests',
        prompt: '<p>先把三条记录写进 <code>ledger.csv</code>，表头为 <code>item,category,amount</code>；再用 <code>csv.DictReader</code> 读回，把所有 <code>amount</code> 转成整数求和，存到 <code>total</code>。</p><p>记录：早餐/吃饭/12、地铁/交通/6、笔记本/学习/35。预期 total = 53。</p>',
        starter: 'import csv\nrows = [\n    {"item": "早餐", "category": "吃饭", "amount": 12},\n    {"item": "地铁", "category": "交通", "amount": 6},\n    {"item": "笔记本", "category": "学习", "amount": 35},\n]\n\n# 写 csv\n\n# 读回并求和\ntotal = ?\nprint(total)\n',
        tests: String.raw`assert total == 53, f"total 应为 53，当前是 {total}（注意 csv 读出来是字符串）"
print("检查点通过")`,
        hint: '写用 <code>csv.DictWriter</code> + <code>writeheader()</code> + <code>writerows()</code>，记得 <code>newline=""</code>；读时 <code>int(row["amount"])</code>。',
        solution: String.raw`import csv
rows = [
    {"item": "早餐", "category": "吃饭", "amount": 12},
    {"item": "地铁", "category": "交通", "amount": 6},
    {"item": "笔记本", "category": "学习", "amount": 35},
]

with open("ledger.csv", "w", encoding="utf-8", newline="") as f:
    w = csv.DictWriter(f, fieldnames=["item", "category", "amount"])
    w.writeheader()
    w.writerows(rows)

total = 0
with open("ledger.csv", encoding="utf-8", newline="") as f:
    for row in csv.DictReader(f):
        total += int(row["amount"])

print(total)`
      }
    ]
  },

  /* ---------------- 实战：把记账本写成类 ---------------- */
  {
    id: 'practice4', num: '实战 4', title: '把记账本写成类', type: 'practice', minutes: 45,
    desc: '功能不变，从函数写法升级成类——体会什么时候该用类。',
    intro: '上一版记账本是「一堆函数 + 一个列表」，数据在谁手里并不明确。改成类之后，数据和操作绑在一起，调用更清楚。',
    sections: [
      {
        h: '为什么要封装成类',
        p: [
          '函数式写法里，每条记录都要作为参数传进去；类写法里，记录存在 <code>self.records</code> 上，方法直接用，不用反复传参。',
          '当「一组数据 + 一组操作」会反复一起出现时，就适合封装成类；如果只是一次性的计算，函数更轻。',
        ],
        code: [{
          cap: '类的基本骨架', run: true,
          code: String.raw`class Ledger:
    def __init__(self):
        self.records = []

    def add(self, item, category, amount):
        self.records.append({"item": item, "category": category, "amount": amount})
        return self

    def total(self):
        return sum(r["amount"] for r in self.records)

    def by_category(self):
        result = {}
        for r in self.records:
            result[r["category"]] = result.get(r["category"], 0) + r["amount"]
        return result

ledger = Ledger()
ledger.add("早餐", "吃饭", 12).add("地铁", "交通", 6).add("笔记本", "学习", 35)
print(ledger.total())
print(ledger.by_category())`,
          out: '53\n{\'吃饭\': 12, \'交通\': 6, \'学习\': 35}'
        }],
        tip: '<code>add</code> 里 <code>return self</code> 是「链式调用」的写法，一次能连着加多笔。'
      }
    ],
    tasks: [
      {
        id: 'practice4-t1', title: '实现 Ledger 类', mode: 'tests',
        prompt: '<p>写类 <code>Ledger</code>：</p><ul><li><code>__init__</code> 初始化空列表 <code>records</code>；</li><li><code>add(item, category, amount)</code> 追加一条字典记录并返回 self；</li><li><code>total()</code> 返回总支出；</li><li><code>count()</code> 返回记录条数。</li></ul>',
        starter: 'class Ledger:\n    def __init__(self):\n        pass\n\n    def add(self, item, category, amount):\n        pass\n\n    def total(self):\n        pass\n\n    def count(self):\n        pass\n',
        tests: String.raw`l = Ledger()
assert l.total() == 0 and l.count() == 0, "空账本 total 和 count 都应为 0"
l.add("早餐", "吃饭", 12).add("地铁", "交通", 6)
assert l.count() == 2, f"count 应为 2，当前是 {l.count()}"
assert l.total() == 18, f"total 应为 18，当前是 {l.total()}"
assert l.records[0]["item"] == "早餐", "records 里应保存字典记录"
print("检查点通过")`,
        hint: '<code>__init__</code> 里 <code>self.records = []</code>；add 里 append 字典后 <code>return self</code>。',
        solution: String.raw`class Ledger:
    def __init__(self):
        self.records = []

    def add(self, item, category, amount):
        self.records.append({"item": item, "category": category, "amount": amount})
        return self

    def total(self):
        return sum(r["amount"] for r in self.records)

    def count(self):
        return len(self.records)`
      },
      {
        id: 'practice4-t2', title: '给类加分类汇总与最大单笔', mode: 'tests',
        prompt: '<p>在 <code>Ledger</code> 上继续加两个方法：</p><ul><li><code>by_category()</code> 返回「类别 → 金额」的字典；</li><li><code>biggest()</code> 返回金额最大的那条记录（字典），空账本时返回 <code>None</code>。</li></ul>',
        starter: 'class Ledger:\n    def __init__(self):\n        self.records = []\n\n    def add(self, item, category, amount):\n        self.records.append({"item": item, "category": category, "amount": amount})\n        return self\n\n    def by_category(self):\n        pass\n\n    def biggest(self):\n        pass\n',
        tests: String.raw`l = Ledger()
l.add("早餐", "吃饭", 12).add("午餐", "吃饭", 28).add("地铁", "交通", 6)
assert l.by_category() == {"吃饭": 40, "交通": 6}, f"by_category 不对：{l.by_category()}"
b = l.biggest()
assert b is not None and b["item"] == "午餐" and b["amount"] == 28, f"biggest 不对：{b}"
assert Ledger().biggest() is None, "空账本 biggest 应返回 None"
print("检查点通过")`,
        hint: 'by_category 用 <code>get(cat, 0) + amount</code> 累加；biggest 用 <code>max(self.records, key=..., default=None)</code>。',
        solution: String.raw`class Ledger:
    def __init__(self):
        self.records = []

    def add(self, item, category, amount):
        self.records.append({"item": item, "category": category, "amount": amount})
        return self

    def by_category(self):
        result = {}
        for r in self.records:
            result[r["category"]] = result.get(r["category"], 0) + r["amount"]
        return result

    def biggest(self):
        if not self.records:
            return None
        return max(self.records, key=lambda r: r["amount"])`
      }
    ]
  }
];
