import sys,json,struct,hashlib
sys.dont_write_bytecode=True
from pathlib import Path
from PIL import Image
import numpy as np
ROOT=Path(__file__).resolve().parents[1];OFF=Path('D:/Vo_Lam_Idle_Offline_source/Vo_Lam_Idle_Offline_V6_120_150_TrangBi130_TongKim/PC_SKILL_LIBRARY/SPR_PC');assets=json.load(open(ROOT/'tools/ten-factions-native-assets-v239.json'));bounds=json.load(open(ROOT/'tools/ten-factions-native-bounds-v239.json'));count=0
for entry in assets:
 data=(OFF/(entry['hash']+'.spr')).read_bytes();assert hashlib.sha256(data).hexdigest()==entry['sourceSha256'];_,cw,ch,cx,cy,total,colors,dirs,ms,*_=struct.unpack_from('<4s14H',data);palette=np.frombuffer(data,dtype=np.uint8,count=colors*3,offset=32).reshape(-1,3);table=32+colors*3;start=table+total*8;atlas=np.asarray(Image.open(ROOT/entry['sprite']['f']).convert('RGBA'));spec=bounds[entry['sprite']['f']];s=entry['sprite']
 for i in range(total):
  off,size=struct.unpack_from('<II',data,table+i*8);pos=start+off;end=pos+size;w,h,x,y=struct.unpack_from('<4h',data,pos);pos+=8;pixels=np.zeros((w*h,4),dtype=np.uint8);p=0
  while pos<end and p<w*h:
   length,alpha=data[pos:pos+2];pos+=2
   if alpha:indices=np.frombuffer(data,dtype=np.uint8,count=length,offset=pos);pos+=length;pixels[p:p+length,:3]=palette[indices];pixels[p:p+length,3]=alpha
   p+=length
  assert p==w*h
  expected=np.zeros((s['h'],s['w'],4),dtype=np.uint8);xx=x-(cx-s['ax']);yy=y-(cy-s['ay']);expected[yy:yy+h,xx:xx+w]=pixels.reshape(h,w,4)
  actual=np.zeros_like(expected);l,t,rw,rh=spec['frames'][i];rx,ry,_,_=spec['rects'][i]
  if rw and rh:actual[t:t+rh,l:l+rw]=atlas[ry:ry+rh,rx:rx+rw]
  assert np.array_equal(expected[:,:,3],actual[:,:,3]),(entry['hash'],i,'alpha')
  visible=expected[:,:,3]>0;assert np.array_equal(expected[visible,:3],actual[visible,:3]),(entry['hash'],i,'color');count+=1
print(json.dumps({'atlases':len(assets),'frames':count,'visiblePixelsIdenticalToOriginal':True,'sourceHashesVerified':True,'frameOffsetsAndAnchorsVerified':True}))
