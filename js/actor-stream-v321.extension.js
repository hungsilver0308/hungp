/* Warm only the actors and directions that can enter the padded camera soon. */
(()=>{
 const stats={passes:0,mounted:0,foot:0,aiWaits:0,errors:0};let next=0,map=null;
 const mobile=()=>typeof __nav278Mobile==='function'&&__nav278Mobile();
 function mounted(conf,act,dir,priority){
  const api=window.__jxRiding33;if(!conf||!api?.warmPose)return true;
  const action=conf.asc?.[act]||conf.asc?.st,requests=[];
  for(const part of Object.keys(am)){const row=conf.rows[sm[part]],ref=nm.tabs[conf.sx]?.[part]?.[row]?.[action];if(!ref)continue;const key=cm(conf.sx,ref),meta=nm.sheets[key];if(meta&&api.has(key))requests.push([key,Math.floor(((dir%8+8)%8)*meta[5]/8)]);}
  stats.mounted++;return api.warmPose(requests,priority);
 }
 function warm(actor,act,dir,priority=0){
  const hero=actor===N,conf=hero?j.jx:actor.jx,ride=hero?conf?.ride:actor.mounted;
  if(ride){const attack=hero?j.P?.main:actor.attack;return mounted(conf,act==='at'&&(typeof __anim734==='function'?__anim734(attack)===11:!attack?.useAR)&&conf?.asc?.mg?'mg':act,dir,priority);}
  const avatar=hero?I:actor.avatar;if(!avatar||typeof Ud!=='function')return true;
  const ready=Ud(avatar,act);stats.foot++;
  if(priority>=2&&typeof Hd==='function')for(const sheet of Hd(avatar,act)||[]){const im=Yd[Xu+sheet.f];if(im)im.fetchPriority='high';}
  return ready;
 }
 function pass(force=false){
  if(!I?.fac||!j.P||j.quiet||window.JXAFK||document.hidden)return;const time=performance.now();if(!force&&time<next)return;next=time+150;
  if(map!==Ht.key){map=Ht.key;next=0;}stats.passes++;
  // The player's current pose always wins over speculative work.
  const current=N.act==='die'?'st':N.act||'st';let heroReady=warm(N,current,N.dir||0,2);
  if(heroReady){for(const act of ['run','at','st'])if(act!==current&&!warm(N,act,N.dir||0,1))break;}
  const left=V.x-544,right=V.x+M.w+544,top=V.y-544,bottom=V.y+M.h+544;
  const actors=(j.aiPlayers||[]).filter(ai=>!ai.dead&&ai.x>=left&&ai.x<=right&&ai.y>=top&&ai.y<=bottom);
  const distance=ai=>Math.max(V.x-ai.x,0,ai.x-V.x-M.w)**2+Math.max(V.y-ai.y,0,ai.y-V.y-M.h)**2;
  actors.sort((a,b)=>distance(a)-distance(b)||Math.hypot(a.x-N.x,a.y-N.y)-Math.hypot(b.x-N.x,b.y-N.y));
  const stop=time+3;for(const ai of actors.slice(0,mobile()?3:6)){
   if(performance.now()>stop)break;if(ai.mounted&&!ai.jx)window.__prepareAIVisual321?.(ai);if(ai.mounted&&!ai.jx)continue;
   const act=['run','at','hurt'].includes(ai.act)?ai.act:'st',dir=ai.dir||0;
   if(warm(ai,act,dir,0))warm(ai,act==='run'?'at':'run',dir,0);
  }
 }
 function attackReady(actor,skill,dir){if(j.quiet||window.JXAFK||document.hidden)return true;const conf=actor===N?j.jx:actor.jx;if(conf?.ride)return mounted(conf,(typeof __anim734==='function'?__anim734(skill)===11:!skill?.useAR)&&conf.asc?.mg?'mg':'at',dir,2);return warm(actor,'at',dir,2);}
 function movementReady(ai,dir){if(j.quiet||window.JXAFK||document.hidden)return true;const ready=warm(ai,'run',dir,2);if(!ready)stats.aiWaits++;return ready;}
 const after=window.VLI_RUNTIME_PERF.afterTick;window.VLI_RUNTIME_PERF.afterTick=function(){const result=after.apply(this,arguments);try{pass()}catch{stats.errors++}return result};
 window.VLI_ACTOR_STREAM={version:'321',refresh:()=>{next=0;pass(true)},warm,movementReady,attackReady,status:()=>({map,ring:544,maxAI:mobile()?3:6,...stats})};
 setInterval(()=>{try{pass()}catch{stats.errors++}},150);
})();
