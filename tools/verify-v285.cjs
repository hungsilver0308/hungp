const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict'),path=require('path');
const local=process.argv[2],g=fs.readFileSync(local||path.join(__dirname,'../assets/game.hungp-v287.js'),'utf8');
const section=(a,b)=>{const i=g.indexOf(a),j=g.indexOf(b,i+a.length);assert(i>=0&&j>i,a);return g.slice(i,j)};
const u=(x,a,b)=>Math.min(b,Math.max(a,x));
// Shared cap, XP boundary, AI spawn, and duel builder.
const Te=Number(g.match(/Te=(\d+),Ee=/)[1]);assert.equal(Te,500);
const xp={I:{lvl:499,xp:0,attrPts:0,skPts:0},Te,i:{exp:Array(10000).fill(10)},yl:true,j:{},Ry:()=>({xp:0}),Le:()=>10000,Re:()=>0,Ce:5,we:1,Pm(){},G(){}};
vm.createContext(xp);vm.runInContext(section('function bl(','function xl('),xp);xp.bl(1000);assert.equal(xp.I.lvl,500);assert.equal(xp.I.xp,0);assert.equal(xp.I.skPts,1);xp.bl(1000);assert.equal(xp.I.skPts,1);
const ai={aiFaction289:f=>f[0],aiName289:()=> 'A',Te,I:{lvl:1000,fac:'f'},Ue:[{key:'f'}],C:{f:{skills:[1]}},aiPick:a=>a[0],aiRand:(a,b)=>b,aiNames:{m:['A'],f:['B']},aiEquipment:()=>({eq:{}}),aiRecommendedBuild:(f,l)=>({allocation:{},level:l}),aiSnapshotStats:()=>({stats:{life:100,mana:10},factor:1}),aiStatsForFaction(){},aiSkill:()=>({}),aiPlayerWalkSpeed:()=>1,aiHorseSpeed:()=>1,a:{hero:{f:{}}},window:{VLI_VIEWPORT_BUDGET:{inCamera:()=>false}}};
vm.createContext(ai);vm.runInContext(section('function aiSpawn(','function aiWalkPoint('),ai);assert.equal(ai.aiSpawn(30,30).lvl,500);
const duel={u,Te,I:{fac:'f'},j:{},C:{f:{}},we:1,w:{},cS:()=>({})};vm.createContext(duel);vm.runInContext(section('function*hS(','function '),duel);duel.hS({factionKey:'f'},1000,{},'x').next();assert.equal(duel.I.lvl,500);
// Same-level baseline 100%; extra dodge remains effective, accuracy/ignore counter it.
const combat={I:{lvl:100},u,Math,pe:95,me:40,wi:.85,Ti:.92};vm.createContext(combat);vm.runInContext(section('function Gr(','function Kr(')+section('function Cc(','function wc('),combat);
for(const ranged of [false,true])assert.equal(combat.Gr(500,328,0,ranged,100,100),100);
assert(combat.Gr(500,528,0,false,100,100)<100);assert(combat.Gr(1000,528,0,false,100,100)>combat.Gr(500,528,0,false,100,100));assert.equal(combat.Gr(500,528,100,false,100,100),100);assert(combat.Gr(500,360,0,false,100,110)<100);
// Power and stats panels use the same physical chance; internal skills bypass it.
const stats={...combat,ni:.7,ie:['phys'],j:{}};vm.createContext(stats);vm.runInContext(section('function ri(','function ii('),stats);
const p={ar:500,def:100,res:{phys:0},main:{useAR:true,ignore:0,dps:100},life:1000};const current=stats.ri(p);stats.Gr=(ar,def,ignore,ranged)=>Math.max(ranged?92:85,combat.Cc(ar,def,ignore));const previous=stats.ri(p);assert(Math.abs(current/previous-(1/.85)**.7)<1e-8);const spell=stats.ri({...p,main:{useAR:false,dps:100}});stats.Gr=combat.Gr;assert.equal(stats.ri({...p,main:{useAR:false,dps:100}}),spell);
// Real collision + A* path: companion must go around a wall and settle 50 px away.
const gw=20,gh=20,cw=20,ch=20,ok=new Uint8Array(gw*gh).fill(1);for(let y=4;y<=15;y++)ok[y*gw+10]=0;
const pet={u,Ht:{key:'map',g:{gw,gh,cw,ch,w:400,h:400,ok}},D:{w:400,h:400},N:{x:320,y:200},V:{x:0,y:0},M:{w:400,h:400},I:{rw:{pet:{tid:1,lvl:1}}},T:{1:{}},j:{petPos:{x:80,y:200,map:'map',t:0}},performance:{now:()=>Date.now()},Yf:()=>.5,qf:()=>0,Rc:()=>[],Zy:()=>[],ob(){},Wy:()=>1,$y(){},Math};
vm.createContext(pet);vm.runInContext(section('var Gt=','var sn=')+section('function op(','function cp(')+section('function __pet285InCamera(','var cb=100;'),pet);
for(let k=0;k<650;k++){pet.rn=2;pet.sb(1/60);assert(pet.Jt(pet.j.petPos.x,pet.j.petPos.y),'pet entered obstacle');}const pos=pet.j.petPos;assert(Math.abs(Math.hypot(pos.x-pet.N.x,pos.y-pet.N.y)-50)<7,'follow at 50px');
// Ignore off-screen enemies, and return before seeking enemies at the camera edge.
let hits=0;const inside={x:pos.x+5,y:pos.y,hp:100,r:12},outside={x:450,y:pos.y,hp:100,r:12};pet.Rc=()=>[outside,inside];pet.$y=()=>hits++;pos.t=0;pet.sb(1/60);assert.equal(hits,1);pet.Rc=()=>[outside];pos.t=0;pet.sb(1/60);assert.equal(hits,1);pos.x=12;pos.y=200;pos.t=0;pos.act='st';pet.sb(1/60);assert.equal(pos.returningToHero,true);assert.equal(hits,1);
// Actual navigation decoder respects blocked diagonals and disconnected regions.
const nav={atob:s=>Buffer.from(s,'base64').toString('binary')};vm.createContext(nav);vm.runInContext(section('function __nav278Decode(','function Wt('),nav);const v={gw:3,gh:3,cw:8,ch:8,w:24,h:24,ok:Buffer.from([1,1,0,3,1,1,0,3,1,1]).toString('base64')};const decoded=nav.__nav278Decode(v);assert.equal(decoded.free,1);assert.equal(decoded.ok.reduce((a,b)=>a+b,0),1);
console.log('PASS v285: level/XP/AI/duel cap, physical hit and dodge, spell power, companion wall path/camera/50px follow, navigation components');

