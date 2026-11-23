// v350: attack skills of every faction (10-150) use the original client's graphs and SPR art (play.htz.vn).
const fs=require('fs'),assert=require('node:assert/strict');
const t=fs.readFileSync('tools/verify-native150-v349.cjs','utf8');
const {fixture,data}=new Function('require',t.slice(0,t.indexOf('const angle='))+';return {fixture,data};')(require);
const native=JSON.parse(fs.readFileSync('tools/skills-v350/native.json','utf8')),assets=JSON.parse(fs.readFileSync('tools/skills-v350/assets.json','utf8'));
const bundle=fs.readFileSync('assets/game.hungp-v294.js','utf8');
// v351: custom handlers keep damage (pierce / return) but are drawn with the original graph; 1073/1074/1080/1081 are native roots.
// Routing as shipped (v352: Bổng Huýnh, Phi Long, Thiên Hạ, Bổng Đả Ác Cẩu and Đường Môn back to their v349 drawing).
const shipped=JSON.parse('{'+bundle.match(/const N150=\{("roots":\[[^\]]*\],"legacy":\[[^\]]*\],"custom":\[[^\]]*\])/)[1]+'}');
const reverted=[1074,357,359,1069,1071,341,302,58,339,45,47,50,54,303,343,345,347,349,351,249,135,136,145,137,140,364,143,142,148,361,362,391,169,179,392,174,393,175,181,90,176,182,372,375,394,1081,1078,1079,365];for(const id of [172,125,138])assert(shipped.legacy.includes(id),'v350 graph '+id);assert(shipped.custom.includes(342),'v351 Cửu Cung Phi Tinh');assert(shipped.roots.includes(1070),'v350 graph 1070');for(const id of [141,1075,1076])assert(shipped.legacy.includes(id)||shipped.roots.includes(id),'kept Thiên Nhẫn '+id);
for(const id of reverted)assert(!shipped.roots.includes(id)&&!shipped.legacy.includes(id)&&!shipped.custom.includes(id),'reverted skill still routed '+id);
const kept=[128,165,111];assert(shipped.legacy.includes(336),"v551 Băng Tung Vô Ảnh native 5-ray fan");for(const id of kept)assert(shipped.custom.includes(id),'custom skill not drawn natively '+id);
for(const id of [1073,1080])assert(shipped.roots.includes(id),'tier-150 root '+id);
assert(bundle.includes('!t.__native351Hidden&&!(t.__fanImpact&&t.__fanSkill===336)&&wf(t)'),'custom handler artwork hidden (v355: Kháng Long and Cửu Cung Phi Tinh impacts shown)');assert(bundle.includes('n351WrapCustom'),'custom wrapper');
assert(shipped.legacy.length>=55,'legacy coverage '+shipped.legacy.length);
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
// v353: Thời Thặng fans three rays; 1076's fire patches stay put; Vô Ảnh Xuyên's knife ball is hidden; the 375 blast does not follow; Kháng Long / Phi Long fly at Thời Thặng's speed.
assert.equal(count(1073,e=>e.id===1073&&e.k==='adv310-flight'),3,'Thời Thặng three rays');
{const f=fixture(20),target={x:520,y:314,r:18,hp:1e9};f.c.j.enemies=[target];f.c.vf({x:200,y:300},target,{id:1076,rad:400,rangeScale296:1,L:20});const fire=f.c.j.fx.filter(e=>e.id===363);assert(fire.length&&fire.every(e=>e.still&&e.x1===e.x2&&e.y1===e.y2),'Tật Hỏa Liệu Nguyên fixed fire')}
assert(bundle.includes('const N352Collide=new Set([])'),'v354: Vô Ảnh Xuyên as v349');
assert(bundle.includes('scale:.98,__noFollow352:!0}')&&bundle.includes('e.__noFollow352'),'Lôi Động blast fixed');
assert(bundle.includes('k=len/wall.life/(540*.8)')&&fs.readFileSync('js/khang-long-pierce.js','utf8').includes('THOI_THANG_SPEED = 540 * .8')&&fs.readFileSync('js/phi-long-return.js','utf8').includes('THOI_THANG_SPEED = 540'),'dragon speed');
// v355: moving original missiles collide while flying; pass-through 128/342; 342 returns; Bổng Đả deals damage; legacy hits follow monsters.
for(const hook of ['function n354Dyn(event)','if(event.__dyn354)n354Dyn(event)','if(event.__return354?.phase)return record.alive=n354Return','if(sid===128||sid===342)base.passThrough=true','window.__bongDaDamage354=volley','base.damage=enemy=>','e.k===\'mis\'&&Number.isFinite(e.x2)','function n356Pierce(event,back)','cast.native356||event.__collision433)return;','window.__fanContext356=context','if(!event.still&&!onMonster&&![1071,1074].includes(event.__piercingFlight343?.rootSkill345||event.__aiEnd714))return record.alive=false;','bolt375','function n357FireballDamage(group)','fireball357?1.5:1','n357IsHit(e.s)'])assert(bundle.includes(hook)||fs.readFileSync('js/cai-bang-long-chien-fx.js','utf8').includes(hook),'v355 hook '+hook);
console.log(JSON.stringify({version:350,legacyRouted:shipped.legacy.length,tier150Routed:shipped.roots.length,kept,atlasFrames:rects,emitted:audit}));
