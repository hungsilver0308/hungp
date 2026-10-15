from pathlib import Path
from PIL import Image
import json,numpy as np,hashlib,sys
HERE=Path(__file__).resolve().parent;WEB=HERE.parents[1];SRC=Path(sys.argv[1]);OUT=WEB/'fx/frame-fix-v195';OUT.mkdir(exist_ok=True)
issues=json.load(open(HERE/'skill-sprite-issues.json',encoding='utf8'));base=json.load(open(WEB/'tools/graphics-v194/complete-JFX.json',encoding='utf8'));hq=json.load(open(WEB/'tools/graphics-v194/native-hq-manifest.json',encoding='utf8'));lookup={}
def walk(v):
 if isinstance(v,dict):
  if 'f'in v and 'w'in v:lookup[v['f']]=v
  for x in v.values():walk(x)
walk(base)
def box(im):return im.getchannel('A').point(lambda x:255 if x>8 else 0).getbbox()
repairs=[]
for issue in issues:
 old=issue['sprite'];ref=lookup[old['f']];im=Image.open(WEB/old['f']).convert('RGBA');src=Image.open(SRC/ref['f']).convert('RGBA');n=ref['n'];d=ref.get('d',1);w=ref['w'];h=ref['h'];ax=ref['ax'];ay=ref['ay'];density=1;ms=old['ms']*old['n']/n;scale=old.get('renderScale',1)
 if old['f']=='fx/m158_fly.webp':
  # This atlas is the seven-frame native sheet, also used by the impact.
  fixed={'f':old['f'],'n':7,'d':1,'w':292,'h':261,'ax':144,'ay':173,'ms':old['ms']*old['n']/7,'renderScale':.6}
  method='native-seven-frame-sheet';newfile=None
 elif old['f'] in hq and all(hq[old['f']].get(k)==ref.get(k,1) for k in ['w','h','n','d']):
  e=hq[old['f']];density=e['density'];fixed={'f':e['f'],'n':n,'d':d,'w':w*density,'h':h*density,'ax':ax*density,'ay':ay*density,'ms':ms,'renderScale':scale/density};method='verified-hq-canonical-grid';newfile=e['f']
 else:
  # A whole-atlas resize is not a valid integer frame grid. Repack cells.
  higher=im.width*im.height>src.width*src.height*1.2
  density=2 if higher else 1
  output=Image.new('RGBA',(n*w*density,d*h*density));nativeN=n;nativeD=d
  for direction in range(d):
   for frame in range(n):
    refFrame=src.crop((round(frame*src.width/n),round(direction*src.height/d),round((frame+1)*src.width/n),round((direction+1)*src.height/d)))
    if higher:
     native=im.crop((round(frame*im.width/nativeN),round(direction*im.height/nativeD),round((frame+1)*im.width/nativeN),round((direction+1)*im.height/nativeD)))
     rb=box(refFrame);nb=box(native)
     if not rb or not nb:continue
     # Reference coordinates define the original anchor, native pixels carry detail.
     sx=w/refFrame.width;sy=h/refFrame.height
     l,t,r,b=[round(v*(sx if k%2==0 else sy)*density) for k,v in enumerate(rb)]
     cell=native.crop(nb).resize((max(1,r-l),max(1,b-t)),Image.Resampling.LANCZOS)
     output.paste(cell,(frame*w*density+l,direction*h*density+t))
    else:
     # The offline source is the compatible, un-resized counterpart.
     cell=refFrame.resize((w,h),Image.Resampling.LANCZOS)
     output.paste(cell,(frame*w,direction*h))
  file=OUT/Path(old['f']).name;output.save(file,'WEBP',lossless=True,method=6);newfile=file.relative_to(WEB).as_posix()
  fixed={'f':newfile,'n':n,'d':d,'w':w*density,'h':h*density,'ax':ax*density,'ay':ay*density,'ms':ms,'renderScale':scale/density};method='repack-native-pixels'if higher else 'restore-canonical-source-grid'
 repairs.append({'owner':old['owner'],'original':old,'fixed':fixed,'method':method,'durationMs':old['n']*old['ms']})
json.dump(repairs,open(HERE/'skill-frame-repairs-primary.json','w',encoding='utf8'),ensure_ascii=False,indent=2)
from collections import Counter
print(Counter(r['method']for r in repairs));print('repaired',len(repairs),'new sheets',len(list(OUT.glob('*.webp'))))
