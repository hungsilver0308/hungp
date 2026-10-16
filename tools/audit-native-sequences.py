import sys,json,math,importlib.util,gc
sys.dont_write_bytecode=True
from pathlib import Path
from PIL import Image
import numpy as np
ROOT=Path(__file__).resolve().parents[1];OFF=Path('D:/Vo_Lam_Idle_Offline_source/Vo_Lam_Idle_Offline_V6_120_150_TrangBi130_TongKim/PC_SKILL_LIBRARY/SPR_PC');sp=importlib.util.spec_from_file_location('spr',ROOT/'tools/graphics-v194/native-spr.py');spr=importlib.util.module_from_spec(sp);sp.loader.exec_module(spr)
plan=json.load(open(ROOT/'tools/ten-factions-native-plan.json',encoding='utf8'));out=[]
def vec(im):
 a=np.asarray(im);ys,xs=np.where(a[:,:,3]>8)
 if not len(xs):return None
 box=(int(xs.min()),int(ys.min()),int(xs.max()+1),int(ys.max()+1));im=im.crop(box);v=np.asarray(im.resize((24,24),Image.Resampling.LANCZOS),dtype=np.float32)/255;v[:,:,:3]*=v[:,:,3:4];return v.reshape(-1),math.log(im.width/im.height),im.width,im.height
for hash in dict.fromkeys(r.get('hash')for r in plan if r.get('hash')):
 native=spr.decode_spr(OFF/(hash+'.spr'));nv=[vec(im)for im in native['frames']];nd=native['directions'];nn=len(nv)//nd
 for row in [r for r in plan if r.get('hash')==hash]:
  s=row['sprite'];im=Image.open(ROOT/s['f']).convert('RGBA');cols=s.get('cols',s['n']);ratios=[];scores=[];coverage=[];matches=[]
  # Compare every source direction used by the old sheet, not just its first frame.
  for d in range(s.get('d',1)):
   direction=round(d*nd/s.get('d',1))%nd;refs=[(i,nv[direction*nn+i])for i in range(nn)if nv[direction*nn+i]is not None]
   if not refs:continue
   values=np.stack([v[0]for i,v in refs]);aspects=np.array([v[1]for i,v in refs]);hit=[]
   for f in range(s['n']):
    y=(f//cols+d)*s['h'];x=f%cols*s['w'];v=vec(im.crop((x,y,x+s['w'],y+s['h'])))
    if v is None:continue
    diff=np.abs(values-v[0]).mean(axis=1)+.035*np.abs(aspects-v[1]);best=int(np.argmin(diff));i,ref=refs[best];hit.append(i);scores.append(float(diff[best]));ratios.append((v[2]/ref[2]+v[3]/ref[3])/2)
   coverage.append(len(set(hit))/len(refs));
   if d==0:matches=hit
  ratio=float(np.median(ratios))if ratios else 1;rs=(s.get('renderScale',1)if not any(o.startswith('state:')for o in row['owners'])else 1)
  # Legacy H5 reductions have minor edge rounding; round back to the authored scale.
  scale=round(ratio*rs/0.05)*0.05
  replace=s['n']!=nn or s.get('d',1)!=nd or (min(coverage,default=1)<1 and row['evidence']!='verified-native-import')
  result={**row,'scale':round(scale,3),'medianScore':float(np.median(scores))if scores else None,'coverage':min(coverage,default=1),'matches':matches,'replace':replace}
  out.append(result)
 print(hash,flush=True);del native,nv;gc.collect()
for row in plan:
 if not row.get('hash'):out.append({**row,'replace':False})
json.dump(out,open(ROOT/'tools/ten-factions-native-audit.json','w',encoding='utf8'),indent=2)
