import json,sys,numpy as np
from scipy import ndimage as nd
mid=sys.argv[1];G=np.load('/tmp/G_%s.npy'%mid);has=np.load('/tmp/has_%s.npy'%mid);H,W=has.shape
cm=np.array([[x,y,n] for x,y,n in json.load(open('/tmp/camp_%s.json'%mid)) if n>=8],float)
# 2-means on camp regions
P=cm[:,:2];w=cm[:,2];c=np.array([P[np.argmin(P[:,0]+(-P[:,1]))],P[np.argmax(P[:,0]-P[:,1])]],float)
for _ in range(30):
  d=((P[:,None,:]-c[None])**2).sum(2);a=d.argmin(1)
  c=np.array([(P[a==k]*w[a==k,None]).sum(0)/w[a==k].sum() for k in range(2)])
print('camps',c.round(1))
A,Bc=c[0],c[1];AB=Bc-A;L2=(AB**2).sum()
out=[]
for oy in range(H-6):
  for ox in range(W-6):
    if not has[oy:oy+7,ox:ox+7].all():continue
    ring=has[max(0,oy-1):oy+8,max(0,ox-1):ox+8].mean()
    g=G[oy*64:(oy+7)*64,ox*64:(ox+7)*64];lab,n=nd.label(g,structure=np.ones((3,3)));sz=np.bincount(lab.ravel());sz[0]=0
    big=sz.max()/g.size if n else 0;rest=(sz.sum()-sz.max())/g.size if n else 0
    C=np.array([ox+3.5,oy+3.5]);t=((C-A)*AB).sum()/L2;perp=np.linalg.norm(C-(A+t*AB))
    out.append(dict(ox=ox,oy=oy,walk=round(float(big),3),cut=round(float(rest),3),t=round(float(t),2),perp=round(float(perp),1),ring=round(float(ring),2)))
mid_c=[o for o in out if .3<=o['t']<=.7]
mid_c.sort(key=lambda o:-(o['walk']-2*o['cut']-.01*o['perp']))
for o in mid_c[:10]:print(o)
json.dump(out,open('/tmp/cand_%s.json'%mid,'w'))
