const fs=require('fs'),path=require('path'),{chromium}=require(path.resolve(path.dirname(process.execPath),'../node_modules/playwright')),root=path.resolve(__dirname,'..');(async()=>{const b=await chromium.launch({channel:'msedge',headless:true});try{const p=await b.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));if(!process.argv.includes('--live'))await p.route('https://hungp.pages.dev/**',async r=>{const u=new URL(r.request().url()).pathname;if(u==='/'||u.includes('game.hungp-v197.js'))return r.fulfill({contentType:u==='/'?'text/html':'text/javascript',body:fs.readFileSync(path.join(root,u==='/'?'index.html':u.slice(1)))});return r.continue()});await p.goto('https://hungp.pages.dev/');await p.waitForFunction(()=>window.VLI_VISUAL_COMBAT?.status().installed,{timeout:45000});const report=await p.evaluate(async()=>{
 stopGameLoop();S=newSave();S.lvl=150;S.autoAtk=false;R.deadT=0;R.dirty=false;R.town=true;R.field=null;R.aiPlayers=[];R.fx=[];R.enemies=[];H.x=100;H.y=120;
 const files=new Set();function gather(v){if(!v||typeof v!=='object')return;if(v.f&&v.w)files.add(v.f);for(const x of Object.values(v))gather(x)}gather(JFX);const packed=await fetch('/assets/game.hungp-v197.js').then(r=>r.text());for(const m of packed.matchAll(/"f":"(fx\/pc-hq-v194\/[^" ]+)"/g))files.add(m[1]);for(const f of ['fx/st2_207.webp','fx/phi-long/A31B9F04_native.webp'])files.add(f);const missing=[];await Promise.all([...files].map(async f=>{const im=img(f);try{await im.decode();for(let i=0;i<60&&!imageReady(im);i++)await new Promise(requestAnimationFrame);if(!imageReady(im))missing.push(f)}catch{missing.push(f)}}));
 const tid=Object.keys(MON)[0],canvas=document.createElement('canvas');canvas.width=canvas.height=32;const cx=canvas.getContext('2d',{willReadFrequently:true});
 function enemy(x,y){const e=makeEnemy(tid,1,'normal',x,y);e.hp=e.max=1e9;e.act='hurt';e.res={phys:0,fire:0,cold:0,light:0,poison:0};return e}
 function point(e){if(e.k==='line')return {x:(e.x1+e.x2)/2,y:(e.y1+e.y2)/2};for(const p of VLI_VISUAL_COMBAT.drawings(e)){
  cx.clearRect(0,0,32,32);cx.drawImage(p.image,p.sx,p.sy,p.sw,p.sh,0,0,32,32);const rgba=cx.getImageData(0,0,32,32).data;let best=-1,score=-Infinity;
  for(let i=0;i<1024;i++){const a=rgba[i*4+3],x=i%32,y=Math.floor(i/32),value=a-Math.hypot(x-15.5,y-15.5);if(a>=24&&value>score){score=value;best=i}}
  if(best<0)continue;const u=((best%32)+.5)/32,v=(Math.floor(best/32)+.5)/32,x=p.dx+p.dw*u,y=p.dy+p.dh*v,[a,b,c,d,tx,ty]=p.m;return {x:a*x+c*y+tx,y:b*x+d*y+ty};
 }return null}
 const rows=[],failures=[];
 for(const f of Object.values(FAC)){S.fac=f.key;for(const id of f.skills){const raw=SK[id];if(!isAttack(raw))continue;
  R.P=calc();R.life=R.P.life;R.mana=R.P.mana;R.dirty=false;R.fx=[];R.hitSeq=[];const primary=enemy(340,120),late=enemy(10000,10000);R.enemies=[primary,late];
  const attack={id,L:20,rate:1,strikes:1,parts:{phys:100},series:0,series5:0,crit:0,useAR:false,rad:150,melee:!!raw.melee,nMis:skillMissiles(raw,20)||1,form:skillForm(raw,20)};
  const initial=primary.hp;strikeTargets(attack,[primary],primary);if(primary.hp!==initial||R.hitSeq.some(h=>h.attack?.id===id))failures.push({id,reason:'legacy scheduled/immediate damage'});primary.x=10000;primary.y=10000;
  let spot=null,source=null;for(let i=0;i<240&&!spot;i++){for(const e of R.fx){if(!e.__visualCombat||e.t<0||e.t>=e.life-.05)continue;const p=point(e);if(p){spot=p;source=e;break}}if(!spot)tick(1/120)}
  if(!spot){failures.push({id,name:raw.n,reason:'no damaging image found',fx:R.fx.map(e=>({k:e.k,file:e.s?.f,t:e.t,life:e.life,managed:e.__visualCombat,cast:e.__visualCastOnly}))});continue}
  late.x=spot.x;late.y=spot.y+14;late.r=24;const before=late.hp;tick(1/120);let delta=before-late.hp;
  if(!(delta>0)){for(let i=0;i<5&&delta<=0;i++){tick(1/120);delta=before-late.hp}}
  if(!(delta>0))failures.push({id,name:raw.n,reason:'late entrant not damaged'});if(primary.hp!==initial)failures.push({id,reason:'remote selected target damaged'});
  const t=source.t;stepFx(source,5);if(source.t!==t)failures.push({id,reason:'render advances physics twice'});
  rows.push({faction:f.key,id,name:raw.n,damageToLateEntrant:delta,managedEffects:R.fx.filter(e=>e.__visualCombat).length});
 }}
 return {factions:Object.keys(FAC).length,attackSkills:rows.length,missing,failures,rows,status:VLI_VISUAL_COMBAT.status()};
 });fs.writeFileSync(path.join(root,'tools/visual-combat-v218.json'),JSON.stringify({...report,pageErrors:errors},null,2));console.log(JSON.stringify({...report,rows:undefined,pageErrors:errors}));if(report.attackSkills!==91||report.missing.length||report.failures.length||errors.length||report.status.maskErrors)process.exitCode=1;}finally{await b.close()}})().catch(e=>{console.error(e.stack);process.exitCode=1});
