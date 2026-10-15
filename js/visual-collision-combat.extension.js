/* All-faction visual collision combat. Fixed-step pulses, alpha-aware FX masks. */
(()=>{
 'use strict';
 const INTERVAL=.25,eligible=new Set(Object.values(C).flatMap(f=>f.skills||[]).filter(id=>Qe(w[id])));
 const records=new WeakMap(),active=new Set(),maskCache=new WeakMap();
 let context=null,installed=false,stepping=false,clock=0,hits=0,suppressed=0,serial=0,maskErrors=0,smallestRadius=8;
 const canvas=document.createElement('canvas');canvas.width=canvas.height=2;
 const probeContext=canvas.getContext('2d',{willReadFrequently:true});
 const maskCanvas=document.createElement('canvas'),maskContext=maskCanvas.getContext('2d',{willReadFrequently:true});
 let pieces=[];
 const probe=new Proxy(probeContext,{get(target,key){
  if(key==='drawImage')return (image,...args)=>{
   if(args.length!==8)return;
   const [sx,sy,sw,sh,dx,dy,dw,dh]=args,m=target.getTransform();
   pieces.push({image,sx,sy,sw,sh,dx,dy,dw,dh,m:[m.a,m.b,m.c,m.d,m.e,m.f]});
  };
  const value=Reflect.get(target,key,target);return typeof value==='function'?value.bind(target):value;
 },set(target,key,value){Reflect.set(target,key,value,target);return true}});
 function now(){return window.VLI_SKILL_TIMING?.status().simulationTime||clock}
 function isAttack(attack){return attack&&eligible.has(Number(attack.id))}
 function cloneAttack(attack){return {...Kc(attack),__visualCollision:true}}
 function decorative(event){return event.__visualCastOnly||event.__sharedCastFx||event.__kunlunCast||event.__aiCastOverlay||event.__longChienBackground}
 function register(event,attack,offense,lineage=null,child=false){
  if(!event||records.has(event)||decorative(event)||!['mis','boom','drop','orbit','line'].includes(event.k))return;
  const record={event,attack:cloneAttack(attack),offense:{...offense},last:now(),alive:true,
   lineage:lineage||{next:new WeakMap()},impact:new WeakMap(),child,serial:++serial};
  if(event.k==='line'&&event.t==null)event.t=0;
  records.set(event,record);active.add(record);event.__visualCombat=true;
 }
 function capture(attack,callback,self,args){
  if(!isAttack(attack)||j.quiet)return callback.apply(self,args);
  const parent=context,scope={attack,offense:qc(),hits:[],start:j.fx.length};context=scope;
  let result;
  try{result=callback.apply(self,args)}finally{
   context=parent;
   const payload=scope.hits.find(h=>h.attack),damage=payload?.attack||attack,offense=payload?.P||scope.offense;
   for(const event of j.fx.slice(scope.start))register(event,damage,offense);
  }
  return result;
 }
 function mask(piece){
  let cache=maskCache.get(piece.image);if(!cache){cache=new Map();maskCache.set(piece.image,cache)}
  const key=[piece.sx,piece.sy,piece.sw,piece.sh].join(',');if(cache.has(key))return cache.get(key);
  const scale=Math.min(1,64/Math.max(piece.sw,piece.sh)),width=Math.max(1,Math.ceil(piece.sw*scale)),height=Math.max(1,Math.ceil(piece.sh*scale));
  maskCanvas.width=width;maskCanvas.height=height;maskContext.clearRect(0,0,width,height);
  try{maskContext.drawImage(piece.image,piece.sx,piece.sy,piece.sw,piece.sh,0,0,width,height);
   const rgba=maskContext.getImageData(0,0,width,height).data,alpha=new Uint8Array(width*height);
   for(let i=0;i<alpha.length;i++)alpha[i]=rgba[i*4+3]>=24?1:0;
   const result={width,height,alpha};cache.set(key,result);return result;
  }catch{maskErrors++;cache.set(key,null);return null}
 }
 function transform(piece,u,v){const [a,b,c,d,e,f]=piece.m,x=piece.dx+piece.dw*u,y=piece.dy+piece.dh*v;return {x:a*x+c*y+e,y:b*x+d*y+f}}
 function distance2(px,py,a,b){const dx=b.x-a.x,dy=b.y-a.y,l=dx*dx+dy*dy,t=l?Math.max(0,Math.min(1,((px-a.x)*dx+(py-a.y)*dy)/l)):0;return (px-a.x-dx*t)**2+(py-a.y-dy*t)**2}
 function cellTouches(piece,u0,v0,u1,v1,enemy){
  const p=[transform(piece,u0,v0),transform(piece,u1,v0),transform(piece,u1,v1),transform(piece,u0,v1)],x=enemy.x,y=enemy.y-14,r=enemy.r||16;
  let pos=false,neg=false;
  for(let i=0;i<4;i++){const a=p[i],b=p[(i+1)%4],cross=(b.x-a.x)*(y-a.y)-(b.y-a.y)*(x-a.x);if(cross>0)pos=true;if(cross<0)neg=true;if(distance2(x,y,a,b)<=r*r)return true}
  return !(pos&&neg);
 }
 function bounds(piece){const p=[transform(piece,0,0),transform(piece,1,0),transform(piece,1,1),transform(piece,0,1)];return {left:Math.min(...p.map(p=>p.x)),right:Math.max(...p.map(p=>p.x)),top:Math.min(...p.map(p=>p.y)),bottom:Math.max(...p.map(p=>p.y))}}
 function overlaps(piece,enemy){
  const box=bounds(piece),x=enemy.x,y=enemy.y-14,r=enemy.r||16;
  if(x+r<box.left||x-r>box.right||y+r<box.top||y-r>box.bottom)return false;
  const data=mask(piece);if(!data)return false;
  const p0=transform(piece,0,0),pu=transform(piece,1,0),pv=transform(piece,0,1),ax=pu.x-p0.x,ay=pu.y-p0.y,bx=pv.x-p0.x,by=pv.y-p0.y,det=ax*by-ay*bx;
  if(Math.abs(det)<1e-12)return false;
  const u=((x-p0.x)*by-(y-p0.y)*bx)/det,v=(ax*(y-p0.y)-ay*(x-p0.x))/det;
  const ru=r*Math.hypot(by,bx)/Math.abs(det),rv=r*Math.hypot(ay,ax)/Math.abs(det);
  const x0=Math.max(0,Math.floor((u-ru)*data.width)),x1=Math.min(data.width-1,Math.floor((u+ru)*data.width));
  const y0=Math.max(0,Math.floor((v-rv)*data.height)),y1=Math.min(data.height-1,Math.floor((v+rv)*data.height));
  for(let yy=y0;yy<=y1;yy++)for(let xx=x0;xx<=x1;xx++)if(data.alpha[yy*data.width+xx]&&cellTouches(piece,xx/data.width,yy/data.height,(xx+1)/data.width,(yy+1)/data.height,enemy))return true;
  return false;
 }
 function drawings(event){
  if(event.t<0)return [];
  const old=R;pieces=[];probeContext.resetTransform();R=probe;
  try{wf(event)}finally{R=old}
  return pieces;
 }
 function point(event,time){const t=Math.max(0,Math.min(1,time/event.life));return {x:event.x1+(event.x2-event.x1)*t,y:event.y1+(event.y2-event.y1)*t}}
 function poses(before,after){
  const list=[];
  if(after.k==='line')return after.life>1e-9?[after]:[];
  if(before.k==='mis'){
   const changed=after.k!==before.k||after.x1!==before.x1||after.y1!==before.y1||after.x2!==before.x2||after.y2!==before.y2;
   const end=changed?before.life:Math.min(after.t,before.life),start=Math.max(0,before.t);
   if(end>=start){const a=point(before,start),b=point(before,end),count=Math.max(1,Math.min(512,Math.ceil(Math.hypot(b.x-a.x,b.y-a.y)/Math.max(1,Math.min(8,smallestRadius)))));
    for(let i=0;i<=count;i++)list.push({...before,t:Math.min(before.life-1e-8,start+(end-start)*i/count)});
   }
  }
  if(after.t>=0&&after.t<after.life-1e-9)list.push(after);
  return list;
 }
 let resolveNative,stepNative;
 function impact(record,enemy,event){
  if(record.child||event.k!=='mis'||clock-(record.impact.get(enemy)??-Infinity)<INTERVAL-1e-8)return;
  const rule=B.f[record.attack.id]||{},fx=B.m[rule.c||B.s[record.attack.id]],sprite=event.hit||fx?.hit;
  if(!sprite)return;
  record.impact.set(enemy,clock);
  const child={k:'boom',s:sprite,x:enemy.x,y:enemy.y-14,t:0,life:xf(sprite),dir:0,__visualImpactChild:true};
  j.fx.push(child);register(child,record.attack,record.offense,record.lineage,true);
 }
 function damage(record,enemy,event){
  if(!enemy||enemy.dead||!(enemy.hp>0)||!j.enemies.includes(enemy))return;
  const next=record.lineage.next.get(enemy)??-Infinity;if(clock+1e-8<next)return;
  record.lineage.next.set(enemy,clock+INTERVAL);
  impact(record,enemy,event);
  resolveNative({attack:record.attack,target:enemy,P:record.offense,__fromVisualCollision:true});hits++;
 }
 function grid(){const result=new Map();smallestRadius=8;for(const enemy of j.enemies||[]){if(enemy.dead||!(enemy.hp>0))continue;const r=enemy.r||16;smallestRadius=Math.min(smallestRadius,r);for(let x=Math.floor((enemy.x-r)/128);x<=Math.floor((enemy.x+r)/128);x++)for(let y=Math.floor((enemy.y-14-r)/128);y<=Math.floor((enemy.y-14+r)/128);y++){const k=x+','+y;if(!result.has(k))result.set(k,[]);result.get(k).push(enemy)}}return result}
 function candidates(box,index){const set=new Set();for(let x=Math.floor(box.left/128);x<=Math.floor(box.right/128);x++)for(let y=Math.floor(box.top/128);y<=Math.floor(box.bottom/128);y++)for(const enemy of index.get(x+','+y)||[])set.add(enemy);return set}
 function collide(record,event,index){
  if(event.t<0)return;
  if(event.k==='line'){
   const box={left:Math.min(event.x1,event.x2)-3,right:Math.max(event.x1,event.x2)+3,top:Math.min(event.y1,event.y2)-3,bottom:Math.max(event.y1,event.y2)+3};
   for(const enemy of candidates(box,index))if(distance2(enemy.x,enemy.y-14,{x:event.x1,y:event.y1},{x:event.x2,y:event.y2})<=((enemy.r||16)+2)**2)damage(record,enemy,event);
   return;
  }
  for(const piece of drawings(event))for(const enemy of candidates(bounds(piece),index))if(overlaps(piece,enemy))damage(record,enemy,event);
 }
 function step(dt){
  if(!installed||stepping)return;stepping=true;clock=now();
  try{
   const index=grid(),live=new Set(j.fx);
   for(const record of [...active]){
    const event=record.event;
    if(!live.has(event)){active.delete(record);continue}
    const elapsed=Math.max(0,clock-record.last),before={...event};record.last=clock;
    if(event.k==='line'){event.life-=elapsed;record.alive=event.life>0}
    else record.alive=stepNative(event,elapsed);
    for(const pose of poses(before,event))collide(record,pose,index);
    if(!record.alive)active.delete(record);
   }
  }finally{stepping=false}
 }
 function install(){
  if(installed)return true;
  const required=['VLI_PHI_LONG_RETURN','VLI_KHANG_LONG_PIERCE','VLI_THIEN_HA_VO_CAU','VLI_LONG_CHIEN_FX'];
  if(required.some(k=>!window[k]?.status?.().installed))return false;
  const strike=Zc,stage=Qc,emit=vf,cast=mf,eventFx=bf,queue=Yc;resolveNative=Jc;stepNative=Cf;
  mf=function(skill,...args){const start=j.fx.length,pre=B.c?.[B.f?.[skill?.id]?.pre],result=cast.call(this,skill,...args);for(const e of j.fx.slice(start))if(e.s===pre||pre&&e.s?.f===pre.f||e.__sharedCastFx)e.__visualCastOnly=true;return result};
  Zc=function(attack,...args){return capture(attack,strike,this,[attack,...args])};
  Qc=function(attack,...args){return capture(attack,stage,this,[attack,...args])};
  vf=function(from,target,attack){return context?emit.apply(this,arguments):capture(attack,emit,this,arguments)};
  bf=function(target,attack){return context?eventFx.apply(this,arguments):capture(attack,eventFx,this,arguments)};
  Yc=function(hit,delay){if(!hit.enemy&&isAttack(hit.attack)&&context&&!j.quiet){context.hits.push(hit);suppressed++;return}return queue.apply(this,arguments)};
  Jc=function(hit){if(!hit.enemy&&isAttack(hit.attack)&&!hit.__fromVisualCollision&&!j.quiet){suppressed++;return}return resolveNative.apply(this,arguments)};
  Cf=function(event,dt){const record=records.get(event);return record?record.alive:stepNative.apply(this,arguments)};
  installed=true;return true;
 }
 window.VLI_VISUAL_COMBAT={version:'218',step,register,status:()=>({installed,interval:INTERVAL,hits,suppressed,active:active.size,maskErrors}),overlaps,drawings};
 if(!install()){const timer=setInterval(()=>{if(install())clearInterval(timer)},50)}
})();
