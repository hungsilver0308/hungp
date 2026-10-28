const fs=require('fs'),assert=require('node:assert/strict');
const test=fs.readFileSync('tools/verify-combat-mobility-v342.cjs','utf8');
const {fixture,data}=new Function('require',test.slice(0,test.indexOf('const eligible='))+';return {fixture,data};')(require);
let effects=0;const audit=[];
for(const id of fixture().api.piercingSkills()){
 const f=fixture(),near={x:290,y:294,r:18,hp:1000},far={x:440,y:294,r:18,hp:1000};f.c.j.enemies=[near,far];f.c.Zc({id,rad:384,rangeScale296:.65,parts:{fire:123}},[near],near);
 const flights=f.c.j.fx.filter(e=>e.__piercingFlight343),seen=new Set,targets=new Set,offsets=new Map,frames=new Map;assert(flights.length);
 for(let i=0;i<480;i++){
  for(const e of f.c.j.fx){
   if(e.__advancedImpact339===id){assert(e.__terminalFollow343,'Impact is not attached');targets.add(e.__terminalFollow343.target);seen.add(e);if(!offsets.has(e))offsets.set(e,[e.x-e.__terminalFollow343.target.x,e.y-e.__terminalFollow343.target.y]);const offset=offsets.get(e);if(e.k==='adv310-static'){assert(Math.abs(e.x-e.__terminalFollow343.target.x-offset[0])<1e-6);assert(Math.abs(e.y-e.__terminalFollow343.target.y-offset[1])<1e-6);}assert.equal(e.__terminalFollow343.x,e.__terminalFollow343.target.x);if(e.sprites)for(const s of e.sprites){let set=frames.get(s);if(!set)frames.set(s,set=new Set);set.add(Math.min(s.n-1,Math.floor(e.t*1000/s.ms)));}}
   // Any direct flight ending must be an attached impact, never an endpoint burst.
   if(e.k==='adv310-static'&&!e.__advancedImpact339&&!e.__advancedEndpoint345){for(const ray of flights)assert(!e.sprites.some(s=>[ray.meta.hit,ray.meta.hitb,ray.meta.van,ray.meta.vanb].includes(s)),'Endpoint ending remains '+id);}
  }
  if(i===30){near.x+=5;near.y+=7;far.x+=5;far.y+=7;}
  f.tick(1/120);
 }
 assert.equal(f.hits.length,2,'Damage changed '+id);assert.equal(targets.size,2,'Missing target ending '+id);assert.equal(f.api.status().piercingGroups,0);assert.equal(f.api.status().active,0,'Leaked terminal FX '+id);effects+=seen.size;audit.push({id,impacts:seen.size});
}
// Empty flights never create their own ending, including Thoi Thang's companion.
for(const id of fixture().api.piercingSkills()){
 const f=fixture(),target={x:300,y:294,hp:1000};f.c.Zc({id,rad:384,parts:{}},[target],target);const endings=new Set;for(const e of f.c.j.fx.filter(e=>e.__piercingFlight343))for(const k of ['hit','hitb','van','vanb'])if(e.meta[k])endings.add(e.meta[k]);
 for(let i=0;i<360;i++){for(const e of f.c.j.fx)if(e.k==='adv310-static'&&!e.__advancedEndpoint345)assert(!e.sprites.some(s=>endings.has(s)),'Empty-flight ending '+id);f.tick(1/120);}assert.equal(f.hits.length,0);assert.equal(f.api.status().active,0);
}
// Keep all authored front/back layers, directions and 5 frames / 280ms.
{
 const f=fixture(),rule=data.fx.f[1074],meta=data.fx.m[rule.c],saved={...meta},oldEC=rule.ec,oldEV=rule.ev;
 try{const front={f:'front.webp',n:5,ms:56},back={f:'back.webp',n:5,ms:56};meta.hit=front;meta.hitb=back;meta.van=meta.vanb=null;rule.ec=1064;rule.ev=1095;
 const target={x:290,y:294,r:18,hp:1000};f.c.j.enemies=[target];f.c.Zc({id:1074,rad:384,parts:{}},[target],target);let ending,layered=false;const frames=new Set;
 for(let i=0;i<240;i++){for(const e of f.c.j.fx.filter(e=>e.__advancedImpact339===1074)){if(e.sprites?.includes(front)){ending=e;assert(e.sprites.includes(back));if(e.t<.28)frames.add(Math.floor(e.t*1000/56));}else layered=true;}if(ending&&i%10===0){target.x+=1;target.y+=1;}f.tick(1/120);}assert.deepEqual([...frames],[0,1,2,3,4]);assert(layered,'Missing ec/ev secondary ending');assert.equal(f.hits.length,1);assert.equal(f.api.status().active,0);
 }finally{Object.assign(meta,saved);rule.ec=oldEC;rule.ev=oldEV;}
}
console.log(JSON.stringify({version:343,audit,effects,emptyFlightEndings:false,targetFollowing:true,frontBackAndSecondary:true,frames5in280ms:true,damageUnchanged:true,cleanup:true}));
