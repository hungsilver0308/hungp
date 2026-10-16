/* Improve proven-compatible visual assets without changing skill metadata. */
(()=>{
 'use strict';
 const RULES=__GRAPHICS_HQ_RULES__,lookup=new Map(),resolved=new WeakMap();let installed=false,draws=0,fallbacks=0;
 const signature=s=>[s.f,s.n,s.d||1,s.w,s.h,s.cols||s.n].join('|');
 for(const rule of RULES)lookup.set(signature(rule.a),rule);
 function resolve(sprite){
  let old=resolved.get(sprite);if(old&&old.f===sprite.f&&old.n===sprite.n&&old.d===sprite.d&&old.w===sprite.w&&old.h===sprite.h&&old.cols===sprite.cols)return old.rule;
  const rule=lookup.get(signature(sprite));resolved.set(sprite,{f:sprite.f,n:sprite.n,d:sprite.d,w:sprite.w,h:sprite.h,cols:sprite.cols,rule});return rule;
 }
 function rect(sprite,dir,time,x,y,loop,scale=sf,scaleX=1,scaleY=1){
  const rule=resolve(sprite);if(!rule)return null;
  const raw=rule.b;let frame=Math.max(0,Math.floor(time*1000/sprite.ms));frame=loop?frame%sprite.n:Math.min(sprite.n-1,frame);
  const direction=sprite.d>1?Math.round(dir*sprite.d/16)%sprite.d:0,cols=raw.cols||raw.n,v=sprite.renderScale||1;
  return {rule,frame,direction,sx:frame%cols*raw.w,sy:(Math.floor(frame/cols)+direction)*raw.h,sw:raw.w,sh:raw.h,dx:x-sprite.ax*scale*scaleX*v,dy:y-sprite.ay*scale*scaleY*v,dw:sprite.w*scale*scaleX*v,dh:sprite.h*scale*scaleY*v};
 }
 function visible(r){
  const m=R.getTransform(),x=m.a*r.dx+m.c*r.dy+m.e,y=m.b*r.dx+m.d*r.dy+m.f,ax=m.a*r.dw,ay=m.b*r.dw,bx=m.c*r.dh,by=m.d*r.dh;
  const pad=160*Math.max(Math.hypot(m.a,m.b),Math.hypot(m.c,m.d));
  return x+Math.max(0,ax)+Math.max(0,bx)>=-pad&&x+Math.min(0,ax)+Math.min(0,bx)<=R.canvas.width+pad&&y+Math.max(0,ay)+Math.max(0,by)>=-pad&&y+Math.min(0,ay)+Math.min(0,by)<=R.canvas.height+pad;
 }
 function install(){
  if(installed)return true;if(!window.VLI_MONSTER_HQ?.status().installed||!window.VLI_TEN_FACTIONS_NATIVE?.status().installed)return false;
  const native=Sf;
  Sf=function(sprite,dir,time,x,y,loop,scale=sf,scaleX=1,scaleY=1){
   if(!sprite)return native.apply(this,arguments);const r=rect(sprite,dir,time,x,y,loop,scale,scaleX,scaleY);
   if(!r)return native.apply(this,arguments);
   if(!visible(r))return false;
   const image=window.VLI_MONSTER_HQ.residentImage(r.rule.path,r.rule.width,r.rule.height,x,y,true);
   if(!image){fallbacks++;return native.apply(this,arguments)}
   const quality=R.imageSmoothingQuality;
   try{if(R.imageSmoothingEnabled)R.imageSmoothingQuality='high';R.drawImage(image,r.sx,r.sy,r.sw,r.sh,r.dx,r.dy,r.dw,r.dh);draws++;window.VLI_PROC_TEXT_TIMING?.didDraw(sprite,true);return true}
   finally{R.imageSmoothingQuality=quality}
  };
  installed=true;return true;
 }
 window.VLI_GRAPHICS_HQ={version:'251',rect,visible,rules:RULES,status:()=>({installed,effectRules:RULES.length,draws,fallbacks,sharedResidency:true})};
 if(!install()){const timer=setInterval(()=>{if(install())clearInterval(timer)},50)}
})();
