import json,sys,os,time,numpy as np
from PIL import Image
sys.path.insert(0,'.')
import render
from render import records
M=json.load(open('/tmp/allmaps.json'));M['9037']['path']=M['37']['path'];M['9176']['path']=M['176']['path']
rect=json.load(open('/home/claude/work/audit/rect.json'));pix=json.load(open('/home/claude/work/audit/pix.json'))
os.makedirs('/home/claude/work/audit/bg',exist_ok=True);rep=json.load(open('/home/claude/work/audit/patch.json')) if os.path.exists('/home/claude/work/audit/patch.json') else {}
for k in (sys.argv[1:] or [k for k,v in pix.items() if v>=100]):
  t0=time.time()
  render.INFO[k]=dict(path=M[k]['path'],rect=rect[k],off=M[k]['off']);render.FILL_MISSING=True
  d=np.unpackbits(np.load('/home/claude/work/audit/d%s.npy'%k))[:3584*3584].reshape(3584,3584).astype(bool)
  render.FILE_ORDER=True;R0=np.asarray(render.render(k,0,0,7,7)).astype(np.float32)
  render.FILE_ORDER=False;R=np.asarray(render.render(k,0,0,7,7)).astype(np.float32)
  bg=np.asarray(Image.open('/home/claude/full/img/z/%s.jpg'%('town' if k=='37' else k)).convert('RGB')).astype(np.float32)
  out=~d;mad=float(np.abs(bg-R0)[out].mean());sameOut=float((np.abs(bg-R0)[out].sum(-1)<45).mean())
  real=(np.abs(R0-R).sum(-1)>40)  # objects on top can hide a cover difference
  e0=float(np.abs(bg-R0)[real].mean()) if real.any() else 0;e1=float(np.abs(bg-R)[real].mean()) if real.any() else 0
  rep[k]=dict(n=M[k]['n'],diffPx=int(real.sum()),madOutside=round(mad,1),sameOutside=round(sameOut,3),bgVsOld=round(e0,1),bgVsFixed=round(e1,1),sec=round(time.time()-t0))
  if real.any() and e0<15 and e0*2<e1:
    from scipy import ndimage as nd
    m=nd.binary_dilation(real,iterations=2);nb=bg.copy();nb[m]=R[m]
    Image.fromarray(nb.astype(np.uint8)).save('/home/claude/work/audit/bg/%s.png'%k);rep[k]['patched']=True
  print(k,rep[k],flush=True)
  json.dump(rep,open('/home/claude/work/audit/patch.json','w'),ensure_ascii=False)
