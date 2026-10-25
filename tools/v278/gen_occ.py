import json,os,numpy as np
from PIL import Image
CMP=json.load(open('jmo_cmp.json'));base='/home/claude/jxhungp/'
def src(k):
  k=int(k)
  if k in (341,342): return base+'img/native-foreground-world63/%d.json'%k
  if k in (336,340): return base+'img/foreground-world37/%d.json'%k
  return base+'img/native-foreground-world26/%d.json'%k
def atlas_path(k,i):
  return base+('img/native-foreground-world63/%s-atlas-%d.webp'%(k,i) if k in('341','342') else 'img/native-foreground-world26/atlas-%d.png'%i)
os.makedirs('build/img/occlusion-v278',exist_ok=True)
cache={}
def load(k,i):
  p=atlas_path(k,i)
  if p not in cache:
    if len(cache)>6: cache.clear()
    cache[p]=np.asarray(Image.open(p).convert('RGBA'))[:,:,3]
  return cache[p]
report={}
for k,v in CMP.items():
  if v=='nosrc' or not os.path.exists(src(k)):continue
  d=json.load(open(src(k)));X=v[2]*512;Y=v[3]*512
  if 'crop' in d: X-=d['crop'][0];Y-=d['crop'][1]
  objs=[o for o in d['objects'] if o[5]<X+3584 and o[6]<Y+3584 and o[5]+o[3]>X and o[6]+o[4]>Y]
  if not objs: continue
  # unique sprite pieces, trimmed to visible part inside the crop window
  pieces={};rows=[]
  for o in objs:
    a,sx,sy,w,h,x,y,dep=o[:8]
    x0=max(x,X);y0=max(y,Y);x1=min(x+w,X+3584);y1=min(y+h,Y+3584)
    sx+=x0-x;sy+=y0-y;w=x1-x0;h=y1-y0
    if w<=0 or h<=0:continue
    A=load(k,a)[sy:sy+h,sx:sx+w]
    # trim fully transparent borders
    ys,xs=np.nonzero(A>0)
    if not len(ys):continue
    ty0,ty1,tx0,tx1=ys.min(),ys.max()+1,xs.min(),xs.max()+1
    A=A[ty0:ty1,tx0:tx1];x0+=tx0;y0+=ty0
    key=A.tobytes()+bytes(str(A.shape),'ascii')
    pid=pieces.setdefault(key,[len(pieces),A])[0]
    if len(o)>=11:
      pa,pb,pc=o[8],o[9],o[10];pc=pc+pa*X+pb*Y-Y
    else: pa=pb=0;pc=dep-Y
    rows.append([pid,int(x0-X),int(y0-Y),round(dep-Y,1),round(pa,6),round(pb,6),round(pc,3)])
  # shelf pack, page width 2048
  items=sorted(pieces.values(),key=lambda p:-p[1].shape[0])
  PW=2048;pages=[];place={}
  cx=cy=rowh=0;page=0
  for pid,A in items:
    h,w=A.shape
    if cx+w>PW: cx=0;cy+=rowh;rowh=0
    if cy+h>4096: page+=1;cx=cy=rowh=0
    place[pid]=(page,cx,cy,w,h);cx+=w+1;rowh=max(rowh,h+1)
  npg=page+1;heights=[0]*npg
  for pid,(pg,x,y,w,h) in place.items(): heights[pg]=max(heights[pg],y+h)
  imgs=[np.zeros((heights[p],PW),np.uint8) for p in range(npg)]
  for pid,A in items:
    pg,x,y,w,h=place[pid];imgs[pg][y:y+h,x:x+w]=A
  out_rows=[]
  for r in rows:
    pg,ax,ay,w,h=place[r[0]];out_rows.append([pg,ax,ay,w,h,r[1],r[2],r[3],r[4],r[5],r[6]])
  size=0
  for p in range(npg):
    rgba=np.zeros((heights[p],PW,4),np.uint8);rgba[:,:,3]=imgs[p]
    fn='build/img/occlusion-v278/%s-%d.webp'%(k,p);Image.fromarray(rgba,'RGBA').save(fn,lossless=True,quality=100,method=6);size+=os.path.getsize(fn)
  json.dump({'id':int(k),'version':278,'pages':npg,'objects':out_rows},open('build/img/occlusion-v278/%s.json'%k,'w'),separators=(',',':'))
  report[k]=dict(objects=len(out_rows),pieces=len(pieces),pages=npg,bytes=size)
  print(k,report[k],flush=True)
json.dump(report,open('occ-report-v278.json','w'))
