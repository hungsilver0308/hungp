const fs=require('node:fs');
const file='assets/game.hungp-v294.js';let code=fs.readFileSync(file,'utf8').replace(/\r\n/g,'\n');
const advance="n.animKey=r?null:T[n.tid].anim,n.act!==`at`&&n.act!==`hurt`&&!(r&&n.act===`mag`)&&op(n,n.moving?`run`:`st`),sp(n,e,n.moving?`run`:`st`);";
const oldShadow='if(!i&&!rp.has(n.tid)){let e=r?n.y:__sh411Y(n,o*qd)',newShadow='if(!i&&!rp.has(n.tid)&&!__shadow412(t,n,o*qd)){let e=r?n.y:__sh411Y(n,o*qd)';
if(!code.includes(newShadow)){
 if(!code.includes(oldShadow)||code.split(advance).length!==2)throw Error('Monster shadow anchors');
 code=code.replace(advance,'').replace(oldShadow,advance+newShadow);
}
const oldPet=';{const f=__sh411Feet(r.animKey,r.act||`st`,r.dir||0,a,i)',newPet=';if(!__shadow412(e,r,i,n.tid)){const f=__sh411Feet(r.animKey,r.act||`st`,r.dir||0,a,i)';
if(!code.includes(newPet)){if(!code.includes(oldPet))throw Error('Pet shadow anchor');code=code.replace(oldPet,newPet);}
const oldSurvival='let i=$f(n),a=I.showEnemyStatusColor',newSurvival='__shadow412(t,n,r*qd);let i=$f(n),a=I.showEnemyStatusColor';
if(!code.includes(newSurvival)){if(!code.includes(oldSurvival))throw Error('Survival shadow anchor');code=code.replace(oldSurvival,newSurvival);}
const begin='/* Animal shadows v412 BEGIN */',end='/* Animal shadows v412 END */';
const helper=fs.readFileSync('js/monster-shadows-v412.extension.js','utf8').replace('__MONSTER_SHADOW_PROFILES_412__',fs.readFileSync('tools/monster-shadow-v412/profiles.json','utf8').trim()).replace('__HUMANOID_SHADOW_FEET_414__',fs.readFileSync('tools/monster-shadow-v414/humanoid-feet.json','utf8').trim()).replace('__NATIVE_MONSTER_SHADOWS_414__',fs.readFileSync('tools/monster-shadow-v414/native.json','utf8').trim()).replace('__MONKEY_SHADOW_ATLAS_417__',fs.readFileSync('tools/monkey-shadow-v417/atlas.json','utf8').trim()).replace('__MONKEY_SHADOW_PROFILES_417__',fs.readFileSync('tools/monkey-shadow-v417/profiles.json','utf8').trim());
if(code.includes(begin)){const a=code.indexOf(begin),b=code.indexOf(end,a);if(b<0)throw Error('Shadow block end');code=code.slice(0,a)+begin+'\n'+helper+'\n'+code.slice(b);}else code+='\n'+begin+'\n'+helper+'\n'+end+'\n';
const feetAnchor='function __sh411Feet(key,act,dir,y,s){',fixed=feetAnchor+'const fixed=window.VLI_MONSTER_SHADOW?.humanoidFeet?.[key];if(fixed!==void 0)return y+fixed*s;';
if(!code.includes(fixed)){if(!code.includes(feetAnchor))throw Error('Fixed humanoid feet anchor');code=code.replace(feetAnchor,fixed);}
fs.writeFileSync(file,code);
console.log('v412 shadow profiles installed');