"""v823: Đua Thuyền map 9341 = map 9338 (v664: the original boat 337 with its middle deck section repeated three times, each copy
shifted (960,480) px) with one repeat removed: a band 480 px long along the boat (alpha = (x+2y)/4, shift (960,480)) is cut at
alpha 1488, exactly at the v664 joint, so both sides are identical copies - no seam, every table, chair and scroll whole.
Deck 25% shorter (alpha length 1950 -> 1470). Run from the repo root: python3 tools/maps-v459/boat823.py NAV9338.npy OUT.json"""
import sys,json,base64,numpy as np
from PIL import Image
from scipy import ndimage
X0,Y0=380,80;s=480;DX,DY=2*s,s;c=1488
im=np.asarray(Image.open('img/z/9338.jpg').convert('RGB'));H,W=im.shape[:2];W2,H2=W-DX,H-DY
yy,xx=np.mgrid[0:H2,0:W2];far=(xx+X0+2*(yy+Y0))/4>=c
out=im[np.where(far,yy+DY,yy),np.where(far,xx+DX,xx)]
Image.fromarray(out).save('img/z/9341.jpg',quality=86,optimize=True,progressive=True)
e=ndimage.binary_dilation(far,iterations=3)&ndimage.binary_dilation(~far,iterations=3)
d=np.abs(im[yy,xx].astype(int)-im[np.minimum(yy+DY,H-1),np.minimum(xx+DX,W-1)].astype(int)).max(2)
print('seam mismatch mean',d[e].mean(),'>40',(d[e]>40).sum())
a=np.load(sys.argv[1]);gw,gh=W2//8,H2//8;cy,cx=np.mgrid[0:gh,0:gw];f=(cx*8+4+X0+2*(cy*8+4+Y0))/4>=c
N=a[np.where(f,cy+DY//8,cy),np.where(f,cx+DX//8,cx)]
alt=a[cy+DY//8,cx+DX//8];ee=ndimage.binary_dilation(f)&ndimage.binary_dilation(~f)
print('grid',gw,gh,'mismatch',int(((a[cy,cx]!=alt)&ee).sum()),'area',N.sum()*64/1e6,'comps',ndimage.label(N)[1])
def rle(a):
    a=a.ravel().astype(np.uint8);e=np.r_[0,np.flatnonzero(a[1:]!=a[:-1])+1,len(a)];b=bytearray()
    for i,j in zip(e[:-1],e[1:]):
        b.append(int(a[i]));v=int(j-i)
        while v>=128: b.append((v&127)|128);v>>=7
        b.append(v)
    return base64.b64encode(bytes(b)).decode()
json.dump({"w":W2,"h":H2,"gw":gw,"gh":gh,"cw":8,"ch":8,"native":1,"ok":rle(N),"boat664":1,"boat823":1},open(sys.argv[2],'w'),separators=(',',':'))
