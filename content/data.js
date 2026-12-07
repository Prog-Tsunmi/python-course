// Python 数据分析板块（10 节）
export default [
  {
    id: 'data1', num: '数据 01', title: '数据分析在做什么', type: 'read', minutes: 30,
    desc: '从一个具体的问题开始，认识分析的六个步骤，用 pandas 三行算出第一个结果。',
    intro: '数据分析不是「画个图」，而是「用一个问题驱动，走完一条从数据到结论的路径」。',
    sections: [
      {
        h: '六个步骤',
        p: [
          '① <strong>提出问题</strong>（越具体越好：不是「看看消费」，而是「哪一类支出占比最高」）；② <strong>拿到数据</strong>；③ <strong>理解数据</strong>（多少行、什么字段、有没有缺失）；',
          '④ <strong>清洗</strong>（类型、空值、重复、异常）；⑤ <strong>分析</strong>（筛选、分组、统计、合并）；⑥ <strong>表达</strong>（图表 + 结论 + 建议）。跳过第 ③④ 步直接分析，是新手最常见的错误。',
        ],
        table: {
          head: ['步骤', '要回答的问题', '常用动作'],
          rows: [
            ['提问', '我要验证/回答什么？', '写成一句话，带指标和时间范围'],
            ['取数', '数据从哪来？', 'csv / 数据库 / 接口'],
            ['理解', '这份数据能回答我的问题吗？', 'shape、columns、dtypes、head'],
            ['清洗', '哪些值不可信？', '空值、重复、类型、异常值'],
            ['分析', '结论是什么？', '筛选、groupby、merge、统计'],
            ['表达', '别人能看懂吗？', '图、表、结论、建议'],
          ]
        }
      },
      {
        h: '装好环境与第一份数据',
        p: [
          '本课的数据分析练习在浏览器里运行，pandas 已经随需加载。本地则 <code>pip install pandas openpyxl matplotlib</code>。',
          'pandas 的两个核心对象：<code>Series</code>（一列）和 <code>DataFrame</code>（一张表）。把数据读成 DataFrame，后面所有操作都围绕它。',
        ],
        code: [{
          cap: '第一个 DataFrame', run: true, packages: ['pandas'],
          code: String.raw`import pandas as pd

df = pd.DataFrame({
    "item": ["早餐", "午餐", "地铁", "笔记本"],
    "category": ["吃饭", "吃饭", "交通", "学习"],
    "amount": [12, 28, 6, 35],
})

print(df)
print(df["amount"].sum())
print(df["amount"].mean())`,
          out: "  item category  amount\n0   早餐       吃饭      12\n1   午餐       吃饭      28\n2   地铁       交通       6\n3  笔记本       学习      35\n81\n20.25"
        }],
        tip: 'pandas 的默认显示会省略中间行。想看全部用 <code>pd.set_option("display.max_rows", None)</code>，或 <code>print(df.to_string())</code>。'
      },
      {
        h: '一个完整的小分析',
        p: [
          '把六个步骤走一遍：问题「哪类支出最多」→ 读数据 → 看结构 → 检查空值 → 分组求和 → 排序输出。',
          '注意最后的输出是「结论」，不是「一堆数字」：<strong>吃饭 60 元，占 41.1%，是最主要支出</strong>。',
        ],
        code: [{
          cap: '六步走完', run: true, packages: ['pandas'],
          code: String.raw`import pandas as pd
import io

csv = """item,category,amount
早餐,吃饭,12
午餐,吃饭,28
地铁,交通,6
笔记本,学习,35
水果,吃饭,20
电影,娱乐,45
"""

df = pd.read_csv(io.StringIO(csv))
print(df.shape)
print(df.dtypes)
print(df.isna().sum())

by_cat = df.groupby("category")["amount"].sum().sort_values(ascending=False)
print(by_cat)
print(f"最高类别：{by_cat.index[0]}，占 {by_cat.iloc[0] / df['amount'].sum():.1%}")`,
          out: "(6, 3)\nitem        object\ncategory    object\namount       int64\ndtype: object\nitem        0\ncategory    0\namount      0\ndtype: int64\ncategory\n吃饭    60\n娱乐    45\n学习    35\n交通     6\nName: amount, dtype: int64\n最高类别：吃饭，占 41.1%"
        }],
        warn: '不要把「读进来就能算」当成理所当然：金额列如果是字符串，<code>sum()</code> 会拼接而不是相加。先检查 <code>dtypes</code>。'
      }
    ],
    tasks: [
      {
        id: 'data1-t1', title: '算出总额与平均', mode: 'tests', packages: ['pandas'],
        prompt: '<p>给定 DataFrame <code>df</code>（含 <code>amount</code> 列），求总支出 <code>total</code>、平均 <code>avg</code>（保留两位）、最大单笔 <code>max_amount</code>。</p><p>验证：total=146、avg=24.33、max=45。</p>',
        starter: 'import pandas as pd\n\ndf = pd.DataFrame({"amount": [12, 28, 6, 35, 20, 45]})\n\ntotal = ?\navg = ?\nmax_amount = ?\nprint(total, avg, max_amount)\n',
        tests: String.raw`assert total == 146, f"total 应为 146，当前 {total}"
assert avg == 24.33, f"avg 应为 24.33，当前 {avg}"
assert max_amount == 45, f"max_amount 应为 45，当前 {max_amount}"
print("检查点通过")`,
        hint: '<code>df["amount"].sum()</code>、<code>round(df["amount"].mean(), 2)</code>、<code>df["amount"].max()</code>。',
        solution: String.raw`total = df["amount"].sum()
avg = round(df["amount"].mean(), 2)
max_amount = df["amount"].max()`
      },
      {
        id: 'data1-t2', title: '按类别汇总占比', mode: 'tests', packages: ['pandas'],
        prompt: '<p>按 <code>category</code> 分组求 <code>amount</code> 之和，存成 Series <code>by_cat</code>（按金额降序）。再算出占比 Series <code>share</code>（小数，保留两位）。</p><p>验证：<code>by_cat["吃饭"] == 60</code>，<code>share["吃饭"] == 0.41</code>。</p>',
        starter: 'import pandas as pd\n\ndf = pd.DataFrame({\n    "category": ["吃饭", "吃饭", "交通", "学习", "吃饭", "娱乐"],\n    "amount": [12, 28, 6, 35, 20, 45],\n})\n\nby_cat = ?\nshare = ?\nprint(by_cat)\nprint(share)\n',
        tests: String.raw`assert by_cat["吃饭"] == 60, f"吃饭合计应为 60，当前 {by_cat.get('吃饭')}"
assert list(by_cat.index)[0] == "吃饭", "应按金额降序排列"
assert share["吃饭"] == 0.41, f"吃饭占比应为 0.41，当前 {share.get('吃饭')}"
assert abs(share.sum() - 1) < 0.02, f"占比之和应约为 1，当前 {share.sum()}"
print("检查点通过")`,
        hint: '<code>by_cat = df.groupby("category")["amount"].sum().sort_values(ascending=False)</code>；占比 <code>(by_cat / by_cat.sum()).round(2)</code>。',
        solution: String.raw`by_cat = df.groupby("category")["amount"].sum().sort_values(ascending=False)
share = (by_cat / by_cat.sum()).round(2)`
      }
    ]
  },

  {
    id: 'data2', num: '数据 02', title: '认识 DataFrame', type: 'read', minutes: 30,
    desc: '读进一张表，看清它的行、列和数据类型，用 describe() 一眼发现问题。',
    intro: '拿到数据先「体检」：多少行、有哪些列、类型对不对、有没有空值。这一步能避免后面 80% 的坑。',
    sections: [
      {
        h: '结构：shape、columns、dtypes',
        p: [
          '<code>df.shape</code> 是 (行数, 列数)；<code>df.columns</code> 是列名；<code>df.dtypes</code> 是每列类型；<code>df.head(3)</code> 看前几行。',
          '特别注意：从 csv 读进来时，数字列通常是 <code>int64/float64</code>，但只要有空值或异常字符，就会变成 <code>object</code>——那意味着不能直接算。',
        ],
        code: [{
          cap: '体检四件套', run: true, packages: ['pandas'],
          code: String.raw`import pandas as pd, io

csv = """id,title,price,rating,stock
1,Python 入门,59.0,4.8,10
2,爬虫实战,45.0,4.6,0
3,数据分析,69.0,4.9,5
4,算法图解,,4.7,3
"""

df = pd.read_csv(io.StringIO(csv))
print(df.shape)
print(list(df.columns))
print(df.dtypes)
print(df.head(2))
print(df.tail(1))`,
          out: "(4, 5)\n['id', 'title', 'price', 'rating', 'stock']\nid          int64\ntitle      object\nprice     float64\nrating    float64\nstock       int64\ndtype: object\n   id      title  price  rating  stock\n0   1  Python 入门   59.0     4.8     10\n1   2       爬虫实战   45.0     4.6      0\n   id title  price  rating  stock\n3   4  算法图解    NaN     4.7      3",
        }],
        tip: '列名有空格或中文时，用 <code>df.columns = df.columns.str.strip()</code> 统一清理，能省掉很多 KeyError。'
      },
      {
        h: 'describe 与 info：一眼看分布和缺失',
        p: [
          '<code>describe()</code> 给出数值列的 count / mean / std / min / 25% / 50% / 75% / max。异常的最大值或最小值往往就在这里暴露。',
          '<code>info()</code> 显示列、非空数量、类型和内存占用，是查缺失最快的入口（看 Non-Null Count 与总行数的差）。',
        ],
        code: [{
          cap: '分布与缺失', run: true, packages: ['pandas'],
          code: String.raw`import pandas as pd, io

csv = """id,title,price,rating
1,Python 入门,59.0,4.8
2,爬虫实战,45.0,4.6
3,数据分析,69.0,4.9
4,算法图解,,4.7
"""

df = pd.read_csv(io.StringIO(csv))
print(df.describe().round(2))
print(df.info())
print(df.isna().sum())`,
          out: "         id  price  rating\ncount  4.00   3.00    4.00\nmean   2.50  57.67    4.75\nstd    1.29  12.06    0.13\nmin    1.00  45.00    4.60\n25%    1.75  52.00    4.68\n50%    2.50  59.00    4.75\n75%    3.25  64.00    4.82\nmax    4.00  69.00    4.90\n<class 'pandas.core.frame.DataFrame'>\nRangeIndex: 4 entries, 0 to 3\nData columns (total 4 columns):\n #   Column  Non-Null Count  Dtype  \n---  ------  --------------  -----  \n 0   id      4 non-null      int64  \n 1   title   4 non-null      object \n 2   price   3 non-null      float64\n 3   rating  4 non-null      float64\ndtypes: float64(2), int64(1), object(1)\nmemory usage: 184.0+ bytes\nNone\nid        0\ntitle     0\nprice     1\nrating    0\ndtype: int64",
        }],
        warn: '<code>describe()</code> 默认只统计数值列。想包含类别列用 <code>describe(include="all")</code>，但类别列的 mean 没有意义，别被数字骗了。'
      },
      {
        h: '读 csv 的常用参数',
        p: [
          '<code>read_csv(path, encoding="utf-8")</code>；分隔符不是逗号用 <code>sep=";"</code>；表头不在第一行用 <code>header=2</code>；只想读部分列用 <code>usecols=[...]</code>。',
          '大文件不要一次读进来：<code>chunksize=10000</code> 可以分块处理，内存占用可控。',
        ],
        code: [{
          cap: '读文件的常见配置', run: false,
          code: String.raw`import pandas as pd

df = pd.read_csv(
    "sales.csv",
    encoding="utf-8",
    sep=",",
    usecols=["date", "category", "amount"],
    dtype={"amount": "float64"},
    parse_dates=["date"],
)

# 分块读取大文件
for chunk in pd.read_csv("big.csv", chunksize=10000):
    process(chunk)`,
          out: ''
        }]
      }
    ],
    tasks: [
      {
        id: 'data2-t1', title: '体检这份数据', mode: 'tests', packages: ['pandas'],
        prompt: '<p>读入给定 csv 得到 <code>df</code>，然后求：行数 <code>n_rows</code>、列数 <code>n_cols</code>、<code>price</code> 列的空值数量 <code>missing_price</code>、<code>price</code> 列的平均值 <code>avg_price</code>（保留两位）。</p>',
        starter: 'import pandas as pd, io\n\ncsv = """id,title,price\n1,Python 入门,59.0\n2,爬虫实战,45.0\n3,数据分析,\n"""\ndf = pd.read_csv(io.StringIO(csv))\n\nn_rows = ?\nn_cols = ?\nmissing_price = ?\navg_price = ?\nprint(n_rows, n_cols, missing_price, avg_price)\n',
        tests: String.raw`assert n_rows == 3 and n_cols == 3, f"shape 不对：{n_rows}, {n_cols}"
assert missing_price == 1, f"price 空值应为 1，当前 {missing_price}"
assert avg_price == 52.0, f"avg_price 应为 52.0，当前 {avg_price}"
print("检查点通过")`,
        hint: '<code>df.shape</code> 拆包；空值 <code>df["price"].isna().sum()</code>；平均 <code>round(df["price"].mean(), 2)</code>。',
        solution: String.raw`n_rows, n_cols = df.shape
missing_price = df["price"].isna().sum()
avg_price = round(df["price"].mean(), 2)`
      },
      {
        id: 'data2-t2', title: '提取数值列的统计摘要', mode: 'tests', packages: ['pandas'],
        prompt: '<p>用 <code>describe()</code> 得到数值列摘要，把 <code>price</code> 列的最大值 <code>max_price</code>、中位数 <code>median_price</code> 取出来。</p><p>验证：max=69.0，median=59.0。</p>',
        starter: 'import pandas as pd, io\n\ncsv = """title,price\nA,59.0\nB,45.0\nC,69.0\nD,30.0\n"""\ndf = pd.read_csv(io.StringIO(csv))\n\ndesc = ?\nmax_price = ?\nmedian_price = ?\nprint(max_price, median_price)\n',
        tests: String.raw`assert max_price == 69.0, f"max_price 应为 69.0，当前 {max_price}"
assert median_price == 52.0, f"median_price 应为 52.0，当前 {median_price}"
print("检查点通过")`,
        hint: 'median 是排序后中间两个的平均：(45+59)/2 = 52。<code>desc.loc["max","price"]</code>、<code>desc.loc["50%","price"]</code>。',
        solution: String.raw`desc = df.describe()
max_price = desc.loc["max", "price"]
median_price = desc.loc["50%", "price"]`
      }
    ]
  },

  {
    id: 'data3', num: '数据 03', title: '挑出想要的数据', type: 'read', minutes: 35,
    desc: '按列、按位置、按条件从表里挑出想要的部分，学会组合多个条件。',
    intro: '分析 90% 的时间在「取子集」：取几列、取几行、取满足条件的行。四种写法必须熟。',
    sections: [
      {
        h: '选列与选行',
        p: [
          '<code>df["col"]</code> 取一列（Series），<code>df[["a","b"]]</code> 取多列（DataFrame）。',
          '<code>df.loc[行标签, 列标签]</code> 按标签取，<code>df.iloc[行位置, 列位置]</code> 按位置取。切片时 <code>loc</code> 是<strong>左闭右闭</strong>，<code>iloc</code> 是左闭右开——这是最容易记混的一点。',
        ],
        code: [{
          cap: 'loc 与 iloc', run: true, packages: ['pandas'],
          code: String.raw`import pandas as pd

df = pd.DataFrame({
    "title": ["A", "B", "C", "D"],
    "price": [59, 45, 69, 30],
    "rating": [4.8, 4.6, 4.9, 4.2],
})

print(df["price"])
print(df[["title", "price"]])
print(df.loc[0:1, ["title", "price"]])      # 标签，含 1
print(df.iloc[0:2, 0:2])                    # 位置，不含 2
print(df.loc[df["price"] > 50])
print(df.iloc[-1])`,
          out: "0    59\n1    45\n2    69\n3    30\nName: price, dtype: int64\n  title  price\n0     A     59\n1     B     45\n2     C     69\n3     D     30\n  title  price\n0     A     59\n1     B     45\n  title  price\n0     A     59\n1     B     45\n  title  price  rating\n0     A     59     4.8\n2     C     69     4.9\ntitle       D\nprice      30\nrating    4.2\nName: 3, dtype: object",
        }],
        tip: '记住一句话：<strong>loc 认名字、iloc 认位置</strong>。混用会导致「明明写了 1:3 却多一行/少一行」。'
      },
      {
        h: '条件筛选',
        p: [
          '布尔索引是主力：<code>df[df["price"] &gt; 50]</code>。多个条件用 <code>&amp;</code>（与）、<code>|</code>（或），每个条件必须用括号包住。',
          '常用辅助：<code>isin([...])</code> 属于集合、<code>between(a, b)</code> 区间、<code>str.contains("x")</code> 文本包含、<code>isna()</code> 空值。',
        ],
        code: [{
          cap: '组合条件', run: true, packages: ['pandas'],
          code: String.raw`import pandas as pd

df = pd.DataFrame({
    "title": ["Python 入门", "爬虫实战", "数据分析", "算法图解"],
    "category": ["基础", "爬虫", "数据", "基础"],
    "price": [59, 45, 69, 30],
    "stock": [10, 0, 5, 3],
})

print(df[df["price"] > 50]["title"].tolist())
print(df[(df["price"] > 40) & (df["stock"] > 0)]["title"].tolist())
print(df[df["category"].isin(["爬虫", "数据"])]["title"].tolist())
print(df[df["price"].between(40, 60)]["title"].tolist())
print(df[df["title"].str.contains("数据")]["title"].tolist())
print(df.query("price > 40 and stock == 0")["title"].tolist())`,
          out: "['Python 入门', '数据分析']\n['Python 入门', '数据分析']\n['爬虫实战', '数据分析']\n['Python 入门', '爬虫实战']\n['数据分析']\n['爬虫实战']"
        }],
        warn: '不要写 <code>df[df.a &gt; 1 and df.b &lt; 2]</code>：Python 的 <code>and</code> 作用在整列上会报「truth value is ambiguous」。必须用 <code>&amp;</code> 并给每个条件加括号。'
      }
    ],
    tasks: [
      {
        id: 'data3-t1', title: '按条件筛选并取列', mode: 'tests', packages: ['pandas'],
        prompt: '<p>从 <code>df</code> 中筛出「价格大于 50 且库存大于 0」的书，只取 <code>title</code> 与 <code>price</code> 两列，结果 <code>result</code> 按价格降序，索引重置。</p>',
        starter: 'import pandas as pd\n\ndf = pd.DataFrame({\n    "title": ["A", "B", "C", "D"],\n    "price": [59, 45, 69, 30],\n    "stock": [10, 0, 5, 3],\n})\n\nresult = ?\nprint(result)\n',
        tests: String.raw`assert list(result.columns) == ["title", "price"], f"列不对：{list(result.columns)}"
assert result["title"].tolist() == ["C", "A"], f"筛选/排序结果不对：{result['title'].tolist()}"
assert list(result.index) == [0, 1], f"索引应重置，当前 {list(result.index)}"
print("检查点通过")`,
        hint: '<code>df[(df["price"] > 50) & (df["stock"] > 0)][["title", "price"]].sort_values("price", ascending=False).reset_index(drop=True)</code>。',
        solution: String.raw`result = (
    df[(df["price"] > 50) & (df["stock"] > 0)][["title", "price"]]
    .sort_values("price", ascending=False)
    .reset_index(drop=True)
)`
      },
      {
        id: 'data3-t2', title: '用 loc 与 iloc 取子集', mode: 'tests', packages: ['pandas'],
        prompt: '<p>用 <code>loc</code> 取第 0~1 行、<code>title</code> 与 <code>price</code> 两列，存到 <code>by_loc</code>；用 <code>iloc</code> 取<strong>前两行</strong>、前两列，存到 <code>by_iloc</code>。</p><p>两者行内容应一致。</p>',
        starter: 'import pandas as pd\n\ndf = pd.DataFrame({\n    "title": ["A", "B", "C"],\n    "price": [59, 45, 69],\n    "rating": [4.8, 4.6, 4.9],\n})\n\nby_loc = ?\nby_iloc = ?\nprint(by_loc)\nprint(by_iloc)\n',
        tests: String.raw`assert by_loc.shape == (2, 2), f"by_loc 形状不对：{by_loc.shape}"
assert by_iloc.shape == (2, 2), f"by_iloc 形状不对：{by_iloc.shape}"
assert by_loc["title"].tolist() == ["A", "B"], f"by_loc 内容不对：{by_loc['title'].tolist()}"
assert by_iloc["title"].tolist() == ["A", "B"], f"by_iloc 内容不对：{by_iloc['title'].tolist()}"
assert list(by_loc.columns) == list(by_iloc.columns), "两边的列应相同"
print("检查点通过")`,
        hint: 'loc 用标签切片 <code>0:1</code>（含 1）；iloc 用位置切片 <code>0:2</code>（不含 2）。',
        solution: String.raw`by_loc = df.loc[0:1, ["title", "price"]]
by_iloc = df.iloc[0:2, 0:2]`
      },
      {
        id: 'data3-t3', title: '文本与集合筛选', mode: 'tests', packages: ['pandas'],
        prompt: '<p>筛出满足任一条件的书：分类属于 <code>["爬虫", "数据"]</code>，或书名包含「Python」。结果取 <code>title</code> 列，存成列表 <code>titles</code>。</p><p>验证得到 <code>["Python 入门", "爬虫实战", "数据分析"]</code>。</p>',
        starter: 'import pandas as pd\n\ndf = pd.DataFrame({\n    "title": ["Python 入门", "爬虫实战", "数据分析", "算法图解"],\n    "category": ["基础", "爬虫", "数据", "基础"],\n})\n\ntitles = ?\nprint(titles)\n',
        tests: String.raw`assert titles == ["Python 入门", "爬虫实战", "数据分析"], f"结果不对：{titles}"
print("检查点通过")`,
        hint: '<code>mask = df["category"].isin(["爬虫", "数据"]) | df["title"].str.contains("Python")</code>，再 <code>df[mask]["title"].tolist()</code>。',
        solution: String.raw`mask = df["category"].isin(["爬虫", "数据"]) | df["title"].str.contains("Python")
titles = df[mask]["title"].tolist()`
      }
    ]
  },

  {
    id: 'data4', num: '数据 04', title: '用几个数说清一列', type: 'read', minutes: 35,
    desc: '平均数、中位数、次数、比例、分位数和标准差，弄清每个数在说什么。',
    intro: '同一列数据，平均数和中位数可能讲两个故事。选错指标，结论就会错。',
    sections: [
      {
        h: '集中趋势：mean、median、mode',
        p: [
          '平均数受极端值影响大；中位数更稳健，适合收入、房价这类偏态分布；众数适合类别型数据（最常见的值）。',
          '判断用哪个：数据对称、无明显极端值 → mean；有长尾/极端值 → median；类别 → mode。',
        ],
        code: [{
          cap: '三种平均的差别', run: true, packages: ['pandas'],
          code: String.raw`import pandas as pd

normal = pd.Series([10, 20, 30, 40, 50])
skewed = pd.Series([10, 20, 30, 40, 5000])

print("对称：", normal.mean(), normal.median())
print("偏态：", skewed.mean(), skewed.median())

scores = pd.Series(["A", "B", "A", "C", "A"])
print("众数：", scores.mode().tolist())
print("次数：", scores.value_counts().to_dict())`,
          out: '对称： 30.0 30.0\n偏态： 1020.0 30.0\n众数： [\'A\']\n次数： {\'A\': 3, \'B\': 1, \'C\': 1}'
        }],
        warn: '报告「平均消费 1020 元」时，如果中位数只有 30，说明少数极端值拉高了平均。只报平均数是不诚实的。'
      },
      {
        h: '离散程度与分位数',
        p: [
          '<code>std()</code> 标准差衡量波动；<code>quantile(0.25/0.5/0.75)</code> 是分位数；<code>describe()</code> 一次给全。',
          '分位数比「最大/最小」更有用：它忽略极端值，能告诉你「大多数人的水平在哪」。',
        ],
        code: [{
          cap: '分布全貌', run: true, packages: ['pandas'],
          code: String.raw`import pandas as pd

amounts = pd.Series([12, 28, 6, 35, 20, 45, 8, 15, 60, 9])
print(amounts.describe().round(2))

print("25% 分位：", amounts.quantile(0.25))
print("75% 分位：", amounts.quantile(0.75))
print("标准差：", round(amounts.std(), 2))

print("占比：")
print((amounts / amounts.sum()).round(2).head())`,
          out: "count    10.00\nmean     23.80\nstd      18.01\nmin       6.00\n25%       9.75\n50%      17.50\n75%      33.25\nmax      60.00\ndtype: float64\n25% 分位： 9.75\n75% 分位： 33.25\n标准差： 18.01\n占比：\n0    0.05\n1    0.12\n2    0.03\n3    0.15\n4    0.08\ndtype: float64"
        }],
        tip: '标准差默认是「样本标准差」（分母 n-1）。计算总体标准差要 <code>std(ddof=0)</code>，别在报告里混用。'
      },
      {
        h: '类别型数据的统计',
        p: [
          '<code>value_counts()</code> 统计每个取值出现次数，默认按次数降序；<code>normalize=True</code> 直接给比例；<code>nunique()</code> 数有多少个不同值。',
        ],
        code: [{
          cap: '类别统计', run: true, packages: ['pandas'],
          code: String.raw`import pandas as pd

df = pd.DataFrame({"category": ["吃饭", "吃饭", "交通", "学习", "吃饭", "娱乐"]})
vc = df["category"].value_counts()
print(vc)
print(df["category"].value_counts(normalize=True).round(2))
print("不同类别数：", df["category"].nunique())
print("最常见：", vc.index[0], vc.iloc[0])`,
          out: "category\n吃饭    3\n交通    1\n学习    1\n娱乐    1\nName: count, dtype: int64\ncategory\n吃饭    0.50\n交通    0.17\n学习    0.17\n娱乐    0.17\nName: proportion, dtype: float64\n不同类别数： 4\n最常见： 吃饭 3",
        }]
      }
    ],
    tasks: [
      {
        id: 'data4-t1', title: '比较平均数与中位数', mode: 'tests', packages: ['pandas'],
        prompt: '<p>给定 <code>s = pd.Series([10, 20, 30, 40, 5000])</code>，求 <code>mean_v</code>、<code>median_v</code>，并说明哪个更能代表「大多数」：把布尔值存入 <code>median_better</code>（应为 True）。</p>',
        starter: 'import pandas as pd\ns = pd.Series([10, 20, 30, 40, 5000])\n\nmean_v = ?\nmedian_v = ?\nmedian_better = ?\nprint(mean_v, median_v, median_better)\n',
        tests: String.raw`assert mean_v == 1020.0, f"mean_v 应为 1020.0，当前 {mean_v}"
assert median_v == 30.0, f"median_v 应为 30.0，当前 {median_v}"
assert median_better is True, "偏态数据应认为中位数更合适"
print("检查点通过")`,
        hint: '<code>mean_v = s.mean()</code>、<code>median_v = s.median()</code>；<code>median_better = True</code>。',
        solution: String.raw`mean_v = s.mean()
median_v = s.median()
median_better = True`
      },
      {
        id: 'data4-t2', title: '类别占比与最常见值', mode: 'tests', packages: ['pandas'],
        prompt: '<p>给定类别 Series <code>s</code>，求：出现次数最多的类别 <code>top</code>、它的次数 <code>top_count</code>、类别总数 <code>n_cats</code>、以及「吃饭」的占比（保留两位小数）<code>share_eat</code>。</p>',
        starter: 'import pandas as pd\ns = pd.Series(["吃饭", "吃饭", "交通", "学习", "吃饭", "娱乐"])\n\nvc = ?\ntop = ?\ntop_count = ?\nn_cats = ?\nshare_eat = ?\nprint(top, top_count, n_cats, share_eat)\n',
        tests: String.raw`assert top == "吃饭" and top_count == 3, f"最常见值不对：{top}, {top_count}"
assert n_cats == 4, f"类别数应为 4，当前 {n_cats}"
assert share_eat == 0.5, f"吃饭占比应为 0.5，当前 {share_eat}"
print("检查点通过")`,
        hint: '<code>vc = s.value_counts()</code>，<code>top = vc.index[0]</code>、<code>top_count = vc.iloc[0]</code>；占比 <code>round(vc["吃饭"] / len(s), 2)</code>。',
        solution: String.raw`vc = s.value_counts()
top = vc.index[0]
top_count = int(vc.iloc[0])
n_cats = s.nunique()
share_eat = round(vc["吃饭"] / len(s), 2)`
      }
    ]
  },

  {
    id: 'data5', num: '数据 05', title: '把数据洗干净', type: 'read', minutes: 40,
    desc: '处理空值、重复、格式不统一和明显不对的值，把一份原始账单收拾干净。',
    intro: '清洗的目标不是「让数据好看」，而是「让计算可信」。空值、错类型、重复记录，都会让结论偏掉。',
    sections: [
      {
        h: '空值：先看清，再决定',
        p: [
          '<code>isna()</code> 找空值，<code>isna().sum()</code> 数每列多少，<code>isna().mean()</code> 看缺失比例。比例过高（如 >40%）的列基本不能用于分析。',
          '处理三选一：删除（<code>dropna</code>，数据少时慎用）、填充（<code>fillna</code> 均值/中位数/固定值/前值）、保留（某些分析默认忽略空值）。',
        ],
        code: [{
          cap: '空值处理', run: true, packages: ['pandas'],
          code: String.raw`import pandas as pd, io

csv = """item,amount,category
早餐,12,吃饭
午餐,,吃饭
地铁,6,交通
晚餐,28,
"""
df = pd.read_csv(io.StringIO(csv))
print(df)
print(df.isna().sum())

print(df["amount"].fillna(df["amount"].mean()).round(2))
print(df["category"].fillna("未知"))
print(df.dropna().shape)
print(df.dropna(subset=["amount"]).shape)`,
          out: "  item  amount category\n0   早餐    12.0       吃饭\n1   午餐     NaN       吃饭\n2   地铁     6.0       交通\n3   晚餐    28.0      NaN\nitem        0\namount      1\ncategory    1\ndtype: int64\n0    12.00\n1    15.33\n2     6.00\n3    28.00\nName: amount, dtype: float64\n0    吃饭\n1    吃饭\n2    交通\n3    未知\nName: category, dtype: object\n(2, 3)\n(3, 3)"
        }],
        warn: '不要直接 <code>df.dropna()</code> 了事：它会把「只缺一个字段」的整行都删掉。先看缺失分布，再决定按列还是按行处理。'
      },
      {
        h: '重复、类型与格式',
        p: [
          '<code>duplicated()</code> 找重复行，<code>drop_duplicates()</code> 去重（可指定 <code>subset</code> 按某几列判重，<code>keep="last"</code> 保留最后一条）。',
          '类型转换用 <code>astype</code>，但带符号/逗号的金额要先清洗；日期用 <code>pd.to_datetime</code>，文本用 <code>str.strip()</code> / <code>str.replace()</code> / <code>str.lower()</code>。',
        ],
        code: [{
          cap: '重复与清洗', run: true, packages: ['pandas'],
          code: String.raw`import pandas as pd

df = pd.DataFrame({
    "item": ["早餐", " 早餐 ", "地铁", "地铁"],
    "amount": ["12", "12", "6", "6"],
})
print(df.duplicated().sum())

df["item"] = df["item"].str.strip()
df = df.drop_duplicates()
print(df)

df["amount"] = df["amount"].astype(float)
print(df.dtypes["amount"])
print(df["amount"].sum())

prices = pd.Series(["¥1,299", "¥59", "暂无"])
clean = pd.to_numeric(prices.str.replace("¥", "").str.replace(",", ""), errors="coerce")
print(clean)`,
          out: "1\n  item amount\n0   早餐     12\n2   地铁      6\nfloat64\n18.0\n0    1299.0\n1      59.0\n2       NaN\ndtype: float64"
        }],
        tip: '<code>pd.to_numeric(errors="coerce")</code> 会把无法转换的值变成 NaN，是处理脏数字列最稳的方式。'
      },
      {
        h: '异常值：先理解，再处理',
        p: [
          '异常值不一定是错误：可能是真实的大额消费，也可能是录入错误（多打一个 0）。先看业务含义，再决定删除、修正还是保留并单独说明。',
          '常用识别方式：<code>describe()</code> 看极值、IQR 法（小于 Q1-1.5IQR 或大于 Q3+1.5IQR）、固定阈值（金额不能为负）。',
        ],
        code: [{
          cap: 'IQR 识别异常', run: true, packages: ['pandas'],
          code: String.raw`import pandas as pd

amounts = pd.Series([12, 28, 6, 35, 20, 45, 8, 15, 60, 9999])
q1, q3 = amounts.quantile(0.25), amounts.quantile(0.75)
iqr = q3 - q1
low, high = q1 - 1.5 * iqr, q3 + 1.5 * iqr
print(q1, q3, iqr, low, high)

normal = amounts[(amounts >= low) & (amounts <= high)]
print("剔除 1 个异常后均值：", round(normal.mean(), 2))
print("原始均值：", round(amounts.mean(), 2))`,
          out: "12.75 42.5 29.75 -31.875 87.125\n剔除 1 个异常后均值： 25.44\n原始均值： 1022.8"
        }],
        warn: '不要为了「让平均好看」而删异常值。删之前先确认它是录入错误，并在报告里写清处理规则。'
      }
    ],
    tasks: [
      {
        id: 'data5-t1', title: '填充与删除空值', mode: 'tests', packages: ['pandas'],
        prompt: '<p>给定含空值的 <code>df</code>：</p><ul><li>把 <code>amount</code> 的空值用该列均值填充，存到 <code>filled</code>（新表，不改原表）；</li><li>把 <code>category</code> 的空值填成 <code>"未知"</code>；</li><li>删除 <code>amount</code> 为空的行，得到 <code>dropped</code>，记录行数 <code>n_after</code>。</li></ul>',
        starter: 'import pandas as pd\n\ndf = pd.DataFrame({\n    "item": ["早餐", "午餐", "地铁"],\n    "amount": [12, None, 6],\n    "category": ["吃饭", None, "交通"],\n})\n\nfilled = ?\ndropped = ?\nn_after = ?\nprint(filled)\nprint(n_after)\n',
        tests: String.raw`assert filled["amount"].isna().sum() == 0, "amount 不应再有空值"
assert filled.loc[1, "amount"] == 9.0, f"空值应填均值 9.0，当前 {filled.loc[1, 'amount']}"
assert filled["category"].tolist() == ["吃饭", "未知", "交通"], f"category 填充不对：{filled['category'].tolist()}"
assert n_after == 2, f"删除后应剩 2 行，当前 {n_after}"
assert df["amount"].isna().sum() == 1, "不能修改原表"
print("检查点通过")`,
        hint: '用 <code>df.copy()</code> 再改；<code>fillna(df["amount"].mean())</code>；<code>dropna(subset=["amount"])</code>。',
        solution: String.raw`filled = df.copy()
filled["amount"] = filled["amount"].fillna(df["amount"].mean())
filled["category"] = filled["category"].fillna("未知")

dropped = df.dropna(subset=["amount"])
n_after = len(dropped)`
      },
      {
        id: 'data5-t2', title: '去重与清洗文本', mode: 'tests', packages: ['pandas'],
        prompt: '<p>给定 <code>df</code>（item 有前后空格、有重复行，amount 是字符串）：</p><p>1. 去掉 item 前后空格；2. 按 <code>item</code> 去重；3. 把 amount 转成 float。得到 <code>clean</code>，并把 <code>amount</code> 之和存入 <code>total</code>。</p>',
        starter: 'import pandas as pd\n\ndf = pd.DataFrame({\n    "item": [" 早餐 ", "早餐", "地铁", "地铁"],\n    "amount": ["12", "12", "6", "6"],\n})\n\nclean = ?\ntotal = ?\nprint(clean)\nprint(total)\n',
        tests: String.raw`assert clean.shape[0] == 2, f"去重后应剩 2 行，当前 {clean.shape[0]}"
assert clean["item"].tolist() == ["早餐", "地铁"], f"item 清洗不对：{clean['item'].tolist()}"
assert str(clean["amount"].dtype) == "float64", f"amount 应为 float64，当前 {clean['amount'].dtype}"
assert total == 18.0, f"total 应为 18.0，当前 {total}"
print("检查点通过")`,
        hint: '<code>df.assign(item=df["item"].str.strip())</code>，再 <code>drop_duplicates(subset=["item"])</code>，最后 <code>astype(float)</code>。',
        solution: String.raw`clean = df.copy()
clean["item"] = clean["item"].str.strip()
clean = clean.drop_duplicates(subset=["item"])
clean["amount"] = clean["amount"].astype(float)

total = clean["amount"].sum()`
      },
      {
        id: 'data5-t3', title: '把脏价格转成数字', mode: 'tests', packages: ['pandas'],
        prompt: '<p>给定字符串价格列 <code>s = pd.Series(["¥1,299", "¥59", "暂无", "45.5元"])</code>，清洗成数值 Series <code>nums</code>（无法转换的为 NaN），再求总和 <code>total</code>（忽略 NaN）。</p>',
        starter: 'import pandas as pd\ns = pd.Series(["¥1,299", "¥59", "暂无", "45.5元"])\n\nnums = ?\ntotal = ?\nprint(nums)\nprint(total)\n',
        tests: String.raw`assert nums.isna().sum() == 1, f"应只有 1 个 NaN，当前 {nums.isna().sum()}"
assert nums.iloc[0] == 1299.0 and nums.iloc[1] == 59.0, f"数值转换不对：{nums.tolist()}"
assert nums.iloc[3] == 45.5, f"45.5元 应转成 45.5，当前 {nums.iloc[3]}"
assert total == 1403.5, f"total 应为 1403.5，当前 {total}"
print("检查点通过")`,
        hint: '先 <code>str.replace("¥","").str.replace(",","").str.replace("元","")</code>，再 <code>pd.to_numeric(..., errors="coerce")</code>。',
        solution: String.raw`cleaned = (
    s.str.replace("¥", "")
     .str.replace(",", "")
     .str.replace("元", "")
)
nums = pd.to_numeric(cleaned, errors="coerce")
total = nums.sum()`
      }
    ]
  },

  {
    id: 'data6', num: '数据 06', title: '分组汇总与透视表', type: 'read', minutes: 35,
    desc: '用 groupby() 和 pivot_table() 回答「每个月、每个类别各花了多少」。',
    intro: '分组是分析的核心动作：把数据按某个维度切开，每组算一个指标。',
    sections: [
      {
        h: 'groupby 的基本形态',
        p: [
          '<code>df.groupby("列")["指标列"].sum()</code> 是最常用的一行；<code>.agg(["sum","mean","count"])</code> 一次算多个；多个分组列传列表。',
          '结果默认按分组键排序，可用 <code>sort_values</code> 再排。<code>reset_index()</code> 把索引变回普通列，方便后续处理。',
        ],
        code: [{
          cap: '分组求和多指标', run: true, packages: ['pandas'],
          code: String.raw`import pandas as pd

df = pd.DataFrame({
    "month": ["1月", "1月", "2月", "2月", "3月", "3月"],
    "category": ["吃饭", "交通", "吃饭", "娱乐", "交通", "吃饭"],
    "amount": [40, 10, 45, 60, 12, 50],
})

print(df.groupby("category")["amount"].sum().sort_values(ascending=False))
print(df.groupby("category")["amount"].agg(["sum", "mean", "count"]).round(1))
print(df.groupby(["month", "category"])["amount"].sum())
print(df.groupby("month")["amount"].sum().reset_index())`,
          out: "category\n吃饭    135\n娱乐     60\n交通     22\nName: amount, dtype: int64\n          sum  mean  count\ncategory                  \n交通         22  11.0      2\n吃饭        135  45.0      3\n娱乐         60  60.0      1\nmonth  category\n1月     交通          10\n       吃饭          40\n2月     吃饭          45\n       娱乐          60\n3月     交通          12\n       吃饭          50\nName: amount, dtype: int64\n  month  amount\n0    1月      50\n1    2月     105\n2    3月      62",
        }],
        tip: '<code>agg</code> 里可以传自定义函数，比如 <code>lambda x: x.max() - x.min()</code> 算极差。'
      },
      {
        h: 'pivot_table：二维交叉表',
        p: [
          '<code>pivot_table(index=行, columns=列, values=值, aggfunc=聚合)</code> 生成「行 × 列」的交叉表，是最直观的对比形式。',
          '<code>margins=True</code> 会加一行/一列合计；<code>fill_value=0</code> 把空缺填 0。<code>crosstab</code> 更适合统计频次。',
        ],
        code: [{
          cap: '透视表', run: true, packages: ['pandas'],
          code: String.raw`import pandas as pd

df = pd.DataFrame({
    "month": ["1月", "1月", "2月", "2月", "3月", "3月"],
    "category": ["吃饭", "交通", "吃饭", "娱乐", "交通", "吃饭"],
    "amount": [40, 10, 45, 60, 12, 50],
})

pt = df.pivot_table(
    index="month", columns="category", values="amount",
    aggfunc="sum", fill_value=0, margins=True,
)
print(pt)

print(df.pivot_table(index="category", values="amount", aggfunc="mean").round(1))`,
          out: "category  交通   吃饭  娱乐  All\nmonth                     \n1月        10   40   0   50\n2月         0   45  60  105\n3月        12   50   0   62\nAll       22  135  60  217\n          amount\ncategory        \n交通          11.0\n吃饭          45.0\n娱乐          60.0",
        }],
        warn: '<code>pivot_table</code> 默认对重复的 (index, columns) 组合取 mean。要合计必须显式写 <code>aggfunc="sum"</code>，否则数字会莫名其妙变小。'
      }
    ],
    tasks: [
      {
        id: 'data6-t1', title: '按类别分组求和多指标', mode: 'tests', packages: ['pandas'],
        prompt: '<p>按 <code>category</code> 分组，对 <code>amount</code> 求 <code>sum</code> 与 <code>mean</code>，结果存成 DataFrame <code>summary</code>（索引重置，列名为 <code>category, sum, mean</code>），按 sum 降序。</p>',
        starter: 'import pandas as pd\n\ndf = pd.DataFrame({\n    "category": ["吃饭", "吃饭", "交通", "娱乐"],\n    "amount": [40, 45, 10, 60],\n})\n\nsummary = ?\nprint(summary)\n',
        tests: String.raw`assert list(summary.columns) == ["category", "sum", "mean"], f"列名不对：{list(summary.columns)}"
assert summary.iloc[0]["category"] == "吃饭", f"应按 sum 降序，当前第一行 {summary.iloc[0]['category']}"
assert summary.iloc[0]["sum"] == 85, f"吃饭合计应为 85，当前 {summary.iloc[0]['sum']}"
assert summary.iloc[0]["mean"] == 42.5, f"吃饭均值应为 42.5，当前 {summary.iloc[0]['mean']}"
print("检查点通过")`,
        hint: '<code>df.groupby("category")["amount"].agg(["sum","mean"]).reset_index().sort_values("sum", ascending=False)</code>。',
        solution: String.raw`summary = (
    df.groupby("category")["amount"]
    .agg(["sum", "mean"])
    .reset_index()
    .sort_values("sum", ascending=False)
)`
      },
      {
        id: 'data6-t2', title: '做一张月度透视表', mode: 'tests', packages: ['pandas'],
        prompt: '<p>用 <code>pivot_table</code> 生成「月份 × 类别」的金额合计表，空缺填 0，存到 <code>pt</code>。再取「2月」这一行的总和 <code>feb_total</code>。</p><p>数据：1月吃饭40/交通10，2月吃饭45/娱乐60，3月交通12/吃饭50。</p>',
        starter: 'import pandas as pd\n\ndf = pd.DataFrame({\n    "month": ["1月","1月","2月","2月","3月","3月"],\n    "category": ["吃饭","交通","吃饭","娱乐","交通","吃饭"],\n    "amount": [40, 10, 45, 60, 12, 50],\n})\n\npt = ?\nfeb_total = ?\nprint(pt)\nprint(feb_total)\n',
        tests: String.raw`assert list(pt.index) == ["1月", "2月", "3月"], f"索引不对：{list(pt.index)}"
assert pt.loc["2月", "娱乐"] == 60, f"2月娱乐应为 60，当前 {pt.loc['2月','娱乐']}"
assert pt.loc["1月", "娱乐"] == 0, "空缺应填 0"
assert feb_total == 105, f"2月合计应为 105，当前 {feb_total}"
print("检查点通过")`,
        hint: '<code>pivot_table(index="month", columns="category", values="amount", aggfunc="sum", fill_value=0)</code>；feb_total 用 <code>pt.loc["2月"].sum()</code>。',
        solution: String.raw`pt = df.pivot_table(
    index="month", columns="category", values="amount",
    aggfunc="sum", fill_value=0,
)
feb_total = pt.loc["2月"].sum()`
      }
    ]
  },

  {
    id: 'data7', num: '数据 07', title: '把几张表拼起来', type: 'read', minutes: 35,
    desc: '用 merge() 按编号把评分和书目对上号，用 concat() 把几张表上下接起来。',
    intro: '真实数据总在多张表里：书目一张、评分一张、销量一张。分析前必须把它们按公共键拼起来。',
    sections: [
      {
        h: 'merge：数据库式的连接',
        p: [
          '<code>pd.merge(left, right, on="id", how="inner")</code> 是最常用形式。<code>how</code> 决定保留谁：inner（交集）、left（左表全保留）、right、outer（并集）。',
          '拼完一定要检查行数：inner 会丢匹配不上的行，left 会为匹配不上的行填 NaN。行数异常就说明键有问题。',
        ],
        code: [{
          cap: '四种 join', run: true, packages: ['pandas'],
          code: String.raw`import pandas as pd

books = pd.DataFrame({
    "id": [1, 2, 3],
    "title": ["Python 入门", "爬虫实战", "数据分析"],
    "price": [59, 45, 69],
})
ratings = pd.DataFrame({
    "id": [1, 2, 4],
    "rating": [4.8, 4.6, 4.9],
    "reviews": [120, 80, 200],
})

print(pd.merge(books, ratings, on="id", how="inner"))
print(pd.merge(books, ratings, on="id", how="left")[["id", "rating"]])
print(pd.merge(books, ratings, on="id", how="outer").shape)
print(pd.merge(books, ratings, on="id", how="left", indicator=True)["_merge"].value_counts())`,
          out: "   id      title  price  rating  reviews\n0   1  Python 入门     59     4.8      120\n1   2       爬虫实战     45     4.6       80\n   id  rating\n0   1     4.8\n1   2     4.6\n2   3     NaN\n(4, 5)\n_merge\nboth          2\nleft_only     1\nright_only    0\nName: count, dtype: int64",
        }],
        warn: '两张表如果键名不同，用 <code>left_on="book_id", right_on="id"</code>。键的数据类型必须一致（一个是 int、一个是 str 会匹配不上）。'
      },
      {
        h: 'concat：上下堆叠',
        p: [
          '<code>pd.concat([df1, df2], ignore_index=True)</code> 把结构相同的表上下接起来，常用于「每月一个文件」的合并。',
          '<code>axis=1</code> 可以左右拼接（按索引对齐），但更推荐用 merge 显式指定键，避免索引错位。',
        ],
        code: [{
          cap: '堆叠与对齐', run: true, packages: ['pandas'],
          code: String.raw`import pandas as pd

jan = pd.DataFrame({"month": ["1月", "1月"], "amount": [40, 10]})
feb = pd.DataFrame({"month": ["2月", "2月"], "amount": [45, 60]})

all_month = pd.concat([jan, feb], ignore_index=True)
print(all_month)
print(all_month.groupby("month")["amount"].sum())

extra = pd.DataFrame({"note": ["A", "B"]})
print(pd.concat([all_month, extra], axis=1))`,
          out: "  month  amount\n0    1月      40\n1    1月      10\n2    2月      45\n3    2月      60\nmonth\n1月     50\n2月    105\nName: amount, dtype: int64\n  month  amount note\n0    1月      40    A\n1    1月      10    B\n2    2月      45  NaN\n3    2月      60  NaN",
        }],
        tip: '<code>ignore_index=True</code> 会重建 0..n 的索引。不加重叠的索引在后续筛选时很容易出错。'
      }
    ],
    tasks: [
      {
        id: 'data7-t1', title: '按 id 合并两张表', mode: 'tests', packages: ['pandas'],
        prompt: '<p><code>books</code>（id, title, price）与 <code>ratings</code>（id, rating），用 inner join 合并得到 <code>merged</code>；再算「价格 > 50 的书」的平均评分 <code>avg_rating</code>（保留两位）。</p><p>验证行数为 2，avg_rating = 4.8。</p>',
        starter: 'import pandas as pd\n\nbooks = pd.DataFrame({"id": [1, 2, 3], "title": ["A", "B", "C"], "price": [59, 45, 69]})\nratings = pd.DataFrame({"id": [1, 2, 4], "rating": [4.8, 4.6, 4.9]})\n\nmerged = ?\navg_rating = ?\nprint(merged)\nprint(avg_rating)\n',
        tests: String.raw`assert len(merged) == 2, f"inner join 应只有 2 行，当前 {len(merged)}"
assert set(merged["id"]) == {1, 2}, f"匹配的 id 不对：{set(merged['id'])}"
assert avg_rating == 4.8, f"平均评分应为 4.8，当前 {avg_rating}"
assert "rating" in merged.columns and "price" in merged.columns, "合并后应同时有 rating 与 price"
print("检查点通过")`,
        hint: '<code>pd.merge(books, ratings, on="id", how="inner")</code>；再 <code>round(merged.loc[merged["price"] > 50, "rating"].mean(), 2)</code>。',
        solution: String.raw`merged = pd.merge(books, ratings, on="id", how="inner")
avg_rating = round(merged.loc[merged["price"] > 50, "rating"].mean(), 2)`
      },
      {
        id: 'data7-t2', title: '用 left join 保留全部书目', mode: 'tests', packages: ['pandas'],
        prompt: '<p>用 <code>how="left"</code> 合并，得到 <code>left_merged</code>（3 行）。找出没有评分的书目，书名存成列表 <code>no_rating</code>。</p>',
        starter: 'import pandas as pd\n\nbooks = pd.DataFrame({"id": [1, 2, 3], "title": ["A", "B", "C"]})\nratings = pd.DataFrame({"id": [1, 2, 4], "rating": [4.8, 4.6, 4.9]})\n\nleft_merged = ?\nno_rating = ?\nprint(left_merged)\nprint(no_rating)\n',
        tests: String.raw`assert len(left_merged) == 3, f"left join 应保留 3 行，当前 {len(left_merged)}"
assert no_rating == ["C"], f"没有评分的书应为 ['C']，当前 {no_rating}"
assert left_merged["rating"].isna().sum() == 1, "应有一行评分为空"
print("检查点通过")`,
        hint: '<code>left_merged[left_merged["rating"].isna()]["title"].tolist()</code>。',
        solution: String.raw`left_merged = pd.merge(books, ratings, on="id", how="left")
no_rating = left_merged[left_merged["rating"].isna()]["title"].tolist()`
      }
    ]
  },

  {
    id: 'data8', num: '数据 08', title: '把数字画成图', type: 'read', minutes: 35,
    desc: '用 matplotlib 和 pandas 画折线图、柱状图、直方图和散点图，画出清楚、不骗人的图。',
    intro: '图的目的是「让人一眼看懂结论」，不是「证明我会画图」。选错图型比不画更糟。',
    sections: [
      {
        h: '四种图对应四类问题',
        p: [
          '<strong>折线</strong>：随时间变化（月度支出趋势）。<strong>柱状</strong>：类别对比（各分类金额）。<strong>直方</strong>：分布形态（单笔金额集中在哪个区间）。<strong>散点</strong>：两个变量的关系（价格 vs 评分）。',
        ],
        table: {
          head: ['问题', '图型', 'pandas 调用'],
          rows: [
            ['随时间怎么变', '折线', 'df.plot(x="month", y="amount")'],
            ['哪个类别最多', '柱状', 'series.plot(kind="bar")'],
            ['数值怎么分布', '直方', 'series.plot(kind="hist", bins=10)'],
            ['两个变量有关系吗', '散点', 'df.plot(kind="scatter", x=, y=)'],
          ]
        },
        code: [{
          cap: '画图代码（本地运行，需 matplotlib）', run: false,
          code: String.raw`import pandas as pd
import matplotlib.pyplot as plt

df = pd.DataFrame({
    "month": ["1月", "2月", "3月", "4月"],
    "amount": [120, 180, 150, 210],
})

plt.rcParams["font.sans-serif"] = ["PingFang SC", "Microsoft YaHei"]  # 中文
plt.rcParams["axes.unicode_minus"] = False

fig, axes = plt.subplots(1, 2, figsize=(10, 3.5))

df.plot(x="month", y="amount", marker="o", ax=axes[0], legend=False,
        title="月度支出趋势")
axes[0].set_ylabel("金额（元）")

df.set_index("month")["amount"].plot(kind="bar", ax=axes[1], title="月度对比")

plt.tight_layout()
plt.savefig("monthly.png", dpi=150)`,
          out: ''
        }],
        tip: '浏览器版不加载 matplotlib（体积大且渲染慢），本节示例请在本地运行。判题只考「图表数据准备」，不考画图。'
      },
      {
        h: '不骗人的四条原则',
        p: [
          '<strong>一、纵轴从 0 开始</strong>（柱状图尤其重要，截断会放大差异）。<strong>二、标题写结论不写变量名</strong>：「3 月支出比 1 月高 75%」比「月度支出」有用。',
          '<strong>三、标注单位和样本量</strong>。<strong>四、颜色不超过 5 种</strong>，并且不要用红绿表达「好/坏」之外的含义。',
        ],
        list: [
          '类别很多时，先排序再画，读者才知道该看哪根柱子。',
          '时间跨度长时，考虑按周/月聚合，而不是画几百个点。',
          '同一张图不要塞两个量纲不同的指标（金额和百分比）。',
          '图下面写一句「所以呢」——没有结论的图只是装饰。',
        ]
      },
      {
        h: '把图的数据先算好',
        p: [
          '画图之前，先把「要画的那张表」算出来：按月的合计、按类别的排序、直方图的分箱。这一步是纯 pandas，和画图工具无关。',
          '这样即使换工具（Excel、BI、前端图表库），你的数据准备逻辑也能复用。',
        ],
        code: [{
          cap: '图表数据准备', run: true, packages: ['pandas'],
          code: String.raw`import pandas as pd

df = pd.DataFrame({
    "month": ["1月", "1月", "2月", "2月", "3月"],
    "category": ["吃饭", "交通", "吃饭", "娱乐", "吃饭"],
    "amount": [40, 10, 45, 60, 50],
})

monthly = df.groupby("month")["amount"].sum()
print(monthly)

bins = pd.cut(df["amount"], bins=[0, 20, 40, 60, 100], labels=["0-20", "20-40", "40-60", "60-100"])
print(bins.value_counts().sort_index())

print(df.sort_values("amount", ascending=False)[["category", "amount"]].head(3))`,
          out: "month\n1月     50\n2月    105\n3月     50\nName: amount, dtype: int64\namount\n0-20      1\n20-40     1\n40-60     3\n60-100    0\nName: count, dtype: int64\n  category  amount\n3       娱乐      60\n4       吃饭      50\n2       吃饭      45",
        }]
      }
    ],
    tasks: [
      {
        id: 'data8-t1', title: '准备折线图数据', mode: 'tests', packages: ['pandas'],
        prompt: '<p>按 <code>month</code> 汇总 <code>amount</code>，得到 Series <code>monthly</code>（按月份升序）。再用它算出环比增长 <code>growth</code>（本月/上月 - 1，保留两位，第一月为 NaN）。</p>',
        starter: 'import pandas as pd\n\ndf = pd.DataFrame({\n    "month": ["1月","1月","2月","2月","3月"],\n    "amount": [40, 10, 45, 60, 50],\n})\n\nmonthly = ?\ngrowth = ?\nprint(monthly)\nprint(growth)\n',
        tests: String.raw`assert monthly.tolist() == [50, 105, 50], f"月度合计不对：{monthly.tolist()}"
assert round(float(growth.iloc[1]), 2) == 1.1, f"2月环比应为 1.1，当前 {growth.iloc[1]}"
assert pd.isna(growth.iloc[0]), "1月环比应为 NaN"
print("检查点通过")`,
        hint: '<code>monthly = df.groupby("month")["amount"].sum()</code>；<code>growth = (monthly / monthly.shift(1) - 1).round(2)</code>。',
        solution: String.raw`monthly = df.groupby("month")["amount"].sum()
growth = (monthly / monthly.shift(1) - 1).round(2)`
      },
      {
        id: 'data8-t2', title: '给直方图分箱', mode: 'tests', packages: ['pandas'],
        prompt: '<p>把 <code>amount</code> 按区间 <code>[0,20,40,60,100]</code> 分箱，标签为 <code>["0-20","20-40","40-60","60-100"]</code>，统计每箱数量存成 Series <code>bin_counts</code>（按区间顺序）。</p><p>数据：[12, 28, 6, 35, 20, 45, 8, 15, 60, 9]，验证合计 10 条。</p>',
        starter: 'import pandas as pd\n\ndf = pd.DataFrame({"amount": [12, 28, 6, 35, 20, 45, 8, 15, 60, 9]})\n\nbins = ?\nbin_counts = ?\nprint(bin_counts)\n',
        tests: String.raw`assert bin_counts.sum() == 10, f"总数应为 10，当前 {bin_counts.sum()}"
assert list(bin_counts.index) == ["0-20", "20-40", "40-60", "60-100"], f"箱顺序不对：{list(bin_counts.index)}"
assert bin_counts["0-20"] == 6, f"0-20 应有 6 条，当前 {bin_counts['0-20']}"
print("检查点通过")`,
        hint: '用 <code>pd.cut(df["amount"], bins=[0,20,40,60,100], labels=[...], include_lowest=True)</code> 再 <code>value_counts().sort_index()</code>。',
        solution: String.raw`bins = pd.cut(
    df["amount"],
    bins=[0, 20, 40, 60, 100],
    labels=["0-20", "20-40", "40-60", "60-100"],
    include_lowest=True,
)
bin_counts = bins.value_counts().sort_index()`
      }
    ]
  },

  {
    id: 'data9', num: '数据 09', title: '综合项目一：分析一年的记账本', type: 'practice', minutes: 55,
    desc: '从提问到写报告走完六步，回答一年的钱花在哪儿、哪几个月多、该从哪儿省。',
    intro: '这份数据是 12 个月的记账记录。你要回答三个问题，并给出可执行的建议。',
    sections: [
      {
        h: '先定问题，再看数据',
        p: [
          '问题一：哪类支出最多？问题二：哪个月支出最高、为什么？问题三：如果每月省 10%，一年能省多少？',
          '数据字段：<code>date</code>（日期字符串）、<code>category</code>（类别）、<code>amount</code>（金额）。先检查类型、空值、重复，再开始算。',
        ],
        code: [{
          cap: '数据长这样', run: true, packages: ['pandas'],
          code: String.raw`import pandas as pd, io

csv = """date,category,amount
2026-01-03,吃饭,42
2026-01-08,交通,12
2026-02-05,吃饭,88
2026-02-14,娱乐,120
2026-03-02,学习,69
2026-03-21,吃饭,60
"""

df = pd.read_csv(io.StringIO(csv), parse_dates=["date"])
print(df.dtypes)
print(df["date"].dt.month)
print(df.groupby(df["date"].dt.month)["amount"].sum())`,
          out: "date        datetime64[ns]\ncategory            object\namount               int64\ndtype: object\n0    1\n1    1\n2    2\n3    2\n4    3\n5    3\nName: date, dtype: int32\ndate\n1     54\n2    208\n3    129\nName: amount, dtype: int64",
        }],
        tip: '<code>parse_dates=["date"]</code> 之后可以用 <code>.dt.month</code>、<code>.dt.dayofweek</code> 提取时间特征，这是时间分析的关键。'
      }
    ],
    tasks: [
      {
        id: 'data9-t1', title: '清洗并检查数据', mode: 'tests', packages: ['pandas'],
        prompt: '<p>给定 <code>df</code>（含重复行与一个空金额），做三件事：</p><p>1. 删除完全重复的行；2. 删除 <code>amount</code> 为空的行；3. 把 <code>date</code> 转成日期类型。</p><p>最终行数 <code>n</code>，并确认 <code>amount</code> 是数值类型。</p>',
        starter: 'import pandas as pd\n\ndf = pd.DataFrame({\n    "date": ["2026-01-03", "2026-01-03", "2026-02-05", "2026-03-02"],\n    "category": ["吃饭", "吃饭", "吃饭", "学习"],\n    "amount": [42, 42, None, 69],\n})\n\nclean = ?\nn = ?\nprint(clean)\nprint(n)\n',
        tests: String.raw`assert n == 2, f"清洗后应剩 2 行，当前 {n}"
assert str(clean["date"].dtype).startswith("datetime64"), f"date 应为日期类型，当前 {clean['date'].dtype}"
assert clean["amount"].isna().sum() == 0, "amount 不应有空值"
assert clean["date"].dt.month.tolist() == [1, 3], f"月份提取不对：{clean['date'].dt.month.tolist()}"
print("检查点通过")`,
        hint: '<code>drop_duplicates()</code> → <code>dropna(subset=["amount"])</code> → <code>pd.to_datetime</code>，最后 <code>len(clean)</code>。',
        solution: String.raw`clean = (
    df.drop_duplicates()
      .dropna(subset=["amount"])
      .assign(date=lambda d: pd.to_datetime(d["date"]))
      .reset_index(drop=True)
)
n = len(clean)`
      },
      {
        id: 'data9-t2', title: '回答三个问题', mode: 'tests', packages: ['pandas'],
        prompt: '<p>基于清洗后的 <code>df</code>（2026 年 1~6 月数据，字段 date/category/amount）：</p><p>1. 支出最高的类别 <code>top_cat</code> 及其金额 <code>top_cat_amount</code>；<br>2. 支出最高的月份 <code>top_month</code>（整数月份）；<br>3. 全年总额 <code>year_total</code>，以及「每月省 10%」能省的金额 <code>save_10</code>（保留两位）。</p>',
        starter: 'import pandas as pd\n\ndf = pd.DataFrame({\n    "date": pd.to_datetime(["2026-01-03","2026-01-08","2026-02-05","2026-02-14","2026-03-02","2026-03-21"]),\n    "category": ["吃饭","交通","吃饭","娱乐","学习","吃饭"],\n    "amount": [42,12,88,120,69,60],\n})\n\nby_cat = ?\ntop_cat = ?\ntop_cat_amount = ?\nby_month = ?\ntop_month = ?\nyear_total = ?\nsave_10 = ?\nprint(top_cat, top_cat_amount, top_month, year_total, save_10)\n',
        tests: String.raw`assert top_cat == "吃饭", f"最高类别应为吃饭，当前 {top_cat}"
assert top_cat_amount == 190, f"吃饭合计应为 190，当前 {top_cat_amount}"
assert top_month == 2, f"最高月份应为 2 月，当前 {top_month}"
assert year_total == 391, f"总额应为 391，当前 {year_total}"
assert save_10 == 39.1, f"省 10% 应为 39.1，当前 {save_10}"
print("检查点通过")`,
        hint: 'by_month 用 <code>df.groupby(df["date"].dt.month)["amount"].sum()</code>，<code>idxmax()</code> 取最大月份。',
        solution: String.raw`by_cat = df.groupby("category")["amount"].sum().sort_values(ascending=False)
top_cat = by_cat.index[0]
top_cat_amount = by_cat.iloc[0]

by_month = df.groupby(df["date"].dt.month)["amount"].sum()
top_month = int(by_month.idxmax())

year_total = df["amount"].sum()
save_10 = round(year_total * 0.1, 2)`
      },
      {
        id: 'data9-t3', title: '写出一段结论', mode: 'tests', packages: ['pandas'],
        prompt: '<p>数据已经算好了（<code>top_cat</code>、<code>top_cat_amount</code>、<code>year_total</code>、<code>top_month</code>、<code>by_month</code>），你只需要把它们拼成一句结论 <code>conclusion</code>，格式严格为：</p><p><code>吃饭最多，共 190 元，占 48.6%；2 月支出最高，为 208 元。</code></p>',
        starter: 'import pandas as pd\n\ndf = pd.DataFrame({\n    "date": pd.to_datetime(["2026-01-03","2026-01-08","2026-02-05","2026-02-14","2026-03-02","2026-03-21"]),\n    "category": ["吃饭","交通","吃饭","娱乐","学习","吃饭"],\n    "amount": [42,12,88,120,69,60],\n})\n\nby_cat = df.groupby("category")["amount"].sum().sort_values(ascending=False)\ntop_cat = by_cat.index[0]\ntop_cat_amount = int(by_cat.iloc[0])\nby_month = df.groupby(df["date"].dt.month)["amount"].sum()\ntop_month = int(by_month.idxmax())\nyear_total = int(df["amount"].sum())\n\nconclusion = ?\nprint(conclusion)\n',
        tests: String.raw`assert conclusion == "吃饭最多，共 190 元，占 48.6%；2 月支出最高，为 208 元。", f"结论格式不对：{conclusion!r}"
print("检查点通过")`,
        hint: '占比用 <code>{top_cat_amount / year_total:.1%}</code>，2 月金额 <code>by_month.loc[top_month]</code> 转 int。',
        solution: String.raw`conclusion = (
    f"{top_cat}最多，共 {top_cat_amount} 元，占 {top_cat_amount / year_total:.1%}；"
    f"{top_month} 月支出最高，为 {int(by_month.loc[top_month])} 元。"
)`
      }
    ]
  },

  {
    id: 'data10', num: '数据 10', title: '综合项目二：给书店写一份分析报告', type: 'practice', minutes: 55,
    desc: '自己提问题，检查两张表，分析书目和评分，写一份「发现」和「建议」分开的报告。',
    intro: '这一节没有标准答案：问题由你提，但要能被数据回答；结论由你写，但要能被数字支撑。',
    sections: [
      {
        h: '两张表与三个问题',
        p: [
          '<code>books</code>（id, title, category, price, stock）与 <code>ratings</code>（id, rating, reviews）。问题：① 哪类书最贵/最便宜？② 评分与价格有关系吗？③ 哪些书该补货、哪些该促销？',
          '注意：评分表可能缺某些书（left join 后为 NaN），库存为 0 的书不能直接算「可售」销售额。',
        ],
        code: [{
          cap: '两张表拼起来', run: true, packages: ['pandas'],
          code: String.raw`import pandas as pd

books = pd.DataFrame({
    "id": [1, 2, 3, 4],
    "title": ["Python 入门", "爬虫实战", "数据分析", "算法图解"],
    "category": ["基础", "爬虫", "数据", "基础"],
    "price": [59, 45, 69, 30],
    "stock": [10, 0, 5, 3],
})
ratings = pd.DataFrame({
    "id": [1, 2, 3],
    "rating": [4.8, 4.6, 4.9],
    "reviews": [120, 80, 200],
})

merged = pd.merge(books, ratings, on="id", how="left")
print(merged)
print(merged.groupby("category")["price"].mean().round(2))
print(merged[merged["stock"] == 0][["title", "stock"]])`,
          out: "   id      title category  price  stock  rating  reviews\n0   1  Python 入门       基础     59     10     4.8    120.0\n1   2       爬虫实战       爬虫     45      0     4.6     80.0\n2   3       数据分析       数据     69      5     4.9    200.0\n3   4       算法图解       基础     30      3     NaN      NaN\ncategory\n基础    44.5\n数据    69.0\n爬虫    45.0\nName: price, dtype: float64\n  title  stock\n1  爬虫实战      0",
        }],
        tip: '写报告时把「发现」和「建议」分开：发现是数据说了什么，建议是你要谁做什么。混在一起读者分不清哪个是事实。'
      }
    ],
    tasks: [
      {
        id: 'data10-t1', title: '合并两张表并检查缺失', mode: 'tests', packages: ['pandas'],
        prompt: '<p>用 left join 合并 <code>books</code> 与 <code>ratings</code>，得到 <code>merged</code>；统计没有评分的书数量 <code>no_rating_count</code>，并把它们的书名存成 <code>no_rating_titles</code>。</p>',
        starter: 'import pandas as pd\n\nbooks = pd.DataFrame({"id": [1, 2, 3, 4], "title": ["A", "B", "C", "D"], "price": [59, 45, 69, 30]})\nratings = pd.DataFrame({"id": [1, 2, 3], "rating": [4.8, 4.6, 4.9]})\n\nmerged = ?\nno_rating_count = ?\nno_rating_titles = ?\nprint(merged)\nprint(no_rating_count, no_rating_titles)\n',
        tests: String.raw`assert len(merged) == 4, f"left join 应保留 4 行，当前 {len(merged)}"
assert no_rating_count == 1, f"无评分书应为 1 本，当前 {no_rating_count}"
assert no_rating_titles == ["D"], f"无评分书名不对：{no_rating_titles}"
print("检查点通过")`,
        hint: '合并后 <code>merged["rating"].isna()</code> 即为无评分；数量用 <code>sum()</code>，书名用 <code>.tolist()</code>。',
        solution: String.raw`merged = pd.merge(books, ratings, on="id", how="left")
no_rating_count = int(merged["rating"].isna().sum())
no_rating_titles = merged[merged["rating"].isna()]["title"].tolist()`
      },
      {
        id: 'data10-t2', title: '算分类均价与评分相关性', mode: 'tests', packages: ['pandas'],
        prompt: '<p>基于 <code>merged</code>：</p><p>1. 按 <code>category</code> 算平均价格，存成 Series <code>avg_price_by_cat</code>；<br>2. 算 <code>price</code> 与 <code>rating</code> 的相关系数 <code>corr</code>（保留两位）。</p><p>数据里基础类均价 44.5，爬虫 45，数据 69；相关性约为 0.98。</p>',
        starter: 'import pandas as pd\n\nmerged = pd.DataFrame({\n    "title": ["A","B","C","D"],\n    "category": ["基础","爬虫","数据","基础"],\n    "price": [59,45,69,30],\n    "rating": [4.8,4.6,4.9,4.2],\n})\n\navg_price_by_cat = ?\ncorr = ?\nprint(avg_price_by_cat)\nprint(corr)\n',
        tests: String.raw`assert avg_price_by_cat["基础"] == 44.5, f"基础类均价应为 44.5，当前 {avg_price_by_cat.get('基础')}"
assert avg_price_by_cat["数据"] == 69, f"数据类均价应为 69，当前 {avg_price_by_cat.get('数据')}"
assert abs(corr - 0.98) < 0.02, f"相关系数应约为 0.98，当前 {corr}"
assert -1 <= corr <= 1, "相关系数必须在 -1 到 1 之间"
print("检查点通过")`,
        hint: '<code>merged.groupby("category")["price"].mean()</code>；<code>round(merged["price"].corr(merged["rating"]), 2)</code>。',
        solution: String.raw`avg_price_by_cat = merged.groupby("category")["price"].mean()
corr = round(merged["price"].corr(merged["rating"]), 2)`
      },
      {
        id: 'data10-t3', title: '生成补货与促销清单', mode: 'tests', packages: ['pandas'],
        prompt: '<p>基于 <code>merged</code>：</p><p>1. 库存为 0 的书名清单 <code>restock</code>；<br>2. 库存大于 0 且评分低于 4.6 的书名清单 <code>promote</code>（用于促销）；<br>3. 生成报告结论 <code>summary</code>，格式：<code>共 4 本，需补货 1 本，建议促销 1 本。</code></p>',
        starter: 'import pandas as pd\n\nmerged = pd.DataFrame({\n    "title": ["A","B","C","D"],\n    "stock": [10,0,5,3],\n    "rating": [4.8,4.6,4.9,4.2],\n})\n\nrestock = ?\npromote = ?\nsummary = ?\nprint(restock, promote)\nprint(summary)\n',
        tests: String.raw`assert restock == ["B"], f"补货清单不对：{restock}"
assert promote == ["D"], f"促销清单不对：{promote}"
assert summary == "共 4 本，需补货 1 本，建议促销 1 本。", f"结论格式不对：{summary!r}"
print("检查点通过")`,
        hint: '<code>(merged["stock"] > 0) & (merged["rating"] < 4.6)</code>；summary 用 len 拼接。',
        solution: String.raw`restock = merged[merged["stock"] == 0]["title"].tolist()
promote = merged[(merged["stock"] > 0) & (merged["rating"] < 4.6)]["title"].tolist()
summary = f"共 {len(merged)} 本，需补货 {len(restock)} 本，建议促销 {len(promote)} 本。"`
      }
    ]
  }
];
