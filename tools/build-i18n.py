import json, os, re
from opencc import OpenCC

ROOT='/home/user/Doubao/chats/38458603453436674/python-course'
cat=json.load(open(ROOT+'/tools/i18n-catalog.json'))
cache=json.load(open(os.path.join(ROOT,'tools','i18n-cache.json')))
missing=json.load(open('/tmp/missing-en.json')) if os.path.exists('/tmp/missing-en.json') else []
cat=list(dict.fromkeys(cat+missing))
def plain(s): return re.sub(r'\s+',' ',str(s)).strip()

MANUAL={
 'en':{
  '小白学 Python':'Python from Zero',
  '从零基础到工程实践的 Python 闯关教程：66 节课程、141 道自动判题练习，浏览器本地运行，答对解锁下一节。':'A hands-on Python course from beginner to practical engineering: 66 lessons, 141 auto-graded exercises, runs locally in the browser, and unlocks the next lesson once you answer correctly.',
  '66 节 Python 闯关课程、141 道自动判题练习，浏览器本地运行，无需安装环境。':'54 Python lessons, 141 auto-graded exercises, runs locally in your browser with no setup required.',
  '小白学 Python · 浏览器里就能跑':'Python from Zero · Run it right in your browser',
  '练习进度':'Exercises completed',
  '未解锁':'Locked',
  '六大板块、':'Six sections, ',
  '节课、':'lessons, ',
  '道自动判题练习。':'auto-graded exercises. ',
  '个板块':'sections','节课程':'lessons','道练习':'exercises',

  '，做完整节练习就解锁下一节，像游戏通关一样把 Python 学扎实。 不用装环境，浏览器里就能运行真正的 Python。':'Complete every exercise in a lesson to unlock the next one—build Python skills like clearing levels in a game. No setup needed: run real Python right in your browser.',
  '← 考试中心':'← Exam center','；查询：':' Query: ','async def + await + asyncio.gather 并发，理解「单线程也能并发」。':'async def + await + asyncio.gather for concurrency: understand how a single thread can still be concurrent.','🔒 未解锁':'🔒 Locked','闯关版':'Guided','自由版':'Free','复习版':'Review','道练习':'exercises',
  '第':'Lesson','节':'','中文':'Chinese','粵語':'Cantonese',
 },
 'fr':{
  '小白学 Python':'Python pour débutants',
  '从零基础到工程实践的 Python 闯关教程：66 节课程、141 道自动判题练习，浏览器本地运行，答对解锁下一节。':'Un cours de Python pratique, du niveau débutant à l’ingénierie : 66 leçons, 141 exercices auto-corrigés, exécutés localement dans le navigateur, avec déblocage de la leçon suivante après une bonne réponse.',
  '66 节 Python 闯关课程、141 道自动判题练习，浏览器本地运行，无需安装环境。':'66 leçons de Python, 141 exercices auto-corrigés, exécutés localement dans le navigateur, sans installation.',
  '小白学 Python · 浏览器里就能跑':'Python pour débutants · Directement dans le navigateur',
  '练习进度':'Exercices validés',
  '未解锁':'Verrouillé',
  '六大板块、':'Six sections, ',
  '节课、':'leçons, ',
  '道自动判题练习。':'exercices auto-corrigés. ',
  '个板块':'sections','节课程':'leçons','中文':'Chinois','粵語':'Cantonais',
  '，做完整节练习就解锁下一节，像游戏通关一样把 Python 学扎实。 不用装环境，浏览器里就能运行真正的 Python。':'Terminez tous les exercices d’une leçon pour débloquer la suivante — progressez comme dans un jeu. Aucune installation : exécutez du vrai Python dans votre navigateur.',
  '← 考试中心':'← Centre d’examens','；查询：':' Requête : ','async def + await + asyncio.gather 并发，理解「单线程也能并发」。':'async def + await + asyncio.gather pour la concurrence : comprenez qu’un seul thread peut aussi être concurrent.','🔒 未解锁':'🔒 Verrouillé','闯关版':'Guidé','自由版':'Libre','复习版':'Révision','道练习':'exercices',

 },
 'es':{
  '小白学 Python':'Python desde cero',
  '从零基础到工程实践的 Python 闯关教程：66 节课程、141 道自动判题练习，浏览器本地运行，答对解锁下一节。':'Un curso práctico de Python, desde principiante hasta ingeniería: 66 lecciones, 141 ejercicios autocorregidos, se ejecuta localmente en el navegador y desbloquea la siguiente lección al responder correctamente.',
  '66 节 Python 闯关课程、141 道自动判题练习，浏览器本地运行，无需安装环境。':'66 lecciones de Python, 141 ejercicios autocorregidos, se ejecuta localmente en el navegador sin instalar nada.',
  '小白学 Python · 浏览器里就能跑':'Python desde cero · Directamente en el navegador',
  '练习进度':'Ejercicios completados',
  '未解锁':'Bloqueado',
  '六大板块、':'Seis secciones, ',
  '节课、':'lecciones, ',
  '道自动判题练习。':'ejercicios autocorregidos. ',
  '个板块':'secciones','节课程':'lecciones','中文':'Chino','粵語':'Cantonés',
  '，做完整节练习就解锁下一节，像游戏通关一样把 Python 学扎实。 不用装环境，浏览器里就能运行真正的 Python。':'Completa todos los ejercicios de una lección para desbloquear la siguiente, como en un juego. Sin instalar nada: ejecuta Python real en tu navegador.',
  '← 考试中心':'← Centro de exámenes','；查询：':' Consulta: ','async def + await + asyncio.gather 并发，理解「单线程也能并发」。':'async def + await + asyncio.gather para la concurrencia: entiende cómo un solo hilo también puede ser concurrente.','🔒 未解锁':'🔒 Bloqueado','闯关版':'Guiado','自由版':'Libre','复习版':'Repaso','道练习':'ejercicios',

 },
 'yue':{
  '小白学 Python':'由零開始學 Python',
  '从零基础到工程实践的 Python 闯关教程：66 节课程、141 道自动判题练习，浏览器本地运行，答对解锁下一节。':'由零基礎到工程實踐嘅 Python 闖關教程：66 節課程、141 道自動判題練習，喺瀏覽器本機運行，答啱就解鎖下一節。',
  '66 节 Python 闯关课程、141 道自动判题练习，浏览器本地运行，无需安装环境。':'66 節 Python 闖關課程、141 道自動判題練習，喺瀏覽器本機運行，毋須安裝環境。',
  '小白学 Python · 浏览器里就能跑':'由零開始學 Python · 喺瀏覽器直接運行',
  '练习进度':'練習進度',
  '未解锁':'未解鎖',
  '六大板块、':'六個板塊、',
  '节课、':'節課、',
  '道自动判题练习。':'道自動判題練習。',
  '个板块':'個板塊','節課程':'節課程','中文':'中文','粵語':'粵語',
  '，做完整节练习就解锁下一节，像游戏通关一样把 Python 学扎实。 不用装环境，浏览器里就能运行真正的 Python。':'做完整節練習就解鎖下一節，好似打機通關咁將 Python 學紮實。唔使裝環境，喺瀏覽器就可以運行真正嘅 Python。',
  '搜索':'搜尋',
  '全站搜索':'全站搜尋',
  '搜索章节、小节或练习题':'搜尋章節、小節或練習題',
  '输入关键词，搜索章节、小节或练习题':'輸入關鍵詞，搜尋章節、小節或練習題',
  '没有找到匹配内容':'搵唔到符合嘅內容',
  '搜索索引加载失败，请刷新页面重试':'搜尋索引載入失敗，請重新整理頁面再試',
  '章节':'章節','小节':'小節','练习':'練習',
  '↑↓ 选择 · Enter 打开 · Esc 关闭':'↑↓ 揀選 · Enter 開啟 · Esc 關閉',
  '← 考试中心':'← 考試中心','；查询：':'；查詢：','async def + await + asyncio.gather 并发，理解「单线程也能并发」。':'async def + await + asyncio.gather 併發，理解「單執行緒都可以併發」。','🔒 未解锁':'🔒 未解鎖','闯关版':'闖關','自由版':'自由','复习版':'複習','道练习':'道練習',

 },
}

def convert_yue(s):
    s=OpenCC('s2hk').convert(s)
    # 粤语常用书面用字（只在独立词或高频位置替换，避免破坏英文/代码）
    pairs=[('的','嘅'),('是','係'),('不是','唔係'),('不','唔'),('没有','冇'),('什么','乜嘢'),('为什么','點解'),('怎么','點樣'),('这','呢'),('那','嗰'),('他','佢'),('他们','佢哋'),('我们','我哋'),('你们','你哋'),('给','畀'),('看','睇'),('说','講'),('在','喺'),('和','同'),('些','啲'),('现在','而家'),('今天','今日'),('明天','聽日'),('昨天','昨日'),('这里','呢度'),('那里','嗰度'),('这个','呢個'),('那个','嗰個'),('这样','咁樣'),('很','好'),('东西','嘢'),('吃','食'),('喝','飲'),('拿','攞'),('找','搵'),('来','嚟'),('了','咗'),('点击','撳'),('按钮','掣'),('运行','執行'),('代码','程式碼'),('程序','程式'),('软件','軟件'),('文件','檔案'),('数据','數據'),('信息','資訊'),('默认','預設'),('打印','列印'),('设置','設定'),('保存','儲存'),('加载','載入'),('支持','支援'),('视频','影片'),('在线','線上'),('离线','離線'),('质量','質素'),('用户','用戶'),('登录','登入'),('账号','帳戶'),('鼠标','滑鼠'),('屏幕','螢幕'),('内存','記憶體'),('字符串','字串'),('数组','陣列'),('对象','物件'),('变量','變數'),('循环','迴圈'),('列表','清單'),('异常','例外'),('错误','錯誤'),('测试','測試'),('发布','發佈'),('安装','安裝'),('环境','環境'),('依赖','依賴'),('模块','模組'),('导入','匯入'),('返回','傳回'),('输入','輸入'),('输出','輸出'),('问题','問題'),('示例','範例'),('章节','章節'),('课程','課程'),('学习','學習'),('练习','練習'),('进度','進度'),('完成','完成'),('开始','開始'),('继续','繼續'),('页面','頁面'),('网站','網站'),('浏览器','瀏覽器'),('手机','手機'),('电脑','電腦'),('本地','本機'),('服务器','伺服器'),('数据库','資料庫'),('请求','請求'),('响应','回應'),('爬虫','爬蟲'),('网页','網頁'),('链接','連結'),('下载','下載'),('上传','上載'),('图片','圖片'),('目录','目錄'),('表格','表格'),('图表','圖表')]
    for a,b in pairs: s=s.replace(a,b)
    return s

# 粤语术语订正：早期替换规则把「本地」误写成「本咁」、「站点」误写成「企點」等，
# 这些值进入缓存后被反复复用，所以在生成阶段统一订正，保证每次构建结果一致。
YUE_FIX=[('離線套件套件','離線包'),('套件套件','套件'),('本咁','本機'),('企點','站點'),
         ('佢們','佢哋'),('我哋們','我哋'),('你哋們','你哋'),('佢人','其他人'),('唔要做','唔好做')]
def fix_yue(v):
    for a,b in YUE_FIX: v=v.replace(a,b)
    return v

for lang in ['en','fr','es','yue']:
    out={}
    for s in cat:
        key=plain(s)
        if not key: continue
        v=cache.get(f'{lang}\x00{s}')
        if v is None: v=cache.get(f'{lang}\x00{key}')
        if v is None and lang=='yue': v=convert_yue(s)
        if v is None: continue
        if lang=='yue':
            for a,b in [('它','佢'),('怎麼','點樣'),('為什麼','點解'),('什麼','乜嘢'),('沒有','冇'),('這個','呢個'),('這樣','咁樣')]: v=v.replace(a,b)
            v=fix_yue(v)
        out[key]=v
    for k,v in MANUAL[lang].items(): out[plain(k)]=v
    path=f'{ROOT}/assets/i18n/{lang}.js'
    open(path,'w').write(f"/* {lang} catalog. Generated from zh-CN; code samples stay unchanged. */\nexport default "+json.dumps(out,ensure_ascii=False,separators=(',',':'))+"\n;\n")
    print(lang,len(out),os.path.getsize(path))
