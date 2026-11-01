const fs=require('fs'),path=require('path'),crypto=require('crypto'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8'),audit=JSON.parse(read('docs/cast-balance-v438.json')),bundle=read('assets/game.hungp-v294.js');
if(JSON.parse(read('version.json')).version==='20261101-v438')for(const [file,key]of [['assets/game.hungp-v294.js','bundleSha256'],['js/advanced-renderer-v330.extension.js','rendererSha256'],['js/cast-balance-v437.extension.js','balanceSha256']])assert.equal(crypto.createHash('sha256').update(read(file)).digest('hex'),audit[key],file+' differs from tested release');
assert.equal(audit.skills.length,115);assert.equal(new Set(audit.skills.map(s=>s.faction)).size,10);
for(const run of audit.summaries){assert(run.cases>=460);assert(run.maxRelativeError<1e-6);assert(run.tierRankGroups>=36);}
assert(audit.coverage.castCases>=8625);assert.deepEqual([...new Set(audit.summaries.map(r=>r.fps))].sort((a,b)=>a-b),[15,30,60]);
const profiles=JSON.parse(read('docs/cast-profiles-v438.json')),moduleSource=read('js/cast-balance-v437.extension.js');
assert(moduleSource.includes('const profiles='+JSON.stringify(profiles)+','));assert(bundle.includes(moduleSource.trimEnd()));
for(const row of audit.skills){assert.deepEqual(row.mainContacts,profiles[row.id]);assert.equal(row.mainContacts.length,25);assert(row.mainContacts.every(n=>Number.isInteger(n)&&n>0));}
assert(audit.images.every(i=>i.loaded&&i.pixels>0));
// Use the actual collision implementation with an advancing clock. Repeated graphics
// cannot acquire another damage roll after their animation has expired. Distinct
// authored launch slots, return phases, targets and casts remain independent.
const source=read('tools/verify-storm-damage-v436.cjs'),cut=source.indexOf('for(const id of [375,182])');
const env=new Function('require','__dirname',source.slice(0,cut)+';return {c,engine,tick,enemy,rolls:()=>rolls};')(require,__dirname),{c,engine,tick,enemy}=env;
const e=enemy(),e2=enemy(54);c.j.enemies=[e,e2];const sprite={f:'contact.webp',n:2,ms:100},plan={existing:true,layers:[sprite],signature:'same-contact',window:.2};
const ctx=engine.begin({id:111,L:20,parts:{light:25}}),record={ctx,effect435:plan,visual:{},x1:50,y1:0,rate:1,contactSlot438:0};const before=env.rolls();
assert.equal(c.applyImpact435(record,e,0,{x:50,y:0}),true);
for(let i=0;i<80;i++)tick();
assert.equal(c.applyImpact435({...record,visual:{},x1:75},e,0,{x:75,y:0}),null);assert.equal(env.rolls()-before,1,'expired/cell-shifted copy repeated damage');
assert.equal(c.applyImpact435({...record,contactSlot438:100,visual:{}},e,0,{x:50,y:0}),true);
assert.equal(c.applyImpact435({...record,visual:{}},e,1,{x:50,y:0}),true);
assert.equal(c.applyImpact435({...record,visual:{}},e2,0,{x:50,y:0}),true);assert.equal(env.rolls()-before,4);
engine.end(ctx);const next=engine.begin({id:111,L:20,parts:{light:25}});assert.equal(c.applyImpact435({...record,ctx:next,visual:{}},e,0,{x:50,y:0}),true);engine.end(next);
assert.equal(env.rolls()-before,5,'separate cast lost damage');assert.equal(engine.version,'438');
for(const r of audit.explosions){if(r.id===1071)assert.equal(r.endpoints,5);if(r.id===1069&&r.rank===20){assert(r.files.includes('fx/htz-v313/da0d555d.webp'));assert(r.files.includes('fx/htz-v313/n350-57f17ae75b.webp'));}}
console.log('PASS v438: full-cast budgets at 15/30/60 FPS, immutable contact identity, independent launch slots/return phases/targets/casts, restored explosions and exact calibrated release artifacts.');
