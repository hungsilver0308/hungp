/* Complete Wudang attack FX and speed up Thien Dia Vo Cuc. */
(()=>{
 B.f[267].meleeFly=true;
 const emit=vf,stage=bf,SPEED=1.25;
 vf=function(from,target,skill){
  const start=j.fx.length,result=emit.apply(this,arguments);
  if(Number(skill?.id)===365)for(const event of j.fx.slice(start))if(event.s===B.m[173]?.fly){event.life/=SPEED;event.sp=(event.sp||1)*SPEED;event.__thienDiaFaster=true}
  return result;
 };
 bf=function(target,skill){
  const start=j.fx.length,result=stage.apply(this,arguments);
  if(Number(skill?.id)===368&&Number(skill.L)>=16&&!j.quiet){
   const effect=B.m[176],impact=j.fx.slice(start).find(e=>e.s===effect?.hit);
   if(effect?.fly&&impact)j.fx.push({k:'boom',s:effect.fly,x:target.x,y:target.y-14,t:impact.t,life:xf(effect.fly),dir:0,scale:impact.scale,__huyenNhat:true});
  }
  return result;
 };
 window.VLI_WUDANG_ATTACK_FX={version:'212',thienDiaSpeed:SPEED};
})();
