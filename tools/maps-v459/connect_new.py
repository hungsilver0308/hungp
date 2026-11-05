import json,sys,os,numpy as np
from PIL import Image
from scipy import ndimage as nd
from skimage.graph import MCP_Geometric
sys.path.insert(0,'.')
from build_nav import unrle,rle
def disk(r):
  y,x=np.mgrid[-r:r+1,-r:r+1];return x*x+y*y<=r*r
def coverage(k):
  import render
  from render import records,sprite,S3
  info=json.load(open('info.json'));render.INFO[k]=info[k]
  _,_,objs=records(k,0,0,7,7)
  C=np.zeros((3584,3584),bool)
  skip=['\u6811'.encode('gbk'),'\u8349'.encode('gbk'),'\u82b1'.encode('gbk'),'\u77f3'.encode('gbk'),'\u7af9'.encode('gbk')]
  for o in objs:
    if any(t in o['name'] for t in skip): continue
    sp=sprite(o['name'])
    if not sp or o['frame']>=len(sp['frames']) or sp['frames'][o['frame']]['img'] is None: continue
    A=sp['frames'][o['frame']]['img'][:,:,3]>0
    xs=[q[0]-o['ax'] for q in o['points']];ys=[q[1]/2-q[2]*S3-o['ay'] for q in o['points']]
    x,y=int(round(min(xs))),int(round(min(ys)));h,w=A.shape
    x0,y0=max(0,x),max(0,y);x1,y1=min(3584,x+w),min(3584,y+h)
    if x1>x0 and y1>y0: C[y0:y1,x0:x1]|=A[y0-y:y1-y,x0-x:x1-x]
  return C.reshape(448,8,448,8).mean((1,3))>.5
def coverage_old(k):
  occ=json.load(open('out/%s/%s.json'%(k,k)));pages=[np.asarray(Image.open('out/%s/%s-%d.webp'%(k,k,p)))[:,:,3] for p in range(occ['pages'])]
  C=np.zeros((3584,3584),bool)
  for pg,sx,sy,w,h,x,y,*_ in occ['objects']:
    a=pages[pg][sy:sy+h,sx:sx+w]>0;x0,y0=max(0,x),max(0,y);x1,y1=min(3584,x+w),min(3584,y+h)
    if x1>x0 and y1>y0: C[y0:y1,x0:x1]|=a[y0-y:y1-y,x0-x:x1-x]
  return C.reshape(448,8,448,8).mean((1,3))>.5
def run(k):
  nav=json.load(open('out/%s/nav_orig.json'%k));G=unrle(nav['ok'],448*448).reshape(448,448).astype(bool)
  G[:2,:]=G[-2:,:]=False;G[:,:2]=G[:,-2:]=False
  bg=np.asarray(Image.open('out/%s/bg.jpg'%k).convert('L').resize((448,448),Image.BOX)).astype(float)
  cov=coverage(k);void=bg<10
  rgb=np.asarray(Image.open('out/%s/bg.jpg'%k).convert('RGB').resize((448,448),Image.BOX)).astype(float);R_,G_,B_=rgb[...,0],rgb[...,1],rgb[...,2]
  water=(G_-R_>=14)&(B_-R_>=6)&(G_-B_>=3)&(G_-B_<=28)&(G_>70)
  full=np.asarray(Image.open('out/%s/bg.jpg'%k).convert('L')).astype(float).reshape(448,8,448,8);sd=full.std((1,3))
  water|=(G_-R_>=4)&(G_-R_<14)&(R_-B_>=8)&(R_-B_<=22)&(G_>100)&(sd<13)
  water=nd.binary_opening(water,np.ones((2,2)));water=nd.binary_closing(water,np.ones((3,3)))
  lab_w,nw=nd.label(water);sw=np.bincount(lab_w.ravel());sw[0]=0;water=np.isin(lab_w,np.flatnonzero(sw>=(150 if os.environ.get('RELAX') else 40)))
  if k in ('59',): water[:]=False  # v485: bluish ground patches are not water here
  G&=~water;void=void|water
  CARVE={'176':[((1110,1030),(1250,780)),((1250,780),(1340,520))],'213':[((1536,1736),(1946,2069)),((2253,1403),(2714,1762))]}
  for (x0,y0),(x1,y1) in CARVE.get(k,[]):
    L=np.zeros_like(G)
    for t in np.linspace(0,1,200): L[int((y0+(y1-y0)*t)//8),int((x0+(x1-x0)*t)//8)]=True
    G|=nd.binary_dilation(L,disk(9))
  l,n=nd.label(G);s=np.bincount(l.ravel());s[0]=0
  cv=nd.mean(cov,l,np.arange(n+1));roofs=0;dropped=0;joined=[]
  for c in range(1,n+1):
    if s[c]<1500: G[l==c]=False;dropped+=1
    elif cv[c]>.4 and s[c]<6000: G[l==c]=False;roofs+=1
  # join remaining components to the main one, cheapest wall crossing, 100 px wide, never across void
  for it in range(200):
    l,n=nd.label(G);s=np.bincount(l.ravel());s[0]=0
    if n<=1: break
    main=s.argmax();other=[c for c in range(1,n+1) if c!=main];c=max(other,key=lambda c:s[c])
    cost=np.where(G,0.2,np.where(void,np.inf,np.where(cov,6.0,1.0)));cost[:2,:]=cost[-2:,:]=cost[:,:2]=cost[:,-2:]=np.inf
    m=MCP_Geometric(cost);st=np.argwhere(l==c);cum,_=m.find_costs(st[::max(1,len(st)//300)])
    tgt=np.where(l==main,cum,np.inf);end=np.unravel_index(np.argmin(tgt),tgt.shape)
    if not np.isfinite(tgt[end]): G[l==c]=False;continue
    p=np.array(m.traceback(end));pm=np.zeros_like(G);pm[p[:,0],p[:,1]]=True
    op=nd.binary_dilation(pm&~G,disk(12))&~void;op[:2,:]=op[-2:,:]=op[:,:2]=op[:,-2:]=False
    G|=op|nd.binary_dilation(pm,disk(1))&~void;joined.append(int(s[c]))
  l,n=nd.label(G)
  nav['ok']=rle(G);json.dump(nav,open('out/%s/nav.json'%k,'w'),separators=(',',':'))
  return dict(map=k,roofsBlocked=roofs,joined=joined,comps=int(n),walk=round(float(G.mean()),3))
if __name__=='__main__':
  for k in sys.argv[1:]: print(json.dumps(run(k)))
