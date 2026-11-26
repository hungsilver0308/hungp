import json,sys,os,subprocess,concurrent.futures as cf
sys.path.insert(0,'/home/claude/work/maps');sys.path.insert(0,'.')
from fr import url
import render
W={'377':(22,17),'350':(11,14),'580':(21,14)}
info=json.load(open('info.json'));names=set()
for mid,(ox,oy) in W.items():
  render.INFO[mid]=dict(info[mid],off=[ox*512,oy*512])
  for n in render.need(mid,0,0,7,7):names.add(n)
print('need',len(names))
idxf='sprites/index.json';idx=json.load(open(idxf)) if os.path.exists(idxf) else {}
todo=[n for n in names if n not in idx]
def get(n):
  p=n.encode('latin1').decode('gbk')
  r=subprocess.run(['curl','-sS','-f','-m','60',url(p)],capture_output=True)
  return n,(r.stdout if r.returncode==0 and r.stdout else None)
k=len(idx)
with cf.ThreadPoolExecutor(12) as ex:
  for n,d in ex.map(get,todo):
    if d:k+=1;fn='s%d.spr'%k;open('sprites/'+fn,'wb').write(d);idx[n]=fn
    else:print('miss',n.encode('latin1').decode('gbk','replace'))
json.dump(idx,open(idxf,'w'));print('have',len(idx))
