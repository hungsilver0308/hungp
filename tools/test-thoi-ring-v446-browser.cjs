const fs=require('fs'),path=require('path'),assert=require('node:assert/strict'),{chromium}=require(path.resolve(path.dirname(process.execPath),'../node_modules/playwright'));
const root=path.resolve(__dirname,'..'),baseline=process.argv.includes('--baseline'),live=process.argv.includes('--live'),fps=Number(process.argv.find(a=>a.startsWith('--fps='))?.slice(6))||60;
(async()=>{const browser=await chromium.launch({channel:'msedge',headless:true});try{
 const page=await browser.newPage({viewport:{width:1280,height:800}}),errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.route('https://hungp.pages.dev/**',async route=>{const u=new URL(route.request().url()),file=path.join(root,u.pathname==='/'?'index.html':u.pathname.slice(1));
  if(u.pathname==='/assets/game.hungp-v294.js'){
   let source=live?await(await route.fetch()).text():fs.readFileSync(path.join(baseline?path.resolve(root,'../qa-v442'):root,'assets/game.hungp-v294.js'),'utf8');
   source=source.replace('function el(e=!1,manualTarget296=null){','window.__thoiHits443=[];window.__thoiRecords443=[];window.__thoiTick443=dt=>{ul(dt);Xc(dt);VLI_RUNTIME_PERF.afterTick()};function el(e=!1,manualTarget296=null){');
   source=source.replace('function register433(ctx,record){','function register433(ctx,record){if(ctx.id===1073)window.__thoiRecords443.push(record);');
   source=source.replace('const receipt={enemy,hit:damage433(r.ctx,enemy)};',"const count445=j.txt.length,hp443=enemy.hp,receipt={enemy,hit:damage433(r.ctx,enemy)};if(r.ctx.id===1073)window.__thoiHits443.push({at:now(),target:enemy.__qa443,node:r.visual?.id,aux:r.extra437||0,damage:hp443-enemy.hp,hit:receipt.hit,x:enemy.x,y:enemy.y,radius:enemy.r,numbers:j.txt.slice(count445).map(t=>({x:t.x,y:t.y,t:t.t,component:t.component444,amount:t.amount444}))});");
   source=source.replace('function el(e=!1,manualTarget296=null){','const oldTc443=Tc;Tc=function(){const result=oldTc443.apply(this,arguments);if(arguments[0]?.id===1073&&arguments[1])arguments[1].__actual443=(arguments[1].__actual443||0)+(Number(result)||0);return result};function el(e=!1,manualTarget296=null){');
   return route.fulfill({body:source,contentType:'text/javascript'});
  }
  if(!live&&fs.existsSync(file)&&fs.statSync(file).isFile())return route.fulfill({path:file});return route.continue();
 });
 await page.goto('https://hungp.pages.dev/',{waitUntil:'domcontentloaded'});await page.waitForFunction(()=>window.__thoiTick443&&VLI_SKILL_TIMING?.status().installed);
 const report=await page.evaluate(async({fps})=>{
  stopGameLoop();closeModal(true);S=newSave();S.lvl=500;S.fac='gaibang';S.eq.weapon=null;S.autoAtk=S.autoBuff=S.autoCurse=false;R.town=true;R.deadT=0;R.field=R.tk=R.dg=R.tyvo=R.tower=null;R.aiPlayers=[];R.ground=[];R.corpses=[];CAM.x=CAM.y=0;H.x=H.y=600;H.animKey=JW.hero.gaibang?.anim;
  const common=calc();Object.assign(common,{skillBonus:{},seriesSkill:0,skillEnhance:0,dmgMul:1,crit:0,series5:0,eng:500,physStat:1,physPct:0});Math.random=()=>.5;
  const rows=[];for(const rank of Array.from({length:25},(_,i)=>i+1))for(let dir=0;dir<8;dir++){
   S.sk[1073]=rank;R.P=common;R.dirty=false;R.life=R.P.life;R.mana=1e9;H.act='at';H.actT=0;R.fx=[];R.hitSeq=[];R.txt=[];window.__thoiHits443=[];window.__thoiRecords443=[];
   const a=activeInfo(R.P,SK[1073],rank);a.useAR=false;a.crit=0;while(!VLI_ADVANCED_SKILLS.prepare(a))await new Promise(r=>setTimeout(r,20));
   const angle=dir*Math.PI/4,ux=Math.cos(angle),uy=Math.sin(angle),targets=[];
   for(const [name,along,side]of [['near',55,0],['middle',150,0],['far',255,0],['edge',235,55],['behind',-240,0],['outside',150,400]]){
    const e=makeEnemy(37,500,'normal',600+ux*along-uy*side,600+uy*along+ux*side);Object.assign(e,{hp:1e8,max:1e8,def:0,res:{phys:0,poison:0,cold:0,fire:0,light:0},series:-1,dummy:true,r:18,__qa443:name,__actual443:0});targets.push(e);
   }
   R.enemies=targets;const began=VLI_SKILL_TIMING.status().simulationTime;strikeTargets(a,[targets[1]],targets[1]);
   for(let k=0;k<Math.ceil(8*fps);k++)__thoiTick443(1/fps);
   rows.push({rank,dir,budget:a.castBudget437,targets:targets.map(e=>({name:e.__qa443,total:e.__actual443,hpLost:e.max-e.hp,hits:__thoiHits443.filter(h=>h.target===e.__qa443).map(h=>({...h,at:h.at-began}))})),fireball:__thoiRecords443.filter(r=>r.visual?.id===1101).map(r=>({pierces:!r.colVan,radius:r.radius,finished:r.done})),active:VLI_COLLISION433.status().active});
  }
  return {fps,rows};
 },{fps});
 const bad=[];for(const row of report.rows){for(const t of row.targets){const ball=t.hits.filter(h=>h.aux==='fireball1101'&&h.hit);if(['near','middle','far','edge'].includes(t.name)){
  if(ball.length!==1||ball.some(h=>!(h.damage>0)))bad.push({rank:row.rank,dir:row.dir,target:t.name,reason:'fireball hit count',actual:ball.length});
  if(t.hits.filter(h=>h.aux===0&&h.node===1073&&h.hit&&h.damage>0).length!==1)bad.push({rank:row.rank,dir:row.dir,target:t.name,reason:'dragon contact not independent of fireball'});
  if(!baseline){const expected=row.rank<=10?2:3;if(t.hits.filter(h=>h.hit).length!==expected)bad.push({rank:row.rank,dir:row.dir,target:t.name,reason:'component count',hits:t.hits});for(const h of t.hits.filter(h=>h.hit)){if(!h.numbers.length||h.numbers.some(n=>Math.abs(n.x-h.x)>.001||n.y<h.y-h.radius-28||n.y>h.y))bad.push({rank:row.rank,dir:row.dir,target:t.name,reason:'HP number not above body',hit:h});}const fire=ball[0]?.numbers[0],head=t.hits.find(h=>h.aux===0&&h.node===1073)?.numbers[0];if(!fire||!head||Math.abs(fire.y-head.y)<6||Math.abs(fire.y-head.y)>16)bad.push({rank:row.rank,dir:row.dir,target:t.name,reason:'head/ball numbers overlap'});}if(!baseline){const ring=t.hits.filter(h=>h.aux===1072&&h.hit);if(row.rank>=11&&(ring.length!==1||ring[0].numbers.length!==1||ring[0].numbers[0].component!=='fire-ring'||!(ring[0].damage>0)))bad.push({rank:row.rank,dir:row.dir,target:t.name,reason:'missing independent fire-ring number',ring});if(row.rank<11&&ring.length)bad.push({rank:row.rank,dir:row.dir,target:t.name,reason:'ring before unlock'});}if(Math.abs(t.total-row.budget)>Math.max(1e-6,row.budget*1e-6))bad.push({rank:row.rank,dir:row.dir,target:t.name,reason:'full-cast damage changed',actual:t.total,expected:row.budget});
 }else if(t.hits.length)bad.push({rank:row.rank,dir:row.dir,target:t.name,reason:'damage outside dragon lanes'});
 if(new Set(t.hits.map(h=>h.aux)).size!==t.hits.length)bad.push({rank:row.rank,dir:row.dir,target:t.name,reason:'repeated contact'});
 }if(row.fireball.some(r=>!r.pierces))bad.push({rank:row.rank,dir:row.dir,reason:'fireball still vanishes on first monster'});if(row.active)bad.push({rank:row.rank,dir:row.dir,reason:'physics not cleaned'});}
 const out={report,errors,bad};fs.writeFileSync(path.join(root,`thoi-piercing-${fps}fps${baseline?'-baseline':live?'-live':''}-v446.json`),JSON.stringify(out,null,2));
 console.log(JSON.stringify({fps,cases:report.rows.length,monsters:report.rows.length*6,errors,bad:bad.length,examples:bad.slice(0,6),level1:report.rows.find(r=>r.rank===1&&r.dir===0)?.targets[0],highLevel:report.rows.find(r=>r.rank===20&&r.dir===0)?.targets[0]}));assert.equal(errors.length,0);if(!baseline)assert.equal(bad.length,0);
 }finally{await browser.close()}})().catch(e=>{console.error(e.stack);process.exitCode=1});
