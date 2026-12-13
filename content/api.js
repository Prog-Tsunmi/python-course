// API 接入板块（12 节）
// 浏览器端没有任意出网能力：真实 HTTP 请求受同源策略与 CORS 限制。
// 因此课程用「注入式传输层」教学——把网络调用抽成一个可替换的函数，
// 判题时注入本地假响应，学到的解析、重试、分页、鉴权、缓存逻辑与真实项目完全一致。
// 真正需要访问公网的示例会标注「需本地运行」。
export default [
  {
    id: 'api01', num: 'API 01', title: 'HTTP 与 REST：先看懂一次请求', type: 'read', minutes: 35,
    desc: '拆开一个 URL、一个方法、一个状态码，弄明白「调用接口」到底发生了什么。',
    intro: '接 API 不是背语法，而是理解一次对话：你发一个请求（方法 + 地址 + 头 + 体），对方回一个响应（状态码 + 头 + 体）。把这条链路的每一段看清楚，后面所有的封装、重试、缓存才有落脚点。',
    sections: [
      {
        h: '一个 URL 里到底有什么',
        p: [
          'URL 由协议、主机、路径、查询参数四部分组成。<code>https://api.example.com/v1/users?page=2</code> 里，<code>https</code> 是协议，<code>api.example.com</code> 是主机，<code>/v1/users</code> 是资源路径，<code>page=2</code> 是查询参数。',
          'REST 的核心约定是「路径指向资源，方法表示动作」：<code>GET /users</code> 读列表，<code>POST /users</code> 新建，<code>PATCH /users/42</code> 局部修改，<code>DELETE /users/42</code> 删除。',
        ],
        code: [{
          cap: '用标准库拆解 URL', run: true,
          code: String.raw`from urllib.parse import urlparse, parse_qs, urlencode

url = "https://api.example.com/v1/users?page=2&limit=10&sort=-created"
p = urlparse(url)
print(p.scheme, p.netloc, p.path)
print(parse_qs(p.query))
print(urlencode({"page": 3, "limit": 10}, doseq=True))`,
          out: "https api.example.com /v1/users\n{'page': ['2'], 'limit': ['10'], 'sort': ['-created']}\npage=3&limit=10"
        }],
        tip: '<code>parse_qs</code> 返回的值永远是列表，因为同一个参数可以出现多次（<code>tag=a&tag=b</code>）。取值时别忘记取第一个。'
      },
      {
        h: '状态码是给对方看的结论',
        p: [
          '2xx 表示成功，3xx 表示要跳转或取缓存，4xx 表示你的请求有问题（参数错、没权限、资源不存在），5xx 表示对方服务器出错。',
          '区分 4xx 与 5xx 决定了重试策略：参数写错重试一百次也没用；对方 503 抖一下，退避后重试往往就好了。',
        ],
        code: [{
          cap: '状态码分类与幂等性', run: true,
          code: String.raw`def category(code):
    if 200 <= code < 300: return "success"
    if 300 <= code < 400: return "redirect"
    if 400 <= code < 500: return "client"
    if 500 <= code < 600: return "server"
    return "invalid"

for code in (200, 204, 301, 404, 429, 503):
    print(code, category(code))

IDEMPOTENT = {"GET", "HEAD", "PUT", "DELETE", "OPTIONS"}
print([m for m in ("GET", "POST", "PUT") if m in IDEMPOTENT])`,
          out: "200 success\n204 success\n301 redirect\n404 client\n429 client\n503 server\n['GET', 'PUT']"
        }],
        warn: '<code>429 Too Many Requests</code> 属于 4xx，但它应该重试——因为它说的不是「你写错了」，而是「慢一点」。分类只是起点，策略要单独判断。'
      }
    ],
    tasks: [
      {
        id: 'api01-t1', title: '拆解 URL', mode: 'tests',
        prompt: '<p>实现 <code>parse_url(url)</code>，返回字典：<code>scheme</code>、<code>host</code>、<code>path</code>，以及把查询参数整理成普通字典的 <code>query</code>（同名参数取第一个值，没有参数时为空字典）。</p>',
        starter: 'from urllib.parse import urlparse, parse_qs\n\ndef parse_url(url):\n    pass\n',
        tests: String.raw`r = parse_url("https://api.example.com/v1/users?page=2&limit=10")
assert r["scheme"] == "https", r
assert r["host"] == "api.example.com", r
assert r["path"] == "/v1/users", r
assert r["query"] == {"page": "2", "limit": "10"}, f"查询参数不对：{r['query']}"
r2 = parse_url("http://localhost:8000/health")
assert r2["query"] == {}, f"没有参数时应为空字典：{r2['query']}"
assert r2["host"] == "localhost:8000", "端口属于 host 的一部分"
print("检查点通过")`,
        hint: '用 <code>urlparse</code> 拆，再用 <code>parse_qs</code> 解析查询串，最后把「列表值」压成单值。',
        solution: String.raw`from urllib.parse import urlparse, parse_qs

def parse_url(url):
    p = urlparse(url)
    query = {k: v[0] for k, v in parse_qs(p.query).items()}
    return {"scheme": p.scheme, "host": p.netloc, "path": p.path, "query": query}`
      },
      {
        id: 'api01-t2', title: '状态码分类', mode: 'tests',
        prompt: '<p>实现两个函数：</p><ul><li><code>status_category(code)</code>：200–299 返回 <code>"success"</code>，300–399 <code>"redirect"</code>，400–499 <code>"client"</code>，500–599 <code>"server"</code>，其余 <code>"invalid"</code>；</li><li><code>is_idempotent(method)</code>：<code>GET/HEAD/PUT/DELETE/OPTIONS</code> 返回 <code>True</code>，大小写不敏感。</li></ul>',
        starter: 'def status_category(code):\n    pass\n\ndef is_idempotent(method):\n    pass\n',
        tests: String.raw`assert status_category(200) == "success"
assert status_category(299) == "success"
assert status_category(301) == "redirect"
assert status_category(404) == "client"
assert status_category(503) == "server"
assert status_category(99) == "invalid"
assert status_category(600) == "invalid"
assert is_idempotent("get") is True
assert is_idempotent("POST") is False
assert is_idempotent("Delete") is True
assert is_idempotent("PATCH") is False
print("检查点通过")`,
        hint: '用闭区间链判断，注意 299/300、399/400、499/500 这几处边界；方法先 <code>.upper()</code> 再查集合。',
        solution: String.raw`IDEMPOTENT = {"GET", "HEAD", "PUT", "DELETE", "OPTIONS"}

def status_category(code):
    if 200 <= code <= 299:
        return "success"
    if 300 <= code <= 399:
        return "redirect"
    if 400 <= code <= 499:
        return "client"
    if 500 <= code <= 599:
        return "server"
    return "invalid"

def is_idempotent(method):
    return method.upper() in IDEMPOTENT`
      }
    ]
  },

  {
    id: 'api02', num: 'API 02', title: 'JSON：接口之间说的普通话', type: 'read', minutes: 35,
    desc: '把嵌套的响应体安全地取出来，再把 Python 数据变回 JSON 发出去。',
    intro: '几乎所有现代接口都用 JSON 交换数据。JSON 只有对象、数组、字符串、数字、布尔和 null 六种类型，正好对应 Python 的 dict、list、str、int/float、bool、None。',
    sections: [
      {
        h: '序列化与反序列化',
        p: [
          '<code>json.loads</code> 把字符串变成 Python 对象，<code>json.dumps</code> 反过来。发请求时通常要 <code>json.dumps</code> 并加上 <code>Content-Type: application/json</code>。',
          '<code>ensure_ascii=False</code> 让中文保持原样；<code>sort_keys=True</code> 让输出稳定，方便做签名和比对。',
        ],
        code: [{
          cap: '两种方向的转换', run: true,
          code: String.raw`import json

raw = '{"id": 7, "name": "小明", "tags": ["vip", "new"], "active": true}'
data = json.loads(raw)
print(data["name"], data["tags"][0], data["active"])

out = json.dumps({"名字": "小明", "分数": 92}, ensure_ascii=False, sort_keys=True)
print(out)
print(json.dumps({"b": 1, "a": 2}, sort_keys=True))`,
          out: "小明 vip True\n{\"分数\": 92, \"名字\": \"小明\"}\n{\"a\": 2, \"b\": 1}"
        }],
        tip: 'JSON 的布尔是小写 <code>true/false</code>，空值是 <code>null</code>，跟 Python 的 <code>True/False/None</code> 不同——手写请求体时最容易在这里出错。'
      },
      {
        h: '嵌套取值要防「中间断了」',
        p: [
          '真实响应经常缺字段：列表为空、用户没填头像、下游服务少返一层。直接 <code>data["user"]["profile"]["city"]</code> 一遇到 None 就崩。',
          '稳妥写法是按层取，每层都判断类型；或者写一个按路径取值的工具函数，缺了就返回默认值。',
        ],
        code: [{
          cap: '按路径安全取值', run: true,
          code: String.raw`data = {"user": {"profile": {"city": "东莞"}}, "items": [{"id": 1}]}

def dig(obj, path, default=None):
    cur = obj
    for key in path.split("."):
        if isinstance(cur, dict) and key in cur:
            cur = cur[key]
        elif isinstance(cur, list) and key.isdigit() and int(key) < len(cur):
            cur = cur[int(key)]
        else:
            return default
    return cur

print(dig(data, "user.profile.city"))
print(dig(data, "items.0.id"))
print(dig(data, "user.profile.avatar", "无"))`,
          out: "东莞\n1\n无"
        }],
        warn: '不要用 <code>eval</code> 解析响应体。<code>json.loads</code> 只认 JSON 语法，而 <code>eval</code> 会执行任意代码——接口是外部输入，等同于不可信代码。'
      }
    ],
    tasks: [
      {
        id: 'api02-t1', title: '按路径取值', mode: 'tests',
        prompt: '<p>实现 <code>dig(obj, path, default=None)</code>：<code>path</code> 用点号分隔，字典按键取，列表用数字下标取。任何一层缺失、类型不符或下标越界，都返回 <code>default</code>。</p><p>例如 <code>dig({"a": {"b": [10, 20]}}, "a.b.1")</code> 返回 <code>20</code>。</p>',
        starter: 'def dig(obj, path, default=None):\n    pass\n',
        tests: String.raw`data = {"user": {"profile": {"city": "东莞"}, "tags": ["vip", "new"]}, "items": [{"id": 1}, {"id": 2}]}
assert dig(data, "user.profile.city") == "东莞"
assert dig(data, "user.tags.1") == "new"
assert dig(data, "items.1.id") == 2
assert dig(data, "user.profile.avatar", "无") == "无", "缺失字段应返回默认值"
assert dig(data, "items.5.id", -1) == -1, "下标越界应返回默认值"
assert dig(data, "user.profile.city.deeper", "x") == "x", "对字符串继续取键应返回默认值"
assert dig({"a": None}, "a.b", 0) == 0, "None 上取键应返回默认值"
print("检查点通过")`,
        hint: '循环处理路径的每一段：先判断当前是 dict 还是 list，再决定使用 <code>in</code> 还是下标，其余情况直接返回 <code>default</code>。',
        solution: String.raw`def dig(obj, path, default=None):
    cur = obj
    for key in path.split("."):
        if isinstance(cur, dict) and key in cur:
            cur = cur[key]
        elif isinstance(cur, list) and key.isdigit() and int(key) < len(cur):
            cur = cur[int(key)]
        else:
            return default
    return cur`
      },
      {
        id: 'api02-t2', title: '把嵌套响应压成表格', mode: 'tests',
        prompt: '<p>接口返回的用户列表形如 <code>{"data": [{"id": 1, "name": "小明", "profile": {"city": "东莞"}}, ...]}</code>。</p><p>实现 <code>flatten_users(payload)</code>，返回列表，每项是 <code>{"id":..., "name":..., "city":...}</code>；缺失 <code>city</code> 时填 <code>"未知"</code>；<code>payload</code> 里没有 <code>data</code> 时返回空列表。</p>',
        starter: 'def flatten_users(payload):\n    pass\n',
        tests: String.raw`p = {"data": [
    {"id": 1, "name": "小明", "profile": {"city": "东莞"}},
    {"id": 2, "name": "小红"},
    {"id": 3, "name": "小刚", "profile": {}},
]}
rows = flatten_users(p)
assert len(rows) == 3, rows
assert rows[0] == {"id": 1, "name": "小明", "city": "东莞"}, rows[0]
assert rows[1] == {"id": 2, "name": "小红", "city": "未知"}, rows[1]
assert rows[2]["city"] == "未知", rows[2]
assert flatten_users({}) == [], "没有 data 时应返回空列表"
assert flatten_users({"data": []}) == []
print("检查点通过")`,
        hint: '先 <code>payload.get("data") or []</code>，再遍历；<code>city</code> 用 <code>(u.get("profile") or {}).get("city") or "未知"</code>。',
        solution: String.raw`def flatten_users(payload):
    rows = []
    for user in payload.get("data") or []:
        profile = user.get("profile") or {}
        rows.append({
            "id": user.get("id"),
            "name": user.get("name"),
            "city": profile.get("city") or "未知",
        })
    return rows`
      }
    ]
  },

  {
    id: 'api03', num: 'API 03', title: '发请求：把网络调用抽成一个函数', type: 'read', minutes: 40,
    desc: '学会组织请求参数与请求头，并利用「注入传输层」让网络代码可测。',
    intro: '真实项目里，直接写死的网络调用最难测：它慢、会失败、结果不可控。把这层抽成「传入一个函数」，测试时传假实现，生产时传真实现，这就是依赖注入最实用的形态。',
    sections: [
      {
        h: '拼一个能直接发出去的请求',
        p: [
          '一个请求要确定的只有四件事：方法、URL（含查询参数）、请求头、请求体。查询参数要做 URL 编码，否则空格、中文、<code>&amp;</code> 会把地址拆坏。',
          '<code>urlencode</code> 会自动编码；参数顺序固定后请求才可复现，调试和做签名都依赖这一点。',
        ],
        code: [{
          cap: '构造请求描述', run: true,
          code: String.raw`from urllib.parse import urlencode

def build_url(base, params):
    clean = {k: v for k, v in sorted(params.items()) if v is not None}
    return base + "?" + urlencode(clean) if clean else base

print(build_url("https://api.example.com/v1/search", {"q": "Python 入门", "page": 1}))
print(build_url("https://api.example.com/v1/users", {"page": None}))`,
          out: "https://api.example.com/v1/search?page=1&q=Python+%E5%85%A5%E9%97%A8\nhttps://api.example.com/v1/users"
        }],
        tip: '<code>None</code> 参数通常表示「不传」，直接过滤掉比传空字符串更安全——很多接口不接受空值。'
      },
      {
        h: '真实发请求长什么样',
        p: [
          '标准库用 <code>urllib.request</code>，第三方用 <code>requests</code>。两者都要判状态码、读 Content-Type、再解析响应体。',
          '本站运行在浏览器里，出于同源策略的限制，跨域请求需要对方服务器允许 CORS，所以下面的示例只能在你本机运行。但判题与课程练习都基于同一套抽象：<code>http_get(url)</code> 返回 <code>(status, headers, body)</code>。',
        ],
        code: [{
          cap: '标准库 GET（需本地运行）', run: false,
          code: String.raw`import json
from urllib.request import urlopen, Request
from urllib.error import HTTPError

req = Request("https://api.github.com/repos/python/cpython",
              headers={"Accept": "application/vnd.github+json",
                       "User-Agent": "python-course"})
try:
    with urlopen(req, timeout=10) as resp:
        payload = json.loads(resp.read().decode("utf-8"))
        print(resp.status, payload["stargazers_count"])
except HTTPError as e:
    print("请求失败", e.code, e.read()[:200])`
        }],
        warn: '一定要设超时。没有超时的网络调用在对方卡住时会把你的程序一起挂死，这类故障在线上最难排查。'
      },
      {
        h: '注入传输层：同一份代码，测试和线上都能跑',
        p: [
          '把「怎么发」交给参数 <code>http_get</code>，函数只负责「怎么用」。测试时传一个立刻返回固定响应的假函数，生产时传真正的网络实现。',
          '这样解析逻辑可以被几十个用例覆盖，而不用真的联网——本课程全部判题都基于这个模式。',
        ],
        code: [{
          cap: '可替换的传输层', run: true,
          code: String.raw`import json

def fake_get(url):
    body = json.dumps({"url": url, "ok": True})
    return 200, {"content-type": "application/json"}, body

def fetch_json(url, http_get):
    status, headers, body = http_get(url)
    if status >= 400:
        raise RuntimeError(f"HTTP {status}")
    if "json" not in headers.get("content-type", ""):
        raise ValueError("响应不是 JSON")
    return json.loads(body)

print(fetch_json("https://api.example.com/ping", fake_get))`,
          out: "{'url': 'https://api.example.com/ping', 'ok': True}"
        }],
        tip: '判断 Content-Type 要看前缀而不是全等：真实响应常带 <code>; charset=utf-8</code>。'
      }
    ],
    tasks: [
      {
        id: 'api03-t1', title: '构造请求', mode: 'tests',
        prompt: '<p>实现 <code>build_request(method, url, params=None, headers=None)</code>，返回字典：</p><ul><li><code>method</code>：大写；</li><li><code>url</code>：把 <code>params</code> 里值不为 <code>None</code> 的项按 key 排序后编码拼到地址后；没有参数就原样返回；</li><li><code>headers</code>：键统一转小写，值保持原样。</li></ul>',
        starter: 'from urllib.parse import urlencode\n\ndef build_request(method, url, params=None, headers=None):\n    pass\n',
        tests: String.raw`r = build_request("get", "https://api.example.com/v1/users", {"page": 2, "limit": 10})
assert r["method"] == "GET", r
assert r["url"] == "https://api.example.com/v1/users?limit=10&page=2", r["url"]
assert r["headers"] == {}, r["headers"]
r2 = build_request("POST", "https://api.example.com/v1/users",
                   {"q": None, "tag": "a b"}, {"Content-Type": "application/json"})
assert "?" in r2["url"] and "tag=a+b" in r2["url"], r2["url"]
assert "q=" not in r2["url"], "值为 None 的参数不应出现"
assert r2["headers"] == {"content-type": "application/json"}, r2["headers"]
r3 = build_request("delete", "https://api.example.com/v1/users/1")
assert r3["url"] == "https://api.example.com/v1/users/1", r3["url"]
print("检查点通过")`,
        hint: '参数先过滤 None，再 <code>sorted(params.items())</code>，然后 <code>urlencode</code>；请求头用字典推导 <code>{k.lower(): v ...}</code>。',
        solution: String.raw`from urllib.parse import urlencode

def build_request(method, url, params=None, headers=None):
    clean = {k: v for k, v in sorted((params or {}).items()) if v is not None}
    if clean:
        url = url + "?" + urlencode(clean)
    return {
        "method": method.upper(),
        "url": url,
        "headers": {k.lower(): v for k, v in (headers or {}).items()},
    }`
      },
      {
        id: 'api03-t2', title: '安全地解析响应', mode: 'tests',
        prompt: '<p>实现 <code>fetch_json(url, http_get)</code>：调用 <code>http_get(url)</code> 得到 <code>(status, headers, body)</code>，然后</p><ul><li>状态码 ≥ 400 时抛出 <code>RuntimeError</code>，消息里要有状态码；</li><li><code>content-type</code> 不含 <code>json</code> 时抛出 <code>ValueError</code>；</li><li>否则把 body 解析成 Python 对象返回。</li></ul><p>请求头字典的键可能是任意大小写，请按小写比较。</p>',
        starter: 'import json\n\ndef fetch_json(url, http_get):\n    pass\n',
        tests: String.raw`def ok(url):
    return 200, {"Content-Type": "application/json; charset=utf-8"}, '{"a": 1, "b": [2, 3]}'

assert fetch_json("u", ok) == {"a": 1, "b": [2, 3]}

def not_json(url):
    return 200, {"Content-Type": "text/html"}, "<html></html>"

try:
    fetch_json("u", not_json)
    assert False, "非 JSON 响应应抛出 ValueError"
except ValueError:
    pass

def boom(url):
    return 503, {"Content-Type": "application/json"}, '{"error": "busy"}'

try:
    fetch_json("u", boom)
    assert False, "4xx/5xx 应抛出 RuntimeError"
except RuntimeError as e:
    assert "503" in str(e), f"错误消息里应包含状态码：{e}"
print("检查点通过")`,
        hint: '先把 headers 的键统一成小写再取 <code>content-type</code>，判断用 <code>"json" in ...</code>。',
        solution: String.raw`import json

def fetch_json(url, http_get):
    status, headers, body = http_get(url)
    if status >= 400:
        raise RuntimeError(f"HTTP {status}")
    lowered = {str(k).lower(): v for k, v in (headers or {}).items()}
    if "json" not in str(lowered.get("content-type", "")).lower():
        raise ValueError("响应不是 JSON")
    return json.loads(body)`
      }
    ]
  },

  {
    id: 'api04', num: 'API 04', title: '鉴权：把钥匙放在正确的位置', type: 'read', minutes: 35,
    desc: 'Basic、Bearer、API Key 三种常见鉴权方式，以及为什么密钥不能进日志。',
    intro: '接口要确认「你是谁」，方式通常是请求头里的一个凭证。凭证一旦泄露等同于密码泄露，所以既要会拼，也要会遮。',
    sections: [
      {
        h: '三种最常见的凭证',
        p: [
          '<strong>Basic</strong> 把 <code>用户名:密码</code> 做 Base64，放在 <code>Authorization: Basic xxx</code>。Base64 只是编码不是加密，必须配合 HTTPS。',
          '<strong>Bearer</strong> 用 <code>Authorization: Bearer &lt;token&gt;</code>，token 通常由登录接口签发，带过期时间。',
          '<strong>API Key</strong> 常放在自定义头，如 <code>X-API-Key</code>，也有服务要求放在查询参数里——后者更容易被日志和浏览器历史记录泄露。',
        ],
        code: [{
          cap: '生成鉴权头', run: true,
          code: String.raw`import base64

def basic_auth(user, password):
    raw = f"{user}:{password}".encode("utf-8")
    return "Basic " + base64.b64encode(raw).decode("ascii")

print(basic_auth("demo", "123456"))
print("Bearer " + "abc.def.ghi")`,
          out: "Basic ZGVtbzoxMjM0NTY=\nBearer abc.def.ghi"
        }],
        warn: '不要把 token 写进代码仓库。用环境变量或本地配置文件，并把配置加入 <code>.gitignore</code>。'
      },
      {
        h: '日志里必须遮掉凭证',
        p: [
          '调试时打印请求头最方便，也最危险：一行日志就可能把 token 写进服务器磁盘、日志平台和错误上报。',
          '正确做法是打印前统一做一次脱敏：敏感头的值只保留类型前缀，其余替换成固定掩码。',
        ],
        code: [{
          cap: '请求头脱敏', run: true,
          code: String.raw`SECRET_KEYS = {"authorization", "x-api-key", "cookie"}

def redact(headers):
    out = {}
    for k, v in headers.items():
        if k.lower() in SECRET_KEYS:
            kind = v.split(" ")[0] if " " in v else "***"
            out[k] = kind + " ***"
        else:
            out[k] = v
    return out

print(redact({"Authorization": "Bearer sk-live-9f2", "Accept": "application/json"}))
print(redact({"X-API-Key": "k-123", "Accept": "*/*"}))`,
          out: "{'Authorization': 'Bearer ***', 'Accept': 'application/json'}\n{'X-API-Key': '*** ***', 'Accept': '*/*'}"
        }],
        tip: '脱敏要「白名单思维」：只打你知道安全的字段，比列黑名单可靠。'
      }
    ],
    tasks: [
      {
        id: 'api04-t1', title: '拼鉴权头', mode: 'tests',
        prompt: '<p>实现两个函数：</p><ul><li><code>basic_auth(user, password)</code> 返回 <code>"Basic " + Base64(用户名:密码)</code>（UTF-8 编码）；</li><li><code>bearer(token)</code> 返回 <code>"Bearer " + token</code>，若 token 为空字符串则抛出 <code>ValueError</code>。</li></ul>',
        starter: 'import base64\n\ndef basic_auth(user, password):\n    pass\n\ndef bearer(token):\n    pass\n',
        tests: String.raw`assert basic_auth("demo", "123456") == "Basic ZGVtbzoxMjM0NTY=", basic_auth("demo", "123456")
assert basic_auth("a", "b") == "Basic YTpi"
assert bearer("abc") == "Bearer abc"
try:
    bearer("")
    assert False, "空 token 应抛出 ValueError"
except ValueError:
    pass
print("检查点通过")`,
        hint: 'Base64 要按字节处理：先 <code>.encode("utf-8")</code>，编码后再 <code>.decode("ascii")</code>。',
        solution: String.raw`import base64

def basic_auth(user, password):
    raw = f"{user}:{password}".encode("utf-8")
    return "Basic " + base64.b64encode(raw).decode("ascii")

def bearer(token):
    if not token:
        raise ValueError("token 不能为空")
    return "Bearer " + token`
      },
      {
        id: 'api04-t2', title: '请求头脱敏', mode: 'tests',
        prompt: '<p>实现 <code>redact(headers)</code>：返回新字典，键保持原样；敏感头（<code>authorization</code>、<code>x-api-key</code>、<code>cookie</code>，大小写不敏感）的值改为「凭证类型 + 空格 + <code>***</code>」，没有类型前缀时只返回 <code>"***"</code>；其他头原样保留。不能修改传入的字典。</p>',
        starter: 'SECRET_KEYS = {"authorization", "x-api-key", "cookie"}\n\ndef redact(headers):\n    pass\n',
        tests: String.raw`src = {"Authorization": "Bearer sk-live-9f2", "Accept": "application/json"}
out = redact(src)
assert out["Authorization"] == "Bearer ***", out
assert out["Accept"] == "application/json"
assert src["Authorization"] == "Bearer sk-live-9f2", "不能修改原字典"
assert redact({"x-api-key": "k-123"})["x-api-key"] == "***", "没有类型前缀时只返回掩码"
assert redact({"Cookie": "sid=1"})["Cookie"] == "***"
assert redact({"X-Trace-Id": "abc"})["X-Trace-Id"] == "abc"
print("检查点通过")`,
        hint: '遍历 <code>headers.items()</code>，判断 <code>k.lower() in SECRET_KEYS</code>；有空格才取第一段作为类型。',
        solution: String.raw`SECRET_KEYS = {"authorization", "x-api-key", "cookie"}

def redact(headers):
    out = {}
    for k, v in headers.items():
        if k.lower() in SECRET_KEYS:
            parts = str(v).split(" ", 1)
            out[k] = (parts[0] + " ***") if len(parts) == 2 else "***"
        else:
            out[k] = v
    return out`
      }
    ]
  },

  {
    id: 'api05', num: 'API 05', title: '错误处理与重试：失败才是常态', type: 'read', minutes: 40,
    desc: '用自定义异常区分错误类型，用指数退避把偶发失败挡在业务之外。',
    intro: '网络调用失败不是异常情况，而是正常情况。接口设计的一部分就是：什么错该抛、什么错该重试、重试几次之后放弃。',
    sections: [
      {
        h: '按错误类型决定动作',
        p: [
          '参数错（400）重试无意义；鉴权失败（401/403）要刷新凭证；限流（429）要按 <code>Retry-After</code> 等待；服务端错（5xx）和网络超时值得退避重试。',
          '把这些判断收进一个 <code>raise_for_status</code>，业务代码就只需要处理少数几种自定义异常。',
        ],
        code: [{
          cap: '异常分层', run: true,
          code: String.raw`class ApiError(Exception):
    def __init__(self, status, message=""):
        super().__init__(f"HTTP {status} {message}".strip())
        self.status = status
        self.message = message

class RateLimited(ApiError):
    pass

def raise_for_status(status, body=""):
    if 200 <= status < 300:
        return
    if status == 429:
        raise RateLimited(status, "请求过于频繁")
    raise ApiError(status, body[:60])

for code in (200, 429, 500):
    try:
        raise_for_status(code, "boom")
        print(code, "ok")
    except RateLimited as e:
        print(code, "rate-limited", e.status)
    except ApiError as e:
        print(code, "error", e.status)`,
          out: "200 ok\n429 rate-limited 429\n500 error 500"
        }],
        tip: '自定义异常要带上原始状态码和响应片段，否则线上排查时你只知道「失败了」，不知道「为什么失败」。'
      },
      {
        h: '指数退避：别在同一秒里撞死对方',
        p: [
          '立刻重试通常同样失败，还会加重对方负担。标准做法是等待时间指数增长，并加一点随机抖动，避免大量客户端同时重试。',
          '退避要设上限和最大次数，否则一个坏掉的接口会把你自己的请求队列堵死。',
        ],
        code: [{
          cap: '带抖动的退避序列', run: true,
          code: String.raw`class ApiError(Exception):
    def __init__(self, status=500):
        self.status = status
        super().__init__(f"HTTP {status}")

def backoff_delays(attempts, base=0.5, cap=8.0):
    return [min(cap, base * (2 ** i)) for i in range(attempts)]

print(backoff_delays(6))

def retry(func, attempts=4, sleep=None):
    last = None
    for i in range(attempts):
        try:
            return func(i)
        except ApiError as e:
            last = e
            if sleep:
                sleep(min(8.0, 0.5 * (2 ** i)))
    raise last

calls = []
def flaky(i):
    calls.append(i)
    if i < 2:
        raise ApiError(503)
    return "done"

print(retry(flaky, attempts=4), calls)`,
          out: "[0.5, 1.0, 2.0, 4.0, 8.0, 8.0]\ndone [0, 1, 2]"
        }],
        warn: '只对「可能自己恢复」的错误重试。对 400、401、404 重试，只会把一次错误变成十次。'
      }
    ],
    tasks: [
      {
        id: 'api05-t1', title: '状态码转异常', mode: 'tests',
        prompt: '<p>定义 <code>ApiError(Exception)</code>，构造时接收 <code>status</code> 与可选的 <code>body</code>，并保存为属性；再实现 <code>raise_for_status(status, body="")</code>：</p><ul><li>2xx 直接返回 <code>None</code>；</li><li>400–499（含 429）抛 <code>ApiError</code>，消息中包含状态码；</li><li>其他 ≥400 也抛 <code>ApiError</code>，但要求消息里包含 <code>"server"</code> 字样以便区分。</li></ul>',
        starter: 'class ApiError(Exception):\n    pass\n\ndef raise_for_status(status, body=""):\n    pass\n',
        tests: String.raw`assert raise_for_status(200) is None
assert raise_for_status(204) is None
for code in (400, 404, 429, 499):
    try:
        raise_for_status(code, "bad")
        assert False, f"{code} 应抛出 ApiError"
    except ApiError as e:
        assert str(code) in str(e), f"消息里应含状态码：{e}"
try:
    raise_for_status(500, "boom")
    assert False, "500 应抛出 ApiError"
except ApiError as e:
    assert "server" in str(e).lower(), f"5xx 消息应含 server：{e}"
print("检查点通过")`,
        hint: '<code>class ApiError(Exception)</code> 里用 <code>super().__init__(...)</code> 拼消息；5xx 的消息里加 <code>"server error"</code>。',
        solution: String.raw`class ApiError(Exception):
    def __init__(self, status, body=""):
        self.status = status
        self.body = body
        if 400 <= status < 500:
            msg = f"HTTP {status} client error {body}".strip()
        else:
            msg = f"HTTP {status} server error {body}".strip()
        super().__init__(msg)

def raise_for_status(status, body=""):
    if 200 <= status < 300:
        return None
    raise ApiError(status, body)`
      },
      {
        id: 'api05-t2', title: '带退避的重试', mode: 'tests',
        prompt: '<p>实现 <code>retry_call(func, attempts=4, sleep=None)</code>：调用 <code>func(i)</code>（<code>i</code> 从 0 开始），成功就返回结果；抛出任意 <code>Exception</code> 时记录并重试，每次等待 <code>min(4.0, 0.25 * 2 ** i)</code> 秒——只在 <code>sleep</code> 不为 <code>None</code> 时调用它。次数用尽则把最后一次异常抛出。</p>',
        starter: 'def retry_call(func, attempts=4, sleep=None):\n    pass\n',
        tests: String.raw`waits = []
def fake_sleep(s):
    waits.append(round(s, 3))

calls = []
def flaky(i):
    calls.append(i)
    if i < 2:
        raise RuntimeError("503")
    return "ok"

assert retry_call(flaky, attempts=4, sleep=fake_sleep) == "ok"
assert calls == [0, 1, 2], calls
assert waits == [0.25, 0.5], waits

def always(i):
    raise ValueError("boom")

try:
    retry_call(always, attempts=3)
    assert False, "用尽次数应抛出最后一次异常"
except ValueError as e:
    assert "boom" in str(e)

n = []
def boom(i):
    n.append(i)
    raise RuntimeError("x")
try:
    retry_call(boom, attempts=2)
except RuntimeError:
    pass
assert n == [0, 1], n

assert retry_call(lambda i: i * 2, attempts=1) == 0
print("检查点通过")`,
        hint: '等待发生在「失败之后、下一次尝试之前」，最后一次失败前不需要再等。',
        solution: String.raw`def retry_call(func, attempts=4, sleep=None):
    last = None
    for i in range(attempts):
        try:
            return func(i)
        except Exception as e:
            last = e
            if i < attempts - 1 and sleep is not None:
                sleep(min(4.0, 0.25 * (2 ** i)))
    raise last`
      }
    ]
  },

  {
    id: 'api06', num: 'API 06', title: '分页与限流：把大量数据取干净', type: 'read', minutes: 40,
    desc: '翻完所有页、遵守调用配额，是数据类接口最基本的两项礼貌。',
    intro: '列表接口一次只给你 20 或 100 条，剩下的要靠翻页。翻页逻辑写错，要么漏数据，要么死循环；限流逻辑写错，账号会被临时封禁。',
    sections: [
      {
        h: '三种翻页方式',
        p: [
          '<strong>页码</strong>：<code>?page=1,2,3</code>，简单但翻页期间数据变动会导致重复或遗漏。<strong>偏移量</strong>：<code>?offset=0&amp;limit=100</code>，本质同上。<strong>游标</strong>：响应里给 <code>next_cursor</code>，下一页带上它，最稳，也是大厂默认。',
          '无论哪种，终止条件都要写死：下一页为空、<code>has_more</code> 为假、或达到自设的页数上限。',
        ],
        code: [{
          cap: '游标翻页', run: true,
          code: String.raw`PAGES = {
    None:  {"items": [1, 2, 3], "next": "c1"},
    "c1":  {"items": [4, 5, 6], "next": "c2"},
    "c2":  {"items": [7], "next": None},
}

def fetch_page(cursor=None):
    return PAGES[cursor]

def collect(fetch_page, max_pages=10):
    items, cursor, seen = [], None, 0
    while seen < max_pages:
        page = fetch_page(cursor)
        items.extend(page["items"])
        cursor = page["next"]
        seen += 1
        if not cursor:
            break
    return items, seen

print(collect(fetch_page))
print(collect(fetch_page, max_pages=2))`,
          out: "([1, 2, 3, 4, 5, 6, 7], 3)\n([1, 2, 3, 4, 5, 6], 2)"
        }],
        warn: '游标可能重复返回同一页（服务端 bug 或缓存异常）。生产代码应记录已见游标，发现重复立刻停止，避免死循环。'
      },
      {
        h: '滑动窗口限流',
        p: [
          '固定窗口计数（每分钟重置）在边界会放过两倍流量。滑动窗口记录每次调用的时间戳，只统计最近 N 秒内的次数，更接近真实配额。',
          '接口返回 <code>429</code> 时优先看 <code>Retry-After</code> 头，它比你自己估算的等待时间准确。',
        ],
        code: [{
          cap: '滑动窗口判断', run: true,
          code: String.raw`def allow(calls, now, limit=5, window=60):
    recent = [t for t in calls if now - t < window]
    return len(recent) < limit, recent

calls = [10, 20, 30, 40, 50]
print(allow(calls, 55))
print(allow(calls, 75))
print(allow(calls, 75, limit=3))`,
          out: "(False, [10, 20, 30, 40, 50])\n(True, [20, 30, 40, 50])\n(False, [20, 30, 40, 50])"
        }],
        tip: '限流器要返回「清理后的时间戳列表」，否则列表会无限增长，长时间运行的服务迟早吃满内存。'
      }
    ],
    tasks: [
      {
        id: 'api06-t1', title: '翻完所有页', mode: 'tests',
        prompt: '<p>实现 <code>collect_all(fetch_page, max_pages=10)</code>：<code>fetch_page(cursor)</code> 返回 <code>{"items": [...], "next": 游标或 None}</code>，首次调用时 <code>cursor</code> 为 <code>None</code>。把所有 items 按顺序拼成一个列表返回；<code>next</code> 为 <code>None</code> 或达到 <code>max_pages</code> 时停止。</p>',
        starter: 'def collect_all(fetch_page, max_pages=10):\n    pass\n',
        tests: String.raw`PAGES = {None: {"items": [1, 2], "next": "a"}, "a": {"items": [3], "next": "b"}, "b": {"items": [4, 5], "next": None}}
def fetch(cursor=None):
    return PAGES[cursor]
assert collect_all(fetch) == [1, 2, 3, 4, 5], collect_all(fetch)
assert collect_all(fetch, max_pages=2) == [1, 2, 3]

seen = []
def one_page(cursor=None):
    seen.append(cursor)
    return {"items": [], "next": None}
assert collect_all(one_page) == []
assert seen == [None], seen

# 服务端异常重复返回同一游标时，必须靠 max_pages 停下
loop_seen = []
def looping(cursor=None):
    loop_seen.append(cursor)
    return {"items": ["x"], "next": "same"}
out = collect_all(looping, max_pages=3)
assert len(out) == 3, out
assert len(loop_seen) == 3, "应当在 max_pages 处停止"
print("检查点通过")`,
        hint: '用一个 <code>while</code> 循环和计数器，先取页、再拼、再判断 <code>next</code>。',
        solution: String.raw`def collect_all(fetch_page, max_pages=10):
    items, cursor, pages = [], None, 0
    while pages < max_pages:
        page = fetch_page(cursor)
        items.extend(page.get("items") or [])
        cursor = page.get("next")
        pages += 1
        if not cursor:
            break
    return items`
      },
      {
        id: 'api06-t2', title: '滑动窗口限流', mode: 'tests',
        prompt: '<p>实现 <code>allow(calls, now, limit=5, window=60)</code>：<code>calls</code> 是已发生的调用时间戳列表，先剔除 <code>now - t &gt;= window</code> 的旧记录，剩下 <code>recent</code>；返回 <code>(是否允许, recent)</code>，允许条件是 <code>len(recent) &lt; limit</code>。</p>',
        starter: 'def allow(calls, now, limit=5, window=60):\n    pass\n',
        tests: String.raw`ok, recent = allow([10, 20, 30, 40], 55)
assert ok is True and recent == [10, 20, 30, 40], (ok, recent)
ok, recent = allow([10, 20, 30, 40, 50], 55)
assert ok is False and recent == [10, 20, 30, 40, 50], "达到上限应拒绝"
ok, recent = allow([10, 20, 30, 40, 50], 75)
assert ok is True and recent == [20, 30, 40, 50], (ok, recent)
ok, recent = allow([10, 20, 30, 40, 50], 75, limit=3)
assert ok is False and recent == [20, 30, 40, 50], (ok, recent)
ok, recent = allow([], 100)
assert ok is True and recent == [], (ok, recent)
ok, recent = allow([1, 2], 100, limit=1, window=200)
assert ok is False and recent == [1, 2], (ok, recent)
ok, recent = allow([0, 30, 45], 60, limit=3, window=60)
assert recent == [30, 45], f"恰好在窗口边界上的记录应被剔除：{recent}"
assert ok is True, "剔除后未达上限应允许"
print("检查点通过")`,
        hint: '边界条件用 <code>now - t &lt; window</code> 判断「仍在窗口内」；列表推导返回新列表，不修改入参。',
        solution: String.raw`def allow(calls, now, limit=5, window=60):
    recent = [t for t in calls if now - t < window]
    return len(recent) < limit, recent`
      }
    ]
  },

  {
    id: 'api07', num: 'API 07', title: '响应建模：用 dataclass 管住脏数据', type: 'read', minutes: 35,
    desc: '把「一个字典」升级成有类型、有默认值、能校验的对象。',
    intro: '接口返回的字典是松散的：字段可能改名、可能是 null、可能突然多出一层。dataclass 让你把「期望的形状」写死在一处，后面所有代码都基于它。',
    sections: [
      {
        h: 'dataclass 的三个好处',
        p: [
          '一是字段名有提示、有默认值；二是 <code>__eq__</code>、<code>__repr__</code> 自动生成，测试和调试都省事；三是转换逻辑集中在 <code>from_dict</code> 里，接口变了只改一处。',
          '<code>asdict()</code> 能把它变回字典，方便再序列化成 JSON 存下来。',
        ],
        code: [{
          cap: '从字典到对象', run: true,
          code: String.raw`from dataclasses import dataclass, asdict, field

@dataclass
class User:
    id: int
    name: str
    city: str = "未知"
    tags: list = field(default_factory=list)

    @classmethod
    def from_dict(cls, raw):
        return cls(
            id=int(raw["id"]),
            name=raw.get("name") or "匿名",
            city=(raw.get("profile") or {}).get("city") or "未知",
            tags=list(raw.get("tags") or []),
        )

u = User.from_dict({"id": "7", "name": "小明", "profile": {"city": "东莞"}, "tags": ["vip"]})
print(u)
print(u.city, u.tags)
print(asdict(User.from_dict({"id": 8})))`,
          out: "User(id=7, name='小明', city='东莞', tags=['vip'])\n东莞 ['vip']\n{'id': 8, 'name': '匿名', 'city': '未知', 'tags': []}"
        }],
        warn: '列表、字典这类可变默认值必须用 <code>field(default_factory=list)</code>，直接写 <code>tags=[]</code> 会让所有实例共享同一个列表。'
      },
      {
        h: '校验放在入口',
        p: [
          '接口可能返回 <code>"id": "7"</code> 这种字符串，也可能缺 <code>id</code>。在 <code>from_dict</code> 里做一次转换与校验，比让错误散落到业务深处好得多。',
          '缺关键字段时抛 <code>ValueError</code> 并说明字段名，日志里一眼就能看出哪条数据坏了。',
        ],
        code: [{
          cap: '缺字段要报清楚', run: true,
          code: String.raw`def parse_id(raw):
    if "id" not in raw or raw["id"] is None:
        raise ValueError("缺少必填字段 id")
    try:
        return int(raw["id"])
    except (TypeError, ValueError):
        raise ValueError(f"id 不是整数：{raw['id']!r}")

print(parse_id({"id": "42"}))
for bad in ({"name": "x"}, {"id": "abc"}):
    try:
        parse_id(bad)
    except ValueError as e:
        print("ValueError:", e)`,
          out: "42\nValueError: 缺少必填字段 id\nValueError: id 不是整数：'abc'"
        }],
        tip: '错误消息里带上「字段名 + 实际值」，能省掉一半排查时间。'
      }
    ],
    tasks: [
      {
        id: 'api07-t1', title: '定义 User 模型', mode: 'tests',
        prompt: '<p>用 <code>@dataclass</code> 定义 <code>User</code>：字段 <code>id: int</code>、<code>name: str</code>、<code>city: str = "未知"</code>、<code>tags: list</code>（默认空列表，用 <code>field(default_factory=list)</code>）。</p><p>再实现类方法 <code>from_dict(cls, raw)</code>：<code>id</code> 转 <code>int</code>，缺失或无法转换时抛 <code>ValueError</code>；<code>name</code> 缺失或为空时用 <code>"匿名"</code>；<code>city</code> 取 <code>raw["profile"]["city"]</code>，取不到用 <code>"未知"</code>；<code>tags</code> 转成列表。</p>',
        starter: 'from dataclasses import dataclass, field\n\n@dataclass\nclass User:\n    pass\n',
        tests: String.raw`u = User.from_dict({"id": "7", "name": "小明", "profile": {"city": "东莞"}, "tags": ["vip"]})
assert u.id == 7 and isinstance(u.id, int), u
assert u.name == "小明" and u.city == "东莞" and u.tags == ["vip"], u
u2 = User.from_dict({"id": 8})
assert u2.name == "匿名" and u2.city == "未知" and u2.tags == [], u2
a, b = User.from_dict({"id": 1}), User.from_dict({"id": 2})
a.tags.append("x")
assert b.tags == [], "默认列表不能在实例间共享"
for bad in ({}, {"id": None}, {"id": "abc"}):
    try:
        User.from_dict(bad)
        assert False, f"{bad} 应抛出 ValueError"
    except ValueError:
        pass
print("检查点通过")`,
        hint: '<code>id</code> 用 <code>int(raw["id"])</code> 并捕获 <code>(KeyError, TypeError, ValueError)</code>；默认列表一定要 <code>field(default_factory=list)</code>。',
        solution: String.raw`from dataclasses import dataclass, field

@dataclass
class User:
    id: int
    name: str = "匿名"
    city: str = "未知"
    tags: list = field(default_factory=list)

    @classmethod
    def from_dict(cls, raw):
        if raw.get("id") is None:
            raise ValueError("缺少必填字段 id")
        try:
            uid = int(raw["id"])
        except (TypeError, ValueError):
            raise ValueError(f"id 不是整数：{raw['id']!r}")
        profile = raw.get("profile") or {}
        return cls(
            id=uid,
            name=raw.get("name") or "匿名",
            city=profile.get("city") or "未知",
            tags=list(raw.get("tags") or []),
        )`
      },
      {
        id: 'api07-t2', title: '序列化回请求体', mode: 'tests',
        prompt: '<p>实现 <code>to_payload(user)</code>：接收上面定义的 <code>User</code>，返回可直接 <code>json.dumps</code> 的字典，键为 <code>id</code>、<code>name</code>、<code>city</code>、<code>tags</code>；<code>tags</code> 要复制一份，不能与对象共享同一个列表。</p>',
        starter: 'from dataclasses import dataclass, field\n\n@dataclass\nclass User:\n    id: int\n    name: str = "匿名"\n    city: str = "未知"\n    tags: list = field(default_factory=list)\n\ndef to_payload(user):\n    pass\n',
        tests: String.raw`u = User(id=3, name="小红", city="深圳", tags=["new"])
p = to_payload(u)
assert p == {"id": 3, "name": "小红", "city": "深圳", "tags": ["new"]}, p
p["tags"].append("mutated")
assert u.tags == ["new"], "返回的 tags 不应与原对象共享"
import json
assert json.loads(json.dumps(p, ensure_ascii=False))["name"] == "小红"
print("检查点通过")`,
        hint: '可以直接用 <code>dataclasses.asdict(user)</code>，它本身就会深拷贝字段。',
        solution: String.raw`from dataclasses import dataclass, field, asdict

@dataclass
class User:
    id: int
    name: str = "匿名"
    city: str = "未知"
    tags: list = field(default_factory=list)

def to_payload(user):
    data = asdict(user)
    data["tags"] = list(user.tags)
    return data`
      }
    ]
  },

  {
    id: 'api08', num: 'API 08', title: '缓存与条件请求：少发一次是一次', type: 'read', minutes: 40,
    desc: '用 ETag 和本地缓存把重复请求变成一次廉价确认。',
    intro: '同一个资源一分钟被请求一百次，是很多业务卡顿的真实原因。缓存不只是「存起来」，还要能判断「还能不能用」。',
    sections: [
      {
        h: 'ETag 与 304',
        p: [
          '服务端返回 <code>ETag: "abc123"</code>，你下次请求带上 <code>If-None-Match: "abc123"</code>。没变化时对方回 <code>304 Not Modified</code> 且没有响应体，省下全部流量。',
          '<code>Cache-Control: max-age=N</code> 表示可以直接复用 N 秒，连确认都不用发。',
        ],
        code: [{
          cap: '模拟一次条件请求', run: true,
          code: String.raw`CACHE = {"url": "https://api.example.com/v1/me", "etag": '"v1"', "body": {"name": "小明"}}

def http_get(url, headers=None):
    if headers and headers.get("if-none-match") == CACHE["etag"]:
        return 304, {"etag": CACHE["etag"]}, ""
    return 200, {"etag": '"v2"', "content-type": "application/json"}, '{"name": "小明"}'

def conditional_get(url, cache, get=http_get):
    headers = {"if-none-match": cache["etag"]} if cache.get("etag") else {}
    status, resp_headers, body = get(url, headers)
    if status == 304:
        return cache["body"]
    import json
    return json.loads(body)

print(conditional_get("https://api.example.com/v1/me", CACHE))
print(conditional_get("https://api.example.com/v1/me", {"url": "x"}))`,
          out: "{'name': '小明'}\n{'name': '小明'}"
        }],
        tip: '<code>304</code> 是唯一「成功但没有响应体」的常见状态，解析前必须先判断，否则 <code>json.loads("")</code> 会直接报错。'
      },
      {
        h: '缓存要有边界',
        p: [
          '缓存键要包含影响结果的所有因素：URL、语言、分页参数、用户身份。漏掉一个，就会把别人的数据返回给当前用户——这是最严重的一类缓存事故。',
          '还要有过期策略：<code>max-age</code>、逻辑过期时间或版本号。没写过期时间的缓存，最后都会变成「为什么数据不更新」的工单。',
        ],
        code: [{
          cap: '带过期时间的简单缓存', run: true,
          code: String.raw`class TTLCache:
    def __init__(self, ttl=60):
        self.ttl = ttl
        self.store = {}

    def get(self, key, now):
        item = self.store.get(key)
        if not item:
            return None
        value, expire = item
        return value if now < expire else None

    def set(self, key, value, now):
        self.store[key] = (value, now + self.ttl)

c = TTLCache(ttl=10)
c.set("users?page=1", ["a"], now=100)
print(c.get("users?page=1", 105))
print(c.get("users?page=1", 111))
print(c.get("users?page=2", 105))`,
          out: "['a']\nNone\nNone"
        }],
        warn: '不要在缓存键里拼接未排序的参数字典——<code>{"a":1,"b":2}</code> 和 <code>{"b":2,"a":1}</code> 会变成两个键，缓存命中率归零。'
      }
    ],
    tasks: [
      {
        id: 'api08-t1', title: '带过期的缓存', mode: 'tests',
        prompt: '<p>实现 <code>TTLCache(ttl)</code>：<code>set(key, value, now)</code> 存入并在 <code>now + ttl</code> 后过期；<code>get(key, now)</code> 未过期返回值，过期或不存在返回 <code>None</code>；<code>purge(now)</code> 清掉所有已过期项并返回清掉的条数。</p>',
        starter: 'class TTLCache:\n    def __init__(self, ttl):\n        pass\n\n    def set(self, key, value, now):\n        pass\n\n    def get(self, key, now):\n        pass\n\n    def purge(self, now):\n        pass\n',
        tests: String.raw`c = TTLCache(10)
c.set("a", 1, now=100)
assert c.get("a", 105) == 1
assert c.get("a", 110) is None, "到期时间等于 now 时应视为过期"
assert c.get("missing", 100) is None
c.set("b", 2, now=100)
c.set("c", 3, now=200)
removed = c.purge(150)
assert removed == 2, f"应清掉 a 与 b，实际 {removed}"
assert c.get("c", 150) == 3
print("检查点通过")`,
        hint: '存 <code>(value, expire)</code>；判断用 <code>now &lt; expire</code>。<code>purge</code> 遍历时不要边遍历边删，先收集键。',
        solution: String.raw`class TTLCache:
    def __init__(self, ttl):
        self.ttl = ttl
        self.store = {}

    def set(self, key, value, now):
        self.store[key] = (value, now + self.ttl)

    def get(self, key, now):
        item = self.store.get(key)
        if not item:
            return None
        value, expire = item
        return value if now < expire else None

    def purge(self, now):
        stale = [k for k, (_, exp) in self.store.items() if now >= exp]
        for k in stale:
            del self.store[k]
        return len(stale)`
      },
      {
        id: 'api08-t2', title: '条件请求复用缓存', mode: 'tests',
        prompt: '<p>实现 <code>conditional_get(url, cache, http_get)</code>：<code>cache</code> 是可能为空或含 <code>etag</code>、<code>body</code> 的字典；</p><ul><li>有 <code>etag</code> 时请求头加 <code>if-none-match</code>；</li><li>返回 304 且缓存有 body 时，直接返回 <code>cache["body"]</code>；</li><li>否则解析 JSON 返回。</li></ul>',
        starter: 'import json\n\ndef conditional_get(url, cache, http_get):\n    pass\n',
        tests: String.raw`def make_get(responses):
    calls = []
    def _get(url, headers=None):
        calls.append(dict(headers or {}))
        return responses.pop(0)
    return _get, calls

cache = {"etag": '"v1"', "body": {"name": "小明"}}
get, calls = make_get([(304, {}, "")])
assert conditional_get("u", cache, get) == {"name": "小明"}
assert calls[0] == {"if-none-match": '"v1"'}, calls[0]

get, calls = make_get([(200, {"content-type": "application/json"}, '{"name": "小红"}')])
assert conditional_get("u", {}, get) == {"name": "小红"}
assert calls[0] == {}, "无 etag 时不应发送条件头"

get, calls = make_get([(200, {"content-type": "application/json"}, '{"name": "小刚"}')])
out = conditional_get("u", {"etag": '"old"'}, get)
assert out == {"name": "小刚"} and calls[0] == {"if-none-match": '"old"'}
print("检查点通过")`,
        hint: '先看 <code>cache.get("etag")</code> 决定是否带条件头；304 分支要在解析 JSON 之前处理。',
        solution: String.raw`import json

def conditional_get(url, cache, http_get):
    headers = {}
    if cache and cache.get("etag"):
        headers["if-none-match"] = cache["etag"]
    status, resp_headers, body = http_get(url, headers)
    if status == 304 and cache and "body" in cache:
        return cache["body"]
    return json.loads(body)`
      }
    ]
  },

  {
    id: 'api09', num: 'API 09', title: '幂等键：让重试不会重复下单', type: 'read', minutes: 35,
    desc: '网络超时不代表请求没到。用幂等键把「可能重复」变成「一定只执行一次」。',
    intro: '你发了一个创建订单的请求，等到超时。对方到底收到了吗？不知道。这时候如果直接重试，可能下两单。幂等键就是给这次业务动作一个唯一编号，对方看到同一个编号只执行一次。',
    sections: [
      {
        h: '键要由业务内容决定',
        p: [
          '常用做法是对「方法 + 路径 + 关键业务字段」做哈希。同样的内容重发，键不变；内容变了，键就变。',
          '用随机数做键也行，但要求调用方自己保存并在重试时复用——一旦重试时新生成一个，幂等就失效了。',
        ],
        code: [{
          cap: '内容哈希作为幂等键', run: true,
          code: String.raw`import hashlib, json

def idempotency_key(method, path, payload):
    raw = json.dumps({"m": method.upper(), "p": path, "b": payload},
                     sort_keys=True, ensure_ascii=False, separators=(",", ":"))
    return hashlib.sha256(raw.encode("utf-8")).hexdigest()[:16]

print(idempotency_key("post", "/orders", {"sku": "A1", "qty": 2}))
print(idempotency_key("POST", "/orders", {"qty": 2, "sku": "A1"}))
print(idempotency_key("POST", "/orders", {"sku": "A1", "qty": 3}))`,
          out: "5a25391892756dec\n5a25391892756dec\nd5b9f8d7c0e4407d"
        }],
        tip: '<code>sort_keys=True</code> 是关键：字段顺序不同但内容相同的两个字典，必须得到同一个键。'
      },
      {
        h: '服务端要建去重表',
        p: [
          '客户端负责生成键并复用，服务端负责「见过就返回上次结果，不再执行」。去重表通常以键为主键，记录状态与结果。',
          '键要带过期时间，否则表会无限增长；同时要能处理「第一次还在处理中就来了第二次」的并发情况。',
        ],
        code: [{
          cap: '最小可用的去重逻辑', run: true,
          code: String.raw`class Deduper:
    def __init__(self):
        self.seen = {}
        self.executed = 0

    def run_once(self, key, action):
        if key in self.seen:
            return self.seen[key], False
        result = action()
        self.seen[key] = result
        self.executed += 1
        return result, True

d = Deduper()
print(d.run_once("k1", lambda: "order-1"))
print(d.run_once("k1", lambda: "order-2"))
print(d.executed)`,
          out: "('order-1', True)\n('order-1', False)\n1"
        }],
        warn: '内存去重只在单进程内有效。多实例部署必须用 Redis 或数据库唯一约束，否则每个实例都会各执行一次。'
      }
    ],
    tasks: [
      {
        id: 'api09-t1', title: '生成幂等键', mode: 'tests',
        prompt: '<p>实现 <code>idempotency_key(method, path, payload)</code>：把 <code>{"m": 大写方法, "p": 路径, "b": payload}</code> 用 <code>json.dumps(sort_keys=True, ensure_ascii=False, separators=(",", ":"))</code> 序列化，取 UTF-8 编码后的 SHA-256 十六进制串前 16 位。</p>',
        starter: 'import hashlib, json\n\ndef idempotency_key(method, path, payload):\n    pass\n',
        tests: String.raw`k1 = idempotency_key("post", "/orders", {"sku": "A1", "qty": 2})
k2 = idempotency_key("POST", "/orders", {"qty": 2, "sku": "A1"})
assert k1 == k2, "字段顺序不同但内容相同应得到同一个键"
assert len(k1) == 16 and all(c in "0123456789abcdef" for c in k1), k1
assert idempotency_key("POST", "/orders", {"sku": "A1", "qty": 3}) != k1
assert idempotency_key("POST", "/orders/v2", {"sku": "A1", "qty": 2}) != k1
assert idempotency_key("POST", "/orders", {"sku": "中文"}) != idempotency_key("POST", "/orders", {"sku": "英文"})
print("检查点通过")`,
        hint: '构造字典后 <code>json.dumps(..., sort_keys=True, ensure_ascii=False, separators=(",", ":"))</code>，再 <code>hashlib.sha256(...).hexdigest()[:16]</code>。',
        solution: String.raw`import hashlib, json

def idempotency_key(method, path, payload):
    raw = json.dumps({"m": method.upper(), "p": path, "b": payload},
                     sort_keys=True, ensure_ascii=False, separators=(",", ":"))
    return hashlib.sha256(raw.encode("utf-8")).hexdigest()[:16]`
      },
      {
        id: 'api09-t2', title: '只执行一次', mode: 'tests',
        prompt: '<p>实现类 <code>Deduper</code>：<code>run_once(key, action)</code> 第一次遇到 <code>key</code> 时调用 <code>action()</code> 保存结果并返回 <code>(结果, True)</code>；重复出现时直接返回 <code>(上次结果, False)</code>，不再调用 <code>action</code>。另需属性 <code>executed</code> 统计真正执行过的次数。</p>',
        starter: 'class Deduper:\n    def __init__(self):\n        pass\n\n    def run_once(self, key, action):\n        pass\n',
        tests: String.raw`d = Deduper()
calls = []
def action():
    calls.append(1)
    return "order-1"

assert d.run_once("k1", action) == ("order-1", True)
assert d.run_once("k1", action) == ("order-1", False)
assert len(calls) == 1, "重复键不应再次执行"
assert d.executed == 1

assert d.run_once("k2", lambda: "order-2") == ("order-2", True)
assert d.executed == 2
assert len(calls) == 1
print("检查点通过")`,
        hint: '用字典存结果；判断键是否存在要用 <code>in</code>，不要用 <code>get() is None</code>，否则结果是 None 时会误判。',
        solution: String.raw`class Deduper:
    def __init__(self):
        self.seen = {}
        self.executed = 0

    def run_once(self, key, action):
        if key in self.seen:
            return self.seen[key], False
        result = action()
        self.seen[key] = result
        self.executed += 1
        return result, True`
      }
    ]
  },

  {
    id: 'api10', num: 'API 10', title: '封装客户端：把细节收进一个类', type: 'read', minutes: 40,
    desc: 'base_url、默认头、错误转换、调用统计——把散落的请求代码收拢成可复用的客户端。',
    intro: '业务代码里到处写拼 URL、判状态码，很快就会失控。一个薄客户端只做四件事：拼地址、带默认头、统一错误、记录调用。剩下的仍然交给业务。',
    sections: [
      {
        h: '一个够用的客户端骨架',
        p: [
          '构造时接收 <code>base_url</code>、<code>http_get</code> 和默认头；<code>get(path, params)</code> 负责拼接、调用、判错、解析。',
          '把传输层留在构造参数里，测试时注入假实现，整套客户端逻辑都能离线验证。',
        ],
        code: [{
          cap: '最小客户端', run: true,
          code: String.raw`import json
from urllib.parse import urlencode

class ApiClient:
    def __init__(self, base_url, http_get, headers=None):
        self.base_url = base_url.rstrip("/")
        self.http_get = http_get
        self.headers = dict(headers or {})
        self.calls = 0

    def url_for(self, path, params=None):
        url = self.base_url + "/" + path.lstrip("/")
        clean = {k: v for k, v in sorted((params or {}).items()) if v is not None}
        return url + "?" + urlencode(clean) if clean else url

    def get(self, path, params=None):
        url = self.url_for(path, params)
        self.calls += 1
        status, headers, body = self.http_get(url, self.headers)
        if status >= 400:
            raise RuntimeError(f"HTTP {status} for {url}")
        return json.loads(body)

def fake(url, headers=None):
    return 200, {}, '{"ok": true, "url": "%s"}' % url

c = ApiClient("https://api.example.com/", fake, {"accept": "application/json"})
print(c.get("/v1/users", {"page": 2}))
print(c.calls, c.url_for("/v1/users", {"b": None, "a": 1}))`,
          out: "{'ok': True, 'url': 'https://api.example.com/v1/users?page=2'}\n1 https://api.example.com/v1/users?a=1"
        }],
        tip: '<code>base_url.rstrip("/")</code> 与 <code>path.lstrip("/")</code> 配对，能容忍调用方多写或少写斜杠。'
      },
      {
        h: '把错误翻译成业务能理解的话',
        p: [
          '业务层不关心 HTTP 状态码，只关心「没找到」「没权限」「稍后再试」。客户端负责翻译，业务层只 <code>except</code> 少数几个语义异常。',
          '同时记录调用次数与失败次数，出问题时能立刻回答「是没发出去，还是发出去了失败」。',
        ],
        code: [{
          cap: '错误映射', run: true,
          code: String.raw`class ApiError(Exception):
    pass

class NotFound(ApiError):
    pass

class Unauthorized(ApiError):
    pass

class ServerError(ApiError):
    pass

def translate(status):
    if status == 404:
        raise NotFound("资源不存在")
    if status in (401, 403):
        raise Unauthorized("没有访问权限")
    if status >= 500:
        raise ServerError("服务暂时不可用")
    raise ApiError(f"HTTP {status}")

for code in (404, 401, 503, 418):
    try:
        translate(code)
    except ApiError as e:
        print(type(e).__name__, "->", e)`,
          out: "NotFound -> 资源不存在\nUnauthorized -> 没有访问权限\nServerError -> 服务暂时不可用\nApiError -> HTTP 418"
        }],
        warn: '异常类型是接口的一部分。把 <code>NotFound</code> 改成 <code>ApiError</code> 属于破坏性改动，调用方的 <code>except</code> 会静默失效。'
      }
    ],
    tasks: [
      {
        id: 'api10-t1', title: '实现 ApiClient', mode: 'tests',
        prompt: '<p>实现 <code>ApiClient(base_url, http_get, headers=None)</code>：</p><ul><li><code>url_for(path, params=None)</code>：拼接并去掉多余斜杠，参数过滤 <code>None</code>、按 key 排序、URL 编码；</li><li><code>get(path, params=None)</code>：调用 <code>http_get(url, headers)</code>，状态码 ≥400 抛 <code>RuntimeError</code>（消息含状态码），否则解析 JSON 返回；</li><li><code>calls</code>：每次 <code>get</code> 加 1。</li></ul>',
        starter: 'import json\nfrom urllib.parse import urlencode\n\nclass ApiClient:\n    def __init__(self, base_url, http_get, headers=None):\n        pass\n',
        tests: String.raw`def fake(url, headers=None):
    return 200, {}, '{"url": "%s"}' % url

c = ApiClient("https://api.example.com/", fake, {"Accept": "application/json"})
assert c.url_for("/v1/users", {"page": 2, "limit": None}) == "https://api.example.com/v1/users?page=2"
assert c.url_for("v1/health") == "https://api.example.com/v1/health"
assert c.get("/v1/users")["url"] == "https://api.example.com/v1/users"
assert c.calls == 1, c.calls

def boom(url, headers=None):
    return 500, {}, ""

c2 = ApiClient("https://api.example.com", boom)
try:
    c2.get("/x")
    assert False, "5xx 应抛 RuntimeError"
except RuntimeError as e:
    assert "500" in str(e)
assert c2.calls == 1

def echo_headers(url, headers=None):
    return 200, {}, json.dumps({"h": headers or {}})

c3 = ApiClient("https://a.com", echo_headers, {"X-Token": "t"})
assert c3.get("/me")["h"] == {"X-Token": "t"}, "默认头应随请求发出"
print("检查点通过")`,
        hint: '构造里处理 <code>base_url</code> 与 <code>headers</code>；<code>get</code> 里先 <code>self.calls += 1</code> 再调用传输层。',
        solution: String.raw`import json
from urllib.parse import urlencode

class ApiClient:
    def __init__(self, base_url, http_get, headers=None):
        self.base_url = base_url.rstrip("/")
        self.http_get = http_get
        self.headers = dict(headers or {})
        self.calls = 0

    def url_for(self, path, params=None):
        url = self.base_url + "/" + str(path).lstrip("/")
        clean = {k: v for k, v in sorted((params or {}).items()) if v is not None}
        return url + "?" + urlencode(clean) if clean else url

    def get(self, path, params=None):
        url = self.url_for(path, params)
        self.calls += 1
        status, headers, body = self.http_get(url, self.headers)
        if status >= 400:
            raise RuntimeError(f"HTTP {status} for {url}")
        return json.loads(body)`
      },
      {
        id: 'api10-t2', title: '错误映射', mode: 'tests',
        prompt: '<p>定义异常：<code>ApiError(Exception)</code>、<code>NotFound(ApiError)</code>、<code>Unauthorized(ApiError)</code>、<code>ServerError(ApiError)</code>。实现 <code>translate(status)</code>：404 → <code>NotFound</code>；401/403 → <code>Unauthorized</code>；≥500 → <code>ServerError</code>；其他 ≥400 → <code>ApiError</code>；2xx/3xx 不抛异常并返回 <code>None</code>。</p>',
        starter: 'class ApiError(Exception):\n    pass\n\ndef translate(status):\n    pass\n',
        tests: String.raw`assert issubclass(NotFound, ApiError)
assert issubclass(Unauthorized, ApiError)
assert issubclass(ServerError, ApiError)
assert translate(200) is None and translate(302) is None
cases = {404: NotFound, 401: Unauthorized, 403: Unauthorized, 500: ServerError, 418: ApiError, 400: ApiError}
for code, cls in cases.items():
    try:
        translate(code)
        assert False, f"{code} 应抛出 {cls.__name__}"
    except ApiError as e:
        assert type(e) is cls, f"{code} 应抛 {cls.__name__}，实际 {type(e).__name__}"
print("检查点通过")`,
        hint: '先判断 2xx/3xx 直接 return，再按 404 → 401/403 → ≥500 → 其他 的顺序抛。',
        solution: String.raw`class ApiError(Exception):
    pass

class NotFound(ApiError):
    pass

class Unauthorized(ApiError):
    pass

class ServerError(ApiError):
    pass

def translate(status):
    if status < 400:
        return None
    if status == 404:
        raise NotFound("资源不存在")
    if status in (401, 403):
        raise Unauthorized("没有访问权限")
    if status >= 500:
        raise ServerError("服务暂时不可用")
    raise ApiError(f"HTTP {status}")`
      }
    ]
  },

  {
    id: 'api11', num: 'API 11', title: 'Webhook 签名：确认消息真的来自对方', type: 'read', minutes: 35,
    desc: '用 HMAC-SHA256 校验回调签名，并防住重放攻击。',
    intro: 'Webhook 是对方主动推给你，所以你必须自己判断「这条消息是不是伪造的」。行业标准做法是用共享密钥做 HMAC 签名，再用时间戳限制有效期。',
    sections: [
      {
        h: 'HMAC 为什么比直接哈希安全',
        p: [
          '普通哈希谁都能算，攻击者改了内容重算一次就行。HMAC 用共享密钥参与计算，没有密钥就算不出正确签名。',
          '<code>hmac.new(key, msg, hashlib.sha256).hexdigest()</code> 是标准写法；比较时用 <code>hmac.compare_digest</code>，它耗时与内容无关，能防时序攻击。',
        ],
        code: [{
          cap: '计算与校验签名', run: true,
          code: String.raw`import hmac, hashlib

secret = b"whsec_demo"
body = b'{"event": "order.paid", "id": 7}'
sig = hmac.new(secret, body, hashlib.sha256).hexdigest()
print(sig[:16], len(sig))

def verify(body, signature, key):
    expect = hmac.new(key, body, hashlib.sha256).hexdigest()
    return hmac.compare_digest(expect, signature)

print(verify(body, sig, secret))
print(verify(body, sig, b"wrong"))
print(verify(body + b" ", sig, secret))`,
          out: "621e6f209744ad0e 64\nTrue\nFalse\nFalse"
        }],
        tip: '签名要基于「原始字节」，不是解析后的字典。重新序列化会改变空格和键序，签名必然对不上。'
      },
      {
        h: '时间戳与重放',
        p: [
          '签名有效不代表消息新鲜：攻击者可以截获一条旧消息反复发送。所以消息体里带 <code>timestamp</code>，服务端校验它在 5 分钟内，并记录已处理的消息 id。',
          '顺序是「先验签，再验时间，最后处理业务」——任何一步没过都不能产生副作用。',
        ],
        code: [{
          cap: '带时间窗的校验', run: true,
          code: String.raw`import hmac, hashlib, time, json

def sign(payload, secret):
    body = json.dumps(payload, sort_keys=True, separators=(",", ":")).encode()
    return body, hmac.new(secret, body, hashlib.sha256).hexdigest()

def check(payload, signature, secret, now, tolerance=300):
    body, expect = sign(payload, secret)
    if not hmac.compare_digest(expect, signature):
        return "bad_signature"
    if abs(now - payload["ts"]) > tolerance:
        return "stale"
    return "ok"

secret = b"whsec_demo"
p = {"id": 7, "ts": 1000, "event": "order.paid"}
_, sig = sign(p, secret)
print(check(p, sig, secret, now=1100))
print(check(p, sig, secret, now=1400))
print(check(p, "deadbeef", secret, now=1100))`,
          out: "ok\nstale\nbad_signature"
        }],
        warn: '不要在日志里打印完整签名和密钥；也不要接受「签名为空」的请求——很多实现会因此变成无条件通过。'
      }
    ],
    tasks: [
      {
        id: 'api11-t1', title: '计算 HMAC 签名', mode: 'tests',
        prompt: '<p>实现 <code>sign(payload, secret)</code>：把 <code>payload</code> 用 <code>json.dumps(sort_keys=True, separators=(",", ":"))</code> 序列化为 UTF-8 字节，返回 <code>(body_bytes, hex_sha256_hmac)</code>。<code>secret</code> 可能是 <code>str</code> 或 <code>bytes</code>。</p>',
        starter: 'import hmac, hashlib, json\n\ndef sign(payload, secret):\n    pass\n',
        tests: String.raw`body, sig = sign({"b": 2, "a": 1}, "k")
assert body == b'{"a":1,"b":2}', body
assert len(sig) == 64 and all(c in "0123456789abcdef" for c in sig), sig
assert sign({"a": 1, "b": 2}, b"k")[1] == sig, "str 与 bytes 密钥结果应一致"
assert sign({"a": 1}, "k")[1] != sign({"a": 1}, "k2")[1]
print("检查点通过")`,
        hint: '先判断 <code>secret</code> 类型再 <code>encode</code>；<code>json.dumps</code> 记得 <code>separators=(",", ":")</code>，否则默认带空格。',
        solution: String.raw`import hmac, hashlib, json

def sign(payload, secret):
    body = json.dumps(payload, sort_keys=True, separators=(",", ":")).encode("utf-8")
    key = secret.encode("utf-8") if isinstance(secret, str) else secret
    return body, hmac.new(key, body, hashlib.sha256).hexdigest()`
      },
      {
        id: 'api11-t2', title: '校验并防重放', mode: 'tests',
        prompt: '<p>实现 <code>check_webhook(payload, signature, secret, now, tolerance=300)</code>：把 <code>payload</code> 用 <code>json.dumps(sort_keys=True, separators=(",", ":"))</code> 编码后计算 HMAC-SHA256 十六进制签名，与传入的 <code>signature</code> 比对；不匹配返回 <code>"bad_signature"</code>；<code>abs(now - payload["ts"]) &gt; tolerance</code> 返回 <code>"stale"</code>；都通过返回 <code>"ok"</code>。</p>',
        starter: 'import hmac, hashlib, json\n\ndef check_webhook(payload, signature, secret, now, tolerance=300):\n    pass\n',
        tests: String.raw`import hmac, hashlib, json

def _sign(payload, secret):
    body = json.dumps(payload, sort_keys=True, separators=(",", ":")).encode("utf-8")
    key = secret.encode("utf-8") if isinstance(secret, str) else secret
    return hmac.new(key, body, hashlib.sha256).hexdigest()

p = {"id": 7, "ts": 1000, "event": "order.paid"}
sig = _sign(p, "k")
assert check_webhook(p, sig, "k", now=1100) == "ok"
assert check_webhook(p, sig, "k", now=1300) == "ok", "边界内应通过"
assert check_webhook(p, sig, "k", now=1301) == "stale"
assert check_webhook(p, sig, "k", now=699) == "stale"
assert check_webhook(p, "deadbeef", "k", now=1000) == "bad_signature"
assert check_webhook({**p, "id": 8}, sig, "k", now=1000) == "bad_signature", "内容被改应验签失败"
assert check_webhook(p, _sign(p, b"k"), b"k", now=1000) == "ok", "bytes 密钥也应支持"
print("检查点通过")`,
        hint: '先按同样规则算出期望签名，用 <code>hmac.compare_digest</code> 比较，再判断时间窗；签名不过就不要检查时间。',
        solution: String.raw`import hmac, hashlib, json

def check_webhook(payload, signature, secret, now, tolerance=300):
    body = json.dumps(payload, sort_keys=True, separators=(",", ":")).encode("utf-8")
    key = secret.encode("utf-8") if isinstance(secret, str) else secret
    expect = hmac.new(key, body, hashlib.sha256).hexdigest()
    if not hmac.compare_digest(expect, signature):
        return "bad_signature"
    if abs(now - payload["ts"]) > tolerance:
        return "stale"
    return "ok"`
      }
    ]
  },

  {
    id: 'api12', num: 'API 12', title: '综合实战：写一个能跑的数据同步器', type: 'read', minutes: 45,
    desc: '把翻页、解析、去重、统计串成一条完整链路，输出一份可读的同步报告。',
    intro: '前面每一节都是零件，这一节把它们装成一台完整的机器：从接口翻页拉数据 → 解析成对象 → 按 id 去重 → 统计结果 → 输出报告。所有依赖都从外部注入，所以整条链路可以在没有网络的情况下被完整测试。',
    sections: [
      {
        h: '分层的价值：一层出错不影响另一层',
        p: [
          '把整条链路拆成四层：<code>fetch_all</code> 只负责拿原始数据，<code>parse</code> 只负责把字典变对象，<code>merge</code> 只负责去重合并，<code>report</code> 只负责统计输出。',
          '这样「分页写错了」只会让 fetch 的测试失败，不会连累解析逻辑；反过来改字段映射也不会动到翻页。',
        ],
        code: [{
          cap: '一条最小的同步链路', run: true,
          code: String.raw`PAGES = {
    None: {"items": [{"id": 1, "n": "A"}, {"id": 2, "n": "B"}], "next": "p2"},
    "p2": {"items": [{"id": 2, "n": "B2"}, {"id": 3, "n": "C"}], "next": None},
}

def sync(fetch_page):
    raw, cursor = [], None
    while True:
        page = fetch_page(cursor)
        raw.extend(page["items"])
        cursor = page["next"]
        if not cursor:
            break
    merged = {}
    for item in raw:
        merged[item["id"]] = item["n"]
    return {"total": len(raw), "unique": len(merged), "names": sorted(merged.values())}

print(sync(lambda c=None: PAGES[c]))`,
          out: "{'total': 4, 'unique': 3, 'names': ['A', 'B2', 'C']}"
        }],
        tip: '同一 id 后到的记录覆盖先到的，这是「最新状态优先」的常见约定；如果要保留历史，就改成追加并记录版本。'
      },
      {
        h: '报告要能被人看懂',
        p: [
          '同步任务跑完，最需要的不是「成功」两个字，而是「取了几条、去重几条、各类多少、哪条失败」。',
          '用 <code>Counter</code> 做分类统计，用 <code>round(x, 2)</code> 控制小数位，输出稳定排序的字典，方便直接写进日志或发到群里。',
        ],
        code: [{
          cap: '生成统计报告', run: true,
          code: String.raw`from collections import Counter

rows = [
    {"id": 1, "category": "book", "price": 59.0},
    {"id": 2, "category": "book", "price": 69.0},
    {"id": 3, "category": "course", "price": 199.0},
    {"id": 4, "category": None, "price": 0.0},
]

def report(rows):
    cats = Counter(r["category"] or "未分类" for r in rows)
    total = sum(r["price"] for r in rows)
    return {
        "count": len(rows),
        "by_category": dict(sorted(cats.items())),
        "avg_price": round(total / len(rows), 2) if rows else 0.0,
    }

print(report(rows))
print(report([]))`,
          out: "{'count': 4, 'by_category': {'book': 2, 'course': 1, '未分类': 1}, 'avg_price': 81.75}\n{'count': 0, 'by_category': {}, 'avg_price': 0.0}"
        }],
        warn: '空列表要单独处理：<code>sum([])/0</code> 会抛 <code>ZeroDivisionError</code>，而「同步了 0 条」是完全正常的结果。'
      }
    ],
    tasks: [
      {
        id: 'api12-t1', title: '同步并去重', mode: 'tests',
        prompt: '<p>实现 <code>sync_all(fetch_page)</code>：<code>fetch_page(cursor)</code> 返回 <code>{"items": [...], "next": 游标或 None}</code>，首次 <code>cursor</code> 为 <code>None</code>，翻到 <code>next</code> 为 <code>None</code> 为止。</p><p>返回 <code>{"total": 原始条数, "unique": 去重后条数, "items": 按 id 升序去重后的列表}</code>，同一 id 后到的覆盖先到的。</p>',
        starter: 'def sync_all(fetch_page):\n    pass\n',
        tests: String.raw`PAGES = {
    None: {"items": [{"id": 2, "n": "B"}, {"id": 1, "n": "A"}], "next": "p2"},
    "p2": {"items": [{"id": 2, "n": "B2"}, {"id": 3, "n": "C"}], "next": None},
}
out = sync_all(lambda c=None: PAGES[c])
assert out["total"] == 4, out
assert out["unique"] == 3, out
assert out["items"] == [{"id": 1, "n": "A"}, {"id": 2, "n": "B2"}, {"id": 3, "n": "C"}], out["items"]

empty = sync_all(lambda c=None: {"items": [], "next": None})
assert empty == {"total": 0, "unique": 0, "items": []}, empty
print("检查点通过")`,
        hint: '先翻页收集到一个列表，再用 <code>{item["id"]: item}</code> 覆盖合并，最后按 id 排序输出。',
        solution: String.raw`def sync_all(fetch_page):
    raw, cursor = [], None
    while True:
        page = fetch_page(cursor)
        raw.extend(page.get("items") or [])
        cursor = page.get("next")
        if not cursor:
            break
    merged = {}
    for item in raw:
        merged[item["id"]] = item
    return {
        "total": len(raw),
        "unique": len(merged),
        "items": [merged[k] for k in sorted(merged)],
    }`
      },
      {
        id: 'api12-t2', title: '生成同步报告', mode: 'tests',
        prompt: '<p>实现 <code>build_report(rows)</code>：返回字典，包含</p><ul><li><code>count</code>：条数；</li><li><code>by_category</code>：按 <code>category</code> 计数，<code>None</code> 或空值记为 <code>"未分类"</code>，键按字母排序；</li><li><code>avg_price</code>：<code>price</code> 平均值，保留两位小数；空列表时为 <code>0.0</code>；</li><li><code>top</code>：<code>price</code> 最高的那条记录的 <code>id</code>，空列表为 <code>None</code>。</li></ul>',
        starter: 'def build_report(rows):\n    pass\n',
        tests: String.raw`rows = [
    {"id": 1, "category": "book", "price": 59.0},
    {"id": 2, "category": "book", "price": 69.0},
    {"id": 3, "category": "course", "price": 199.0},
    {"id": 4, "category": None, "price": 0.0},
]
r = build_report(rows)
assert r["count"] == 4, r
assert r["by_category"] == {"book": 2, "course": 1, "未分类": 1}, r["by_category"]
assert r["avg_price"] == 81.75, r["avg_price"]
assert r["top"] == 3, r["top"]
e = build_report([])
assert e == {"count": 0, "by_category": {}, "avg_price": 0.0, "top": None}, e
print("检查点通过")`,
        hint: '用 <code>collections.Counter</code> 统计分类，<code>max(rows, key=lambda r: r["price"])</code> 找最高价，空列表单独返回。',
        solution: String.raw`from collections import Counter

def build_report(rows):
    if not rows:
        return {"count": 0, "by_category": {}, "avg_price": 0.0, "top": None}
    cats = Counter(r.get("category") or "未分类" for r in rows)
    total = sum(r.get("price") or 0 for r in rows)
    best = max(rows, key=lambda r: r.get("price") or 0)
    return {
        "count": len(rows),
        "by_category": dict(sorted(cats.items())),
        "avg_price": round(total / len(rows), 2),
        "top": best["id"],
    }`
      }
    ]
  }
];