import sys;sys.path.insert(0,'/tmp/boat')
from items import *
from collections import defaultdict
def oinfo(o):
    a=[gal(p,o) for p in o['points']];return min(x[0] for x in a),np.mean([x[1] for x in a])
def cinfo(cv):
    x,y=cv[2],cv[3];return (x+2*y)/4,(x-2*y)/4
def famkey_o(o):return ('o',o['name'],o['kind'])
def famkey_c(cv):return ('c',cv[0])
def choose(items,info,key,lo=1060,hi=1480,default=1290):
    fams=defaultdict(list)
    for i,it in enumerate(items):fams[key(it)].append(i)
    cf={}
    for k,ids in fams.items():
        rows=defaultdict(list)
        for i in ids:
            a,b=info(items[i]);rows[round(b/3)].append(a)
        rows={r:sorted(v) for r,v in rows.items() if len(v)>=4}
        if not rows: cf[k]=None;continue
        best=None
        for c in np.arange(lo,hi,0.5):
            err=0;n=0
            for r,v in rows.items():
                v=np.array(v);o=v[v<c];cp=v[v+480>=c]+480
                if not len(o) or not len(cp): continue
                if o.max()<c-60 and cp.min()>c+60: continue
                m=np.median(np.diff(v));d=cp.min()-o.max();err+=abs(d-m);n+=1
            if n==0: continue
            sc=err+abs(c-default)*1e-3
            if best is None or sc<best[0]: best=(sc,c)
        cf[k]=best[1] if best else None
    return cf
