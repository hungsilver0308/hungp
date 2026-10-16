import sys,json,struct,math
sys.dont_write_bytecode=True
from pathlib import Path
import numpy as np
from PIL import Image
ROOT=Path(__file__).resolve().parents[1];OFF=Path(sys.argv[1]) if len(sys.argv)>1 else Path('D:/Vo_Lam_Idle_Offline_source/Vo_Lam_Idle_Offline_V6_120_150_TrangBi130_TongKim/PC_SKILL_LIBRARY')
plan=json.load(open(ROOT/'tools/ten-factions-native-plan.json',encoding='utf8'));targets=[r for r in plan if r['status']=='unmapped' and r['sprite']['f'].startswith('fx/')]
def vector(im):
 a=np.asarray(im);ys,xs=np.where(a[:,:,3]>8)
 if not len(xs):return None
 im=im.crop((int(xs.min()),int(ys.min()),int(xs.max()+1),int(ys.max()+1)));aspect=im.width/im.height;a=np.asarray(im.resize((24,24),Image.Resampling.LANCZOS),dtype=np.float32)/255;a[:,:,:3]*=a[:,:,3:4];return a.reshape(-1),math.log(aspect)
candidates=[];values=[];aspects=[]
for meta in json.load(open(OFF/'SPR_INDEX.json')):
 data=(OFF/'SPR_PC'/(meta['hash']+'.spr')).read_bytes();colors=struct.unpack_from('<H',data,14)[0];count=meta['frames'];dirs=max(1,meta['directions']);n=count//dirs;pal=np.frombuffer(data,np.uint8,count=colors*3,offset=32).reshape(-1,3);table=32+colors*3;start=table+count*8
 for idx in sorted(set(d*n+f for d in range(dirs)for f in [0,min(n-1,1),n//2])):
  pos=start+struct.unpack_from('<I',data,table+idx*8)[0];end=pos+struct.unpack_from('<I',data,table+idx*8+4)[0];w,h,x,y=struct.unpack_from('<4h',data,pos);pos+=8
  if not w or not h:continue
  pix=np.zeros((w*h,4),np.uint8);j=0
  while pos<end and j<w*h:
   length,alpha=data[pos:pos+2];pos+=2
   if alpha:indices=np.frombuffer(data,np.uint8,count=length,offset=pos);pos+=length;pix[j:j+length,:3]=pal[indices];pix[j:j+length,3]=alpha
   j+=length
  v=vector(Image.fromarray(pix.reshape(h,w,4)))
  if v is None:continue
  values.append(v[0]);aspects.append(v[1]);candidates.append({'hash':meta['hash'],'frame':idx,'n':n,'d':dirs,'ms':meta['interval']})
values=np.stack(values);aspects=np.array(aspects);results=[]
for r in targets:
 s=r['sprite'];file=ROOT/s['f']
 if not file.exists():continue
 im=Image.open(file).convert('RGBA');cols=s.get('cols',s['n']);ref=None
 for f in range(s['n']):
  x=f%cols*s['w'];y=f//cols*s['h'];ref=vector(im.crop((x,y,x+s['w'],y+s['h'])))
  if ref is not None:break
 if ref is None:continue
 scores=np.abs(values-ref[0]).mean(axis=1)+.035*np.abs(aspects-ref[1]);order=np.argsort(scores);top=[];seen=set()
 for i in order:
  c=candidates[int(i)]
  if c['hash']in seen:continue
  seen.add(c['hash']);top.append({**c,'score':float(scores[i])})
  if len(top)==4:break
 results.append({'key':r['key'],'file':s['f'],'owners':r['owners'],'candidates':top})
 print(s['f'],json.dumps(top[:2]),flush=True)
json.dump(results,open(ROOT/'tools/native-source-candidates.json','w',encoding='utf8'),indent=2)
