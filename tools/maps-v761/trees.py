import json,sys,numpy as np
from regions import region
from scene import objects
info=json.load(open('info.json'));mid=sys.argv[1];m=info[mid];L,T,R,B=m['rect'];W,H=R-L+1,B-T+1
TR=np.zeros((H,W))
for y in range(H):
  for x in range(W):
    r=region(m['path'],L+x,T+y)
    if r is None:continue
    TR[y,x]=sum(1 for o in objects(r['raw']) if any(s in o['name'].decode('gbk','replace') for s in ['树','林','松']) and '树桩' not in o['name'].decode('gbk','replace'))
C=json.load(open('/tmp/cand_%s.json'%mid))
for c in C:c['trees']=float(TR[c['oy']:c['oy']+7,c['ox']:c['ox']+7].sum())
o=[c for c in C if c['walk']>.55 and .2<=c['t']<=.8]
o.sort(key=lambda c:c['trees'])
for c in o[:8]:print(c)
