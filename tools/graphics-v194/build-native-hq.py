import json,importlib.util,math,sys
from pathlib import Path
from PIL import Image
import numpy as np
HERE=Path(__file__).resolve().parent;WEB=HERE.parents[1]
spec=importlib.util.spec_from_file_location('spr',HERE/'native-spr.py');mod=importlib.util.module_from_spec(spec);spec.loader.exec_module(mod)
SRC=Path(sys.argv[1]);OUT=WEB/'fx/pc-hq-v194';OUT.mkdir(exist_ok=True)
meta={}
def visit(v):
 if isinstance(v,dict):
  if isinstance(v.get('f'),str) and 'w' in v:meta[v['f']]=v
  for x in v.values():visit(x)
 elif isinstance(v,list):
  for x in v:visit(x)
for name in ['complete-JFX.json','complete-JXST.json']:visit(json.load(open(HERE/name,encoding='utf8')))
quality=json.load(open(HERE/'graphics-quality-audit.json',encoding='utf8'));cache={};report=[];manifest={}
def visible(im):
 box=im.getchannel('A').point(lambda x:255 if x>8 else 0).getbbox()
 return (im.crop(box),box) if box else (None,None)
def vector(im):
 a=np.asarray(im.resize((24,24),Image.Resampling.LANCZOS),dtype=np.float32)/255
 a[:,:,:3]*=a[:,:,3:4]
 return a.reshape(-1)
for idx,r in enumerate(quality):
 target=r['target'];row={'target':target,'source':r['source']};report.append(row)
 if target=='fx/m166_hit.webp':row['decision']='protected-long-chien';continue
 s=meta.get(target)
 if not s:row['decision']='no-runtime-metadata';continue
 web=Image.open(WEB/target).convert('RGBA')
 cols=s.get('cols',s['n']);dirs=s.get('d',1);expected=(s['w']*cols,s['h']*math.ceil(s['n']/cols)*dirs)
 if not (abs(web.width-expected[0])<cols and abs(web.height-expected[1])<dirs):row['decision']='existing-web-layout-is-newer';continue
 web=web.crop((0,0,*expected))
 h=Path(r['source']).name.split('_')[0];raw=SRC/'PC_SKILL_LIBRARY/SPR_PC'/f'{h}.spr'
 if not raw.exists():row['decision']='raw-spr-unavailable';continue
 if h not in cache:
  decoded=mod.decode_spr(raw);frames=[visible(f)[0] for f in decoded['frames']];ids=[i for i,f in enumerate(frames) if f]
  cache[h]=(frames,ids,np.stack([vector(frames[i]) for i in ids]))
 frames,ids,vecs=cache[h];matched=[];bad=[];ratios=[];distances=[]
 for direction in range(dirs):
  for i in range(s['n']):
   x=(i%cols)*s['w'];y=(i//cols+direction*math.ceil(s['n']/cols))*s['h']
   old,box=visible(web.crop((x,y,x+s['w'],y+s['h'])))
   if old is None:matched.append((x,y,None,None));continue
   v=vector(old);diff=np.abs(vecs-v).mean(axis=1);best=int(np.argmin(diff));distance=float(diff[best]);native=frames[ids[best]]
   distances.append(distance);ratios.append(min(native.width/old.width,native.height/old.height))
   if distance>.065:bad.append([direction,i,distance])
   matched.append((x,y,native,box))
 row.update(maxDistance=max(distances,default=0),medianDistance=float(np.median(distances)) if distances else 0,medianNativeRatio=float(np.median(ratios)) if ratios else 0,badFrames=len(bad),visibleFrames=len(distances))
 if bad or not ratios or row['medianDistance']>.04:row['decision']='native-frame-match-not-certain';continue
 if row['medianNativeRatio']<1.35 or np.percentile(ratios,10)<1.15:row['decision']='existing-resolution-is-sufficient';continue
 scale=min(4,max(2,round(row['medianNativeRatio'])));atlas=Image.new('RGBA',(web.width*scale,web.height*scale))
 for x,y,native,box in matched:
  if native is None:continue
  l,t,rr,b=box;frame=native.resize(((rr-l)*scale,(b-t)*scale),Image.Resampling.LANCZOS)
  atlas.paste(frame,((x+l)*scale,(y+t)*scale))
 filename=f'{h}_{Path(target).name}';atlas.save(OUT/filename,'WEBP',lossless=True,method=6)
 manifest[target]={'f':'fx/pc-hq-v194/'+filename,'density':scale,'w':s['w'],'h':s['h'],'n':s['n'],'d':dirs,'sha256':__import__('hashlib').sha256((OUT/filename).read_bytes()).hexdigest()}
 row.update(decision='native-resolution-upgrade',density=scale,output=manifest[target]['f'])
 if len(manifest)%10==0:print('native upgrades',len(manifest),'checked',idx+1,flush=True)
json.dump(manifest,open(HERE/'native-hq-manifest.json','w',encoding='utf8'),ensure_ascii=False,indent=2)
json.dump(report,open(HERE/'native-hq-audit.json','w',encoding='utf8'),ensure_ascii=False,indent=2)
from collections import Counter
print(Counter(r['decision'] for r in report),flush=True)


