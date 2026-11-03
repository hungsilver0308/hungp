const fs=require('fs'),path=require('path'),assert=require('node:assert/strict'),{chromium}=require(path.resolve(path.dirname(process.execPath),'../node_modules/playwright'));
const root=path.resolve(__dirname,'..'),mobile=process.argv.includes('--mobile'),live=process.argv.includes('--live'),all=process.argv.includes('--all-ranks'),physical=process.argv.includes('--physical'),fps=Number(process.argv.find(a=>a.startsWith('--fps='))?.split('=')[1])||30;
(async()=>{const b=await chromium.launch({channel:'msedge',headless:true});try{
 const p=await b.newPage(mobile?{viewport:{width:844,height:390},isMobile:true,hasTouch:true,deviceScaleFactor:2}:{viewport:{width:1280,height:800}}),errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 await p.route('https://hungp.pages.dev/**',async r=>{const u=new URL(r.request().url()),file=path.join(root,u.pathname==='/'?'index.html':u.pathname.slice(1));
  if(u.pathname==='/assets/game.hungp-v294.js'){let s=live?await(await r.fetch()).text():fs.readFileSync(file,'utf8');
   s=s.replace('function el(e=!1,manualTarget296=null){',`window.__actual435=[];const qaDamage435=Tc;Tc=function(){const e=arguments[1],before=Math.max(0,e?.poison||0)*Math.max(0,e?.poisonDmg||0),result=qaDamage435.apply(this,arguments);window.__actual435.push({id:Number(arguments[0]?.id),target:e,damage:Number(result)||0,poison:Math.max(0,Math.max(0,e?.poison||0)*Math.max(0,e?.poisonDmg||0)-before)});return result};window.__stage437=(...args)=>Qc(...args);window.__audit435={tick:dt=>{ul(dt);Xc(dt);window.VLI_RUNTIME_PERF.afterTick()},draw:e=>wf(e)};function el(e=!1,manualTarget296=null){`);
   s=s.replace('function applyImpact435(r,enemy,phase,point){const plan=r.effect435;', 'function applyImpact435(r,enemy,phase,point){const plan=r.effect435;');
   s=s.replace('const receipt={enemy,hit:damage433(r.ctx,enemy)};', "const hp440=enemy.hp,poison440=(enemy.poison||0)*(enemy.poisonDmg||0),receipt={enemy,hit:damage433(r.ctx,enemy)};window.__impacts440?.push({root:r.ctx.id,aux:r.extra437||0,files:plan.layers.map(s=>s.f),hit:receipt.hit,damage:hp440-enemy.hp,poison:(enemy.poison||0)*(enemy.poisonDmg||0)-poison440});");
   s=s.replace('function n150Cast(id,level,ctx,at,wait,depth){', "function n150Cast(id,level,ctx,at,wait,depth){if(ctx.damage433&&!ctx.primary)window.__children440?.push({root:ctx.root,node:id,aux:ctx.auxiliary437||0,role:ctx.role435||'',shared:!!ctx.contactReceipt436,confirmed:!!ctx.contactReceipt436?.hit});");
   return r.fulfill({body:s,contentType:'text/javascript'});}
  if(!live&&fs.existsSync(file)&&fs.statSync(file).isFile())return r.fulfill({path:file});return r.continue();
 });
 await p.goto('https://hungp.pages.dev/',{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>window.__audit435&&window.VLI_COLLISION433&&window.VLI_KHANG_LONG_PIERCE&&window.VLI_SKILL_TIMING?.status().installed&&window.VLI_CAST_ORIGIN450?.status().installed);await p.waitForTimeout(500);
 const report=await p.evaluate(async({all,physical,fps})=>{
  stopGameLoop();closeModal(true);S=newSave();S.lvl=500;S.fac='shaolin';S.eq.weapon=null;S.autoAtk=S.autoCurse=S.autoBuff=false;R.town=true;R.deadT=0;R.aiPlayers=[];R.field=R.tk=R.dg=R.tyvo=R.tower=null;R.corpses=[];R.ground=[];CAM.x=CAM.y=0;H.x=320;H.y=260;
  const ids=new Set,owners={};for(const [fac,f]of Object.entries(FAC))for(const id of f.skills||[]){ids.add(Number(id));owners[id]=fac;}
  for(const s of Object.values(VLI_ADVANCED_SKILLS.data.skills)){ids.add(Number(s.id));owners[s.id]=s.f;}
  const common=calc();Object.assign(common,{skillBonus:{},seriesSkill:0,skillEnhance:0,dmgMul:1,crit:0,series5:0,eng:physical?0:500,physStat:physical?3:1,physPct:physical?100:0});const rows=[],excluded=[],assets=new Map,ranks=all?Array.from({length:25},(_,i)=>i+1):[1,10,20,25];Math.random=()=>.5;
  const stats=()=>VLI_COLLISION433.status();
  async function ready(a){const limit=performance.now()+30000;while(!VLI_ADVANCED_SKILLS.prepare(a)){if(performance.now()>limit)throw Error('prepare timeout '+a.id);await new Promise(r=>setTimeout(r,20));}
   const fx=JFX.m?.[JFX.f?.[a.id]?.c||JFX.s?.[a.id]],hit=fx?.hit;if(hit){const im=img(hit.f);if(!im.complete)await new Promise(resolve=>{im.addEventListener('load',resolve,{once:true});im.addEventListener('error',resolve,{once:true});setTimeout(resolve,5000)});}}
  for(const id of [...ids].sort((a,b)=>a-b)){
   if(!SK[id]){excluded.push({id,reason:'not learnable'});continue;}
   S.fac=owners[id]||'shaolin';S.sex=0;H.animKey=JW.hero[S.fac]?.anim;R.P=common;R.life=R.P.life;R.mana=1e9;
   const sample=activeInfo(R.P,SK[id],20);if(!sample.parts||!Object.values(sample.parts).some(v=>v>0)){excluded.push({id,name:SK[id].n,fac:S.fac,reason:'support/passive; no attack damage'});continue;}
   await ready(sample);await new Promise(r=>setTimeout(r,120));
   for(const level of ranks){S.sk[id]=level;R.P=common;R.dirty=false;H.x=320;H.y=260;H.act='at';H.actT=0;H.dir=2;R.fx=[];R.hitSeq=[];R.txt=[];window.__actual435=[];window.__impacts440=[];window.__children440=[];
    const a=activeInfo(R.P,SK[id],level);a.useAR=false;a.crit=0;
    const distance=Math.min(a.melee?35:100,Math.max(8,a.rad*.4)),e=makeEnemy(37,500,'normal',320+distance,260);Object.assign(e,{hp:1e12,max:1e12,def:0,series:-1,res:{phys:0,poison:0,cold:0,fire:0,light:0},dummy:true,r:3000});R.enemies=[e];
    const ai452={x:H.x,y:H.y,lvl:500,fac:S.fac,sex:0,sk:{[id]:level},avatar:{eq:{}},hp:1e8,max:1e8,mana:1e8,maxMana:1e8};R.aiCastSource=ai452;const before=stats(),receipts=new Set,events=[],layerSeen=new Set,layers=[];strikeTargets(a,[e],e);Math.random=()=>0;__stage437(a,e,[e]);Math.random=()=>.5;R.aiCastSource=null;let elapsed=0;
    for(let k=0;k<Math.ceil(20*fps);k++){__audit435.tick(1/fps);elapsed+=1/fps;
     for(const fx of R.fx)if(fx.__logicalImpact435?.targets.has(e)&&!receipts.has(fx)){receipts.add(fx);events.push(fx);}
     for(const fx of R.fx)if(fx.__impactLayer436&&!layerSeen.has(fx)){layerSeen.add(fx);layers.push(fx);}
     if(elapsed>=3&&stats().active===0&&R.hitSeq.length===0)break;
    }
    const after=stats(),hits=after.hits-before.hits,impacts=after.impacts-before.impacts,attempts=after.attempts-before.attempts,actual=window.__actual435.filter(h=>h.id===id&&h.target===e).length;
    const files=[...new Set(events.flatMap(fx=>fx.sprites?.map(s=>s.f)||(fx.s?[fx.s.f]:[fx.meta?.fly?.f,fx.meta?.flyb?.f].filter(Boolean))))];
    for(const fx of events.concat(layers)){const sprites=fx.sprites||(fx.s?[fx.s]:[fx.meta?.fly,fx.meta?.flyb].filter(Boolean));for(const sp of sprites){if(!assets.has(sp.f))assets.set(sp.f,{sprite:sp,event:fx,skill:id,level});}}
    rows.push({children:window.__children440.slice(),impactDetails:window.__impacts440.slice(),id,name:a.n,fac:S.fac,level,castTier:a.castTier437,expected:a.castBudget437,total:window.__actual435.filter(h=>h.target===e).reduce((n,h)=>n+h.damage+h.poison,0),calls:window.__actual435.filter(h=>h.target===e).map(h=>({id:h.id,damage:h.damage,poison:h.poison})),tier:SK[id].tier||Number(SK[id].learn)||(SK[id].req<=1?10:SK[id].req+10),req:SK[id].req,learn:SK[id].learn,missiles:after.missiles-before.missiles,attempts,hits,impacts,actualDamageCalls:actual,logicalEffects:events.length,generated:events.filter(f=>f.k==='adv310-contact435').length,merged:after.merged435-before.merged435,files,active:after.active,damage:e.max-e.hp,poison:Math.max(0,e.poison||0)*Math.max(0,e.poisonDmg||0)});
   }
  }
  const images=[];
  return {fps,version:VLI_COLLISION433.version,rows,excluded,images,stats:stats()};
 },{all,physical,fps});
 fs.writeFileSync(path.join(root,`ai-balance-${physical?'physical':'magic'}-${all?'all-ranks':'ranks'}-${fps}fps-${mobile?'mobile':'desktop'}${live?'-live':''}-collision-v450.json`),JSON.stringify({report,errors},null,2));
 const legacy=JSON.parse(fs.readFileSync(path.join(root,'docs/cast-balance-v438.json'))),old=legacy.summaries.find(x=>x.name===(physical?'physical-all-ranks-60fps-desktop':'magic-all-ranks-30fps-desktop')).groupBudgets;for(const r of report.rows)assert(Math.abs(r.expected-old[r.castTier+':'+r.level])<1e-8,'v438 total budget changed '+r.id);assert.equal(errors.length,0);for(const r of report.rows){if(r.id===1073)assert.equal(r.impactDetails.filter(x=>x.aux==='fireball1101'&&x.hit).length,1,'one independent fireball hit');if(r.id===368&&r.level>=16)assert.equal(r.impactDetails.filter(x=>x.aux===162&&x.hit).length,1,'one final ring hit');}for(const r of report.rows)if(r.id===1067&&r.level>=11){const heads=r.impactDetails.filter(x=>x.aux===1095&&x.files.includes('fx/htz-v313/1fba1cb2.webp'));assert.equal(heads.length,1,'one skull contact per target');assert.equal(r.impactDetails.filter(x=>x.aux===0&&x.hit).length,2,'two U Hon projectiles must deal their allocated damage');assert(heads[0].hit&&heads[0].damage+heads[0].poison>0,'skull did no damage');}const groups=new Map;for(const row of report.rows){const key=row.castTier+':'+row.level;if(groups.has(key))assert(Math.abs(groups.get(key)-row.expected)<1e-7,'same-tier mismatch '+key);else groups.set(key,row.expected);}const bad=report.rows.filter(r=>!Number.isFinite(r.expected)||Math.abs(r.total-r.expected)>Math.max(1e-6,r.expected*1e-6));console.log(JSON.stringify({version:report.version,cases:report.rows.length,groups:groups.size,bad:bad.length,examples:bad.slice(0,10).map(r=>({id:r.id,L:r.level,expected:r.expected,total:r.total,calls:r.calls})),errors}));if(bad.length)process.exitCode=1;
 }finally{await b.close()}})().catch(e=>{console.error(e.stack);process.exitCode=1});
