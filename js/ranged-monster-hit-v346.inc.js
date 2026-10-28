/* Accuracy exemption applies at monster damage resolution, preserving physical cast stats and PvP. */
const __rangedFaction346=new Map();
function __rangedMonsterAutoHit346(attack,target){
 if(!attack?.id||!attack.useAR||!(attack.melee===false||attack.melee===0)||!target||target.isPlayer||target.avatar)return false;
 const id=Number(attack.id),skill=w[id];if(!skill?.enemy)return false;
 let faction=__rangedFaction346.get(id);
 if(faction===undefined){faction=skill.fac?.key||skill.f||(typeof skill.fac==='string'?skill.fac:null)||Object.keys(C).find(key=>C[key]?.skills?.includes(id))||null;__rangedFaction346.set(id,faction);}
 return !!C[faction]&&faction!=='tangmen';
}
window.VLI_RANGED_HIT={version:'346',guaranteedAgainstMonster:__rangedMonsterAutoHit346};
