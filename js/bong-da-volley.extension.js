/* Bong Da Ac Cau: 24 radial staffs at Khang Long flight range. */
(()=>{
 const COUNT=24,emit=vf,strike=Zc;let volley=null,damageHits=0;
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
  for(const route of p.routes)j.fx.push({...route,k:'mis',s:fx.fly,t:0,life:p.life,__bongDaVolley:true,__bongDaAttack:volley?.attack,__bongDaOffense:volley?.offense,__bongDaSource:volley?.source});
 };
 Zc=function(skill,targets,primary=targets[0]){
  if(Number(skill?.id)!==125)return strike.apply(this,arguments);
  if(j.quiet||!primary)return strike.apply(this,arguments);
  const previous=volley;volley={primary,emitted:false,attack:Kc(skill),offense:qc(),source:j.aiCastSource};
  volley.attack.strikes=1;
  try{return vf(N,primary,skill)}finally{volley=previous}
 };

 const step=Cf;
 function collision(x1,y1,x2,y2){
  const dx=x2-x1,dy=y2-y1,a=dx*dx+dy*dy;let first=null;
  for(const enemy of window.VLI_RUNTIME_PERF?.collisionCandidates(x1,y1,x2,y2)||j.enemies||[]){
   if(!enemy||enemy.dead||!(enemy.hp>0)||enemy.isPlayer)continue;
   const ox=x1-enemy.x,oy=y1-(enemy.y-14),radius=(enemy.r||16)+12,c=ox*ox+oy*oy-radius*radius;
   let at=0;
   if(c>0){if(a<1e-12)continue;const b=2*(ox*dx+oy*dy),d=b*b-4*a*c;if(d<0)continue;at=(-b-Math.sqrt(d))/(2*a);if(at<0||at>1)continue;}
   if(!first||at<first.at||at===first.at&&enemy.__vliGridOrder<first.enemy.__vliGridOrder)first={enemy,at};
  }
  return first;
 }
 Cf=function(event,dt){
  if(!event.__bongDaVolley||event.k!=='mis')return step.apply(this,arguments);
  const before=event.t,life=event.life,point=time=>{const f=Math.max(0,Math.min(1,time/life));return {x:event.x1+(event.x2-event.x1)*f,y:event.y1+(event.y2-event.y1)*f}};
  const start=point(before),alive=step.apply(this,arguments);
  if(event.t<0)return alive;
  const end=point(event.t),hit=collision(start.x,start.y,end.x,end.y);
  if(!hit)return alive;
  if(event.__bongDaAttack){Jc({attack:event.__bongDaAttack,target:hit.enemy,P:event.__bongDaOffense,source:event.__bongDaSource});damageHits++;}
  const sprite=B.m[B.f[125].c||B.s[125]].hit,travelStart=Math.max(0,before),travelEnd=Math.min(life,event.t),hitTime=travelStart+(travelEnd-travelStart)*hit.at,remainder=Math.max(0,event.t-hitTime);
  Object.assign(event,{k:'boom',s:sprite,hit:null,x:hit.enemy.x,y:hit.enemy.y-14,t:remainder,life:xf(sprite),sp:1,dir:0,__bongDaImpact:true});
  return event.t<event.life;
 };
 window.VLI_BONG_DA_VOLLEY={version:'225',count:COUNT,plan,status:()=>({version:'225',collisionDamage:true,damageHits})};
})();
