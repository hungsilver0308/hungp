/* Keep cast frames, effect time and contact damage on the simulation clock. */
(()=>{
  let simulationTime=0,tickDepth=0,packet=null,queueOffset=0,lastCast=null,installed=false;
  let correctedHits=0,warmWaits=0;
  const effects=new WeakMap(),actors=new WeakMap(),packs=new Map();
  const specialSkills=new Set([128,357,359]);
  const highAtlases={"fx/c1.webp":"fx/pc-hq-v194/65707ACF_c1.webp","fx/c2_127.webp":"fx/pc-hq-v194/3CAE8F47_c2_127.webp","fx/c2_129.webp":"fx/pc-hq-v194/3CAE8F47_c2_129.webp","fx/c2_130.webp":"fx/pc-hq-v194/3CAE8F47_c2_130.webp","fx/c2_15.webp":"fx/pc-hq-v194/DD035109_c2_15.webp","fx/c2_157.webp":"fx/pc-hq-v194/3DFCABC2_c2_157.webp","fx/c2_171.webp":"fx/pc-hq-v194/3DFCABC2_c2_171.webp","fx/c2_173.webp":"fx/pc-hq-v194/3DFCABC2_c2_173.webp","fx/c2_55.webp":"fx/pc-hq-v194/F05A48DE_c2_55.webp","fx/c2_57.webp":"fx/pc-hq-v194/F05A48DE_c2_57.webp","fx/c2_76.webp":"fx/pc-hq-v194/F05A48DE_c2_76.webp","fx/c3.webp":"fx/pc-hq-v194/2F8C6D50_c3.webp","fx/c6.webp":"fx/pc-hq-v194/B91AB706_c6.webp","fx/m10_fly.webp":"fx/pc-hq-v194/CAF70660_m10_fly.webp","fx/m110_fly.webp":"fx/pc-hq-v194/4B66E71A_m110_fly.webp","fx/m12_fly.webp":"fx/pc-hq-v194/25A1382D_m12_fly.webp","fx/m135_fly.webp":"fx/pc-hq-v194/59E700C6_m135_fly.webp","fx/m149_fly.webp":"fx/pc-hq-v194/7F1D7CEF_m149_fly.webp","fx/m159_fly.webp":"fx/pc-hq-v194/C654D1B7_m159_fly.webp","fx/m163_fly.webp":"fx/pc-hq-v194/94026F3A_m163_fly.webp","fx/m168_hit.webp":"fx/pc-hq-v194/B91AB706_m168_hit.webp","fx/m173_fly.webp":"fx/pc-hq-v194/6233BE74_m173_fly.webp","fx/m17_fly.webp":"fx/pc-hq-v194/CCD56C0B_m17_fly.webp","fx/m18_fly.webp":"fx/pc-hq-v194/BCA3069C_m18_fly.webp","fx/m195_fly.webp":"fx/pc-hq-v194/B91AB706_m195_fly.webp","fx/m196_fly.webp":"fx/pc-hq-v194/F4DF3A91_m196_fly.webp","fx/m204_fly.webp":"fx/pc-hq-v194/A5FB2719_m204_fly.webp","fx/m204_hit.webp":"fx/pc-hq-v194/A5FB2719_m204_hit.webp","fx/m206_hit.webp":"fx/pc-hq-v194/C4822EB4_m206_hit.webp","fx/m207_hit.webp":"fx/pc-hq-v194/94026F3A_m207_hit.webp","fx/m216_hit.webp":"fx/pc-hq-v194/A5FB2719_m216_hit.webp","fx/m223_fly.webp":"fx/pc-hq-v194/997B962E_m223_fly.webp","fx/m225_fly.webp":"fx/pc-hq-v194/3D1EFA48_m225_fly.webp","fx/m226_fly.webp":"fx/pc-hq-v194/AA93D577_m226_fly.webp","fx/m26_fly.webp":"fx/pc-hq-v194/AA93D577_m26_fly.webp","fx/m28_fly.webp":"fx/pc-hq-v194/3D1EFA48_m28_fly.webp","fx/m38_fly.webp":"fx/pc-hq-v194/D70A1DC1_m38_fly.webp","fx/m45_hit.webp":"fx/pc-hq-v194/8A1DF06D_m45_hit.webp","fx/m46_hit.webp":"fx/pc-hq-v194/8A1DF06D_m46_hit.webp","fx/m48_hit.webp":"fx/pc-hq-v194/C33E96C2_m48_hit.webp","fx/m4_fly.webp":"fx/pc-hq-v194/0C9B55F0_m4_fly.webp","fx/m55_fly.webp":"fx/pc-hq-v194/997B962E_m55_fly.webp","fx/m55_hit.webp":"fx/pc-hq-v194/9A1A74D9_m55_hit.webp","fx/m5_fly.webp":"fx/pc-hq-v194/976B73AD_m5_fly.webp","fx/m66_fly.webp":"fx/pc-hq-v194/E03B4814_m66_fly.webp","fx/m68_fly.webp":"fx/pc-hq-v194/5698379E_m68_fly.webp","fx/m95_fly.webp":"fx/pc-hq-v194/DED1CA09_m95_fly.webp","fx/m82_fly.webp":"fx/pc-hq-v194/FD15D482_m82_fly.webp","fx/m224_hit.webp":"fx/pc-hq-v194/FD15D482_m224_hit.webp","fx/c5.webp":"fx/pc-hq-v194/3CAE8F47_c5.webp","fx/c2_149.webp":"fx/pc-hq-v194/3CAE8F47_c2_149.webp","fx/c2_150.webp":"fx/pc-hq-v194/3CAE8F47_c2_150.webp","fx/c2_277.webp":"fx/pc-hq-v194/3CAE8F47_c2_277.webp","fx/c2_360.webp":"fx/pc-hq-v194/3CAE8F47_c2_360.webp","fx/m57_fly.webp":"fx/pc-hq-v194/132FB4E6_m57_fly.webp","fx/m222_fly.webp":"fx/pc-hq-v194/132FB4E6_m222_fly.webp","fx/c2_178.webp":"fx/pc-hq-v194/3DFCABC2_c2_178.webp","fx/c2_630.webp":"fx/pc-hq-v194/3DFCABC2_c2_630.webp","fx/c2_92.webp":"fx/pc-hq-v194/2F8C6D50_c2_92.webp","fx/c2_93.webp":"fx/pc-hq-v194/2F8C6D50_c2_93.webp","fx/c2_100.webp":"fx/pc-hq-v194/2F8C6D50_c2_100.webp","fx/c2_101.webp":"fx/pc-hq-v194/2F8C6D50_c2_101.webp","fx/c2_106.webp":"fx/pc-hq-v194/2F8C6D50_c2_106.webp","fx/c2_109.webp":"fx/pc-hq-v194/2F8C6D50_c2_109.webp","fx/c2_110.webp":"fx/pc-hq-v194/2F8C6D50_c2_110.webp","fx/c2_208.webp":"fx/pc-hq-v194/2F8C6D50_c2_208.webp","fx/m24_fly.webp":"fx/pc-hq-v194/C9BA5BF1_m24_fly.webp","fx/m202_fly.webp":"fx/pc-hq-v194/C9BA5BF1_m202_fly.webp","fx/m16_fly.webp":"fx/pc-hq-v194/52525703_m16_fly.webp","fx/m178_fly.webp":"fx/pc-hq-v194/52525703_m178_fly.webp","fx/c4.webp":"fx/pc-hq-v194/3DFCABC2_c4.webp","fx/m186_fly.webp":"fx/pc-hq-v194/3B41A4A0_m186_fly.webp","fx/m219_fly.webp":"fx/pc-hq-v194/5233F70A_m219_fly.webp","fx/m9_fly.webp":"fx/pc-hq-v194/3DEDF058_m9_fly.webp","fx/m216_fly.webp":"fx/pc-hq-v194/42ED0184_m216_fly.webp","fx/m114_hit.webp":"fx/pc-hq-v194/7770C465_m114_hit.webp","fx/m2_hit.webp":"fx/pc-hq-v194/AC3A8FBA_m2_hit.webp","fx/m4_hit.webp":"fx/pc-hq-v194/AC3A8FBA_m4_hit.webp","fx/m68_hit.webp":"fx/pc-hq-v194/AC3A8FBA_m68_hit.webp","fx/m147_hit.webp":"fx/pc-hq-v194/AC3A8FBA_m147_hit.webp","fx/m186_hit.webp":"fx/pc-hq-v194/AC3A8FBA_m186_hit.webp","fx/m61_fly.webp":"fx/pc-hq-v194/9F2BE064_m61_fly.webp","fx/m54_fly.webp":"fx/pc-hq-v194/0B42100E_m54_fly.webp","fx/m56_fly.webp":"fx/pc-hq-v194/0B42100E_m56_fly.webp","fx/m175_fly.webp":"fx/pc-hq-v194/151B73B5_m175_fly.webp","fx/m35_hit.webp":"fx/pc-hq-v194/19684DB0_m35_hit.webp","fx/m54_hit.webp":"fx/pc-hq-v194/19684DB0_m54_hit.webp","fx/m56_hit.webp":"fx/pc-hq-v194/19684DB0_m56_hit.webp","fx/m221_hit.webp":"fx/pc-hq-v194/19684DB0_m221_hit.webp","fx/m3_fly.webp":"fx/pc-hq-v194/7BCEFAE7_m3_fly.webp","fx/m142_fly.webp":"fx/pc-hq-v194/7BCEFAE7_m142_fly.webp","fx/m171_fly.webp":"fx/pc-hq-v194/893845D8_m171_fly.webp","fx/m14_hit.webp":"fx/pc-hq-v194/361B4525_m14_hit.webp","fx/m15_hit.webp":"fx/pc-hq-v194/361B4525_m15_hit.webp","fx/m16_hit.webp":"fx/pc-hq-v194/361B4525_m16_hit.webp","fx/m17_hit.webp":"fx/pc-hq-v194/361B4525_m17_hit.webp","fx/m18_hit.webp":"fx/pc-hq-v194/361B4525_m18_hit.webp","fx/m24_hit.webp":"fx/pc-hq-v194/361B4525_m24_hit.webp","fx/m25_hit.webp":"fx/pc-hq-v194/361B4525_m25_hit.webp","fx/m26_hit.webp":"fx/pc-hq-v194/361B4525_m26_hit.webp","fx/m95_hit.webp":"fx/pc-hq-v194/361B4525_m95_hit.webp","fx/m110_hit.webp":"fx/pc-hq-v194/361B4525_m110_hit.webp","fx/m178_hit.webp":"fx/pc-hq-v194/361B4525_m178_hit.webp","fx/m181_hit.webp":"fx/pc-hq-v194/361B4525_m181_hit.webp","fx/m202_hit.webp":"fx/pc-hq-v194/361B4525_m202_hit.webp","fx/m225_hit.webp":"fx/pc-hq-v194/361B4525_m225_hit.webp","fx/m226_hit.webp":"fx/pc-hq-v194/361B4525_m226_hit.webp","fx/m147_fly.webp":"fx/pc-hq-v194/390B84CC_m147_fly.webp","fx/m21_hit.webp":"fx/pc-hq-v194/1C0DC57C_m21_hit.webp","fx/m48_fly.webp":"fx/pc-hq-v194/A31B9F04_m48_fly.webp","fx/m166_fly.webp":"fx/pc-hq-v194/A31B9F04_m166_fly.webp","fx/m221_fly.webp":"fx/pc-hq-v194/A31B9F04_m221_fly.webp","fx/m272_fly.webp":"fx/pc-hq-v194/A6ED884C_m272_fly.webp","fx/m134_fly.webp":"fx/pc-hq-v194/C7429DA3_m134_fly.webp","fx/m3_hit.webp":"fx/pc-hq-v194/02249D13_m3_hit.webp","fx/m142_hit.webp":"fx/pc-hq-v194/02249D13_m142_hit.webp","fx/m191_hit.webp":"fx/pc-hq-v194/02249D13_m191_hit.webp","fx/m37_fly.webp":"fx/pc-hq-v194/77EC007E_m37_fly.webp","fx/m215_fly.webp":"fx/pc-hq-v194/77EC007E_m215_fly.webp","fx/m32_fly.webp":"fx/pc-hq-v194/8778AB4D_m32_fly.webp","fx/m2_fly.webp":"fx/pc-hq-v194/8DE48699_m2_fly.webp","fx/m161_fly.webp":"fx/pc-hq-v194/B6C54992_m161_fly.webp","fx/m405_fly.webp":"fx/pc-hq-v194/B6C54992_m405_fly.webp","fx/m6_fly.webp":"fx/pc-hq-v194/C0C3CCDA_m6_fly.webp","fx/m146_fly.webp":"fx/pc-hq-v194/C0C3CCDA_m146_fly.webp","fx/m406_fly.webp":"fx/pc-hq-v194/5D52B0B6_m406_fly.webp","fx/m406_hit.webp":"fx/pc-hq-v194/5D52B0B6_m406_hit.webp","fx/m407_fly.webp":"fx/pc-hq-v194/5D52B0B6_m407_fly.webp","fx/m407_hit.webp":"fx/pc-hq-v194/5D52B0B6_m407_hit.webp","fx/m30_hit.webp":"fx/pc-hq-v194/1FFFED7E_m30_hit.webp","fx/m31_hit.webp":"fx/pc-hq-v194/1FFFED7E_m31_hit.webp","fx/m94_hit.webp":"fx/pc-hq-v194/1FFFED7E_m94_hit.webp","fx/m153_fly.webp":"fx/pc-hq-v194/0CD1A262_m153_fly.webp","fx/m157_fly.webp":"fx/pc-hq-v194/3A162626_m157_fly.webp","fx/c2.webp":"fx/pc-hq-v194/F05A48DE_c2.webp","fx/m45_fly.webp":"fx/pc-hq-v194/C723E35A_m45_fly.webp","fx/m224_fly.webp":"fx/pc-hq-v194/C723E35A_m224_fly.webp","fx/m46_fly.webp":"fx/pc-hq-v194/AFB1607E_m46_fly.webp","fx/m22_hit.webp":"fx/pc-hq-v194/E5F3FEF7_m22_hit.webp","fx/m71_hit.webp":"fx/pc-hq-v194/52FEE15B_m71_hit.webp","fx/m96_fly.webp":"fx/pc-hq-v194/4543A8C4_m96_fly.webp","fx/m116_fly.webp":"fx/pc-hq-v194/4543A8C4_m116_fly.webp","fx/m31_fly.webp":"fx/pc-hq-v194/6A7B3A05_m31_fly.webp","fx/m190_fly.webp":"fx/pc-hq-v194/6A7B3A05_m190_fly.webp","fx/m215_hit.webp":"fx/pc-hq-v194/6A7B3A05_m215_hit.webp","fx/m86_hit.webp":"fx/pc-hq-v194/27401765_m86_hit.webp","fx/m30_fly.webp":"fx/pc-hq-v194/40A1C4FF_m30_fly.webp","fx/m165_fly.webp":"fx/pc-hq-v194/40A1C4FF_m165_fly.webp","fx/m106_hit.webp":"fx/pc-hq-v194/0CE6B749_m106_hit.webp","fx/m155_fly.webp":"fx/pc-hq-v194/CEF079E5_m155_fly.webp","fx/m47_hit.webp":"fx/pc-hq-v194/B91AB706_m47_hit.webp","fx/m57_hit.webp":"fx/pc-hq-v194/B91AB706_m57_hit.webp","fx/m82_hit.webp":"fx/pc-hq-v194/B91AB706_m82_hit.webp","fx/m171_hit.webp":"fx/pc-hq-v194/B91AB706_m171_hit.webp","fx/m222_hit.webp":"fx/pc-hq-v194/B91AB706_m222_hit.webp","fx/m223_hit.webp":"fx/pc-hq-v194/B91AB706_m223_hit.webp","fx/m272_hit.webp":"fx/pc-hq-v194/B91AB706_m272_hit.webp","fx/m188_fly.webp":"fx/pc-hq-v194/A9B619ED_m188_fly.webp","fx/m140_hit.webp":"fx/pc-hq-v194/8EB872C3_m140_hit.webp","fx/m141_hit.webp":"fx/pc-hq-v194/8EB872C3_m141_hit.webp","fx/m138_hit.webp":"fx/pc-hq-v194/7DE81357_m138_hit.webp"};
  const now=()=>simulationTime+(tickDepth?0:Math.max(0,Number(Hk)||0));
  const protectedFx=e=>!!(e.__longChienFx||e.__longChienBackground);
  function record(event){
    if(event&&typeof event==='object'&&!protectedFx(event)&&!effects.has(event))effects.set(event,{last:now()});
    if(packet&&event&&typeof event==='object')packet.events.push(event);
  }
  function attach(array){
    if(!Array.isArray(array))return array;
    if(!Object.prototype.hasOwnProperty.call(array,'__skillClock')){
      Object.defineProperties(array,{
        __skillClock:{value:true},
        push:{configurable:true,value:function(...items){items.forEach(record);return Array.prototype.push.apply(this,items)}},
        unshift:{configurable:true,value:function(...items){items.forEach(record);return Array.prototype.unshift.apply(this,items)}},
        splice:{configurable:true,value:function(...args){args.slice(2).forEach(record);return Array.prototype.splice.apply(this,args)}}
      });
      array.forEach(event=>{if(event&&typeof event==='object'&&!effects.has(event)&&!protectedFx(event))effects.set(event,{last:now()})});
    }
    return array;
  }
  let fx=attach(j.fx||[]);
  Object.defineProperty(j,'fx',{configurable:true,enumerable:true,get:()=>fx,set:value=>{fx=attach(value)}});
  const originalTick=ul,originalSurvival=dk;
  function tick(callback,self,args){simulationTime+=Math.max(0,Number(args[0])||0);tickDepth++;try{return callback.apply(self,args)}finally{tickDepth--}}
  ul=function(...args){return tick(originalTick,this,args)};
  dk=function(...args){if($?.paused)return originalSurvival.apply(this,args);return tick(originalSurvival,this,args)};
  function duration(entity){
    let value=Yf(entity.animKey,'at');
    if(entity===N&&!(j.jx&&j.jx.ride)&&typeof sd==='function'&&sd()&&typeof gd==='function')value=gd(I,'at')||value;
    return Math.max(.25,value||.4);
  }
  const originalAct=op,originalStepAct=sp;
  op=function(entity,action){const changed=entity.act!==action;const result=originalAct.apply(this,arguments);if(changed){actors.delete(entity);if(['at','hurt','die'].includes(action))actors.set(entity,{action,last:now(),rate:1})}return result};
  sp=function(entity,dt,fallback){
    if(!['at','hurt','die'].includes(entity.act))return originalStepAct.apply(this,arguments);
    let info=actors.get(entity);
    if(!info||info.action!==entity.act){info={action:entity.act,last:now(),rate:1};actors.set(entity,info)}
    const elapsed=Math.max(0,now()-info.last);info.last=now();
    return originalStepAct.call(this,entity,elapsed*info.rate,fallback);
  };
  function assets(attack){
    if(!attack?.id)return [];
    const rule=B.f[attack.id]||{},files=new Set(),seen=new Set();
    function visit(value){if(!value||typeof value!=='object'||seen.has(value))return;seen.add(value);if(value.f){files.add(value.f);if(highAtlases[value.f])files.add(highAtlases[value.f])}Object.values(value).forEach(v=>{if(v&&typeof v==='object')visit(v)})}
    visit(B.m[rule.c||B.s[attack.id]]);visit(B.c[rule.pre]);visit(B.m[rule.sub?.c]);visit(B.m[rule.ev2c]);for(const event of rule.ev||[])visit(B.m[event.m]);
    if(attack.id===128||attack.id===357)files.add('fx/phi-long/A31B9F04_native.webp');
    if(window.VLI_KUNLUN_LEGACY?.skills.includes(Number(attack.id)))window.VLI_KUNLUN_LEGACY.files.forEach(file=>files.add(file));
    return [...files];
  }
  function readyForCast(){
    if(!j.P||!j.enemies?.some(enemy=>!enemy.dead&&enemy.hp>0))return true;
    const attacks=[j.P.basic,j.P.main,...(j.P.actives||[])].filter(Boolean);
    let ready=true;
    for(const attack of attacks){
      const files=assets(attack),key=files.join('|');if(!key)continue;
      let pack=packs.get(key);if(!pack){pack={started:performance.now()};packs.set(key,pack)}
      if(files.some(file=>!nf(z(file)))&&performance.now()-pack.started<1500)ready=false;
    }
    return ready;
  }
  const originalHeroAttack=el;
  el=function(...args){
    if(!readyForCast()){warmWaits++;return .05}
    const before=lastCast,serial=j.castSerial322||0,result=originalHeroAttack.apply(this,args);
    if(N.act==='at'&&((I.fac==='tianwang'&&(j.castSerial322||0)!==serial)||(lastCast!==before&&lastCast?.hero)))actors.set(N,{action:'at',last:now(),rate:Math.max(1,duration(N)/Math.max(.01,Number(result)||1))});
    return result;
  };
  function firstContact(events,target,attack){
    const tx=target.x,ty=target.y-14,contacts=[],fallback=[],castSprites=new Set(Object.values(B.c||{}));
    for(const event of events){
      if(protectedFx(event)||event.__sharedCastFx||event.__kunlunCast||castSprites.has(event.s))continue;
      const delay=Math.max(0,-(Number(event.t)||0));
      if(event.k==='mis'){
        const dx=event.x2-event.x1,dy=event.y2-event.y1,length2=dx*dx+dy*dy;
        if(!length2)continue;
        const ratio=((tx-event.x1)*dx+(ty-event.y1)*dy)/length2;
        const distance=Math.hypot(tx-event.x1-dx*ratio,ty-event.y1-dy*ratio);
        if(ratio>=0&&ratio<=1.001&&distance<=Math.max(24,target.r||0)+16)contacts.push(delay+Math.max(0,ratio)*event.life);
      }else if(event.k==='boom'||event.k==='drop'){
        fallback.push(delay+(event.next||event.k==='drop'?event.life:0));
        if(Math.hypot(event.x-tx,event.y-ty)>Math.max(40,Math.min(110,attack.rad||0))&&!attack.around)continue;
        contacts.push(delay+(event.next||event.k==='drop'?event.life:0));
      }else if(event.k==='line'||event.k==='orbit')contacts.push(delay);
    }
    return contacts.length?Math.min(...contacts):fallback.length?Math.min(...fallback):null;
  }
  function install(){
    if(installed)return true;
    const required=['VLI_PHI_LONG_RETURN','VLI_KHANG_LONG_PIERCE','VLI_THIEN_HA_VO_CAU','VLI_LONG_CHIEN_FX'];
    if(required.some(key=>window[key]&&!window[key].status().installed))return false;
    const originalQueue=Yc,originalStrike=Zc,originalStage2=Qc,originalStep=Cf;
    Yc=function(hit,delay){if(packet){packet.hits.push({hit,delay});return}return originalQueue.call(this,hit,delay+queueOffset)};
    Zc=function(attack,targets,primary=targets[0]){
      if(specialSkills.has(Number(attack.id))){const result=originalStrike.apply(this,arguments);lastCast={id:attack.id,at:now(),source:N,delta:0,hero:true};return result}
      const parent=packet,cast={events:[],hits:[]};packet=cast;let result;
      try{result=originalStrike.apply(this,arguments)}finally{packet=parent}
      const shifts=new Map();
      for(const entry of cast.hits){const target=entry.hit.target;if(!target||shifts.has(target))continue;const base=Math.min(...cast.hits.filter(h=>h.hit.target===target).map(h=>h.delay));const contact=firstContact(cast.events,target,attack);shifts.set(target,contact===null?0:Math.max(0,contact-base))}
      for(const entry of cast.hits){const shift=shifts.get(entry.hit.target)||0;if(shift>1e-6)correctedHits++;originalQueue.call(this,entry.hit,entry.delay+shift)}
      lastCast={id:attack.id,at:now(),source:N,delta:shifts.get(primary)||0,hero:true};
      return result;
    };
    Qc=function(attack,...args){
      const shift=lastCast?.id===attack.id&&Math.abs(lastCast.at-now())<1e-7?lastCast.delta:0;
      const start=j.fx.length,previousOffset=queueOffset;queueOffset=shift;
      try{return originalStage2.call(this,attack,...args)}finally{queueOffset=previousOffset;if(shift)for(const event of j.fx.slice(start))if(!protectedFx(event)&&typeof event.t==='number')event.t-=shift}
    };
    Cf=function(event,dt){
      const info=effects.get(event);if(!info||protectedFx(event))return originalStep.apply(this,arguments);
      const elapsed=Math.max(0,now()-info.last);info.last=now();
      const pending=[...(event.__phiLongLegs||[]),...(event.__thienHaLegs||[])];
      const boundary=event.life-(event.t||0)+pending.reduce((sum,leg)=>sum+leg.life,0);
      const was=event.k,sprite=event.s;let result=originalStep.call(this,event,elapsed);
      // Carry time across a fly -> impact or wind-up -> next-stage transition.
      if(result&&((was==='mis'&&event.k==='boom')||(was==='drop'&&event.k==='boom')||(was==='boom'&&event.s!==sprite))&&elapsed>boundary){result=originalStep.call(this,event,elapsed-boundary)}
      return result;
    };
    installed=true;return true;
  }
  window.VLI_SKILL_TIMING={actorRate:entity=>actors.get(entity)?.rate||1,attackRate:attack=>j.aiCastSource?1:Math.max(1,duration(N)*Math.max(.01,Number(attack?.rate)||1)),prepareAttack:attack=>{let ready=true;for(const file of assets(attack))if(!nf(z(file)))ready=false;return ready},status:()=>({version:'198',installed,simulationTime,correctedHits,warmWaits}),firstContact};
  if(!install()){const timer=window.setInterval(()=>{if(install())window.clearInterval(timer)},50)}
})();
