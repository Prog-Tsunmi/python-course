import json, re, os, time, hashlib, requests
from opencc import OpenCC

ROOT='/home/user/Doubao/chats/38458603453436674/python-course'
CAT=sorted([s for s in json.load(open('/tmp/catalog2.json')) if '\n' not in s], key=lambda x:(-len(x),x))
CACHE_PATH=os.path.join(ROOT,'tools','i18n-cache.json')
CACHE=json.load(open(CACHE_PATH)) if os.path.exists(CACHE_PATH) else {}
SEP='|||'
MARK='⟦{}⟧'

def pack(strings):
    return ''.join(MARK.format(i)+s for i,s in enumerate(strings))

def unpack(out,n):
    if not out: return None
    pos=[(m.start(), int(m.group(1))) for m in re.finditer(r'⟦(\d+)⟧', out)]
    res={}
    for idx,(start,num) in enumerate(pos):
        end=pos[idx+1][0] if idx+1<len(pos) else len(out)
        res[num]=out[start+len(MARK.format(num)):end].strip()
    if all(i in res and res[i] for i in range(n)):
        return [res[i] for i in range(n)]
    return None

def batches(strings, limit=2000, maxn=50):
    cur=[]; size=0
    for s in strings:
        add=len(s)+(len(SEP) if cur else 0)
        if cur and (size+add>limit or len(cur)>=maxn):
            yield cur; cur=[]; size=0
        cur.append(s); size+=len(s)+(len(SEP) if len(cur)>1 else 0)
    if cur: yield cur

def split(s):
    return re.split(r'\s*[|｜]{3}\s*', s)

def hunyuan(q):
    for attempt in range(4):
        try:
            r=requests.post('https://fanyi.sogou.com/api/transpc/hunyuan/translate',json={'text':q,'from_lang':'zh-CHS','to_lang':'en'},timeout=40)
            j=r.json()
            if j.get('status')==0: return j['data']['content']
        except Exception:
            time.sleep(1+attempt)
    return None

class Sogou:
    def __init__(self):
        self.s=requests.Session()
        html=self.s.get('https://fanyi.sogou.com/',headers={'User-Agent':'Mozilla/5.0'},timeout=30).text
        self.sec=re.search(r'"secretCode":([0-9]+)',html).group(1)
        self.uid=re.search(r'"uuid":"([^"]+)"',html).group(1)
    def tr(self,q,frm,to):
        sig=hashlib.md5((frm+to+q+self.sec).encode()).hexdigest()
        p={'from':frm,'to':to,'text':q,'client':'pc','fr':'browser_pc','needQc':1,'s':sig,'uuid':self.uid,'exchange':False}
        for attempt in range(4):
            try:
                j=self.s.post('https://fanyi.sogou.com/api/transpc/text/result',json=p,headers={'Referer':'https://fanyi.sogou.com/','User-Agent':'Mozilla/5.0'},timeout=40).json()
                if j.get('status')==0:
                    return j['data']['translate'].get('dit','')
            except Exception:
                pass
            time.sleep(1+attempt)
        return None

def translate_en():
    todo=[s for s in CAT if f'en\x00{s}' not in CACHE]
    bs=list(batches(todo)); print('en batches',len(bs),'chars',sum(map(len,todo)),flush=True)
    for i,b in enumerate(bs):
        q=pack(b); out=hunyuan(q)
        if not out: raise SystemExit(f'hunyuan fail batch {i}')
        parts=unpack(out,len(b))
        if not parts:
            # retry smaller
            if len(b)==1: raise SystemExit('segment mismatch single')
            for s in b:
                o=hunyuan(s); CACHE[f'en\x00{s}']=(o or '').strip()
        else:
            for s,t in zip(b,parts): CACHE[f'en\x00{s}']=t.strip()
        if i%5==0:
            json.dump(CACHE,open(CACHE_PATH,'w'),ensure_ascii=False); print('en',i+1,'/',len(bs),flush=True)
    json.dump(CACHE,open(CACHE_PATH,'w'),ensure_ascii=False)

def translate_from_en(lang, to):
    sg=Sogou()
    todo=[s for s in CAT if f'{lang}\x00{s}' not in CACHE and f'en\x00{s}' in CACHE]
    bs=list(batches(todo,limit=1800,maxn=30)); print(lang,'batches',len(bs),flush=True)
    for i,b in enumerate(bs):
        q=pack([CACHE[f'en\x00{s}'] for s in b])
        out=sg.tr(q,'en',to)
        if not out: raise SystemExit(f'{lang} fail batch {i} {len(q)}')
        parts=unpack(out,len(b))
        if not parts:
            if len(b)==1: raise SystemExit(f'{lang} segment mismatch single')
            for s in b:
                o=sg.tr(CACHE[f'en\x00{s}'],'en',to); CACHE[f'{lang}\x00{s}']=(o or '').strip()
        else:
            for s,t in zip(b,parts): CACHE[f'{lang}\x00{s}']=t.strip()
        if i%5==0:
            json.dump(CACHE,open(CACHE_PATH,'w'),ensure_ascii=False); print(lang,i+1,'/',len(bs),flush=True)
    json.dump(CACHE,open(CACHE_PATH,'w'),ensure_ascii=False)

# 粤语：繁体书面粤语。用香港繁体 + 粤语常用字词替换，UI 词条另有手工覆盖。
CANTO=[
 ('的','嘅'),('是','係'),('不是','唔係'),('不是','唔係'),('不','唔'),('没有','冇'),('没有','冇'),
 ('什么','乜嘢'),('为什么','點解'),('怎么','點樣'),('怎样','點樣'),('这','呢'),('那','嗰'),('哪','邊'),
 ('他','佢'),('她','佢'),('他们','佢哋'),('她们','佢哋'),('我们','我哋'),('你们','你哋'),
 ('给','畀'),('看','睇'),('说','講'),('想','想'),('要','要'),('可以','可以'),('能','可以'),
 ('在','喺'),('和','同'),('跟','同'),('从','由'),('到','到'),('些','啲'),('一点','啲'),
 ('现在','而家'),('今天','今日'),('明天','聽日'),('昨天','昨日'),('这里','呢度'),('那里','嗰度'),
 ('哪里','邊度'),('这个','呢個'),('那个','嗰個'),('哪个','邊個'),('这样','咁樣'),('那样','嗰樣'),
 ('很','好'),('非常','非常'),('马上','即刻'),('马上','即刻'),('刚刚','啱啱'),('一起','一齊'),
 ('东西','嘢'),('事情','事'),('小孩','細路'),('小孩','細路'),('钱','錢'),('吃','食'),('喝','飲'),
 ('走','行'),('跑','走'),('站','企'),('扔','掟'),('拿','攞'),('找','搵'),('回','返'),('来','嚟'),('去','去'),
 ('关','閂'),('开','開'),('关掉','閂咗'),('打开','打開'),('做完','做完'),('看完','睇完'),
 ('了','咗'),('过','過'),('着','住'),('得','得'),('地','咁'),('们','哋'),
 ('如果','如果'),('但是','但係'),('因为','因為'),('所以','所以'),('而且','而且'),('还是','定係'),
 ('或者','或者'),('然后','跟住'),('最后','最後'),('首先','首先'),('其实','其實'),('可能','可能'),
 ('需要','需要'),('使用','用'),('点击','撳'),('点一下','撳一下'),('按钮','掣'),('运行','運行'),
 ('代码','程式碼'),('程序','程式'),('软件','軟件'),('文件','檔案'),('文件夹','資料夾'),('数据','數據'),
 ('网络','網絡'),('信息','資訊'),('默认','預設'),('打印','列印'),('设置','設定'),('保存','儲存'),
 ('加载','載入'),('支持','支援'),('视频','影片'),('在线','線上'),('离线','離線'),('质量','質素'),
 ('项目','項目'),('用户','用戶'),('登录','登入'),('账号','帳戶'),('密码','密碼'),('鼠标','滑鼠'),
 ('屏幕','螢幕'),('内存','記憶體'),('字符串','字串'),('数组','陣列'),('对象','物件'),('类','類'),
 ('函数','函數'),('变量','變數'),('循环','迴圈'),('列表','清單'),('字典','字典'),('元组','元組'),
 ('异常','例外'),('错误','錯誤'),('报错','報錯'),('调试','除錯'),('测试','測試'),('发布','發佈'),
 ('安装','安裝'),('环境','環境'),('依赖','依賴'),('包','套件'),('模块','模組'),('导入','匯入'),
 ('返回','傳回'),('输入','輸入'),('输出','輸出'),('结果','結果'),('问题','問題'),('方法','方法'),
 ('例子','例子'),('示例','範例'),('章节','章節'),('课程','課程'),('学习','學習'),('学生','學生'),
 ('老师','老師'),('练习','練習'),('答案','答案'),('提示','提示'),('参考','參考'),('笔记','筆記'),
 ('进度','進度'),('完成','完成'),('开始','開始'),('继续','繼續'),('下一步','下一步'),('上一页','上一頁'),
 ('首页','首頁'),('页面','頁面'),('网站','網站'),('浏览器','瀏覽器'),('手机','手機'),('电脑','電腦'),
 ('本地','本機'),('服务器','伺服器'),('数据库','資料庫'),('接口','介面'),('请求','請求'),('响应','回應'),
 ('爬虫','爬蟲'),('网页','網頁'),('链接','連結'),('下载','下載'),('上传','上載'),('图片','圖片'),
 ('视频','影片'),('音频','音訊'),('目录','目錄'),('文件','檔案'),('表格','表格'),('图表','圖表'),
]

def yue_text(s):
    s=OpenCC('s2hk').convert(s)
    for a,b in CANTO:
        s=s.replace(a,b)
    return s

def translate_yue():
    for s in CAT:
        CACHE[f'yue\x00{s}']=yue_text(s)
    json.dump(CACHE,open(CACHE_PATH,'w'),ensure_ascii=False)

if __name__=='__main__':
    import sys
    mode=sys.argv[1] if len(sys.argv)>1 else 'all'
    if mode in ('all','en'): translate_en()
    if mode in ('all','fr'): translate_from_en('fr','fr')
    if mode in ('all','es'): translate_from_en('es','es')
    if mode in ('all','yue'): translate_yue()
