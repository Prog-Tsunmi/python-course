import json, re, time, html, os, sys, requests
from concurrent.futures import ThreadPoolExecutor, as_completed

ROOT='/home/user/Doubao/chats/38458603453436674/python-course'
CAT=json.load(open('/tmp/catalog2.json'))
CACHE_PATH=os.path.join(ROOT,'tools','i18n-cache.json')
CACHE=json.load(open(CACHE_PATH)) if os.path.exists(CACHE_PATH) else {}

LANGS={
 'en':{'pair':'zh-CN|en','email':'pythoncourse.en@gmail.com'},
 'fr':{'pair':'zh-CN|fr','email':'pythoncourse.fr@gmail.com'},
 'es':{'pair':'zh-CN|es','email':'pythoncourse.es@gmail.com'},
 'yue':{'pair':'zh-CN|yue','email':'pythoncourse.yue@gmail.com'},
}
SEP=' ||| '

def split_trans(s):
    s=html.unescape(s).replace('&#10;','\n')
    parts=re.split(r'\s*[|｜]{3}\s*',s)
    return [p.strip() for p in parts]

def call(lang, q):
    cfg=LANGS[lang]
    params={'q':q,'langpair':cfg['pair'],'de':cfg['email']}
    for attempt in range(3):
        try:
            r=requests.get('https://api.mymemory.translated.net/get',params=params,timeout=40)
            j=r.json()
            if j.get('quotaFinished'):
                return {'error':'quota'}
            t=(j.get('responseData') or {}).get('translatedText')
            if not t or 'MYMEMORY WARNING' in t:
                return {'error':t or 'empty'}
            return {'text':t}
        except Exception as e:
            time.sleep(1+attempt)
    return {'error':'network'}

def batches(strings, limit=820):
    cur=[]; size=0
    for s in strings:
        add=len(s)+(len(SEP) if cur else 0)
        if cur and size+add>limit:
            yield cur; cur=[]; size=0
        cur.append(s); size+=len(s)+(len(SEP) if len(cur)>1 else 0)
    if cur: yield cur

def translate(lang):
    cfg=LANGS[lang]
    todo=[s for s in CAT if (lang,s) not in CACHE]
    print(f'[{lang}] todo {len(todo)} strings, {sum(map(len,todo))} chars', flush=True)
    bs=list(batches(todo))
    print(f'[{lang}] {len(bs)} batches', flush=True)
    done=0
    def one(b):
        q=SEP.join(b)
        res=call(lang,q)
        if 'text' not in res: return b,None,res.get('error')
        parts=split_trans(res['text'])
        if len(parts)!=len(b):
            # fallback per-string
            out=[]
            for s in b:
                rr=call(lang,s)
                if 'text' not in rr: return b,None,rr.get('error')
                out.append(split_trans(rr['text'])[0])
            return b,out,None
        return b,parts,None
    with ThreadPoolExecutor(max_workers=3) as ex:
        futs=[ex.submit(one,b) for b in bs]
        for f in as_completed(futs):
            b,out,err=f.result()
            if err or not out or len(out)!=len(b):
                print('ERR',err,len(b),(b[0][:20] if b else ''),flush=True)
                raise SystemExit(1)
            for s,t in zip(b,out): CACHE[f'{lang}\x00{s}']=t
            done+=len(b)
            if done%300<20:
                print(f'[{lang}] {done}/{len(todo)}',flush=True)
                json.dump(CACHE,open(CACHE_PATH,'w'),ensure_ascii=False)
    json.dump(CACHE,open(CACHE_PATH,'w'),ensure_ascii=False)
    print(f'[{lang}] complete',flush=True)

if __name__=='__main__':
    langs=sys.argv[1:] or list(LANGS)
    for lang in langs: translate(lang)
