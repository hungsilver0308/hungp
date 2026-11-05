import sys,json,numpy as np,render
from regions import raw
from scene import objects, ground
KW=[s.encode('gbk') for s in ['房屋','民居','建筑','house','House','HOUSE','店','铺','客栈','驿站','门头','牌坊']]
out={}
for k in sys.argv[1:]:
  m=render.INFO[k];L,T,R,B=m['rect'];W,H=R-L+1,B-T+1
  sc=np.zeros((H,W));ex=np.zeros((H,W))
  for j in range(H):
    for i in range(W):
      d=raw(m['path'],L+i,T+j)
      if d is None: continue
      ex[j,i]=1
      names=[o['name'] for o in objects(d)]+[c[0] for c in ground(d)[1]]
      sc[j,i]=sum(any(w in n for w in KW) for n in names)
  best=None
  for oy in range(0,max(1,H-6)):
    for ox in range(0,max(1,W-6)):
      S=sc[oy:oy+7,ox:ox+7];E=ex[oy:oy+7,ox:ox+7]
      if E.sum()<42: continue
      wgt=np.outer(1-abs(np.arange(S.shape[0])-3)/6,1-abs(np.arange(S.shape[1])-3)/6)
      v=(S*wgt).sum()
      if best is None or v>best[0]: best=(v,ox,oy,int(S.sum()))
  out[k]=dict(win=[best[1],best[2]],score=best[3],total=int(sc.sum()),size=[W,H])
  print(k,out[k],flush=True)
json.dump(out,open('town_choice.json','w'))
