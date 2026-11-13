const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
const code=fs.readFileSync('assets/game.hungp-v294.js','utf8');
const part=(a,b)=>{const start=code.indexOf(a),end=code.indexOf(b,start+a.length);assert(start>=0&&end>start,a);return code.slice(start,end)};
function object(marker){let start=code.indexOf(marker)+marker.length,end=start,depth=0,quote='',escape=false;for(;end<code.length;end++){const c=code[end];if(quote){if(escape)escape=false;else if(c==='\\')escape=true;else if(c===quote)quote='';continue}if(['"',"'",'`'].includes(c)){quote=c;continue}if(c==='{')depth++;if(c==='}'&&--depth===0)break}return vm.runInNewContext('('+code.slice(start,end+1)+')')}
const native=object('window.JX='),advanced=JSON.parse(part('const ADV310=',',ADV_ASSETS310=').slice(13));
const skills=Object.assign({},native.skills,advanced.skills),factions=new Set();
const ctx={window:{},Math,ie:['phys','poison','cold','fire','light'],se:{phys:'physicsdamage_v',poison:'poisondamage_v',cold:'colddamage_v',fire:'firedamage_v',light:'lightingdamage_v'},Xe(skill,key,level){const v=skill.attr?.[key]?.[Math.min(level-1,skill.attr[key].length-1)];return v==null?null:Array.isArray(v)?v:[v,0,0]},Vr:()=>1,kr:()=>2,Or:skill=>skill.form,Dr:()=>1,$e:{111:{radial:4,radius:384,width:36,missileScale:.45}},ar:()=>0,u:(x,a,b)=>Math.max(a,Math.min(b,x)),Ar:{},Ir:()=>0,xi:()=>1,Ur:()=>0,bi:1,Ei:.75,ye:10,ve:10};
vm.createContext(ctx);const constructor=part('function Wr(','// v285:');vm.runInContext(constructor+constructor.replace('function Wr(','function OriginalWr332(').replace('ne.rangeScale296=.75;ne.rad=l*.75;if(ne.rayWidth)ne.rayWidth*=.75;', '')+part('function Kr(','function qr('),ctx);
const stats={wmin:10,wmax:20,physPct:0,physStat:1,add:{},enh:{},eng:10,spellW:1,crit:0,aspd:1,aspdPhys:1,aspdSpell:1,ignoreDef:0,resIgnore:{},series:0};let ranged=0,melee=0;
for(const skill of Object.values(skills)){
 const faction=skill.f||native.factions.find(f=>(f.skills||[]).includes(skill.id))?.id;
 if(!skill?.enemy||faction==null)continue;
 for(const level of [1,10,20,25]){
  const result=ctx.Wr(stats,skill,level),original=ctx.OriginalWr332(stats,skill,level);
  assert.deepEqual(result.parts,original.parts);assert.equal(result.tot,original.tot);assert.equal(result.dps,original.dps);
  if(result.melee){melee++;assert.equal(result.rad,original.rad)}else{ranged++;assert.equal(result.rad,original.rad*.75);assert.equal(result.rangeScale296,.75);assert.equal(result.rayWidth,original.rayWidth*.75)}
 }
 factions.add(String(skill.f||native.factions.find(f=>(f.skills||[]).includes(skill.id))?.n));
}
assert(ranged>100&&melee>10);assert.equal(ctx.Kr({...stats,ranged:true}).rad,195);assert.equal(ctx.Kr({...stats,ranged:false}).rad,60);
const wrapper=part('(()=>{\n let installed298=false;','// Release projectiles');
function flight(skill,extra={}){const c={__supportRange339:r=>r*.75,window:{VLI_ATTACK_RELEASE:{status:()=>({installed:true})}},j:{fx:[]},B:{f:{}},vf(from,to,attack){assert.equal(attack.rad,400);c.j.fx.push({k:'mis',x1:10,y1:20,x2:410,y2:220,life:2,t:-.3,scale:1.2,...extra})},bf(){}};vm.createContext(c);vm.runInContext(wrapper,c);const attack={rad:300,rangeScale296:.75,...skill};c.vf({}, {x:410,y:234},attack);assert.equal(attack.rad,300);return {event:c.j.fx[0],status:c.window.VLI_RANGED_RANGE.status()}}
for(const skill of [{id:341,form:2},{id:125,form:3},{id:339,form:1},{id:111,radial:4}]){
 const {event,status}=flight(skill,skill.radial?{radial:true}:{});assert.equal(event.x2,310);assert.equal(event.y2,170);assert.equal(event.life,1.5);assert.equal(event.t,-.3);assert.equal(event.scale,1.2);assert(Math.abs(Math.hypot(event.x2-event.x1,event.y2-event.y1)/event.life-Math.hypot(400,200)/2)<1e-9);assert.equal(status.scale,.75);
}
for(const skill of [{id:357,form:0},{id:359,form:0},{id:375,form:6},{id:88,form:1}]){const {event}=flight(skill);assert.equal(event.x2,410);assert.equal(event.life,2)}
assert.equal(flight({id:105,form:6},{k:'drop'}).event.life,2);
assert.equal(flight({id:341,form:2},{__halfFlight299:true}).event.life,2,'Do not scale a flight twice');
// The separate Kháng Long emitter must scale damage geometry and flight duration identically.
const khang=fs.readFileSync('js/khang-long-pierce.js','utf8');
const window={H:{x:0,y:20},R:{fx:[],enemies:[],quiet:false},JFX:{f:{128:{c:'dragon'}},s:{},m:{dragon:{spd:520,hit:{f:'hit.webp',n:5,ms:56}}}},img:()=>({complete:true,naturalWidth:1485,naturalHeight:2624}),skillFx(){},strikeTargets(){},snapshotCombatAttack:a=>({...a}),snapshotCombatOffense:()=>({}),queueSkillHit(){},resolveSkillHit(){},skillMissileTravel:(id,x,y,speed)=>Math.hypot(x,y)/speed};
vm.runInNewContext(khang,{window,Math,Number,Map,Set});
const target={x:200,y:14,hp:100},emit=scale=>{window.R.fx=[];window.skillFx(window.H,target,{id:128,rad:448*scale,rangeScale296:scale});return window.R.fx.filter(e=>e.__khangLongPierce)};
const old=emit(.5),current=emit(.65);assert.equal(current.length,18);
for(let n=0;n<18;n++){const a=old[n],b=current[n];assert(Math.abs(Math.hypot(b.x2-b.x1,b.y2-b.y1)/Math.hypot(a.x2-a.x1,a.y2-a.y1)-1.3)<1e-12);assert(Math.abs(b.life-a.life*1.3)<1e-12);assert.equal(b.dir,a.dir)}
// Full advanced renderer: moving root and secondary layers derive lifetime from their path.
const source=fs.readFileSync('js/advanced-renderer-v330.extension.js','utf8').replace(/\r\n/g,'\n');assert(code.includes(source.trimEnd()));
const start=source.indexOf(' const balanceSkills='),end=source.indexOf(' Cf=function(event)',start),isolated=source.slice(0,start)+' const balanceTarget=1,balanceAudit=[];\n'+source.slice(end);
const c={B:{c:{}},ADV310:advanced,ADV_ASSETS310:{},Math,Number,WeakMap,Map,Set,document:{hidden:false},performance:{now:()=>1000},N:{x:0,y:20},V:{x:-1000,y:-1000},M:{w:5000,h:5000},j:{fx:[],enemies:[]},Ht:{key:1},Kc:a=>({...a}),qc:()=>({}),Jc(){},Yc(){},z:()=>({complete:true,naturalWidth:1}),nf:()=>true,sf:1.4,cf:900,w:skills,advancedSkill310:id=>advanced.skills[id],vf(){},Zc(){},Cf(){},wf(){},tc(){},Wr:()=>({dps:10,targets:1}),xi:()=>1,ff:()=>0};
c.window={VLI_SKILL_TIMING:{status:()=>({simulationTime:1})},VLI_RUNTIME_PERF:{afterTick(){},compact:(a,keep)=>a.filter(keep)}};vm.createContext(c);vm.runInContext(isolated,c);
for(const id of [1061,1063,1065,1067,1069,1071,1074,1075,1080]){
 c.j.fx=[];c.vf(c.N,{x:600,y:14,hp:100},{id,rad:600,rangeScale296:.65});
 for(const event of c.j.fx.filter(e=>e.k==='adv310-flight'&&!e.still)){const distance=Math.hypot(event.x2-event.x1,event.y2-event.y1);assert(Math.abs(event.life-Math.max(.12,distance/Math.max(60,event.meta.spd||300)))<1e-9,id+' lifetime');assert.equal(event.rate,1);assert.equal(event.flightScale,.65)}
}
c.j.fx=[];c.vf(c.N,{x:200,y:14,hp:100},{id:1073,rad:384,rangeScale296:.65});const dragons=c.j.fx.filter(e=>e.id===1073);assert.equal(dragons.length,3,'v353: three rays');{const deg=dragons.map(e=>Math.atan2(e.y2-e.y1,e.x2-e.x1)*180/Math.PI).sort((a,b)=>a-b);assert(Math.abs(deg[1]-deg[0]-30)<.01&&Math.abs(deg[2]-deg[1]-30)<.01,'v353: 60 degree fan '+deg)}
console.log(`PASS v332: ${ranged} ranged / ${melee} melee rank cases; 75% range and unchanged damage; free-flight geometry/lifetime/speed; 18 Kháng Long rays; 3 Thời Thặng rays over 60°; root/secondary advanced timing and target locks intact`);
