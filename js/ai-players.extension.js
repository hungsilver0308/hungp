/* Ephemeral NPC players, concatenated into the game bundle so they share its
   simulation, skill, equipment and JX render scopes. */
(()=>{
  const aiRand=(min,max)=>min+Math.random()*(max-min);
  const aiPick=items=>items&&items.length?items[Math.floor(Math.random()*items.length)]:null;
  const aiNames={m:["Hàn Nhất Kiếm","Lăng Thiên","Mạc Thanh Phong","Dương Hạo Nhiên","Bạch Vân Phi","Tần Tiểu Long","Khúc Lăng","Phương Trực","Lục Thiếu Du","Cổ Nhạn Hành","Ngô Phi Ưng","Đoàn Chính Hạo","Thạch Phá Thiên","Cung Bất Bại","Viên Thừa Chí","Liễu Tàn Dương","Tô Cẩm Bằng","Bùi Văn Khải","Âu Dương Phong Lôi","Triệu Huyền Cơ"],f:["Liễu Như Yên","Tố Tâm","Hạ Băng Nhi","Mộ Dung Tuyết","Lam Nguyệt","Diệp Thanh Thanh","Thu Ngưng","Vân Tịch","Đàm Nguyệt Hoa","Tiểu Điệp","Chu Tử Nhi","Bạch Mai Hương","Lục Y Y","Phượng Linh","Nhược Thủy","Tử Vân Hi","Kiều Diễm Ngọc","Hồ Điệp Lan","Tuyết Lăng Ba","Trúc Thanh Âm"]};
  const aiNoScale=new Set(["series","seriesSkill"]);
  function aiScale(value,factor,key=""){
    if(typeof value==="number")return aiNoScale.has(key)?value:value*aiRand(.5,1);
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
      out[key]=typeof value==="number"&&!aiNoScale.has(key)?value*factor:aiScale(value,factor,key);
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
  function aiRecommendedBuild(fac){
    const faction=C[fac],all=(faction&&faction.skills||[]).map(id=>w[id]).filter(skill=>skill&&skill.req<=I.lvl);
    const attacks=all.filter(skill=>Qe(skill)&&Al(skill)==="attack").sort((a,b)=>a.req-b.req||a.id-b.id);
    const main=attacks[attacks.length-1]||null,learned=Object.values(I.sk||{}).reduce((sum,n)=>sum+(Number(n)||0),0);
    const budget=Math.max(all.length,learned+(Number(I.skPts)||0)),allocation={};
    for(const skill of all)if(skill!==main&&(Al(skill)==="passive"||Qe(skill)&&Al(skill)==="attack"))allocation[skill.id]=1;
    if(main)allocation[main.id]=Math.max(1,Math.min(_i(main),budget-Object.keys(allocation).length));
    return {allocation,main,attacks};
  }
  function aiStatsForFaction(fac,build){
    const old={fac:I.fac,sk:I.sk};
    try{I.fac=fac;I.sk=build.allocation;return Er(I.eq)}
    catch{return j.P||{}}
    finally{I.fac=old.fac;I.sk=old.sk}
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
  function aiEquipment(fac,sex){
    const base=p_(fac,sex), eq={...(base&&base.eq||{})};
    const randomSet=aiRandomGoldSet(fac,sex);
    if(randomSet)Object.assign(eq,randomSet);
    const playerEq=I.eq||{};
    for(const slot of ["helm","armor","weapon"]){
      const own=playerEq[slot];
      const expected=slot==="helm"?7:slot==="armor"?2:null;
      if(own&&(!Number.isFinite(expected)||own.d===expected)&&Math.random()<.35)eq[slot]={...own};
    }
    const mounts=["Ô Vân Đạp Tuyết","Xích Thố","Tuyệt Ảnh","Đích Lô","Chiếu Dạ Ngọc Sư Tử","Phi Vân","Bôn Tiêu","Xích Long Câu","Du Huy","Tuyệt Địa","Đằng Vụ","Siêu Quang","Phiên Vũ","Hãn Huyết Long Câu","Kim Tinh Bạch Hổ Vương","Hỏa Tinh Kim Hổ Vương","Long Tinh Hắc Hổ Vương","Phong Vân Thần Mã","Sư tử","Lạc đà","Dương Đà","Lưu Tinh","Hươu đốm","Dương Sa","Ngự Phong","Truy điện"];
    eq.horse={n:aiPick(mounts),k:6+Math.floor(Math.random()*8),lvl:100};
    return {fac,factionKey:fac,sex,__noShadow:true,eq};
  }
  function aiJx(avatar){
    if(!nm||!nm.tabs)return null;
    const old={fac:I.fac,sex:I.sex,eq:I.eq,ride:I.ride,jx:j.jx,for:j.jxHorseFallbackFor,row:j.jxHorseFallbackRow};
    try{
      I.fac=avatar.fac; I.sex=avatar.sex; I.eq=avatar.eq; I.ride=true;
      const conf=gm();
      if(!conf)return null;
      const pool=JX_HORSE_FALLBACK_ROWS.filter(row=>jxHorseRowReady(conf.sx,row));
      if(!pool.length)return null;
      const row=aiPick(pool);
      const mounted={...conf,rows:{...conf.rows,horse:row},ride:1,key:`ai:${avatar.fac}:${avatar.sex}:${row}:${Math.random()}`};
      typeof Sm==="function"&&Sm(mounted);
      return mounted;
    }finally{
      I.fac=old.fac; I.sex=old.sex; I.eq=old.eq; I.ride=old.ride;
      j.jx=old.jx; j.jxHorseFallbackFor=old.for; j.jxHorseFallbackRow=old.row;
    }
  }
  function aiSkill(fac,stats,factor,build){
    const eligible=build.attacks;
    if(!eligible.length)return Kr(stats);
    eligible.sort((a,b)=>a.req-b.req||a.id-b.id);
    const primary=build.main||eligible[eligible.length-1];
    const recommended=build.allocation[primary.id]||1;
    const choices=eligible.filter(skill=>skill.req>=primary.req-20);
    const chosen=aiPick(choices)||primary;
    const chosenLevel=Math.max(1,Math.min(_i(chosen),Math.round((build.allocation[chosen.id]||recommended)*factor)));
    return Wr(stats,chosen,chosenLevel);
  }
  function aiSpawn(x=null,y=null){
    const factions=Ue.map(f=>f.key).filter(f=>C[f]&&C[f].skills&&C[f].skills.length);
    const fac=aiPick(factions)||I.fac;
    const allowed=fac==="shaolin"||fac==="tianwang"?[0]:["emei","cuiyan"].includes(fac)?[1]:[0,1];
    const sex=aiPick(allowed),name=aiPick(aiNames[sex?"f":"m"])||"Lữ Khách";
    const avatar=aiEquipment(fac,sex),build=aiRecommendedBuild(fac);
    const scaled=aiSnapshotStats(aiStatsForFaction(fac,build));
    const attack=aiSkill(fac,scaled.stats,scaled.factor,build);
    const spawnX=x??N.x+aiRand(-280,280),spawnY=y??N.y+aiRand(-170,170);
    const model={id:`${Date.now()}-${Math.random().toString(36).slice(2)}`,fac,sex,name,
      x:spawnX,y:spawnY,anchorX:spawnX,anchorY:spawnY,hp:scaled.stats.life,max:scaled.stats.life,
      mana:scaled.stats.mana,maxMana:scaled.stats.mana,P:scaled.stats,attack,avatar,
      jx:aiJx(avatar),mountRow:null,act:"st",actT:0,dir:0,atkT:aiRand(.3,2),
      incoming:new Map(),dead:false,deadT:0,wanderT:0,wanderX:0,wanderY:0,respawn:true,
      animKey:(a.hero[fac]||{}).anim,scale:aiRand(.92,1.04)};
    model.max=Math.max(1,model.P.life);
    model.hp=model.max;
    return model;
  }
  function aiWalkPoint(cx=N.x,cy=N.y,radius=null,avoid=[]){
    const grid=Ht.g;
    const minX=grid?grid.cw:D.pad+40,maxX=grid?Math.min(D.w-D.pad,grid.gw*grid.cw):D.w-D.pad;
    const minY=grid?grid.ch:D.pad+50,maxY=grid?Math.min(D.h-D.pad,grid.gh*grid.ch):D.h-D.pad;
    for(let attempt=0;attempt<100;attempt++){
      const spreadX=radius??Math.max(90,Math.min(230,(M&&M.w||400)*.46));
      const spreadY=radius===null?Math.max(100,Math.min(280,(M&&M.h||520)*.46)):radius*.62;
      const x=cx+aiRand(-spreadX,spreadX),y=cy+aiRand(-spreadY,spreadY);
      if(x<minX||x>maxX||y<minY||y>maxY||grid&&!Jt(x,y))continue;
      if(avoid.some(point=>Math.hypot(point.x-x,point.y-y)<52))continue;
      return [x,y];
    }
    return kt(cx,cy);
  }
  function aiEnsurePopulation(){
    const key=`${j.zone??""}|${j.town?1:0}|${j.field&&j.field.id||""}|${j.tk?1:0}|${j.dg?1:0}`;
    if(j.aiZone!==key){j.aiZone=key;j.aiPlayers=[];j.aiDesired=10+Math.floor(Math.random()*11);}
    j.aiPlayers||=[];
    let living=j.aiPlayers.filter(ai=>!ai.dead).length;
    while(living<j.aiDesired){
      const [x,y]=aiWalkPoint(N.x,N.y,null,[{x:N.x,y:N.y},...j.aiPlayers]);
      j.aiPlayers.push(aiSpawn(x,y));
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
    damage*=1-(ai.P.sorbDamage||0)/100;
    if(ai.P.res5&&!re(series,ai.P.series))damage=Math.max(1,damage-ai.P.res5);
    damage=Dc(Math.max(1,damage));
    ai.hp=Math.max(0,ai.hp-damage);
    ai.act="hurt";ai.actT=0;
    rf(ai.x,ai.y-28,`-${Math.round(damage)}`,"#ff8c78",10);
    if(ai.hp<=0){ai.dead=true;ai.deadT=6;op(ai,"die");}
  }
  function aiStep(dt){
    if(!I||!I.fac||!j||!N||!Number.isFinite(N.x)||!Number.isFinite(N.y))return;
    aiEnsurePopulation();
    const now=[];
    const targetUse=new Map();
    for(const ai of j.aiPlayers){
      if(ai.dead){ai.deadT-=dt;if(ai.deadT<=0)continue;sp(ai,dt,"st");continue;}
      ai.hp=Math.min(ai.max,ai.hp+(ai.P.regen||0)*dt);
      ai.mana=Math.min(ai.maxMana,ai.mana+(ai.P.manaRegen||0)*dt);
      ai.atkT=Math.max(0,ai.atkT-dt);
      ai.wanderT-=dt;
      const enemies=(j.enemies||[]).filter(e=>!e.dead&&e.hp>0&&Math.hypot(e.x-ai.x,e.y-ai.y)<380)
        .sort((a,b)=>Math.hypot(a.x-ai.x,a.y-ai.y)-Math.hypot(b.x-ai.x,b.y-ai.y));
      const target=enemies.find(enemy=>(targetUse.get(enemy)||0)<3)||null;
      if(target)targetUse.set(target,(targetUse.get(target)||0)+1);
      let moving=false;
      if(target){
        const dx=target.x-ai.x,dy=target.y-ai.y,dist=Math.hypot(dx,dy)||1;
        const ranged=!ai.attack.melee,desired=ranged?Math.max(80,Math.min(220,(ai.attack.rad||150)*.72)):Math.max(24,(target.r||12)+28);
        if(dist>desired+8){ai.dir=qf(dx,dy);on(ai,target.x,target.y,150*(ai.P.speed||1)*dt);moving=true;}
        else if(ranged&&dist<55){ai.dir=qf(-dx,-dy);on(ai,ai.x-dx/dist*90,ai.y-dy/dist*90,110*(ai.P.speed||1)*dt);moving=true;}
        else if(ai.atkT<=0){
          const action=ai.attack.useAR?"at":"mag";
          ai.dir=qf(dx,dy);op(ai,action);ai.actT=0;
          const strikes=Math.max(1,Math.min(8,ai.attack.strikes||1));
          const one={...ai.attack,parts:Object.fromEntries(Object.entries(ai.attack.parts||{}).map(([k,v])=>[k,v/strikes])),strikes:1,leech:0,manaLeech:0};
          for(let hit=0;hit<strikes;hit++)Yc({attack:one,target,P:ai.P,source:ai},hit*.08);
          vf(ai,target,ai.attack);
          ai.atkT=Math.max(.25,1/Math.max(.5,ai.attack.rate||1));
        }
      }else if(ai.wanderT<=0||Math.hypot(ai.wanderX-ai.x,ai.wanderY-ai.y)<14){
        [ai.wanderX,ai.wanderY]=aiWalkPoint(ai.anchorX,ai.anchorY,130);ai.wanderT=aiRand(3,8);
      }
      if(!target&&Math.hypot(ai.wanderX-ai.x,ai.wanderY-ai.y)>16){ai.dir=qf(ai.wanderX-ai.x,ai.wanderY-ai.y);on(ai,ai.wanderX,ai.wanderY,90*(ai.P.speed||1)*dt);moving=true;}
      sp(ai,dt,moving?"run":"st");
      if(ai.act==="mag"&&ai.actT>=Math.max(.25,Yf(ai.animKey,"mag")))op(ai,moving?"run":"st");
      if(ai.act!=="at"&&ai.act!=="mag"&&ai.act!=="hurt"&&ai.act!=="die")op(ai,moving?"run":"st");
      now.push(ai);
    }
    for(const enemy of j.enemies||[])if(!enemy.dead&&enemy.hp>0){
      enemy.aiNpcCd=Math.max(0,(enemy.aiNpcCd||0)-dt);
      const reach=enemy.ranged?Math.min(220,Number(enemy.range)||190):Math.max(22,(enemy.r||12)+24);
      const target=j.aiPlayers.filter(ai=>!ai.dead&&Math.hypot(enemy.x-ai.x,enemy.y-ai.y)<=reach+6).sort((a,b)=>Math.hypot(enemy.x-a.x,enemy.y-a.y)-Math.hypot(enemy.x-b.x,enemy.y-b.y))[0];
      target&&aiTakeDamage(target,enemy,dt);
    }
    j.aiPlayers=now.concat(j.aiPlayers.filter(ai=>ai.dead&&ai.deadT>0));
  }
  const aiBaseSim=Gk;
  Gk=function(dt){aiBaseSim(dt);try{aiStep(Math.min(.25,Math.max(0,dt*(Wk()||1))))}catch(error){if(!j.aiErrorLogged){j.aiErrorLogged=true;console.warn("AI NPC tick failed",error)}}};
  window.__drawAIPlayers=(ctx)=>{
    if(!j.aiPlayers||!j.aiPlayers.length)return;
    for(const ai of [...j.aiPlayers].sort((a,b)=>a.y-b.y)){
      ctx.save();
      ctx.fillStyle="#0007";ctx.beginPath();ctx.ellipse(ai.x,ai.y,15,5.5,0,0,7);ctx.fill();
      let drawn=0,old=j.jx;
      if(ai.jx&&typeof xm==="function"){
        try{j.jx=ai.jx;drawn=xm(ai.act,ai.dir,ai.actT,ai.x,ai.y,Jd,ai.dead?.5:1,ai.animKey,!!ai.jx.ride,j.clock||0,ai.dir)}catch{}
        finally{j.jx=old;}
      }
      if(!drawn&&typeof Ed==="function")Ed(ctx,ai.x,ai.y,ai.act,ai.dir,ai.actT,Jd*ai.scale,ai.dead?.5:1,ai.avatar);
      ctx.restore();
      dp(ai.x,ai.y-47,ai.name,"#c7e8ff",12,ai.dead?0:ai.hp/ai.max,"#64d889");
    }
  };
  try{Object.defineProperty(window,"AI_PLAYERS",{configurable:true,get:()=>j.aiPlayers||[]})}catch{}
})();
