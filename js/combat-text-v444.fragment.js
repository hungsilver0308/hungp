// v444: decorate existing HP-loss text and basic-hit visuals; never queue damage here.
const __phiTextTargets447=new WeakMap;
function __separateDamageText444(attack,target,hp,result,from){
 const component=attack.__damageComponent444,lanes={'phi-long':0,'long-chien':16,dragon:0,fireball:-8,'fire-ring':8,'dragon-impact':8},offset=lanes[component];if(offset===undefined||!(result>0))return;
 const amount=Math.min(hp,result),prefix=d(result);for(let i=from;i<j.txt.length;i++){const text=j.txt[i];if(!String(text.t).startsWith(prefix))continue;
  // Use Thien Ha Vo Cau's native monster anchor. Only auxiliary numbers need a tiny nudge.
  const nativeY=text.y;text.x=target.x;text.y=nativeY+offset;
  if(component==='phi-long'||component==='long-chien'){
   // Keep the two existing damage sources readable, including when a returning dragon arrives last.
   __phiTextTargets447.set(text,target);
   const peers=j.txt.slice(0,from).filter(p=>p.life>0&&__phiTextTargets447.get(p)===target);
   if(component==='long-chien'){
    const mains=peers.filter(p=>p.component444==='phi-long'),gap=Math.max(16,(text.size||12)+2,...mains.map(p=>(p.size||12)+2));
    text.y=Math.max(nativeY,...mains.map(p=>p.y))+gap;
   }else for(const proc of peers.filter(p=>p.component444==='long-chien')){
    const gap=Math.max(16,(text.size||12)+2,(proc.size||12)+2);
    if(proc.y-text.y<gap){proc.x=target.x;proc.y=text.y+gap;}
   }
  }else if(offset){const peers=j.txt.slice(0,from).filter(p=>p.life>0&&Math.abs(p.x-target.x)<1&&/^\d/.test(String(p.t)));const choices=[offset,-offset,0,16,-16];const free=choices.find(y=>peers.every(p=>Math.abs(p.y-nativeY-y)>=6));if(free!==undefined)text.y=nativeY+free;}
  text.t=d(amount)+String(text.t).slice(prefix.length);text.component444=component;text.amount444=amount;
 }
}
function __basicImpact444(attack,target){
 if(j.quiet||Number(attack.id)!==0||target.isPlayer||target.avatar)return;
 const hit=B.m?.[B.f?.[10]?.c||B.s?.[10]]?.hit;if(!hit)return;if(typeof z==='function')z(hit.f);
 j.fx.push({k:'boom',s:hit,x:target.x,y:target.y-14,t:0,life:Math.max(.001,hit.n*hit.ms/1000),dir:0,scale:sf,__basicImpact444:true,__basicTarget444:target});
}
const __basicStep444=Cf;Cf=function(event,dt){if(event.__basicImpact444&&event.__basicTarget444){event.x=event.__basicTarget444.x;event.y=event.__basicTarget444.y-14;}return __basicStep444.apply(this,arguments);};
const __damage444=Tc;Tc=function(attack,target){const from=j.txt.length,hp=Math.max(0,target?.hp||0),result=__damage444.apply(this,arguments);if(target){__separateDamageText444(attack,target,hp,result,from);if(result>0&&Number(attack.id)===0)__basicImpact444(attack,target);}return result;};
// Long Chiến keeps its existing independent event roll and existing cast-budget allocation.
const __queue444=Yc;Yc=function(hit,delay){if(hit.event&&Number(hit.attack?.id)===357)hit={...hit,attack:{...hit.attack,__damageComponent444:'long-chien'}};return __queue444.call(this,hit,delay);};
// Source: play.htz.vn's skill 69/203: poison aura and movement-speed reduction.
if(w[69]){w[69].d='Tâm pháp độc môn của Ngũ Độc, tạo vòng sáng quanh nhân vật và gây độc cho nhiều đối phương xung quanh. Có thể bật hoặc tắt vòng sáng trong bảng Võ công.';w[69].prop='Vòng tròn hỗ trợ công kích';}

// Display the aura's existing runtime configuration; do not add combat attributes to skill 69.
const __voHinhInfo444=Tg;Tg=function(skill,level){if(Number(skill?.id)!==69||!El[69]||!j.P)return __voHinhInfo444.apply(this,arguments);const aura=El[69],attack=Wr(j.P,Ol(69),Math.max(1,level));return ['Độc sát mỗi lần phát: '+d(attack.parts?.poison||0),'Chu kỳ phát độc: '+aura.every+' giây','Phạm vi vòng sáng: '+Math.round(__supportRange339(aura.rad)),'Mục tiêu: các đối phương trong phạm vi','Tiêu hao nội lực: 0'];};

const __hitWarm444=B.m?.[B.f?.[10]?.c||B.s?.[10]]?.hit;if(__hitWarm444&&typeof z==='function'){const im=z(__hitWarm444.f);if(im)im.fetchPriority='high';}
