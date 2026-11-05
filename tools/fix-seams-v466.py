"""v466: remove 1-px light/dark horizontal streaks left by original sprites (a stray first/last row) from map backgrounds.
A streak = a run of pixels that differ by the same sign from both the row above and the row below, at least 40 px long
(gaps up to 12 px bridged). Its pixels are replaced by the mean of the rows above and below. Usage: python3 fix-seams-v466.py FILE..."""
import sys,numpy as np
from PIL import Image
from scipy import ndimage as nd
def fix(path,th=6):
  im=Image.open(path).convert('RGB');a=np.asarray(im).astype(np.float32);g=a.mean(2)
  up=g[1:-1]-g[:-2];dn=g[1:-1]-g[2:]
  m=((up>th)&(dn>th))|((up<-th)&(dn<-th))
  dens=nd.uniform_filter1d(m.astype(np.float32),61,axis=1)
  core=dens>=.85
  run=nd.binary_dilation(core,structure=np.ones((1,61)))&nd.binary_dilation(m,structure=np.ones((1,5)))
  ys,xs=np.nonzero(run);fixed=len(ys)
  a[ys+1,xs]=(a[ys,xs]+a[ys+2,xs])/2
  if fixed: Image.fromarray(np.clip(a,0,255).astype(np.uint8)).save(path,quality=88,optimize=True,progressive=True)
  return fixed
if __name__=='__main__':
  for p in sys.argv[1:]:
    f=fix(p)
    if f: print(p,f)
