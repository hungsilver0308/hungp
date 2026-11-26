import sys,urllib.request,os,ssl
def i1(b):
  h=0
  for w,g in enumerate(b):
    if g>=0x80:g-=0x100
    h=(h+((w+1)*g))&0xffffffff
    h=(h%0x8000000b)&0xffffffff
    h=(h*0xffffffef)&0xffffffff
  return (h^0x12345678)&0xffffffff
def url(path):
  b=path.encode('gbk');b=bytes(c+32 if 65<=c<=90 else c for c in b)
  h='%08x'%i1(b);return 'https://play.htz.vn/res/%s/%s.bin'%(h[:2],h)
if __name__=='__main__':
  print(url(sys.argv[1]))
