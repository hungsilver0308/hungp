import json,sys,numpy as np
from PIL import Image
from regions import region,expand
from scene import ground,objects
info=json.load(open('info.json'))
mid=sys.argv[1];m=info[mid];L,T,R,B=m['rect'];W,H=R-L+1,B-T+1
G=np.zeros((H*64,W*64),bool);has=np.zeros((H,W),bool);names={};marks=[]
for y in range(H):
  for x in range(W):
    r=region(m['path'],L+x,T+y)
    if r is None:continue
    t,c=ground(r['raw']);content=sum(1 for n,*_ in t if b'RegionTileDefault' not in n)+len(c)
    has[y,x]=content>=40
    if r['barrier'] is not None:G[y*64:(y+1)*64,x*64:(x+1)*64]=expand(r['barrier'])
    for o in objects(r['raw']):
      nm=o['name'].decode('gbk','replace');k=nm.split('\\')[-1]
      names[k]=names.get(k,0)+1
      if any(s in nm for s in ['帐','营','旗','军']):marks.append((x,y,k))
print(mid,'regions',W,H,'has',int(has.sum()))
top=sorted(names.items(),key=lambda a:-a[1])[:40];print(top)
from collections import Counter
cnt=Counter((x,y) for x,y,k in marks);print('camp-ish regions',sorted(cnt.items(),key=lambda a:-a[1])[:30])
img=np.zeros((H*64,W*64,3),np.uint8);img[G]=(200,200,200)
for y in range(H):
  for x in range(W):
    if not has[y,x]:img[y*64:(y+1)*64,x*64:(x+1)*64]//=3
for (x,y),n in cnt.items():img[y*64+20:y*64+44,x*64+20:x*64+44]=(255,60,60)
Image.fromarray(img).resize((W*12,H*12),Image.NEAREST).save('/tmp/survey_%s.png'%mid)
np.save('/tmp/G_%s.npy'%mid,G);np.save('/tmp/has_%s.npy'%mid,has);json.dump([[x,y,n] for (x,y),n in cnt.items()],open('/tmp/camp_%s.json'%mid,'w'))
