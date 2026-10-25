/* v278: front/back scenery layers (original JX depth planes, same data as jxhungp world26/63).
   The map background already contains every tree, roof and wall. After an actor is drawn, the part of each
   object that stands in front of it (object depth > actor y, clipped by the object's depth plane) is painted
   again from the background itself, masked by the object's original alpha. The result is identical to cutting
   the actor out with the mask, but needs no offscreen layer per actor. Pieces are built once from the loaded
   background and cached, so the map art is never recompressed or resampled. Actors are drawn in ascending y,
   so every earlier actor is also behind an object that covers a later one. */
var __occ278={buildFrame:-1,builds:0,map:null,scene:null,pages:[],req:null,retryAt:0,frame:0,budgetFrame:-1,budget:0,pieces:new Map(),pieceBytes:0,bg:null,stats:{covers:0,pieces:0,skipped:0,evicted:0}};
var __occ278Hero={heroBox:true,x:0,y:0};
function __occ278MapId(){
 if(!Ht.g||!Ht.g.native)return null;
 const id=String(Ht.key==='town'?a.town.id:Ht.key);
 return window.JMO_V278?.[id]?.occ||null;
}
function __occ278Reset(){const S=__occ278;S.pieces.clear();S.pieceBytes=0;S.bg=null;}
function __occ278Load(id){
 const S=__occ278;if(S.map===id||performance.now()<S.retryAt)return;
 S.req?.abort();S.map=id;S.scene=null;__occ278Reset();for(const p of S.pages){p.image.onload=p.image.onerror=null;p.image.src='';}S.pages=[];
 const controller=new AbortController();S.req=controller;
 fetch('img/occlusion-v278/'+id+'.json?v=20261025-v278',{signal:controller.signal}).then(r=>{if(!r.ok)throw Error('occlusion '+r.status);return r.json()}).then(data=>{
  if(S.map!==id)return;const bins=new Map();
  data.objects.forEach((row,i)=>{row.push(i);const x=row[5],y=row[6],w=row[3],h=row[4];
   for(let gy=Math.floor(y/512);gy<=Math.floor((y+h-1)/512);gy++)for(let gx=Math.floor(x/512);gx<=Math.floor((x+w-1)/512);gx++){const key=gx+','+gy;let list=bins.get(key);if(!list)bins.set(key,list=[]);list.push(row);}});
  S.pages=Array.from({length:data.pages},(_,i)=>{const image=new Image(),entry={image,ready:false};image.decoding='async';
   image.onload=()=>{const done=()=>{entry.ready=true};image.decode?image.decode().then(done,done):done()};
   image.onerror=()=>{if(S.map===id){S.map=null;S.retryAt=performance.now()+5000}};
   image.src='img/occlusion-v278/'+id+'-'+i+'.webp?v=20261025-v278';return entry;});
  S.scene={bins};
 }).catch(e=>{if(e.name!=='AbortError'&&S.map===id){S.map=null;S.retryAt=performance.now()+5000}});
}
function __occ278Begin(ctx,actor){
 const S=__occ278;
 if(!actor||!ctx||ctx.canvas?.id!=='arena'||$.on||window.__occ278Off)return null;
 const id=__occ278MapId();if(!id)return null;
 if(!actor.heroBox){const m=__nav278Mobile();if(S.budgetFrame!==S.frame){S.budgetFrame=S.frame;S.budget=0;}
  if((actor.x-N.x)**2+(actor.y-N.y)**2>(m?360:720)**2||S.budget>=(m?6:24)){S.stats.skipped++;return null;}S.budget++;}
 __occ278Load(id);if(!S.scene)return null;
 const bg=j.bgImg;if(!nf(bg))return null;
 if(S.bg!==bg){__occ278Reset();S.bg=bg;}
 let left=actor.x-160,top=actor.y-320,width=320,height=416;
 if(actor.heroBox){left=actor.x-300;top=actor.y-470;width=600;height=620;}
 else if(actor.tid!=null&&T[actor.tid]){const key=T[actor.tid].anim,sheet=a.anim?.[key]?.[actor.act||'st']||a.anim?.[key]?.st;
  if(sheet){const q=Number.isFinite(sheet.s)&&sheet.s>0?sheet.s:1,scale=(actor.cls===`boss`?1.15:actor.cls===`elite`?.95:.8)*ap(actor)*qd,w=Math.max(96,sheet.w*q*scale),h=Math.max(96,sheet.h*q*scale);
   left=actor.x-w-32;top=actor.y-(T[actor.tid]?.height||0)-h-48;width=w*2+64;height=h+112;}}
 let rows=null;
 for(let gy=Math.floor(top/512);gy<=Math.floor((top+height)/512);gy++)for(let gx=Math.floor(left/512);gx<=Math.floor((left+width)/512);gx++){
  const list=S.scene.bins.get(gx+','+gy);if(!list)continue;
  for(const row of list){if(row[7]>actor.y+.01&&row[5]<left+width&&row[6]<top+height&&row[5]+row[3]>left&&row[6]+row[4]>top){if(!rows)rows=[row];else if(!rows.includes(row))rows.push(row);}}}
 if(!rows)return null;
 for(const row of rows){const page=S.pages[row[0]];if(!page||!page.ready)return null;if(!S.pieces.has(row[11])){if(S.buildFrame!==S.frame){S.buildFrame=S.frame;S.builds=0;}if(++S.builds>2)return null;}}
 return {ctx,matrix:ctx.getTransform(),rows,depth:actor.y,box:[left,top,left+width,top+height]};
}
function __occ278Piece(row){
 const S=__occ278,key=row[11];let piece=S.pieces.get(key);
 if(piece){S.pieces.delete(key);S.pieces.set(key,piece);return piece;}
 const w=row[3],h=row[4],bg=S.bg,k=bg.naturalWidth/D.w,c=document.createElement('canvas');c.width=w;c.height=h;
 const g=c.getContext('2d');g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';
 g.drawImage(bg,row[5]*k,row[6]*k,w*k,h*k,0,0,w,h);
 g.globalCompositeOperation='destination-in';g.drawImage(S.pages[row[0]].image,row[1],row[2],w,h,0,0,w,h);
 S.pieces.set(key,c);S.pieceBytes+=w*h*4;S.stats.pieces++;
 const limit=(__nav278Mobile()?24:96)*1048576;
 while(S.pieceBytes>limit&&S.pieces.size>1){const [k0,c0]=S.pieces.entries().next().value;S.pieces.delete(k0);S.pieceBytes-=c0.width*c0.height*4;S.stats.evicted++;}
 return c;
}
function __occ278Polygon(row,depth){
 const x=row[5],y=row[6],w=row[3],h=row[4];const poly=[[x,y],[x+w,y],[x+w,y+h],[x,y+h]];
 if(!row[8]&&!row[9])return poly;
 const value=p=>row[8]*p[0]+row[9]*p[1]+row[10]-depth,out=[];
 for(let i=0;i<4;i++){const p=poly[i],q=poly[(i+1)%4],vp=value(p),vq=value(q);if(vp>=0)out.push(p);if((vp>=0)!==(vq>=0)){const t=vp/(vp-vq);out.push([p[0]+t*(q[0]-p[0]),p[1]+t*(q[1]-p[1])]);}}
 return out;
}
function __occ278End(state){
 const ctx=state.ctx,b=state.box;
 ctx.save();
 try{ctx.setTransform(state.matrix);ctx.globalAlpha=1;ctx.filter='none';ctx.globalCompositeOperation='source-over';ctx.shadowBlur=0;ctx.shadowColor='transparent';
  for(const row of state.rows){const poly=__occ278Polygon(row,state.depth);if(poly.length<3)continue;
   const x0=Math.max(row[5],b[0]),y0=Math.max(row[6],b[1]),x1=Math.min(row[5]+row[3],b[2]),y1=Math.min(row[6]+row[4],b[3]);if(x1<=x0||y1<=y0)continue;
   const piece=__occ278Piece(row);
   ctx.save();ctx.beginPath();ctx.moveTo(poly[0][0],poly[0][1]);for(let i=1;i<poly.length;i++)ctx.lineTo(poly[i][0],poly[i][1]);ctx.closePath();ctx.clip();
   ctx.drawImage(piece,x0-row[5],y0-row[6],x1-x0,y1-y0,x0,y0,x1-x0,y1-y0);ctx.restore();__occ278.stats.covers++;}
 }finally{ctx.restore();}
}
window.VLI_OCCLUSION={version:'20261025-v278',status:()=>({map:__occ278.map,ready:!!__occ278.scene&&__occ278.pages.every(p=>p.ready),pages:__occ278.pages.length,cachedPieces:__occ278.pieces.size,cachedMB:+(__occ278.pieceBytes/1048576).toFixed(1),...__occ278.stats})};
