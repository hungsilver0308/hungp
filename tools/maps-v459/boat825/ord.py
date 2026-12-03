import sortfix as S
_lb=S.before
def furn(o):
    n=o['name'].decode('gbk','replace');return ('桌子' in n) or ('隔架' in n)
def deco(o):
    n=o['name'].decode('gbk','replace');return ('书画' in n) or ('墙上挂' in n)
def wall(o):
    return o['kind'] in (535,519) and not furn(o)
def order(ob,bx):
    base=sorted(range(len(ob)),key=lambda i:ob[i]['anchor'][1])
    def ov(a,b):return a is not None and b is not None and a[0]<b[2] and b[0]<a[2] and a[1]<b[3] and b[1]<a[3]
    for pred in (deco,furn):
        for f in [i for i in list(base) if pred(ob[i])]:
            pos={v:k for k,v in enumerate(base)}
            behind=[o for o in range(len(ob)) if o!=f and (wall(ob[o]) or (pred is furn and deco(ob[o]))) and ov(bx[o],bx[f]) and _lb(ob[o],ob[f])]
            if behind:
                m=max(pos[o] for o in behind)
                if m>pos[f]: base.remove(f);base.insert(m,f)
    return base
