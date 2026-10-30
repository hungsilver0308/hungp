const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const read=p=>fs.readFileSync(p,'utf8').replace(/\r\n/g,'\n'),bundle=read('assets/game.hungp-v294.js');
const previous=read('tools/verify-tianwang-sync-v393.cjs');
let source=previous.slice(previous.indexOf('const data=JSON.parse'),previous.indexOf('for(const id of [1058'));
source=source.replace('let aligning=false;','let aligning=false,clock=0,hits=0;')
 .replace('Yc(){}','Yc(){hits++}')
 .replace('simulationTime:0','simulationTime:clock')
 .replace('compact:(a,keep)=>a.filter(keep)','compact(a,keep){let n=0;for(let k=0;k<a.length;k++)if(keep(a[k]))a[n++]=a[k];a.length=n;return a}')
 .replace('x:400,y:314','x:280,y:314')
 .replace('return c.j.fx.map(e=>({id:e.id,t:e.t,k:e.k}));','return {c,target,tick(dt){clock+=dt;c.window.VLI_RUNTIME_PERF.afterTick()},hits:()=>hits};');
const cast=new Function('bundle','read','vm','assert',source+';return cast;')(bundle,read,vm,assert);
const nStart=bundle.indexOf(' const N150='),native=JSON.parse(bundle.slice(nStart+12,bundle.indexOf(',N150roots=',nStart))),spark=native.missiles[63].fx;
for(const id of [324,325]){
 const f=cast(id,0),flights=f.c.j.fx.filter(e=>e.k==='adv310-flight');assert(flights.length>0);
 assert(f.c.window.VLI_ADVANCED_SKILLS.filesFor(id).includes(spark.van.f),'collision asset is preloaded');
 assert(!f.c.j.fx.some(e=>e.__tianwangHit395),'no impact before flight contact');
 const seen=new Set;let impact=null;
 for(let k=0;k<150;k++){f.tick(1/240);for(const e of f.c.j.fx)if(e.__tianwangHit395===id){seen.add(e);impact??=e;}if(impact)break;}
 assert(impact,`no collision spark ${id}`);assert.equal(impact.__terminalFollow343.target,f.target);
 assert.equal(impact.x,f.target.x);assert.equal(impact.y,f.target.y);
 assert.deepEqual(JSON.parse(JSON.stringify(impact.sprites)),[spark.van,spark.vanb],'exact tier-10 sprite layers');
 f.target.x+=17;f.target.y+=23;f.tick(1/240);
 assert.equal(impact.x,f.target.x);assert.equal(impact.y,f.target.y,'spark follows moving monster');
 for(let k=0;k<20;k++){f.tick(1/240);for(const e of f.c.j.fx)if(e.__tianwangHit395===id)seen.add(e);}
 const hitFlights=flights.filter(e=>e.__dyn354.hits.has(f.target));assert.equal(seen.size,hitFlights.length,'one spark per colliding projectile');
 assert.equal(f.hits(),0,'visual collision does not enqueue extra damage');
 const miss=cast(id,0);miss.c.j.enemies=[];for(let k=0;k<240;k++){miss.tick(1/240);assert(!miss.c.j.fx.some(e=>e.__tianwangHit395),'misses do not create sparks');}
 const moved=cast(id,0);moved.target.y+=200;for(let k=0;k<240;k++){moved.tick(1/240);assert(!moved.c.j.fx.some(e=>e.__tianwangHit395),'a dodged projectile does not create a spark');}
}
const control=cast(10,0);for(let k=0;k<240;k++){control.tick(1/240);assert(!control.c.j.fx.some(e=>e.__tianwangHit395),'other skills preserved');}
console.log('PASS v395: both projectile skills use exact tier-10 contact layers, preload the sprite, follow the hit monster, avoid duplicate/false impacts and add no damage.');
