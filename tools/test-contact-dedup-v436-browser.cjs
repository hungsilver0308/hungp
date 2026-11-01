const fs=require('fs'),path=require('path'),assert=require('node:assert/strict');
const {chromium}=require(path.resolve(path.dirname(process.execPath),'../node_modules/playwright'));
const root=path.resolve(__dirname,'..'),live=process.argv.includes('--live'),mobile=process.argv.includes('--mobile');
(async()=>{const browser=await chromium.launch({channel:'msedge',headless:true});try{
 const p=await browser.newPage(mobile?{viewport:{width:844,height:390},isMobile:true,hasTouch:true,deviceScaleFactor:2}:{viewport:{width:1280,height:800}});const errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.route('https://hungp.pages.dev/**',async route=>{const url=new URL(route.request().url()),file=path.join(root,decodeURIComponent(url.pathname==='/'?'index.html':url.pathname.slice(1)));
  if(url.pathname==='/assets/game.hungp-v294.js'){let s=live?await(await route.fetch()).text():fs.readFileSync(file,'utf8');s=s.replace('function el(e=!1,manualTarget296=null){','window.__qa433={draw:e=>wf(e),damage:(...a)=>Tc(...a),auto:(...a)=>el(...a),tick:dt=>{ul(dt);Xc(dt);window.VLI_RUNTIME_PERF.afterTick()},target:()=>Ht.key};function el(e=!1,manualTarget296=null){');return route.fulfill({body:s,contentType:'text/javascript'});}
  if(!live&&fs.existsSync(file)&&fs.statSync(file).isFile())return route.fulfill({path:file});return route.continue();
 });
 await p.goto('https://hungp.pages.dev/',{waitUntil:'domcontentloaded'});
 await p.waitForFunction(()=>window.__qa433&&window.VLI_COLLISION433&&window.VLI_KHANG_LONG_PIERCE&&window.VLI_PHI_LONG_RETURN&&window.VLI_SKILL_TIMING?.status().installed);
 await p.waitForTimeout(400);
 const result=await p.evaluate(async()=>{
  stopGameLoop();closeModal(true);S=newSave();S.fac='shaolin';S.lvl=200;S.eq.weapon=null;S.autoAtk=false;S.autoCurse=false;S.autoBuff=false;
  for(const f of Object.values(FAC))for(const id of f.skills||[])S.sk[id]=20;
  R.P=calc();R.town=true;R.deadT=0;R.life=R.P.life;R.mana=1e9;R.field=R.tk=R.dg=R.tyvo=R.tower=null;R.aiPlayers=[];R.corpses=[];R.ground=[];CAM.x=CAM.y=0;
  const receipts=[];const rows=[],sample=()=>VLI_COLLISION433.status(),delta=(a,b)=>Object.fromEntries(['missiles','attempts','hits','misses','impacts'].map(k=>[k,b[k]-a[k]]));
  const tick=(seconds,dt=1/60)=>{for(let t=0;t<seconds;t+=dt){__qa433.tick(dt);for(const e of R.fx)if(e.__logicalImpact435&&!receipts.some(r=>r.event===e))receipts.push({event:e,skill:e.__logicalImpact435.skill,files:e.sprites?.map(s=>s.f)||[],sampleTime:Math.min(.1,e.life*.3)});}};
  const setup=(id,offset=0)=>{H.x=500;H.y=500;H.act='at';H.actT=0;H.dir=2;H.animKey=JW.hero[S.fac].anim;R.fx=[];R.hitSeq=[];R.txt=[];R.enemies=[];
   const a=activeInfo(R.P,SK[id],20);a.useAR=false;a.crit=0;
   const e=makeEnemy(37,200,'normal',650,500+offset);Object.assign(e,{hp:1e12,max:1e12,def:0,series:0,dummy:true,r:8});R.enemies=[e];return{a,e};};
  const warm=async a=>{const limit=performance.now()+25000;while(!VLI_ADVANCED_SKILLS.prepare(a)){if(performance.now()>limit)throw Error('warm '+a.id);await new Promise(r=>setTimeout(r,25))}};
  // Aim remains horizontal; move the monster after emission to select both, one, or neither lane.
  const formula={};{const {a,e}=setup(321),random=Math.random;Math.random=()=>.5;try{formula.perHit=__qa433.damage(snapshotCombatAttack(a),e,snapshotCombatOffense());e.hp=e.max;strikeTargets(a,[e],e);tick(2);formula.twoHits=e.max-e.hp;}finally{Math.random=random}tick(8);}
  for(const [label,offset,dt,budget]of [['two',0,1/60,0],['one',18,1/60,0],['neither',90,1/60,0],['two-long-frame',0,.2,0],['two-budget',0,1/60,1200]]){
   const {a,e}=setup(321);await warm(a);const before=sample();if(budget)R.fx=Array.from({length:budget},()=>({k:'qa',t:0,life:100}));
   strikeTargets(a,[e],e);e.y+=offset;tick(2,dt);const stats=delta(before,sample()),damage=e.max-e.hp;rows.push({label,stats,damage,active:sample().active});tick(8);
  }
  // A second monster that enters a bullet path must receive its own hit; the preselected target must not get a timer hit.
  {const {a,e}=setup(321);const second=makeEnemy(37,200,'normal',700,500);Object.assign(second,{hp:1e12,max:1e12,def:0,series:0,dummy:true,r:8});R.enemies.push(second);const before=sample();strikeTargets(a,[e],e);e.y=700;tick(2);rows.push({label:'actual-collision-target',stats:delta(before,sample()),oldTargetDamage:e.max-e.hp,newTargetDamage:second.max-second.hp});tick(8);}
  // Accuracy still belongs to the original combat formula. A dodged bullet must be consumed without an impact.
  {const {a,e}=setup(321);a.useAR=true;a.melee=true;e.def=1e15;const oldRandom=Math.random;Math.random=()=>.99;const before=sample();try{strikeTargets(a,[e],e);tick(2)}finally{Math.random=oldRandom}rows.push({label:'dodge',stats:delta(before,sample()),damage:e.max-e.hp,text:R.txt.map(t=>t.t)});tick(8);}
  {const {a,e}=setup(321);a.useAR=true;a.melee=false;e.def=1e15;const oldRandom=Math.random;Math.random=()=>.99;const before=sample();try{strikeTargets(a,[e],e);tick(2)}finally{Math.random=oldRandom}rows.push({label:'guaranteed-ranged',stats:delta(before,sample()),damage:e.max-e.hp});tick(8);}
  for(const id of [271,11,14,319,1056,30,125,128,342,357,359,1055,1057,1073,1081,355,1069,1071,182,375]){const {a,e}=setup(id);await warm(a);await new Promise(r=>setTimeout(r,250));e.r=18;if([271,11,14,319,1056,30].includes(id))e.x=550;const before=sample();strikeTargets(a,[e],e);tick(7);rows.push({label:'skill-'+id,stats:delta(before,sample()),damage:e.max-e.hp,active:sample().active});tick(8);}
  const auto=[];S.fac='shaolin';S.main=1055;S.slots=[1055,0,0,0];S.rot=false;S.autoAtk=true;S.autoFind=true;R.P=calc();
  for(const dist of [60,170,180,220]){const {a,e}=setup(1055);e.x=500+dist;R.P.main=a;R.P.basic=a;R.P.actives=[a];R.autoApproach296=null;R.moveTo=null;R.mana=1e9;const before=sample(),first=__qa433.auto();if(first===.05){VLI_AUTO_APPROACH.move(e,1000);__qa433.auto()}tick(5);auto.push({dist,first,damage:e.max-e.hp,casts:sample().casts-before.casts});tick(8)}
  const visuals=[];for(const entry of receipts.filter(e=>[357,359,1073].includes(e.skill))){const e=entry.event;const files=e.sprites?.map(s=>s.f)||(e.meta?[e.meta.fly?.f,e.meta.flyb?.f].filter(Boolean):[]);for(const f of files){const im=img(f);if(im&&!im.complete)await new Promise(resolve=>{im.addEventListener('load',resolve,{once:true});im.addEventListener('error',resolve,{once:true});setTimeout(resolve,5000)});}
    const old=e.t;e.t=entry.sampleTime;CX.clearRect(0,0,CX.canvas.width,CX.canvas.height);__qa433.draw(e);e.t=old;const bytes=CX.getImageData(0,0,CX.canvas.width,CX.canvas.height).data;let pixels=0;for(let i=3;i<bytes.length;i+=4)if(bytes[i])pixels++;visuals.push({skill:entry.skill,files,pixels});}
  return{rows,auto,formula,visuals,status:sample(),version:VLI_COLLISION433.version};
 });
 fs.writeFileSync(path.join(root,(live?'effects-live':'effects')+(mobile?'-mobile':'')+'-v436.json'),JSON.stringify({result,errors},null,2));
 for(const label of ['two','two-long-frame','two-budget']){const row=result.rows.find(r=>r.label===label);assert.equal(row.stats.hits,2,label);assert.equal(row.stats.impacts,2,label);}
 assert.equal(result.rows.find(r=>r.label==='one').stats.hits,1);for(const id of [357,359]){const r=result.rows.find(r=>r.label==='skill-'+id);assert.equal(r.stats.hits,2,'converging outbound/return effects '+id);assert.equal(r.stats.impacts,2);}
 assert.equal(result.rows.find(r=>r.label==='neither').damage,0);
 const target=result.rows.find(r=>r.label==='actual-collision-target');assert.equal(target.oldTargetDamage,0);assert(target.newTargetDamage>0);
 const dodge=result.rows.find(r=>r.label==='dodge');assert.equal(dodge.damage,0);assert.equal(dodge.stats.impacts,0);assert.equal(dodge.stats.attempts,2);
 assert.equal(result.rows.find(r=>r.label==='guaranteed-ranged').stats.hits,2,'guaranteed ranged hit rule changed');
 assert.equal(errors.length,0,errors.join('\n'));assert.equal(result.status.active,0);
 assert(Math.abs(result.formula.twoHits-result.formula.perHit*2)<.001,'per-hit damage formula changed');
 for(const row of result.rows.filter(r=>r.label.startsWith('skill-')))assert(row.damage>0,row.label+' did not damage');
 for(const row of result.visuals){assert(row.pixels>0,'invisible impact '+row.skill+' '+row.files.join());if(row.skill===1073)assert(row.files.every(f=>!f.includes('sl_')&&!f.includes('2a8')));}
 for(const id of [1069,1071,182,375])assert.equal(result.rows.find(r=>r.label==='skill-'+id).stats.hits,1,'stacked contact '+id);
 assert(result.rows.find(r=>r.label==='skill-355').stats.hits<=2,'nested Huyen Am damage');
 for(const row of result.auto){assert(row.damage>0,'Auto damage '+row.dist);assert.equal(row.casts,1);if(row.dist>170)assert.equal(row.first,.05);}
 console.log(JSON.stringify(result));
 }finally{await browser.close()}})().catch(e=>{console.error(e.stack);process.exitCode=1});
