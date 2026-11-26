import json,sys,numpy as np
sys.path.insert(0,'.')
import render
from render import records,sprite,paste
M=json.load(open('/tmp/allmaps.json'));M['9037']['path']=M['37']['path'];M['9176']['path']=M['176']['path']
rect=json.load(open('/home/claude/work/audit/rect.json'));res=json.load(open('/home/claude/work/audit/res.json'))
out={}
for k in [k for k,v in res.items() if v.get('badPairs')]:
  sh=[M[k]['off'][0]%512,M[k]['off'][1]%512];render.INFO[k]=dict(path=M[k]['path'],rect=rect[k],off=[M[k]['off'][0]-sh[0],M[k]['off'][1]-sh[1]],shift=sh)
  _,c,_=records(k,0,0,8,8);items=[]
  for i,(n,f,x,y,l) in enumerate(c):
    s=sprite(n)
    if not s or f>=len(s['frames']) or s['frames'][f]['img'] is None: continue
    fr=s['frames'][f];x0=int(round(x-s['cx']+fr['x']));y0=int(round(y-s['cy']+fr['y']));h,w=fr['img'].shape[:2]
    if x0>=3584 or y0>=3584 or x0+w<=0 or y0+h<=0: continue
    items.append((i,l,x0,y0,fr['img']))
  A=np.zeros((3584,3584,3),np.float32);B=np.zeros((3584,3584,3),np.float32)
  for it in items: paste(A,it[4],it[2],it[3])
  for it in sorted(items,key=lambda t:t[1]): paste(B,it[4],it[2],it[3])
  d=np.abs(A-B).sum(2)>40;np.save('/home/claude/work/audit/d%s.npy'%k,np.packbits(d))
  out[k]=int(d.sum());print(k,res[k]['n'],out[k],flush=True)
json.dump(out,open('/home/claude/work/audit/pix.json','w'))
