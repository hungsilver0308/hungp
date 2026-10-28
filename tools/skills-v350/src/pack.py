# Decode original SPR files (play.htz.vn) into lossless WebP atlases + hungp sprite metas.
import sys,json,hashlib,io,os
sys.path.insert(0,'/home/claude/work/audit/pack')
import sprsafe as spr
from PIL import Image
sprdir,pathsfile,outdir,metafile=sys.argv[1:5]
paths=json.load(open(pathsfile))
os.makedirs(outdir,exist_ok=True)
meta={}
for p in paths:
  name=hashlib.sha1(p.encode('latin1')).hexdigest()[:16]+'.spr'
  f=os.path.join(sprdir,name)
  if not os.path.exists(f): meta[p]=None;continue
  raw=open(f,'rb').read()
  d=spr.frames(raw)
  cx,cy=d['cx'],d['cy']
  if not cx and not cy:
    cx,cy=(160,192) if d['w']>160 else (0,0)
  fr=d['frames']
  # shelf-pack frames into rows no wider than 4096
  rects=[];x=y=rowh=0;W=0;places=[]
  for fm in fr:
    w,h=max(1,fm['w']),max(1,fm['h'])
    if x+w>4096: x=0;y+=rowh+2;rowh=0
    places.append((x,y));x+=w+2;rowh=max(rowh,h);W=max(W,x)
  H=y+rowh
  im=Image.new('RGBA',(max(1,W),max(1,H)))
  for fm,(px,py) in zip(fr,places):
    if fm['w'] and fm['h'] and fm['img'] is not None: im.paste(Image.fromarray(fm['img'],'RGBA'),(px,py))
    rects.append([px,py,fm['w'],fm['h'],cx-fm['x'],cy-fm['y']])
  buf=io.BytesIO();im.save(buf,'WEBP',lossless=True,method=4);b=buf.getvalue()
  h=hashlib.sha256(b).hexdigest()[:10]
  fn=f'n350-{h}.webp';open(os.path.join(outdir,fn),'wb').write(b)
  meta[p]={'file':fn,'w':im.width,'h':im.height,'count':len(fr),'dirs':d['dirs'],'screen':raw[22]==1,'rects':rects,'sha256':hashlib.sha256(raw).hexdigest()}
json.dump(meta,open(metafile,'w'))
ok=[v for v in meta.values() if v];print(len(ok),'of',len(paths),'bytes',sum(os.path.getsize(os.path.join(outdir,v['file'])) for v in ok))
