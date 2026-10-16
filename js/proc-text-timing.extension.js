/* Show proc names on the first rendered frame of their own effect. */
(()=>{
 const labels=new WeakMap();let drawing=null,installed=false;
 const stats={queued:0,shown:0,withoutFX:0};
 function didDraw(sprite,result){if(result&&drawing)for(const entry of drawing){const group=entry.group;if(group.shown||entry.sprite&&entry.sprite!==sprite)continue;group.shown=true;stats.shown++;rf(...group.args)}return result}
 function bind(event,group,sprite=null){if(!event)return;let entries=labels.get(event);if(!entries){entries=[];labels.set(event,entries)}entries.push({group,sprite})}
 function install(){
  if(installed)return true;
  if(!window.VLI_RUNTIME_PERF?.status().installed||!window.VLI_LONG_CHIEN_FX?.status().installed)return false;
  const stage=bf,draw=wf,spriteDraw=Sf;
  bf=function(target,skill,name){
   const start=j.fx.length,text=rf,captured=[];
   rf=function(...args){if(name&&args[2]===name){captured.push(args);return}return text.apply(this,args)};
   let result;try{result=stage.apply(this,arguments)}finally{rf=text}
   // These native proc paths emitted only the hit sheet and omitted their
   // corresponding animation at the target. Keep existing combat timing.
   if([302,353,355,328,380].includes(Number(skill?.id))&&!j.quiet){
    const sprite=B.m[B.f[skill.id]?.ev2c]?.fly,events=j.fx.slice(start);
    if(sprite&&events.length&&!events.some(event=>event.s===sprite))j.fx.push({k:'boom',s:sprite,x:target.x,y:target.y-14,t:Math.max(...events.map(event=>Number(event.t)||0)),life:xf(sprite),dir:ff(target.x-N.x,target.y-N.y)});
   }
   if(!captured.length)return result;
   const group={args:captured[0],shown:false};stats.queued++;
   // Kunlun's smoke is transferred to the original travelling wind, not
   // the temporary stage-two sprites removed by its impact correction.
   const wind=Number(skill?.id)===372?j.fx.find(event=>event.__kunlunWindTarget===target&&event.__kunlunSmoke):null;
   if(wind)bind(wind,group,wind.__kunlunSmoke.sprite);
   else {const events=j.fx.slice(start).filter(event=>event.s);for(const event of events)bind(event,group);if(!events.length)stats.withoutFX++}
   return result;
  };
  wf=function(event){const previous=drawing;drawing=labels.get(event)||null;try{return draw.apply(this,arguments)}finally{drawing=previous}};
  Sf=function(sprite){return didDraw(sprite,spriteDraw.apply(this,arguments))};
  installed=true;return true;
 }
 window.VLI_PROC_TEXT_TIMING={version:'239',didDraw,status:()=>({installed,...stats})};
 if(!install()){const timer=setInterval(()=>{if(install())clearInterval(timer)},50)}
})();
