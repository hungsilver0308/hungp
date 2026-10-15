from pathlib import Path
import struct
import numpy as np
from PIL import Image
def decode_spr(path):
 data=path.read_bytes();header=struct.unpack_from('<4s14H',data)
 if header[0]!=b'SPR\0':raise ValueError('Invalid SPR signature')
 _,cw,ch,cx,cy,count,colors,dirs,interval,*_=header
 palette=np.frombuffer(data,dtype=np.uint8,count=colors*3,offset=32).reshape(-1,3)
 table=32+colors*3;start=table+count*8;out=[]
 for frame in range(count):
  offset,size=struct.unpack_from('<II',data,table+frame*8);pos=start+offset;end=pos+size
  w,h,x,y=struct.unpack_from('<4h',data,pos);pos+=8
  if not w or not h:out.append(Image.new('RGBA',(1,1)));continue
  pixels=np.zeros((w*h,4),dtype=np.uint8);i=0
  while pos<end and i<w*h:
   length,alpha=data[pos:pos+2];pos+=2
   if i+length>w*h:raise ValueError('RLE overflow')
   if alpha:
    indices=np.frombuffer(data,dtype=np.uint8,count=length,offset=pos);pos+=length
    pixels[i:i+length,:3]=palette[indices];pixels[i:i+length,3]=alpha
   i+=length
  if i!=w*h:raise ValueError('Incomplete RLE frame')
  out.append(Image.fromarray(pixels.reshape(h,w,4)))
 return {'width':cw,'height':ch,'center':(cx,cy),'directions':dirs,'interval':interval,'frames':out}
