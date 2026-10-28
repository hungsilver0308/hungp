// v350: attack skills of every faction (10-150) use the original client's graphs and SPR art (play.htz.vn).
const fs=require('fs'),assert=require('node:assert/strict');
const t=fs.readFileSync('tools/verify-native150-v349.cjs','utf8');
const {fixture,data}=new Function('require',t.slice(0,t.indexOf('const angle='))+';return {fixture,data};')(require);
const native=JSON.parse(fs.readFileSync('tools/skills-v350/native.json','utf8')),assets=JSON.parse(fs.readFileSync('tools/skills-v350/assets.json','utf8'));
const bundle=fs.readFileSync('assets/game.hungp-v294.js','utf8');
// Custom piercing / return / three-ray skills keep their dedicated handlers.
const kept=[128,357,359,341,342,336,165,1073,1074,1080,1081];for(const id of kept){assert(!native.legacy.includes(id)&&!native.roots.includes(id),'custom skill routed '+id)}
assert(native.legacy.length>=100,'legacy coverage '+native.legacy.length);
// Every atlas exists, is registered for residency, and every frame rectangle lies inside it.
let rects=0;const sizeOf=f=>assets[f];
function check(s){if(!s||!s.f)return;assert(fs.existsSync(s.f),'missing '+s.f);if(!s.f.includes('/n350-'))return;const [w,h]=sizeOf(s.f);assert(bundle.includes(JSON.stringify(s.f)+':['+w+','+h+']'),'residency '+s.f);assert.equal(s.rects.length,s.n*s.d*6,'rects '+s.f);
 for(let i=0;i<s.rects.length;i+=6){const [x,y,rw,rh]=s.rects.slice(i,i+4);assert(x>=0&&y>=0&&x+rw<=w&&y+rh<=h,'rect '+s.f);rects++}}
for(const m of Object.values(native.missiles))if(m.fx)for(const k of ['fly','flyb','hit','hitb','van','vanb'])check(m.fx[k]);for(const p of Object.values(native.pre||{}))check(p);
// Each routed legacy skill draws its graph, finishes and stays inside the effect budget.
const audit={};
for(const id of native.legacy){const f=fixture(20),target={x:520,y:314,r:18,hp:1e9};f.c.j.enemies=[target,{x:380,y:300,r:18,hp:1e9}];f.c.vf({x:200,y:300},target,{id,rad:400,rangeScale296:1,L:20});
 const n=f.c.j.fx.length;let peak=0;for(let i=0;i<3900;i++){for(const e of f.c.j.fx){assert(Number.isFinite(e.life)&&e.life>0,'life '+id);assert(Number.isFinite(e.t),'time '+id)}peak=Math.max(peak,f.api.status().active);f.tick(1/60)}
 assert(peak<=240,'budget '+id);assert.equal(f.c.j.fx.length,0,'Graph did not finish '+id);audit[id]=n}
// Spot checks against the original graphs.
const count=(id,pred)=>{const f=fixture(20),target={x:520,y:314,r:18,hp:1e9};f.c.j.enemies=[target];f.c.vf({x:200,y:300},target,{id,rad:400,rangeScale296:1,L:20});return f.c.j.fx.filter(pred).length};
assert.equal(count(102,e=>e.id===398),native.nodes[398].lv[19].num,'Phong Quyển Tàn Tuyết snow line');
assert.equal(count(141,e=>e.id===141),16,'Liệt Hỏa Tình Thiên ring');
assert.equal(count(323,e=>e.k==='adv310-static'),5,'Truy Tinh Trục Nguyệt five thrusts');
console.log(JSON.stringify({version:350,legacyRouted:native.legacy.length,tier150Routed:native.roots.length,kept,atlasFrames:rects,emitted:audit}));
