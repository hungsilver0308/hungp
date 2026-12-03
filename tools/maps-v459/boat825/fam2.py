import numpy as np
from collections import defaultdict
def rows_of(items,info,name):
    """group items by sprite name, then by beta clusters (gap > 4) -> list of index lists"""
    byn=defaultdict(list)
    for i,it in enumerate(items): byn[name(it)].append(i)
    out=[]
    for n,ids in byn.items():
        ids=sorted(ids,key=lambda i:info(items[i])[1]);cur=[ids[0]]
        for i in ids[1:]:
            if info(items[i])[1]-info(items[cur[-1]])[1]>4: out.append(cur);cur=[i]
            else: cur.append(i)
        out.append(cur)
    return out
def plan(items,info,name,lo,hi,default,coth,neardrift):
    C={};D={}
    for r in rows_of(items,info,name):
        A=np.array([info(items[i]) for i in r])
        inside=(A[:,0]>700)&(A[:,0]<1550)
        if len(r)<5 or inside.sum()<5:
            continue
        p=np.polyfit(A[inside,0],A[inside,1],1);dr=p[0]*480
        a=np.sort(A[:,0]);U=[[a[0],a[0]]]
        for v in a[1:]:
            if v-U[-1][1]>8: U.append([v,v])
            else: U[-1][1]=v
        U=np.array(U);st=U[:,0];ins=(st>700)&(st<1550)
        m=np.median(np.diff(st[ins])) if ins.sum()>2 else 30
        best=None
        for cc in np.arange(lo,hi,0.5):
            if ((U[:,0]-0.5<=cc)&(cc<=U[:,1]+0.5)).any() or ((U[:,0]-0.5<=cc-480)&(cc-480<=U[:,1]+0.5)).any(): continue
            o=st[st<cc];cp=st[st+480>=cc]+480
            if not len(o) or not len(cp): continue
            err=abs((cp.min()-o.max())-m)+abs(cc-default)*1e-3
            if best is None or err<best[0]: best=(err,cc)
        for i in r: C[i]=best[1] if best else coth;D[i]=dr
    for i,it in enumerate(items):
        if i not in C:
            C[i]=coth;D[i]=neardrift if info(it)[1]>150 else 0.
    return C,D
