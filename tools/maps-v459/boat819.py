"""v819: Đua Thuyền map 9339 = map 9338 (v664) with its deck 35% shorter. A band 672 px long along the boat (alpha = (x + 2y) / 4,
shift (1344, 672) = 21 floor tiles of 64x32) is cut at alpha 1408, where the walk grid on both sides matches exactly and the picture
differs least; the far part moves back by (1344, 672). Picture 4096 x 2328, walk grid 512 x 291 (8 px), one connected deck, 3.04 M px²."""
import numpy as np,json,base64
from PIL import Image
def run(img9338,nav9338_bool,out_img,out_nav):
    a=nav9338_bool;im=np.asarray(Image.open(img9338).convert('RGB'));H,W=im.shape[:2];X0,Y0=380,80;s=672;DX,DY=2*s,s;c=1408
    W2,H2=W-DX,H-DY;yy,xx=np.mgrid[0:H2,0:W2];far=(xx+X0+2*(yy+Y0))/4>=c
    Image.fromarray(im[np.where(far,yy+DY,yy),np.where(far,xx+DX,xx)]).save(out_img,quality=86,optimize=True,progressive=True)
    gw2,gh2=W2//8,H2//8;cy,cx=np.mgrid[0:gh2,0:gw2];f=(cx*8+4+X0+2*(cy*8+4+Y0))/4>=c
    N=a[np.where(f,cy+DY//8,cy),np.where(f,cx+DX//8,cx)]
    def rle(a):
        a=a.ravel().astype(np.uint8);e=np.r_[0,np.flatnonzero(a[1:]!=a[:-1])+1,len(a)];b=bytearray()
        for i,j in zip(e[:-1],e[1:]):
            b.append(int(a[i]));v=int(j-i)
            while v>=128: b.append((v&127)|128);v>>=7
            b.append(v)
        return base64.b64encode(bytes(b)).decode()
    json.dump({"w":W2,"h":H2,"gw":gw2,"gh":gh2,"cw":8,"ch":8,"native":1,"ok":rle(N),"boat664":1,"boat819":1},open(out_nav,'w'),separators=(',',':'))
