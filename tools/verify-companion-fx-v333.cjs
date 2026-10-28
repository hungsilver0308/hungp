const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
const bundle=fs.readFileSync('assets/game.hungp-v294.js','utf8'),source=fs.readFileSync('js/advanced-renderer-v330.extension.js','utf8').replace(/\r\n/g,'\n');
const data=JSON.parse(bundle.slice(bundle.indexOf('const ADV310=')+13,bundle.indexOf(',ADV_ASSETS310=')));
assert(bundle.includes(source.trimEnd()));assert(!source.includes('trailCount<6'));
assert(source.includes(fs.readFileSync('js/advanced-trails-v333.inc.js','utf8').replace(/\r\n/g,'\n').trimEnd()));
const start=source.indexOf(' const balanceSkills='),end=source.indexOf(' Cf=function(event)',start),isolated=source.slice(0,start)+' const balanceTarget=1,balanceAudit=[];\n'+source.slice(end);
function fixture(){let clock=1;const c={ADV310:data,ADV_ASSETS310:{},Math,Number,WeakMap,Map,Set,B:{c:{}},document:{hidden:false},performance:{now:()=>clock*1000},N:{x:100,y:120},V:{x:-2000,y:-2000},M:{w:5000,h:5000},j:{fx:[],enemies:[],P:null},Ht:{key:1},Kc:a=>({...a}),qc:()=>({}),Yc(){},z:()=>({complete:true,naturalWidth:1}),nf:()=>true,sf:1.4,cf:900,w:data.skills,advancedSkill310:id=>data.skills[id],vf(){},Zc(){},Cf(){},wf(){},tc(){},Wr:()=>({dps:10,targets:1}),xi:()=>1,ff:(x,y)=>(Math.round(Math.atan2(y,x)*8/Math.PI)+16)%16};
 c.window={VLI_SKILL_TIMING:{status:()=>({simulationTime:clock})},VLI_RUNTIME_PERF:{afterTick(){},compact(arr,keep){let n=0;for(let i=0;i<arr.length;i++)if(keep(arr[i]))arr[n++]=arr[i];arr.length=n;return arr}}};vm.createContext(c);vm.runInContext(isolated,c);
 return{c,api:c.window.VLI_ADVANCED_SKILLS,tick(dt){clock+=dt;c.window.VLI_RUNTIME_PERF.afterTick()}};
}
const dist=(e,x=100,y=100)=>Math.hypot(e.x1-x,e.y1-y);
// Companion balls occupy precisely the same three lanes and clocks as their heads.
{
 const f=fixture();f.c.vf({x:100,y:120},{x:250,y:114,hp:100},{id:1073,rad:384,rangeScale296:.75});
 const heads=f.c.j.fx.filter(e=>e.id===1073),companions=f.c.j.fx.filter(e=>e.id===1101);
 assert.equal(heads.length,3);assert.equal(companions.length,3);
 const angles=heads.map(e=>Math.atan2(e.y2-e.y1,e.x2-e.x1)*180/Math.PI);for(let i=0;i<3;i++)assert(Math.abs(angles[i]-[-30,0,30][i])<1e-8);
 for(const head of heads){const child=companions.find(e=>e.__companion333.dir===head.dir);assert(child);for(const k of ['x1','y1','x2','y2','life','t','rate'])assert.equal(child[k],head[k],k);assert.equal(Math.hypot(child.x2-child.x1,child.y2-child.y1),Math.hypot(head.x2-head.x1,head.y2-head.y1))}
 const seen=new Set,all=[],frames=new Map;let peak=0;
 for(let i=0;i<150;i++){
  for(const e of f.c.j.fx){if(e.__trail333&&!seen.has(e)){seen.add(e);all.push(e);frames.set(e,new Set)}if(frames.has(e)&&e.t>=0)frames.get(e).add(Math.floor(e.t*1000/e.meta.fly.ms)%e.meta.fly.n)}
  peak=Math.max(peak,f.c.j.fx.length);f.tick(1/60);
 }
 const fires=all.filter(e=>e.id===1103),ends=fires.filter(e=>e.__trail333.end);assert.equal(ends.length,3);
 for(const e of ends)assert(Math.abs(dist(e)-384)<1e-8);
 assert(fires.filter(e=>dist(e)>256).length>=12,'Fire stopped at the old range');
 for(const e of fires)assert.equal(frames.get(e).size,6,'A fire lost source frames');
 assert(fires.length<=3*48);assert(peak<100);assert.equal(f.c.j.fx.length,0);assert.equal(f.api.status().active,0);
}
// Each trail-bearing node, including internal child skills, reaches its own endpoint.
// v349: roots that follow the original client's fly events are checked by verify-native150-v349.cjs.
const nativeRoots349=new Set(JSON.parse(fs.readFileSync('tools/skills-v349/native150.json','utf8')).roots.map(String));
const trailNodes=Object.entries(data.fx.f).filter(([id,r])=>r.ef&&data.fx.m[r.c]&&!nativeRoots349.has(id));
for(const [id,rule]of trailNodes){
 const childRule=data.fx.f[rule.ef],childMeta=data.fx.m[childRule?.c];
 if(!childMeta||!['fly','flyb','hit','hitb','van','vanb'].some(key=>childMeta[key]))continue;
 const f=fixture(),meta=data.fx.m[rule.c],moving=meta.spd>0;f.api.emitNode(Number(id),{x:100,y:100},{x:700,y:100},0,0,null,1.4,1,Number(id)===1073?{range:384}:null,.75);
 const parents=f.c.j.fx.filter(e=>e.id===Number(id)),seen=new Set,children=[];
 for(let i=0;i<360;i++){for(const e of f.c.j.fx)if(e.__trail333&&!seen.has(e)){seen.add(e);children.push(e)}f.tick(1/60)}
 for(const parent of parents){const matching=children.filter(e=>e.__trail333.parent===Number(id)&&e.__trail333.dir===parent.dir);assert(matching.length>0,'No trail '+id);const endpoints=matching.filter(e=>e.__trail333.end);assert(endpoints.length>0,'Trail stopped early '+id);for(const child of endpoints)assert(Math.hypot(child.__trail333.x-parent.x2,child.__trail333.y-parent.y2)<1e-7,'Bad trail endpoint '+id);if(moving)assert(Math.max(...matching.map(e=>e.__trail333.at))>=parent.life-1e-9)}
 assert.equal(f.c.j.fx.length,0,'Leak '+id);assert.equal(f.api.status().active,0);
}
// Slow frames must sample separate positions instead of piling all missed births at the head.
{
 const f=fixture();f.api.emitNode(1084,{x:100,y:100},{x:700,y:100},0,0,null,1.4,1,null,.75);f.tick(.8); // v349: 1065 now uses native fly events; sample the shared trail mechanism on 1084
 const points=f.c.j.fx.filter(e=>e.__trail333).map(e=>e.__trail333.x);assert(new Set(points.map(x=>Math.round(x))).size>=6);
 f.tick(1);assert(f.c.j.fx.some(e=>e.__trail333?.end));
}
// Audit every root and reachable auxiliary node without altering sprite counts or frame timing.
let roots=0,nodes=0;const frameSignature=JSON.stringify(data.fx.m);
for(const skill of Object.values(data.skills).filter(s=>s.enemy&&s.tier===150)){
 const f=fixture(),walked=new Set;function visit(id){if(walked.has(id))return;walked.add(id);const rule=data.fx.f[id];if(!rule)return;for(const edge of ['sk','es','ef','ec','ev'])if(rule[edge])visit(rule[edge])}visit(skill.id);nodes+=walked.size;roots++;
 f.c.vf({x:100,y:120},{x:580,y:114,hp:100},{id:skill.id,rad:480,rangeScale296:.75});let peak=0;
 for(let i=0;i<480;i++){for(const e of f.c.j.fx){assert(Number.isFinite(e.life)&&e.life>0);assert(Number.isFinite(e.t));}peak=Math.max(peak,f.api.status().active);f.tick(1/60)}
 assert(peak<=240);assert.equal(f.c.j.fx.length,0,'Graph did not finish '+skill.id);assert.equal(f.api.status().active,0);
}
assert.equal(JSON.stringify(data.fx.m),frameSignature);assert.equal(roots,24);
console.log(JSON.stringify({version:333,rays:3,fan:60,trailNodes:trailNodes.map(([id])=>+id),auditedRoots:roots,auditedNodes:nodes,fullFireFrames:6,endpointCoverage:true,slowFrameSampling:true,cleanup:true}));
