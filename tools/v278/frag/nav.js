/* v278 navigation: original Region_C barriers at 8 px cells (js/nav-v278.js). */
var __nav278Cache=new Map(),__nav278MobileV=null;
function __nav278Mobile(){if(__nav278MobileV===null){__nav278MobileV=!!(window.matchMedia?.('(pointer: coarse)').matches||window.innerWidth<700);if(!window.__nav278Bound){window.__nav278Bound=1;addEventListener('resize',()=>{__nav278MobileV=null},{passive:true});}}return __nav278MobileV;}
function __nav278Decode(v){
 const b=atob(v.ok),gw=v.gw,gh=v.gh,n=gw*gh,ok=new Uint8Array(n);let i=0,p=0;
 while(i<b.length&&p<n){const val=b.charCodeAt(i++);let cnt=0,sh=0,c;do{c=b.charCodeAt(i++);cnt+=(c&127)*2**sh;sh+=7}while(c>=128);if(val)ok.fill(1,p,Math.min(n,p+cnt));p+=cnt;}
 // Keep the largest area connected by 8-neighbour steps without cutting corners (same rule as the old grid).
 const lab=new Int32Array(n).fill(-1),q=new Int32Array(n);let best=-1,bestN=0,id=0;
 for(let s=0;s<n;s++){if(!ok[s]||lab[s]>=0)continue;let h=0,t=0;q[t++]=s;lab[s]=id;
  while(h<t){const k=q[h++],x=k%gw,y=k/gw|0;
   for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){if(!dx&&!dy)continue;const nx=x+dx,ny=y+dy;if(nx<0||ny<0||nx>=gw||ny>=gh)continue;const f=ny*gw+nx;
    if(!ok[f]||lab[f]>=0||dx&&dy&&(!ok[y*gw+nx]||!ok[ny*gw+x]))continue;lab[f]=id;q[t++]=f;}}
  if(t>bestN){bestN=t;best=id}id++;}
 const comp=new Int32Array(n);for(let k=0;k<n;k++){const m=lab[k]===best;ok[k]=m?1:0;comp[k]=m?0:-1;}
 return {gw,gh,cw:v.cw,ch:v.ch,w:v.w,h:v.h,ok,free:bestN,native:true,components:comp,componentSizes:[bestN],largest:0,entryComponent:0};
}
function Wt(e){
 const id=String(e===`town`?a.town.id:e),v=!window.NO_OBS&&window.JMO_V278?.[id];
 if(!v){qt=9;return Wt0(e);}
 let g=__nav278Cache.get(id);if(!g){g=__nav278Decode(v);__nav278Cache.set(id,g);if(__nav278Cache.size>12)__nav278Cache.delete(__nav278Cache.keys().next().value);}
 qt=3;Ht.key=e;Ht.g=g;D.w=v.w;D.h=v.h;return!0;
}
window.VLI_NAV={version:'20261025-v278',status:()=>{const g=Ht.g;return {map:Ht.key,native:!!g?.native,cells:g?g.gw*g.gh:0,walkable:g?.free||0,clearance:qt}}};