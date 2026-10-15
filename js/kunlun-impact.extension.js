/* Kun Lun: wind smoke only at impact; Binh Dia explosion +20%. */
(()=>{
 const winds=new WeakMap(),emit=vf,stage=bf,step=Cf;
 vf=function(from,target,skill){
  const start=j.fx.length,result=emit.apply(this,arguments);
  if(Number(skill?.id)===372){
   const wind=j.fx.slice(start).find(e=>e.k==='mis'&&e.s===B.m[178]?.fly);
   if(wind){wind.__kunlunWindTarget=target;winds.set(target,wind)}
  }
  return result;
 };
 bf=function(target,skill){
  const start=j.fx.length,result=stage.apply(this,arguments),id=Number(skill?.id);
  if(id===372){
   const smoke=B.m[179]?.fly,added=j.fx.slice(start),template=added.find(e=>e.k==='boom'&&e.s===smoke);
   j.fx.splice(start,j.fx.length-start,...added.filter(e=>e.s!==smoke));
   const wind=winds.get(target);
   if(template&&wind&&j.fx.includes(wind)&&!wind.__kunlunSmokeApplied)wind.__kunlunSmoke={nativeHit:wind.hit,sprite:smoke,scale:template.scale,scaleX:template.scaleX,scaleY:template.scaleY};
  }else if(id===375){
   for(const event of j.fx.slice(start))if(event.k==='boom'&&event.s===B.m[160]?.hit){event.scale=(event.scale??sf)*1.2;event.__binhDiaExplosion=true}
  }
  return result;
 };
 Cf=function(event,dt){
  const wasImpact=event.k==='boom',pending=event.__kunlunSmoke,owner=event.__kunlunWindTarget;
  if(pending&&event.k==='mis')event.hit=owner&&!owner.dead&&owner.hp>0&&j.enemies.includes(owner)?pending.sprite:pending.nativeHit;
  const alive=step.apply(this,arguments),smoke=event.__kunlunSmoke,target=event.__kunlunWindTarget;
  if(alive&&smoke&&event.k==='boom'){
   delete event.__kunlunSmoke;
   if(target&&!target.dead&&target.hp>0&&j.enemies.includes(target)){
    Object.assign(event,{t:wasImpact?0:event.t,s:smoke.sprite,life:xf(smoke.sprite),sp:1,dir:0,x:target.x,y:target.y-14,scale:smoke.scale,scaleX:smoke.scaleX,scaleY:smoke.scaleY,__kunlunSmokeApplied:true});
   }
  }
  return alive;
 };
 window.VLI_KUNLUN_IMPACT={version:'210',explosionScale:1.2};
})();
