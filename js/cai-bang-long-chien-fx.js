/* Long Chien Vu Da uses the same native HTZ art as Thoi Thang Luc Long. */
(function(){
 'use strict';
 if(window.VLI_LONG_CHIEN_FX)return;
 const VERSION='20261026-v316',SIZES={'fx/htz-v313/70d46004.webp':[1976,308],'fx/htz-v313/377228dc.webp':[1940,374]};
 let installed=false,enabled=true,attempts=0,phiLongCasts=0,procEffects=0,errors=0,lastCast=null;
 function sprites(){
  const fx=window.VLI_ADVANCED_SKILLS?.data?.fx,spec=fx?.f?.[1073],family=fx?.m?.[spec?.c];
  return spec&&family?.fly&&fx.c[spec.pre]?{cast:fx.c[spec.pre],fly:family.fly}:null;
 }
 function ready(){
  const s=sprites(),pool=window.VLI_MONSTER_HQ;if(!s||!pool)return false;
  let ok=true;for(const sprite of [s.cast,s.fly]){const size=SIZES[sprite.f];if(!size||!pool.residentImage(sprite.f,size[0],size[1],window.H?.x||0,window.H?.y||0,true))ok=false}
  return ok;
 }
 function install(){
  if(installed)return true;
  if(!sprites()||typeof window.skillFx!=='function'||typeof window.skillEventFx!=='function'||typeof window.drawFx!=='function'||typeof window.stepFx!=='function')return false;
  const oldCast=window.skillFx,oldProc=window.skillEventFx,oldDraw=window.drawFx,oldStep=window.stepFx;
  window.skillFx=function(from,to,skill){
   if(Number(skill?.id)===357&&Number.isFinite(from?.x)&&Number.isFinite(from?.y)){lastCast={x:from.x,y:from.y,at:Date.now()};phiLongCasts++;ready()}
   return oldCast.apply(this,arguments);
  };
  window.skillEventFx=function(target,skill){
   if(!enabled||Number(skill?.id)!==357)return oldProc.apply(this,arguments);
   const runtime=window.R,cast=arguments[3]||(lastCast&&Date.now()-lastCast.at<=2500?lastCast:window.H),s=sprites();
   if(!runtime||runtime.quiet||!Array.isArray(runtime.fx)||!s||!Number.isFinite(target?.x)||!Number.isFinite(target?.y)||!cast)return oldProc.apply(this,arguments);
   if(arguments[2]&&typeof window.addText==='function')window.addText(target.x,target.y-(target.r||0)-26,arguments[2],'#ffd76a',11);
   try{
    ready();
    const common={__longChienFx:true,__longChien315:true,t:0,wait:0,x:target.x,y:target.y};
    runtime.fx.push({...common,k:'boom',s:s.cast,life:s.cast.n*s.cast.ms/1000,__longChienBackground:true});
    runtime.fx.push({...common,k:'mis',s:s.fly,x1:target.x,y1:target.y,x2:target.x,y2:target.y-160,life:160/300,flipX:!Number.isFinite(cast.x)||target.x<=cast.x});
    procEffects++;
   }catch(error){errors++;console.warn('[Long Chien FX]',error)}
  };
  window.stepFx=function(event,dt){
   if(!event.__longChien315)return oldStep.apply(this,arguments);
   if(!ready()){event.wait+=dt;return event.wait<2}
   event.t+=dt;return event.t<event.life;
  };
  window.drawFx=function(event){
   if(!event.__longChien315)return oldDraw.apply(this,arguments);
   if(event.t<0||!ready())return false;
   const api=window.VLI_ADVANCED_SKILLS;
   if(event.k==='boom')return api.drawSprite(event.s,0,event.t,event.x,event.y,false,1.4);
   const ctx=window.CX,x=event.x,y=event.y-160*Math.min(1,event.t/event.life);
   ctx.save();ctx.translate(x,y);if(event.flipX)ctx.scale(-1,1);ctx.rotate(-Math.PI/2);ctx.translate(-x,-y);
   try{return api.drawSprite(event.s,12,event.t,x,y,true,1.4)}finally{ctx.restore()}
  };
  installed=true;return true;
 }
 window.VLI_LONG_CHIEN_FX={
  version:VERSION,status(){return {version:VERSION,installed,enabled,quality:'native',assetsReady:ready()?2:0,assetsTotal:2,phiLongCasts,procEffects,errors,mappedSkill:{parent:{h5:357,name:'Phi Long Tai Thien',preservedNativeProjectiles:4},palette:'Thoi Thang Luc Long native',proc:{name:'Long Chien Vu Da',visualSource:'Thoi Thang Luc Long 1073 / HTZ',castOrigin:'target-ground',headDirection:'ground-to-sky',headScale:1,headRotation:-90,spriteDirection:12,headFlipX:'target-left-of-caster'}}}},
  setEnabled(value){enabled=!!value;return enabled},
  setQuality(value){return value==='fit'||value==='native'?'native':false},
  async verifyImages(){const s=sprites();if(!s)return [];return Promise.all(Object.entries(s).map(([role,sprite])=>new Promise(resolve=>{const image=new Image(),size=SIZES[sprite.f];image.onload=()=>resolve({role,ok:image.naturalWidth===size[0]&&image.naturalHeight===size[1],width:image.naturalWidth,height:image.naturalHeight});image.onerror=()=>resolve({role,ok:false});image.src=sprite.f})))}
 };
 if(!install()){const timer=window.setInterval(()=>{if(install()||++attempts>120)window.clearInterval(timer)},250)}
})();
