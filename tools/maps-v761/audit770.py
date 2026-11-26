"""v770 audit: for every map window, covers drawn out of layer order (a lower-layer cover after an overlapping higher-layer one)."""
import json,sys,os,subprocess,concurrent.futures as cf,numpy as np
sys.path.insert(0,'/home/claude/work/maps');sys.path.insert(0,'.')
from fr import url
import render,regions
from render import records,sprite
R='res2';idxf=R+'/index.json'
M=json.load(open('/tmp/allmaps.json'));M['9037']['path']=M['37']['path'];M['9176']['path']=M['176']['path']
ids=sys.argv[1:] or list(M)
def get(u):
  r=subprocess.run(['curl','-sS','-f','-m','40',u],capture_output=True);return r.stdout if r.returncode==0 and r.stdout else None
rect={}
for k in ids:
  p=M[k]['path'];d=get(url('\\maps\\'+p+'.wor'))
  if not d: print(k,'no wor');continue
  t=d.decode('gbk','replace');line=[l for l in t.splitlines() if l.lower().startswith('rect=')]
  rect[k]=[int(v) for v in line[0].split('=')[1].split(',')]
json.dump(rect,open('/home/claude/work/audit/rect.json','w'))
idx=json.load(open(idxf));todo=[]
for k,(L,T,Rr,B) in rect.items():
  ox,oy=M[k]['off'][0]//512,M[k]['off'][1]//512
  for ry in range(T+oy-1,T+oy+9):
    for rx in range(L+ox-1,L+ox+9):
      if not(L<=rx<=Rr and T<=ry<=B):continue
      key='\\maps\\'+M[k]['path']+'\\v_%03d\\%03d_Region_C.dat'%(ry,rx);kl=key.encode('gbk').decode('latin1')
      if kl not in idx: todo.append((key,kl))
todo=list(dict(todo).items());print('download',len(todo),flush=True)
n=len([f for f in os.listdir(R) if f.startswith('a')])
with cf.ThreadPoolExecutor(16) as ex:
  for (key,kl),d in zip(todo,ex.map(lambda t:get(url(t[0])),todo)):
    if d: n+=1;fn='a%d.dat'%n;open(R+'/'+fn,'wb').write(d);idx[kl]=fn
    else: idx[kl]=None
json.dump(idx,open(idxf,'w'))
regions.IDX.update(idx) if hasattr(regions,'IDX') else None
import importlib;importlib.reload(render)
res={}
for k in rect:
  L,T,Rr,B=rect[k];render.INFO[k]=dict(path=M[k]['path'],rect=rect[k],off=M[k]['off'])
  sh=[M[k]['off'][0]%512,M[k]['off'][1]%512]
  if any(sh): render.INFO[k]['shift']=sh;render.INFO[k]['off']=[M[k]['off'][0]-sh[0],M[k]['off'][1]-sh[1]]
  try:_,c,_=records(k,0,0,8 if any(sh) else 7,8 if any(sh) else 7)
  except Exception as e: res[k]={'err':str(e)};continue
  box=[]
  for n_,f,x,y,l in c:
    s=sprite(n_)
    if not s or f>=len(s['frames']) or s['frames'][f]['img'] is None: box.append(None);continue
    fr=s['frames'][f];h,w=fr['img'].shape[:2];x0=round(x-s['cx']+fr['x']);y0=round(y-s['cy']+fr['y']);box.append((x0,y0,x0+w,y0+h))
  bad=0;miss=sum(1 for b in box if b is None)
  for j in range(len(c)):
    if box[j] is None:continue
    for i in range(j):
      if box[i] is None or c[i][4]<=c[j][4]:continue
      a,b=box[i],box[j]
      if a[0]<b[2] and b[0]<a[2] and a[1]<b[3] and b[1]<a[3] and max(a[0],b[0])<3584 and max(a[1],b[1])<3584 and min(a[2],b[2])>0 and min(a[3],b[3])>0: bad+=1
  res[k]={'n':M[k]['n'],'covers':len(c),'layers':sorted(set(x[4] for x in c)),'badPairs':bad,'noSprite':miss}
  print(k,res[k],flush=True)
json.dump(res,open('/home/claude/work/audit/res.json','w'),ensure_ascii=False)
