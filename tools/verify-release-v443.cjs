const fs=require('fs'),path=require('path'),assert=require('node:assert/strict'),crypto=require('crypto'),root=path.resolve(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8'),sha=p=>crypto.createHash('sha256').update(fs.readFileSync(path.join(root,p))).digest('hex');
const audit=JSON.parse(read('docs/release-v443.json')),version=JSON.parse(read('version.json')).version;
if(version==='20261102-v443')for(const file of audit.artifacts)assert.equal(sha(file.path),file.sha256,file.path+' differs from tested release');
assert.equal(audit.baseline,'cbff8c11e8d335bdfc6f3869f12cb6a6220e7c55');assert.equal(audit.balanceUnchanged,true);
for(const run of audit.piercing){assert.equal(run.cases,200);assert.equal(run.monsters,1200);assert.equal(run.bad,0);assert.deepEqual(run.errors,[]);}
for(const run of audit.allSkills){assert.equal(run.cases,2875);assert.equal(run.bad,0);assert.deepEqual(run.errors,[]);assert(run.maxRelativeError<1e-6);}
const renderer=read('js/advanced-renderer-v330.extension.js');assert(read('assets/game.hungp-v294.js').includes(renderer.trimEnd()));
const previous=read('tools/verify-storm-damage-v436.cjs'),end=previous.indexOf('for(const id of [375,182])'),env=new Function('require','__dirname',previous.slice(0,end)+';return {c,engine,tick,enemy,rolls:()=>rolls};')(require,__dirname),{c,engine,tick,enemy}=env;
c.ADV310.skills[1073]={tier:150};const targets=[enemy(50),{...enemy(150),y:64},enemy(250),enemy(-150),{...enemy(150),y:214}];c.j.enemies=targets;
function launch(id=1073){const ctx=engine.begin({id,L:20,parts:{fire:25}}),visual={id:1101,x1:0,y1:0,x2:300,y2:0,t:0,life:1,rate:1},meta={fly:{f:'ball',n:4,ms:55},van:{f:'end',n:8,ms:100}};
 const record=c.nativeRecord433(ctx,{id:1101,ev:{}},20,{x:0,y:0},{x:300,y:0},1,0,0,0,meta,{colVan:1,mk:1},{root:id,rate:1,scale:1.4,primary:false},0,visual,null);engine.end(ctx);return record;}
const before=env.rolls(),ball=launch();assert.equal(ball.colVan,false);assert.equal(ball.radius,72);for(let i=0;i<60;i++)tick();assert.equal(env.rolls()-before,3);assert.deepEqual(targets.map(e=>e.hp),[975,975,975,1000,1000]);assert.equal(engine.status().active,0);
launch();for(let i=0;i<60;i++)tick();assert.deepEqual(targets.map(e=>e.hp),[950,950,950,1000,1000],'new cast must hit independently without per-frame repeats');
const other=launch(1067);assert.equal(other.colVan,true,'unrelated projectile stopped obeying its original collision rule');assert.equal(other.radius,12);other.effect435={...ball.effect435,signature:'control'};for(let i=0;i<60;i++)tick();assert.equal(engine.status().active,0);
if(version==='20261102-v443')assert.equal(sha('js/cast-balance-v437.extension.js'),audit.balanceSha256,'damage formula/contact allocation changed');
console.log('PASS v443: dragon and fireball pierce multiple real-size monsters, one contact per component/target/cast; outside targets spared, other skills and full-cast damage unchanged.');
