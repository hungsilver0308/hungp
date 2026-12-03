"""v825: Đua Thuyền picture rebuilt entirely from the original scene (\\maps\\中原北区\\渡船 of play.htz.vn), 25% shorter than v664
(one 480 px stretch of the original deck repeated, as v823), drawn as whole sprites: the repeated stretch is made of copies of
whole objects and floor covers (scene shift (960,960) = picture (960,480)), each kind of repeated piece (wall boards, roof
beams, curtains, floor edge, carpets, tables) joined at the place where its own spacing continues exactly, so no piece is cut
or misaligned. Objects keep the original drawing order (anchor y) except tables / chairs / shelves standing against a wall,
which are drawn after the wall when they stand on the viewer's side of it. Water from the original picture 337."""
import sys,json,base64,numpy as np
sys.path.insert(0,'/tmp/boat');sys.path.insert(0,'/home/claude/work/maps/src')
from fam import *
import render
from render import sprite,S3
from PIL import Image
from scipy import ndimage
SX,SY,SHA=960,480,480
cfo=choose(objs,oinfo,famkey_o,lo=1410,hi=1500,default=1450);cfc=choose(c,cinfo,famkey_c,lo=1410,hi=1500,default=1450);COTH=1444
for k in cfc:
    if '地毯' in k[1].decode('gbk','replace'): cfc[k]=1420
W,H=4096+1024,2048+768
DRIFT={'右2.spr':-1.01,'fitmenta027纱幔.spr':-3.13,'5.spr#519':-3.39,'室内地表边.spr':-2.43,'b_gr001.spr':-0.86}
def drift(name,kind,be):
    n=name.decode('gbk','replace').split('\\')[-1]
    if n+'#'+str(kind) in DRIFT: return DRIFT[n+'#'+str(kind)]
    if n in DRIFT and kind in (None,535,263): return DRIFT[n]
    return -1.01 if be>150 else 0.
L=480
cv=np.zeros((H,W,3),np.float32);T=np.ones((H,W),np.float32)
def P(img,x,y):
    h,w=img.shape[:2];x0,y0=max(0,x),max(0,y);x1,y1=min(W,x+w),min(H,y+h)
    if x1<=x0 or y1<=y0: return
    s=img[y0-y:y1-y,x0-x:x1-x].astype(np.float32);a=s[:,:,3:4]/255.
    cv[y0:y1,x0:x1]=cv[y0:y1,x0:x1]*(1-a)+s[:,:,:3]*a;T[y0:y1,x0:x1]*=(1-a[:,:,0])
import fam3
def dup(items,info,ext,name,frame,carpet=None):
    R=fam3.plan(items,info,ext,name,frame)
    out=[]
    for i,it in enumerate(items):
        o,cp,da,dbt,e=R[i];a=info(it)[0]
        if carpet and carpet(it): o,cp,da,dbt,e=a<1420,a+480>=1420,0.,0.,1420
        if o: out.append((it,0,0.,0.))
        if cp:
            w=max(0.,1-(a+480-e)/L);out.append((it,1,da*w,dbt*w))
    return out
def cext(cv):a=cinfo(cv)[0];return (a,a)
def oext(o):
    a=[gal(p,o) for p in o['points']];return (min(x[0] for x in a),max(x[0] for x in a))
for (n,f,x,y,ly),k,dal,db in sorted(dup(c,cinfo,cext,lambda it:it[0],lambda it:it[1],lambda it:'地毯' in it[0].decode('gbk','replace')),key=lambda q:q[0][4]):
    s=sprite(n)
    if not s or f>=len(s['frames']) or s['frames'][f]['img'] is None: continue
    fr=s['frames'][f];P(fr['img'],int(round(x-s['cx']+fr['x']+2*db+2*dal))+SX*k,int(round(y-s['cy']+fr['y']-db+dal))+SY*k)
ob=[]
for o,k,dal,db in dup(objs,oinfo,oext,lambda o:(o['name'],o['kind']),lambda o:o['frame']):
    o2=dict(o)
    if k:
        ex,ey=960+2*db+2*dal,960-2*db+2*dal
        o2['points']=[(p[0]+ex,p[1]+ey,p[2]) for p in o['points']];a=o['anchor'];o2['anchor']=(a[0]+ex,a[1]+ey,a[2])
    ob.append(o2)
import sortfix as S
_lb=S.before
def furn(o):
    n=o['name'].decode('gbk','replace');return ('桌子' in n) or ('隔架' in n)
import ord as OR
bx=S.boxes(ob);idx=OR.order(ob,bx)
for i in idx:
    if bx[i] is not None: P(bx[i][4],bx[i][0],bx[i][1])
# water from picture 337 (tile phase kept: offsets multiples of 64 x 32)
np.save('/tmp/boat/T.npy',T[80:80+2520,380:380+4480]);np.save('/tmp/boat/CV.npy',cv[80:80+2520,380:380+4480])
X0,Y0,WW,HH=380,80,4480,2520
wat=np.asarray(Image.open('/tmp/boat/9341_v823.jpg').convert('RGB')).astype(np.float32)
# water: the old picture under the new drawing; anything in it that is not water (old basins, old rim pieces) is replaced
# by water from a nearby clean spot (shift by whole 64 x 32 tiles)
Tc=T[Y0:Y0+HH,X0:X0+WW];free=Tc>0.98;r_,g_,b_=wat[...,0],wat[...,1],wat[...,2]
isw=(b_>g_-10)&(g_>r_)&(b_>40)
bad=ndimage.binary_dilation(ndimage.binary_opening(free&~isw),iterations=5)&(Tc>0.02)
good=free&isw&~bad
ys,xs=np.nonzero(bad);left=np.ones(len(ys),bool)
for dx,dy in [(-256,128),(256,-128),(-256,-128),(256,128),(0,256),(0,-256),(-512,0),(512,0),(-512,256),(-768,384)]:
    qy,qx=ys+dy,xs+dx;ok=left&(qy>=0)&(qy<HH)&(qx>=0)&(qx<WW)
    ok[ok]&=good[qy[ok],qx[ok]]
    wat[ys[ok],xs[ok]]=wat[qy[ok],qx[ok]];left&=~ok
print('water fixed',int(bad.sum()),'left',int(left.sum()))
pic=np.clip(cv[Y0:Y0+HH,X0:X0+WW]+T[Y0:Y0+HH,X0:X0+WW,None]*wat,0,255).astype(np.uint8)
Image.fromarray(pic).save('/tmp/boat/v825.jpg',quality=88,optimize=True,progressive=True)
Image.fromarray(pic).resize((WW//4,HH//4)).save('/tmp/boat/v825_s.png')
json.dump({'objects':{k[1].decode('gbk','replace')+'#'+str(k[2]):v for k,v in cfo.items() if v},'covers':{k[1].decode('gbk','replace'):v for k,v in cfc.items() if v},'other':COTH},open('/tmp/boat/joins825.json','w'),ensure_ascii=False,indent=0)
