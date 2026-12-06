// Python 爬虫板块（11 节）
export default [
  {
    id: 'crawler1', num: '爬虫 01', title: '爬虫能做什么、不能做什么', type: 'read', minutes: 35,
    desc: '取回第一个网页，读懂 robots.txt，学会放慢速度、出错就停。',
    intro: '爬虫的第一课不是写代码，而是搞清楚边界：哪些能抓、抓多快、抓到的东西能不能用。',
    sections: [
      {
        h: '爬虫的本质',
        p: [
          '爬虫就是「用程序代替浏览器发请求、解析响应」。它并不神秘：一次请求 = 一个 URL + 若干请求头，服务器返回 HTML 或 JSON，你用代码把需要的信息挑出来。',
          '常见用途：价格监控、信息聚合、公开数据采集、竞品分析、自己的内容备份。',
        ],
        code: [{
          cap: '一次最小请求（本地运行，浏览器版不联网）', run: false,
          code: String.raw`import requests

resp = requests.get(
    "https://httpbin.org/get",
    headers={"User-Agent": "MyCrawler/1.0 (learning)"},
    timeout=10,
)
print(resp.status_code)
print(resp.headers["content-type"])
print(resp.json()["url"])`,
          out: '200\napplication/json\nhttps://httpbin.org/get'
        }],
      },
      {
        h: '先看 robots.txt 和服务条款',
        p: [
          '<code>robots.txt</code> 放在站点根目录（如 <code>https://example.com/robots.txt</code>），用 <code>User-agent</code> + <code>Allow/Disallow</code> 声明哪些路径允许抓取。它是「约定」，不是技术限制，但违反它可能构成违约。',
          '除了 robots，还要看用户协议：很多站点明确禁止「自动化采集」，尤其是用户生成内容和个人信息。',
        ],
        code: [{
          cap: 'robots.txt 的样子', run: false,
          code: String.raw`User-agent: *
Disallow: /admin/
Disallow: /user/
Allow: /books/
Crawl-delay: 2

# 含义：所有爬虫不得抓 /admin/ 与 /user/，
# 可以抓 /books/，两次请求之间至少间隔 2 秒`,
          out: ''
        }],
        warn: '以下行为不要做：绕过登录、破解验证码、抓取他人个人信息、高频请求压垮站点、把抓到的付费内容再分发。这些不只是「不礼貌」，可能违法或违约。'
      },
      {
        h: '礼貌爬取的三条底线',
        p: [
          '<strong>限速</strong>：每次请求之间 sleep 1~2 秒，并发不超过 2~3。<strong>可识别</strong>：带一个有说明的 User-Agent 和联系方式，别伪装成浏览器做坏事。',
          '<strong>可停止</strong>：设超时、限制最大页数、出错就退出，不要无限重试。这三条能把「被封 IP」的概率降到很低。',
        ],
        list: [
          '优先使用官方 API 或开放数据下载，比爬网页稳定得多。',
          '抓之前先估算请求量：1 万页 × 每页 1 秒 = 近 3 小时，别用 20 并发硬冲。',
          '把抓到的数据只用于自己的分析，不转售、不批量再发布。',
          '遇到 403/429 就停下，检查 robots 和频率，而不是换代理继续冲。',
        ]
      }
    ],
    tasks: [
      {
        id: 'crawler1-t1', title: '用代码读懂 robots 规则', mode: 'tests',
        prompt: '<p>给定规则字典 <code>rules = {"*": ["/admin/", "/user/"], "books": ["/books/"]}</code></p><p>写函数 <code>allowed(path, agent="*")</code></p><p>：path 以该 agent 的任一 Disallow 前缀开头则返回 False，否则 True。</p>',
        starter: 'rules = {"*": ["/admin/", "/user/"], "books": ["/books/"]}\n\ndef allowed(path, agent="*"):\n    pass\n\nprint(allowed("/books/1"), allowed("/admin/1"))\n',
        tests: String.raw`assert allowed("/books/1") is True, "books 路径应允许"
assert allowed("/admin/1") is False, "admin 路径应禁止"
assert allowed("/user/profile") is False, "user 路径应禁止"
assert allowed("/admin/1", "books") is True, "没有匹配规则时应允许"
print("检查点通过")`,
        hint: '用 <code>rules.get(agent, [])</code> 拿规则，再 <code>any(path.startswith(p) for p in disallowed)</code>。',
        solution: String.raw`rules = {"*": ["/admin/", "/user/"], "books": ["/books/"]}

def allowed(path, agent="*"):
    disallowed = rules.get(agent, [])
    return not any(path.startswith(p) for p in disallowed)`
      },
      {
        id: 'crawler1-t2', title: '估算抓取耗时', mode: 'tests',
        prompt: '<p>写函数 <code>estimate(pages, delay, concurrency=1)</code></p><p>返回预计总耗时（秒，保留一位小数）。公式：<code>pages / concurrency * delay</code>。</p><p>验证：1000 页、间隔 1.5 秒、并发 1 → 1500.0；并发 3 → 500.0。</p>',
        starter: 'def estimate(pages, delay, concurrency=1):\n    pass\n\nprint(estimate(1000, 1.5), estimate(1000, 1.5, 3))\n',
        tests: String.raw`assert estimate(1000, 1.5) == 1500.0, f"结果不对：{estimate(1000, 1.5)}"
assert estimate(1000, 1.5, 3) == 500.0, f"并发 3 时应为 500.0，当前是 {estimate(1000, 1.5, 3)}"
assert estimate(10, 2, 5) == 4.0, "小样本计算不对"
print("检查点通过")`,
        hint: '<code>return round(pages / concurrency * delay, 1)</code>。',
        solution: String.raw`def estimate(pages, delay, concurrency=1):
    return round(pages / concurrency * delay, 1)`
      }
    ]
  },

  {
    id: 'crawler2', num: '爬虫 02', title: '一次请求发生了什么', type: 'read', minutes: 35,
    desc: '拆开网址，看懂请求、响应、状态码和响应头，用 json() 读接口数据。',
    intro: '看懂一次 HTTP 交互，你才知道该改哪个参数、该看哪个字段、出错时该查哪里。',
    sections: [
      {
        h: 'URL 的组成',
        p: [
          '一个 URL 拆成：协议（http/https）、域名、路径、查询参数、锚点。<code>?a=1&b=2</code> 是查询参数，服务器靠它决定返回什么内容。',
          '用 <code>urllib.parse</code> 可以安全地拼接和编码参数，不要手动用字符串拼——中文和特殊字符会出错。',
        ],
        code: [{
          cap: '拆解与拼接 URL', run: true,
          code: String.raw`from urllib.parse import urlsplit, parse_qs, urlencode, urljoin

url = "https://example.com/books/list?page=2&sort=price#top"
parts = urlsplit(url)
print(parts.scheme, parts.netloc, parts.path)
print(parse_qs(parts.query))

params = {"page": 3, "q": "Python 入门", "sort": "sales"}
print("https://example.com/search?" + urlencode(params))
print(urljoin("https://example.com/books/", "detail/12"))
print(urljoin("https://example.com/books/", "/user/login"))`,
          out: "https example.com /books/list\n{'page': ['2'], 'sort': ['price']}\nhttps://example.com/search?page=3&q=Python+%E5%85%A5%E9%97%A8&sort=sales\nhttps://example.com/books/detail/12\nhttps://example.com/user/login"
        }],
        tip: '<code>urljoin(base, href)</code> 是处理相对链接的标准方法：它能正确区分「相对当前目录」和「相对站点根」。'
      },
      {
        h: '请求方法、状态码、响应头',
        p: [
          'GET 用来取数据，参数在 URL 里；POST 用来提交数据，参数在请求体里。爬虫 90% 的场景是 GET。',
          '状态码：2xx 成功、3xx 重定向、4xx 客户端错误（403 禁止、404 不存在、429 太频繁）、5xx 服务端错误。看到 429 就该放慢或停止。',
        ],
        table: {
          head: ['状态码', '含义', '爬虫该怎么处理'],
          rows: [
            ['200', '成功', '正常解析'],
            ['301 / 302', '重定向', 'requests 默认自动跟随'],
            ['403', '禁止访问', '检查 UA / 频率，停止'],
            ['404', '页面不存在', '跳过，记录日志'],
            ['429', '请求过多', '退避等待，降低并发'],
            ['500 / 502', '服务器错误', '重试 1~2 次后放弃'],
          ]
        },
        code: [{
          cap: '读响应（本地运行）', run: false,
          code: String.raw`import requests

resp = requests.get("https://httpbin.org/json", timeout=10)
print(resp.status_code)
print(resp.headers.get("content-type"))
print(resp.encoding)

data = resp.json()               # 接口返回 json
print(data["slideshow"]["title"])
print(resp.text[:80])            # 原始文本（前 80 字）`,
          out: '200\napplication/json\nutf-8\nSample Slide Show'
        }],
        warn: '中文乱码九成是编码问题：先看响应头 <code>content-type</code> 里的 charset，没有就 <code>resp.encoding = "utf-8"</code> 再取 <code>resp.text</code>。'
      }
    ],
    tasks: [
      {
        id: 'crawler2-t1', title: '解析 URL 的查询参数', mode: 'tests',
        prompt: '<p>给定 <code>url = "https://shop.example.com/list?page=3&cat=book&sort=price"</code></p><p>用 <code>urllib.parse</code> 取出：域名 <code>host</code>、路径 <code>path</code>、页码 <code>page</code>（整数 3）、分类 <code>cat</code>（"book"）。</p>',
        starter: 'from urllib.parse import urlsplit, parse_qs\nurl = "https://shop.example.com/list?page=3&cat=book&sort=price"\n\nhost = ?\npath = ?\npage = ?\ncat = ?\nprint(host, path, page, cat)\n',
        tests: String.raw`assert host == "shop.example.com", f"host 不对：{host}"
assert path == "/list", f"path 不对：{path}"
assert page == 3 and isinstance(page, int), f"page 应为整数 3，当前是 {page!r}"
assert cat == "book", f"cat 不对：{cat}"
print("检查点通过")`,
        hint: '<code>parse_qs(q)["page"][0]</code> 拿到的是字符串，记得 <code>int()</code>。',
        solution: String.raw`from urllib.parse import urlsplit, parse_qs
url = "https://shop.example.com/list?page=3&cat=book&sort=price"

parts = urlsplit(url)
q = parse_qs(parts.query)
host = parts.netloc
path = parts.path
page = int(q["page"][0])
cat = q["cat"][0]
print(host, path, page, cat)`
      },
      {
        id: 'crawler2-t2', title: '给状态码分类', mode: 'tests',
        prompt: '<p>写函数 <code>classify(status)</code></p><p>：2xx 返回 <code>"ok"</code>、3xx 返回 <code>"redirect"</code>、4xx 返回 <code>"client_error"</code>、5xx 返回 <code>"server_error"</code>，其他返回 <code>"unknown"</code>。</p>',
        starter: 'def classify(status):\n    pass\n\nfor s in [200, 302, 404, 500, 100]:\n    print(s, classify(s))\n',
        tests: String.raw`assert classify(200) == "ok" and classify(204) == "ok", "2xx 分类不对"
assert classify(301) == "redirect", "3xx 分类不对"
assert classify(403) == "client_error" and classify(429) == "client_error", "4xx 分类不对"
assert classify(500) == "server_error", "5xx 分类不对"
assert classify(100) == "unknown", "其他应返回 unknown"
print("检查点通过")`,
        hint: '用 <code>status // 100</code> 取百位，再 if/elif 判断。',
        solution: String.raw`def classify(status):
    group = status // 100
    if group == 2:
        return "ok"
    if group == 3:
        return "redirect"
    if group == 4:
        return "client_error"
    if group == 5:
        return "server_error"
    return "unknown"`
      },
      {
        id: 'crawler2-t3', title: '拼接分页参数', mode: 'tests',
        prompt: '<p>写函数 <code>page_url(base, page)</code></p><p>：把 <code>page</code> 参数拼到 base 后面，返回完整 URL。要求用 <code>urlencode</code> 处理（中文和空格要正确编码）。</p><p>验证：<code>page_url("https://example.com/search?q=Python 入门", 2)</code></p><p>应包含 <code>page=2</code> 且不出现原始空格。</p>',
        starter: 'from urllib.parse import urlencode, urlsplit, parse_qs, urlunsplit\n\ndef page_url(base, page):\n    pass\n\nprint(page_url("https://example.com/search?q=Python 入门", 2))\n',
        tests: String.raw`u = page_url("https://example.com/search?q=Python 入门", 2)
assert "page=2" in u, f"缺少 page=2：{u}"
assert " " not in u, "空格必须被编码"
assert u.startswith("https://example.com/search?"), f"路径不对：{u}"
u3 = page_url("https://example.com/list", 3)
assert "page=3" in u3, f"无参数时应能追加：{u3}"
print("检查点通过")`,
        hint: '用 <code>urlsplit(base)</code> 拿 query，<code>parse_qs</code> 转字典，设置 <code>params["page"] = page</code>，再 <code>urlencode</code> + <code>urlunsplit</code>。',
        solution: String.raw`from urllib.parse import urlencode, urlsplit, parse_qs, urlunsplit

def page_url(base, page):
    parts = urlsplit(base)
    params = {k: v[0] for k, v in parse_qs(parts.query).items()}
    params["page"] = page
    return urlunsplit((parts.scheme, parts.netloc, parts.path, urlencode(params), ""))`
      }
    ]
  },

  {
    id: 'crawler3', num: '爬虫 03', title: '看懂 HTML，会用开发者工具', type: 'read', minutes: 30,
    desc: '标签、属性、标签树和 CSS 选择器，用开发者工具找到数据藏在哪儿。',
    intro: '爬网页的核心能力是「定位」：在几百行 HTML 里准确指出你要的那几个字段。',
    sections: [
      {
        h: 'HTML 的三个概念',
        p: [
          '<strong>标签</strong>决定结构（h1、p、a、li）；<strong>属性</strong>补充信息（class、id、href、data-*）；<strong>层级</strong>形成一棵树，你要的数据往往在某个 class 的某个子节点里。',
          'CSS 选择器是定位的标准语言：<code>.price</code>（class）、<code>#main</code>（id）、<code>div.item &gt; a</code>（层级）、<code>[data-id]</code>（属性）。',
        ],
        code: [{
          cap: '一个典型列表页', run: true,
          code: String.raw`html = """
<ul class="book-list">
  <li class="book" data-id="1">
    <a class="title" href="/book/1">Python 入门</a>
    <span class="price">59.00</span>
    <span class="stock">有货</span>
  </li>
  <li class="book" data-id="2">
    <a class="title" href="/book/2">爬虫实战</a>
    <span class="price">45.00</span>
    <span class="stock">缺货</span>
  </li>
</ul>
"""
print(len(html))
print(html.count("class=\"book\""))`,
          out: "347\n2"
        }],
        tip: '在浏览器里右键「检查」，用元素面板的搜索框按 class 找；改一改选择器看高亮范围，比读代码快得多。'
      },
      {
        h: '用标准库解析（不依赖第三方）',
        p: [
          '<code>html.parser</code> 是 Python 内置的 HTML 解析器。继承 <code>HTMLParser</code>，重写 <code>handle_starttag</code> 与 <code>handle_data</code>，就能在遍历标签的过程中收集数据。',
          '它比 BeautifulSoup 原始，但零依赖、速度快，适合结构非常规整的页面。',
        ],
        code: [{
          cap: '用 HTMLParser 提取标题与价格', run: true,
          code: String.raw`from html.parser import HTMLParser

class BookParser(HTMLParser):
    def __init__(self):
        super().__init__()
        self.books = []
        self.current = None
        self.field = None

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag == "li" and "book" in (attrs.get("class") or ""):
            self.current = {}
        elif tag == "a" and self.current is not None:
            self.field = "title"
            self.current["href"] = attrs.get("href")
        elif tag == "span" and self.current is not None:
            self.field = attrs.get("class")

    def handle_data(self, data):
        text = data.strip()
        if self.current is not None and self.field and text:
            self.current[self.field] = text

    def handle_endtag(self, tag):
        if tag == "li" and self.current is not None:
            self.books.append(self.current)
            self.current = None

p = BookParser()
p.feed("""
<ul class="book-list">
  <li class="book"><a class="title" href="/book/1">Python 入门</a><span class="price">59.00</span></li>
  <li class="book"><a class="title" href="/book/2">爬虫实战</a><span class="price">45.00</span></li>
</ul>
""")
print(p.books)`,
          out: "[{'href': '/book/1', 'title': 'Python 入门', 'price': '59.00'}, {'href': '/book/2', 'title': '爬虫实战', 'price': '45.00'}]"
        }],
        warn: 'HTMLParser 对不规范的 HTML（缺闭合标签）容错较差。真实项目建议用 BeautifulSoup 或 lxml，稳定得多。'
      }
    ],
    tasks: [
      {
        id: 'crawler3-t1', title: '用 HTMLParser 提取所有链接', mode: 'tests',
        prompt: '<p>用 <code>html.parser</code> 写解析器，从给定 HTML 中提取所有 <code>&lt;a href="..."&gt;文字&lt;/a&gt;</code>，存成列表 <code>links</code>，每项是 <code>(href, text)</code> 元组。</p><p>验证：应得到 2 个链接，第一项是 <code>("/book/1", "Python 入门")</code>。</p>',
        starter: 'from html.parser import HTMLParser\n\nhtml = """\n<div>\n  <a href="/book/1">Python 入门</a>\n  <a href="/book/2">爬虫实战</a>\n</div>\n"""\n\nlinks = ?\nprint(links)\n',
        tests: String.raw`assert links == [("/book/1", "Python 入门"), ("/book/2", "爬虫实战")], f"提取结果不对：{links}"
print("检查点通过")`,
        hint: '定义子类重写 <code>handle_starttag</code>（遇到 a 记录 href）和 <code>handle_data</code>（记录文字），遇到 <code>endtag == "a"</code> 时把元组 append 进去。',
        solution: String.raw`from html.parser import HTMLParser

html = """
<div>
  <a href="/book/1">Python 入门</a>
  <a href="/book/2">爬虫实战</a>
</div>
"""

class LinkParser(HTMLParser):
    def __init__(self):
        super().__init__()
        self.links = []
        self.href = None

    def handle_starttag(self, tag, attrs):
        if tag == "a":
            self.href = dict(attrs).get("href")

    def handle_data(self, data):
        text = data.strip()
        if self.href is not None and text:
            self.links.append((self.href, text))

    def handle_endtag(self, tag):
        if tag == "a":
            self.href = None

p = LinkParser()
p.feed(html)
links = p.links`
      },
      {
        id: 'crawler3-t2', title: '用 CSS 选择器思维定位字段', mode: 'tests',
        prompt: '<p>给定 HTML 字符串，写函数 <code>find_prices(html)</code></p><p>：提取所有 class 为 <code>"price"</code> 的 <code>&lt;span&gt;</code> 里的数字，转成 <code>float</code></p><p>返回列表。用 <code>html.parser</code> 实现。</p><p>验证：<code>["59.00", "45.00", "120.00"]</code></p><p>→ <code>[59.0, 45.0, 120.0]</code>。</p>',
        starter: 'from html.parser import HTMLParser\n\nhtml = """\n<span class="price">59.00</span>\n<span class="price">45.00</span>\n<span class="price">120.00</span>\n<span class="tag">促销</span>\n"""\n\n# 写解析器并调用\nprices = ?\nprint(prices)\n',
        tests: String.raw`prices = find_prices(html)
assert prices == [59.0, 45.0, 120.0], f"提取结果不对：{prices}"
assert all(isinstance(x, float) for x in prices), "元素必须转成 float"
print("检查点通过")`,
        hint: '解析器里记录「当前是否在 price span 内」，在 handle_data 时 <code>float(text)</code> 并追加。',
        solution: String.raw`from html.parser import HTMLParser

html = """
<span class="price">59.00</span>
<span class="price">45.00</span>
<span class="price">120.00</span>
<span class="tag">促销</span>
"""

class PriceParser(HTMLParser):
    def __init__(self):
        super().__init__()
        self.prices = []
        self.in_price = False

    def handle_starttag(self, tag, attrs):
        if tag == "span" and "price" in (dict(attrs).get("class") or ""):
            self.in_price = True

    def handle_data(self, data):
        if self.in_price and data.strip():
            self.prices.append(float(data.strip()))

    def handle_endtag(self, tag):
        if tag == "span":
            self.in_price = False

def find_prices(html):
    p = PriceParser()
    p.feed(html)
    return p.prices`
      }
    ]
  },

  {
    id: 'crawler4', num: '爬虫 04', title: 'BeautifulSoup 基础', type: 'read', minutes: 40,
    desc: '用 find、select 按标签、class 和选择器找数据，取文字、取属性、顺着标签树找。',
    intro: 'BeautifulSoup 把「遍历 HTML」变成了「查字典」：找到节点，取文字或属性，一步到位。',
    sections: [
      {
        h: '创建对象与三种定位方式',
        p: [
          '<code>BeautifulSoup(html, "html.parser")</code> 建对象。<code>find(tag, attrs)</code> 找第一个，<code>find_all</code> 找全部；也可以直接用 <code>select()</code> 写 CSS 选择器。',
          '常用提取：<code>.get_text(strip=True)</code> 取纯文字，<code>["href"]</code> 取属性，<code>.attrs</code> 取全部属性，<code>.find_parent/.find_next_sibling</code> 顺着树走。',
        ],
        code: [{
          cap: 'find 与 select', run: true, packages: ['beautifulsoup4'],
          code: String.raw`from bs4 import BeautifulSoup

html = """
<ul class="book-list">
  <li class="book"><a class="title" href="/book/1">Python 入门</a><span class="price">59.00</span></li>
  <li class="book"><a class="title" href="/book/2">爬虫实战</a><span class="price">45.00</span></li>
</ul>
"""

soup = BeautifulSoup(html, "html.parser")

first = soup.find("li", class_="book")
print(first.find("a", class_="title").get_text(strip=True))
print(first.find("span", class_="price").text)

print([a.text for a in soup.select("li.book > a.title")])
print([a["href"] for a in soup.select("a[href]")])
print(len(soup.select(".book")))

print(soup.select_one(".book .price").text)
print(soup.find("li", attrs={"data-id": "1"}))`,
          out: 'Python 入门\n59.00\n[\'Python 入门\', \'爬虫实战\']\n[\'/book/1\', \'/book/2\']\n2\n59.00\nNone'
        }],
        tip: '优先用 <code>select</code>：选择器语法和前端一致，看开发者工具时可以直接照抄。'
      },
      {
        h: '取文字与清洗',
        p: [
          '<code>get_text(strip=True)</code> 会去掉首尾空白；多个子节点时可以用 <code>separator</code> 控制拼接符。',
          '真实页面里价格常带 <code>¥</code>、千分位逗号、"起" 字，取到后必须清洗成纯数字才能计算。',
        ],
        code: [{
          cap: '清洗成数字', run: true, packages: ['beautifulsoup4'],
          code: String.raw`from bs4 import BeautifulSoup
import re

html = """
<div class="items">
  <p class="price">¥1,299.00</p>
  <p class="price">$ 59.9 起</p>
  <p class="price">暂无报价</p>
</div>
"""

soup = BeautifulSoup(html, "html.parser")
prices = []
for p in soup.select("p.price"):
    text = p.get_text(strip=True)
    nums = re.findall(r"\d+(?:\.\d+)?", text.replace(",", ""))
    prices.append(float(nums[0]) if nums else None)

print(prices)`,
          out: '[1299.0, 59.9, None]'
        }],
        warn: '别直接 <code>float(text)</code>：带货币符号或逗号会抛 ValueError。先正则提取数字，再转换，并处理「暂无报价」这种缺失值。'
      },
      {
        h: '顺着标签树找',
        p: [
          '有时数据不在目标节点里，而在它的兄弟/父节点。<code>find_parent</code>、<code>find_next_sibling</code>、<code>parent</code>、<code>next_element</code> 可以让你从「已知的锚点」走到目标。',
          '这是处理不规范页面的常用技巧：先按唯一特征定位，再相对移动。',
        ],
        code: [{
          cap: '相对定位', run: true, packages: ['beautifulsoup4'],
          code: String.raw`from bs4 import BeautifulSoup

html = """
<div class="card">
  <h3>Python 入门</h3>
  <div class="meta"><span class="author">张三</span><span class="year">2026</span></div>
</div>
"""

soup = BeautifulSoup(html, "html.parser")
h3 = soup.find("h3")
card = h3.find_parent("div", class_="card")
print(card.select_one(".author").text)
print(h3.find_next_sibling("div").select_one(".year").text)`,
          out: '张三\n2026'
        }]
      }
    ],
    tasks: [
      {
        id: 'crawler4-t1', title: '用 select 提取书名与价格', mode: 'tests', packages: ['beautifulsoup4'],
        prompt: '<p>用 BeautifulSoup 从给定 HTML 中提取每本书的 <code>title</code> 与 <code>price</code></p><p>存成字典列表 <code>books</code></p><p>，价格转成 float。</p><p>验证：<code>[{"title": "Python 入门", "price": 59.0}, {"title": "爬虫实战", "price": 45.0}]</code></p>',
        starter: 'from bs4 import BeautifulSoup\n\nhtml = """\n<ul class="book-list">\n  <li class="book"><a class="title">Python 入门</a><span class="price">59.00</span></li>\n  <li class="book"><a class="title">爬虫实战</a><span class="price">45.00</span></li>\n</ul>\n"""\nsoup = BeautifulSoup(html, "html.parser")\n\nbooks = ?\nprint(books)\n',
        tests: String.raw`assert books == [{"title": "Python 入门", "price": 59.0}, {"title": "爬虫实战", "price": 45.0}], f"提取结果不对：{books}"
assert isinstance(books[0]["price"], float), "price 必须是 float"
print("检查点通过")`,
        hint: '循环 <code>soup.select("li.book")</code>，每个 li 里 <code>select_one(".title").text</code> 与 <code>float(select_one(".price").text)</code>。',
        solution: String.raw`from bs4 import BeautifulSoup

html = """
<ul class="book-list">
  <li class="book"><a class="title">Python 入门</a><span class="price">59.00</span></li>
  <li class="book"><a class="title">爬虫实战</a><span class="price">45.00</span></li>
</ul>
"""
soup = BeautifulSoup(html, "html.parser")

books = []
for li in soup.select("li.book"):
    books.append({
        "title": li.select_one(".title").get_text(strip=True),
        "price": float(li.select_one(".price").get_text(strip=True)),
    })
print(books)`
      },
      {
        id: 'crawler4-t2', title: '清洗带符号的价格', mode: 'tests', packages: ['beautifulsoup4'],
        prompt: '<p>HTML 里有三个 <code>p.price</code></p><p>：<code>¥1,299.00</code>、<code>59.90 元</code>、<code>暂无报价</code>。</p><p>提取并清洗成 <code>[1299.0, 59.9, None]</code></p><p>（无法解析的记为 None）。</p>',
        starter: 'from bs4 import BeautifulSoup\nimport re\n\nhtml = """\n<p class="price">¥1,299.00</p>\n<p class="price">59.90 元</p>\n<p class="price">暂无报价</p>\n"""\nsoup = BeautifulSoup(html, "html.parser")\n\nprices = ?\nprint(prices)\n',
        tests: String.raw`assert prices == [1299.0, 59.9, None], f"清洗结果不对：{prices}"
print("检查点通过")`,
        hint: '先用 <code>get_text(strip=True)</code>，<code>.replace(",", "")</code>，再 <code>re.findall(r"\\d+(?:\\.\\d+)?", text)</code>，有数字才转 float。',
        solution: String.raw`from bs4 import BeautifulSoup
import re

html = """
<p class="price">¥1,299.00</p>
<p class="price">59.90 元</p>
<p class="price">暂无报价</p>
"""
soup = BeautifulSoup(html, "html.parser")

prices = []
for p in soup.select("p.price"):
    text = p.get_text(strip=True).replace(",", "")
    nums = re.findall(r"\d+(?:\.\d+)?", text)
    prices.append(float(nums[0]) if nums else None)
print(prices)`
      }
    ]
  },

  {
    id: 'crawler5', num: '爬虫 05', title: '从列表页提取多条数据', type: 'read', minutes: 40,
    desc: '先找外壳再取字段，把价格、星级、库存清洗成数据，用 urljoin 补全链接。',
    intro: '单个字段不算会爬虫，能稳定地从列表页产出结构化数据才算。关键思路是「先找外壳，再逐字段取」。',
    sections: [
      {
        h: '两步法：先外壳，再字段',
        p: [
          '第一步找到「每一条记录的外层节点」（比如 <code>li.item</code>），第二步在每个节点内部取字段。这样能保证字段之间不会串行、不会把别的条目的价格算进来。',
          '不要图省事用全局 <code>select(".price")</code> 再按下标拼——顺序一乱，整张表就错了。',
        ],
        code: [{
          cap: '两步法示例', run: true, packages: ['beautifulsoup4'],
          code: String.raw`from bs4 import BeautifulSoup
from urllib.parse import urljoin

html = """
<ul class="list">
  <li class="item" data-id="101">
    <a class="title" href="/book/101">Python 入门</a>
    <span class="price">59.00</span>
    <span class="rating">4.8</span>
    <span class="stock">有货</span>
  </li>
  <li class="item" data-id="102">
    <a class="title" href="detail/102">爬虫实战</a>
    <span class="price">45.00</span>
    <span class="rating">4.6</span>
    <span class="stock">缺货</span>
  </li>
</ul>
"""

base = "https://shop.example.com/books/"
soup = BeautifulSoup(html, "html.parser")

rows = []
for li in soup.select("li.item"):
    a = li.select_one("a.title")
    rows.append({
        "id": li.get("data-id"),
        "title": a.get_text(strip=True),
        "url": urljoin(base, a.get("href")),
        "price": float(li.select_one(".price").text),
        "rating": float(li.select_one(".rating").text),
        "in_stock": li.select_one(".stock").text.strip() == "有货",
    })

for r in rows:
    print(r)`,
          out: "{'id': '101', 'title': 'Python 入门', 'url': 'https://shop.example.com/book/101', 'price': 59.0, 'rating': 4.8, 'in_stock': True}\n{'id': '102', 'title': '爬虫实战', 'url': 'https://shop.example.com/books/detail/102', 'price': 45.0, 'rating': 4.6, 'in_stock': False}"
        }],
        tip: '<code>urljoin</code> 会自动区分 <code>/book/101</code>（站点根）和 <code>detail/102</code>（相对目录），比自己拼字符串安全。'
      },
      {
        h: '字段类型要统一',
        p: [
          '从 HTML 取出来的一切都是字符串。落到数据里之前，要统一类型：价格转 float、评分转 float、库存转 bool、id 保留字符串（可能有前导零）。',
          '缺字段时给默认值，不要让它变成 KeyError。这类「清洗」决定了后续分析能不能顺利做。',
        ],
        code: [{
          cap: '容错提取', run: true, packages: ['beautifulsoup4'],
          code: String.raw`from bs4 import BeautifulSoup

def pick(node, selector, default=None):
    el = node.select_one(selector)
    return el.get_text(strip=True) if el else default

html = '<li class="item"><a class="title">残缺条目</a></li>'
soup = BeautifulSoup(html, "html.parser")
li = soup.select_one("li.item")

print(pick(li, ".title"))
print(pick(li, ".price", "0"))
print(pick(li, ".rating"))`,
          out: '残缺条目\n0\nNone'
        }],
        warn: '真实站点经常出现「某条数据缺字段」。写解析代码时先想好「缺了怎么办」，比事后修数据省事得多。'
      }
    ],
    tasks: [
      {
        id: 'crawler5-t1', title: '列表页转结构化数据', mode: 'tests', packages: ['beautifulsoup4'],
        prompt: '<p>从给定 HTML 提取两本书，生成列表 <code>rows</code></p><p>，每项包含 <code>id</code>（字符串）、<code>title</code>、<code>price</code>（float）、<code>in_stock</code>（bool）。</p><p>验证第一项：<code>{"id": "101", "title": "Python 入门", "price": 59.0, "in_stock": True}</code>。</p>',
        starter: 'from bs4 import BeautifulSoup\n\nhtml = """\n<ul class="list">\n  <li class="item" data-id="101"><a class="title">Python 入门</a><span class="price">59.00</span><span class="stock">有货</span></li>\n  <li class="item" data-id="102"><a class="title">爬虫实战</a><span class="price">45.00</span><span class="stock">缺货</span></li>\n</ul>\n"""\nsoup = BeautifulSoup(html, "html.parser")\n\nrows = ?\nprint(rows)\n',
        tests: String.raw`assert len(rows) == 2, f"应有 2 条，当前 {len(rows)}"
assert rows[0] == {"id": "101", "title": "Python 入门", "price": 59.0, "in_stock": True}, f"第一项不对：{rows[0]}"
assert rows[1]["in_stock"] is False and rows[1]["price"] == 45.0, f"第二项不对：{rows[1]}"
print("检查点通过")`,
        hint: '循环 <code>soup.select("li.item")</code>，id 用 <code>li["data-id"]</code>，库存判断 <code>text == "有货"</code>。',
        solution: String.raw`from bs4 import BeautifulSoup

html = """
<ul class="list">
  <li class="item" data-id="101"><a class="title">Python 入门</a><span class="price">59.00</span><span class="stock">有货</span></li>
  <li class="item" data-id="102"><a class="title">爬虫实战</a><span class="price">45.00</span><span class="stock">缺货</span></li>
</ul>
"""
soup = BeautifulSoup(html, "html.parser")

rows = []
for li in soup.select("li.item"):
    rows.append({
        "id": li["data-id"],
        "title": li.select_one("a.title").get_text(strip=True),
        "price": float(li.select_one(".price").get_text(strip=True)),
        "in_stock": li.select_one(".stock").get_text(strip=True) == "有货",
    })
print(rows)`
      },
      {
        id: 'crawler5-t2', title: '用 urljoin 补全相对链接', mode: 'tests', packages: ['beautifulsoup4'],
        prompt: '<p>列表页 base 是 <code>"https://shop.example.com/books/"</code></p><p>。两条链接分别是 <code>"/book/1"</code> 与 <code>"detail/2"</code>。</p><p>用 <code>urljoin</code> 补全，存到 <code>urls</code></p><p>（<code>["https://shop.example.com/book/1", "https://shop.example.com/books/detail/2"]</code>）。</p>',
        starter: 'from urllib.parse import urljoin\n\nbase = "https://shop.example.com/books/"\nhrefs = ["/book/1", "detail/2"]\n\nurls = ?\nprint(urls)\n',
        tests: String.raw`assert urls == ["https://shop.example.com/book/1", "https://shop.example.com/books/detail/2"], f"结果不对：{urls}"
print("检查点通过")`,
        hint: '列表推导式 + <code>urljoin(base, h)</code>，不要手动拼 <code>base + href</code>。',
        solution: String.raw`from urllib.parse import urljoin

base = "https://shop.example.com/books/"
hrefs = ["/book/1", "detail/2"]

urls = [urljoin(base, h) for h in hrefs]
print(urls)`
      }
    ]
  },

  {
    id: 'crawler6', num: '爬虫 06', title: '翻页与礼貌地爬', type: 'read', minutes: 40,
    desc: '顺着「下一页」或网址规律翻页，控制间隔、设好超时，该重试的重试、该放弃的放弃。',
    intro: '列表页永远有下一页。翻页做得好不好，决定你的爬虫是「稳定产出」还是「跑到一半被封」。',
    sections: [
      {
        h: '两种翻页方式',
        p: [
          '<strong>网址规律</strong>：<code>?page=1,2,3...</code> 或 <code>/page/2</code>，最简单，优先用。<strong>顺着「下一页」链接</strong>：解析页面里的 <code>a.next</code>，更贴近真实浏览行为。',
          '终止条件一定要明确：没有下一页、返回空列表、达到最大页数、连续失败 N 次——任一满足就停。',
        ],
        code: [{
          cap: '按页码循环（本地运行）', run: false,
          code: String.raw`import requests, time

BASE = "https://shop.example.com/books/list"
HEADERS = {"User-Agent": "MyCrawler/1.0 (learning; contact: me@example.com)"}
MAX_PAGES = 5

for page in range(1, MAX_PAGES + 1):
    resp = requests.get(BASE, params={"page": page}, headers=HEADERS, timeout=10)
    if resp.status_code == 404:
        print("没有更多页面了")
        break
    resp.raise_for_status()
    items = resp.json().get("items", [])
    if not items:
        break
    print(f"第 {page} 页：{len(items)} 条")
    time.sleep(1.5)`,
          out: '第 1 页：20 条\n第 2 页：20 条\n...'
        }],
      },
      {
        h: '超时、重试与退避',
        p: [
          '不设 <code>timeout</code> 的请求可能永久挂住。<code>timeout=(3, 10)</code> 表示连接 3 秒、读取 10 秒。',
          '失败重试要<strong>指数退避</strong>：1 秒、2 秒、4 秒，并且只对「可重试」的错误（超时、5xx、429）重试；403/404 重试没有意义。',
        ],
        code: [{
          cap: '带退避的重试（本地运行）', run: false,
          code: String.raw`import requests, time

def get_with_retry(url, tries=3):
    for i in range(tries):
        try:
            resp = requests.get(url, timeout=(3, 10))
        except requests.RequestException as e:
            print("网络错误：", e)
        else:
            if resp.status_code == 200:
                return resp
            if resp.status_code in (429, 500, 502, 503):
                print("服务端限流/错误：", resp.status_code)
            else:
                print("不可重试：", resp.status_code)
                return None
        time.sleep(2 ** i)          # 1, 2, 4 秒
    return None`,
          out: ''
        }],
        warn: '重试不是万能的：对 403 一直重试只会让你更快被拉黑。给重试设上限，并记录失败原因，事后统一处理。'
      },
      {
        h: '礼貌：间隔、并发与身份',
        p: [
          '单线程抓取时，两次请求之间 <code>time.sleep(1~2)</code>；必须并发时，用 2~3 个 worker 并配合信号量，别开 50 个。',
          'User-Agent 写清楚你是谁：<code>"MyCrawler/1.0 (learning; contact: xxx)"</code>。伪装成 Chrome 去高频抓取，只会让站点更严格地反爬。',
        ],
        list: [
          '抓之前先手动打开两三页，估算数据量和你需要的时间。',
          '把已抓过的 URL 记下来，避免重复抓（用 set 或数据库去重）。',
          '把失败 URL 单独存一份，而不是让整个程序崩掉。',
          '跑长任务前先用 --limit 10 试跑，确认解析正确再全量。',
        ]
      }
    ],
    tasks: [
      {
        id: 'crawler6-t1', title: '生成翻页 URL 列表', mode: 'tests',
        prompt: '<p>写函数 <code>page_urls(base, start, end)</code></p><p>返回从 start 到 end（含）的 URL 列表，页码用查询参数 <code>page</code>。</p><p>验证：<code>page_urls("https://example.com/list", 1, 3)</code></p><p>得到 3 个 URL，第一个含 <code>page=1</code>，第三个含 <code>page=3</code>。</p>',
        starter: 'from urllib.parse import urlencode\n\ndef page_urls(base, start, end):\n    pass\n\nprint(page_urls("https://example.com/list", 1, 3))\n',
        tests: String.raw`urls = page_urls("https://example.com/list", 1, 3)
assert len(urls) == 3, f"应有 3 个 URL，当前是 {len(urls)}"
assert urls[0] == "https://example.com/list?page=1", f"第一个不对：{urls[0]}"
assert urls[-1] == "https://example.com/list?page=3", f"最后一个不对：{urls[-1]}"
assert all("page=" in u for u in urls), "每个 URL 都要带 page 参数"
print("检查点通过")`,
        hint: '用 <code>f"{base}?{urlencode({\'page\': p})}"</code> 在列表推导式里生成。',
        solution: String.raw`from urllib.parse import urlencode

def page_urls(base, start, end):
    return [f"{base}?{urlencode({'page': p})}" for p in range(start, end + 1)]
`
      },
      {
        id: 'crawler6-t2', title: '计算指数退避时间', mode: 'tests',
        prompt: '<p>写函数 <code>backoff(attempt, base=1, cap=30)</code></p><p>：第 attempt 次重试应等待 <code>base * 2 ** attempt</code> 秒，但不超过 cap。</p><p>attempt 从 0 开始：0→1、1→2、2→4、5→30（被 cap 截断）。</p>',
        starter: 'def backoff(attempt, base=1, cap=30):\n    pass\n\nprint([backoff(i) for i in range(7)])\n',
        tests: String.raw`assert backoff(0) == 1, f"attempt=0 应为 1，当前 {backoff(0)}"
assert backoff(1) == 2, f"attempt=1 应为 2，当前 {backoff(1)}"
assert backoff(2) == 4, f"attempt=2 应为 4，当前 {backoff(2)}"
assert backoff(5) == 30, f"attempt=5 应被 cap 截断为 30，当前 {backoff(5)}"
assert backoff(3, base=2) == 16, "base 参数应生效"
print("检查点通过")`,
        hint: '<code>return min(base * 2 ** attempt, cap)</code>。',
        solution: String.raw`def backoff(attempt, base=1, cap=30):
    return min(base * 2 ** attempt, cap)`
      }
    ]
  },

  {
    id: 'crawler7', num: '爬虫 07', title: '数据藏在接口里', type: 'read', minutes: 35,
    desc: '用开发者工具的「网络」面板找到数据接口，直接请求 JSON，顺着 next 取完分页数据。',
    intro: '很多「动态页面」的数据其实来自一个 JSON 接口。直接请求接口，比解析 HTML 稳定十倍。',
    sections: [
      {
        h: '怎么找到接口',
        p: [
          '打开开发者工具 → Network 面板 → 筛选 XHR/Fetch → 刷新页面 → 找返回内容里包含你要的数据的请求。',
          '看三样东西：请求 URL、查询参数、请求头（尤其是 Referer、Authorization、Cookie）。把这三样抄下来，用 requests 复现即可。',
        ],
        code: [{
          cap: '请求一个 JSON 接口（本地运行）', run: false,
          code: String.raw`import requests

url = "https://httpbin.org/json"
resp = requests.get(url, timeout=10)
print(resp.status_code)
data = resp.json()
print(data["slideshow"]["author"])
print(type(data["slideshow"]["slides"]), len(data["slideshow"]["slides"]))`,
          out: '200\nYours Truly\n<class \'list\'> 2'
        }],
        tip: '接口返回的字段结构会变。解析时用 <code>.get(键, 默认)</code>，并记录「结构变化的告警」，不要让整个流程崩掉。'
      },
      {
        h: '分页接口的两种形式',
        p: [
          '<strong>页码式</strong>：<code>?page=1&size=20</code>，返回里有 <code>total</code> 或 <code>has_more</code>。<strong>游标式</strong>：返回 <code>{"items": [...], "next": "abc123"}</code>，下次带着 next 请求。',
          '游标式的终止条件是 next 为 null 或空。这种设计在内容平台很常见，因为数据会实时变化，页码会错位。',
        ],
        code: [{
          cap: '顺着 next 取分页（本地运行）', run: false,
          code: String.raw`import requests, time

def fetch_all(base, max_pages=20):
    items = []
    cursor = None
    for _ in range(max_pages):
        params = {"cursor": cursor} if cursor else {}
        resp = requests.get(base, params=params, timeout=10)
        resp.raise_for_status()
        data = resp.json()
        items.extend(data.get("items", []))
        cursor = data.get("next")
        if not cursor:
            break
        time.sleep(1)
    return items`,
          out: ''
        }],
        warn: '不要假设接口永远不变、永远可用。加超时、加重试、加「结构变化就报警」，这三件事决定爬虫能不能长期跑。'
      }
    ],
    tasks: [
      {
        id: 'crawler7-t1', title: '从接口数据里取字段列表', mode: 'tests',
        prompt: '<p>给定接口返回的字典 <code>data</code>（含 <code>items</code> 列表，每项有 <code>id</code>、<code>name</code>、<code>price</code>）。</p><p>提取成列表 <code>rows</code>，每项 <code>{"id": int, "name": str, "price": float}</code>。缺失 price 时填 0.0。</p>',
        starter: 'data = {"items": [\n    {"id": "1", "name": "Python 入门", "price": "59.00"},\n    {"id": "2", "name": "爬虫实战"},\n]}\n\nrows = ?\nprint(rows)\n',
        tests: String.raw`assert rows == [{"id": 1, "name": "Python 入门", "price": 59.0}, {"id": 2, "name": "爬虫实战", "price": 0.0}], f"结果不对：{rows}"
print("检查点通过")`,
        hint: '循环 <code>data["items"]</code>，用 <code>int(item["id"])</code>、<code>float(item.get("price", 0))</code>。',
        solution: String.raw`data = {"items": [
    {"id": "1", "name": "Python 入门", "price": "59.00"},
    {"id": "2", "name": "爬虫实战"},
]}

rows = [
    {
        "id": int(it["id"]),
        "name": it["name"],
        "price": float(it.get("price", 0)),
    }
    for it in data["items"]
]
print(rows)`
      },
      {
        id: 'crawler7-t2', title: '模拟游标分页取完数据', mode: 'tests',
        prompt: '<p>写函数 <code>collect(pages)</code></p><p>：pages 是一个「模拟接口」的字典，键是 cursor（第一页用 <code>None</code>），值是 <code>{"items": [...], "next": ...}</code></p><p>。从 None 开始，顺着 next 收集所有 items，直到 next 为 None。</p>',
        starter: 'pages = {\n    None: {"items": [1, 2], "next": "a"},\n    "a": {"items": [3, 4], "next": "b"},\n    "b": {"items": [5], "next": None},\n}\n\ndef collect(pages):\n    pass\n\nprint(collect(pages))\n',
        tests: String.raw`assert collect(pages) == [1, 2, 3, 4, 5], f"结果不对：{collect(pages)}"
assert collect({None: {"items": [], "next": None}}) == [], "空数据应返回空列表"
print("检查点通过")`,
        hint: '用 while 循环，<code>cursor = None</code> 开始，每轮取 <code>pages[cursor]</code>，extend items，更新 cursor，为 None 时 break。',
        solution: String.raw`pages = {
    None: {"items": [1, 2], "next": "a"},
    "a": {"items": [3, 4], "next": "b"},
    "b": {"items": [5], "next": None},
}

def collect(pages):
    result = []
    cursor = None
    while True:
        page = pages.get(cursor)
        if page is None:
            break
        result.extend(page.get("items", []))
        cursor = page.get("next")
        if cursor is None:
            break
    return result`
      }
    ]
  },

  {
    id: 'crawler8', num: '爬虫 08', title: '存下来：csv、json 与 sqlite3', type: 'read', minutes: 40,
    desc: '把抓到的数据存成 csv、json，再存进 sqlite3 数据库，用 SQL 筛选和统计。',
    intro: '抓到的数据如果不落盘，关掉程序就没了。这一节解决「存哪、怎么存、以后怎么查」。',
    sections: [
      {
        h: '三种存储怎么选',
        p: [
          '<strong>csv</strong>：最通用，Excel 能打开，适合一次性交付和简单分析。<strong>json</strong>：保留嵌套结构（比如一本书多个标签），适合接口数据原样保存。',
          '<strong>sqlite3</strong>：单文件数据库，支持 SQL 查询、增量写入、去重，数据量大或需要反复查询时首选。',
        ],
        table: {
          head: ['格式', '优点', '缺点', '适用'],
          rows: [
            ['csv', '通用、轻、Excel 可直接开', '不支持嵌套、编码易出错', '最终交付、简单表格'],
            ['json', '保留结构、易读', '体积大、不好做统计', '接口原始数据、配置'],
            ['sqlite3', 'SQL 查询、可增量、有索引', '需要写建表和插入语句', '长期采集、需要反复查询'],
          ]
        },
        code: [{
          cap: '写 csv 与 json', run: true,
          code: String.raw`import csv, json

rows = [
    {"id": 1, "title": "Python 入门", "price": 59.0},
    {"id": 2, "title": "爬虫实战", "price": 45.0},
]

with open("books.csv", "w", encoding="utf-8-sig", newline="") as f:
    writer = csv.DictWriter(f, fieldnames=["id", "title", "price"])
    writer.writeheader()
    writer.writerows(rows)

with open("books.json", "w", encoding="utf-8") as f:
    json.dump(rows, f, ensure_ascii=False, indent=2)

print(open("books.json", encoding="utf-8").read()[:60])`,
          out: "[\n  {\n    \"id\": 1,\n    \"title\": \"Python 入门\",\n    \"price\": 59"
        }],
        tip: '要给别人用 Excel 打开时，写 csv 用 <code>encoding="utf-8-sig"</code>，能避免 Windows Excel 中文乱码。'
      },
      {
        h: 'sqlite3：用 SQL 管理抓取结果',
        p: [
          '<code>sqlite3.connect("data.db")</code> 打开（不存在会自动创建）。建表用 <code>CREATE TABLE IF NOT EXISTS</code>，写入用 <code>INSERT</code>，查询用 <code>SELECT</code>。',
          '用 <code>executemany</code> 批量插入比循环单条快得多；用参数化占位符 <code>?</code> 而不是字符串拼接（防注入、防引号问题）。',
        ],
        code: [{
          cap: '建表、写入、查询（Pyodide 没有 sqlite3，请在本地跑）', run: false,
          code: String.raw`import sqlite3

conn = sqlite3.connect("books.db")
cur = conn.cursor()
cur.execute("""
CREATE TABLE IF NOT EXISTS books (
    id INTEGER PRIMARY KEY,
    title TEXT NOT NULL,
    price REAL
)
""")

rows = [(1, "Python 入门", 59.0), (2, "爬虫实战", 45.0), (3, "数据分析", 69.0)]
cur.executemany("INSERT OR REPLACE INTO books VALUES (?, ?, ?)", rows)
conn.commit()

cur.execute("SELECT title, price FROM books WHERE price > ? ORDER BY price DESC", (50,))
for row in cur.execute("SELECT title, price FROM books ORDER BY price DESC"):
    print(row)

print(cur.execute("SELECT count(*), avg(price) FROM books").fetchone())
conn.close()`,
          out: "('数据分析', 69.0)\n('Python 入门', 59.0)\n('爬虫实战', 45.0)\n(3, 57.666666666666664)"
        }],
        warn: '写完一定要 <code>conn.commit()</code>，否则数据不会真正落盘。<code>with conn:</code> 也能自动提交/回滚事务。'
      }
    ],
    tasks: [
      {
        id: 'crawler8-t1', title: '把数据写成 csv', mode: 'tests',
        prompt: '<p>把 <code>rows</code></p><p>（两本书）写成 <code>out.csv</code>，表头为 <code>id,title,price</code>，编码 utf-8。</p><p>然后读回，把行数存到 <code>row_count</code>，把第一本书的价格存到 <code>first_price</code>（float）。</p>',
        starter: 'import csv\nrows = [{"id": 1, "title": "Python 入门", "price": 59.0},\n        {"id": 2, "title": "爬虫实战", "price": 45.0}]\n\n# 写 csv\n\n# 读回\nrow_count = ?\nfirst_price = ?\nprint(row_count, first_price)\n',
        tests: String.raw`assert row_count == 2, f"row_count 应为 2，当前是 {row_count}"
assert first_price == 59.0, f"first_price 应为 59.0，当前是 {first_price}"
print("检查点通过")`,
        hint: '<code>csv.DictWriter(f, fieldnames=["id","title","price"])</code>，读回用 <code>DictReader</code>，价格 <code>float(row["price"])</code>。',
        solution: String.raw`import csv
rows = [{"id": 1, "title": "Python 入门", "price": 59.0},
        {"id": 2, "title": "爬虫实战", "price": 45.0}]

with open("out.csv", "w", encoding="utf-8", newline="") as f:
    w = csv.DictWriter(f, fieldnames=["id", "title", "price"])
    w.writeheader()
    w.writerows(rows)

with open("out.csv", encoding="utf-8", newline="") as f:
    data = list(csv.DictReader(f))
row_count = len(data)
first_price = float(data[0]["price"])
print(row_count, first_price)`
      },
      {
        id: 'crawler8-t2', title: '写出三条 SQL', mode: 'tests',
        prompt: '<p>浏览器的 Pyodide 里没有 <code>sqlite3</code>，所以这一题练「把 SQL 写对」。表结构：<code>books(id INTEGER PRIMARY KEY, title TEXT, price REAL)</code>。</p><p>请写三条语句字符串（不用执行）：</p><ul><li><code>create_sql</code>：建 books 表；</li><li><code>insert_sql</code>：插入一行，值用 <code>?</code> 占位；</li><li><code>select_sql</code>：查询价格大于 50 的书名，按价格降序。</li></ul><p>判题会忽略大小写和多余空格。</p>',
        starter: 'create_sql = ?\ninsert_sql = ?\nselect_sql = ?\n\nprint(create_sql)\nprint(insert_sql)\nprint(select_sql)\n',
        tests: String.raw`def norm(s):
    return " ".join(str(s).lower().split())

c, i, q = norm(create_sql), norm(insert_sql), norm(select_sql)
assert c.startswith("create table") and "books" in c, f"create_sql 应为建 books 表的语句：{create_sql}"
assert "id" in c and "title" in c and "price" in c, "建表要包含 id/title/price 三列"
assert i.startswith("insert into books"), f"insert_sql 应以 insert into books 开头：{insert_sql}"
assert i.count("?") == 3, f"insert 应有 3 个占位符，当前 {i.count('?')} 个"
assert q.startswith("select") and "from books" in q, f"select_sql 应从 books 查：{select_sql}"
assert "price > 50" in q, f"条件应是 price > 50：{select_sql}"
assert "order by" in q and "desc" in q, "应按价格降序（order by ... desc）"
print("检查点通过")`,
        hint: '建表：<code>CREATE TABLE books (id INTEGER PRIMARY KEY, title TEXT, price REAL)</code>；插入：<code>INSERT INTO books VALUES (?, ?, ?)</code>；查询：<code>SELECT title FROM books WHERE price &gt; 50 ORDER BY price DESC</code>。',
        solution: String.raw`create_sql = "CREATE TABLE books (id INTEGER PRIMARY KEY, title TEXT, price REAL)"
insert_sql = "INSERT INTO books VALUES (?, ?, ?)"
select_sql = "SELECT title FROM books WHERE price > 50 ORDER BY price DESC"

print(create_sql)
print(insert_sql)
print(select_sql)`
      }
    ]
  },

  {
    id: 'crawler9', num: '爬虫 09', title: '登录态与 Cookie', type: 'read', minutes: 35,
    desc: '弄懂 Cookie，用 Session 保持登录，想清楚登录后能抓什么、不能抓什么。',
    intro: 'Cookie 是服务器发给你的一张「会员卡」，之后每次请求都带上它，服务器就知道你是谁。',
    sections: [
      {
        h: 'Cookie 与 Session 的关系',
        p: [
          '登录成功后，服务器在响应头里下发 <code>Set-Cookie</code>，浏览器保存它；之后请求会自动带上 <code>Cookie</code> 头。',
          '<code>requests.Session()</code> 会自动保存并复用 Cookie，所以「先登录，再请求」用 Session 就能保持登录态。',
        ],
        code: [{
          cap: 'Session 保持登录（本地运行）', run: false,
          code: String.raw`import requests
from bs4 import BeautifulSoup

session = requests.Session()
session.headers.update({"User-Agent": "MyCrawler/1.0"})

login_page = session.get("https://example.com/login", timeout=10)
token = BeautifulSoup(login_page.text, "html.parser").find("input", {"name": "csrf_token"})["value"]

resp = session.post(
    "https://example.com/login",
    data={"username": "demo", "password": "demo123", "csrf_token": token},
    timeout=10,
)
print(resp.status_code)

profile = session.get("https://example.com/me", timeout=10)
print("我的主页" in profile.text)`,
          out: '200\nTrue'
        }],
        tip: '很多站点登录需要 CSRF token：先从登录页的隐藏 input 里取出来，再和账号密码一起提交。'
      },
      {
        h: '边界：登录之后更要守规矩',
        p: [
          '用<strong>你自己</strong>的账号抓自己的数据，和不登录抓公开数据，性质完全不同。用别人账号、批量注册、绕过风控，都可能违法或违约。',
          '即使登录了，也要遵守：只抓自己有权看的内容、控制频率、不导出他人隐私、不绕过付费墙。',
        ],
        list: [
          '优先用官方「导出我的数据」功能，比自己抓更省事也更合规。',
          '不要把 Cookie / token 写进代码仓库，它们等价于密码。',
          '站点有「API 访问」说明时，优先按它的规则来。',
          '抓取行为要能随时停下，不要设计成「无法中断的批量任务」。',
        ]
      },
      {
        h: '请求头里该带什么',
        p: [
          '常见需要：<code>User-Agent</code>（身份）、<code>Referer</code>（从哪来）、<code>Cookie</code>（登录态）、<code>Accept</code>（要什么格式）。',
          '不要伪造一堆「看起来像浏览器」的头去骗反爬系统。带真实身份、控制频率，比伪装更可持续。',
        ]
      }
    ],
    tasks: [
      {
        id: 'crawler9-t1', title: '解析 Set-Cookie 头', mode: 'tests',
        prompt: '<p>给定响应头字符串 <code>header = "session_id=abc123; Path=/; HttpOnly"</code></p><p>，写函数 <code>cookie_value(header)</code></p><p>返回 cookie 的值 <code>"abc123"</code>（取第一个 <code>=</code> 与第一个 <code>;</code> 之间的内容）。</p>',
        starter: 'header = "session_id=abc123; Path=/; HttpOnly"\n\ndef cookie_value(header):\n    pass\n\nprint(cookie_value(header))\n',
        tests: String.raw`assert cookie_value("session_id=abc123; Path=/; HttpOnly") == "abc123", "解析结果不对"
assert cookie_value("token=xyz") == "xyz", "没有分号时也应正确"
assert cookie_value("empty=") == "", "空值应返回空字符串"
print("检查点通过")`,
        hint: '先 <code>header.split(";")[0]</code>，再 <code>split("=", 1)[1].strip()</code>。',
        solution: String.raw`def cookie_value(header):
    part = header.split(";")[0]
    return part.split("=", 1)[1].strip() if "=" in part else ""
`
      },
      {
        id: 'crawler9-t2', title: '用字典模拟 Cookie 会话', mode: 'tests',
        prompt: '<p>写类 <code>FakeSession</code></p><p>：<code>__init__</code> 初始化空字典 <code>cookies</code>；<code>set_cookie(k, v)</code> 写入；<code>header()</code> 返回形如 <code>"a=1; b=2"</code> 的字符串（按插入顺序）。</p>',
        starter: 'class FakeSession:\n    def __init__(self):\n        pass\n\n    def set_cookie(self, k, v):\n        pass\n\n    def header(self):\n        pass\n\ns = FakeSession()\ns.set_cookie("a", "1")\ns.set_cookie("b", "2")\nprint(s.header())\n',
        tests: String.raw`s = FakeSession()
s.set_cookie("a", "1")
s.set_cookie("b", "2")
assert s.cookies == {"a": "1", "b": "2"}, f"cookies 不对：{s.cookies}"
assert s.header() == "a=1; b=2", f"header 格式不对：{s.header()!r}"
s2 = FakeSession()
assert s2.header() == "", "空会话应返回空字符串"
print("检查点通过")`,
        hint: '<code>header</code> 里 <code>return "; ".join(f"{k}={v}" for k, v in self.cookies.items())</code>。',
        solution: String.raw`class FakeSession:
    def __init__(self):
        self.cookies = {}

    def set_cookie(self, k, v):
        self.cookies[k] = v

    def header(self):
        return "; ".join(f"{k}={v}" for k, v in self.cookies.items())`
      }
    ]
  },

  {
    id: 'crawler10', num: '爬虫 10', title: '动态页面与并发', type: 'read', minutes: 40,
    desc: '用 Playwright 打开靠 JavaScript 显示的页面，用 httpx + asyncio 做有节制的并发。',
    intro: '如果页面内容在 HTML 里根本看不到，说明它是 JS 渲染的。这时要么找接口，要么上浏览器自动化。',
    sections: [
      {
        h: '三种「动态」情况',
        p: [
          '<strong>情况一：数据来自接口</strong>。看 Network 面板找到 JSON，直接请求，最省资源（上一节已讲）。',
          '<strong>情况二：需要执行 JS 才能渲染</strong>。没有接口可用，或接口加密难破，就用 Playwright 启动真实浏览器，等页面渲染完再取 DOM。',
          '<strong>情况三：需要交互</strong>（点击、滚动、登录）。同样用 Playwright，但要控制频率，别自动化得太像机器人。',
        ],
        code: [{
          cap: 'Playwright 基本用法（本地运行）', run: false,
          code: String.raw`from playwright.sync_api import sync_playwright

with sync_playwright() as p:
    browser = p.chromium.launch(headless=True)
    page = browser.new_page()
    page.goto("https://example.com/books", timeout=30000)
    page.wait_for_selector(".book", timeout=10000)
    rows = page.eval_on_selector_all(
        ".book",
        "els => els.map(e => ({title: e.querySelector('.title').innerText, price: e.querySelector('.price').innerText}))"
    )
    print(rows)
    browser.close()`,
          out: '[{"title": "Python 入门", "price": "59.00"}]'
        }],
        warn: 'Playwright 很重（每次启动一个浏览器），速度比 requests 慢一个量级。能用接口就不要用浏览器。先找接口。'
      },
      {
        h: '异步并发：httpx + asyncio',
        p: [
          '<code>httpx.AsyncClient</code> 支持异步请求；配合 <code>asyncio.gather</code> 与 <code>Semaphore</code>，可以做到「有限并发」。',
          '并发不是越高越好：目标站点扛不住、你也容易被封。从 2~3 并发开始，观察成功率再调整。',
        ],
        code: [{
          cap: '有限并发抓取（本地运行）', run: false,
          code: String.raw`import asyncio, httpx

async def fetch(client, sem, url):
    async with sem:
        resp = await client.get(url, timeout=10)
        return url, resp.status_code, len(resp.text)

async def main(urls):
    sem = asyncio.Semaphore(3)
    async with httpx.AsyncClient(headers={"User-Agent": "MyCrawler/1.0"}) as client:
        results = await asyncio.gather(*(fetch(client, sem, u) for u in urls))
    return results

urls = [f"https://example.com/book/{i}" for i in range(1, 6)]
print(asyncio.run(main(urls)))`,
          out: "[('https://example.com/book/1', 200, 1234), ...]"
        }],
        tip: '并发爬虫的标配：信号量限流 + 超时 + 失败重试 + 进度日志。缺一个都会在长任务里出问题。'
      }
    ],
    tasks: [
      {
        id: 'crawler10-t1', title: '用异步并发模拟抓取', mode: 'tests',
        prompt: '<p>写协程 <code>fetch_one(i, delay)</code></p><p>：<code>await asyncio.sleep(delay)</code></p><p> 后返回 <code>f"page-{i}"</code>。</p><p>写协程 <code>fetch_all(n, delay=0.2)</code></p><p>：并发抓取 0~n-1，返回结果列表，并记录总耗时 <code>elapsed</code>。</p><p>验证 n=4 时结果正确，耗时小于 0.6 秒。</p>',
        starter: 'import asyncio, time\n\nasync def fetch_one(i, delay):\n    pass\n\nasync def fetch_all(n, delay=0.2):\n    pass\n\nresults, elapsed = await fetch_all(4)\nprint(results, elapsed)\n',
        tests: String.raw`import asyncio, time
results, elapsed = await fetch_all(4)
assert results == ["page-0", "page-1", "page-2", "page-3"], f"结果不对：{results}"
assert elapsed < 0.6, f"并发耗时应在 0.6 秒内，当前 {elapsed}"
print("检查点通过")`,
        hint: 'fetch_all 里 <code>t0 = time.perf_counter()</code>，<code>results = await asyncio.gather(*(fetch_one(i, delay) for i in range(n)))</code>。',
        solution: String.raw`import asyncio, time

async def fetch_one(i, delay):
    await asyncio.sleep(delay)
    return f"page-{i}"

async def fetch_all(n, delay=0.2):
    t0 = time.perf_counter()
    results = await asyncio.gather(*(fetch_one(i, delay) for i in range(n)))
    return list(results), round(time.perf_counter() - t0, 3)`
      },
      {
        id: 'crawler10-t2', title: '给并发加限流', mode: 'tests',
        prompt: '<p>写协程 <code>limited_fetch(urls, limit)</code></p><p>用 <code>Semaphore</code> 限制并发，记录观测到的最大并发数 <code>peak</code>，返回 <code>(结果列表, peak)</code>。每个任务 <code>await asyncio.sleep(0.05)</code>。</p><p>用 5 个 URL、limit=2 验证：结果顺序正确且 <code>peak &lt;= 2</code>。</p>',
        starter: 'import asyncio\n\ncurrent = 0\npeak = 0\n\nasync def limited_fetch(urls, limit):\n    pass\n\nresults, peak = await limited_fetch([f"u{i}" for i in range(5)], 2)\nprint(results, peak)\n',
        tests: String.raw`import asyncio
current = 0
peak = 0
results, peak = await limited_fetch([f"u{i}" for i in range(5)], 2)
assert results == ["u0", "u1", "u2", "u3", "u4"], f"结果不对：{results}"
assert peak <= 2, f"最大并发不能超过 2，当前 peak={peak}"
print("检查点通过")`,
        hint: '内部定义 <code>async def one(u)</code>，用 <code>async with sem:</code> 包住并统计 current/peak，最后 <code>asyncio.gather(*[one(u) ...])</code>。',
        solution: String.raw`import asyncio

current = 0
peak = 0

async def limited_fetch(urls, limit):
    global current, peak
    sem = asyncio.Semaphore(limit)

    async def one(u):
        global current, peak
        async with sem:
            current += 1
            peak = max(peak, current)
            await asyncio.sleep(0.05)
            current -= 1
            return u

    results = await asyncio.gather(*(one(u) for u in urls))
    return list(results), peak`
      }
    ]
  },

  {
    id: 'crawler11', num: '爬虫 11', title: '综合项目：爬完整个书店', type: 'practice', minutes: 55,
    desc: '拆需求、写函数、校验数据，抓下全部图书存成 books.csv，交给数据分析课。',
    intro: '把前面十节的能力串起来：列表页 → 详情字段 → 翻页 → 清洗 → 落盘 → 校验。这一节用「本地 HTML 样本」模拟全流程。',
    sections: [
      {
        h: '项目拆解',
        p: [
          '需求：抓取书店全部图书（书名、价格、评分、库存、链接），存成 csv，并输出「共多少本、平均价格、缺货几本」。',
          '拆成四步：<strong>解析一页</strong>（纯函数，输入 HTML 输出 rows）→ <strong>翻页</strong>（生成 URL 或顺着 next）→ <strong>存储</strong>（写 csv）→ <strong>校验</strong>（条数、字段缺失率、价格范围）。',
          '关键设计：解析函数必须<strong>纯</strong>（不依赖网络），这样才能用样本 HTML 写测试；网络请求单独放一层，方便换数据源。',
        ],
        code: [{
          cap: '解析函数（真实项目里就这样写）', run: true, packages: ['beautifulsoup4'],
          code: String.raw`from bs4 import BeautifulSoup
from urllib.parse import urljoin

def parse_page(html, base):
    soup = BeautifulSoup(html, "html.parser")
    rows = []
    for li in soup.select("li.book"):
        a = li.select_one("a.title")
        price_text = li.select_one(".price").get_text(strip=True)
        rows.append({
            "title": a.get_text(strip=True),
            "url": urljoin(base, a.get("href", "")),
            "price": float(price_text.replace("¥", "").replace(",", "")),
            "rating": float(li.select_one(".rating").text),
            "in_stock": li.select_one(".stock").text.strip() == "有货",
        })
    return rows

html = """
<li class="book"><a class="title" href="/b/1">Python 入门</a><span class="price">¥59.00</span><span class="rating">4.8</span><span class="stock">有货</span></li>
<li class="book"><a class="title" href="/b/2">爬虫实战</a><span class="price">¥45.00</span><span class="rating">4.6</span><span class="stock">缺货</span></li>
"""
print(parse_page(html, "https://shop.example.com/"))`,
          out: "[{'title': 'Python 入门', 'url': 'https://shop.example.com/b/1', 'price': 59.0, 'rating': 4.8, 'in_stock': True}, {'title': '爬虫实战', 'url': 'https://shop.example.com/b/2', 'price': 45.0, 'rating': 4.6, 'in_stock': False}]"
        }],
        tip: '先写解析函数并用样本测试，再去接真实网络。这样 90% 的 bug 在「不联网」的状态下就能发现。'
      },
      {
        h: '存储与校验',
        p: [
          '写 csv 时固定字段顺序；校验时至少检查：非空条数 > 0、关键字段缺失率、价格是否在合理区间、有无重复标题。',
          '真实项目里，校验失败要「告警而不是静默继续」，否则你会拿到一份看起来正常、其实全是空数据的 csv。',
        ],
        code: [{
          cap: '校验函数', run: true,
          code: String.raw`def validate(rows):
    problems = []
    if not rows:
        problems.append("没有抓到任何数据")
    for i, r in enumerate(rows):
        if not r.get("title"):
            problems.append(f"第 {i} 条缺 title")
        if r.get("price") is None or r["price"] <= 0:
            problems.append(f"第 {i} 条价格异常：{r.get('price')}")
    titles = [r["title"] for r in rows]
    if len(titles) != len(set(titles)):
        problems.append("存在重复书名")
    return problems

sample = [
    {"title": "A", "price": 59.0},
    {"title": "A", "price": 0},
]
print(validate(sample))`,
          out: "['第 1 条价格异常：0', '存在重复书名']"
        }]
      }
    ],
    tasks: [
      {
        id: 'crawler11-t1', title: '写完整的解析函数', mode: 'tests', packages: ['beautifulsoup4'],
        prompt: '<p>实现 <code>parse_page(html, base)</code></p><p>：解析所有 <code>li.book</code></p><p>，返回列表，每项含 <code>title</code>、<code>url</code>（urljoin 补全）、<code>price</code>（float，去掉 ¥ 与逗号）、<code>in_stock</code>（bool）。</p><p>样本有两条，第二条缺货。</p>',
        starter: 'from bs4 import BeautifulSoup\nfrom urllib.parse import urljoin\n\nhtml = """\n<li class="book"><a class="title" href="/b/1">Python 入门</a><span class="price">¥1,299.00</span><span class="stock">有货</span></li>\n<li class="book"><a class="title" href="detail/2">爬虫实战</a><span class="price">¥45.00</span><span class="stock">缺货</span></li>\n"""\nbase = "https://shop.example.com/books/"\n\ndef parse_page(html, base):\n    pass\n\nrows = parse_page(html, base)\nprint(rows)\n',
        tests: String.raw`rows = parse_page(html, base)
assert len(rows) == 2, f"应有 2 条，当前 {len(rows)}"
assert rows[0]["title"] == "Python 入门" and rows[0]["price"] == 1299.0, f"第一条不对：{rows[0]}"
assert rows[0]["url"] == "https://shop.example.com/b/1", f"urljoin 结果不对：{rows[0]['url']}"
assert rows[1]["url"] == "https://shop.example.com/books/detail/2", f"相对链接补全不对：{rows[1]['url']}"
assert rows[0]["in_stock"] is True and rows[1]["in_stock"] is False, "库存判断不对"
print("检查点通过")`,
        hint: '价格先 <code>text.replace("¥", "").replace(",", "")</code> 再 float；url 用 <code>urljoin(base, a.get("href", ""))</code>。',
        solution: String.raw`from bs4 import BeautifulSoup
from urllib.parse import urljoin

html = """
<li class="book"><a class="title" href="/b/1">Python 入门</a><span class="price">¥1,299.00</span><span class="stock">有货</span></li>
<li class="book"><a class="title" href="detail/2">爬虫实战</a><span class="price">¥45.00</span><span class="stock">缺货</span></li>
"""
base = "https://shop.example.com/books/"

def parse_page(html, base):
    soup = BeautifulSoup(html, "html.parser")
    rows = []
    for li in soup.select("li.book"):
        a = li.select_one("a.title")
        price_text = li.select_one(".price").get_text(strip=True)
        rows.append({
            "title": a.get_text(strip=True),
            "url": urljoin(base, a.get("href", "")),
            "price": float(price_text.replace("¥", "").replace(",", "")),
            "in_stock": li.select_one(".stock").get_text(strip=True) == "有货",
        })
    return rows

rows = parse_page(html, base)
print(rows)`
      },
      {
        id: 'crawler11-t2', title: '写数据校验函数', mode: 'tests',
        prompt: '<p>实现 <code>validate(rows)</code></p><p>，返回问题列表（字符串）：</p><ul><li>空数据 → <code>"没有抓到任何数据"</code></li><li>某条缺 title → <code>"第 i 条缺 title"</code></li><li>价格 ≤ 0 → <code>"第 i 条价格异常"</code></li><li>书名重复 → <code>"存在重复书名"</code></li></ul>',
        starter: 'def validate(rows):\n    pass\n\nprint(validate([{"title": "A", "price": 59.0}, {"title": "A", "price": 0}]))\n',
        tests: String.raw`assert validate([]) == ["没有抓到任何数据"], f"空数据返回不对：{validate([])}"
bad = [{"title": "A", "price": 59.0}, {"title": "A", "price": 0}]
problems = validate(bad)
assert len(problems) == 2, f"应报两个问题，当前：{problems}"
assert any("价格异常" in p for p in problems), f"缺少价格异常：{problems}"
assert any("重复书名" in p for p in problems), f"缺少重复书名：{problems}"
good = [{"title": "A", "price": 10}, {"title": "B", "price": 20}]
assert validate(good) == [], f"正常数据不应报问题：{validate(good)}"
print("检查点通过")`,
        hint: '依次检查：空 → 逐条 title/price → 用 set 判断重复。注意「第 i 条」用 0 开始的下标。',
        solution: String.raw`def validate(rows):
    problems = []
    if not rows:
        return ["没有抓到任何数据"]
    for i, r in enumerate(rows):
        if not r.get("title"):
            problems.append(f"第 {i} 条缺 title")
        if r.get("price") is None or r["price"] <= 0:
            problems.append(f"第 {i} 条价格异常")
    titles = [r["title"] for r in rows]
    if len(titles) != len(set(titles)):
        problems.append("存在重复书名")
    return problems`
      },
      {
        id: 'crawler11-t3', title: '生成项目报告', mode: 'tests',
        prompt: '<p>给定 <code>rows</code></p><p>（四条记录，含 title、price、in_stock），生成报告字典 <code>report</code></p><p>：<code>{"count": 总条数, "avg_price": 平均价（两位小数）, "out_of_stock": 缺货数}</code>。</p>',
        starter: 'rows = [\n    {"title": "A", "price": 59.0, "in_stock": True},\n    {"title": "B", "price": 45.0, "in_stock": False},\n    {"title": "C", "price": 69.0, "in_stock": True},\n    {"title": "D", "price": 30.0, "in_stock": False},\n]\n\nreport = ?\nprint(report)\n',
        tests: String.raw`assert report == {"count": 4, "avg_price": 50.75, "out_of_stock": 2}, f"报告不对：{report}"
print("检查点通过")`,
        hint: '<code>round(sum(r["price"] ...) / len(rows), 2)</code>；缺货数用 <code>sum(1 for r in rows if not r["in_stock"])</code>。',
        solution: String.raw`report = {
    "count": len(rows),
    "avg_price": round(sum(r["price"] for r in rows) / len(rows), 2),
    "out_of_stock": sum(1 for r in rows if not r["in_stock"]),
}
print(report)`
      }
    ]
  }
];
