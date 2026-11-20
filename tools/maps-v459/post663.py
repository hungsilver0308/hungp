"""v663: Tống Kim — open the original barrier where nothing solid is drawn (camp gates, invisible walls) and join those pockets to the main area."""
import json,sys,numpy as np
from scipy import ndimage as nd
from skimage.graph import MCP_Geometric
sys.path.insert(0,'.')
from build_nav import unrle,rle
import inv663
from connect_new import disk
def run(k):
  I,_=inv663.inv(k)   # blocked, no opaque non-plant pixel in/next to the cell, away from water/void (computed on out/k/nav.json)
  nav=json.load(open('out/%s/nav.json'%k));G=unrle(nav['ok'],448*448).reshape(448,448).astype(bool)
  # opaque coverage again for costs
  lab,n=nd.label(I);sz=np.bincount(lab.ravel());sz[0]=0
  add=np.isin(lab,np.flatnonzero(sz>=20));G0=G.copy();G|=add
  cov=~I&~G0  # remaining blocked cells (solid or water/void)
  joined=[]
  for it in range(100):
    l,m=nd.label(G);s=np.bincount(l.ravel());s[0]=0
    if m<=1:break
    main=s.argmax();c=max([c for c in range(1,m+1) if c!=main],key=lambda c:s[c])
    if s[c]<20: G[l==c]=False;continue
    cost=np.where(G,0.2,8.0);cost[:2,:]=cost[-2:,:]=cost[:,:2]=cost[:,-2:]=np.inf
    mc=MCP_Geometric(cost);st=np.argwhere(l==c);cum,_=mc.find_costs(st[::max(1,len(st)//200)])
    tgt=np.where(l==main,cum,np.inf);end=np.unravel_index(np.argmin(tgt),tgt.shape)
    if not np.isfinite(tgt[end]) or tgt[end]>8*40: G[l==c]=False;continue   # more than ~40 solid cells to cross: leave closed
    p=np.array(mc.traceback(end));pm=np.zeros_like(G);pm[p[:,0],p[:,1]]=True
    G|=nd.binary_dilation(pm,disk(3));joined.append(int(s[c]))
  nav['ok']=rle(G);json.dump(nav,open('out/%s/nav663.json'%k,'w'),separators=(',',':'))
  return dict(map=k,added=int((G&~G0).sum()),joined=joined)
if __name__=='__main__':
  for k in sys.argv[1:]: print(json.dumps(run(k)))
