import json, re, time, os, sys
from playwright.sync_api import sync_playwright

ROOT='/home/user/Doubao/chats/38458603453436674/python-course'
CAT=sorted([s for s in json.load(open('/tmp/catalog2.json')) if '\n' not in s], key=lambda x:(-len(x),x))
CACHE_PATH=os.path.join(ROOT,'tools','sogou-cache.json')
CACHE=json.load(open(CACHE_PATH)) if os.path.exists(CACHE_PATH) else {}
SEP='|||'
LANGCODE={'en':'en','fr':'fr','es':'es'}

def batches(strings, limit=620, maxn=16):
    cur=[]; size=0
    for s in strings:
        add=len(s)+(len(SEP) if cur else 0)
        if cur and (size+add>limit or len(cur)>=maxn):
            yield cur; cur=[]; size=0
        cur.append(s); size+=len(s)+(len(SEP) if len(cur)>1 else 0)
    if cur: yield cur

def output_text(pg):
    return pg.locator('.trans-to').inner_text()

def parse_output(txt):
    parts=txt.split('\n\n')
    if len(parts)>=2:
        body=parts[1]
    else:
        body=txt
    return re.split(r'\s*[|｜]{3}\s*',body)

def translate_lang(lang):
    todo=[s for s in CAT if f'{lang}\x00{s}' not in CACHE]
    print(f'[{lang}] todo {len(todo)} / {sum(map(len,todo))} chars',flush=True)
    bs=list(batches(todo)); print(f'[{lang}] {len(bs)} batches',flush=True)
    with sync_playwright() as p:
        b=p.chromium.launch(executable_path='/usr/local/bin/chromium',args=['--no-sandbox'])
        pg=b.new_page(); pg.goto('https://fanyi.sogou.com/',wait_until='domcontentloaded',timeout=60000); pg.wait_for_timeout(1500)
        pg.locator('.tl-selector').click(); pg.wait_for_timeout(200)
        pg.locator(f'.lang-list [lang="{LANGCODE[lang]}"]').click(); pg.wait_for_timeout(300)
        for bi,chunk in enumerate(bs):
            q=SEP.join(chunk)
            pg.locator('#trans-input').fill(q)
            ok=False
            for wait in range(16):
                pg.wait_for_timeout(600)
                out=output_text(pg)
                if '出错误' in out or '翻译失败' in out: break
                parts=parse_output(out)
                # first part must be non-empty and segment count match
                if out and len(parts)==len(chunk) and not any(x.strip()=='' for x in parts):
                    ok=True; break
            if not ok:
                # split into halves recursively via smaller batches
                print(f'[{lang}] batch {bi} failed len={len(q)}',flush=True)
                raise SystemExit(1)
            for s,t in zip(chunk,parts): CACHE[f'{lang}\x00{s}']=t.strip()
            if bi%5==0:
                json.dump(CACHE,open(CACHE_PATH,'w'),ensure_ascii=False)
                print(f'[{lang}] {bi+1}/{len(bs)}',flush=True)
        json.dump(CACHE,open(CACHE_PATH,'w'),ensure_ascii=False)
        b.close()
    print(f'[{lang}] done',flush=True)

if __name__=='__main__':
    for lang in (sys.argv[1:] or ['en','fr','es']):
        translate_lang(lang)
