import json,sys,os,concurrent.futures as cf,urllib.request,ssl
CTX=ssl.create_default_context(cafile=os.path.expanduser('~/.ccr/ca-bundle.crt'))
sys.path.insert(0,'.')
from fr import url
R='src/res2';idxf=R+'/index.json';idx=json.load(open(idxf)) if os.path.exists(idxf) else {}
info=json.load(open('src/info.json'))
todo=[]
for mid in sys.argv[1:]:
  m=info[mid];L,T,Rr,B=m['rect']
  for ry in range(T,B+1):
    for rx in range(L,Rr+1):
      k='\\maps\\'+m['path']+'\\v_%03d\\%03d_Region_C.dat'%(ry,rx)
      kl=k.encode('gbk').decode('latin1')
      if not idx.get(kl):todo.append((k,kl))
print('todo',len(todo))
def get(t):
  k,kl=t
  import subprocess
  r=subprocess.run(['curl','-sS','-f','-m','40',url(k)],capture_output=True)
  return kl,(r.stdout if r.returncode==0 and r.stdout else None)
n=0
with cf.ThreadPoolExecutor(16) as ex:
  for kl,d in ex.map(get,todo):
    if d:
      fn='r%d.dat'%n;open(R+'/'+fn,'wb').write(d);idx[kl]=fn
    else:idx[kl]=None
    n+=1
    if n%500==0:print(n,flush=True);json.dump(idx,open(idxf,'w'))
json.dump(idx,open(idxf,'w'));print('done',sum(1 for v in idx.values() if v))
