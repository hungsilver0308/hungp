import struct,json,importlib.util
spec=importlib.util.spec_from_file_location('native','native.py');n=importlib.util.module_from_spec(spec);spec.loader.exec_module(n)
def load():
  d=open('paks.idx','rb').read();assert d[:4]==b'JXPI';cnt=struct.unpack_from('<I',d,8)[0];p=12;packs=[]
  for _ in range(cnt):
    L=struct.unpack_from('<H',d,p)[0];p+=2;name=d[p:p+L].decode();p+=L
    size,nr=struct.unpack_from('<II',d,p);p+=8;ranges=[]
    for _ in range(nr):
      off,ln=struct.unpack_from('<II',d,p);p+=8;ranges.append((off,d[p:p+ln]));p+=ln
    head=ranges[0][1];count=struct.unpack_from('<I',head,4)[0] if len(head)>=8 else 0
    idx=next((b for o,b in ranges if o>0),b'')
    packs.append(dict(name=name,size=size,count=count,index=n.index_rows(idx) if len(idx)==count*16 else {}))
  assert p==len(d),(p,len(d))
  return packs
if __name__=='__main__':
  P=load()
  for x in P: print(x['name'],x['size'],x['count'],len(x['index']))
