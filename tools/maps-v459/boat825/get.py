import sys,subprocess,os
sys.path.insert(0,'/home/claude/full/tools/maps-v761')
from fr import url
def get(path):
    u=url(path);key=u.split('play.htz.vn/')[1]
    r=subprocess.run(['curl','-sS','-f','-m','60',u],capture_output=True)
    if r.returncode or not r.stdout: return None
    open('/tmp/boat/_e','wb').write(r.stdout)
    subprocess.run(['node','/tmp/boat/dec.cjs',key,'/tmp/boat/_e','/tmp/boat/_d'],check=True)
    return open('/tmp/boat/_d','rb').read()
