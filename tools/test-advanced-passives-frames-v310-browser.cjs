const fs=require('fs'),path=require('path'),{chromium}=require(path.resolve(path.dirname(process.execPath),'../node_modules/playwright')),root=path.resolve(__dirname,'..');
(async()=>{const browser=await chromium.launch({channel:'msedge',headless:true});try{const p=await browser.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));if(!process.argv.includes('--live'))await p.route('https://hungp.pages.dev/**',route=>{const u=new URL(route.request().url()).pathname;if(u==='/'||u==='/index.html'||/^\/assets\/game\.hungp-v\d+\.js$/.test(u)||u==='/version.json'||(u.startsWith('/fx/advanced-v310/')||u.startsWith('/fx/htz-v313/'))||u.startsWith('/img/s/advanced-v310/'))return route.fulfill({contentType:u.endsWith('.js')?'text/javascript':u.endsWith('.json')?'application/json':u.endsWith('.webp')?'image/webp':u.endsWith('.png')?'image/png':'text/html',body:fs.readFileSync(path.join(root,u==='/'?'index.html':u.slice(1)))});return route.continue()});await p.goto('https://hungp.pages.dev/');await p.waitForFunction(()=>window.VLI_ADVANCED_SKILLS?.version==='313'&&window.VLI_ADVANCED_PASSIVES,null,{timeout:45000});
const report=await p.evaluate(async resources=>{
 stopGameLoop();const check=(v,m)=>{if(!v)throw Error(m)},data=VLI_ADVANCED_SKILLS.data,results=[];
 function setup(id){S=newSave();S.fac=data.skills[id].f;S.sex=['emei','cuiyan'].includes(S.fac)?1:0;S.lvl=200;S.autoAtk=false;S.sk[id]=20;R.fx=[];R.hitSeq=[];R.aiPlayers=[];R.enemies=[];R.town=false;R.deadT=0;R.quiet=false;R.P=calc();R.life=R.P.life;R.mana=R.P.mana;H.x=200;H.y=320;H.act='st';return R.P}
 function monster(){const e=makeEnemy(Object.keys(MON)[0],100,'normal',260,320);e.hp=e.max=1e9;e.res={phys:50,fire:50,cold:50,light:50,poison:50};e.ar=100000;return e}
 for(const id of Object.keys(data.mechanics120).map(Number)){
  const P=setup(id),v=VLI_ADVANCED_PASSIVES.values(id),enemy=monster();R.enemies=[enemy];
  if(id===708){delete S.sk[id];const base=calc();S.sk[id]=20;check(P.res.phys>base.res.phys&&P.regen>base.regen&&P.blockRate>base.blockRate,'708 bonuses missing')}
  if(id===709)check(P.retMeleeP>=v.reflectPct&&P.retRangedP>=v.reflectPct,'709 reflection missing');
  if(id===712)for(const support of data.support120)check(P.skAdd[support]===v.supportLevels,'712 support missing');
  if([710,713,715,716,717].includes(id)){
   R.life=P.life*.2;if(id===715)R.enemies=[enemy,monster(),monster()];VLI_ADVANCED_PASSIVES.tick(0);const state=VLI_ADVANCED_PASSIVES.state();check(state.until>skClock(),'Passive did not activate '+id);
   if(id===710){const boosted=calc();delete S.sk[id];const baseline=calc();S.sk[id]=20;check(boosted.dmgMul>baseline.dmgMul,'710 damage boost missing')}
   if(id===713||id===716){const hp=R.life;enemyHit(enemy);check(R.life===hp,'Immunity failed '+id)}
   if(id===713)drawHeroAnim('hero','st',0,0,H.x,H.y,HERO_SCALE,1);
   if(id===715)check(R.enemies.every(e=>e.stun>=v.durationSeconds),'Fear missing');
   if(id===717){const before=state.shield;check(absorbDamageWithMana(100)===0&&state.shield===before-100,'Shield failed');check(calc().speed>P.speed,'Shield movement bonus missing')}
  }
  if(id===711||id===714){const random=Math.random;Math.random=()=>0;try{const attack={id:0,parts:id===711?{poison:1000}:{phys:1000},tot:1000,useAR:false,crit:0,series:0,series5:0,ignore:0,stun:0,resIgnore:{}};heroHit(attack,enemy,P);}finally{Math.random=random}
   if(id===711)check(enemy.poisonDmg>0&&enemy.poison>0&&VLI_ADVANCED_PASSIVES.state().cd>skClock(),'Pure-poison proc missing');
   if(id===714){check(enemy.res.phys===50-v.reducePhysResPct&&enemy.res.fire===50-v.reduceFireResPct,'Resistance proc missing '+JSON.stringify({res:enemy.res,hp:enemy.hp,id:VLI_ADVANCED_PASSIVES.state().id,cd:VLI_ADVANCED_PASSIVES.state().cd,clock:skClock()}));skillSysTick(v.durationSeconds+.1);check(enemy.res.phys===50&&enemy.res.fire===50,'Resistance effect not restored')}
  }
  results.push({id,name:SK[id].n,working:true});
 }
 R.town=true;R.enemies=[];R.aiPlayers=[];CAM.x=CAM.y=0;AR.w=1400;AR.h=1000;
 const sprites=[];function walk(value){if(!value||typeof value!=='object')return;if(value.f&&value.n&&value.ms)sprites.push(value);for(const v of Object.values(value))if(v&&typeof v==='object')walk(v)}walk(data.fx);walk(data.custom);
 const canvas=document.createElement('canvas');canvas.width=canvas.height=2048;const ctx=canvas.getContext('2d'),original=CX;CX=ctx;const draw=ctx.drawImage.bind(ctx);let crops=0;
 ctx.drawImage=function(image,...args){if(args.length===8){const [x,y,w,h]=args;check(x>=0&&y>=0&&x+w<=image.naturalWidth+.01&&y+h<=image.naturalHeight+.01,'Bad frame crop');crops++}return draw(image,...args)};
 let frames=0;try{for(const sprite of sprites){const info=resources.find(r=>r.path===sprite.f);check(info,'Missing asset metadata');const end=performance.now()+15000;while(!VLI_MONSTER_HQ.residentImage(sprite.f,info.width,info.height,200,300,true)){if(performance.now()>end)throw Error('Image budget deadlock '+sprite.f);await new Promise(r=>setTimeout(r,20))}
  for(let dir=0;dir<(sprite.d||1);dir++)for(let f=0;f<sprite.n;f++){check(VLI_ADVANCED_SKILLS.drawSprite(sprite,dir*16/(sprite.d||1),(f+.25)*sprite.ms/1000,200,300,false,1),'Frame failed '+sprite.f+' '+f);frames++}
 }}finally{CX=original}
 return {passives:results,sprites:sprites.length,frames,crops,memory:VLI_MONSTER_HQ.status()};
},JSON.parse(fs.readFileSync(path.join(root,'tools/skills-v310/resources.json'),'utf8')));console.log(JSON.stringify(report));if(errors.length)throw Error(errors.join('\n'));}finally{await browser.close()}})().catch(e=>{console.error(e.stack);process.exitCode=1});

