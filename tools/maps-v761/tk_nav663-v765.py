"""v649: Tống Kim battlefields — recompute the walk grid from the original Region_C barrier:
 * blocked cells that no solid sprite covers (bare ground, under tree/bush/flower/grass canopies) are opened,
   except water / void (same colour test as connect_new);
 * solid sprites (houses, fences, walls, tents, rocks, carts, barrels, flags...) keep exactly the original barrier cells;
 * every tree / bamboo / pine blocks only a small ellipse at the lowest pixel of its trunk;
 then connect_new.run (water, roofs, join everything to one area)."""
import json,sys,os,numpy as np
from PIL import Image
from scipy import ndimage as nd
sys.path.insert(0,'.')
import render
from render import records,sprite,S3
from build_nav import unrle,rle
import connect_new
ALPHA=int(os.environ.get('ALPHA','200'))
def solid(im):
  # v663: shadow pixels (dark, partly transparent) are not solid; everything else drawn is
  a=im[:,:,3].astype(int);lum=im[:,:,:3].astype(int).mean(2)
  return (a>=200)|((a>40)&(lum>=30))
PLANT=[t.encode('gbk') for t in ['树','花','草','竹','灌木','森林','松','藤','丛','叶','苗','植','柳','荷','芦']]
TRUNK=[t.encode('gbk') for t in ['树','森林','松','竹','柳']]
def run(k):
  info=json.load(open('info.json'));render.INFO[k]=info[k]
  nav=json.load(open('out/%s/nav_orig0.json'%k));G0=unrle(nav['ok'],448*448).reshape(448,448).astype(bool)
  _,_,objs=records(k,0,0,7,7)
  P=np.zeros((3584,3584),bool);C=np.zeros((3584,3584),bool);roots=[];names={}
  for o in objs:
    s=sprite(o['name'])
    if not s or o['frame']>=len(s['frames']) or s['frames'][o['frame']]['img'] is None: continue
    A=s['frames'][o['frame']]['img'][:,:,3]>40
    Asol=solid(s['frames'][o['frame']]['img'])  # v663: semi-transparent pixels (shadows, glow) do not count as solid
    xs=[p[0]-o['ax'] for p in o['points']];ys=[p[1]/2-p[2]*S3-o['ay'] for p in o['points']]
    x,y=int(round(min(xs))),int(round(min(ys)));h,w=A.shape
    x0,y0=max(0,x),max(0,y);x1,y1=min(3584,x+w),min(3584,y+h)
    if x1<=x0 or y1<=y0: continue
    sub=A[y0-y:y1-y,x0-x:x1-x];subs=sub  # v663: the keep test stays as v649 (any drawn pixel); only the invisible-barrier step below ignores shadows
    plant=any(t in o['name'] for t in PLANT) and '树桩'.encode('gbk') not in o['name']
    if not plant and h<=160 and w<=220:
      # small solid props (rocks, stumps, barrels, carts, flags): only their lower half (the base) blocks
      base=subs.copy();cut=max(0,(y+h//2)-y0);base[:min(cut,base.shape[0])]=False;C[y0:y1,x0:x1]|=base
    else:
      if plant: P[y0:y1,x0:x1]|=sub
      else: C[y0:y1,x0:x1]|=subs
    nm=o['name'].decode('gbk','replace').split('\\')[-1];names[nm]=names.get(nm,0)+1
    if plant and any(t in o['name'] for t in TRUNK):
      cols=A[:,w//3:2*w//3];rows=np.nonzero(cols.any(1))[0]
      if len(rows):
        ry=y+rows.max();cx=np.nonzero(cols[rows.max()])[0];rx=x+w//3+int(cx.mean());roots.append((rx,ry))
  c=nd.binary_dilation(C.reshape(448,8,448,8).mean((1,3))>.12,iterations=1)
  rgb=np.asarray(Image.open('out/%s/bg.jpg'%k).convert('RGB').resize((448,448),Image.BOX)).astype(float);R_,G_,B_=rgb[...,0],rgb[...,1],rgb[...,2]
  L=rgb.mean(2);void=L<10
  water=(G_-R_>=14)&(B_-R_>=6)&(G_-B_>=3)&(G_-B_<=28)&(G_>70)
  water=nd.binary_opening(water,np.ones((2,2)));lab,n=nd.label(water);sw=np.bincount(lab.ravel());sw[0]=0;water=np.isin(lab,np.flatnonzero(sw>=40))
  # only open original blocks that are not part of a large blocked body over water/void (river banks keep their edge)
  keep=c|water|nd.binary_dilation(void,iterations=1)
  G=G0|(~G0&~keep)
  # v663: barrier cells with nothing solid drawn on them (no opaque pixel of a non-plant object in the cell or next to it), away from water / void:
  # camp gates and other invisible walls of the original (closed until the battle starts in the original game) -> walkable
  Cop=np.zeros((3584,3584),bool)
  for o in objs:
    if any(t in o['name'] for t in PLANT) and '树桩'.encode('gbk') not in o['name']: continue
    sp=sprite(o['name'])
    if not sp or o['frame']>=len(sp['frames']) or sp['frames'][o['frame']]['img'] is None: continue
    A2=solid(sp['frames'][o['frame']]['img'])
    xs=[p[0]-o['ax'] for p in o['points']];ys=[p[1]/2-p[2]*S3-o['ay'] for p in o['points']]
    x,y=int(round(min(xs))),int(round(min(ys)));h,w=A2.shape
    x0,y0=max(0,x),max(0,y);x1,y1=min(3584,x+w),min(3584,y+h)
    if x1>x0 and y1>y0: Cop[y0:y1,x0:x1]|=A2[y0-y:y1-y,x0-x:x1-x]
  cov=nd.binary_dilation(Cop.reshape(448,8,448,8).any((1,3)),iterations=1)
  inv=~G&~cov&~nd.binary_dilation(void|water,iterations=2)
  inv[:3]=inv[-3:]=False;inv[:,:3]=inv[:,-3:]=False
  G|=inv
  # v765: fences opened on request (sprite basenames per map): cells drawn only by the fence become walkable
  FO={'580':['building066-1']}.get(k)
  if FO:
    F=np.zeros((3584,3584),bool);O=np.zeros((3584,3584),bool)
    for o in objs:
      if any(t in o['name'] for t in PLANT): continue
      sp=sprite(o['name'])
      if not sp or o['frame']>=len(sp['frames']) or sp['frames'][o['frame']]['img'] is None: continue
      A2=solid(sp['frames'][o['frame']]['img']);xs=[p[0]-o['ax'] for p in o['points']];ys=[p[1]/2-p[2]*S3-o['ay'] for p in o['points']]
      x,y=int(round(min(xs))),int(round(min(ys)));h,w=A2.shape;x0,y0=max(0,x),max(0,y);x1,y1=min(3584,x+w),min(3584,y+h)
      if x1<=x0 or y1<=y0: continue
      tgt=F if o['name'].decode('gbk','replace').split('\\')[-1][:-4] in FO else O
      tgt[y0:y1,x0:x1]|=A2[y0-y:y1-y,x0-x:x1-x]
    Fc=nd.binary_dilation(F.reshape(448,8,448,8).any((1,3)),iterations=2);Oc=O.reshape(448,8,448,8).mean((1,3))>.12
    G|=Fc&~Oc&~nd.binary_dilation(void|water,iterations=2)
  yy,xx=np.mgrid[0:448,0:448]*8+4;Rt=np.zeros_like(G)
  for rx,ry in roots:
    if 0<=rx<3584 and 0<=ry<3584:
      y0,y1=max(0,(ry-10)//8),min(448,(ry+10)//8+1);x0,x1=max(0,(rx-16)//8),min(448,(rx+16)//8+1)
      sl=(slice(y0,y1),slice(x0,x1));Rt[sl]|=((xx[sl]-rx)/14.0)**2+((yy[sl]-ry+2)/7.0)**2<=1
  G&=~Rt
  nav['ok']=rle(G);json.dump(nav,open('out/%s/nav_orig.json'%k,'w'),separators=(',',':'))
  r=connect_new.run(k)
  top=sorted(names.items(),key=lambda x:-x[1])[:0]
  r.update(orig=round(float(G0.mean()),3),opened=int((G&~G0).sum()),roots=len(roots));return r
if __name__=='__main__':
  for k in sys.argv[1:]: print(json.dumps(run(k)))
