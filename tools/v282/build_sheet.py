import numpy as np, math
from PIL import Image
def sheet(S,n,d,meta=None,sel='floor',scale=.6,method=Image.LANCZOS,whole=False):
  per=S['count']//S['dirs']
  idx=[(f*per//n) if sel=='floor' else min(per-1,round(f*per/n)) for f in range(n)]
  fs=[(dd,k,S['frames'][dd*per+i]) for dd in range(d) for k,i in enumerate(idx)]
  L=min(f['x'] for _,_,f in fs);T=min(f['y'] for _,_,f in fs);R=max(f['x']+f['w'] for _,_,f in fs);B=max(f['y']+f['h'] for _,_,f in fs)
  W=round((R-L)*scale);H=round((B-T)*scale)
  if meta: W,H=meta[0],meta[1]
  out=Image.new('RGBA',(W*n,H*d))
  for dd,k,f in fs:
    big=Image.new('RGBA',(R-L,B-T));big.paste(Image.fromarray(f['img'],'RGBA'),(f['x']-L,f['y']-T))
    # premultiplied resize
    cell=big.convert('RGBa').resize((W,H),method).convert('RGBA')
    out.paste(cell,(k*W,dd*H))
  return out,dict(L=L,T=T,W=W,H=H,idx=idx)
