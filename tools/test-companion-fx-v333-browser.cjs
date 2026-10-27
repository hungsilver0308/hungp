const fs=require('fs'),path=require('path'),assert=require('node:assert/strict');
const {chromium}=require(path.resolve(path.dirname(process.execPath),'../node_modules/playwright'));
(async()=>{const browser=await chromium.launch({channel:'msedge',headless:true});try{
 const page=await browser.newPage({viewport:{width:1440,height:900}}),errors=[];page.on('pageerror',e=>errors.push(e.message));
 if(!process.argv.includes('--live'))await page.route('https://hungp.pages.dev/**',route=>{const p=new URL(route.request().url()).pathname;if(p==='/'||p==='/assets/game.hungp-v294.js')return route.fulfill({contentType:p==='/'?'text/html':'text/javascript',body:fs.readFileSync(path.join(__dirname,'..',p==='/'?'index.html':p.slice(1)))});return route.continue()});
 await page.goto('https://hungp.pages.dev/',{waitUntil:'domcontentloaded'});await page.waitForFunction(()=>window.VLI_ADVANCED_SKILLS?.performanceVersion==='333'&&window.VLI_RANGED_RANGE?.status().installed,null,{timeout:45000});
 await page.evaluate(async()=>{
  stopGameLoop();closeModal(true);S=newSave();S.fac='gaibang';S.lvl=200;S.sk[1073]=20;S.main=1073;S.mainLock=true;S.slots=[1073,0,0,0];S.autoAtk=false;S.autoFind=false;S.autoTownHp=false;S.autoHpPotion=false;S.autoMpPotion=false;S.ctrl='manual';R.P=calc();R.life=R.P.life;R.mana=R.P.mana;R.deadT=0;R.town=false;R.field=R.dg=R.tower=R.tk=R.tyvo=null;R.fx=[];R.txt=[];R.hitSeq=[];R.aiPlayers=[];R.ground=[];R.atkT=0;R.jx=null;R.manualCast296=null;OBS.g=null;CAM.x=CAM.y=0;AR.w=1200;AR.h=700;H.x=200;H.y=350;H.act='st';H.dir=2;H.actT=0;INPUT.active=false;INPUT.keys={};INPUT.target=null;
  const target=makeEnemy(Object.keys(MON)[0],1,'normal',530,344);target.hp=target.max=1e9;target.stun=9999;R.enemies=[target];
  const deadline=performance.now()+30000;while(!VLI_ADVANCED_SKILLS.prepare(R.P.main)){if(performance.now()>deadline)throw Error('Atlas decode timeout');await new Promise(r=>setTimeout(r,15))}
  // Capture the real release after a manual slot press; its windup is handled by the game.
  renderPad();window.__serial333=R.castSerial322||0;
 });
 await page.locator('#pad .sk[data-i="0"]').click();
 const result=await page.evaluate(async()=>{
  const deadline=performance.now()+30000,serial=window.__serial333;
  while((R.castSerial322||0)===serial){tick(1/60);if(performance.now()>deadline)throw Error('Cast timeout');await new Promise(r=>setTimeout(r,10))}
  const heads=R.fx.filter(e=>e.id===1073),companions=R.fx.filter(e=>e.id===1101),geometry=heads.map(e=>({dir:e.dir,x1:e.x1,y1:e.y1,x2:e.x2,y2:e.y2,life:e.life}));
  const companionGeometry=companions.map(e=>({dir:e.__companion333?.dir,x1:e.x1,y1:e.y1,x2:e.x2,y2:e.y2,life:e.life}));
  const fires=new Map,companionsStillAligned=[],screens=[];let peak=0;
  const originalContext=CX,canvas=document.createElement('canvas');canvas.width=960;canvas.height=460;canvas.id='fx-proof333';canvas.style.cssText='position:fixed;inset:0;z-index:999999;width:960px;height:460px;background:#151b19;';document.body.append(canvas);const ctx=canvas.getContext('2d');
  for(let frame=0;frame<140;frame++){
   for(const e of R.fx){if(e.id===1103&&e.__trail333){let r=fires.get(e);if(!r)fires.set(e,r={dir:e.__trail333.dir,distance:Math.hypot(e.__trail333.x-200,e.__trail333.y-330),end:e.__trail333.end,frames:new Set});if(e.t>=0&&e.t<e.life)r.frames.add(Math.floor(e.t*1000/e.meta.fly.ms)%e.meta.fly.n)}}
   const activeHeads=R.fx.filter(e=>e.id===1073&&e.t>=0),activeCompanions=R.fx.filter(e=>e.id===1101&&e.t>=0);
   for(const e of activeCompanions){const h=activeHeads.find(h=>h.dir===e.__companion333?.dir);if(h)companionsStillAligned.push(Math.hypot(h.x-e.x,h.y-e.y)<1e-6)}
   peak=Math.max(peak,R.fx.length);
   if(frame===65){ctx.fillStyle='#151b19';ctx.fillRect(0,0,960,460);ctx.save();ctx.translate(70,-100);CX=ctx;for(const e of R.fx)drawFx(e);CX=originalContext;ctx.restore();ctx.fillStyle='#e8edeb';ctx.font='16px sans-serif';ctx.fillText('Thời Thặng Lục Long · 3 tia / 60° · tầm 384',20,30);screens.push(frame)}
   tick(1/60);if(frame%8===0)await new Promise(r=>setTimeout(r,0));
  }
  CX=originalContext;
  const snapshot={heads:geometry,companions:companionGeometry,aligned:companionsStillAligned.every(Boolean),fires:[...fires.values()].map(f=>({...f,frames:[...f.frames]})),peak,remaining:VLI_ADVANCED_SKILLS.status().active,groups:VLI_ADVANCED_SKILLS.status().piercingGroups};
  // Exercise each faction attack's primary, secondary and end events at its live maximum reach.
  const catalog=[];for(const [name,fac]of Object.entries(FAC))for(const id of fac.skills){const skill=SK[id];if(!skill?.enemy)continue;S.fac=name;S.sk={[id]:20};const P=calc(),attack=activeInfo(P,skill,20);R.P=P;R.life=P.life;R.mana=P.mana;R.fx=[];R.hitSeq=[];R.enemies=[];R.manualCast296=null;
   const end={x:H.x+(attack.melee?100:attack.rad),y:H.y,hp:1e9,r:18};skillFx(H,end,attack);let bad=false,events=R.fx.length;
   for(let i=0;i<180;i++){for(const e of R.fx){if((e.k==='mis'||e.k==='adv310-flight')&&![e.x1,e.y1,e.x2,e.y2,e.life,e.t].every(Number.isFinite))bad=true;}tick(1/60)}
   catalog.push({f:name,id,events,bad});
  }
  return{version:document.querySelector('meta[name="game-version"]').content,snapshot,catalog,loopError:loopLast};
 });
 assert.equal(result.version,'20261027-v333');assert.equal(result.snapshot.heads.length,3);assert.deepEqual(result.snapshot.companions,result.snapshot.heads);assert(result.snapshot.aligned);
 const ends=result.snapshot.fires.filter(f=>f.end);assert.equal(ends.length,3);for(const f of ends){assert(Math.abs(f.distance-384)<1e-6);assert.equal(f.frames.length,6)}assert(result.snapshot.fires.filter(f=>f.distance>256).length>=12);
 assert(result.snapshot.peak<100);assert.equal(result.snapshot.remaining,0);assert.equal(result.snapshot.groups,0);assert.equal(result.catalog.length,136);assert.equal(new Set(result.catalog.map(s=>s.f)).size,10);assert(result.catalog.every(s=>!s.bad));assert.equal(result.loopError,'');assert.deepEqual(errors,[]);
 if(process.argv.includes('--screenshot'))await page.locator('#fx-proof333').screenshot({path:path.join(__dirname,'../../companion-fx-v333-proof.png')});
 console.log(JSON.stringify({version:result.version,heads:3,fan:60,companions:result.snapshot.companions.length,aligned:result.snapshot.aligned,fires:result.snapshot.fires.length,endpointFireDistances:ends.map(f=>f.distance),fullEndpointFrames:ends.map(f=>f.frames.length),peak:result.snapshot.peak,skills:result.catalog.length,factions:10,cleanup:true,errors}));
}finally{await browser.close()}})().catch(e=>{console.error(e.stack);process.exitCode=1});
