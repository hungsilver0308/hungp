/* Long Chien Vu Da uses the same native HTZ art as Thoi Thang Luc Long. */
(function(){
 'use strict';
 if(window.VLI_LONG_CHIEN_FX)return;
 const VERSION='20261029-v357',TARGET_SCALE=1.12,SIZES={'fx/htz-v313/70d46004.webp':[1976,308],'fx/htz-v313/377228dc.webp':[1940,374]};
 let installed=false,enabled=true,attempts=0,phiLongCasts=0,procEffects=0,errors=0,lastCast=null,labelGroup=null;
 function sprites(){
  const fx=window.VLI_ADVANCED_SKILLS?.data?.fx,spec=fx?.f?.[1073],family=fx?.m?.[spec?.c];
  return spec&&family?.fly&&fx.c[spec.pre]?{cast:fx.c[spec.pre],fly:family.fly}:null;
 }
 // Only Long Chien uses a rotated, centered head; preserve the shared native sprite.
 const centeredHeads=new WeakMap();
 function centeredHead(sprite){
  if(!sprite.rects)return sprite;
  let centered=centeredHeads.get(sprite);if(centered)return centered;
  const rects=sprite.rects.slice(),direction=12;
  for(let frame=0;frame<sprite.n;frame++){const at=(direction*sprite.n+frame)*6;rects[at+4]=rects[at+2]/2;rects[at+5]=rects[at+3]/2}
  centered={...sprite,rects};centeredHeads.set(sprite,centered);return centered;
 }
 function ready(){
  const s=sprites(),pool=window.VLI_MONSTER_HQ;if(!s||!pool)return false;
  let ok=true;for(const sprite of [s.cast,s.fly]){const size=SIZES[sprite.f],api=window.VLI_ADVANCED_SKILLS;if(!size||!(api.readySprite?api.readySprite(sprite):pool.residentImage(sprite.f,size[0],size[1],window.H?.x||0,window.H?.y||0,true)))ok=false}
  return ok;
 }
 function install(){
  if(installed)return true;
  if(!sprites()||typeof window.skillFx!=='function'||typeof window.skillEventFx!=='function'||typeof window.drawFx!=='function'||typeof window.stepFx!=='function'||typeof window.VLI_AI_CAST_OVERLAY?.draw!=='function')return false;
  const oldCast=window.skillFx,oldProc=window.skillEventFx,oldDraw=window.drawFx,oldStep=window.stepFx;
  window.skillFx=function(from,to,skill){
   if(Number(skill?.id)===357&&Number.isFinite(from?.x)&&Number.isFinite(from?.y)){lastCast={x:from.x,y:from.y,at:Date.now()};labelGroup={name:'Long Chiến Vu Dã',shown:false};phiLongCasts++;ready()}
   return oldCast.apply(this,arguments);
  };
  window.skillEventFx=function(target,skill){
   if(!enabled||Number(skill?.id)!==357)return oldProc.apply(this,arguments);
   const runtime=window.R,cast=arguments[3]||(lastCast&&Date.now()-lastCast.at<=2500?lastCast:window.H),s=sprites();
   if(!runtime||runtime.quiet||!Array.isArray(runtime.fx)||!s||!Number.isFinite(target?.x)||!Number.isFinite(target?.y)||!cast)return oldProc.apply(this,arguments);
   if(arguments[2]||!labelGroup)labelGroup={name:arguments[2]||'Long Chiến Vu Dã',shown:false};
   try{
    ready();
    // v357: drawn on the monster when the hit lands and kept on it while it moves.
    const common={__longChienFx:true,__longChien315:true,t:0,wait:0,x:target.x,y:target.y,__longChienFollow:{target,x:target.x,y:target.y}};
    runtime.fx.push({...common,k:'boom',s:s.cast,life:s.cast.n*s.cast.ms/1000,__longChienBackground:true});
    runtime.fx.push({...common,k:'mis',s:s.fly,x1:target.x,y1:target.y,x2:target.x,y2:target.y-160,life:160/300,label:labelGroup,labelY:target.y-(target.r||0)-26,flipX:!Number.isFinite(cast.x)||target.x<=cast.x});
    procEffects++;
   }catch(error){errors++;console.warn('[Long Chien FX]',error)}
  };
  window.stepFx=function(event,dt){
   if(!event.__longChien315)return oldStep.apply(this,arguments);
   if(!ready()){event.wait+=dt;return event.wait<2}
   const follow=event.__longChienFollow;if(follow&&!follow.target.dead){const dx=follow.target.x-follow.x,dy=follow.target.y-follow.y;if(dx||dy){event.x+=dx;event.y+=dy;if(Number.isFinite(event.x1)){event.x1+=dx;event.x2+=dx;event.y1+=dy;event.y2+=dy}if(Number.isFinite(event.labelY))event.labelY+=dy;follow.x=follow.target.x;follow.y=follow.target.y}}
   event.t+=dt;return event.t<event.life;
  };
  // Flush heads after all world FX, before floating text and HUD.
  const heads=new Set(),overlay=window.VLI_AI_CAST_OVERLAY,oldOverlay=overlay.draw;
  function drawHead(event){
   const api=window.VLI_ADVANCED_SKILLS,ctx=window.CX,x=event.x,y=event.y-160*Math.min(1,event.t/event.life),before=api.status?.().draws;
   let result;
   ctx.save();ctx.translate(x,y);if(event.flipX)ctx.scale(-1,1);ctx.rotate(-Math.PI/2);ctx.translate(-x,-y);
   try{result=api.drawSprite(centeredHead(event.s),12,event.t,x,y,true,TARGET_SCALE)}finally{ctx.restore()}
   const group=event.label;
   if(result&&group&&!group.shown&&(before===undefined||api.status().draws>before)&&typeof window.addText==='function'){
    const texts=window.R.txt,count=texts?.length;
    window.addText(event.x,event.labelY,group.name,'#ffd76a',11);
    // Keep the name visible even when damage numbers fill the bounded text list.
    if(Array.isArray(texts)&&texts.length===count&&count)texts[count-1]={x:event.x,y:event.labelY,t:group.name,color:'#ffd76a',size:11,life:.9};
    group.shown=true;
   }
   return result;
  }
  window.drawFx=function(event){
   if(!event.__longChien315)return oldDraw.apply(this,arguments);
   if(event.t<0||!ready())return false;
   if(event.k==='boom')return window.VLI_ADVANCED_SKILLS.drawSprite(event.s,0,event.t,event.x,event.y,false,TARGET_SCALE);
   heads.add(event);return true;
  };
  overlay.draw=function(){
   const result=oldOverlay.apply(this,arguments);
   try{for(const event of heads)drawHead(event)}finally{heads.clear()}
   return result;
  };
  installed=true;return true;
 }
 window.VLI_LONG_CHIEN_FX={
  version:VERSION,status(){return {version:VERSION,installed,enabled,quality:'native',assetsReady:ready()?2:0,assetsTotal:2,phiLongCasts,procEffects,errors,mappedSkill:{parent:{h5:357,name:'Phi Long Tai Thien',preservedNativeProjectiles:4},palette:'Thoi Thang Luc Long native',proc:{name:'Long Chien Vu Da',visualSource:'Thoi Thang Luc Long 1073 / HTZ',castOrigin:'target-ground',headDirection:'ground-to-sky',headAnchor:'frame-center',headScale:.8,castScale:.8,headRotation:-90,spriteDirection:12,headFlipX:'target-left-of-caster'}}}},
  setEnabled(value){enabled=!!value;return enabled},
  setQuality(value){return value==='fit'||value==='native'?'native':false},
  async verifyImages(){const s=sprites();if(!s)return [];return Promise.all(Object.entries(s).map(([role,sprite])=>new Promise(resolve=>{const image=new Image(),size=SIZES[sprite.f];image.onload=()=>resolve({role,ok:image.naturalWidth===size[0]&&image.naturalHeight===size[1],width:image.naturalWidth,height:image.naturalHeight});image.onerror=()=>resolve({role,ok:false});image.src=sprite.f})))}
 };
 if(!install()){const timer=window.setInterval(()=>{if(install()||++attempts>120)window.clearInterval(timer)},250)}
})();