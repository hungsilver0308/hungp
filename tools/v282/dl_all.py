import json,concurrent.futures as cf,sys,time
from fetch import get
need=json.load(open('need.json'))
def job(k):
  sx,name=k.split('/')
  for a in range(3):
    try:
      d=get('\\spr\\npcres\\%s\\%s.spr'%('man' if sx=='m' else 'woman',name));return k,len(d)
    except Exception as e:
      err=str(e);time.sleep(2)
  return k,'ERR '+err
done=0;bad=[]
with cf.ThreadPoolExecutor(6) as ex:
  for k,r in ex.map(job,need):
    done+=1
    if isinstance(r,str):bad.append((k,r))
    if done%250==0:print(done,len(bad),flush=True)
json.dump(bad,open('dl_bad.json','w'));print('DONE',done,'bad',len(bad),flush=True)
