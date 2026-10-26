const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert/strict');
const root=path.resolve(__dirname,'..'),file=process.argv[2]||path.join(root,fs.readFileSync(path.join(root,'index.html'),'utf8').match(/src="\.\/([^"]*game[^"?]*\.js)/)[1]),s=fs.readFileSync(file,'utf8');
const extract=(a,b)=>s.slice(s.indexOf(a),s.indexOf(b,s.indexOf(a)));
const attacks=[{id:1,req:10},{id:2,req:30},{id:3,req:60},{id:4,req:90},...Array.from({length:24},(_,i)=>({id:150+i,req:150}))],skills=[...attacks,{id:120,req:120,passive:true},{id:99,req:1,buff:true}];
let seed=314;const math=Object.create(Math);math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const I={lvl:500,skPts:1000,sk:{1:20}},j={P:{main:{dps:100}}},context={Math:math,I,j,C:{test:{skills:skills.map(s=>s.id)},empty:{skills:[]}},w:Object.fromEntries(skills.map(s=>[s.id,s])),Qe:s=>!s.passive,Al:s=>s.passive?'passive':s.buff?'buff':'attack',_i:()=>20,Kr:()=>({basic:true}),Wr:(stats,s,lvl)=>({id:s.id,lvl,dps:10,tot:5,parts:{phys:5}})};
vm.createContext(context);vm.runInContext("const aiPick=a=>a&&a.length?a[Math.floor(Math.random()*a.length)]:null;"+extract('function aiChooseAttack314(','  function aiStatsForFaction(')+extract('function aiSkill(','  function aiSpawn(')+';this.build=aiRecommendedBuild;this.attack=aiSkill;',context);
const counts={};for(let n=0;n<20000;n++){const b=context.build('test',500),skill=context.w[b.main.id],a=context.attack('test',{},.75,b);counts[skill.req]=(counts[skill.req]||0)+1;assert.equal(a.id,b.main.id);assert.equal(a.dps,75);assert.equal(a.parts.phys,37.5);assert.ok(a.lvl<=20);assert.ok(b.allocation[a.id]>0)}
for(const tier of [10,30,60,90,150])assert.ok(counts[tier]>3600&&counts[tier]<4400,JSON.stringify(counts));
for(const level of [1,10,29,30,59,60,89,90,149,150,500])for(let n=0;n<100;n++){const b=context.build('test',level);assert.ok(!b.main||b.main.req<=level);assert.equal(I.lvl,500);assert.equal(I.skPts,1000);if(level<10)assert.equal(context.attack('test',{},1,b).basic,true)}
assert.equal(context.build('empty',500).main,null);
assert.ok(!s.includes('skill.req>=primary.req-20'));
console.log(JSON.stringify({equalTierDistribution:counts,levelGates:true,allocationAndDps:true,playerStateRestored:true}));
