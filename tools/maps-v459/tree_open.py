"""v469: trees, bushes and flowers block only at the root. Cells the original barrier blocks under a tree/bush sprite are opened
(unless a house, wall or other solid sprite covers them, or they are water/void); then a small ellipse (24x12 px) is blocked at the
lowest opaque stem pixel of every tree. Writes out/K/nav_orig.json (backup nav_orig0.json) for connect_new.py."""
import json,sys,os,numpy as np
from PIL import Image
from scipy import ndimage as nd
import render
from render import records,sprite,S3
from build_nav import unrle,rle
TREE=[t.encode('gbk') for t in ['树','花','草','竹','灌木','森林','松']]
def run(k):
  info=json.load(open('info.json'));render.INFO[k]=info[k]
  src='out/%s/nav_orig0.json'%k
  if not os.path.exists(src): os.rename('out/%s/nav_orig.json'%k,src)
  nav=json.load(open(src));G=unrle(nav['ok'],448*448).reshape(448,448).astype(bool)
  _,_,objs=records(k,0,0,7,7)
  T=np.zeros((3584,3584),bool);C=np.zeros((3584,3584),bool);roots=[]
  for o in objs:
    s=sprite(o['name'])
    if not s or o['frame']>=len(s['frames']) or s['frames'][o['frame']]['img'] is None: continue
    A=s['frames'][o['frame']]['img'][:,:,3]>40
    xs=[p[0]-o['ax'] for p in o['points']];ys=[p[1]/2-p[2]*S3-o['ay'] for p in o['points']]
    x,y=int(round(min(xs))),int(round(min(ys)));h,w=A.shape
    x0,y0=max(0,x),max(0,y);x1,y1=min(3584,x+w),min(3584,y+h)
    if x1<=x0 or y1<=y0: continue
    sub=A[y0-y:y1-y,x0-x:x1-x]
    tree=any(t in o['name'] for t in TREE) and '树桩'.encode('gbk') not in o['name']
    (T if tree else C)[y0:y1,x0:x1]|=sub
    if tree and any(t.encode('gbk') in o['name'] for t in ['树','森林','松','竹']):
      cols=A[:,w//3:2*w//3];rows=np.nonzero(cols.any(1))[0]
      if len(rows):
        ry=y+rows.max();cx=np.nonzero(cols[rows.max()])[0];rx=x+w//3+int(cx.mean())
        roots.append((rx,ry))
  t=T.reshape(448,8,448,8).mean((1,3))>.25;c=C.reshape(448,8,448,8).mean((1,3))>.25
  bg=np.asarray(Image.open('out/%s/bg.jpg'%k).convert('L').resize((448,448),Image.BOX)).astype(float)
  under=nd.binary_dilation(t,iterations=2)&~nd.binary_dilation(c,iterations=1)&(bg>=10)
  # per blocked blob: open only where the blob is mostly trees; mixed blobs (house + trees) keep a 3-cell margin to the non-tree part
  lb,nb=nd.label(~G);opened=np.zeros_like(G)
  if nb:
    tot=np.bincount(lb.ravel(),minlength=nb+1);und=np.bincount(lb[under],minlength=nb+1)
    frac=und/np.maximum(tot,1)
    keep=nd.binary_dilation(~G&~under,iterations=3)
    for b in range(1,nb+1):
      if frac[b]>=.6: opened|=(lb==b)&under
      elif frac[b]>=.15: opened|=(lb==b)&under&~keep
  G2=G|opened
  yy,xx=np.mgrid[0:448,0:448]*8+4
  R=np.zeros_like(G2)
  for rx,ry in roots:
    if 0<=rx<3584 and 0<=ry<3584:
      y0,y1=max(0,(ry-10)//8),min(448,(ry+10)//8+1);x0,x1=max(0,(rx-16)//8),min(448,(rx+16)//8+1)
      sl=(slice(y0,y1),slice(x0,x1));R[sl]|=((xx[sl]-rx)/14.0)**2+((yy[sl]-ry+2)/7.0)**2<=1
  G2&=~R
  nav['ok']=rle(G2);json.dump(nav,open('out/%s/nav_orig.json'%k,'w'),separators=(',',':'))
  return dict(map=k,opened=int(opened.sum()),roots=len(roots),rootCells=int(R.sum()))
if __name__=='__main__':
  for k in sys.argv[1:]: print(json.dumps(run(k)))
