// Python 进阶板块（13 节）
export default [
  {
    id: 'adv10', num: '10', title: '魔法方法', type: 'read', minutes: 45,
    desc: '__str__ / __eq__ / __len__ / __add__——让自定义类用起来像内置类型。',
    intro: 'Python 的「魔法」不在语法，而在一组双下划线方法：你实现它们，Python 就会在合适的时机自动调用。',
    sections: [
      {
        h: '最常用的三个：__str__、__repr__、__len__',
        p: [
          '<code>__str__</code> 决定 <code>print()</code> 和 <code>str()</code> 的显示，面向用户；<code>__repr__</code> 面向开发者，理想状态是「能直接复制回代码里重建对象」。',
          '<code>__len__</code> 让 <code>len(obj)</code> 可用；<code>__bool__</code> 决定 <code>if obj:</code> 的真假（没有定义时默认按长度判断）。',
        ],
        code: [{
          cap: '打印与长度', run: true,
          code: String.raw`class Playlist:
    def __init__(self, name, songs):
        self.name = name
        self.songs = songs

    def __str__(self):
        return f"歌单《{self.name}》，{len(self.songs)} 首"

    def __repr__(self):
        return f"Playlist({self.name!r}, {len(self.songs)} 首)"

    def __len__(self):
        return len(self.songs)

    def __bool__(self):
        return len(self.songs) > 0

p = Playlist("通勤", ["晴天", "稻香"])
print(p)
print(repr(p))
print(len(p))
print(bool(Playlist("空", [])))`,
          out: '歌单《通勤》，2 首\nPlaylist(\'通勤\', 2 首)\n2\nFalse'
        }],
      },
      {
        h: '让对象支持运算与比较',
        p: [
          '<code>__eq__</code> 定义「相等」的规则，默认比较内存地址，所以两个内容相同的对象默认不相等。<code>__add__</code>、<code>__sub__</code>、<code>__mul__</code> 让对象支持 <code>+ - *</code>。',
          '定义了 <code>__eq__</code> 之后对象就不可哈希了；要放进集合或当字典键，还得定义 <code>__hash__</code>。',
        ],
        code: [{
          cap: '向量相加与相等', run: true,
          code: String.raw`class Vector:
    def __init__(self, x, y):
        self.x = x
        self.y = y

    def __add__(self, other):
        return Vector(self.x + other.x, self.y + other.y)

    def __mul__(self, k):
        return Vector(self.x * k, self.y * k)

    def __eq__(self, other):
        return isinstance(other, Vector) and (self.x, self.y) == (other.x, other.y)

    def __repr__(self):
        return f"Vector({self.x}, {self.y})"

a = Vector(1, 2)
b = Vector(3, 4)
print(a + b)
print(a * 3)
print(a == Vector(1, 2), a == b)`,
          out: 'Vector(4, 6)\nVector(3, 6)\nTrue False'
        }],
        tip: '<code>__repr__</code> 里用 <code>!r</code> 输出字符串的引号形式，能让结果更接近可重建的代码。'
      },
      {
        h: '容器协议：__getitem__、__iter__、__contains__',
        p: [
          '实现 <code>__getitem__</code> 就能用 <code>obj[i]</code> 和 for 循环（没有 <code>__iter__</code> 时 Python 会退回到下标协议）；实现 <code>__contains__</code> 就能用 <code>in</code>。',
          '这几个方法决定你的类「像不像一个容器」，做数据封装时非常有用。',
        ],
        code: [{
          cap: '自定义容器', run: true,
          code: String.raw`class Scores:
    def __init__(self, data):
        self.data = list(data)

    def __getitem__(self, i):
        return self.data[i]

    def __len__(self):
        return len(self.data)

    def __contains__(self, value):
        return value in self.data

    def __iter__(self):
        return iter(self.data)

s = Scores([90, 78, 85])
print(s[0], s[-1], len(s))
print(90 in s, 100 in s)
print([x for x in s if x >= 80])

# 可调用对象
class Multiplier:
    def __init__(self, k):
        self.k = k
    def __call__(self, x):
        return x * self.k

double = Multiplier(2)
print(double(21))`,
          out: '90 85 3\nTrue False\n[90, 85]\n42'
        }],
        warn: '不要给所有类都硬套魔法方法。只在「这个对象确实应该像列表/数字/可调用对象那样用」时才实现，否则可读性反而下降。'
      }
    ],
    tasks: [
      {
        id: 'adv10-t1', title: '给类加 __str__ 与 __len__', mode: 'tests',
        prompt: '<p>写类 <code>Team(name, members)</code></p><p><code>__str__</code> 返回 <code>战队 雷霆：3 人</code>；<code>__len__</code> 返回成员数量；<code>__repr__</code> 返回 <code>Team(\'雷霆\', 3)</code>。</p>',
        starter: 'class Team:\n    def __init__(self, name, members):\n        pass\n\n    def __str__(self):\n        pass\n\n    def __repr__(self):\n        pass\n\n    def __len__(self):\n        pass\n',
        tests: String.raw`t = Team("雷霆", ["小明", "小红", "小刚"])
assert str(t) == "战队 雷霆：3 人", f"__str__ 不对：{str(t)!r}"
assert repr(t) == "Team('雷霆', 3)", f"__repr__ 不对：{repr(t)!r}"
assert len(t) == 3, f"__len__ 不对：{len(t)}"
assert str(Team("空队", [])) == "战队 空队：0 人", "空队也应正确显示"
print("检查点通过")`,
        hint: '__init__ 里保存 name 与 members；__len__ 返回 <code>len(self.members)</code>；repr 用 <code>!r</code> 给名字加引号。',
        solution: String.raw`class Team:
    def __init__(self, name, members):
        self.name = name
        self.members = members

    def __str__(self):
        return f"战队 {self.name}：{len(self.members)} 人"

    def __repr__(self):
        return f"Team({self.name!r}, {len(self.members)})"

    def __len__(self):
        return len(self.members)`
      },
      {
        id: 'adv10-t2', title: '让对象支持 + 与 ==', mode: 'tests',
        prompt: '<p>写类 <code>Money(amount)</code></p><p>支持 <code>m1 + m2</code> 返回新的 Money（金额相加），支持 <code>==</code> 比较金额，<code>__repr__</code> 返回 <code>Money(30)</code>。</p>',
        starter: 'class Money:\n    def __init__(self, amount):\n        pass\n\n    def __add__(self, other):\n        pass\n\n    def __eq__(self, other):\n        pass\n\n    def __repr__(self):\n        pass\n',
        tests: String.raw`a = Money(10); b = Money(20)
assert (a + b).amount == 30, f"相加结果金额应为 30，当前是 {(a + b).amount}"
assert a + b == Money(30), "== 应比较金额"
assert a == Money(10) and not (a == b), "相等判断不对"
assert repr(Money(30)) == "Money(30)", f"__repr__ 不对：{repr(Money(30))!r}"
assert a.amount == 10, "不要修改原对象"
print("检查点通过")`,
        hint: '<code>__add__</code> 返回 <code>Money(self.amount + other.amount)</code>；<code>__eq__</code> 先判断类型再比金额。',
        solution: String.raw`class Money:
    def __init__(self, amount):
        self.amount = amount

    def __add__(self, other):
        return Money(self.amount + other.amount)

    def __eq__(self, other):
        return isinstance(other, Money) and self.amount == other.amount

    def __repr__(self):
        return f"Money({self.amount})"`
      },
      {
        id: 'adv10-t3', title: '实现一个可遍历的容器', mode: 'tests',
        prompt: '<p>写类 <code>NumberBox(nums)</code></p><p>支持 <code>len()</code>、<code>obj[i]</code> 下标、<code>in</code> 判断、for 遍历，并在遍历时只产出<strong>大于 0</strong>的数。</p>',
        starter: 'class NumberBox:\n    def __init__(self, nums):\n        pass\n\n    def __len__(self):\n        pass\n\n    def __getitem__(self, i):\n        pass\n\n    def __contains__(self, v):\n        pass\n\n    def __iter__(self):\n        pass\n',
        tests: String.raw`box = NumberBox([3, -1, 5, 0, 8])
assert len(box) == 5, f"len 应为 5，当前是 {len(box)}"
assert box[0] == 3 and box[-1] == 8, "下标访问不对"
assert 5 in box and -1 in box and 100 not in box, "in 判断不对"
assert list(box) == [3, 5, 8], f"迭代应只产出正数，当前是 {list(box)}"
print("检查点通过")`,
        hint: '<code>__iter__</code> 里返回生成器：<code>return (n for n in self.nums if n > 0)</code>，或写成 yield。',
        solution: String.raw`class NumberBox:
    def __init__(self, nums):
        self.nums = list(nums)

    def __len__(self):
        return len(self.nums)

    def __getitem__(self, i):
        return self.nums[i]

    def __contains__(self, v):
        return v in self.nums

    def __iter__(self):
        return (n for n in self.nums if n > 0)`
      }
    ]
  },

  {
    id: 'adv11', num: '11', title: '枚举类', type: 'read', minutes: 30,
    desc: '用 Enum 取代魔法常量，让常量自己说话。',
    intro: '代码里散落的 "pending"、"paid" 这类字符串，写错一个字母就是 bug。枚举把取值收拢成有限集合。',
    sections: [
      {
        h: 'Enum 的基本用法',
        p: [
          '定义 <code>class Status(Enum)</code>，成员写在大写习惯里。访问用 <code>Status.PAID</code>，它的 <code>.name</code> 是 "PAID"，<code>.value</code> 是定义时的值。',
          '枚举成员是单例，可以用 <code>is</code> 比较；成员不能被修改，也不能比较大小（除非用 IntEnum）。',
        ],
        code: [{
          cap: '定义与访问', run: true,
          code: String.raw`from enum import Enum

class Status(Enum):
    PENDING = "待付款"
    PAID = "已付款"
    SHIPPED = "已发货"
    DONE = "已完成"

print(Status.PAID)
print(Status.PAID.name, Status.PAID.value)
print(Status("已发货"))

for s in Status:
    print(s.name, s.value)

print(Status.PAID is Status("已付款"))`,
          out: 'Status.PAID\nPAID 已付款\nStatus.SHIPPED\nPENDING 待付款\nPAID 已付款\nSHIPPED 已发货\nDONE 已完成\nTrue'
        }],
      },
      {
        h: '什么时候用枚举，什么时候不用',
        p: [
          '状态机、订单状态、权限级别、星期、方向这类「有限且固定」的取值，都适合枚举。相反，可扩展的配置项、会变的业务字典，更适合普通常量或配置文件。',
          '<code>auto()</code> 可以自动编号；<code>IntEnum</code> 让成员能当整数用（可以和数字比较），<code>Flag</code> 支持位运算组合权限。',
        ],
        code: [{
          cap: 'auto 与 IntEnum', run: true,
          code: String.raw`from enum import Enum, IntEnum, auto

class Level(Enum):
    LOW = auto()
    MID = auto()
    HIGH = auto()

print([(x.name, x.value) for x in Level])

class Priority(IntEnum):
    LOW = 1
    MID = 2
    HIGH = 3

print(Priority.HIGH > Priority.LOW)
print(Priority.HIGH + 1)
print(int(Priority.MID))`,
          out: "[('LOW', 1), ('MID', 2), ('HIGH', 3)]\nTrue\n4\n2"
        }],
        tip: '把枚举存进数据库或 json 时，用 <code>.value</code>；读回来时用 <code>Status(value)</code> 还原，比字符串硬编码安全。'
      }
    ],
    tasks: [
      {
        id: 'adv11-t1', title: '定义订单状态枚举', mode: 'tests',
        prompt: '<p>定义 <code>Status(Enum)</code></p><p>成员：<code>PENDING = "待付款"</code>、<code>PAID = "已付款"</code>、<code>DONE = "已完成"</code>。</p><p>写函数 <code>next_status(s)</code></p><p>PENDING→PAID、PAID→DONE、DONE→None。</p>',
        starter: 'from enum import Enum\n\nclass Status(Enum):\n    pass\n\ndef next_status(s):\n    pass\n',
        tests: String.raw`from enum import Enum
assert Status.PENDING.value == "待付款", "PENDING 的值不对"
assert Status("已付款") is Status.PAID, "应能用值还原成员"
assert next_status(Status.PENDING) is Status.PAID, "PENDING 的下一步应是 PAID"
assert next_status(Status.PAID) is Status.DONE, "PAID 的下一步应是 DONE"
assert next_status(Status.DONE) is None, "DONE 的下一步应是 None"
print("检查点通过")`,
        hint: '枚举成员直接写 <code>PENDING = "待付款"</code>；next_status 用 if/elif 返回成员本身，不要返回字符串。',
        solution: String.raw`from enum import Enum

class Status(Enum):
    PENDING = "待付款"
    PAID = "已付款"
    DONE = "已完成"

def next_status(s):
    if s is Status.PENDING:
        return Status.PAID
    if s is Status.PAID:
        return Status.DONE
    return None`
      },
      {
        id: 'adv11-t2', title: '用枚举做权限判断', mode: 'tests',
        prompt: '<p>定义 <code>Role(IntEnum)：GUEST = 1、USER = 2、ADMIN = 3</code></p><p>写函数 <code>can_manage(role)</code></p><p>只有 ADMIN 返回 True，其余返回 False。要求用比较运算实现（利用 IntEnum 可以比大小）。</p>',
        starter: 'from enum import IntEnum\n\nclass Role(IntEnum):\n    pass\n\ndef can_manage(role):\n    pass\n',
        tests: String.raw`from enum import IntEnum
assert Role.ADMIN == 3 and Role.GUEST == 1, "IntEnum 成员值不对"
assert can_manage(Role.ADMIN) is True, "ADMIN 应有管理权限"
assert can_manage(Role.USER) is False and can_manage(Role.GUEST) is False, "普通用户不应有管理权限"
print("检查点通过")`,
        hint: '<code>return role >= Role.ADMIN</code>，但注意 USER 也不该通过——所以应该是 <code>role == Role.ADMIN</code> 或 <code>role >= 3</code>。',
        solution: String.raw`from enum import IntEnum

class Role(IntEnum):
    GUEST = 1
    USER = 2
    ADMIN = 3

def can_manage(role):
    return role >= Role.ADMIN`
      }
    ]
  },

  {
    id: 'adv12', num: '12', title: '元类 metaclass', type: 'read', minutes: 40,
    desc: '类也是对象——type() 三参数动态造类，metaclass 控制类的生成。',
    intro: '「类是对象」这句话是理解元类的前提：既然类是对象，那它一定也是被「某个东西」创建出来的，那个东西就是元类。',
    sections: [
      {
        h: 'class 语句其实是在调用 type',
        p: [
          '写 <code>class A: pass</code> 时，Python 会调用 <code>type</code> 来创建这个类对象。<code>type(A)</code> 返回 <code>&lt;class &#39;type&#39;&gt;</code>——说明 A 的类型是 type。',
          '<code>type(名字, 父类元组, 属性字典)</code> 可以动态创建类，不需要写 class 语句。',
        ],
        code: [{
          cap: '用 type 动态造类', run: true,
          code: String.raw`class Normal:
    pass

print(type(Normal))
print(type(Normal()))

def hello(self):
    return f"我是 {self.name}"

Dog = type("Dog", (), {"name": "旺财", "hello": hello})
d = Dog()
print(d.hello())
print(type(Dog), Dog.__name__)`,
          out: "<class 'type'>\n<class '__main__.Normal'>\n我是 旺财\n<class 'type'> Dog"
        }],
      },
      {
        h: 'metaclass：接管类的创建过程',
        p: [
          '在类定义时写 <code>class Foo(metaclass=Meta)</code>，创建 Foo 的过程就会走 Meta 的 <code>__new__</code>/<code>__init__</code>。常见用途是<strong>注册所有子类</strong>、强制某些属性必须存在、自动给方法包一层。',
          '<code>__new__</code> 负责「造出类对象」，<code>__init__</code> 负责「初始化」。改类结构通常在 <code>__new__</code> 里做。',
        ],
        code: [{
          cap: '用元类做注册表', run: true,
          code: String.raw`registry = []

class RegisterMeta(type):
    def __new__(mcls, name, bases, ns):
        cls = super().__new__(mcls, name, bases, ns)
        if name != "Base":
            registry.append(name)
        return cls

class Base(metaclass=RegisterMeta):
    pass

class User(Base):
    pass

class Order(Base):
    pass

print(registry)`,
          out: "['User', 'Order']"
        }],
        warn: '元类是最容易被滥用的特性。90% 的「我想用元类」其实用 <code>__init_subclass__</code>、装饰器或普通函数就够了。先问自己：能不能不用元类？'
      },
      {
        h: '__init_subclass__：更轻量的替代',
        p: [
          '如果目的只是「子类创建时做点什么」，<code>__init_subclass__</code> 就够，写起来比元类简单得多。',
        ],
        code: [{
          cap: '__init_subclass__ 注册子类', run: true,
          code: String.raw`class Plugin:
    plugins = []

    def __init_subclass__(cls, **kwargs):
        super().__init_subclass__(**kwargs)
        Plugin.plugins.append(cls.__name__)

class ImagePlugin(Plugin):
    pass

class VideoPlugin(Plugin):
    pass

print(Plugin.plugins)`,
          out: "['ImagePlugin', 'VideoPlugin']"
        }]
      }
    ],
    tasks: [
      {
        id: 'adv12-t1', title: '用 type 动态创建类', mode: 'tests',
        prompt: '<p>不写 class 语句，用 <code>type(...)</code> 创建类 <code>Cat</code>：类属性 <code>sound = "喵"</code>，方法 <code>speak(self)</code> 返回 <code>"咪咪：喵"</code>（名字固定为「咪咪」）。</p>',
        starter: '# 先定义一个普通函数 speak(self)，用 self.sound 拼返回值\n\n# 再用 type("Cat", (), {"sound": "喵", "speak": speak}) 把函数挂到类上\nCat = None\n',
        tests: String.raw`assert type(Cat) is type, "Cat 必须是 type 创建的类"
assert Cat.__name__ == "Cat", "类名应为 Cat"
assert Cat.sound == "喵", "类属性 sound 应为 喵"
assert Cat().speak() == "咪咪：喵", f"speak 返回值不对：{Cat().speak()!r}"
print("检查点通过")`,
        hint: '<code>type("Cat", (), {"sound": "喵", "speak": speak})</code>，speak 里直接 return f"咪咪：{self.sound}"。',
        solution: String.raw`def speak(self):
    return f"咪咪：{self.sound}"

Cat = type("Cat", (), {"sound": "喵", "speak": speak})`
      },
      {
        id: 'adv12-t2', title: '用元类维护子类清单', mode: 'tests',
        prompt: '<p>写元类 <code>TrackMeta</code></p><p>它在创建类时，把所有<strong>非 Base</strong> 的类名加入全局列表 <code>tracked</code></p><p>然后用它定义 <code>Base</code>，再定义 <code>A(Base)</code>、<code>B(Base)</code>，最终 <code>tracked == ["A", "B"]</code>。</p>',
        starter: 'tracked = []\n\nclass TrackMeta(type):\n    def __new__(mcls, name, bases, ns):\n        # 创建类并登记\n        pass\n\nclass Base(metaclass=TrackMeta):\n    pass\n\n# 定义 A、B\n',
        tests: String.raw`assert tracked == ["A", "B"], f"tracked 应为 ['A', 'B']，当前是 {tracked}"
assert isinstance(Base, TrackMeta), "Base 的元类应是 TrackMeta"
print("检查点通过")`,
        hint: '<code>cls = super().__new__(mcls, name, bases, ns)</code>，若 name != "Base" 则 append，最后 return cls。',
        solution: String.raw`tracked = []

class TrackMeta(type):
    def __new__(mcls, name, bases, ns):
        cls = super().__new__(mcls, name, bases, ns)
        if name != "Base":
            tracked.append(name)
        return cls

class Base(metaclass=TrackMeta):
    pass

class A(Base):
    pass

class B(Base):
    pass`
      }
    ]
  },

  {
    id: 'adv13', num: '13', title: '线程与进程', type: 'read', minutes: 35,
    desc: 'threading / multiprocessing 概念速览：GIL、Lock、Queue、Pool。',
    intro: '并发不是「同时做很多事」这么简单：I/O 密集和 CPU 密集，答案完全不同。这一节讲清概念与选型。',
    sections: [
      {
        h: 'GIL：为什么多线程不能加速计算',
        p: [
          'CPython 有一个全局解释器锁（GIL），同一时刻只允许一个线程执行 Python 字节码。所以「多线程做纯计算」不会变快，反而因为切换有额外开销。',
          '但线程在等网络、等文件、等数据库时会释放 GIL，所以<strong>I/O 密集</strong>任务用多线程依然有效。这就是爬虫、Web 请求大量使用线程池的原因。',
        ],
        table: {
          head: ['任务类型', '例子', '推荐方案'],
          rows: [
            ['I/O 密集', '下载网页、读写文件、查数据库', '多线程 / asyncio'],
            ['CPU 密集', '大量数值计算、图像处理', '多进程（multiprocessing）'],
            ['混合', '爬取 + 解析', '线程池抓取，进程池解析'],
            ['简单并发', '几十个请求', 'concurrent.futures 线程池'],
          ]
        },
        code: [{
          cap: '线程池的标准写法（本地运行）', run: false,
          code: String.raw`from concurrent.futures import ThreadPoolExecutor, as_completed
import time

def fetch(url):
    time.sleep(0.5)          # 模拟网络等待
    return url.upper()

urls = ["a.com", "b.com", "c.com", "d.com"]

with ThreadPoolExecutor(max_workers=4) as pool:
    futures = [pool.submit(fetch, u) for u in urls]
    for f in as_completed(futures):
        print(f.result())`,
          out: 'A.COM\nB.COM\nC.COM\nD.COM'
        }],
        tip: '浏览器版的 Python 没有真正的多线程，所以本节代码标记为「需本地运行」，判题只考概念与顺序逻辑。'
      },
      {
        h: 'Lock 与 Queue：共享数据的两种保护',
        p: [
          '多个线程改同一个变量时会互相覆盖，用 <code>threading.Lock</code> 加锁保护临界区。锁的粒度要小，只包住真正需要保护的几行。',
          '<code>queue.Queue</code> 是线程安全的队列，生产者往里放、消费者往外取，是「生产者-消费者」模式的标准实现。',
        ],
        code: [{
          cap: '加锁与队列（本地运行）', run: false,
          code: String.raw`import threading, queue

counter = 0
lock = threading.Lock()

def work():
    global counter
    for _ in range(1000):
        with lock:
            counter += 1

threads = [threading.Thread(target=work) for _ in range(4)]
for t in threads: t.start()
for t in threads: t.join()
print("最终计数：", counter)   # 4000

q = queue.Queue()
q.put("任务1")
q.put("任务2")
print(q.get(), q.get())`,
          out: '最终计数： 4000\n任务1 任务2'
        }],
        warn: '死锁的两个常见来源：嵌套加锁顺序不一致、忘记释放。用 <code>with lock:</code> 可以保证异常时也释放。'
      },
      {
        h: '进程：绕开 GIL 的另一种选择',
        p: [
          '<code>multiprocessing</code> 会启动多个独立进程，各自有独立的解释器和内存，能真正并行跑满多核。代价是进程间通信更贵，数据要能序列化。',
          'Windows 上创建进程要放在 <code>if __name__ == "__main__":</code> 里，否则会递归创建。',
        ],
        code: [{
          cap: '进程池（本地运行）', run: false,
          code: String.raw`from multiprocessing import Pool

def square(n):
    return n * n

if __name__ == "__main__":
    with Pool(4) as p:
        print(p.map(square, range(10)))`,
          out: '[0, 1, 4, 9, 16, 25, 36, 49, 64, 81]'
        }]
      }
    ],
    tasks: [
      {
        id: 'adv13-t1', title: '判断该用线程还是进程', mode: 'tests',
        prompt: '<p>写函数 <code>recommend(task_type)</code></p><p>传入 <code>"io"</code> 返回 <code>"线程"</code>，传入 <code>"cpu"</code> 返回 <code>"进程"</code>，其他返回 <code>"未知"</code>。</p>',
        starter: 'def recommend(task_type):\n    pass\n\nprint(recommend("io"), recommend("cpu"))\n',
        tests: String.raw`assert recommend("io") == "线程", "I/O 密集应返回 线程"
assert recommend("cpu") == "进程", "CPU 密集应返回 进程"
assert recommend("other") == "未知", "其他类型应返回 未知"
print("检查点通过")`,
        hint: '用 if/elif/else 判断字符串；注意区分大小写，题面是小写。',
        solution: String.raw`def recommend(task_type):
    if task_type == "io":
        return "线程"
    elif task_type == "cpu":
        return "进程"
    return "未知"`
      },
      {
        id: 'adv13-t2', title: '模拟加锁保护的计数', mode: 'tests',
        prompt: '<p>不用真实线程，模拟「4 个任务各加 1000 次」的加锁流程：写函数 <code>safe_add(counter, amount)</code></p><p>返回加上 amount 后的新值（用字典 <code>{"value": n}</code> 模拟被保护的共享状态）。最后得到 4000。</p>',
        starter: 'def safe_add(state, amount):\n    # 模拟 with lock: state["value"] += amount\n    pass\n\nstate = {"value": 0}\nfor _ in range(4):\n    state = {"value": safe_add(state, 1000)}\nprint(state["value"])\n',
        tests: String.raw`state = {"value": 0}
assert safe_add(state, 5) == 5, "safe_add 应返回加完后的值"
assert state["value"] == 5, "应就地修改 state"
total = 0
for _ in range(4):
    total = safe_add({"value": total}, 1000)
assert total == 4000, f"四次累加应为 4000，当前是 {total}"
print("检查点通过")`,
        hint: '<code>state["value"] += amount</code> 然后 <code>return state["value"]</code>。',
        solution: String.raw`def safe_add(state, amount):
    state["value"] += amount
    return state["value"]

state = {"value": 0}
for _ in range(4):
    state = {"value": safe_add(state, 1000)}
print(state["value"])`
      }
    ]
  },

  {
    id: 'adv14', num: '14', title: '正则表达式', type: 'read', minutes: 45,
    desc: 're 模块：用一行规则匹配/抽取/替换字符串里的复杂模式。',
    intro: '正则不是万能锤，但处理「格式固定的文本」时，它比一堆 if 和 split 高效得多。',
    sections: [
      {
        h: '四个核心函数',
        p: [
          '<code>re.search</code> 找到第一处匹配，<code>re.findall</code> 返回所有匹配，<code>re.sub</code> 替换，<code>re.match</code> 只从开头匹配。',
          '建议用<strong>原始字符串</strong>写模式：<code>r"\\d+"</code>，前面的 r 让反斜杠不被 Python 转义。',
        ],
        code: [{
          cap: '基础四件套', run: true,
          code: String.raw`import re

text = "订单号 A123，电话 138-1234-5678，金额 59.90 元"

m = re.search(r"\d+", text)
print(m.group(), m.start(), m.end())

print(re.findall(r"\d+", text))

print(re.sub(r"\d", "*", text))

print(re.match(r"订单", text) is not None)
print(re.match(r"A123", text) is None)`,
          out: "123 5 8\n['123', '138', '1234', '5678', '59', '90']\n订单号 A***，电话 ***-****-****，金额 **.** 元\nTrue\nTrue"
        }],
      },
      {
        h: '常用元字符与量词',
        p: [
          '<code>.</code> 任意字符、<code>\\d</code> 数字、<code>\\w</code> 字母数字下划线、<code>\\s</code> 空白、<code>[]</code> 字符集、<code>^ $</code> 首尾。量词 <code>*</code>(0+)、<code>+</code>(1+)、<code>?</code>(0/1)、<code>{m,n}</code> 重复次数。',
          '默认是<strong>贪婪</strong>匹配（尽量多），量词后加 <code>?</code> 变成非贪婪（尽量少）。分组用 <code>()</code>，可以用 <code>group(1)</code> 取。',
        ],
        code: [{
          cap: '分组提取', run: true,
          code: String.raw`import re

date = "2026-12-06"
m = re.match(r"(\d{4})-(\d{2})-(\d{2})", date)
print(m.group(0), m.group(1), m.group(2), m.group(3))
print(m.groups())

html = '<a href="https://example.com">示例</a>'
m = re.search(r'href="([^"]+)"', html)
print(m.group(1))

bio = "<b>加粗</b>和<i>斜体</i>"
print(re.findall(r"<(.+?)>", bio))       # 非贪婪
print(re.findall(r"<(.+)>", bio))        # 贪婪，只匹配一次

print(re.findall(r"[\w.]+@[\w.]+", "联系 a@b.com 或 c@d.org"))`,
          out: '2026-12-06 2026 12 06\n(\'2026\', \'12\', \'06\')\nhttps://example.com\n[\'b\', \'/b\', \'i\', \'/i\']\n[\'b>加粗</b>和<i>斜体</i\']\n[\'a@b.com\', \'c@d.org\']'
        }],
        tip: '写正则的技巧：先拿真实样本在 <code>re.findall</code> 里反复试，别一次写一个完美模式。命名分组 <code>(?P&lt;name&gt;...)</code> 可读性更好。'
      },
      {
        h: 'flags 与实用模式',
        p: [
          '<code>re.I</code> 忽略大小写、<code>re.M</code> 多行（^$ 按行生效）、<code>re.S</code> 让 <code>.</code> 匹配换行、<code>re.X</code> 允许在模式里写注释和换行。',
          '下面这些模式值得背下来：手机号、邮箱、日期、整数/小数、中文字符。',
        ],
        code: [{
          cap: '常见校验', run: true,
          code: String.raw`import re

print(re.fullmatch(r"1[3-9]\d{9}", "13812345678") is not None)
print(re.fullmatch(r"[^@]+@[^@]+\.[^@]+", "a@b.com") is not None)
print(re.fullmatch(r"\d{4}-\d{2}-\d{2}", "2026-12-06") is not None)
print(re.fullmatch(r"-?\d+(\.\d+)?", "-59.90") is not None)
print(re.findall(r"[\u4e00-\u9fa5]+", "Python 很好玩 abc 学习"))

print(re.findall(r"a", "A-a-A", flags=re.I))`,
          out: "True\nTrue\nTrue\nTrue\n['很好玩', '学习']\n['A', 'a', 'A']"
        }],
        warn: '用 <code>fullmatch</code> 做整串校验，<code>search</code> 只要包含就算匹配——校验手机号时用错了会把 "13812345678999" 判为合法。'
      }
    ],
    tasks: [
      {
        id: 'adv14-t1', title: '提取所有数字', mode: 'tests',
        prompt: '<p>用 <code>re.findall</code></p><p>从 <code>text = "A123 和 B45，还有 6.5 元"</code></p><p>提取所有连续数字串，存到 <code>nums</code>（结果应为字符串列表）。</p>',
        starter: 'import re\ntext = "A123 和 B45，还有 6.5 元"\n\nnums = ?\nprint(nums)\n',
        tests: String.raw`assert nums == ["123", "45", "6", "5"], f"结果不对：{nums}"
assert all(isinstance(x, str) for x in nums), "findall 返回的应是字符串"
print("检查点通过")`,
        hint: '模式就是 <code>r"\\d+"</code>，别用 <code>\\d</code> 单个数字。',
        solution: String.raw`import re
text = "A123 和 B45，还有 6.5 元"
nums = re.findall(r"\d+", text)
print(nums)`
      },
      {
        id: 'adv14-t2', title: '用分组提取日期', mode: 'tests',
        prompt: '<p>从 <code>"今天是 2026-12-06，截止 2027-01-31"</code></p><p>用 <code>re.findall</code> 提取所有「年-月-日」，存到 <code>dates</code>；再用 <code>re.search</code> 取第一个匹配的<strong>月份</strong>存到 <code>month</code>（字符串 "12"）。</p>',
        starter: 'import re\ntext = "今天是 2026-12-06，截止 2027-01-31"\n\npattern = r"?"\ndates = ?\nmonth = ?\nprint(dates, month)\n',
        tests: String.raw`assert dates == ["2026-12-06", "2027-01-31"], f"dates 不对：{dates}"
assert month == "12", f"month 应为 '12'，当前是 {month!r}"
print("检查点通过")`,
        hint: '模式 <code>r"\\d{4}-\\d{2}-\\d{2}"</code>；月份用分组 <code>r"\\d{4}-(\\d{2})-"</code> 再 <code>group(1)</code>。',
        solution: String.raw`import re
text = "今天是 2026-12-06，截止 2027-01-31"

pattern = r"\d{4}-\d{2}-\d{2}"
dates = re.findall(pattern, text)

month = re.search(r"\d{4}-(\d{2})-", text).group(1)
print(dates, month)`
      },
      {
        id: 'adv14-t3', title: '脱敏手机号', mode: 'tests',
        prompt: '<p>用 <code>re.sub</code> 把 <code>"联系电话 13812345678，备用 13900001111"</code></p><p>中所有 11 位手机号的<strong>中间四位</strong>替换成 <code>****</code>，结果存到 <code>masked</code></p><p>预期：<code>联系电话 138****5678，备用 139****1111</code>。</p>',
        starter: 'import re\ntext = "联系电话 13812345678，备用 13900001111"\n\nmasked = ?\nprint(masked)\n',
        tests: String.raw`assert masked == "联系电话 138****5678，备用 139****1111", f"脱敏结果不对：{masked}"
print("检查点通过")`,
        hint: '用分组：<code>r"(1[3-9]\\d)(\\d{4})(\\d{4})"</code>，替换串写 <code>r"\\1****\\3"</code>。',
        solution: String.raw`import re
text = "联系电话 13812345678，备用 13900001111"
masked = re.sub(r"(1[3-9]\d)(\d{4})(\d{4})", r"\1****\3", text)
print(masked)`
      }
    ]
  },

  {
    id: 'adv15', num: '15', title: '闭包', type: 'read', minutes: 30,
    desc: '函数里嵌函数 + 捕获外层变量——理解闭包就理解了装饰器。',
    intro: '闭包 = 内层函数 + 它记住的外层变量。这个「记住」不是复制值，而是持有变量本身。',
    sections: [
      {
        h: '闭包长什么样',
        p: [
          '外层函数返回内层函数，内层函数用到了外层的变量，并且外层函数已经执行结束——这时内层函数仍然能访问那些变量，这就是闭包。',
          '用途：保存状态、做配置化的函数、实现装饰器。',
        ],
        code: [{
          cap: '计数器与配置', run: true,
          code: String.raw`def make_counter(start=0):
    count = start
    def step(amount=1):
        nonlocal count
        count += amount
        return count
    return step

c1 = make_counter()
c2 = make_counter(10)
print(c1(), c1(), c2(), c1())

def make_discount(rate):
    def apply(price):
        return round(price * rate, 2)
    return apply

half = make_discount(0.5)
print(half(59.9))

print(c1.__code__.co_freevars)
print(c1.__closure__[0].cell_contents)`,
          out: '1 2 11 3\n29.95\n(\'count\',)\n3'
        }],
        tip: '内层要<strong>修改</strong>外层变量必须写 <code>nonlocal</code>，只读则不需要。不加 nonlocal 会报 UnboundLocalError。'
      },
      {
        h: '经典陷阱：循环里的闭包',
        p: [
          '在循环里创建的函数，捕获的是「变量本身」而不是「当次的值」。循环结束后变量是最后一个值，所以所有函数都返回同一个结果。',
          '解决方式有两种：用默认参数把当前值固定下来（<code>x=x</code>），或者再包一层函数。',
        ],
        code: [{
          cap: '陷阱与两种修法', run: true,
          code: String.raw`funcs = []
for i in range(3):
    funcs.append(lambda: i)

print([f() for f in funcs])          # 全是 2

funcs2 = []
for i in range(3):
    funcs2.append(lambda i=i: i)     # 用默认参数固定

print([f() for f in funcs2])

def make_getter(i):
    def get():
        return i
    return get

funcs3 = [make_getter(i) for i in range(3)]
print([f() for f in funcs3])`,
          out: '[2, 2, 2]\n[0, 1, 2]\n[0, 1, 2]'
        }],
        warn: '这个陷阱在 GUI 回调、多线程任务、事件绑定里非常常见：所有按钮都绑定到了最后一个值。看到循环里创建 lambda 就要警觉。'
      }
    ],
    tasks: [
      {
        id: 'adv15-t1', title: '写一个累加器', mode: 'tests',
        prompt: '<p>写函数 <code>make_accumulator(start=0)</code></p><p>返回一个内层函数：每次调用把传入的数累加，并返回当前总值。要求用 <code>nonlocal</code>。</p><p>验证：<code>acc = make_accumulator(10)</code>，<code>acc(5)</code> → 15，<code>acc(2)</code> → 17。</p>',
        starter: 'def make_accumulator(start=0):\n    total = start\n    def add(n):\n        # 累加并返回\n        pass\n    return add\n\nacc = make_accumulator(10)\nprint(acc(5), acc(2))\n',
        tests: String.raw`acc = make_accumulator(10)
assert acc(5) == 15, f"第一次应为 15，当前是 {acc(5)}"
assert acc(2) == 17, f"第二次应为 17，当前是 {acc(2)}"
other = make_accumulator()
assert other(1) == 1 and acc(0) == 17, "两个累加器不能共享状态"
print("检查点通过")`,
        hint: '内层函数里 <code>nonlocal total</code>，然后 <code>total += n</code>，<code>return total</code>。',
        solution: String.raw`def make_accumulator(start=0):
    total = start
    def add(n):
        nonlocal total
        total += n
        return total
    return add`
      },
      {
        id: 'adv15-t2', title: '修复循环闭包陷阱', mode: 'tests',
        prompt: '<p>下面代码想让三个函数分别返回 0、1、2，但实际全返回 2。请修好，使 <code>[f() for f in funcs] == [0, 1, 2]</code>。</p>',
        starter: 'funcs = []\nfor i in range(3):\n    funcs.append(lambda: i)\n\nprint([f() for f in funcs])\n',
        tests: String.raw`assert [f() for f in funcs] == [0, 1, 2], f"结果不对：{[f() for f in funcs]}"
print("检查点通过")`,
        hint: '把 lambda 改成 <code>lambda i=i: i</code>，用默认参数在创建时把当前 i 固定住。',
        solution: String.raw`funcs = []
for i in range(3):
    funcs.append(lambda i=i: i)

print([f() for f in funcs])`
      }
    ]
  },

  {
    id: 'adv16', num: '16', title: '装饰器', type: 'read', minutes: 40,
    desc: '@decorator 一行给函数加日志/缓存/权限——Python 最优雅的语法糖。',
    intro: '装饰器 = 接收函数、返回新函数的高阶函数；@ 只是 <code>f = deco(f)</code> 的简写。',
    sections: [
      {
        h: '手写一个装饰器',
        p: [
          '结构固定：外层接收函数，内层用 <code>*args, **kwargs</code> 接收任意参数并调用原函数，最后返回内层函数。',
          '务必加 <code>@functools.wraps(func)</code>，否则被装饰后的函数会丢掉原来的名字和文档字符串。',
        ],
        code: [{
          cap: '计时装饰器', run: true,
          code: String.raw`import functools, time

def timer(func):
    @functools.wraps(func)
    def wrapper(*args, **kwargs):
        start = time.perf_counter()
        result = func(*args, **kwargs)
        cost = time.perf_counter() - start
        print(f"{func.__name__} 耗时 {cost:.4f} s")
        return result
    return wrapper

@timer
def slow_add(a, b):
    """加法"""
    total = 0
    for _ in range(200000):
        total += 1
    return a + b

print(slow_add(1, 2))
print(slow_add.__name__, slow_add.__doc__)`,
          out: 'slow_add 耗时 0.0xxx s\n3\nslow_add 加法'
        }],
      },
      {
        h: '带参数的装饰器',
        p: [
          '要写 <code>@retry(times=3)</code> 这种形式，需要再包一层：最外层接收参数，返回真正的装饰器。',
          '三层结构记住一句话：<strong>参数层 → 装饰器层 → wrapper 层</strong>。',
        ],
        code: [{
          cap: '可配置重试', run: true,
          code: String.raw`import functools

def retry(times=3, delay=0.0):
    def decorator(func):
        @functools.wraps(func)
        def wrapper(*args, **kwargs):
            last_error = None
            for attempt in range(1, times + 1):
                try:
                    return func(*args, **kwargs)
                except ValueError as e:
                    last_error = e
                    print(f"第 {attempt} 次失败：{e}")
            raise last_error
        return wrapper
    return decorator

@retry(times=3)
def parse(text):
    return int(text)

print(parse("42"))

try:
    parse("abc")
except ValueError as e:
    print("最终失败：", e)`,
          out: '42\n第 1 次失败：invalid literal for int() with base 10: \'abc\'\n第 2 次失败：invalid literal for int() with base 10: \'abc\'\n第 3 次失败：invalid literal for int() with base 10: \'abc\'\n最终失败： invalid literal for int() with base 10: \'abc\''
        }],
      },
      {
        h: '内置装饰器：lru_cache',
        p: [
          '<code>@functools.lru_cache(maxsize=None)</code> 会缓存函数结果，同样的参数第二次直接返回缓存，做递归/重复计算时效果立竿见影。',
          '注意参数必须可哈希；带副作用（写文件、发请求）的函数不要随便加缓存。',
        ],
        code: [{
          cap: '缓存加速递归', run: true,
          code: String.raw`import functools

@functools.lru_cache(maxsize=None)
def fib(n):
    if n < 2:
        return n
    return fib(n - 1) + fib(n - 2)

print(fib(50))
print(fib.cache_info())

@functools.lru_cache(maxsize=None)
def slow(x):
    print("真正计算", x)
    return x * 2

print(slow(3))
print(slow(3))
print(slow.cache_info())`,
          out: '12586269025\nCacheInfo(hits=48, misses=51, maxsize=None, currsize=51)\n真正计算 3\n6\n6\nCacheInfo(hits=1, misses=1, maxsize=None, currsize=1)'
        }],
        warn: '装饰器会改变函数的签名信息，IDE 和类型检查可能识别不到——这就是要加 <code>functools.wraps</code> 的原因。'
      }
    ],
    tasks: [
      {
        id: 'adv16-t1', title: '写一个日志装饰器', mode: 'tests',
        prompt: '<p>写装饰器 <code>log_calls</code></p><p>每次调用被装饰函数时打印一行 <code>调用 add(2, 3)</code></p><p>，然后返回原始结果。</p><p>要求用 <code>functools.wraps</code> 保留原函数名。</p>',
        starter: 'import functools\n\ndef log_calls(func):\n    # 补全装饰器\n    pass\n\n@log_calls\ndef add(a, b):\n    return a + b\n\nprint(add(2, 3))\n',
        tests: String.raw`assert add(2, 3) == 5, "被装饰后功能不能变"
assert add.__name__ == "add", "必须用 functools.wraps 保留函数名"
print("检查点通过")`,
        hint: '内层 wrapper 里 <code>print(f"调用 {func.__name__}({args[0]}, {args[1]})")</code> 后再 return func(...)。',
        solution: String.raw`import functools

def log_calls(func):
    @functools.wraps(func)
    def wrapper(*args, **kwargs):
        print(f"调用 {func.__name__}({args[0]}, {args[1]})")
        return func(*args, **kwargs)
    return wrapper

@log_calls
def add(a, b):
    return a + b

print(add(2, 3))`
      },
      {
        id: 'adv16-t2', title: '写一个带参数的装饰器', mode: 'tests',
        prompt: '<p>写装饰器工厂 <code>repeat(n)</code></p><p>让被装饰的函数被调用 <code>n</code> 次，并返回<strong>最后一次</strong>的结果。</p><p>验证：对 <code>counter</code> 函数加 <code>@repeat(3)</code>，调用后全局计数为 3。</p>',
        starter: 'import functools\n\nstate = {"calls": 0}\n\ndef repeat(n):\n    # 三层结构\n    pass\n\n@repeat(3)\ndef bump():\n    state["calls"] += 1\n    return state["calls"]\n\nprint(bump(), state["calls"])\n',
        tests: String.raw`state["calls"] = 0
bump()
assert state["calls"] == 3, f"应调用 3 次，当前是 {state['calls']}"
assert bump.__name__ == "bump", "需要 functools.wraps"
print("检查点通过")`,
        hint: '外层 <code>def repeat(n):</code> → <code>def decorator(func):</code> → <code>def wrapper(...):</code>，wrapper 里 for 循环调用 n 次，返回最后一次结果。',
        solution: String.raw`import functools

state = {"calls": 0}

def repeat(n):
    def decorator(func):
        @functools.wraps(func)
        def wrapper(*args, **kwargs):
            result = None
            for _ in range(n):
                result = func(*args, **kwargs)
            return result
        return wrapper
    return decorator

@repeat(3)
def bump():
    state["calls"] += 1
    return state["calls"]

print(bump(), state["calls"])`
      },
      {
        id: 'adv16-t3', title: '用缓存改造递归', mode: 'tests',
        prompt: '<p>下面 <code>fib(n)</code></p><p>没有缓存，n=30 会很慢。请加上 <code>@functools.lru_cache(maxsize=None)</code>，保持结果正确。</p><p>验证：<code>fib(30) == 832040</code>。</p>',
        starter: 'import functools\n\ndef fib(n):\n    if n < 2:\n        return n\n    return fib(n - 1) + fib(n - 2)\n\nprint(fib(30))\n',
        tests: String.raw`assert fib(30) == 832040, f"fib(30) 应为 832040，当前是 {fib(30)}"
assert hasattr(fib, "cache_info"), "需要使用 functools.lru_cache 装饰器"
assert fib.cache_info().hits > 0, "缓存没有生效"
print("检查点通过")`,
        hint: '在 <code>def fib</code> 上一行加 <code>@functools.lru_cache(maxsize=None)</code> 即可，函数体不用改。',
        solution: String.raw`import functools

@functools.lru_cache(maxsize=None)
def fib(n):
    if n < 2:
        return n
    return fib(n - 1) + fib(n - 2)

print(fib(30))`
      }
    ]
  },

  {
    id: 'adv17', num: '17', title: '类型注解与代码可读性', type: 'read', minutes: 40,
    desc: '好命名 + 早返回 + 推导式 + 类型注解——让别人（和半年后的自己）看得懂。',
    intro: '代码是写给人看的，顺便给机器执行。这一节讲的是「怎么让代码一眼就能读懂」。',
    sections: [
      {
        h: '类型注解：给阅读者一份说明书',
        p: [
          'Python 的注解<strong>不强制检查</strong>，运行时也不会报错，它的价值在于编辑器提示、静态检查和文档。',
          '基本写法：<code>name: str</code>、<code>def f(x: int) -> str:</code>。容器用 <code>list[int]</code>、<code>dict[str, float]</code>（3.9+）。可能为空的用 <code>str | None</code>。',
        ],
        code: [{
          cap: '注解与静态检查', run: true,
          code: String.raw`def discount(price: float, rate: float = 0.8) -> float:
    return round(price * rate, 2)

def find_user(users: list[dict], name: str) -> dict | None:
    for u in users:
        if u.get("name") == name:
            return u
    return None

print(discount(100))
print(find_user([{"name": "小明"}], "小红"))
print(discount.__annotations__)

# 注解不阻止错误调用，只是提示
# 传字符串会报 TypeError（注解只是提示，不会在运行时拦截）
try:
    print(discount("100", 0.5))
except TypeError as e:
    print("TypeError:", e)`,
          out: "80.0\nNone\n{'price': <class 'float'>, 'rate': <class 'float'>, 'return': <class 'float'>}\nTypeError: can't multiply sequence by non-int of type 'float'"
        }],
        tip: '用 <code>mypy 文件名.py</code> 或 Pyright 做静态检查，能在运行前发现「把 str 传给了 int 参数」这类错误。'
      },
      {
        h: '可读性的四条硬规则',
        p: [
          '<strong>名字要能自解释</strong>：<code>days</code> 不如 <code>days_since_last_login</code>；<strong>函数只做一件事</strong>，超过 30 行就该拆。',
          '<strong>早返回</strong>：把异常和边界情况放前面 return，主逻辑留在最外层，避免深层嵌套。<strong>少用魔法数字</strong>：把 0.8、86400 这种值写成有名字的常量。',
        ],
        code: [{
          cap: '深层嵌套 → 早返回', run: true,
          code: String.raw`# 不推荐
def check_bad(user):
    if user:
        if user.get("active"):
            if user.get("age", 0) >= 18:
                return "可以登录"
            else:
                return "未成年"
        else:
            return "未激活"
    return "无此人"

# 推荐
ADULT_AGE = 18

def check_good(user):
    if not user:
        return "无此人"
    if not user.get("active"):
        return "未激活"
    if user.get("age", 0) < ADULT_AGE:
        return "未成年"
    return "可以登录"

print(check_bad({"active": True, "age": 20}))
print(check_good({"active": True, "age": 20}))
print(check_good(None))`,
          out: '可以登录\n可以登录\n无此人'
        }],
      },
      {
        h: '推导式与生成器表达式：少写三行循环',
        p: [
          '列表推导式适合「筛选 + 转换」，字典推导式适合「从列表建索引」，集合推导式适合去重。',
          '但推导式不要嵌套超过两层，复杂逻辑还是写普通循环更清楚。',
        ],
        code: [{
          cap: '三种推导式', run: true,
          code: String.raw`nums = [1, 2, 3, 4, 5, 6]

squares = [n * n for n in nums if n % 2 == 0]
print(squares)

users = [{"id": 1, "name": "小明"}, {"id": 2, "name": "小红"}]
by_id = {u["id"]: u["name"] for u in users}
print(by_id)

tags = {t for t in ["python", "python", "爬虫"]}
print(tags)

total = sum(n for n in nums if n > 3)    # 生成器表达式，不建中间列表
print(total)`,
          out: "[4, 16, 36]\n{1: '小明', 2: '小红'}\n{'爬虫', 'python'}\n15"
        }]
      }
    ],
    tasks: [
      {
        id: 'adv17-t1', title: '写带类型注解的函数', mode: 'tests',
        prompt: '<p>写函数 <code>average(scores: list[float]) -> float</code></p><p>返回平均值并保留两位小数；空列表返回 0.0。</p><p>判题会检查 <code>__annotations__</code> 里确实有注解。</p>',
        starter: 'def average(scores: ) -> :\n    pass\n\nprint(average([80, 90, 100]))\n',
        tests: String.raw`assert average([80, 90, 100]) == 90.0, f"结果不对：{average([80, 90, 100])}"
assert average([]) == 0.0, "空列表应返回 0.0"
ann = average.__annotations__
assert "scores" in ann and "return" in ann, "参数和返回值都要写类型注解"
print("检查点通过")`,
        hint: '签名写成 <code>def average(scores: list[float]) -> float:</code>，函数体 <code>if not scores: return 0.0</code>。',
        solution: String.raw`def average(scores: list[float]) -> float:
    if not scores:
        return 0.0
    return round(sum(scores) / len(scores), 2)

print(average([80, 90, 100]))`
      },
      {
        id: 'adv17-t2', title: '把嵌套改造成早返回', mode: 'tests',
        prompt: '<p>下面的函数有两处问题：用 <code>user["active"]</code> 遇到缺字段会报 KeyError；成年分支返回「成年」而不是「可以登录」。请改写成<strong>早返回</strong>风格并修好这两处：</p><ul><li>user 为空 → <code>无此人</code></li><li>未激活 → <code>未激活</code></li><li>未满 18 → <code>未成年</code></li><li>其余 → <code>可以登录</code></li></ul>',
        starter: 'def check(user):\n    # 两处 bug：user["active"] 会 KeyError；成年分支返回了错的值\n    if user:\n        if user["active"]:\n            if user.get("age", 0) >= 18:\n                return "成年"\n            else:\n                return "未成年"\n        else:\n            return "未激活"\n    return "无此人"\n',
        tests: String.raw`cases = [
    (None, "无此人"),
    ({"active": False, "age": 20}, "未激活"),
    ({"active": True, "age": 17}, "未成年"),
    ({"active": True, "age": 18}, "可以登录"),
]
for u, want in cases:
    got = check(u)
    assert got == want, f"check({u}) 应为 {want}，当前是 {got}"
print("检查点通过")`,
        hint: '依次判断：没有 user → 未激活 → 未成年 → 可以登录，每步直接 return，最后不留嵌套。',
        solution: String.raw`def check(user):
    if not user:
        return "无此人"
    if not user.get("active"):
        return "未激活"
    if user.get("age", 0) < 18:
        return "未成年"
    return "可以登录"`
      }
    ]
  },

  {
    id: 'adv18', num: '18', title: 'pathlib：现代化路径处理', type: 'read', minutes: 35,
    desc: '用 Path 对象代替 os.path 字符串拼接——更直观、更不容易出错。',
    intro: '路径拼接用字符串加 "/" 是经典 bug 来源（Windows 反斜杠、多余斜杠）。Path 把路径当成对象来操作。',
    sections: [
      {
        h: 'Path 的基本操作',
        p: [
          '<code>Path("data") / "a.txt"</code> 用斜杠拼接，自动处理分隔符；<code>.exists()</code>、<code>.is_file()</code>、<code>.is_dir()</code> 判断类型；<code>.name</code>、<code>.stem</code>、<code>.suffix</code>、<code>.parent</code> 拆解路径。',
          '<code>read_text()</code> / <code>write_text()</code> 一行读写文本，默认 utf-8；处理二进制用 <code>read_bytes()</code>。',
        ],
        code: [{
          cap: '拼接与拆解', run: true,
          code: String.raw`from pathlib import Path

p = Path("data") / "reports" / "2026-12.csv"
print(p)
print(p.name)
print(p.stem)
print(p.suffix)
print(p.parent)
print(p.parts)

print(Path(".").resolve())

q = Path("a/b/c.txt")
print(q.with_suffix(".json"))
print(q.with_name("d.txt"))`,
          out: "data/reports/2026-12.csv\n2026-12.csv\n2026-12\n.csv\ndata/reports\n('data', 'reports', '2026-12.csv')\n/home/pyodide\na/b/c.json\na/b/d.txt"
        }],
        tip: '示例里的 <code>/home/pyodide</code> 是浏览器运行时的工作目录；在本机跑会显示你自己项目的路径，其余拆解结果一致。'
      },
      {
        h: '读写文件与遍历目录',
        p: [
          '<code>iterdir()</code> 列出目录下的条目，<code>glob("*.csv")</code> 按通配符筛选，<code>rglob</code> 递归搜索。',
          '写文件前先 <code>mkdir(parents=True, exist_ok=True)</code> 建目录，这是最常用的组合。',
        ],
        code: [{
          cap: '真实的目录操作', run: true,
          code: String.raw`from pathlib import Path

base = Path("workspace")
base.mkdir(parents=True, exist_ok=True)

(base / "a.txt").write_text("你好，Path", encoding="utf-8")
(base / "b.csv").write_text("x,y\n1,2\n", encoding="utf-8")

print((base / "a.txt").read_text(encoding="utf-8"))
print(sorted(p.name for p in base.iterdir()))

for f in base.glob("*.csv"):
    print("csv 文件：", f.name, f.stat().st_size, "字节")

with (base / "a.txt").open(encoding="utf-8") as fh:
    print(fh.readline().strip())`,
          out: '你好，Path\n[\'a.txt\', \'b.csv\']\ncsv 文件： b.csv 8 字节\n你好，Path'
        }],
        tip: '<code>exist_ok=True</code> 让「目录已存在」不报错，脚本可以反复运行——这比 try/except 干净。'
      },
      {
        h: '常用组合',
        p: [
          '真实项目里最常写的三类操作：批量改名、按日期归档、清理临时文件。核心都是 <code>glob</code> + <code>stem/suffix</code> + <code>rename</code>。',
        ],
        code: [{
          cap: '批量改名（示例可在本地跑）', run: true,
          code: String.raw`from pathlib import Path

base = Path("photos")
base.mkdir(exist_ok=True)
for name in ["IMG_1.JPG", "IMG_2.JPG"]:
    (base / name).write_text("dummy", encoding="utf-8")

for i, f in enumerate(sorted(base.glob("*.JPG")), start=1):
    new_name = f"photo_{i:02d}{f.suffix.lower()}"
    f.rename(base / new_name)
    print("改名：", f.name, "->", new_name)

print(sorted(p.name for p in base.iterdir()))`,
          out: '改名： IMG_1.JPG -> photo_01.jpg\n改名： IMG_2.JPG -> photo_02.jpg\n[\'photo_01.jpg\', \'photo_02.jpg\']'
        }]
      }
    ],
    tasks: [
      {
        id: 'adv18-t1', title: '用 Path 读写文本', mode: 'tests',
        prompt: '<p>用 <code>pathlib.Path</code> 在 <code>notes</code></p><p>目录下创建 <code>hello.txt</code>（目录不存在就先创建），写入 <code>你好，pathlib</code></p><p>再读回存到 <code>content</code>，并打印文件名 <code>file_name</code> 与后缀 <code>suffix</code>。</p>',
        starter: 'from pathlib import Path\n\npath = Path("notes") / "hello.txt"\n# 建目录、写入、读回\n\ncontent = ?\nfile_name = ?\nsuffix = ?\nprint(content)\n',
        tests: String.raw`assert content == "你好，pathlib", f"读回内容不对：{content!r}"
assert file_name == "hello.txt", f"file_name 不对：{file_name}"
assert suffix == ".txt", f"suffix 不对：{suffix}"
assert path.exists(), "文件应该真的被创建"
print("检查点通过")`,
        hint: '先 <code>path.parent.mkdir(parents=True, exist_ok=True)</code>，再 <code>path.write_text(..., encoding="utf-8")</code>、<code>path.read_text(...)</code>；<code>path.name</code>、<code>path.suffix</code>。',
        solution: String.raw`from pathlib import Path

path = Path("notes") / "hello.txt"
path.parent.mkdir(parents=True, exist_ok=True)
path.write_text("你好，pathlib", encoding="utf-8")

content = path.read_text(encoding="utf-8")
file_name = path.name
suffix = path.suffix
print(content)`
      },
      {
        id: 'adv18-t2', title: '列出目录下的 csv 文件', mode: 'tests',
        prompt: '<p>在 <code>data</code></p><p>目录里创建三个文件：<code>a.csv</code>、<code>b.txt</code>、<code>c.csv</code>。然后用 <code>glob</code> 筛出所有 csv 文件名，排序后存到 <code>csv_files</code>（应为 <code>["a.csv", "c.csv"]</code>）。</p>',
        starter: 'from pathlib import Path\n\nbase = Path("data")\n# 创建文件\n\n# 筛选 csv\ncsv_files = ?\nprint(csv_files)\n',
        tests: String.raw`assert csv_files == ["a.csv", "c.csv"], f"结果不对：{csv_files}"
print("检查点通过")`,
        hint: '<code>base.mkdir(exist_ok=True)</code>，三个 <code>write_text</code>；筛选 <code>sorted(p.name for p in base.glob("*.csv"))</code>。',
        solution: String.raw`from pathlib import Path

base = Path("data")
base.mkdir(exist_ok=True)
for name in ["a.csv", "b.txt", "c.csv"]:
    (base / name).write_text("x", encoding="utf-8")

csv_files = sorted(p.name for p in base.glob("*.csv"))
print(csv_files)`
      },
      {
        id: 'adv18-t3', title: '拆分路径信息', mode: 'tests',
        prompt: '<p>给定 <code>p = Path("backup/2026/report.tar.gz")</code></p><p>分别取出：所在目录 <code>folder</code>（字符串）、文件名 <code>name</code>、<code>suffix</code>（".gz"）、<code>stem</code>（"report.tar"）。</p>',
        starter: 'from pathlib import Path\np = Path("backup/2026/report.tar.gz")\n\nfolder = ?\nname = ?\nsuffix = ?\nstem = ?\nprint(folder, name, suffix, stem)\n',
        tests: String.raw`assert folder == "backup/2026", f"folder 不对：{folder}"
assert name == "report.tar.gz", f"name 不对：{name}"
assert suffix == ".gz", f"suffix 不对：{suffix}"
assert stem == "report.tar", f"stem 不对：{stem}"
print("检查点通过")`,
        hint: '<code>p.parent</code> 转字符串用 <code>str(p.parent)</code>；<code>p.name</code>、<code>p.suffix</code>、<code>p.stem</code> 直接取。',
        solution: String.raw`from pathlib import Path
p = Path("backup/2026/report.tar.gz")

folder = str(p.parent)
name = p.name
suffix = p.suffix
stem = p.stem
print(folder, name, suffix, stem)`
      }
    ]
  },

  {
    id: 'adv19', num: '19', title: '异常处理', type: 'read', minutes: 40,
    desc: 'try / except / finally / raise + 自定义异常——别让一个错误搞挂整个程序。',
    intro: '异常是 Python 的错误传递机制。会处理异常，程序才从「能跑」变成「可靠」。',
    sections: [
      {
        h: 'try / except / else / finally',
        p: [
          '<code>try</code> 里放可能出错的代码；<code>except</code> 捕获指定异常；<code>else</code> 在没有异常时执行；<code>finally</code> 无论如何都执行（常用于关闭文件、释放连接）。',
          '捕获顺序很重要：子类异常要写在父类前面，因为父类会先匹配。',
        ],
        code: [{
          cap: '四个分支', run: true,
          code: String.raw`def parse(text):
    try:
        value = int(text)
    except ValueError as e:
        print("转换失败：", e)
        return None
    else:
        print("转换成功")
        return value
    finally:
        print("parse 执行结束")

print(parse("42"))
print(parse("abc"))

try:
    {}["missing"]
except (KeyError, IndexError) as e:
    print("捕获多个：", type(e).__name__, e)`,
          out: '转换成功\nparse 执行结束\n42\n转换失败： invalid literal for int() with base 10: \'abc\'\nparse 执行结束\nNone\n捕获多个： KeyError \'missing\''
        }],
      },
      {
        h: 'raise 与自定义异常',
        p: [
          '<code>raise ValueError("说明")</code> 主动抛错；<code>raise</code> 单独使用表示「把当前异常继续往上抛」。',
          '自定义异常继承 <code>Exception</code>，命名以 Error 结尾。它的作用是让调用方<strong>能按业务类型分别处理</strong>，而不是靠匹配错误字符串。',
        ],
        code: [{
          cap: '自定义异常', run: true,
          code: String.raw`class BalanceError(Exception):
    """余额不足"""

class Account:
    def __init__(self, balance):
        self.balance = balance

    def withdraw(self, amount):
        if amount <= 0:
            raise ValueError("金额必须大于 0")
        if amount > self.balance:
            raise BalanceError(f"余额不足：还剩 {self.balance} 元")
        self.balance -= amount
        return self.balance

a = Account(100)
print(a.withdraw(30))

for amount in [0, 500]:
    try:
        a.withdraw(amount)
    except BalanceError as e:
        print("业务异常：", e)
    except ValueError as e:
        print("参数错误：", e)`,
          out: '70\n参数错误： 金额必须大于 0\n业务异常： 余额不足：还剩 70 元'
        }],
        warn: '不要写 <code>except Exception: pass</code>。这会把所有错误吞掉，包括你打错变量名的 NameError，最后表现为「程序不报错但结果不对」，最难查。'
      },
      {
        h: '异常链与 EAFP',
        p: [
          '捕获后换一种异常抛出时，用 <code>raise NewError(...) from e</code> 保留原始原因，排查时能看到完整链条。',
          'Python 更推崇 <strong>EAFP</strong>（先做，出错再处理）而不是 LBYL（先检查再做）：<code>try: d["k"]</code> 比 <code>if "k" in d:</code> 更简洁，也避免检查与使用之间的竞态。',
        ],
        code: [{
          cap: '异常链', run: true,
          code: String.raw`class ConfigError(Exception):
    pass

def load_config(data):
    try:
        return {"port": int(data["port"])}
    except KeyError as e:
        raise ConfigError("缺少 port 配置") from e
    except ValueError as e:
        raise ConfigError("port 必须是数字") from e

try:
    load_config({"host": "localhost"})
except ConfigError as e:
    print("捕获：", e)
    print("原始原因：", e.__cause__)`,
          out: "捕获： 缺少 port 配置\n原始原因： 'port'"
        }]
      }
    ],
    tasks: [
      {
        id: 'adv19-t1', title: '安全地转整数', mode: 'tests',
        prompt: '<p>写函数 <code>safe_int(text, default=0)</code></p><p>能转成整数就返回整数，转换失败返回 <code>default</code></p><p>要求用 try/except 实现，不能只用 <code>isdigit()</code> 判断。</p>',
        starter: 'def safe_int(text, default=0):\n    pass\n\nprint(safe_int("42"), safe_int("abc"), safe_int("x", -1))\n',
        tests: String.raw`assert safe_int("42") == 42, "safe_int('42') 应为 42"
assert safe_int("abc") == 0, "转换失败应返回默认 0"
assert safe_int("abc", -1) == -1, "应支持自定义默认值"
assert safe_int(" 7 ") == 7, "首尾空白应能被 int 处理"
assert safe_int("3.9", 0) == 0, "小数应转换失败并返回默认值"
print("检查点通过")`,
        hint: '<code>try: return int(text)</code>，<code>except (ValueError, TypeError): return default</code>。',
        solution: String.raw`def safe_int(text, default=0):
    try:
        return int(text)
    except (ValueError, TypeError):
        return default`
      },
      {
        id: 'adv19-t2', title: '实现带自定义异常的取款', mode: 'tests',
        prompt: '<p>定义异常 <code>BalanceError(Exception)</code></p><p>写类 <code>Wallet(balance)</code></p><p>方法 <code>pay(amount)</code></p><p>金额 ≤ 0 时抛 <code>ValueError</code>；超过余额时抛 <code>BalanceError</code>；正常则扣款并返回余额。</p>',
        starter: 'class BalanceError(Exception):\n    pass\n\nclass Wallet:\n    def __init__(self, balance):\n        self.balance = balance\n\n    def pay(self, amount):\n        pass\n',
        tests: String.raw`w = Wallet(100)
assert w.pay(30) == 70, f"正常扣款后应为 70，当前是 {w.pay(30)}"
try:
    w.pay(0)
    raise AssertionError("金额为 0 应抛 ValueError")
except ValueError:
    pass
try:
    w.pay(1000)
    raise AssertionError("超额应抛 BalanceError")
except BalanceError:
    pass
assert w.balance == 70, "异常时不应改变余额"
print("检查点通过")`,
        hint: '先判断 <code>amount <= 0</code> 抛 ValueError，再判断 <code>amount > self.balance</code> 抛 BalanceError，最后扣款。',
        solution: String.raw`class BalanceError(Exception):
    pass

class Wallet:
    def __init__(self, balance):
        self.balance = balance

    def pay(self, amount):
        if amount <= 0:
            raise ValueError("金额必须大于 0")
        if amount > self.balance:
            raise BalanceError("余额不足")
        self.balance -= amount
        return self.balance`
      },
      {
        id: 'adv19-t3', title: '用 finally 清理资源', mode: 'tests',
        prompt: '<p>写函数 <code>process(data)</code></p><p>它把 <code>"status": "done"</code></p><p>写进全局字典 <code>state</code></p><p>，如果 data 里有 <code>"fail": True</code> 就抛 <code>RuntimeError</code>。<strong>无论成功失败，都必须把 <code>state["cleaned"] = True</code></strong>（用 finally 实现）。</p>',
        starter: 'state = {"status": "init", "cleaned": False}\n\ndef process(data):\n    # try / finally\n    pass\n',
        tests: String.raw`state.update({"status": "init", "cleaned": False})
process({"ok": 1})
assert state["status"] == "done" and state["cleaned"] is True, f"成功路径状态不对：{state}"

state.update({"status": "init", "cleaned": False})
try:
    process({"fail": True})
    raise AssertionError("fail=True 时应抛 RuntimeError")
except RuntimeError:
    pass
assert state["cleaned"] is True, f"异常路径也必须清理，当前 state：{state}"
print("检查点通过")`,
        hint: '把赋值放进 <code>try</code>，抛错也在 try 里，清理写 <code>finally: state["cleaned"] = True</code>。',
        solution: String.raw`state = {"status": "init", "cleaned": False}

def process(data):
    try:
        state["status"] = "done"
        if data.get("fail"):
            raise RuntimeError("处理失败")
    finally:
        state["cleaned"] = True`
      }
    ]
  },

  {
    id: 'adv20', num: '20', title: 'dataclass', type: 'read', minutes: 35,
    desc: '一个装饰器自动生成 __init__ / __repr__ / __eq__——告别样板代码。',
    intro: '当你写第五个「只装数据」的类时，就会明白 dataclass 的价值：它把重复的样板代码全部生成好。',
    sections: [
      {
        h: '基本用法',
        p: [
          '<code>@dataclass</code> 加在类上，用类型注解声明字段，<code>__init__</code>、<code>__repr__</code>、<code>__eq__</code> 都会自动生成。',
          '字段可以带默认值；有默认值的字段必须排在没默认值的后面。',
        ],
        code: [{
          cap: '自动生成的方法', run: true,
          code: String.raw`from dataclasses import dataclass, field, asdict

@dataclass
class Book:
    title: str
    price: float
    tags: list[str] = field(default_factory=list)

b1 = Book("Python 入门", 59)
b2 = Book("Python 入门", 59)
b3 = Book("爬虫实战", 45)

print(b1)
print(b1 == b2, b1 == b3)
print(asdict(b1))

b1.tags.append("编程")
print(b1.tags, b2.tags)      # 各自独立`,
          out: "Book(title='Python 入门', price=59, tags=[])\nTrue False\n{'title': 'Python 入门', 'price': 59, 'tags': []}\n['编程'] []"
        }],
        tip: '列表/字典默认值必须写 <code>field(default_factory=list)</code>，直接写 <code>= []</code> 会报错——这正是防止可变默认值陷阱。'
      },
      {
        h: 'frozen、order、post_init',
        p: [
          '<code>frozen=True</code> 让实例不可变（可哈希，能当字典键）；<code>order=True</code> 自动生成比较方法，可按字段排序。',
          '<code>__post_init__</code> 在自动生成的 __init__ 之后执行，适合做校验或计算派生字段。',
        ],
        code: [{
          cap: '不可变与校验', run: true,
          code: String.raw`from dataclasses import dataclass, field

@dataclass(frozen=True, order=True)
class Point:
    x: int
    y: int

print(Point(1, 2) < Point(1, 3))
print(hash(Point(1, 2)) is not None)

try:
    Point(1, 2).x = 10
except Exception as e:
    print("不可修改：", type(e).__name__)

@dataclass
class Order:
    price: float
    count: int
    total: float = field(init=False)

    def __post_init__(self):
        if self.count <= 0:
            raise ValueError("数量必须大于 0")
        self.total = round(self.price * self.count, 2)

print(Order(12.5, 3))`,
          out: "True\nTrue\n不可修改： FrozenInstanceError\nOrder(price=12.5, count=3, total=37.5)"
        }],
        warn: 'dataclass 适合「纯数据」；如果类里有大量行为、继承层次复杂，普通类或 <code>attrs</code>/Pydantic 可能更合适。'
      }
    ],
    tasks: [
      {
        id: 'adv20-t1', title: '定义一个 dataclass', mode: 'tests',
        prompt: '<p>用 <code>@dataclass</code></p><p>定义 <code>Student</code></p><p>字段：<code>name: str</code>、<code>score: int</code>、<code>tags: list[str]</code>（默认空列表，用 field default_factory）。</p><p>验证：两个同值实例相等；不同实例的 tags 互不影响。</p>',
        starter: 'from dataclasses import dataclass, field\n\n@dataclass\nclass Student:\n    pass\n',
        tests: String.raw`a = Student("小明", 92)
b = Student("小明", 92)
c = Student("小红", 88)
assert a == b, "同值实例应相等（dataclass 自动生成 __eq__）"
assert a != c, "不同值实例不应相等"
assert a.tags == [] and a.tags is not b.tags, "tags 默认值必须各自独立"
a.tags.append("python")
assert b.tags == [], "一个实例改 tags 不能影响另一个"
assert "Student(name='小明'" in repr(a), f"repr 应自动生成，当前是 {repr(a)}"
print("检查点通过")`,
        hint: '字段写成 <code>name: str</code>、<code>score: int</code>、<code>tags: list[str] = field(default_factory=list)</code>。',
        solution: String.raw`from dataclasses import dataclass, field

@dataclass
class Student:
    name: str
    score: int
    tags: list[str] = field(default_factory=list)`
      },
      {
        id: 'adv20-t2', title: '用 post_init 计算总价', mode: 'tests',
        prompt: '<p>定义 <code>@dataclass Order</code></p><p>字段 <code>price: float</code>、<code>count: int</code>，以及 <code>total: float = field(init=False)</code></p><p>用 <code>__post_init__</code> 计算 <code>total = round(price * count, 2)</code>，并在 count ≤ 0 时抛 <code>ValueError</code>。</p>',
        starter: 'from dataclasses import dataclass, field\n\n@dataclass\nclass Order:\n    price: float\n    count: int\n    total: float = field(init=False)\n\n    def __post_init__(self):\n        pass\n',
        tests: String.raw`o = Order(12.5, 3)
assert o.total == 37.5, f"total 应为 37.5，当前是 {o.total}"
assert Order(59, 1).total == 59, "单件总价应等于单价"
try:
    Order(10, 0)
    raise AssertionError("count 为 0 应抛 ValueError")
except ValueError:
    pass
print("检查点通过")`,
        hint: '<code>__post_init__</code> 里先判断 count，再 <code>self.total = round(self.price * self.count, 2)</code>。',
        solution: String.raw`from dataclasses import dataclass, field

@dataclass
class Order:
    price: float
    count: int
    total: float = field(init=False)

    def __post_init__(self):
        if self.count <= 0:
            raise ValueError("数量必须大于 0")
        self.total = round(self.price * self.count, 2)`
      }
    ]
  },

  {
    id: 'adv21', num: '21', title: '上下文管理器（with）', type: 'read', minutes: 35,
    desc: 'with 到底在做什么？__enter__ / __exit__ + @contextmanager 一次讲清。',
    intro: 'with 不只是「不用手动 close」的语法糖，它保证的是「无论发生什么，清理一定执行」。',
    sections: [
      {
        h: 'with 背后的两个方法',
        p: [
          '进入 with 时调用 <code>__enter__</code>，它的返回值赋给 as 后面的变量；离开时调用 <code>__exit__</code>，即使代码块里抛异常也会执行。',
          '<code>__exit__</code> 返回 True 会「吞掉」异常（不推荐随便用），返回 False 或 None 则异常继续往上抛。',
        ],
        code: [{
          cap: '自己写一个上下文管理器', run: true,
          code: String.raw`class Timer:
    def __init__(self, label=""):
        self.label = label

    def __enter__(self):
        import time
        self.start = time.perf_counter()
        return self

    def __exit__(self, exc_type, exc, tb):
        import time
        cost = time.perf_counter() - self.start
        print(f"{self.label} 耗时 {cost:.4f} s")
        return False

with Timer("计算") as t:
    total = sum(range(200000))
print(total)

try:
    with Timer("异常测试"):
        raise ValueError("boom")
except ValueError as e:
    print("异常没有被吞：", e)`,
          out: "计算 耗时 0.0xxx s\n19999900000\n异常测试 耗时 0.0000 s\n异常没有被吞： boom"
        }],
      },
      {
        h: '@contextmanager：更轻的写法',
        p: [
          '用 <code>contextlib.contextmanager</code> 装饰一个生成器函数：yield 之前是「进入」，yield 之后是「退出」，异常会抛在 yield 处，用 try/finally 就能保证清理。',
          '这种写法适合「一次性的、简单的」上下文，比写一个类快得多。',
        ],
        code: [{
          cap: '生成器版上下文管理器', run: true,
          code: String.raw`from contextlib import contextmanager
from pathlib import Path

@contextmanager
def opened(path):
    print("打开文件", path)
    f = open(path, "w", encoding="utf-8")
    try:
        yield f
    finally:
        f.close()
        print("已关闭文件")

with opened("demo.txt") as f:
    f.write("hello")
print(Path("demo.txt").read_text(encoding="utf-8"))

@contextmanager
def ignored_errors(*types):
    try:
        yield
    except types as e:
        print("已忽略：", e)

with ignored_errors(ValueError):
    raise ValueError("不重要")`,
          out: '打开文件 demo.txt\n已关闭文件\nhello\n已忽略： 不重要'
        }],
        warn: '<code>@contextmanager</code> 的生成器<strong>必须恰好 yield 一次</strong>，且清理代码要放 finally 里，否则异常时资源会泄漏。'
      }
    ],
    tasks: [
      {
        id: 'adv21-t1', title: '实现一个资源管理器类', mode: 'tests',
        prompt: '<p>写类 <code>Resource</code></p><p><code>__init__(name)</code> 保存名字并设 <code>opened = False</code>；<code>__enter__</code> 把 opened 设为 True 并返回 self；<code>__exit__</code> 把 opened 设为 False，返回 False。</p>',
        starter: 'class Resource:\n    def __init__(self, name):\n        pass\n\n    def __enter__(self):\n        pass\n\n    def __exit__(self, exc_type, exc, tb):\n        pass\n',
        tests: String.raw`r = Resource("db")
assert r.opened is False, "初始应为关闭"
with r as x:
    assert x is r, "__enter__ 应返回 self"
    assert r.opened is True, "进入后应为打开"
assert r.opened is False, "离开后应自动关闭"

try:
    with Resource("db2") as y:
        raise ValueError("测试")
except ValueError:
    pass
assert y.opened is False, "异常路径也必须关闭"
print("检查点通过")`,
        hint: '__exit__ 里 <code>self.opened = False</code> 并 <code>return False</code>（让异常继续抛）。',
        solution: String.raw`class Resource:
    def __init__(self, name):
        self.name = name
        self.opened = False

    def __enter__(self):
        self.opened = True
        return self

    def __exit__(self, exc_type, exc, tb):
        self.opened = False
        return False`
      },
      {
        id: 'adv21-t2', title: '用 contextmanager 记录耗时', mode: 'tests',
        prompt: '<p>用 <code>@contextmanager</code></p><p>写 <code>record(log)</code></p><p>进入时把 log 里追加 <code>"start"</code>，退出时追加 <code>"end"</code>（异常也要追加）。</p>',
        starter: 'from contextlib import contextmanager\n\nlog = []\n\n@contextmanager\ndef record(log):\n    # yield 前后各做一件事\n    pass\n',
        tests: String.raw`log.clear()
with record(log):
    log.append("body")
assert log == ["start", "body", "end"], f"顺序不对：{log}"

log.clear()
try:
    with record(log):
        raise RuntimeError("x")
except RuntimeError:
    pass
assert log == ["start", "end"], f"异常时也要记录 end：{log}"
print("检查点通过")`,
        hint: '<code>log.append("start")</code> → <code>try: yield</code> → <code>finally: log.append("end")</code>。',
        solution: String.raw`from contextlib import contextmanager

log = []

@contextmanager
def record(log):
    log.append("start")
    try:
        yield
    finally:
        log.append("end")`
      }
    ]
  },

  {
    id: 'adv22', num: '22', title: 'async / await 协程', type: 'read', minutes: 45,
    desc: 'async def + await + asyncio.gather 并发，理解「单线程也能并发」。',
    intro: '协程是「主动让出」的并发：遇到等待就去干别的，而不是开一堆线程。爬虫、Web 服务大量依赖它。',
    sections: [
      {
        h: '协程函数与 await',
        p: [
          '<code>async def</code> 定义协程函数，调用它不会立即执行，而是返回一个协程对象；必须 <code>await</code> 它或交给事件循环才真正运行。',
          '<code>await</code> 后面只能跟「可等待对象」：协程、Task、Future。它的语义是「这里要等，先让出去」。',
        ],
        code: [{
          cap: '最小协程（浏览器里可直接 await）', run: true,
          code: String.raw`import asyncio

async def fetch(name, delay):
    print(f"开始 {name}")
    await asyncio.sleep(delay)
    print(f"完成 {name}")
    return name.upper()

result = await fetch("任务A", 0.2)
print(result)`,
          out: "开始 任务A\n完成 任务A\n任务A"
        }],
        tip: '本地脚本用 <code>asyncio.run(main())</code> 启动；本课在浏览器里运行，直接写 <code>await main()</code> 即可。'
      },
      {
        h: '并发：gather 与 Task',
        p: [
          '把多个协程放进 <code>asyncio.gather</code>，它们会并发执行，总耗时约等于最慢的那个，而不是相加。',
          '这是协程最大的价值：I/O 等待的时间被重叠利用。注意它只对「等待型」任务有效，纯计算不会变快。',
        ],
        code: [{
          cap: '串行 vs 并发', run: true,
          code: String.raw`import asyncio, time

async def job(name, delay):
    await asyncio.sleep(delay)
    return name

async def serial():
    t0 = time.perf_counter()
    r1 = await job("A", 0.3)
    r2 = await job("B", 0.3)
    return [r1, r2], round(time.perf_counter() - t0, 1)

async def concurrent():
    t0 = time.perf_counter()
    results = await asyncio.gather(job("A", 0.3), job("B", 0.3))
    return list(results), round(time.perf_counter() - t0, 1)

print(await serial())
print(await concurrent())`,
          out: "(['A', 'B'], 0.6)\n(['A', 'B'], 0.3)"
        }],
        warn: '在协程里调用阻塞函数（<code>time.sleep</code>、<code>requests.get</code>）会卡住整个事件循环，所有并发都退化成串行。要用 <code>asyncio.sleep</code>、<code>httpx.AsyncClient</code> 这类异步版本。'
      },
      {
        h: '超时、取消与并发上限',
        p: [
          '<code>asyncio.wait_for(coro, timeout)</code> 做超时控制，超时抛 <code>TimeoutError</code>；<code>asyncio.Semaphore</code> 控制并发数量，避免一次打爆目标站点。',
          '爬虫实战里，「并发 + 限流 + 超时 + 重试」是四个必须一起考虑的要素。',
        ],
        code: [{
          cap: '限流与超时', run: true,
          code: String.raw`import asyncio

async def limited(sem, i):
    async with sem:
        await asyncio.sleep(0.1)
        return i

async def main():
    sem = asyncio.Semaphore(2)
    results = await asyncio.gather(*(limited(sem, i) for i in range(6)))
    return results

print(await main())

async def slow():
    await asyncio.sleep(1)

try:
    await asyncio.wait_for(slow(), timeout=0.2)
except TimeoutError:
    print("超时了")`,
          out: '[0, 1, 2, 3, 4, 5]\n超时了'
        }]
      }
    ],
    tasks: [
      {
        id: 'adv22-t1', title: '写第一个协程', mode: 'tests',
        prompt: '<p>写协程 <code>delayed_double(n, delay)</code></p><p>先 <code>await asyncio.sleep(delay)</code>，再返回 n 的两倍。</p><p>然后 <code>result = await delayed_double(21, 0.01)</code>，应为 42。</p>',
        starter: 'import asyncio\n\nasync def delayed_double(n, delay):\n    pass\n\nresult = ?\nprint(result)\n',
        tests: String.raw`import asyncio, inspect
assert inspect.iscoroutinefunction(delayed_double), "delayed_double 必须是 async def"
assert result == 42, f"result 应为 42，当前是 {result}"
assert await delayed_double(5, 0) == 10, "返回值不对"
print("检查点通过")`,
        hint: '函数体里 <code>await asyncio.sleep(delay)</code> 后 <code>return n * 2</code>；调用处写 <code>await</code>。',
        solution: String.raw`import asyncio

async def delayed_double(n, delay):
    await asyncio.sleep(delay)
    return n * 2

result = await delayed_double(21, 0.01)
print(result)`
      },
      {
        id: 'adv22-t2', title: '用 gather 并发执行', mode: 'tests',
        prompt: '<p>写协程 <code>job(name, delay)</code></p><p>等待 delay 后返回 <code>name</code>。</p><p>写协程 <code>run_all(names)</code></p><p>用 <code>asyncio.gather</code> 把它们<strong>并发</strong>跑完，返回结果列表；再用 <code>elapsed</code> 记录总耗时（三个 0.2 秒的任务应小于 0.5 秒）。</p>',
        starter: 'import asyncio, time\n\nasync def job(name, delay):\n    pass\n\nasync def run_all(names):\n    pass\n\nresults, elapsed = await run_all(["A", "B", "C"])\nprint(results, elapsed)\n',
        tests: String.raw`import asyncio, time
results, elapsed = await run_all(["A", "B", "C"])
assert results == ["A", "B", "C"], f"结果列表不对：{results}"
assert elapsed < 0.5, f"并发总耗时应在 0.5 秒以内，当前是 {elapsed}"
print("检查点通过")`,
        hint: 'run_all 里 <code>t0 = time.perf_counter()</code>，<code>results = await asyncio.gather(*(job(n, 0.2) for n in names))</code>，再算耗时。',
        solution: String.raw`import asyncio, time

async def job(name, delay):
    await asyncio.sleep(delay)
    return name

async def run_all(names):
    t0 = time.perf_counter()
    results = await asyncio.gather(*(job(n, 0.2) for n in names))
    return list(results), round(time.perf_counter() - t0, 3)`
      },
      {
        id: 'adv22-t3', title: '给并发加信号量限流', mode: 'tests',
        prompt: '<p>写协程 <code>bounded(tasks, limit)</code></p><p>用 <code>asyncio.Semaphore(limit)</code> 限制同时执行的任务数量，并把<strong>观测到的最大并发数</strong>存到 <code>peak</code>。</p><p>用 6 个任务、limit=2 验证：<code>peak &lt;= 2</code>，结果顺序为 0~5。</p>',
        starter: 'import asyncio\n\ncurrent = 0\npeak = 0\n\nasync def bounded(tasks, limit):\n    pass\n\nresults = await bounded(range(6), 2)\nprint(results, peak)\n',
        tests: String.raw`import asyncio
current = 0
peak = 0
results = await bounded(range(6), 2)
assert results == [0, 1, 2, 3, 4, 5], f"结果不对：{results}"
assert peak <= 2, f"最大并发应不超过 2，当前 peak={peak}"
assert peak >= 1, f"至少应有一个任务在跑，当前 peak={peak}"
print("检查点通过")`,
        hint: '用 <code>async with sem:</code> 包住任务；进入时 <code>global current, peak; current += 1; peak = max(peak, current)</code>，结束时 <code>current -= 1</code>，中间 <code>await asyncio.sleep(0.05)</code>。',
        solution: String.raw`import asyncio

current = 0
peak = 0

async def bounded(tasks, limit):
    global current, peak
    sem = asyncio.Semaphore(limit)

    async def one(i):
        global current, peak
        async with sem:
            current += 1
            peak = max(peak, current)
            await asyncio.sleep(0.05)
            current -= 1
            return i

    return await asyncio.gather(*(one(i) for i in tasks))

results = await bounded(range(6), 2)
print(results, peak)`
      }
    ]
  }
];
