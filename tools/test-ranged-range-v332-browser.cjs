const fs=require('fs'),path=require('path'),assert=require('node:assert/strict');
const {chromium}=require(path.resolve(path.dirname(process.execPath),'../node_modules/playwright'));
(async()=>{const browser=await chromium.launch({channel:'msedge',headless:true});try{
 const page=await browser.newPage({viewport:{width:1440,height:900}}),errors=[];page.on('pageerror',e=>errors.push(e.message));
 if(!process.argv.includes('--live'))await page.route('https://hungp.pages.dev/**',route=>{const p=new URL(route.request().url()).pathname;if(['/', '/assets/game.hungp-v294.js','/js/khang-long-pierce.js'].includes(p))return route.fulfill({contentType:p==='/'?'text/html':'text/javascript',body:fs.readFileSync(path.join(__dirname,'..',p==='/'?'index.html':p.slice(1)))});return route.continue()});
 await page.goto('https://hungp.pages.dev/',{waitUntil:'domcontentloaded'});
 await page.waitForFunction(()=>window.VLI_RANGED_RANGE?.version==='332'&&window.VLI_RANGED_RANGE.status().installed&&window.VLI_KHANG_LONG_PIERCE?.status().installed,null,{timeout:45000});
 const audit=await page.evaluate(()=>{
  stopGameLoop();closeModal(true);S=newSave();S.lvl=200;S.sk={};S.eq={};
  let ranged=0,melee=0;const factions={};
  for(const [name,fac]of Object.entries(FAC)){S.fac=name;const P=calc();let count=0;for(const id of fac.skills){const skill=SK[id];if(!skill?.enemy)continue;const a=activeInfo(P,skill,20),original=SKILL_CAST[id]?.radius||skVal(skill,'skill_attackradius',20)?.[0]||skill.radius||60;if(a.melee){if(a.rad!==original)throw Error('Melee changed '+id);melee++}else{if(Math.abs(a.rad-original*.75)>1e-9)throw Error('Bad range '+id+': '+a.rad+' / '+original);if(a.rangeScale296!==.75)throw Error('Bad scale '+id);ranged++;count++}}factions[name]=count}
  return{ranged,melee,factions,scale:VLI_RANGED_RANGE.status(),version:document.querySelector('meta[name="game-version"]').content};
 });assert.equal(audit.version,'20261027-v332');assert.equal(Object.keys(audit.factions).length,10);assert(audit.ranged>70);
 const casts=[];
 for(const id of [1073,128,125]){
  await page.evaluate(id=>{
   stopGameLoop();closeModal(true);S=newSave();S.fac='gaibang';S.lvl=200;S.sk[id]=20;S.main=id;S.mainLock=true;S.slots=[id,0,0,0];S.autoAtk=false;S.autoFind=true;S.autoTownHp=false;S.autoHpPotion=false;S.autoMpPotion=false;S.ctrl='manual';R.P=calc();R.life=R.P.life;R.mana=R.P.mana;R.deadT=0;R.town=false;R.field=R.dg=R.tower=R.tk=R.tyvo=null;R.fx=[];R.txt=[];R.hitSeq=[];R.aiPlayers=[];R.ground=[];R.atkT=0;R.jx=null;R.manualCast296=null;OBS.g=null;CAM.x=CAM.y=0;AR.w=1200;AR.h=700;H.x=200;H.y=350;H.act='st';H.dir=2;H.actT=0;INPUT.active=false;INPUT.keys={};INPUT.target=null;
   const make=(name,x,y)=>{const e=makeEnemy(Object.keys(MON)[0],1,'normal',x,y);e.hp=e.max=1e9;e.stun=9999;e.res={phys:0,fire:0,cold:0,light:0,poison:0};e.test332=name;return e};
   const primary=make('primary',id===1073?530:500,350),angle=Math.atan2(6,primary.x-200),side=angle+(id===1073?Math.PI/12:0),extra=id===1073?370:320;
   const secondary=make('newReach',id===1073?200+Math.cos(side)*extra:250+Math.cos(side)*extra,id===1073?344+Math.sin(side)*extra:344+Math.sin(side)*extra);
   // Radial staffs start at the caster; put their second monster outside the former 224 px reach.
   if(id===125){primary.x=470;primary.y=350;const lane=Math.atan2(6,270)+Math.PI/6;secondary.x=H.x+Math.cos(lane)*350;secondary.y=H.y-6+Math.sin(lane)*350;}
   const beyond=make('beyond',850,350),behind=make('behind',-400,350);R.enemies=[primary,secondary,beyond,behind];
   window.__rangeFixture332={serial:R.castSerial322||0,primary,secondary,beyond,behind,events:[],seenEvents:new Set(),impacts:new Set(),start:{x:H.x,y:H.y}};renderPad();
  },id);
  await page.locator('#pad .sk[data-i="0"]').click();
  const result=await page.evaluate(async id=>{
   const f=__rangeFixture332,deadline=performance.now()+30000;while((R.castSerial322||0)===f.serial){tick(1/60);if(performance.now()>deadline)throw Error('Cast did not commit '+id);await new Promise(resolve=>setTimeout(resolve,15))}
   const moved=Math.hypot(H.x-f.start.x,H.y-f.start.y);let earlyDamage=false;
   for(let i=0;i<180;i++){
    for(const e of R.fx){const flight=id===1073?e.id===1073&&e.k==='adv310-flight':id===128?e.__khangLongPierce&&e.k==='mis':e.__bongDaVolley&&e.k==='mis';if(flight&&!f.seenEvents.has(e)){f.seenEvents.add(e);f.events.push({length:Math.hypot(e.x2-e.x1,e.y2-e.y1),life:e.life,t:e.t})}if(e.__thoiThangImpact330||e.__khangLongImpactFx||e.__bongDaImpact)f.impacts.add(Math.round(e.x))}
    tick(1/60);if(i===5)earlyDamage=f.secondary.hp<f.secondary.max;
   }
   return{id,castRange:R.P.main.rad,moved,casts:(R.castSerial322||0)-f.serial,damaged:R.enemies.filter(e=>e.hp<e.max).map(e=>e.test332),events:f.events,impacts:[...f.impacts],earlyDamage,error:loopLast};
  },id);
  assert.equal(result.casts,1);assert.equal(result.moved,0,'New-range target should cast without approach '+id);assert.equal(result.earlyDamage,false);assert(result.damaged.includes('primary'),JSON.stringify(result));assert(result.damaged.includes('newReach'),JSON.stringify(result));assert(!result.damaged.includes('beyond'));if(id!==125)assert(!result.damaged.includes('behind'));assert.equal(result.error,'');
  const expectedCount=id===1073?4:id===128?18:24;assert.equal(result.events.length,expectedCount);
  for(const e of result.events){assert(e.length>300&&e.length<490);assert(e.life>0&&Number.isFinite(e.life));}
  casts.push({...result,events:{count:result.events.length,length:result.events[0].length,life:result.events[0].life}});
 }
 assert.deepEqual(errors,[]);console.log(JSON.stringify({audit,casts}));
}finally{await browser.close()}})().catch(e=>{console.error(e.stack);process.exitCode=1});
