const fs=require('fs'),path=require('path'),{chromium}=require(path.resolve(path.dirname(process.execPath),'../node_modules/playwright')),root=path.resolve(__dirname,'..');
(async()=>{const browser=await chromium.launch({channel:'msedge',headless:true});try{const p=await browser.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));if(!process.argv.includes('--live'))await p.route('https://hungp.pages.dev/**',route=>{const u=new URL(route.request().url()).pathname;if(u==='/'||u==='/index.html'||/^\/assets\/game\.hungp-v\d+\.js$/.test(u)||u==='/version.json'||u.startsWith('/fx/advanced-v310/')||u.startsWith('/img/s/advanced-v310/'))return route.fulfill({contentType:u.endsWith('.js')?'text/javascript':u.endsWith('.json')?'application/json':u.endsWith('.webp')?'image/webp':u.endsWith('.png')?'image/png':'text/html',body:fs.readFileSync(path.join(root,/^\/assets\/game\.hungp-v\d+\.js$/.test(u)&&process.argv.includes('--baseline')?'assets/game.hungp-v290.js':u==='/'?'index.html':u.slice(1)))});return route.continue()});await p.goto('https://hungp.pages.dev/');await p.waitForFunction(()=>window.VLI_ADVANCED_SKILLS?.version==='310'&&window.VLI_ADVANCED_PASSIVES,null,{timeout:45000});const report=await p.evaluate(async()=>{
 stopGameLoop();const check=(v,m)=>{if(!v)throw Error(m)},data=VLI_ADVANCED_SKILLS.data,rows=[],oldSkills={...SK};H.x=200;H.y=320;AR.w=1400;AR.h=1000;CAM.x=CAM.y=0;
 for(const faction of Object.values(FAC)){
  S=newSave();S.fac=faction.key;S.sex=['emei','cuiyan'].includes(S.fac)?1:0;S.lvl=200;S.skPts=2000;S.autoAtk=false;R.P=calc();R.town=true;R.deadT=0;R.fx=[];R.aiPlayers=[];R.hitSeq=[];R.txt=[];R.enemies=[];SAVE_LOCK=false;
  const advanced=Object.values(data.skills).filter(s=>s.f===S.fac);check(advanced.length>=3,'Missing faction '+S.fac);
  for(const skill of advanced){check(FAC[S.fac].skills.includes(skill.id),'Not in skill UI');check(skillLearnPoint(skill.id),'Cannot learn '+skill.id);check(S.sk[skill.id]===1,'Learn did not persist');check(skillLearnPoint(skill.id,Math.min(SK[skill.id].max-1,19)),'Cannot upgrade '+skill.id)}
  R.P=calc();const attacks=R.P.actives.filter(a=>data.skills[a.id]);check(attacks.length===advanced.filter(s=>s.tier===150).length,'Not usable '+S.fac);
  for(const attack of attacks){
   R.fx=[];R.hitSeq=[];R.txt=[];const enemy=makeEnemy(Object.keys(MON)[0],100,'normal',H.x+180,H.y-6);enemy.hp=enemy.max=1e9;enemy.act='hurt';enemy.res={phys:0,fire:0,cold:0,light:0,poison:0};R.enemies=[enemy];
   const stop=performance.now()+20000;while(!VLI_ADVANCED_SKILLS.prepare(attack)){if(performance.now()>stop)throw Error('Warm timeout '+attack.id+' '+JSON.stringify(VLI_MONSTER_HQ.status()));await new Promise(r=>setTimeout(r,20))}
   const drawsBefore=VLI_ADVANCED_SKILLS.status().draws;const hp=enemy.hp;strikeTargets(attack,[enemy],enemy);check(R.fx.some(e=>e.__advanced310),'Missing FX '+attack.id);
   const initial=R.fx.filter(e=>e.__advanced310).map(e=>[e,e.life]);draw(1/60);for(const [effect,life] of initial){check(effect.life===life,'Legacy draw shortened advanced FX '+attack.id);check(R.fx.includes(effect),'Main draw discarded live FX '+attack.id)}
   for(let frame=0;frame<480;frame++){tick(1/60);processSkillHits(1/60);draw(1/60)}
   check(VLI_ADVANCED_SKILLS.status().draws>drawsBefore,'Main renderer skipped FX '+attack.id);check(enemy.hp<hp||enemy.poisonDmg>0,'No damage '+attack.id);check(!R.fx.some(e=>e.__advanced310),'Effect leaked '+attack.id);
   rows.push({faction:S.fac,id:attack.id,name:SK[attack.id].n,damage:true});
  }
 }
 return {skills:Object.keys(data.skills).length,attacks:rows,status:VLI_ADVANCED_SKILLS.status(),memory:VLI_MONSTER_HQ.status()};
});console.log(JSON.stringify(report));await p.evaluate(()=>{S.name='Advanced310';S.autoAtk=false;SAVE_LOCK=false;save();VLI_SAVE278.flush()});await p.reload();await p.waitForFunction(()=>window.VLI_ADVANCED_SKILLS?.version==='310');await p.evaluate(()=>{stopGameLoop();if(S.name!=='Advanced310'||S.sk[717]!==20||S.sk[1080]!==20||S.sk[1081]!==20)throw Error('Advanced skills lost after reload')});await p.click('#tabs [data-t="skill"]');const text=await p.locator('#t-skill').innerText();for(const name of ['Lưỡng Nghi Chân Khí','Cửu Thiên Cương Phong','Thiên Lôi Chấn Nhạc'])if(!text.includes(name))throw Error('Skill missing from UI '+name);console.log(JSON.stringify({skillUI:true,persistsOnF5:true}));if(errors.length)throw Error(errors.join('\n'));}finally{await browser.close()}})().catch(e=>{console.error(e.stack);process.exitCode=1});



