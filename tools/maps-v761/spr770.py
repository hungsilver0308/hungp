import json,sys,subprocess,concurrent.futures as cf
sys.path.insert(0,'/home/claude/work/maps');sys.path.insert(0,'.')
from fr import url
import render
from render import records
M=json.load(open('/tmp/allmaps.json'));M['9037']['path']=M['37']['path'];M['9176']['path']=M['176']['path']
rect=json.load(open('/home/claude/work/audit/rect.json'));names=set()
for k in rect:
  sh=[M[k]['off'][0]%512,M[k]['off'][1]%512];render.INFO[k]=dict(path=M[k]['path'],rect=rect[k],off=[M[k]['off'][0]-sh[0],M[k]['off'][1]-sh[1]],shift=sh)
  t,c,o=records(k,0,0,8,8)
  names|={n for n,*_ in c}|{x['name'] for x in o}|{n for n,*_ in t}
idx=render.spr_index();todo=[n.decode('latin1') for n in names if n.decode('latin1') not in idx]
print('need',len(todo),flush=True)
def get(n):
  p=n.encode('latin1').decode('gbk');r=subprocess.run(['curl','-sS','-f','-m','60',url(p)],capture_output=True);return n,(r.stdout if r.returncode==0 and r.stdout else None)
import os;k=len(os.listdir('sprites'));miss=0
with cf.ThreadPoolExecutor(16) as ex:
  for n,d in ex.map(get,todo):
    if d: k+=1;fn='b%d.spr'%k;open('sprites/'+fn,'wb').write(d);idx[n]=fn
    else: miss+=1
json.dump(idx,open('sprites/index.json','w'));print('have',len(idx),'miss',miss)
