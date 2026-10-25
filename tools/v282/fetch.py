import urllib.request,struct,json,os,time
from pakidx import load,n
P=load()
ORDER=['settings_ver.pak','Updata07.pak','Updata06.pak','Updata04.pak','Updata02.pak','Updata_vn.pak','Updata03.pak','Updata01.pak','common.pak','slistcl.pak','freeresource.pak','slistcache.pak','slist.pak','serlst.pak','serverlist.pak','skills.pak','update.pak','image2.pak','image1.pak','spr.pak','resource.pak','map.pak','setting.pak','ui.pak','script.pak','font.pak','sound.pak','Updata02-20.pak']
packs={p['name']:p for p in P}
order=[x for x in ORDER if x in packs]+[x for x in packs if x not in ORDER]
def find(name):
  id=n.hash_name(name.lower().encode('gbk'))
  for pn in order:
    e=packs[pn]['index'].get(id)
    if e: return pn,e
  return None
def get(name,cache='cache'):
  r=find(name)
  if not r: return None
  pn,e=r;os.makedirs(cache,exist_ok=True);fn=os.path.join(cache,'%s_%d.bin'%(pn,e['offset']))
  if not os.path.exists(fn):
    for a in range(4):
      try:
        import subprocess
        b=subprocess.run(['curl','-s','-f','-r','%d-%d'%(e['offset'],e['offset']+e['packed']-1),'https://jxweb.online/data/'+pn],capture_output=True,timeout=120).stdout
        if len(b)!=e['packed']:raise Exception('short %d/%d'%(len(b),e['packed']))
        open(fn,'wb').write(b);break
      except Exception as ex:
        if a==3:raise
        time.sleep(1)
  raw=open(fn,'rb').read()
  return n.unpack(raw,dict(e,offset=0))
