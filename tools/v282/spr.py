import struct,numpy as np
from PIL import Image
def frames(data):
  w,h,cx,cy,count,colors,dirs,ms=struct.unpack_from('<8H',data,4);dirs=max(1,dirs)
  table=32+colors*3;start=table+count*8
  pal=np.frombuffer(data,dtype=np.uint8,count=colors*3,offset=32).reshape(-1,3)
  out=[]
  for idx in range(count):
    off,size=struct.unpack_from('<II',data,table+idx*8);fw,fh,x,y=struct.unpack_from('<4h',data,start+off)
    px=np.zeros((fw*fh,4),np.uint8);p=start+off+8;end=start+off+size;i=0
    while p<end and i<fw*fh:
      length,alpha=data[p],data[p+1];p+=2
      if alpha:px[i:i+length,:3]=pal[np.frombuffer(data,dtype=np.uint8,count=length,offset=p)];p+=length;px[i:i+length,3]=alpha
      i+=length
    out.append(dict(x=x,y=y,w=fw,h=fh,img=px.reshape(fh,fw,4)))
  return dict(w=w,h=h,cx=cx,cy=cy,count=count,dirs=dirs,ms=ms,frames=out)
