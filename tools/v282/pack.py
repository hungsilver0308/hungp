# Build JX-look sheets (same geometry as jxlook.js meta) from the original SPR, pack per equipment group.
import json,os,re,io,collections,sys
from fetch import get
from spr import frames
from build_sheet import sheet
from PIL import Image
S=json.load(open('sheets.json'));need=json.load(open('need.json'))
OUT='out/img/jxpack-v282';os.makedirs(OUT,exist_ok=True)
groups=collections.OrderedDict()
for k in sorted(need):
  sx,name=k.split('/');m=re.match(r'([a-z]+_[a-z]+_\d+)',name);g=sx+'_'+(m.group(1) if m else name)
  groups.setdefault(g,[]).append(k)
PW=2048;MAXH=4096;index={};pages=[];bad=[]
def place_items(items):
  # items: (key, img, cols)  shelf packing into pages of width PW
  out=[];cur=None
  def newpage():
    return dict(rows=[],h=0,x=0,rowh=0,y=0,img=[])
  pg=newpage();allpages=[pg]
  for key,im,cols in sorted(items,key=lambda t:-t[1].height):
    w,h=im.size
    if pg['x']+w>PW: pg['y']+=pg['rowh'];pg['x']=0;pg['rowh']=0
    if pg['y']+h>MAXH: pg=newpage();allpages.append(pg)
    pg['img'].append((key,im,pg['x'],pg['y'],cols));pg['x']+=w;pg['rowh']=max(pg['rowh'],h)
  return allpages
for gi,(g,keys) in enumerate(groups.items()):
  items=[]
  for k in keys:
    sx,name=k.split('/');m=S[k]
    try:d=get('\\spr\\npcres\\%s\\%s.spr'%('man' if sx=='m' else 'woman',name))
    except Exception as e: bad.append(k);continue
    im,info=sheet(frames(d),m[4],m[5],m,'round',.6,Image.LANCZOS)
    W,H=m[0],m[1];n,dd=m[4],m[5];cols=0
    if im.width>PW:  # wrap frames: rows of `cols` frames, each direction occupies ceil(n/cols) rows
      cols=PW//W;rows=-(-n//cols);w2=Image.new('RGBA',(cols*W,rows*dd*H))
      for d0 in range(dd):
        for f in range(n):
          w2.paste(im.crop((f*W,d0*H,(f+1)*W,(d0+1)*H)),((f%cols)*W,(d0*rows+f//cols)*H))
      im=w2
    items.append((k,im,cols))
  for pi,pg in enumerate(place_items(items)):
    if not pg['img']:continue
    h=max(y+im.height for _,im,_,y,_ in pg['img']);w=max(x+im.width for _,im,x,_,_ in pg['img'])
    canvas=Image.new('RGBA',(w,h))
    for key,im,x,y,cols in pg['img']:
      canvas.paste(im,(x,y));index[key]=[len(pages),x,y,cols] if cols else [len(pages),x,y]
    fn='%s-%d.webp'%(g,pi);canvas.save(os.path.join(OUT,fn),quality=92,alpha_quality=100,method=6)
    pages.append(fn)
  if gi%20==0:print(gi,len(groups),len(pages),flush=True)
os.makedirs('out/js',exist_ok=True)
js='/* JX-look sheets rebuilt from the original SPR (jxweb.online), 0.6 scale like jxlook.js meta. key -> [page,x,y(,cols)] */\nwindow.JX_PACK282='+json.dumps(dict(v='20261025-v282',pages=pages,s=index),separators=(',',':'))+';\n'
open('out/js/jxpack-v282.js','w').write(js)
json.dump(bad,open('pack_bad.json','w'))
print('DONE groups',len(groups),'pages',len(pages),'sheets',len(index),'bad',len(bad))
