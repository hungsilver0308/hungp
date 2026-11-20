import json,sys,numpy as np
from PIL import Image
from scipy import ndimage as nd
sys.path.insert(0,'.')
import render
from render import records,sprite,S3
from build_nav import unrle
def solid(im):
  # v663: shadow pixels (dark, partly transparent) are not solid; everything else drawn is
  a=im[:,:,3].astype(int);lum=im[:,:,:3].astype(int).mean(2)
  return (a>=200)|((a>40)&(lum>=30))
PLANT=[t.encode('gbk') for t in ['树','花','草','竹','灌木','森林','松','藤','丛','叶','苗','植','柳','荷','芦']]
def inv(k):
  info=json.load(open('info.json'));render.INFO[k]=info[k]
  _,_,objs=records(k,0,0,7,7);C=np.zeros((3584,3584),bool)
  for o in objs:
    if any(t in o['name'] for t in PLANT) and '树桩'.encode('gbk') not in o['name']: continue
    s=sprite(o['name'])
    if not s or o['frame']>=len(s['frames']) or s['frames'][o['frame']]['img'] is None: continue
    A=solid(s['frames'][o['frame']]['img'])
    xs=[p[0]-o['ax'] for p in o['points']];ys=[p[1]/2-p[2]*S3-o['ay'] for p in o['points']]
    x,y=int(round(min(xs))),int(round(min(ys)));h,w=A.shape
    x0,y0=max(0,x),max(0,y);x1,y1=min(3584,x+w),min(3584,y+h)
    if x1>x0 and y1>y0: C[y0:y1,x0:x1]|=A[y0-y:y1-y,x0-x:x1-x]
  cov=nd.binary_dilation(C.reshape(448,8,448,8).any((1,3)),iterations=1)
  nav=json.load(open('out/%s/nav.json'%k));G=unrle(nav['ok'],448*448).reshape(448,448).astype(bool)
  rgb=np.asarray(Image.open('out/%s/bg.jpg'%k).convert('RGB').resize((448,448),Image.BOX)).astype(float)
  void=rgb.mean(2)<10;R_,G_,B_=rgb[...,0],rgb[...,1],rgb[...,2]
  water=(G_-R_>=14)&(B_-R_>=6)&(G_-B_>=3)&(G_-B_<=28)&(G_>70)
  I=~G&~cov&~nd.binary_dilation(void|water,iterations=2)
  I[:3]=I[-3:]=False;I[:,:3]=I[:,-3:]=False
  lab,n=nd.label(I);sz=np.bincount(lab.ravel());sz[0]=0
  big=[c for c in range(1,n+1) if sz[c]>=12]
  out=[]
  for c in sorted(big,key=lambda c:-sz[c]):
    ys,xs=np.nonzero(lab==c);out.append((int(sz[c]),int(xs.mean()*8),int(ys.mean()*8)))
  return I,out
if __name__=='__main__':
  res={}
  for k in sys.argv[1:]:
    I,o=inv(k);res[k]=o;np.save('/tmp/claude-0/-home-claude/cd66cf97-c142-54a8-b631-1b0138f84271/scratchpad/inv_%s.npy'%k,I);print(k,len(o),o[:12])
  json.dump(res,open('/tmp/claude-0/-home-claude/cd66cf97-c142-54a8-b631-1b0138f84271/scratchpad/inv.json','w'))
