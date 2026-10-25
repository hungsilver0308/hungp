function $t(e,t,n,r,i=8e3,outsideOnly=false){
 // World75: same A* (8-neighbour, no corner cutting, Euclidean cost and heuristic) on reusable
 // typed arrays and an open-addressing table instead of Map/Set/array tuples.
 let a=Ht.g;if(!a)return null;i=a.native?Math.min(12000,i):i;if(a.native&&!outsideOnly)i=Math.max(i,24000);
 const gw=a.gw,gh=a.gh,ok=a.ok,cw=a.cw,ch=a.ch,exact=2*qt<Math.min(cw,ch);
 const o=exact?(x,y)=>x>=0&&y>=0&&x<gw&&y<gh&&ok[y*gw+x]===1:(x,y)=>x>=0&&y>=0&&x<gw&&y<gh&&ok[y*gw+x]===1&&Jt((x+.5)*cw,(y+.5)*ch);
 let s=u(Math.floor(e/cw),0,gw-1),c=u(Math.floor(t/ch),0,gh-1),l=u(Math.floor(n/cw),0,gw-1),d=u(Math.floor(r/ch),0,gh-1);
 if(!o(s,c)){let[x,y]=Yt(e,t);s=Math.floor(x/cw),c=Math.floor(y/ch)}
 if(!o(l,d)){let[x,y]=Yt(n,r);l=Math.floor(x/cw),d=Math.floor(y/ch)}
 if(a.native&&a.components[c*gw+s]!==a.components[d*gw+l])return null;
 const P=__jxPathPool75(i*8+64),mask=P.mask,key=P.key,gen=P.gen,gs=P.g,par=P.par,cl=P.cl,hk=P.hk,hf=P.hf,cur=++P.cur;
 if(cur>=4294967295){gen.fill(0);P.cur=1}
 const slot=k=>{let h=Math.imul(k,0x9E3779B1)>>>0&mask;while(gen[h]===P.cur&&key[h]!==k)h=h+1&mask;if(gen[h]!==P.cur){gen[h]=P.cur;key[h]=k;gs[h]=Infinity;par[h]=-1;cl[h]=0}return h};
 // Weighted A* (bounded-suboptimal): long trips need far fewer expansions; short chases stay near-optimal.
 const far=Math.hypot((s-l)*cw,(c-d)*ch),W=far>480?2.4:far>160?1.5:1;
 const D=Math.hypot(cw,ch),H=(x,y)=>W*Math.hypot((x-l)*cw,(y-d)*ch);
 let hn=0;const push=(k,f)=>{let j=hn++;while(j>0){const p=j-1>>1;if(hf[p]<=f)break;hk[j]=hk[p];hf[j]=hf[p];j=p}hk[j]=k;hf[j]=f};
 const pop=()=>{const top=hk[0],lk=hk[--hn],lf=hf[hn];let j=0;for(;;){let m=2*j+1;if(m>=hn)break;if(m+1<hn&&hf[m+1]<hf[m])m++;if(hf[m]>=lf)break;hk[j]=hk[m];hf[j]=hf[m];j=m}if(hn>0){hk[j]=lk;hf[j]=lf}return top};
 const start=c*gw+s,goal=d*gw+l;{const h0=slot(start);gs[h0]=0}push(start,H(s,c));
 const cap=hk.length-8;let y=0;
 while(hn&&y++<i){
  const k=pop(),hs=slot(k);if(cl[hs])continue;cl[hs]=1;
  if(k===goal){const path=[];let q=k;while(q>=0){path.push({x:(q%gw+.5)*cw,y:(Math.floor(q/gw)+.5)*ch});q=par[slot(q)]}return path.reverse()}
  const x=k%gw,yy=(k/gw)|0,g0=gs[hs];
  for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){
   if(!dx&&!dy)continue;const nx=x+dx,ny=yy+dy;
   if(!o(nx,ny)||dx&&dy&&(!o(x+dx,yy)||!o(x,yy+dy)))continue;
   const nk=ny*gw+nx,ng=g0+(dx&&dy?D:dx?cw:ch),h=slot(nk);
   if(ng<gs[h]&&!cl[h]){gs[h]=ng;par[h]=k;if(hn<cap)push(nk,ng+H(nx,ny))}
  }
 }
 return null}
function __jxPathPool75(need){
 let P=__jxPathPool75.p;let size=1<<16;while(size<need*2)size<<=1;
 if(!P||P.key.length<size){P=__jxPathPool75.p={mask:size-1,key:new Int32Array(size),gen:new Uint32Array(size),g:new Float32Array(size),par:new Int32Array(size),cl:new Uint8Array(size),hk:new Int32Array(size),hf:new Float32Array(size),cur:0}}
 return P}
