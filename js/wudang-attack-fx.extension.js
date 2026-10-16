/* Complete Wudang attack FX at original animation speed. */
(()=>{
 B.f[267].meleeFly=true;
 const stage=bf,SPEED=1;
 bf=function(target,skill){
  const start=j.fx.length,result=stage.apply(this,arguments);
  if(Number(skill?.id)===368&&Number(skill.L)>=16&&!j.quiet){
   const effect=B.m[176],impact=j.fx.slice(start).find(e=>e.s===effect?.hit);
   if(effect?.fly&&impact)j.fx.push({k:'boom',s:effect.fly,x:target.x,y:target.y-14,t:impact.t,life:xf(effect.fly),dir:0,scale:impact.scale,__huyenNhat:true});
  }
  return result;
 };
 window.VLI_WUDANG_ATTACK_FX={version:'240',thienDiaSpeed:SPEED};
})();
