import json,zlib,base64,numpy as np,os
from PIL import Image
from scipy import ndimage
SRC=json.load(open('/home/claude/jxhungp/tools/region-obstacles-world72.json'))
J=json.load(open('jmo.json'));CMP=json.load(open('jmo_cmp.json'))
ZB='/home/claude/jxhungp/img/z/'
def expand(s):
  H,W=s.shape;g=np.zeros((H*2,W*4),bool)
  for sy in range(2):
    for sx in range(4):
      A=sx*8+4;B=sy*16+8;v=(s==0)
      for c,hit in {2:A+B<=32,3:A>=B,4:A<=B,5:A+B>=32}.items():
        if not hit:v|=(s==c)
      g[sy::2,sx::4]=v
  return g
def rle(a):
  a=a.ravel().astype(np.uint8);edges=np.r_[0,np.flatnonzero(a[1:]!=a[:-1])+1,len(a)];b=bytearray()
  for i,j in zip(edges[:-1],edges[1:]):
    b.append(int(a[i]));v=int(j-i)
    while v>=128:b.append((v&127)|128);v>>=7
    b.append(v)
  return base64.b64encode(bytes(b)).decode()
def comps(G):
  # 8-connectivity without corner cutting approximated by 4-conn + diagonal when both orthogonals free
  lab,n=ndimage.label(G,structure=[[0,1,0],[1,1,1],[0,1,0]])
  return lab,n
def old_grid(m):
  b=np.frombuffer(base64.b64decode(m['obs']),np.uint8);bits=np.unpackbits(b,bitorder='little')[:m['gw']*m['gh']]
  free=(bits.reshape(m['gh'],m['gw'])==0)
  lab,n=ndimage.label(free,structure=np.ones((3,3)));sz=np.bincount(lab.ravel());sz[0]=0
  big=lab==sz.argmax()
  return np.repeat(np.repeat(big,2,0),4,1)  # to 8px
out={};rep={}
for k,m in J.items():
  if CMP.get(k)=='nosrc' or k not in SRC: continue
  _,_,ox,oy,_,_,_=CMP[k]
  v=SRC[k];a=np.frombuffer(zlib.decompress(base64.b64decode(v['z'])),np.uint8).reshape(v['H'],v['W'])
  c=a[oy*32:oy*32+224, ox*16:ox*16+112]
  s=np.where(np.isin(c,[0,9]),0,np.where((c>=2)&(c<=5),c,1)).astype(np.uint8)
  g=expand(s)
  bgp=ZB+('town.jpg' if k=='37' else '%s.jpg'%k)
  L=None
  if os.path.exists(bgp):
    L=np.asarray(Image.open(bgp).convert('L').resize((448,448),Image.BOX))
  elif os.path.isdir('/home/claude/jxhungp/img/jxweb-world-v1/%s'%k):
    big=Image.new('L',(3584,3584));X0,Y0=ox*512,oy*512;miss=False
    for tx in range(0,8):
      for ty in range(0,8):
        p='/home/claude/jxhungp/img/jxweb-world-v1/%s/%d-%d.jpg'%(k,tx,ty)
        x,y=tx*4096-X0,ty*4096-Y0
        if x>=3584 or y>=3584 or x+4096<=0 or y+4096<=0:continue
        if not os.path.exists(p):miss=True;continue
        big.paste(Image.open(p).convert('L'),(x,y))
    L=None if miss else np.asarray(big.resize((448,448),Image.BOX))
  if L is not None:
    dark=ndimage.binary_opening(L<=6,np.ones((3,3)));lab,n=ndimage.label(dark);sz=np.bincount(lab.ravel());sz[0]=0;dark=sz[lab]>=256
    mask=~ndimage.binary_dilation(dark,np.ones((3,3)))
  else: mask=np.ones_like(g)
  old=old_grid(m)
  if (old&~mask).mean()>0.01: mask=np.ones_like(g)  # dark floor, not void
  # Regions without a barrier section that are drawn as flat black/near-black are outside the scene.
  if L is not None:
    for ry in range(7):
      for rx in range(7):
        if (c[ry*32:(ry+1)*32, rx*16:(rx+1)*16]==9).all():
          blk=L[ry*64:(ry+1)*64, rx*64:(rx+1)*64].astype(float)
          if blk.mean()<40 and blk.std()<8: mask[ry*64:(ry+1)*64, rx*64:(rx+1)*64]=False
  G=g&mask
  lab,n=ndimage.label(G,structure=np.ones((3,3)));sz=np.bincount(lab.ravel());sz[0]=0
  main=lab==sz.argmax()
  second=np.sort(sz)[-2] if n>1 else 0
  old=old_grid(m)
  rep[k]=dict(voidSrc=('z' if os.path.exists(bgp) else ('tiles' if L is not None else 'none')),oldWalk=round(float(old.mean()),3),newWalk=round(float(main.mean()),3),gained=round(float((main&~old).mean()),3),lost=round(float((old&~main).mean()),3),comps=int(n),second=round(float(second/max(1,sz.max())),3),half=int(((s>=2)&(s<=5)).sum()),free9=int((c==9).sum()))
  occ=k if os.path.exists('build/img/occlusion-v278/%s.json'%k) and k not in ('336','340') else None
  out[k]=dict(w=3584,h=3584,gw=448,gh=448,cw=8,ch=8,native=1,ok=rle(G),off=[ox*512,oy*512])
  if occ: out[k]['occ']=occ
  print(k,rep[k],flush=True)
# Sa Mac 1 (225) shows the image of Sa mac dia bieu (224): walk/occlude by what is drawn.
out['225']=dict(out['224']);rep['225']='alias of 224 (img/z/225.jpg == img/z/224.jpg)'
os.makedirs('build/js',exist_ok=True)
js='/* Vật cản gốc Region_C (cùng nguồn jxhungp world72), ô 8px, cắt đúng vùng ảnh nền hungp. */\nwindow.JMO_V278='+json.dumps(out,separators=(',',':'))+';\n'
open('build/js/nav-v278.js','w').write(js);json.dump(rep,open('nav-report-v278.json','w'),indent=0)
print(len(js))
