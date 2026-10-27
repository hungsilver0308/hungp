/* A manual press is one persistent cast intent, consumed only after a real cast. */
const __manual322Stats={queued:0,casts:0,retargets:0,cancelled:0};
function __manual322Cancel(reason='movement'){
 if(j.manualCast296){__manual322Stats.cancelled++;if(reason==='movement')j.manualMove322=true;}if(reason==='scene')j.manualMove322=false;
 j.manualCast296=null;j.manualLast322=reason;
}
function __manual296Visible(target){return !!(target&&!target.dead&&target.hp>0&&target.x>=V.x&&target.x<=V.x+M.w&&target.y>=V.y&&target.y<=V.y+M.h);}
function __manual322Nearest(order){
 const alive=Rc(),clock=order.clock||0;
 for(const [enemy,until]of order.failed)if(until<=clock||!alive.includes(enemy)||enemy.dead||enemy.hp<=0)order.failed.delete(enemy);
 return zc(alive.filter(enemy=>__manual296Visible(enemy)&&!order.failed.has(enemy)));
}
function __manual322Prepare(order,attack,target){
 if(!target)return;const dir=qf(target.x-N.x,target.y-N.y);
 if(order.warmDir===dir&&order.nextWarm>order.clock)return;order.warmDir=dir;order.nextWarm=order.clock+.1;
 // Do not short-circuit: character animation and the complete skill FX graph warm together.
 window.VLI_ADVANCED_SKILLS?.prepare?.(attack);
 window.VLI_ACTOR_STREAM?.attackReady?.(N,attack,dir);
 window.VLI_SKILL_TIMING?.prepareAttack?.(attack);
}
function __manual296Queue(id){
 if(j.deadT>0||!(j.life>0)||j.town||!id||j.P?.main?.id!==id)return false;
 j.manualMove322=false;X.target=null;j.pickTarget=null;j.moveTo=null;j.autoApproach296=null;j.autoPathWatch=null;
 const previous=j.manualCast296;
 if(previous?.id===id&&previous.map===Ht.key){__manual296Step(0);return true;}
 N._pp=null;N._pk=null;N._pr=0;
 const order=j.manualCast296={id,target:null,map:Ht.key,clock:0,failed:new Map};
 order.target=__manual322Nearest(order);__manual322Stats.queued++;j.manualLast322='pending';
 __manual296Step(0);return true;
}
function __manual296Step(dt){
 const order=j.manualCast296;if(!order){if(j.manualMove322){const [dx,dy]=R_();if(!dx&&!dy)j.manualMove322=false;}return false;}
 const [dx,dy]=R_();
 if(dx||dy){__manual322Cancel('movement');return false;}
 if(j.deadT>0||!(j.life>0)||j.town||order.map!==Ht.key){__manual322Cancel('scene');return false;}
 order.clock+=Math.max(0,dt);j.atkT=Math.max(0,(j.atkT||0)-dt);
 const attack=j.P?.main;if(!attack||attack.id!==order.id){order.wait='skill';return true;}
 if(!__manual296Visible(order.target)||!Rc().includes(order.target)){
  const previous=order.target;order.target=__manual322Nearest(order);order.watch=null;
  if(previous&&order.target!==previous)__manual322Stats.retargets++;
 }
 const target=order.target;if(!target){order.wait='target';return true;}
 __manual322Prepare(order,attack,target);
 const distance=Math.hypot(target.x-N.x,target.y-N.y),reach=Math.max(0,attack.rad)+(attack.rangeScale296<1?0:target.r||0);
 if(distance>reach){
  order.wait='approach';if(!(dt>0))return true;
  const moved=on(N,target.x,target.y,Math.min(distance-Math.max(0,reach-6),150*(j.P.speed||1)*dt));
  if(!order.watch||Math.hypot(N.x-order.watch.x,N.y-order.watch.y)>=2)order.watch={x:N.x,y:N.y,stuck:0,failures:0};
  else{order.watch.stuck+=dt;if(moved===false)order.watch.failures++;}
  if(order.watch.stuck>=1.2||order.watch.failures>=2){
   order.failed.set(target,order.clock+.75);order.target=__manual322Nearest(order);order.watch=null;N._pp=null;N._pk=null;N._pr=0;__manual322Stats.retargets++;
  }
  return true;
 }
 if(j.atkT>0){order.wait='cooldown';return true;}
 const before=j.castSerial322||0;order.wait='ready';j.atkT=el(true,target);
 if((j.castSerial322||0)!==before){if(j.manualCast296===order)j.manualCast296=null;j.manualLast322='cast';__manual322Stats.casts++;}
 return true;
}
window.VLI_MANUAL_CAST={version:'322',queue:__manual296Queue,step:__manual296Step,status:()=>({pending:!!j.manualCast296,id:j.manualCast296?.id||null,targetId:j.manualCast296?.target?.id??null,wait:j.manualCast296?.wait||null,last:j.manualLast322||null,serial:j.castSerial322||0,...__manual322Stats})};
