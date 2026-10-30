// v386: impact effects on the monster and damage timed with the animation, for every faction (see docs/v386.md).
const fs=require('fs'),assert=require('node:assert/strict');
const b=fs.readFileSync('assets/game.hungp-v294.js','utf8');
for(const [k,m] of [
 ['function n150Probe(','probe of the original graph'],
 ["if((N150legacy.has(sid)||N150roots.has(sid))&&!skill.radial&&target&&from){const t=n150Probe(",'damage time from the probe'],
 ['else if(meta&&mis.colVan&&hit&&!still){const e=hit.enemy','ColVanish burst on the monster'],
 ['&&!!(meta&&(meta.fly||meta.flyb)); // v386','invisible missiles use straight-line contacts'],
 ['event.x=event.x2=c.enemy.x;event.y=event.y2=c.enemy.y-14;','drawn flight stops on the monster'],
 ['(node.id===1084?speed*N150F:0)','Hào Hùng Trảm wave at node speed'],
 ['for(let f=ctx.root===1073?node.flyT:0;f<frames;f+=node.flyT)','fly event on the launch frame'],
 ['if(n.id===179)return 9/18;if(n.id===182)return 4/18;if(n.id===365)return 5/18;','falling bolts'],
['__noFollow352:!0}):j.fx.push({k:`boom`,s:c,x:n,y:i,t:-a,life:xf(c),dir:0,__noFollow352:!0})','v387: trap bursts stay where they explode']])assert(b.includes(k),m);
assert(!b.includes('function tc(e,t,n){if([303,343')&&b.includes('a+s(-20,20),o+s(-14,14)'),'v387: Đường Môn traps back to v385');
assert(b.includes('autoSkillSlots:[!0,!0,!0,!0],rot:!1,autoBuff:!0,autoCurse:!0,autoHpPotion:!0,hpPotionAt:50,autoMpPotion:!0,mpPotionAt:30,autoTownHp:!1,townHpAt:20,diff:0,')&&b.includes('e&&e.fac&&typeof e.rot!=`boolean`&&delete t.rot;'),'v388: new characters start with rotation off');
assert(b.includes('node.id===1077&&meta?.fly?Math.min(lifeF/N150F,meta.fly.n*meta.fly.ms/1000)')&&b.includes('ctx.rate,{x:-sx*.5,y:-sy*.5})')&&b.includes('ctx.root===322?40:'),'v389: Hào Hùng Trảm cracks once, Phá Thiên Trảm rays apart on the monster');
assert(!/"legacy":\[[^\]]*\b40\b/.test(b.slice(b.indexOf('const N150='),b.indexOf('const N150=')+3000)),'v389: Đoạn Hồn Thích off the native graph');
assert(b.includes('function Zc(e,t,n=t[0]){const d40=__dash40Start(e,n),m40=j.fx.length;')&&b.includes('function tc(e,t,n){if(n.id===40&&__dash40Cur&&__dash40Cur.pending)return __dash40Cur.dur;')&&b.includes('s&&vf(N,n,e);d40&&__dash40Delay(m40)}'),'v390: Đoạn Hồn Thích rush');
assert(b.includes('const who=j.aiCastSource||N;')&&b.includes('hf.push({at:clock,life:.38,x,y,act:`at`'),'v391: AI rush and after-images');
assert(b.includes('function __swing392Delay(')&&b.includes('D>.01?__swing392.push({at:(j.clock||0)+D,fn:()=>{if(r.dead')&&b.includes('const D=ai.fac==="tianwang"?__swing392Delay(ai,ai.attack,target,attackDuration)'),'v392: Thiên Vương strikes with the swing');
console.log('PASS v386-v392: impacts on the monster, damage with the animation (probe), Hào Hùng Trảm cracks under the wave');
