"""v820: Đua Thuyền map 9340 = map 9338 (v664) with its deck 35% shorter (a band 672 px long along the boat removed, shift (1344,672)),
like v819 but the cut line bends: for every 8 px slice across the boat (beta = (x-2y)/4) a dynamic program picks where the band starts
(alpha 1008..1776) so the band holds as little decoration as possible and neighbouring slices join only where the two sides match.
Steps: dp (choose cb per slice) -> mk (picture) -> the walk grid uses the same rule (cells by their centre). Run from the repo root."""
from PIL import Image
from scipy import ndimage
src=np.asarray(Image.open('img/z/9338.jpg').convert('RGB'));im=src.astype(np.float32).mean(2)
H,W=im.shape;X0,Y0=380,80;s=672;DX,DY=2*s,s
def sh(a,dx,dy):
    o=np.full_like(a,1e3);ys=slice(max(0,-dy),H-max(0,dy));yd=slice(max(0,dy),H-max(0,-dy))
    xs=slice(max(0,-dx),W-max(0,dx));xd=slice(max(0,dx),W-max(0,-dx));o[yd,xd]=a[ys,xs];return o
d=np.min([np.abs(im-sh(im,dx,dy)) for dx,dy in [(64,32),(-64,-32),(128,64),(-128,-64)]],0)
d=ndimage.uniform_filter(np.minimum(d,80),5)
m=np.full_like(im,80.);m[:H-DY,:W-DX]=np.abs(im[:H-DY,:W-DX]-im[DY:,DX:]);m=np.minimum(m,80)
yy,xx=np.mgrid[0:H,0:W];X=xx+X0;Y=yy+Y0;al=((X+2*Y)//4);be=((X-2*Y)//4)
B=8;bi=(be-be.min())//B;nb=bi.max()+1;A=al.max()+2
def cum(v):
    t=np.zeros((nb,A));np.add.at(t,(bi.ravel(),al.ravel()),v.ravel());return np.cumsum(t,1)
Cd=cum(d);Cm=cum(m);Cn=cum(np.ones_like(im))
cs=np.arange(1008,1777,8);nc=len(cs)
D=np.stack([Cd[:,c+s]-Cd[:,c] for c in cs],1)               # detail removed
S=np.stack([Cm[:,c+8]-Cm[:,c-8] for c in cs],1)*2           # seam mismatch at c
lam=1.0
# transition cost between neighbouring bins: mismatch in bin b over alpha [c1,c2)
cost=D+S;bp=np.zeros((nb,nc),int);acc=cost[0].copy()
for b in range(1,nb):
    T=np.abs(Cm[b-1][cs][:,None]-Cm[b-1][cs][None,:])/B*8*lam+np.abs(cs[:,None]-cs[None,:])*0.5
    tot=acc[:,None]+T;bp[b]=tot.argmin(0);acc=tot.min(0)+cost[b]
path=np.zeros(nb,int);path[-1]=acc.argmin()
for b in range(nb-1,0,-1):path[b-1]=bp[b][path[b]]
cb=cs[path];np.save('/tmp/boat/cb.npy',cb);np.save('/tmp/boat/bemin.npy',be.min())
print(be.min(),nb,cb[::10])
# straight 1408 comparison
k=list(cs).index(1408);print('det straight',D[:,k].sum(),'dp',D[np.arange(nb),path].sum(),'min possible',D.min(1).sum())
from PIL import Image
src=np.asarray(Image.open('img/z/9338.jpg').convert('RGB'));H,W=src.shape[:2];X0,Y0=380,80;s=672
cb=np.load('/tmp/boat/cb.npy');bm=int(np.load('/tmp/boat/bemin.npy'))
yy,xx=np.mgrid[0:H-s,0:W-2*s];X=xx+X0;Y=yy+Y0
al=(X+2*Y)/4;bi=np.clip(((X-2*Y)//4-bm)//8,0,len(cb)-1);far=al>=cb[bi]
o=src[np.where(far,yy+s,yy),np.where(far,xx+2*s,xx)];Image.fromarray(o).save('img/z/9340.jpg',quality=90)
Image.fromarray(o).resize((1024,582)).save('/tmp/boat/dp_s.png')
