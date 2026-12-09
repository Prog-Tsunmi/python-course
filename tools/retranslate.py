import json,re,hashlib,time,sys,requests
ROOT='/home/user/Doubao/chats/38458603453436674/python-course'
lang=sys.argv[1]
c=json.load(open(ROOT+'/tools/i18n-cache.json'))
srcs=json.load(open(ROOT+'/tools/i18n-catalog.json'))
srcs=[s for s in dict.fromkeys(srcs) if c.get('en\x00'+s)]
s=requests.Session(); h=s.get('https://fanyi.sogou.com/',headers={'User-Agent':'Mozilla/5.0'},timeout=30).text
sec=re.search(r'"secretCode":([0-9]+)',h).group(1); uid=re.search(r'"uuid":"([^"]+)"',h).group(1)
def tr(q):
 sig=hashlib.md5(('en'+lang+q+sec).encode()).hexdigest()
 p={'from':'en','to':lang,'text':q,'client':'pc','fr':'browser_pc','needQc':1,'s':sig,'uuid':uid,'exchange':False}
 r=s.post('https://fanyi.sogou.com/api/transpc/text/result',json=p,headers={'Referer':'https://fanyi.sogou.com/','User-Agent':'Mozilla/5.0'},timeout=60).json()
 try: return r['data']['translate']['dit']
 except Exception: return ''
todo=[]
for x in srcs:
 en=c['en\x00'+x]; cur=c.get(f'{lang}\x00{x}')
 if not cur or cur==en or re.search(r'Too many requests|errorCode|请求过于频繁',str(cur),re.I): todo.append(x)
print(lang,'todo',len(todo),flush=True)
batch=[]; size=0
def flush(batch):
 if not batch: return
 parts=[f'⟦{i}⟧{c["en\x00"+x]}' for i,x in enumerate(batch)]
 q='\n'.join(parts)
 out=tr(q)
 ok=0
 for i,x in enumerate(batch):
  m=re.search(rf'⟦{i}⟧(.+?)(?=⟦{i+1}⟧|$)',out,re.S)
  if m:
   v=m.group(1).strip()
   if v and v!=c['en\x00'+x]: c[f'{lang}\x00{x}']=v; ok+=1
  else:
   v=tr(c['en\x00'+x])
   if v and v!=c['en\x00'+x]: c[f'{lang}\x00{x}']=v; ok+=1
 print('batch',len(batch),'ok',ok,'outlen',len(out),flush=True)
for x in todo:
 en=c['en\x00'+x]
 if size+len(en)>500 and batch: flush(batch); batch=[]; size=0; time.sleep(0.25)
 batch.append(x); size+=len(en)+8
flush(batch)
json.dump(c,open(ROOT+'/tools/i18n-cache.json','w'),ensure_ascii=False)
print('done')
