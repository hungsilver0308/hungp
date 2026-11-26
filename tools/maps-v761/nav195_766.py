"""v766: Nhạn Đãng sơn (195) walk grid: the grey rock of the cliff covers blocks, everything else (paths, grass, tree canopies) is walkable;
tree trunks block a small ellipse; void blocks; one 4-connected area."""
import json,sys,numpy as np
from PIL import Image
from scipy import ndimage as nd
sys.path.insert(0,'.')
import render
from render import records,sprite,S3
from build_nav import rle
k='195';info=json.load(open('info.json'));render.INFO[k]=info[k]
cv=np.asarray(render.render(k,0,0,7,7,layers=('covers',))).astype(float)
drawn=cv.max(2)>12;sat=cv.max(2)-cv.min(2);lum=cv.mean(2)
rock=drawn&(sat<28)&(lum>25)
r=rock.reshape(448,8,448,8).mean((1,3))>.35
r=nd.binary_closing(r,np.ones((5,5)));r=nd.binary_fill_holes(r)
lab,n=nd.label(r);s=np.bincount(lab.ravel());s[0]=0;r=np.isin(lab,np.flatnonzero(s>=30))  # specks are not cliffs
bg=np.asarray(Image.open('out/195/bg.jpg').convert('L').resize((448,448),Image.BOX)).astype(float)
G=~r&(bg>=10)
_,_,objs=records(k,0,0,7,7);yy,xx=np.mgrid[0:448,0:448]*8+4
for o in objs:
  if '树'.encode('gbk') not in o['name']: continue
  s_=sprite(o['name'])
  if not s_ or o['frame']>=len(s_['frames']) or s_['frames'][o['frame']]['img'] is None: continue
  A=s_['frames'][o['frame']]['img'][:,:,3]>40;h,w=A.shape
  xs=[p[0]-o['ax'] for p in o['points']];ys=[p[1]/2-p[2]*S3-o['ay'] for p in o['points']];x,y=int(round(min(xs))),int(round(min(ys)))
  cols=A[:,w//3:2*w//3];rows=np.nonzero(cols.any(1))[0]
  if not len(rows): continue
  ry=y+rows.max();rx=x+w//3+int(np.nonzero(cols[rows.max()])[0].mean())
  if 0<=rx<3584 and 0<=ry<3584:
    y0,y1=max(0,(ry-10)//8),min(448,(ry+10)//8+1);x0,x1=max(0,(rx-16)//8),min(448,(rx+16)//8+1);sl=(slice(y0,y1),slice(x0,x1))
    G[sl]&=~(((xx[sl]-rx)/14.0)**2+((yy[sl]-ry+2)/7.0)**2<=1)
G[:2]=G[-2:]=False;G[:,:2]=G[:,-2:]=False
l4,n4=nd.label(G);s4=np.bincount(l4.ravel());s4[0]=0;print('comps',n4,sorted(s4)[-4:])
G=l4==s4.argmax()
nav=json.load(open('out/195/nav.json'));nav['ok']=rle(G);nav['off']=info[k]['off']
json.dump(nav,open('out/195/nav_v766.json','w'),separators=(',',':'));print('walk',round(float(G.mean()),3))
