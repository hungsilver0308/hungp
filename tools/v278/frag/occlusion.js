/* v280: see-through scenery. Actors are always drawn above trees, roofs and walls; when an actor is behind one
   (original JX depth plane in front of the actor AND the object's own pixels cover the actor's body) the actor
   fades to 45% opacity, smoothly, and back to full when it steps out. Detection uses the original object alpha
   masks (img/occlusion-v278); only actors that are actually behind something use an offscreen layer. */
var __occ278={map:null,scene:null,pages:[],req:null,retryAt:0,frame:0,budgetFrame:-1,budget:0,canvas:null,active:false,stats:{faded:0,checks:0,skipped:0}};
var __occ278Hero={heroBox:true,x:0,y:0,key:'hero'};
var __occ278Fade=new WeakMap();
const __OCC_ALPHA=.45;
function __occ278MapId(){
 if(!Ht.g||!Ht.g.native)return null;
 const id=String(Ht.key==='town'?a.town.id:Ht.key);
 return window.JMO_V278?.[id]?.occ||null;
}
function __occ278Load(id){
 const S=__occ278;if(S.map===id||performance.now()<S.retryAt)return;
 S.req?.abort();S.map=id;S.scene=null;S.pages=[];__occ278Fade=new WeakMap();
 const controller=new AbortController();S.req=controller;
 fetch('img/occlusion-v278/'+id+'.json?v=20261025-v278',{signal:controller.signal}).then(r=>{if(!r.ok)throw Error('occlusion '+r.status);return r.json()}).then(data=>{
  if(S.map!==id)return;const bins=new Map();
  for(const row of data.objects){const x=row[5],y=row[6],w=row[3],h=row[4];
   for(let gy=Math.floor(y/512);gy<=Math.floor((y+h-1)/512);gy++)for(let gx=Math.floor(x/512);gx<=Math.floor((x+w-1)/512);gx++){const key=gx+','+gy;let list=bins.get(key);if(!list)bins.set(key,list=[]);list.push(row);}}
  // Alpha of each page, read once (8 bits per pixel), off the frame where possible.
  S.pages=Array.from({length:data.pages},(_,i)=>{const entry={alpha:null,w:0};const image=new Image();image.decoding='async';
   image.onload=()=>{const read=()=>{if(S.map!==id)return;try{const c=document.createElement('canvas');c.width=image.naturalWidth;c.height=image.naturalHeight;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(image,0,0);const d=g.getImageData(0,0,c.width,c.height).data,al=new Uint8Array(c.width*c.height);for(let k=0,p=3;k<al.length;k++,p+=4)al[k]=d[p];entry.w=c.width;entry.alpha=al;c.width=c.height=0;}catch(e){}};
    window.requestIdleCallback?requestIdleCallback(read,{timeout:1500}):setTimeout(read,50)};
   image.onerror=()=>{if(S.map===id){S.map=null;S.retryAt=performance.now()+5000}};
   image.src='img/occlusion-v278/'+id+'-'+i+'.webp?v=20261025-v278';return entry;});
  S.scene={bins};
 }).catch(e=>{if(e.name!=='AbortError'&&S.map===id){S.map=null;S.retryAt=performance.now()+5000}});
}
// Is the actor's body (a few points from feet to head) covered by an object standing in front of it?
function __occ278Behind(actor,height,half){
 const S=__occ278;if(!S.scene)return false;
 const x0=actor.x-half,x1=actor.x+half,y0=actor.y-height,y1=actor.y;
 const pts=[[0,.25],[0,.5],[0,.75],[-.6,.5],[.6,.5],[0,.95]];
 for(let gy=Math.floor(y0/512);gy<=Math.floor(y1/512);gy++)for(let gx=Math.floor(x0/512);gx<=Math.floor(x1/512);gx++){
  const list=S.scene.bins.get(gx+','+gy);if(!list)continue;
  for(const row of list){
   if(row[7]<=actor.y+.01||row[5]>x1||row[6]>y1||row[5]+row[3]<x0||row[6]+row[4]<y0)continue;
   const page=S.pages[row[0]];if(!page?.alpha)continue;
   for(const [fx,fy] of pts){const px=actor.x+fx*half,py=actor.y-fy*height;
    if(px<row[5]||py<row[6]||px>=row[5]+row[3]||py>=row[6]+row[4])continue;
    if((row[8]||row[9])&&row[8]*px+row[9]*py+row[10]-actor.y<0)continue;
    if(page.alpha[(row[2]+Math.floor(py-row[6]))*page.w+row[1]+Math.floor(px-row[5])]>96)return true;}
  }}
 return false;
}
function __occ278Begin(ctx,actor){
 const S=__occ278;
 if(S.active||!actor||!ctx||ctx.canvas?.id!=='arena'||$.on||window.__occ278Off)return null;
 const id=__occ278MapId();if(!id)return null;
 __occ278Load(id);if(!S.scene)return null;
 const owner=actor.heroBox?N:actor;
 let height=90,half=18,left=actor.x-160,top=actor.y-320,width=320,height2=416;
 if(actor.heroBox){height=j.jx&&j.jx.ride?120:90;half=j.jx&&j.jx.ride?30:18;left=actor.x-300;top=actor.y-470;width=600;height2=620;}
 else if(actor.tid!=null&&T[actor.tid]){const key=T[actor.tid].anim,sheet=a.anim?.[key]?.[actor.act||'st']||a.anim?.[key]?.st;
  if(sheet){const q=Number.isFinite(sheet.s)&&sheet.s>0?sheet.s:1,scale=(actor.cls===`boss`?1.15:actor.cls===`elite`?.95:.8)*ap(actor)*qd,w=Math.max(96,sheet.w*q*scale),h=Math.max(96,sheet.h*q*scale);
   height=Math.max(40,sheet.h*q*scale*.85);half=Math.max(12,sheet.w*q*scale*.2);left=actor.x-w-32;top=actor.y-(T[actor.tid]?.height||0)-h-48;width=w*2+64;height2=h+112;}}
 else if(owner.mounted||owner.jx?.ride){height=120;half=30;}
 // budget for the alpha checks (cheap) on phones
 if(!actor.heroBox){const m=__nav278Mobile();if(S.budgetFrame!==S.frame){S.budgetFrame=S.frame;S.budget=0;}
  if((actor.x-N.x)**2+(actor.y-N.y)**2>(m?520:900)**2||S.budget>=(m?16:40)){S.stats.skipped++;return null;}S.budget++;}
 S.stats.checks++;
 const behind=__occ278Behind(actor,height,half);
 // smooth fade (about 0.2 s), per actor
 let f=__occ278Fade.get(owner);if(f===undefined)f=1;const target=behind?__OCC_ALPHA:1;
 f+= (target-f)*.25;if(Math.abs(target-f)<.02)f=target;__occ278Fade.set(owner,f);
 if(f>=.995)return null;
 const matrix=ctx.getTransform();if(matrix.b||matrix.c||matrix.a<=0||matrix.d<=0)return null;
 const px=Math.max(0,Math.floor(left*matrix.a+matrix.e)),py=Math.max(0,Math.floor(top*matrix.d+matrix.f)),
  right=Math.min(ctx.canvas.width,Math.ceil((left+width)*matrix.a+matrix.e)),bottom=Math.min(ctx.canvas.height,Math.ceil((top+height2)*matrix.d+matrix.f));
 if(right<=px||bottom<=py)return null;
 const w=right-px,h=bottom-py,canvas=S.canvas||(S.canvas=document.createElement('canvas'));
 if(canvas.width<w)canvas.width=w;if(canvas.height<h)canvas.height=h;
 const layer=canvas.getContext('2d');layer.setTransform(1,0,0,1,0,0);layer.globalCompositeOperation='source-over';layer.globalAlpha=1;layer.filter='none';layer.clearRect(0,0,w,h);
 layer.setTransform(matrix.a,0,0,matrix.d,matrix.e-px,matrix.f-py);
 for(const key of ['fillStyle','strokeStyle','globalAlpha','lineWidth','lineCap','lineJoin','font','textAlign','textBaseline','imageSmoothingEnabled','imageSmoothingQuality'])try{layer[key]=ctx[key]}catch(e){}
 S.active=true;S.stats.faded++;
 return {original:ctx,ctx:layer,px,py,w,h,alpha:f};
}
function __occ278End(state){
 const S=__occ278;
 try{const o=state.original;o.save();o.setTransform(1,0,0,1,0,0);o.globalAlpha=state.alpha;o.filter='none';o.globalCompositeOperation='source-over';
  o.drawImage(S.canvas,0,0,state.w,state.h,state.px,state.py,state.w,state.h);o.restore();}
 finally{S.active=false;}
}
window.VLI_OCCLUSION={version:'20261025-v280',mode:'see-through',status:()=>({map:__occ278.map,ready:!!__occ278.scene&&__occ278.pages.every(p=>p.alpha),pages:__occ278.pages.length,...__occ278.stats})};
