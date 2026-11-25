/* Ephemeral NPC players, concatenated into the game bundle so they share its
   simulation, skill, equipment and JX render scopes. */
(()=>{
  const aiRand=(min,max)=>min+Math.random()*(max-min);
  const aiPick=items=>items&&items.length?items[Math.floor(Math.random()*items.length)]:null;
  const aiNames={m:["Hàn Nhất Kiếm","Lăng Thiên","Mạc Thanh Phong","Dương Hạo Nhiên","Bạch Vân Phi","Tần Tiểu Long","Khúc Lăng","Phương Trực","Lục Thiếu Du","Cổ Nhạn Hành","Ngô Phi Ưng","Đoàn Chính Hạo","Thạch Phá Thiên","Cung Bất Bại","Viên Thừa Chí","Liễu Tàn Dương","Tô Cẩm Bằng","Bùi Văn Khải","Âu Dương Phong Lôi","Triệu Huyền Cơ"],f:["Liễu Như Yên","Tố Tâm","Hạ Băng Nhi","Mộ Dung Tuyết","Lam Nguyệt","Diệp Thanh Thanh","Thu Ngưng","Vân Tịch","Đàm Nguyệt Hoa","Tiểu Điệp","Chu Tử Nhi","Bạch Mai Hương","Lục Y Y","Phượng Linh","Nhược Thủy","Tử Vân Hi","Kiều Diễm Ngọc","Hồ Điệp Lan","Tuyết Lăng Ba","Trúc Thanh Âm"]};
  const aiNoScale=new Set(["series","seriesSkill"]);
  const aiNeutralOne=new Set(["dmgMul","physStat","spellW","bossDmg","dropMul","speed","aspd","aspdPhys","aspdSpell"]);
  function aiScale(value,factor,key=""){
    if(typeof value==="number")return aiNoScale.has(key)?value:aiNeutralOne.has(key)?1+(value-1)*factor:value*factor;
    if(Array.isArray(value))return value.map(item=>aiScale(item,factor,key));
    if(value&&typeof value==="object"){
      const out={};
      for(const [k,v] of Object.entries(value))out[k]=aiScale(v,factor,k);
      return out;
    }
    return value;
  }
  function aiSnapshotStats(base=null){
    const source=base||j.P||{};
    const factor=aiRand(.5,1);
    const out={};
    for(const [key,value] of Object.entries(source)){
      if(["A","actives","basic","main"].includes(key))continue;
      out[key]=aiScale(value,factor,key);
    }
    out.life=Math.max(1,out.life||source.life||1);
    out.mana=Math.max(0,out.mana||0);
    out.speed=Math.max(.25,out.speed||.5);
    out.aspd=Math.max(.5,out.aspd||.5);
    out.aspdPhys=Math.max(.5,out.aspdPhys||out.aspd);
    out.aspdSpell=Math.max(.5,out.aspdSpell||out.aspd*.9);
    out.res||={}; out.add||={}; out.enh||={}; out.statusRes||={}; out.resIgnore||={};
    return {stats:out,factor};
  }
  // Choose once per spawn: equal chance per unlocked attack tier, then per skill.
  function aiChooseAttack314(attacks){
    const tiers=new Map();
    for(const skill of attacks){let group=tiers.get(skill.req);if(!group)tiers.set(skill.req,group=[]);group.push(skill);}
    return aiPick(aiPick([...tiers.values()]))||null;
  }
  function aiRecommendedBuild(fac,level){
    const old={lvl:I.lvl,skPts:I.skPts};
    try{
      I.lvl=level;
      const faction=C[fac],all=(faction&&faction.skills||[]).map(id=>w[id]).filter(skill=>skill&&skill.req<=level);
      const attacks=all.filter(skill=>Qe(skill)&&Al(skill)==="attack").sort((a,b)=>a.req-b.req||a.id-b.id);
      const main=aiChooseAttack314(attacks),learned=Object.values(I.sk||{}).reduce((sum,n)=>sum+(Number(n)||0),0);
      const playerBudget=learned+Math.max(0,Number(I.skPts)||0),levelRatio=level/Math.max(1,old.lvl);
      const budget=Math.max(all.length,Math.floor(playerBudget*levelRatio)),allocation={};
      for(const skill of all)if(skill!==main&&(Al(skill)==="passive"||Qe(skill)&&Al(skill)==="attack"))allocation[skill.id]=1;
      if(main)allocation[main.id]=Math.max(1,Math.min(_i(main),budget-Object.keys(allocation).length));
      return {allocation,main,attacks};
    }finally{I.lvl=old.lvl;I.skPts=old.skPts}
  }
  function aiStatsForFaction(fac,build,level){
    // Use the player's effective stats, then apply the NPC strength roll once.
    // Rebuilding at the NPC level also replaces player passives and gear checks.
    const source=j.P||Er(I.eq);
    return {...source,series:C[fac]?.series??source.series};
  }
  function aiPlayerWalkSpeed(){
    const oldRide=I.ride;
    try{I.ride=false;const stats=Er(I.eq);return Math.max(.25,Number(stats.speedFoot||stats.speed)||Number(j.P&&j.P.speed)||1)}
    catch{return Math.max(.25,Number(j.P&&j.P.speed)||1)}
    finally{I.ride=oldRide}
  }
  function aiHorseSpeed(avatar,fac,build){
    const old={fac:I.fac,sk:I.sk,eq:I.eq,ride:I.ride,lvl:I.lvl};
    try{I.fac=fac;I.sk=build.allocation;I.eq=avatar.eq;I.ride=true;I.lvl=Math.max(I.lvl,Number(((avatar.eq.horse.req||[]).find(([key])=>key===36)||[])[1])||1);const stats=Er({horse:avatar.eq.horse});return Math.max(.25,Number(stats.speed)||1)}
    catch{return Math.max(.25,Number(j.P&&j.P.speed)||1)}
    finally{I.fac=old.fac;I.sk=old.sk;I.eq=old.eq;I.ride=old.ride;I.lvl=old.lvl}
  }
  function aiRandomGoldSet(fac,sex){
    const faction=C[fac],doll=window.JDOLL;
    if(!faction||!doll||!doll.gold||!i.sets||!i.sets.gold)return null;
    const requirement=(item,id)=>((item.req||[]).find(([key])=>key===id)||[])[1]??-1;
    const groups=new Map();
    for(const item of i.sets.gold){
      if(!item.grp||requirement(item,39)!==faction.id||
        requirement(item,37)>=0&&requirement(item,37)!==faction.series||
        requirement(item,38)>=0&&requirement(item,38)!==sex)continue;
      const loaded=doll.gold[item.n];
      if(!loaded||loaded[0]!==item.d)continue;
      const group=groups.get(item.grp)||[];
      group.push(item);groups.set(item.grp,group);
    }
    const sets=[...groups.values()].map(items=>{
      const best=predicate=>items.filter(predicate).sort((a,b)=>requirement(b,36)-requirement(a,36))[0]||null;
      const helm=best(item=>item.d===7),armor=best(item=>item.d===2),weapon=best(item=>item.d===0||item.d===1);
      return helm&&armor&&weapon?{helm,armor,weapon}:null;
    }).filter(Boolean);
    const selected=aiPick(sets);
    return selected?Object.fromEntries(Object.entries(selected).map(([slot,item])=>[slot,{d:item.d,k:item.k,lvl:item.lvl,n:item.n}])):null;
  }
  function aiRandomHorse(sex){
    const horses=i&&i.items&&i.items[10]&&i.items[10].list||[];
    const groups=new Map();
    for(const horse of horses){
      if(!horse||!Number.isFinite(Number(horse.k))||!Number.isFinite(Number(horse.lvl)))continue;
      const requiredSex=((horse.req||[]).find(([key])=>key===38)||[])[1]??-1;
      if(requiredSex>=0&&requiredSex!==sex)continue;
      const key=`${String(horse.n||"").replace(/\s+\d+$/," ").trim().normalize("NFC").toLowerCase()}|${horse.k}`;
      const list=groups.get(key)||[];list.push(horse);groups.set(key,list);
    }
    const variants=aiPick([...groups.values()]);
    if(!variants)return null;
    const template=variants.sort((a,b)=>Number(b.lvl)-Number(a.lvl))[0];
    const oldSex=I.sex;
    try{I.sex=sex;return Ki(10,template.k,template.lvl,0)||null}
    catch{return null}
    finally{I.sex=oldSex}
  }
  function aiEquipment(fac,sex,mounted){
    const base=p_(fac,sex), eq={...(base&&base.eq||{})};
    const randomSet=aiRandomGoldSet(fac,sex);
    if(randomSet)Object.assign(eq,randomSet);
    const playerEq=I.eq||{};
    for(const slot of ["helm","armor","weapon"]){
      const own=playerEq[slot];
      const expected=slot==="helm"?7:slot==="armor"?2:null;
      if(own&&(!Number.isFinite(expected)||own.d===expected)&&Math.random()<.35)eq[slot]={...own};
    }
    if(mounted){const horse=aiRandomHorse(sex);if(horse)eq.horse=horse;else delete eq.horse}
    else delete eq.horse;
    return {fac,factionKey:fac,sex,__noShadow:true,eq};
  }
  function aiJx(avatar,mounted){
    if(!nm||!nm.tabs)return null;
    const old={fac:I.fac,sex:I.sex,eq:I.eq,ride:I.ride,jx:j.jx,for:j.jxHorseFallbackFor,row:j.jxHorseFallbackRow};
    try{
      I.fac=avatar.fac; I.sex=avatar.sex; I.eq=avatar.eq; I.ride=!!mounted;
      const conf=gm();
      if(!conf)return null;
      if(!mounted){
        const walkConf={...conf,rows:{...conf.rows,horse:-1},ride:0,key:`ai:${avatar.fac}:${avatar.sex}:walk`};
        typeof Sm==="function"&&Sm(walkConf);
        return walkConf;
      }
      const tabs=nm.tabs[conf.sx]&&nm.tabs[conf.sx]["马中"]||{};
      const pool=Object.keys(tabs).map(Number).filter(row=>Number.isInteger(row)&&jxHorseRowReady(conf.sx,row));
      if(!pool.length)return null;
      const exact=typeof jxHorseExact==="function"?jxHorseExact(avatar.eq.horse):-1;
      const row=exact>=0&&pool.includes(exact)?exact:aiPick(pool);
      const mountedConf={...conf,rows:{...conf.rows,horse:row},ride:1,key:`ai:${avatar.fac}:${avatar.sex}:${row}:${Math.random()}`};
      typeof Sm==="function"&&Sm(mountedConf);
      return mountedConf;
    }finally{
      I.fac=old.fac; I.sex=old.sex; I.eq=old.eq; I.ride=old.ride;
      j.jx=old.jx; j.jxHorseFallbackFor=old.for; j.jxHorseFallbackRow=old.row;
    }
  }
  function aiSkill(fac,stats,factor,build){
    const eligible=build.attacks;
    if(!eligible.length)return Kr(stats);
    const chosen=build.main||aiChooseAttack314(eligible);
    const chosenLevel=Math.max(1,Math.min(_i(chosen),build.allocation[chosen.id]||1));
    const attack=Wr(stats,chosen,chosenLevel),playerDps=Number(j.P&&j.P.main&&j.P.main.dps)||0;
    if(playerDps>0&&attack.dps>0){
      const targetDps=playerDps*factor,scale=targetDps/attack.dps;
      attack.parts=Object.fromEntries(Object.entries(attack.parts||{}).map(([type,value])=>[type,value*scale]));
      attack.tot*=scale;attack.dps=targetDps;attack.castBudget437>0&&(attack.castBudget437*=scale);
    }
    return attack;
  }
  function aiSpawn(x=null,y=null){
    if(!Number.isFinite(x)||!Number.isFinite(y))return null;
    const factions=Ue.map(f=>f.key).filter(f=>C[f]&&C[f].skills&&C[f].skills.length);
    const fac=aiPick(factions)||I.fac;
    const allowed=fac==="shaolin"||fac==="tianwang"?[0]:["emei","cuiyan"].includes(fac)?[1]:[0,1];
    const sex=aiPick(allowed),name=aiPick(aiNames[sex?"f":"m"])||"Lữ Khách";
    const lvl=Math.max(1,Math.round(I.lvl*aiRand(.5,1))),build=aiRecommendedBuild(fac,lvl);
    const scaled=aiSnapshotStats(aiStatsForFaction(fac,build,lvl));
    const attack=aiSkill(fac,scaled.stats,scaled.factor,build);
    const wantsMount=!(attack&&attack.id&&window.__HL730&&window.__HL730.has(+attack.id))/* v731: ride only when the main skill can be used on horseback (was random) */,avatar=aiEquipment(fac,sex,wantsMount),mounted=wantsMount&&!!avatar.eq.horse;
    avatar.__anim734=typeof __anim734==="function"?__anim734(attack):attack&&attack.useAR?9:11;avatar.__mag733=avatar.__anim734===11;/* v734: pose from the attack's CharAnimId */
    const fallback=x===null||y===null?aiWalkPoint(null,null,null,[{x:N.x,y:N.y},...(j.aiPlayers||[])]):null;
    const spawnX=x??fallback[0],spawnY=y??fallback[1];
    const model={id:`${Date.now()}-${Math.random().toString(36).slice(2)}`,fac,sex,name,lvl,
      x:spawnX,y:spawnY,anchorX:spawnX,anchorY:spawnY,hp:scaled.stats.life,max:scaled.stats.life,
      mana:scaled.stats.mana,maxMana:scaled.stats.mana,P:scaled.stats,attack,sk:build.allocation,avatar,
      jx:typeof window!=="undefined"&&window.VLI_VIEWPORT_BUDGET&&!window.VLI_VIEWPORT_BUDGET.inCamera(spawnX,spawnY)?null:aiJx(avatar,mounted),mounted,mountRow:null,act:"st",actT:0,dir:0,atkT:aiRand(.3,2),
      walkSpeed:aiPlayerWalkSpeed()*aiRand(.8,1),horseSpeed:mounted?aiHorseSpeed(avatar,fac,build):1,
      incoming:new Map(),targetEnemy:null,chasingTarget:null,retreatingTarget:null,attackLockT:0,dead:false,deadT:0,wanderT:0,wanderX:0,wanderY:0,respawn:true,
      animKey:(a.hero[fac]||{}).anim,scale:aiRand(.92,1.04)};
    model.max=Math.max(1,model.P.life);
    model.hp=model.max;
    return model;
  }
  function aiWalkPoint(cx=null,cy=null,radius=null,avoid=[]){
    const grid=Ht.g;
    if(!grid||!grid.ok||!grid.gw||!grid.gh||!grid.cw||!grid.ch)return null;
    const minX=grid?grid.cw:D.pad+40,maxX=grid?Math.min(D.w-D.pad,grid.gw*grid.cw):D.w-D.pad;
    const minY=grid?grid.ch:D.pad+50,maxY=grid?Math.min(D.h-D.pad,grid.gh*grid.ch):D.h-D.pad;
    const local=Number.isFinite(cx)&&Number.isFinite(cy);
    for(let attempt=0;attempt<(local?100:400);attempt++){
      const spreadX=radius??Math.max(90,Math.min(230,(M&&M.w||400)*.46));
      const spreadY=radius===null?Math.max(100,Math.min(280,(M&&M.h||520)*.46)):radius*.62;
      const x=local?cx+aiRand(-spreadX,spreadX):aiRand(minX+4,maxX-4);
      const y=local?cy+aiRand(-spreadY,spreadY):aiRand(minY+4,maxY-4);
      if(x<minX||x>maxX||y<minY||y>maxY||!Jt(x,y))continue;
      if(avoid.some(point=>Math.hypot(point.x-x,point.y-y)<52))continue;
      return [x,y];
    }
    if(local)return null;
    const candidates=[];
    const stepX=grid?grid.cw:48,stepY=grid?grid.ch:48;
    for(let x=minX+stepX/2;x<maxX;x+=stepX)for(let y=minY+stepY/2;y<maxY;y+=stepY){
      if(Jt(x,y)&&!avoid.some(point=>Math.hypot(point.x-x,point.y-y)<52))candidates.push([x,y]);
    }
    return aiPick(candidates);
  }
  function aiEnsurePopulation(){
    const key=`${j.zone??""}|${j.town?1:0}|${j.field&&j.field.id||""}|${j.tk?1:0}|${j.dg?1:0}|${Ht.key??""}`;
    if(j.aiZone!==key){j.aiZone=key;j.aiPlayers=[];j.aiDesired=10+Math.floor(Math.random()*11);}
    j.aiPlayers||=[];
    if(!Ht.g||!Ht.g.ok||!Ht.g.gw||!Ht.g.gh){j.aiPlayers=[];return}
    let living=j.aiPlayers.filter(ai=>!ai.dead).length;
    while(living<j.aiDesired){
      const [x,y]=aiWalkPoint(null,null,null,[{x:N.x,y:N.y},...j.aiPlayers]);
      if(!Number.isFinite(x)||!Number.isFinite(y))break;
      const ai=aiSpawn(x,y);if(!ai)break;
      j.aiPlayers.push(ai);
      living++;
    }
  }
  function aiTakeDamage(ai,enemy,dt){
    if(ai.dead||enemy.dead||enemy.hp<=0)return;
    const distance=Math.hypot(enemy.x-ai.x,enemy.y-ai.y);
    const reach=enemy.ranged?Math.min(220,Number(enemy.range)||190):Math.max(22,(enemy.r||12)+24);
    if(distance>reach+6)return;
    const id=enemy.tid??enemy.id??enemy;
    const cd=Math.max(1,Number(enemy.cd)||1.5);
    if((enemy.aiNpcCd||0)>0)return;
    enemy.aiNpcCd=cd;
    if(Math.random()*100>=Cc(Number(enemy.ar)||0,ai.P.def))return;
    if(Math.random()*100<(ai.P.blockRate||0))return;
    const series=Number.isFinite(enemy.series)?enemy.series:0;
    const element=series===1?"poison":series===2?"cold":series===3?"fire":series===4?"light":"phys";
    let damage=Math.max(1,(Number(enemy.dmg)||1)*aiRand(.8,1.2));
    damage=wc(damage,element,series,ai.P.series,ai.P.res,75,10,0);
    if(element==="fire"&&damage>0){if(ai.burnT>0)damage*=1.2;if(Math.random()<.5){if(!(ai.burnT>0))rf(ai.x,ai.y-48,"Thiêu đốt","#ff7a2a",10);ai.burnT=Math.max(ai.burnT||0,2.5*(1-Math.min(50,(ai.P.statusDur539&&ai.P.statusDur539.fire)||0)/100));}}
    if(element==="cold"&&damage>0)ai.coldT=Math.max(ai.coldT||0,2.5*(1-Math.min(50,(ai.P.statusDur539&&ai.P.statusDur539.cold)||0)/100));
    damage*=1-(ai.P.sorbDamage||0)/100;
    if(ai.P.res5&&!re(series,ai.P.series))damage=Math.max(1,damage-ai.P.res5);
    damage=Math.max(1,damage);
    if(element==="poison"){const rest=ai.poisonT>0&&ai.poisonDmg>0?ai.poisonDmg*ai.poisonT:0;const pd=Math.max(.5,3*(1-Math.min(50,(ai.P.statusDur539&&ai.P.statusDur539.poison)||0)/100));ai.poisonDmg=(rest+damage)/pd;ai.poisonT=pd;return;}
    ai.hp=Math.max(0,ai.hp-damage);
    if(!ai.move&&ai.act!=="at"){ai.act="hurt";ai.actT=0;}
    rf(ai.x,ai.y-28,`-${Math.round(damage)}`,"#ff8c78",10);
    if(ai.hp<=0){ai.dead=true;ai.deadT=6;op(ai,"die");}
  }
  function aiCastSkill(ai,target){
    const previousCaster=j.aiCastSource;
    j.aiCastSource=ai;
    const old={P:j.P,jx:j.jx,fac:I.fac,sex:I.sex,eq:I.eq,ride:I.ride,lvl:I.lvl,sk:I.sk,
      x:N.x,y:N.y,dir:N.dir,face:N.face,act:N.act,actT:N.actT,animKey:N.animKey};
    try{
      j.P={...ai.P,main:ai.attack};j.jx=ai.jx;
      I.fac=ai.fac;I.sex=ai.sex;I.eq=ai.avatar.eq;I.ride=!!ai.mounted;I.lvl=ai.lvl;I.sk=ai.sk;
      Object.assign(N,{x:ai.x,y:ai.y,dir:ai.dir,face:target.x>=ai.x?1:-1,act:"at",actT:0,animKey:ai.animKey});
      if(typeof Zc==="function")Zc(ai.attack,[target],target);
      else{
        const strikes=Math.max(1,Math.min(8,ai.attack.strikes||1));
        const one={...ai.attack,parts:{...ai.attack.parts},strikes:1,leech:0,manaLeech:0};
        for(let hit=0;hit<strikes;hit++)Yc({attack:one,target,P:ai.P,source:ai},hit*.08);
        typeof vf==="function"&&vf(ai,target,ai.attack);
      }
      typeof Qc==="function"&&Qc(ai.attack,target,j.enemies||[]);
      typeof gf==="function"&&gf(ai.attack.id||0);
    }finally{
      j.aiCastSource=previousCaster;
      j.P=old.P;j.jx=old.jx;I.fac=old.fac;I.sex=old.sex;I.eq=old.eq;I.ride=old.ride;I.lvl=old.lvl;I.sk=old.sk;
      Object.assign(N,{x:old.x,y:old.y,dir:old.dir,face:old.face,act:old.act,actT:old.actT,animKey:old.animKey});
    }
  }
  // Match the frame clock used by xm, including the independently animated horse.
  function aiMoveDuration(ai){
    const conf=ai.jx,counts=[];
    if(conf&&nm){
      const action=conf.asc?.run,tabs=nm.tabs[conf.sx]||{};
      for(const [layer,row] of [["躯体",conf.rows.armor],...(ai.mounted?[["马中",conf.rows.horse]]:[])]){
        const ref=tabs[layer]?.[row]?.[action];
        const frames=ref&&nm.sheets[cm(conf.sx,ref)]?.[4];
        if(frames>0)counts.push(frames);
      }
    }
    if(counts.length){
      const gcd=(a,b)=>b?gcd(b,a%b):a;
      const frames=counts.reduce((a,b)=>a*b/gcd(a,b),1);
      return frames*(typeof ym!=="undefined"?ym.run||85:85)/1000;
    }
    return Math.max(.25,Yf(ai.animKey,"run")||.68);
  }
  function aiMove(ai,x,y,speed,dt,stop=0){
    if(!ai.move){
      const dx=x-ai.x,dy=y-ai.y,dist=Math.hypot(dx,dy);
      if(dist<=stop+.01)return false;
      const duration=aiMoveDuration(ai),length=Math.min(dist-stop,Math.max(ai.mounted?48:24,speed*duration));
      ai.move={x:ai.x+dx/dist*length,y:ai.y+dy/dist*length,speed:length/duration,left:duration};
      op(ai,"run");ai.actT=0;
    }
    const move=ai.move,step=Math.min(dt,move.left),x0=ai.x,y0=ai.y;
    ai.dir=qf(move.x-ai.x,move.y-ai.y);
    on(ai,move.x,move.y,move.speed*step);
    move.left-=step;
    // A blocked path must not leave the NPC permanently committed to movement.
    if(Math.hypot(ai.x-x0,ai.y-y0)<.001||move.left<=1e-6)ai.move=null;
    return Math.hypot(ai.x-x0,ai.y-y0)>.001;
  }
  function aiStep(dt){
    if(!I||!I.fac||!j||!N||!Number.isFinite(N.x)||!Number.isFinite(N.y))return;
    aiEnsurePopulation();
    const now=[];
    const targetUse=new Map();
    for(const ai of j.aiPlayers){
      if(ai.dead){ai.deadT-=dt;if(ai.deadT<=0)continue;sp(ai,dt,"st");continue;}
      if(typeof window!=="undefined"&&window.VLI_VIEWPORT_BUDGET&&!window.VLI_VIEWPORT_BUDGET.inCamera(ai.x,ai.y)){ai.__viewSleep=true;now.push(ai);continue;}
      ai.__viewSleep=false;
      if(typeof window!=="undefined"&&window.VLI_VIEWPORT_BUDGET&&ai.avatar&&!ai.jx&&typeof nm!=="undefined"&&nm)ai.jx=aiJx(ai.avatar,ai.mounted);
      ai.hp=Math.min(ai.max,ai.hp+(ai.P.regen||0)*dt);
      if(ai.burnT>0)ai.burnT=Math.max(0,ai.burnT-dt);
      if(ai.coldT>0)ai.coldT=Math.max(0,ai.coldT-dt);
      const mdt=ai.coldT>0?dt*.5:dt;
      if(ai.poisonT>0&&ai.poisonDmg>0){const n=Math.min(dt,ai.poisonT);ai.poisonT-=dt;ai.pStk=(ai.pStk||0)+n;const v=ai.poisonDmg*n*(1+Math.floor(ai.pStk)%3);ai.hp=Math.max(0,ai.hp-v);ai.pAcc=(ai.pAcc||0)+v;ai.pTx=(ai.pTx||0)+n;if(ai.pTx>=1||ai.poisonT<=0){if(ai.pAcc>=1)rf(ai.x,ai.y-28,`-${Math.round(ai.pAcc)}`,"#7bd36b",10);ai.pAcc=0;ai.pTx=0}if(ai.poisonT<=0){ai.poisonT=0;ai.poisonDmg=0;ai.pStk=0}if(ai.hp<=0){ai.dead=true;ai.deadT=6;op(ai,"die");continue;}}
      ai.mana=Math.min(ai.maxMana,ai.mana+(ai.P.manaRegen||0)*dt);
      ai.atkT=Math.max(0,ai.atkT-mdt);
      ai.wanderT-=dt;
      let lockedTarget=null,nearest=null,nearestDistance=Infinity;
      for(const enemy of j.enemies||[]){
        if(enemy.dead||!(enemy.hp>0))continue;
        if(enemy.cls==="boss"&&!enemy.goldBoss)continue;/* v641: AI does not fight trùm cam */
        const distance=(enemy.x-ai.x)**2+(enemy.y-ai.y)**2;
        if(!(distance<380*380))continue;
        if(enemy===ai.targetEnemy)lockedTarget=enemy;
        if((targetUse.get(enemy)||0)<3&&distance<nearestDistance){nearest=enemy;nearestDistance=distance;}
      }
      const target=lockedTarget||nearest;
      ai.targetEnemy=target;
      if(target)targetUse.set(target,(targetUse.get(target)||0)+1);
      ai.attackLockT=Math.max(0,(ai.attackLockT||0)-dt);
      const attackDuration=Math.max(.25,Yf(ai.animKey,"at"));
      const attackLocked=ai.attackLockT>0||ai.act==="at";
      if(attackLocked&&Number.isFinite(ai.attackDir))ai.dir=ai.attackDir;
      let moving=false;
      const actionLocked=attackLocked||ai.act==="hurt";
      if(ai.move&&!actionLocked){
        moving=aiMove(ai,0,0,0,mdt);
      }else if(target&&!actionLocked){
        const dx=target.x-ai.x,dy=target.y-ai.y,dist=Math.hypot(dx,dy)||1;
        const ranged=!ai.attack.melee,desired=ranged?Math.max(80,Math.min(220,(ai.attack.rad||150)*.72)):Math.max(24,(target.r||12)+28);
        if(dist>(ai.chasingTarget===target?desired-12:desired+12)){ai.chasingTarget=target;ai.retreatingTarget=null;moving=aiMove(ai,target.x,target.y,150*(ai.mounted?ai.horseSpeed:ai.walkSpeed),mdt,ranged?55:Math.max(12,target.r||12));}
        else if(ranged&&dist<(ai.retreatingTarget===target?65:45)){ai.chasingTarget=null;ai.retreatingTarget=target;moving=aiMove(ai,ai.x-dx/dist*90,ai.y-dy/dist*90,110*(ai.mounted?ai.horseSpeed:ai.walkSpeed),mdt);}
        else if(ai.atkT<=0&&!(typeof window!=="undefined"&&window.VLI_VIEWPORT_BUDGET&&!window.VLI_VIEWPORT_BUDGET.attackReady(ai.attack))){ai.chasingTarget=null;ai.retreatingTarget=null;
          const action="at";
          ai.dir=qf(dx,dy);ai.attackDir=ai.dir;ai.attackLockT=attackDuration;op(ai,action);ai.actT=0;
          aiCastSkill(ai,target);
          ai.atkT=Math.max(.25,1/Math.max(.5,ai.attack.rate||1));
        }
      }else if(!attackLocked&&(ai.wanderT<=0||Math.hypot(ai.wanderX-ai.x,ai.wanderY-ai.y)<14)){
        const point=aiWalkPoint(ai.anchorX,ai.anchorY,130);
        if(point)[ai.wanderX,ai.wanderY]=point;else{ai.wanderX=ai.x;ai.wanderY=ai.y}
        ai.wanderT=aiRand(3,8);
      }
      if(!target&&!moving&&!actionLocked&&Math.hypot(ai.wanderX-ai.x,ai.wanderY-ai.y)>16){moving=aiMove(ai,ai.wanderX,ai.wanderY,90*(ai.mounted?ai.horseSpeed:ai.walkSpeed),mdt);}
      sp(ai,dt,moving?"run":"st");
      if(ai.act==="at"&&ai.actT>=attackDuration){ai.attackDir=null;op(ai,moving?"run":"st");}
      if(ai.act!=="at"&&ai.act!=="hurt"&&ai.act!=="die")op(ai,moving?"run":"st");
      now.push(ai);
    }
    for(const enemy of j.enemies||[])if(!enemy.dead&&enemy.hp>0){
      if(typeof window!=="undefined"&&window.VLI_VIEWPORT_BUDGET&&!window.VLI_VIEWPORT_BUDGET.inCamera(enemy.x,enemy.y))continue;
      enemy.aiNpcCd=Math.max(0,(enemy.aiNpcCd||0)-dt);
      const reach=enemy.ranged?Math.min(220,Number(enemy.range)||190):Math.max(22,(enemy.r||12)+24);
      let target=null,nearestDistance=Infinity;
      for(const ai of j.aiPlayers){if(ai.dead||ai.__viewSleep)continue;const distance=(enemy.x-ai.x)**2+(enemy.y-ai.y)**2;if(distance<=(reach+6)**2&&distance<nearestDistance){target=ai;nearestDistance=distance;}}
      target&&aiTakeDamage(target,enemy,dt);
    }
    j.aiPlayers=now.concat(j.aiPlayers.filter(ai=>ai.dead&&ai.deadT>0));
  }
  const aiBaseSim=Gk;
  Gk=function(dt){aiBaseSim(dt);try{aiStep(Math.min(.25,Math.max(0,dt*(Wk()||1))))}catch(error){if(!j.aiErrorLogged){j.aiErrorLogged=true;console.warn("AI NPC tick failed",error)}}};
  const aiDrawOrder=[];
  window.__drawAIPlayers=(ctx,deadOnly=false,onlyAI=null)=>{
    if(!j.aiPlayers||!j.aiPlayers.length)return;
    aiDrawOrder.length=0;if(onlyAI){if(!!onlyAI.dead===deadOnly)aiDrawOrder.push(onlyAI)}else{for(const ai of j.aiPlayers)if(!!ai.dead===deadOnly)aiDrawOrder.push(ai);aiDrawOrder.sort((a,b)=>a.y-b.y)}
    for(const ai of aiDrawOrder){
      if(!!ai.dead!==deadOnly)continue;
      ctx.save();
      ctx.fillStyle="#0007";ctx.beginPath();const shadowScale=ai.mounted?1.8:1.4;ctx.ellipse(ai.x,ai.y,15*shadowScale,5.5*shadowScale,0,0,7);ctx.fill();
      if(!ai.jx&&nm&&I)ai.jx=aiJx(ai.avatar,ai.mounted);
      if(I.showEnemyStatusColor!==false)ctx.filter=Gf(ai)||"none";
      let drawn=0,old=j.jx,oldP=j.P;
      const jxAction=ai.act==="at"&&ai.avatar&&ai.avatar.__anim734===11&&ai.jx?.asc?.mg?"mg":ai.act;/* v734 */
      if(ai.jx&&(ai.jx.asc?.[jxAction]||ai.mounted&&ai.act==="die")&&typeof xm==="function"){
        try{j.jx=ai.jx;j.P={...ai.P,main:ai.attack};drawn=xm(ai.act,ai.dir,ai.actT,ai.x,ai.y,Jd,1,ai.animKey,!!ai.mounted,ai.actT,ai.dir)}catch{}
        finally{j.jx=old;j.P=oldP;}
      }
      if(!drawn&&typeof Ed==="function")drawn=Ed(ctx,ai.x,ai.y,ai.act,ai.dir,ai.actT,Jd*ai.scale,1,ai.avatar);
      if(!drawn&&typeof Xf==="function")drawn=Xf(ai.animKey,ai.act,ai.dir,ai.actT,ai.x,ai.y,Jd*ai.scale,1);
      ctx.restore();
      const playerJx=j.jx;let nameY;
      try{j.jx=ai.jx;nameY=Qf(ai.animKey,Jd,drawn,50)+(ai.y-N.y)}finally{j.jx=playerJx}
      dp(ai.x,nameY,`${ai.name} · Lv${ai.lvl}`,"#c7e8ff",12,ai.dead?0:ai.hp/ai.max,"#64d889");
    }
  };
  try{Object.defineProperty(window,"AI_PLAYERS",{configurable:true,get:()=>j.aiPlayers||[]})}catch{}
})();
