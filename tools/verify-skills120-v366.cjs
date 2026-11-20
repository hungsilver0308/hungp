const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const root=path.resolve(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8').replace(/\r\n/g,'\n');
const code=read('assets/game.hungp-v294.js'),reference=JSON.parse(read('tools/skills120-v366-reference.json'));
const section=(a,b)=>{const i=code.indexOf(a),j=code.indexOf(b,i+a.length);assert(i>=0&&j>i,a);return code.slice(i,j)};
const data=JSON.parse(section('const ADV310=',',ADV_ASSETS310=').slice(13));
assert.deepEqual(data.mechanics120,reference.mechanics120);assert.deepEqual(data.support120,reference.support120);
for(const s of Object.values(reference.skills))for(const key of Object.keys(s))assert.deepEqual(data.skills[s.id][key],s[key],`${s.id}.${key}`);
const mechanics=section('function advancedSkill310(','function advancedDamage310(');
const passive=section('(()=>{\n function state(){const id=advancedPassive310()','/* Warm only the actors');
const eq=(actual,expected,msg)=>assert.deepEqual(JSON.parse(JSON.stringify(actual)),JSON.parse(JSON.stringify(expected)),msg);
// The real detail panel uses Tg for both current and next rank; all 200 ranks have the original effect lines.
const ui={ADV310:data,I:{sk:{}},Math,Number,i:{attrDesc:{}},Xe:()=>null,He:()=>'',Al:()=> 'passive',jl:{passive:'Nội tại'}};
vm.createContext(ui);vm.runInContext(mechanics+section('function Tg(','var Eg=')+section('function Vl(','function Hl('),ui);
for(const [id,skill] of Object.entries(reference.skills))for(let rank=1;rank<=20;rank++){
 const cd0=reference.mechanics120[id].levels[0].values.cooldownSeconds,cdr=reference.mechanics120[id].levels[rank-1].values.cooldownSeconds;const expected=reference.mechanics120[id].levels[rank-1].labels.map(line=>cd0===undefined?line:line.replace(/((?:[Hh]ồi(?: chiêu)?|Mỗi) )([0-9]+(?:[.][0-9]+)?)( giây)/,(m,p,n,q)=>Math.abs(parseFloat(n)-cdr)<1?p+cd0+q:m)).map(line=>id==713?line.replace('quái đánh trượt','miễn mọi sát thương nhận vào'):id==714?line.replace('quái giảm','mục tiêu giảm'):line);
 eq(ui.Tg({...skill,x120:1,attr:{}},rank),expected);assert.equal(ui.Vl({...skill,x120:1}),skill.prop);
}
assert.equal(ui.advancedLabels366(708,0)[0],ui.advancedLabels366(708,1)[0]);assert.notDeepEqual(ui.advancedLabels366(708,30),ui.advancedLabels366(708,20));
assert(code.includes('m=e=>Tg(t,e).map'),'detail panel renders effect helper');assert(code.includes('${m(c)}')&&code.includes('${m(l)}'),'current/next rank cards');
// Render the actual skill-detail HTML without invoking its event handlers.
Object.assign(ui,{w:data.skills,I:{lvl:200,sk:{}},j:{P:{}},br:id=>ui.I.sk[id]||0,ir:()=>0,Qe:()=>false,Hl:()=>'',Ul:()=>'',hr:()=>'',rr:()=>false,vi:()=>true,Aw:()=>0,d:String,_i:()=>20,y:String,v:String,r:x=>x,Qn:()=>false,Al:()=> 'passive',Ag:()=>'',Og:()=>'',kg:()=>'',q:html=>{ui.html=html}});
vm.runInContext(section('function Mg(','function Ng('),ui);
for(const skill of Object.values(reference.skills))for(const rank of [0,1,10,20]){
 ui.I.sk={[skill.id]:rank};ui.Mg(skill.id);
 assert(!ui.html.includes('Chưa có thuộc tính'),'rank-120 detail must not show the empty-state placeholder');
 assert(ui.html.includes(skill.n)&&ui.html.includes(skill.prop));
 assert(ui.html.includes(rank>0?'Hiệu quả hiện tại':'Hiệu quả khi học'));
 assert.equal(ui.html.includes('Hiệu quả cấp kế tiếp'),rank>0&&rank<20);
 for(const line of ui.advancedLabels366(skill.id,Math.max(1,rank))){const colon=line.indexOf(':');assert(ui.html.includes(colon<0?line:line.slice(0,colon)));}
}
function fixture(id,rank=20,life=1000){
 let clock=1;const skill=data.skills[id],hero={x:0,y:0,poisonT:4,coldT:3,burnT:2},enemy={x:1,y:0,hp:10000,res:{phys:50,fire:50}};
 const player={fac:skill.f,sk:{[id]:rank}},state={P:{life:1000,speed:1},life,deadT:0,town:false,quiet:true,enemies:[enemy]};
 const math=Object.create(Math);math.random=()=>0;
 const c={ADV310:data,I:player,Ht:{key:1},j:state,N:hero,C:{[skill.f]:{skills:[id]}},w:data.skills,Math:math,Pl:()=>clock,__supportRange339:n=>n*.65,Yt:(x,y)=>[x,y],Qt:()=>true,rf(){},d:String,Ep(){},Xl(){},Ec(){c.normalHits++},rl(){c.bossHits++},Dc:n=>n,Tc:(attack,target)=>{target.hp-=attack.damage;return attack.damage},Er:()=>({speed:1}),normalHits:0,bossHits:0,window:{}};
 vm.createContext(c);vm.runInContext(mechanics+section('function advancedDamage310(','(()=>{\n for(const original')+passive,c);
 const r={window:{JX_ADVANCED:reference},N:{[skill.f]:{skills:[id]}},B:player,R:state,P:data.skills,z:hero,k:(v,a,b)=>Math.max(a,Math.min(b,v)),Math:math,$h:()=>clock,Fy(){},A:String,U:{},Ry:1,Un:{},qa(){},fi(){},es:(attrs,key,row)=>{attrs[key]=row},WB:()=>[],qB:()=>({poison:[]})};
 vm.createContext(r);vm.runInContext(reference.runtime,r);
 return {c,r,enemy,setTime:t=>{clock=t},tick:()=>{c.window.VLI_ADVANCED_PASSIVES.tick(.1);r.jg(.1)},s:()=>c.window.VLI_ADVANCED_PASSIVES.state()};
}
for(const rank of [1,20])for(const [id,life]of [[710,1000],[713,499],[716,349],[717,299],[715,399]]){
 const f=fixture(id,rank,life);f.tick();assert.equal(f.s().kind,f.r.Cg().kind,`${id} activation`);assert.equal(f.s().until,f.r.Cg().until);[710,713,715,716].includes(id)?assert.ok(f.s().cd>=f.r.Cg().cd):assert.equal(f.s().cd,f.r.Cg().cd);assert.equal(f.s().shield,f.r.Cg().shield);
 if(id===710)assert.equal(f.c.advancedDamage310(),f.r.wg());
 if(id===716)assert.equal(f.c.N.poisonT+f.c.N.coldT+f.c.N.burnT,0);
 if(id===717){assert.equal(f.c.Er().speed,f.r.kg());assert.equal(f.c.window.__ln657(50),f.r.Og(50));/* v658: the shield soaks the final damage in __ln657 (after Tỷ Võ / Tống Kim caps), not in the mana-shield step */}
 const until=f.s().until;f.setTime(until);f.tick();assert.equal(f.s().kind,'');
}
for(const [id,threshold]of [[713,500],[716,350],[717,300],[715,400]]){const f=fixture(id,20,threshold);f.tick();assert.equal(f.s().kind,'',id+' requires HP strictly below threshold');assert.equal(f.r.Cg().kind,'');}
// Nga My support, Thiên Vương defenses and Thiếu Lâm reflection use the same source formulas.
for(const id of [708,709,712])for(const rank of [1,20]){const f=fixture(id,rank),a={},b={},levels={},originalLevels={};f.c.Ln=(attrs,key,row)=>{attrs[key]=row};f.c.advancedStats310(a,levels);f.r.Sg(b,originalLevels);eq(a,b);eq(levels,originalLevels);}
for(const id of [711,714])for(const rank of [1,20]){
 const f=fixture(id,rank),other={...f.enemy,res:{...f.enemy.res}};f.c.Tc({damage:100},f.enemy,{});f.r.Tg(other,100);
 assert.equal(f.s().procCd,f.r.Cg().procCd);
 if(id===711){assert.equal(f.enemy.poison,other.poison);assert.equal(f.enemy.poisonDmg,other.poisonDmg);}
 else{eq(f.enemy.res,other.res);f.setTime(f.enemy.__advancedRes310.until);f.c.window.VLI_ADVANCED_PASSIVES.tick(.1);assert.equal(f.enemy.res.phys,50);assert.equal(f.enemy.res.fire,50);}
}
// A surviving boss ult must respect both invulnerability and a fully absorbed shield.
for(const id of [713,716]){const f=fixture(id,20,100);f.tick();f.c.Ec(f.enemy);f.c.rl(f.enemy);assert.equal(f.c.normalHits+f.c.bossHits,0);f.setTime(f.s().until);f.tick();f.c.Ec(f.enemy);f.c.rl(f.enemy);assert.equal(f.c.normalHits+f.c.bossHits,2);}
{const f=fixture(717,20,100);f.tick();f.c.s=()=>1;f.c.pc=()=>({dmg:1});f.c.wc=n=>n;f.c.fe=75;f.c.__jxLeapReduce=n=>n;f.c.j.P={life:1000,res:{},sorbDamage:0};vm.runInContext(section('function rl(','var il='),f.c);f.c.rl({series:0,n:'boss'});assert.equal(f.c.j.life,100,'shield absorbs the whole boss ult without leaking 1 HP');assert.equal(f.s().shield,50);}
// Changing map does not erase the reference cooldown; player/NPC proc ownership remains separate.
{const f=fixture(713,20,100);f.tick();const until=f.s().until;f.c.Ht.key=2;assert.equal(f.s().until,until);}
{const f=fixture(714),target=f.enemy;target.__advancedRes310={phys:10,fire:15,until:20};f.c.Tc({damage:100},target,{});assert.equal(f.s().procCd,0,'an already cursed target does not consume the proc cooldown');}
{const f=fixture(711);f.c.Tc({damage:100},f.enemy,{},{});assert.equal(f.enemy.poison,undefined,'NPC hits do not trigger player passive');}
{const f=fixture(710);f.c.Ec(f.enemy);assert.equal(f.c.normalHits,0);assert.equal(f.c.N.x,-36,'dodge moves 36 px away from the attacker');}
{const f=fixture(708);f.c.I.sk[710]=20;f.c.Ec(f.enemy);assert.equal(f.c.normalHits,1,'another faction cannot inherit Tang Mon dodge');}
console.log('PASS v366: 10 skills / 200 original ranks and labels; current/next details; reference trigger/expiry/cooldown, damage, dodge/defenses, reflection, support, poison, curse, invulnerability and boss shield');


