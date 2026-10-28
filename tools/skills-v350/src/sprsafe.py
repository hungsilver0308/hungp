# Tolerant SPR decoder (same bounds rules as the play.htz.vn client: clipped runs, palette index >= colors skipped).
import struct,numpy as np
def frames(data):
  w,h,cx,cy,count,colors,dirs,ms=struct.unpack_from('<8H',data,4);dirs=max(1,dirs)
  table=32+colors*3;start=table+count*8
  pal=np.zeros((256,3),np.uint8);pal[:colors]=np.frombuffer(data,dtype=np.uint8,count=colors*3,offset=32).reshape(-1,3)
  out=[]
  for idx in range(count):
    off,size=struct.unpack_from('<II',data,table+idx*8);o=start+off
    if o+8>len(data):out.append(dict(x=0,y=0,w=0,h=0,img=None));continue
    fw,fh,x,y=struct.unpack_from('<4h',data,o)
    if fw<=0 or fh<=0:out.append(dict(x=x,y=y,w=0,h=0,img=None));continue
    end=min(len(data),start+off+size);p=o+8;n=fw*fh;i=0
    px=np.zeros((n,4),np.uint8)
    while p+1<end and i<n:
      length,alpha=data[p],data[p+1];p+=2
      if alpha==0:i+=length;continue
      k=min(length,n-i,end-p)
      if k>0:
        idx_=np.frombuffer(data,dtype=np.uint8,count=k,offset=p)
        ok=idx_<colors
        seg=px[i:i+k];seg[ok,:3]=pal[idx_[ok]];seg[ok,3]=alpha
      p+=length;i+=length
    out.append(dict(x=x,y=y,w=fw,h=fh,img=px.reshape(fh,fw,4)))
  return dict(w=w,h=h,cx=cx,cy=cy,count=count,dirs=dirs,ms=ms,frames=out)
