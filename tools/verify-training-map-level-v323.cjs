const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
const s=fs.readFileSync('assets/game.hungp-v294.js','utf8'),helper=fs.readFileSync('js/training-map-level-v323.extension.js','utf8').replace(/\r\n/g,'\n');
assert(s.includes(helper),'Deployed bundle must contain the reviewed guard');
assert(s.includes('I.push&&__canAdvanceTraining323()&&(I.stage++,I.maxStage='));
const start=s.indexOf('function xl(){'),end=s.indexOf('function __fieldRespawn288()',start);assert(start>=0&&end>start);
const zones=[{lo:1},{lo:10},{lo:20},{lo:30}],ot=5,ctx={I:{},j:{},ct:20,st:4,Math,y:x=>x,G:()=>{},Lk:()=>{},iy:()=>{},oc:n=>(n-1)%ot+1,rc:n=>Math.min(zones.length-1,Math.floor((n-1)/ot)),ic:n=>zones[Math.min(zones.length-1,Math.floor((n-1)/ot))],GC:()=>ctx.side='dungeon',Iy:()=>ctx.side='tower',kx:()=>ctx.side='tongkim',Oc:n=>ctx.j.life=Math.min(100,ctx.j.life+n)};
vm.createContext(ctx);vm.runInContext(helper+'\n'+s.slice(start,end),ctx);
function fixture(stage,lvl,push=true){ctx.I={stage,lvl,push,maxStage:stage,wave:4};ctx.j={P:{life:100,mana:100},life:100,mana:0,farm:0};ctx.side=null;}
let cases=0;
for(const [stage,min]of [[5,10],[10,20],[15,30]]){
 fixture(stage,min-1);for(let i=0;i<40;i++)ctx.xl();assert.equal(ctx.I.stage,stage);assert.equal(ctx.I.maxStage,stage);assert.equal(ctx.I.push,true);assert(ctx.I.wave>=1&&ctx.I.wave<=4);cases++;
 ctx.I.lvl=min;ctx.I.wave=4;ctx.xl();assert.equal(ctx.I.stage,stage+1);assert.equal(ctx.I.maxStage,stage+1);cases++;
 fixture(stage,min-1,false);ctx.j.farm=2;ctx.xl();assert.equal(ctx.I.stage,stage);assert.equal(ctx.I.push,true);cases++;
}
fixture(3,1);ctx.xl();assert.equal(ctx.I.stage,4);cases++;
fixture(5,9);ctx.I.wave=1;ctx.xl();assert.equal(ctx.I.wave,2);assert.equal(ctx.I.stage,5);assert.equal(ctx.j.mana,20);cases++;
fixture(5,10,false);ctx.xl();assert.equal(ctx.I.stage,5);assert.equal(ctx.I.push,false);cases++;
fixture(20,1);ctx.xl();assert.equal(ctx.I.stage,21);cases++;
for(const [key,result]of [['dg','dungeon'],['tower','tower'],['tk','tongkim']]){fixture(5,1);ctx.j[key]={};ctx.xl();assert.equal(ctx.side,result);assert.equal(ctx.I.wave,4);cases++;}
console.log(`PASS v323: ${cases} cases; level gate, repeated clears, maxStage lock, exact-level release, within-map progression, farm auto-push, healing and special modes`);
