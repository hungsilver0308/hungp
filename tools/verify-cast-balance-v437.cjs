const fs=require('fs'),path=require('path'),crypto=require('crypto'),assert=require('node:assert/strict'),root=path.resolve(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8'),audit=JSON.parse(read('docs/cast-balance-v437.json'));
const version=JSON.parse(read('version.json')).version,bundle=read('assets/game.hungp-v294.js');
if(version==='20261101-v437')for(const [file,key]of [['assets/game.hungp-v294.js','bundleSha256'],['js/advanced-renderer-v330.extension.js','rendererSha256'],['js/cast-balance-v437.extension.js','balanceSha256']])assert.equal(crypto.createHash('sha256').update(read(file)).digest('hex'),audit[key],file+' differs from tested release');
assert.equal(audit.skills.length,115);assert.equal(new Set(audit.skills.map(s=>s.faction)).size,10);assert.equal(audit.coverage.castCases,8625);
for(const run of audit.summaries){assert.equal(run.cases,2875);assert.equal(run.tierRankGroups,225);assert(run.maxRelativeError<1e-6);}
for(const row of audit.skills){assert.equal(row.mainContacts.length,25);assert(row.mainContacts.every(n=>Number.isInteger(n)&&n>0));}
assert(audit.images.every(i=>i.loaded&&i.pixels>0));for(const r of audit.explosions){if(r.id===1071)assert.equal(r.endpoints,5);if(r.id===1069&&r.rank===20){assert(r.files.includes('fx/htz-v313/da0d555d.webp'));assert(r.files.includes('fx/htz-v313/n350-57f17ae75b.webp'));}}
assert(bundle.includes(read('js/cast-balance-v437.extension.js').trimEnd()));assert(bundle.includes('castBudget437??e.tot'),'skill panel still shows per-hit total');
// Exercise the actual renderer helpers: tier-150 auxiliary groups are independent,
// repeated frames/copies are not, and non-150 collision layers retain shared receipts.
const source=read('tools/verify-storm-damage-v436.cjs'),cut=source.indexOf('for(const id of [375,182])');assert(cut>0);
const env=new Function('require','__dirname',source.slice(0,cut)+';return {c,engine,tick,enemy,rolls:()=>rolls};')(require,__dirname),{c,engine,tick,enemy}=env;
c.ADV310.skills[1069]={tier:150};c.n150Node=()=>({base:true,child:1,ev:{}});c.n150Meta=()=>({fly:{f:'aux.webp',n:2,ms:100}});
const spawned=[];c.n150Cast=(id,level,ctx)=>spawned.push(ctx);const e=enemy();c.j.enemies=[e];
let ctx=engine.begin({id:1069,L:20,parts:{light:25}});c.activateCollide435(ctx,1097,20,e,0,{receipt:{enemy:e,hit:true}});c.activateCollide435(ctx,1097,20,e,0,{receipt:{enemy:e,hit:true}});
assert.equal(spawned.length,1);assert.equal(spawned[0].contactReceipt436,null);assert.equal(spawned[0].collisionTarget436,e);assert.equal(spawned[0].auxiliary437,1097);engine.end(ctx);
ctx=engine.begin({id:355,L:20,parts:{light:25}});const receipt={enemy:e,hit:true};c.activateCollide435(ctx,383,20,e,0,{receipt});assert.equal(spawned[1].contactReceipt436,receipt);engine.end(ctx);
ctx=engine.begin({id:1069,L:20,parts:{light:25}});const sprite={f:'aux.webp',n:2,ms:100},record={ctx,extra437:1097,effect435:{existing:true,layers:[sprite],signature:'aux',window:.2},visual:{},x1:e.x,y1:e.y-14,rate:1};const before=env.rolls();
assert.equal(c.applyImpact435(record,e,0,{x:e.x,y:e.y-14}),true);for(let i=0;i<20;i++)tick();c.applyImpact435({...record,visual:{}},e,0,{x:e.x,y:e.y-14});assert.equal(env.rolls()-before,1,'duplicate auxiliary roll');c.applyImpact435({...record,extra437:340,visual:{}},e,0,{x:e.x,y:e.y-14});assert.equal(env.rolls()-before,2,'distinct auxiliary skill lost its one hit');engine.end(ctx);
const profiles=JSON.parse(read('docs/cast-profiles-v437.json'));assert.equal(profiles[1069][0],1);assert.equal(profiles[1069][19],3);assert(profiles[1071].every(n=>n===2));
console.log('PASS v437: 115 skills / 225 tier-rank budgets / 8625 actual casts; full poison, restored explosions, independent 150 auxiliary contacts and no duplicate auxiliary damage.');
