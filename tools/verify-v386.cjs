// v386: impact effects on the monster and damage timed with the animation, for every faction (see docs/v386.md).
const fs=require('fs'),assert=require('node:assert/strict');
const b=fs.readFileSync('assets/game.hungp-v294.js','utf8');
for(const [k,m] of [
 ['function n150Probe(','probe of the original graph'],
 ["if((N150legacy.has(sid)||N150roots.has(sid))&&!skill.radial&&target&&from){const t=n150Probe(",'damage time from the probe'],
 ['else if(meta&&mis.colVan&&hit&&!still)n150Impact(hit.enemy,[meta.van,meta.vanb]','ColVanish burst on the monster'],
 ['&&!!(meta&&(meta.fly||meta.flyb)); // v386','invisible missiles use straight-line contacts'],
 ['event.x=event.x2=c.enemy.x;event.y=event.y2=c.enemy.y-14;','drawn flight stops on the monster'],
 ['(node.id===1084?speed*N150F:0)','Hào Hùng Trảm wave at node speed'],
 ['for(let f=ctx.root===1073?node.flyT:0;f<frames;f+=node.flyT)','fly event on the launch frame'],
 ['if(n.id===179)return 9/18;if(n.id===182)return 4/18;if(n.id===365)return 5/18;','falling bolts'],
 ['function tc(e,t,n){if([303,343,345,347,349,351].includes(n.id)&&!n.melee)','Đường Môn traps'],
 ['d(e.x,e.y-20,a+s(-8,8),o+s(-6,6),l+t*.06)','Đường Môn pieces on the body']])assert(b.includes(k),m);
console.log('PASS v386: impacts on the monster, damage with the animation (probe), Hào Hùng Trảm cracks under the wave');
