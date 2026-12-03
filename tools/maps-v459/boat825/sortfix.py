import sys,numpy as np
sys.path.insert(0,'/home/claude/work/maps/src')
import render
from render import sprite,paste,S3
from PIL import Image
render.INFO['boat']=dict(path='中原北区\\渡船',rect=[97,98,104,101],off=[0,0])
def line(o):
    p=o['points']
    if len(p)>=2 and (p[0][0],p[0][1])!=(p[1][0],p[1][1]) and p[0][1]!=p[1][1]: return (p[0][0],p[0][1]),(p[1][0],p[1][1])
    return None
def side(L,pt):
    (x1,y1),(x2,y2)=L;dx,dy=x2-x1,y2-y1;nx,ny=-dy,dx
    if ny<0: nx,ny=-nx,-ny
    if ny==0: return 0
    return np.sign((pt[0]-x1)*nx+(pt[1]-y1)*ny)
def mid(o):
    L=line(o)
    if L: return ((L[0][0]+L[1][0])/2,(L[0][1]+L[1][1])/2)
    return (o['anchor'][0],o['anchor'][1])
def before(a,b):
    """True if a must be drawn before b (a behind b)"""
    La,Lb=line(a),line(b)
    if Lb:
        s=side(Lb,mid(a))
        if s: return s<0
    if La:
        s=side(La,mid(b))
        if s: return s>0
    return a['anchor'][1]<b['anchor'][1]
def boxes(objs):
    out=[]
    for o in objs:
        s=sprite(o['name'])
        if not s or o['frame']>=len(s['frames']) or s['frames'][o['frame']]['img'] is None: out.append(None);continue
        fr=s['frames'][o['frame']];xs=[p[0]-o['ax'] for p in o['points']];ys=[p[1]/2-p[2]*S3-o['ay'] for p in o['points']]
        x0,y0=int(round(min(xs))),int(round(min(ys)));h,w=fr['img'].shape[:2];out.append((x0,y0,x0+w,y0+h,fr['img']))
    return out
def order(objs,bx):
    base=sorted(range(len(objs)),key=lambda i:objs[i]['anchor'][1])
    n=len(objs);adj=[set() for _ in range(n)];indeg=[0]*n
    for ii in range(n):
        for jj in range(ii+1,n):
            a,b=bx[ii],bx[jj]
            if a is None or b is None: continue
            if a[0]<b[2] and b[0]<a[2] and a[1]<b[3] and b[1]<a[3]:
                # overlapping alpha?
                if before(objs[ii],objs[jj]): adj[ii].add(jj)
                else: adj[jj].add(ii)
    for i in range(n):
        for j in adj[i]: indeg[j]+=1
    rank={i:k for k,i in enumerate(base)};import heapq;h=[(rank[i],i) for i in range(n) if indeg[i]==0];heapq.heapify(h);out=[]
    while h:
        _,i=heapq.heappop(h);out.append(i)
        for j in adj[i]:
            indeg[j]-=1
            if indeg[j]==0: heapq.heappush(h,(rank[j],j))
    left=[i for i in base if i not in set(out)];print('cycles',len(left));return out+left
def draw(fixed):
    t,c,objs=render.records('boat',0,0,8,4)
    cv=np.zeros((2048,4096,3),np.float32)
    for n,f,x,y in t:
        s=sprite(n)
        if not s or f>=len(s['frames']) or s['frames'][f]['img'] is None: continue
        fr=s['frames'][f];paste(cv,fr['img'],int(x+fr['x']),int(y+fr['y']))
    for n,f,x,y,*_ in sorted(c,key=lambda c:c[4]):
        s=sprite(n)
        if not s or f>=len(s['frames']) or s['frames'][f]['img'] is None: continue
        fr=s['frames'][f];paste(cv,fr['img'],int(round(x-s['cx']+fr['x'])),int(round(y-s['cy']+fr['y'])))
    bx=boxes(objs)
    idx=order(objs,bx) if fixed else sorted(range(len(objs)),key=lambda i:objs[i]['anchor'][1])
    for i in idx:
        if bx[i] is None: continue
        paste(cv,bx[i][4],bx[i][0],bx[i][1])
    return np.clip(cv,0,255).astype(np.uint8)
O=draw(False);N=draw(True)
np.save('/tmp/boat/O.npy',O);np.save('/tmp/boat/N.npy',N)
d=np.abs(O.astype(int)-N.astype(int)).max(2)>0;print('changed px',d.sum())
Image.fromarray(N).crop((2550,620,3250,1070)).save('/tmp/boat/rcN.png')
