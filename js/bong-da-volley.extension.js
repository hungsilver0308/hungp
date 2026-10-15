/* Bong Da Ac Cau: 36 radial staffs at Khang Long flight range. */
(()=>{
 const COUNT=36,emit=vf,strike=Zc;let volley=null;
 function plan(from,target,skill){
  const x=from.x,y=from.y-20,dx=target.x-x,dy=target.y-14-y,distance=Math.hypot(dx,dy);
  const radius=Number(Xe(w[128],'skill_attackradius',skill.L||1)?.[0])||448;
  const range=Math.min(650,Math.max(220,radius,distance-Math.min(50,distance*.75)+160));
  const angle=Math.atan2(dy,dx),fx=B.m[B.f[125].c||B.s[125]],speed=fx.spd||558;
  return {x,y,range,referenceRadius:radius,life:range/speed,routes:Array.from({length:COUNT},(_,i)=>{const a=angle+i*Math.PI*2/COUNT;return {x1:x,y1:y,x2:x+Math.cos(a)*range,y2:y+Math.sin(a)*range,dir:ff(Math.cos(a),Math.sin(a))}})};
 }
 vf=function(from,target,skill){
  if(Number(skill?.id)!==125)return emit.apply(this,arguments);
  if(volley?.emitted)return;
  if(volley)volley.emitted=true;
  mf(skill,from,target);
  if(j.quiet)return;
  const p=plan(from,volley?.primary||target,skill),fx=B.m[B.f[125].c||B.s[125]];
  for(const route of p.routes)j.fx.push({...route,k:'mis',s:fx.fly,hit:fx.hit,t:0,life:p.life,__bongDaVolley:true});
 };
 Zc=function(skill,targets,primary=targets[0]){
  if(Number(skill?.id)!==125)return strike.apply(this,arguments);
  const previous=volley;volley={primary,emitted:false};
  try{return strike.apply(this,arguments)}finally{volley=previous}
 };
 window.VLI_BONG_DA_VOLLEY={version:'216',count:COUNT,plan};
})();
