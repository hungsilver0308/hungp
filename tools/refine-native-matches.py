import sys,json,math,importlib.util
sys.dont_write_bytecode=True
from pathlib import Path
from PIL import Image
import numpy as np
ROOT=Path(__file__).resolve().parents[1];OFF=Path('D:/Vo_Lam_Idle_Offline_source/Vo_Lam_Idle_Offline_V6_120_150_TrangBi130_TongKim/PC_SKILL_LIBRARY/SPR_PC');sp=importlib.util.spec_from_file_location('spr',ROOT/'tools/graphics-v194/native-spr.py');spr=importlib.util.module_from_spec(sp);sp.loader.exec_module(spr)
plan={r['key']:r for r in json.load(open(ROOT/'tools/ten-factions-native-plan.json',encoding='utf8'))};cands=json.load(open(ROOT/'tools/native-source-candidates.json',encoding='utf8'));cache={};out=[]
def vector(im):
 a=np.asarray(im);ys,xs=np.where(a[:,:,3]>8)
 if not len(xs):return None
 im=im.crop((int(xs.min()),int(ys.min()),int(xs.max()+1),int(ys.max()+1)));aspect=math.log(im.width/im.height);v=np.asarray(im.resize((24,24),Image.Resampling.LANCZOS),dtype=np.float32)/255;v[:,:,:3]*=v[:,:,3:4];return v.reshape(-1),aspect,im.width,im.height
for row in cands:
 a,b=row['candidates'][:2]
 if a['score']<.06 and b['score']-a['score']>.01:continue
 s=plan[row['key']]['sprite'];im=Image.open(ROOT/s['f']).convert('RGBA');cols=s.get('cols',s['n']);refs=[]
 for f in range(s['n']):
  v=vector(im.crop((f%cols*s['w'],f//cols*s['h'],(f%cols+1)*s['w'],(f//cols+1)*s['h'])))
  if v is not None:refs.append((f,v))
 results=[]
 for candidate in row['candidates']:
  hash=candidate['hash']
  if hash not in cache:
   native=spr.decode_spr(OFF/(hash+'.spr'));vecs=[(i,vector(frame))for i,frame in enumerate(native['frames'])];vecs=[(i,v)for i,v in vecs if v is not None];cache[hash]=(native,vecs)
  native,vecs=cache[hash];values=np.stack([v[0]for i,v in vecs]);aspects=np.array([v[1]for i,v in vecs]);matches=[];ratios=[];scores=[]
  for f,ref in refs:
   diff=np.abs(values-ref[0]).mean(axis=1)+.035*np.abs(aspects-ref[1]);best=int(np.argmin(diff));idx,v=vecs[best];scores.append(float(diff[best]));matches.append([f,idx]);ratios.append((ref[2]/v[2]+ref[3]/v[3])/2)
  results.append({'hash':hash,'medianScore':float(np.median(scores)),'maxScore':max(scores),'matches':matches,'scaleRatio':float(np.median(ratios)),'nativeFrames':len(native['frames']),'directions':native['directions'],'interval':native['interval']})
 results.sort(key=lambda r:r['medianScore']);out.append({'key':row['key'],'file':row['file'],'results':results});print(row['file'],json.dumps(results[:2]),flush=True)
json.dump(out,open(ROOT/'tools/native-source-refined.json','w',encoding='utf8'),indent=2)
