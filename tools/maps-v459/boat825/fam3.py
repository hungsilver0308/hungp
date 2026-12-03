import numpy as np
from fam2 import rows_of
def units(A,ids):
    """group items of a row into units (overlapping / touching within 8 -> same unit only when not abutting chains):
    use each item as a unit when items abut (walls), cluster when items pile up at the same place (rims)"""
    order=sorted(range(len(ids)),key=lambda k:A[k][0]);U=[]
    for k in order:
        a0,a1=A[k][0],A[k][2]
        if U and a0-U[-1]['s']<6: U[-1]['m'].append(ids[k]);U[-1]['e']=max(U[-1]['e'],a1)
        else: U.append({'s':a0,'e':a1,'m':[ids[k]],'f':A[k][3]})
    return U
def plan(items,info,ext,name,frame,lo=1410,hi=1500,coth=1444,neardrift=-1.01):
    """per item: (orig?, copy?, dalpha, dbeta, junction e). info -> (alpha,beta), ext -> (amin,amax)"""
    R={}
    for r in rows_of(items,info,name):
        A=[(ext(items[i])[0],info(items[i])[1],ext(items[i])[1],frame(items[i])) for i in r]
        Aa=np.array([[x[0],x[1]] for x in A]);inside=(Aa[:,0]>700)&(Aa[:,0]<1550)
        if len(r)<5 or inside.sum()<5: continue
        dr=np.polyfit(Aa[inside,0],Aa[inside,1],1)[0]*480
        U=units(A,r);best=None
        for j,u in enumerate(U):
            e=U[j+1]['s'] if j+1<len(U) else None
            if e is None or not(lo<=e<=hi): continue
            fe=U[j+1]['f']
            for v in U:
                d=e-(v['s']+480)
                if abs(d)>6: continue
                sc=abs(d)+(0 if v['f']==fe else 3)+abs(e-1450)*1e-3
                if best is None or sc<best[0]: best=(sc,e,v['s'],d)
        if best is None: continue
        _,e,s,d=best
        for u in U:
            for i in u['m']: R[i]=(u['s']<e, u['s']>=s, d, dr, e)
    for i,it in enumerate(items):
        if i not in R:
            a,b=info(it);R[i]=(a<coth, a+480>=coth, 0., neardrift if b>150 else 0., coth)
    return R
