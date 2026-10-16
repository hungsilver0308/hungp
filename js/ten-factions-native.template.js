/* Full original frames, native intervals, and complete secondary FX phases. */
(()=>{
 const definitions=__DEFINITIONS__,bounds=__BOUNDS__,oldShapes=new Map(),seen=new WeakSet(),nativeSprites=new WeakSet();
 const shape=s=>[s.f,s.n,s.d||1,s.w,s.h].join('|');
 for(const definition of definitions){let list=oldShapes.get(definition.old);if(!list)oldShapes.set(definition.old,list=[]);list.push(definition)}
 function repair(sprite){
  if(!sprite?.f||seen.has(sprite))return sprite;
  if(sprite.__nativeFrames239){seen.add(sprite);nativeSprites.add(sprite);return sprite}
  seen.add(sprite);const choices=oldShapes.get(shape(sprite)),spec=choices?.find(d=>d.oldMs===sprite.ms)||choices?.[0];
  if(spec){Object.assign(sprite,spec.sprite);nativeSprites.add(sprite)}return sprite;
 }
 function visit(value,visited=new WeakSet()) {if(!value||typeof value!=='object'||visited.has(value))return;visited.add(value);if(value.f)repair(value);for(const item of Object.values(value))if(item&&typeof item==='object')visit(item,visited)}
 visit(B);for(const key of Object.getOwnPropertyNames(window))if(key.endsWith('STATE_SPRITES'))visit(window[key]);
 let installed=false,drop=null;
 function normalize(event){
  if(!event?.s||event.__sharedCastFx||event.__longChienFx||event.__longChienBackground)return event;
  repair(event.s);repair(event.hit);repair(event.next);
  if(!nativeSprites.has(event.s))return event;
  const cycle=event.s.n*event.s.ms/1000;
  if(event.k==='boom'){
   // Skill-authored phase duration takes precedence over the SPR header.
   const authored=event.__loiDongTimeline;
   const rate=authored&&event.s===authored.sprite?cycle/authored.duration:1;
   if(!event.loop){event.life=cycle/rate;event.sp=rate}else event.sp=1;
  }else if(event.k==='drop')event.sp=Math.max(1,cycle/Math.max(.001,event.life));
  return event;
 }
 function install(){
  if(installed)return true;
  if(!window.VLI_PROC_TEXT_TIMING?.status().installed||!window.VLI_SKILL_TIMING?.status().installed||!window.VLI_RUNTIME_PERF?.status().installed)return false;
  window.VLI_TRAP_RENDER_BUDGET.register(bounds);
  const emit=vf,cast=mf,stage=bf,sub=pf,step=Cf,draw=wf,spriteDraw=Sf,stateDraw=Lp;
  function emitted(callback,self,args){const start=j.fx.length,result=callback.apply(self,args);for(let i=start;i<j.fx.length;i++)normalize(j.fx[i]);return result}
  vf=function(from,target,skill){const start=j.fx.length,result=emitted(emit,this,arguments);if([324,325].includes(Number(skill?.id))){const effect=B.m[B.f[skill.id]?.c],event=j.fx.slice(start).find(e=>e.k==='boom'&&e.s===effect?.hit);if(event&&effect.fly){event.s=effect.fly;event.next=effect.hit;normalize(event)}}if(Number(skill?.id)===375)for(const event of j.fx.slice(start))if(event.s===B.m[181]?.fly){event.__loiDongTimeline={sprite:event.s,duration:12/18};normalize(event)}return result};
  mf=function(){return emitted(cast,this,arguments)};
  pf=function(){return emitted(sub,this,arguments)};
  bf=function(target,skill){
   const start=j.fx.length,result=emitted(stage,this,arguments);
   // Binh Dia's secondary explosion omitted the native finishing impact sheet.
   if(Number(skill?.id)===375){const finish=B.m[B.f[375]?.ev2c]?.hit;for(const event of j.fx.slice(start))if(event.__binhDiaExplosion&&finish&&event.s!==finish){event.next=finish;event.__loiDongTimeline={sprite:event.s,duration:27*.056};normalize(event)}}
   return result;
  };
  Cf=function(event,dt){normalize(event);const alive=step.apply(this,arguments);normalize(event);return alive};
  wf=function(event){normalize(event);const previous=drop;drop=event.k==='drop'?event:null;try{return draw.apply(this,arguments)}finally{drop=previous}};
  Sf=function(sprite,dir,time,x,y,loop,scale=sf,scaleX=1,scaleY=1){
   repair(sprite);
   if(drop&&nativeSprites.has(sprite))loop=true;
   // Blank source cells are valid frames; they must not announce a proc before it is visible.
   const spec=bounds[sprite?.f];if(spec){const frame=loop?Math.floor(time*1000/sprite.ms)%sprite.n:Math.min(sprite.n-1,Math.floor(time*1000/sprite.ms)),direction=sprite.d>1?Math.round(dir*sprite.d/16)%sprite.d:0,box=spec.frames[direction*sprite.n+frame];if(box&&(!box[2]||!box[3]))return true}
   return spriteDraw.call(this,sprite,dir,time,x,y,loop,scale,scaleX,scaleY);
  };
  Lp=function(ctx,sprite,x,y,scale,alpha=.9,head=true){
   repair(sprite);if(!nativeSprites.has(sprite)||!bounds[sprite.f])return stateDraw.apply(this,arguments);
   const previous=R;R=ctx;ctx.save();ctx.globalAlpha=alpha;
   try{return Sf(sprite,0,j.clock||0,x,y-(head&&sprite.pos==='head'&&x===N.x&&y===N.y?kp:0),true,scale*.6)}finally{ctx.restore();R=previous}
  };
  installed=true;return true;
 }
 window.VLI_TEN_FACTIONS_NATIVE={version:'241',repair,normalize,status:()=>({installed,skills:170,factions:10,definitions:definitions.length,nativeAtlases:Object.keys(bounds).length,sourceFrames:3090,castCaiBangMs:280,thienDiaSpeed:1})};
 if(!install()){const timer=setInterval(()=>{if(install())clearInterval(timer)},50)}
})();
