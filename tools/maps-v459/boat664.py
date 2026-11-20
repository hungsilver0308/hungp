"""v664: Đua Thuyền map 9338 = the original boat 337 (scene 中原北区\\渡船) lengthened by joining copies of its deck:
three copies shifted by (960,480) px along the boat (multiple of the 64x32 floor/water tiles), cut along the short axis where
the copies match best, so the hull, the walls and the floor continue; deck area x2. Grid = the original barriers (8 px)."""
import numpy as np,json,base64
from PIL import Image
from scipy import ndimage
S='/tmp/claude-0/-home-claude/cd66cf97-c142-54a8-b631-1b0138f84271/scratchpad'
comp=np.load(S+'/boatcomp.npy');old=np.asarray(Image.open('/home/claude/full/img/z/337.jpg').convert('RGB'))
G=np.load(S+'/boat_G.npy');lab,k=ndimage.label(G);I=lab==lab[128,256]
TX,TY=960,480;S1,S2=1488,1968
X0,Y0,W,H=380,80,5440,3000
yy,xx=np.mgrid[0:H,0:W];X=xx+X0;Y=yy+Y0;al=(X+2*Y)/4.0
j=np.where(al<S1,0,np.where(al<S2,1,2));sx=X-j*TX;sy=Y-j*TY
ok=(sx>=0)&(sy>=0)&(sx<4096)&(sy<4096)
out=np.zeros((H,W,3),np.uint8);out[ok]=comp[sy[ok],sx[ok]]
yy2,xx2=np.nonzero(~ok);Xm=xx2+X0;Ym=yy2+Y0
for dx,dy in [(-1920,2176),(-1920,2560),(-2560,2176),(0,0),(-960,1088)]:
  qx=Xm+dx;qy=Ym+dy;v=(qx>=0)&(qy>=2150)&(qx<4096)&(qy<4096)
  out[yy2[v],xx2[v]]=old[qy[v],qx[v]];keep=~v;yy2,xx2,Xm,Ym=yy2[keep],xx2[keep],Xm[keep],Ym[keep]
print('unfilled',len(yy2))
Image.fromarray(out).save(S+'/9338.jpg',quality=86,optimize=True,progressive=True)
Image.fromarray(out).resize((768,int(768*H/W)),Image.LANCZOS).save(S+'/9338.webp',quality=82,method=6)
gw,gh=W//8,H//8;cy,cx=np.mgrid[0:gh,0:gw];PX=cx*8+4+X0;PY=cy*8+4+Y0
a=(PX+2*PY)/4.0;jj=np.where(a<S1,0,np.where(a<S2,1,2));qx=(PX-jj*TX)//8;qy=(PY-jj*TY)//8
inb=(qx>=0)&(qy>=0)&(qx<512)&(qy<256);N=np.zeros((gh,gw),bool);N[inb]=I[qy[inb],qx[inb]]
l2,n2=ndimage.label(N);print('comps',n2,'area',N.sum()*64/1e6)
def rle(a):
    a=a.ravel().astype(np.uint8);e=np.r_[0,np.flatnonzero(a[1:]!=a[:-1])+1,len(a)];b=bytearray()
    for i,j2 in zip(e[:-1],e[1:]):
        b.append(int(a[i]));v=int(j2-i)
        while v>=128: b.append((v&127)|128);v>>=7
        b.append(v)
    return base64.b64encode(bytes(b)).decode()
json.dump({"w":W,"h":H,"gw":gw,"gh":gh,"cw":8,"ch":8,"native":1,"ok":rle(N),"boat664":1},open(S+'/nav9338.json','w'),separators=(',',':'))
im=Image.fromarray(out)
def P(a,b):return (2*a+2*b-X0,a-b-Y0)
x,y=P(S1,300);W2=Image.new('RGB',(1600,500));W2.paste(im.crop((x-400,y-250,x+400,y+250)),(0,0))
x,y=P(S1,-200);W2.paste(im.crop((x-400,y-250,x+400,y+250)),(800,0));W2.save(S+'/seam.jpg')
im.resize((1360,750)).save(S+'/9338_s.jpg')
