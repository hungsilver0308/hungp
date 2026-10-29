function advancedDamage310(){const state=j?.advanced120310;return state?.owner===I&&state.id===710&&state.until>Pl()?1+(advancedValues310(710)?.damagePct||0)/100:1}
(()=>{
 function state(){const id=advancedPassive310(),key=I.fac+':'+id+':'+(I.sk?.[id]||0);let value=j.advanced120310;if(!value||value.owner!==I||value.key!==key)value=j.advanced120310={owner:I,key,id,cd:0,until:0,shield:0,kind:'',procCd:0};return value}
 function active(value=state()){return value.until>Pl()}
 function immune(){const value=state();return active(value)&&(value.kind==='hide'||value.kind==='immune')}
 function announce(id){if(!j.quiet)window.VLI_ADVANCED_SKILLS?.emitPassive(id,N);if(!j.quiet)rf(N.x,N.y-62,w[id].n,'#bdefff',12)}
 function tick(dt){const value=state(),v=advancedValues310(value.id),clock=Pl();
  for(const enemy of j.enemies||[]){const effect=enemy.__advancedRes310;if(effect&&effect.until<=clock){enemy.res.phys+=effect.phys;enemy.res.fire+=effect.fire;delete enemy.__advancedRes310}}
  if(value.until>0&&value.until<=clock){value.until=0;value.shield=0;value.kind='';j.dirty=true}
  if(!v||!j.P||j.town||j.deadT>0||j.life<=0){if(value.until){value.until=0;value.shield=0;value.kind='';j.dirty=true}return}
  if(clock<value.cd||active(value))return;
  const id=value.id,life=j.life/j.P.life*100;let kind='';
  if(id===710&&(j.enemies||[]).some(e=>!e.dead&&e.hp>0&&Math.hypot(e.x-N.x,e.y-N.y)<=__supportRange339(v.triggerRadius)))kind='ghost';
  if(id===713&&life<v.triggerLifePct)kind='hide';
  if(id===716&&life<v.triggerLifePct){kind='immune';N.poisonT=N.coldT=N.burnT=0}
  if(id===717&&life<v.triggerLifePct){kind='shield';value.shield=j.P.life*v.shieldLifePct/100}
  const nearby=id===715?(j.enemies||[]).filter(e=>!e.dead&&e.hp>0&&Math.hypot(e.x-N.x,e.y-N.y)<=__supportRange339(v.triggerRadius)).length:0;
  if(id===715&&(nearby>=v.triggerEnemies||life<v.triggerLifePct&&nearby>=1)){
   kind='fear';for(const enemy of j.enemies||[])if(!enemy.dead&&!enemy.wb&&!enemy.wb2&&enemy.hp>0&&Math.hypot(enemy.x-N.x,enemy.y-N.y)<=__supportRange339(v.effectRadius))enemy.stun=Math.max(enemy.stun||0,v.durationSeconds);
  }
  if(kind){value.kind=kind;value.until=clock+v.durationSeconds;value.cd=clock+v.cooldownSeconds;j.dirty=true;announce(id)}
 }
 const oldTick=Xl,oldEnemy=Ec,oldAbsorb=Dc,oldHit=Tc,oldCalc=Er,oldBoss=typeof rl==='function'?rl:null;
 Xl=function(dt){const result=oldTick.apply(this,arguments);tick(dt);return result};
 Ec=function(enemy){const value=state();if(immune())return;
  const dodge=value.id===710?advancedValues310(710):null;if(dodge&&Math.random()*100<dodge.dodgePct){const dx=N.x-enemy.x,dy=N.y-enemy.y,len=Math.hypot(dx,dy)||1,[x,y]=Yt(N.x+dx/len*dodge.dodgeStep,N.y+dy/len*dodge.dodgeStep);if(Qt(N.x,N.y,x,y)){N.x=x;N.y=y}if(!j.quiet)rf(N.x,N.y-35,'Mê Ảnh','#bfe8ff',11);return}
  return oldEnemy.apply(this,arguments);
 };
 if(oldBoss)rl=function(){if(immune())return;return oldBoss.apply(this,arguments)};
 Dc=function(damage){const value=state();if(active(value)&&value.shield>0){const absorbed=Math.min(damage,value.shield);value.shield-=absorbed;damage-=absorbed;if(absorbed>0&&!j.quiet)rf(N.x-12,N.y-48,'🛡 '+d(absorbed),'#bdefff',11)}return oldAbsorb.call(this,damage)};
 Tc=function(attack,target,offense,caster){const hp=target.hp,poisonBefore=Math.max(0,target.poison||0)*(target.poisonDmg||0),result=oldHit.apply(this,arguments),damage=Math.max(0,hp-target.hp)+Math.max(0,Math.max(0,target.poison||0)*(target.poisonDmg||0)-poisonBefore);if(caster||offense?.caster||!damage||target.dead||target.hp<=0)return result;
  const value=state(),v=advancedValues310(value.id);if(!v||![711,714].includes(value.id)||value.procCd>Pl()||Math.random()*100>=v.chancePct)return result;
  if(value.id===714&&target.__advancedRes310)return result;
  value.procCd=Pl()+v.cooldownSeconds;
  if(value.id===711){const remaining=Math.max(0,target.poison||0)*(target.poisonDmg||0);target.poisonDmg=(remaining+damage*v.poisonDamagePct/100)/v.poisonSeconds;target.poison=v.poisonSeconds;}
  if(value.id===714&&!target.__advancedRes310){target.__advancedRes310={phys:v.reducePhysResPct,fire:v.reduceFireResPct,until:Pl()+v.durationSeconds};target.res.phys-=v.reducePhysResPct;target.res.fire-=v.reduceFireResPct}
  announce(value.id);return result;
 };
 Er=function(){const result=oldCalc.apply(this,arguments),value=j.advanced120310;if(value?.owner===I&&value.id===717&&active(value))result.speed*=1+(advancedValues310(717)?.speedPct||0)/100;return result};
 const oldHero=Ep;Ep=function(){const value=state();
  if(value.id===710&&active(value)&&value.kind==='ghost'){const echo=[...arguments];echo[4]+=(N.face<0?28:-28);echo[5]-=4;echo[7]=(echo[7]??1)*.4;oldHero.apply(this,echo)}
  const hide=value.id===713&&active(value);if(!hide)return oldHero.apply(this,arguments);
  // v351: a canvas CSS filter forces an offscreen layer for every hero draw (Thúy Yên dropped to ~30 fps); the hero alpha argument looks the same.
  const faded=[...arguments];faded[7]=(faded[7]??1)*.35;return oldHero.apply(this,faded)
 };
 window.VLI_ADVANCED_PASSIVES={state,tick,immune,values:advancedValues310};if(I?.fac)j.dirty=true;
})();


