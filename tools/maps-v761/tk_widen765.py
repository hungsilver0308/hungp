"""v765: Tống Kim battlefields — every link between open areas at least 250 px wide.
open area = where a disk of radius R cells (8 px each; R=16 -> 264 px across) fits in the walk grid.
Open areas are joined to the biggest one (cheapest path: walkable < blocked < standing objects; never water/void),
and each joining path is carved R cells to each side.
usage: python3 tk_widen765.py REPO OUTDIR ID...   (reads REPO/js/nav-v278.js, img/z, img/occlusion-v278; writes OUTDIR/ID.json {ok} + ID.png)"""
import sys,json,re,base64,numpy as np
from PIL import Image
from scipy import ndimage as nd
from skimage.graph import MCP_Geometric
R=16;MIN=1500
def disk(r):
  y,x=np.mgrid[-r:r+1,-r:r+1];return x*x+y*y<=r*r
def rle(a):
  a=a.ravel().astype(np.uint8);edges=np.r_[0,np.flatnonzero(a[1:]!=a[:-1])+1,len(a)];b=bytearray()
  for i,j in zip(edges[:-1],edges[1:]):
    b.append(int(a[i]));v=int(j-i)
    while v>=128: b.append((v&127)|128);v>>=7
    b.append(v)
  return base64.b64encode(bytes(b)).decode()
def unrle(t,n):
  b=base64.b64decode(t);out=np.zeros(n,np.uint8);i=0;p=0
  while i<len(b):
    v=b[i];i+=1;cnt=0;sh=0
    while True:
      c=b[i];i+=1;cnt|=(c&127)<<sh;sh+=7
      if c<128: break
    out[p:p+cnt]=v;p+=cnt
  return out
repo,outd=sys.argv[1],sys.argv[2]
navjs=open(repo+'/js/nav-v278.js').read()
for k in sys.argv[3:]:
  i=navjs.index('"%s":{'%k);ok=re.search(r'"ok":"([^"]*)"',navjs[i:]).group(1)
  G=unrle(ok,448*448).reshape(448,448).astype(bool)
  assert rle(G)==ok
  rgb=np.asarray(Image.open(repo+'/img/z/%s.jpg'%k).convert('RGB').resize((448,448),Image.BOX)).astype(float)
  Rr,Gg,Bb=rgb[...,0],rgb[...,1],rgb[...,2];void=rgb.mean(2)<10
  water=(Gg-Rr>=14)&(Bb-Rr>=6)&(Gg-Bb>=3)&(Gg-Bb<=28)&(Gg>70)
  water=nd.binary_opening(water,np.ones((2,2)));lab,n=nd.label(water);sw=np.bincount(lab.ravel());sw[0]=0;water=np.isin(lab,np.flatnonzero(sw>=40))
  bad=nd.binary_dilation(void|water,iterations=1)&~G  # never carve into water/void that is not already walkable
  occ=json.load(open(repo+'/img/occlusion-v278/%s.json'%k))
  pages=[np.asarray(Image.open(repo+'/img/occlusion-v278/%s-%d.webp'%(k,p)))[:,:,3] for p in range(occ['pages'])]
  C=np.zeros((3584,3584),bool)
  for pg,sx,sy,w,h,x,y,*_ in occ['objects']:
    a=pages[pg][sy:sy+h,sx:sx+w]>0;x0,y0=max(0,x),max(0,y);x1,y1=min(3584,x+w),min(3584,y+h)
    if x1>x0 and y1>y0: C[y0:y1,x0:x1]|=a[y0-y:y1-y,x0-x:x1-x]
  cov=C.reshape(448,8,448,8).mean((1,3))>.5
  edge=np.zeros_like(G);edge[:2,:]=edge[-2:,:]=edge[:,:2]=edge[:,-2:]=True
  G0=G.copy()
  wide=nd.binary_opening(G,disk(R));lab,n=nd.label(wide,np.ones((3,3)));sz=np.bincount(lab.ravel());sz[0]=0
  comps=[c for c in range(1,n+1) if sz[c]>=MIN];before=len(comps)
  carved=[]
  if comps:
    main=max(comps,key=lambda c:sz[c]);U=lab==main;rest=set(comps)-{main}
    thick=nd.binary_opening(~G,disk(6))  # blocked bodies thicker than ~104 px (houses, tents, rocks, water): never carved; thin fences, poles, gates may be
    cost=np.where(G,0.2,np.where(cov,4.0,1.0));cost[bad|edge|thick]=np.inf
    while rest:
      m=MCP_Geometric(cost);st=np.argwhere(U);cum,_=m.find_costs(st[::max(1,len(st)//400)])
      best=min(rest,key=lambda c:cum[lab==c].min());tg=np.where(lab==best,cum,np.inf);end=np.unravel_index(np.argmin(tg),tg.shape)
      if not np.isfinite(tg[end]): rest.discard(best);continue
      p=np.array(m.traceback(end));pm=np.zeros_like(G);pm[p[:,0],p[:,1]]=True
      op=nd.binary_dilation(pm,disk(R))&~bad&~edge&~thick
      G|=op;U|=(lab==best)|op;rest.discard(best);carved.append(int(len(p)))
  # 2) every remaining narrow passage (gate, gap) that is a real shortcut between two sides of the open area is widened too
  gates=0
  for it in range(3):
    wide=nd.binary_opening(G,disk(R));N=G&~wide
    ln,nn=nd.label(N,np.ones((3,3)));ns=np.bincount(ln.ravel());ns[0]=0
    for c in np.flatnonzero(ns>=20):
      comp=ln==c;sl=nd.find_objects(comp.astype(np.uint8))[0]
      ring=nd.binary_dilation(comp,iterations=1)&wide
      cl,cn=nd.label(nd.binary_dilation(ring,iterations=2)&(ring|comp),np.ones((3,3)))
      groups=[ring&(cl==q) for q in range(1,cn+1)];groups=[g for g in groups if g.sum()>=3]
      if len(groups)<2: continue
      groups.sort(key=lambda g:-g.sum());a=groups[0]
      for b in groups[1:]:
        cN=np.where(comp|a|b,1.0,np.inf);m=MCP_Geometric(cN);cum,_=m.find_costs(np.argwhere(a)[::3])
        tg=np.where(b,cum,np.inf);end=np.unravel_index(np.argmin(tg),tg.shape);dN=tg[end]
        if not np.isfinite(dN) or dN<3 or dN>48: continue  # a gate is short; long thin strips along walls are not
        p=np.array(m.traceback(end));pm=np.zeros_like(G);pm[p[:,0],p[:,1]]=True
        G|=nd.binary_dilation(pm,disk(R))&~bad&~edge&~thick;gates+=1
  def narrow_left(G):
    wide=nd.binary_opening(G,disk(R));N=G&~wide;ln,nn=nd.label(N,np.ones((3,3)));ns=np.bincount(ln.ravel());ns[0]=0;out=[]
    for c in np.flatnonzero(ns>=20):
      comp=ln==c;ring=nd.binary_dilation(comp,iterations=1)&wide
      cl,cn=nd.label(nd.binary_dilation(ring,iterations=2)&(ring|comp),np.ones((3,3)))
      groups=sorted([ring&(cl==q) for q in range(1,cn+1) if (ring&(cl==q)).sum()>=3],key=lambda g:-g.sum())
      for b in groups[1:]:
        a=groups[0];m=MCP_Geometric(np.where(comp|a|b,1.0,np.inf));cum,_=m.find_costs(np.argwhere(a)[::3]);dN=np.where(b,cum,np.inf).min()
        if not np.isfinite(dN) or dN<3 or dN>48: continue
                # width of the passage: biggest disk that fits along it
        dt=nd.distance_transform_edt(G);ys,xs=np.nonzero(comp);out.append((int(xs.mean()*8),int(ys.mean()*8),int(2*np.median(dt[comp])*8)))
    return out
  l4,n4=nd.label(G);s4=np.bincount(l4.ravel());s4[0]=0;G=l4==s4.argmax()  # one connected area (4-neighbour), like the runtime check
  left=narrow_left(G)
  # what is still narrow between open areas after carving
  wide2=nd.binary_opening(G,disk(R));l2,n2=nd.label(wide2,np.ones((3,3)));s2=np.bincount(l2.ravel());s2[0]=0
  json.dump({'ok':rle(G)},open('%s/%s.json'%(outd,k),'w'))
  a=np.asarray(Image.open(repo+'/img/z/%s.jpg'%k).convert('RGB').resize((448,448),Image.BOX)).astype(float)
  a[~G]=a[~G]*.4+np.array([255,0,0])*.6;new=G&~G0;a[new]=a[new]*.5+np.array([0,120,255])*.5
  Image.fromarray(a.astype(np.uint8)).save('%s/%s.png'%(outd,k))
  print(json.dumps(dict(map=k,openAreas=before,joins=carved,gates=gates,narrowLeft=left,after=int((s2>=MIN).sum()),walk0=round(float(G0.mean()),3),walk=round(float(G.mean()),3),opened=int((G&~G0).sum()))),flush=True)
