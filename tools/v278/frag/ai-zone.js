    // v283: AI players live only inside the monster area (camera + 500 px PC / 250 px phone); those outside are
    // put in a pool and reused (placed again inside the area) before any new AI player is created.
    const zoned=!j.town&&!$.on;
    if(zoned){
      const t=performance.now();
      if(t-(j.__ai283T||0)<250)return;
      j.__ai283T=t;
      let inArea=0;
      if(field&&Array.isArray(field.slots))for(const slot of field.slots)if(__str280In(slot))inArea++;
      for(const enemy of enemies)if(!enemy.fieldSlot&&!enemy.dead&&enemy.hp>0&&!enemy.isPlayer&&__str280In(enemy))inArea++;
      j.aiDesired=Math.round(inArea*.1);
    }else j.aiDesired=Math.round(monsters*.1);
    if(!Ht.g||!Ht.g.ok||!Ht.g.gw||!Ht.g.gh){for(const ai of j.aiPlayers)__ai283Park(ai);j.aiPlayers=[];return}
    if(zoned)j.aiPlayers=j.aiPlayers.filter(ai=>{if(__str280In(ai))return true;__ai283Park(ai);return false;});
    const keep=j.aiDesired+(zoned&&j.aiDesired>0?1:0);
    let living=0;
    j.aiPlayers=j.aiPlayers.filter(ai=>{if(ai.dead||++living<=keep)return true;__ai283Park(ai);return false;});
    living=Math.min(living,keep);
    const reuse=(ai,x,y)=>{
      ai.x=ai.anchorX=ai.wanderX=x;ai.y=ai.anchorY=ai.wanderY=y;ai.dead=false;ai.deadT=0;
      ai.act="st";ai.actT=0;ai.atkT=aiRand(.3,2);ai.attackLockT=0;ai.attackDir=null;ai.move=null;
      ai.targetEnemy=null;ai.chasingTarget=null;ai.retreatingTarget=null;ai.wanderT=0;ai._pp=null;ai.__viewSleep=false;
      if(ai.incoming&&ai.incoming.clear)ai.incoming.clear();
      const lvl=Math.max(1,Math.round(I.lvl*aiRand(.5,1)));
      if(!(Math.abs((ai.lvl||0)-lvl)<=Math.max(3,I.lvl*.25)))try{
        const build=aiRecommendedBuild(ai.fac,lvl),scaled=aiSnapshotStats(aiStatsForFaction(ai.fac,build,lvl));
        ai.lvl=lvl;ai.P=scaled.stats;ai.attack=aiSkill(ai.fac,scaled.stats,scaled.factor,build);ai.sk=build.allocation;
        ai.maxMana=scaled.stats.mana;ai.max=Math.max(1,ai.P.life);
      }catch(error){}
      ai.hp=ai.max;ai.mana=ai.maxMana;__str280.aiReuse++;return ai;
    };
    while(living<j.aiDesired){
      const avoid=[{x:N.x,y:N.y},...j.aiPlayers];
      const point=zoned?__ai283Point(avoid):aiWalkPoint(null,null,null,avoid);
      if(!point)break;
      const [x,y]=point;
      if(!Number.isFinite(x)||!Number.isFinite(y))break;
      const pooled=j.aiPool&&j.aiPool.pop();
      const ai=pooled?reuse(pooled,x,y):aiSpawn(x,y);if(!ai)break;
      if(!pooled)__str280.aiNew++;
