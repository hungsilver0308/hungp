/* Keep the cast origin on the actor during wind-up, then freeze its launched geometry. */
(()=>{
 'use strict';
 if(window.VLI_CAST_ORIGIN450)return;
 const pending=new Set,stats={casts:0,reanchored:0,cancelled:0};let installed=false,active=null,last=null;
 const clock=()=>window.VLI_SKILL_TIMING?.status().simulationTime||0;
 const scene=()=>window.VLI_NAV?.status().map;
 function group(skill,primary){const actor=window.H;return {skill:Number(skill.id),actor,x:actor.x,y:actor.y,map:scene(),at:clock(),release:clock()+(window.VLI_ATTACK_RELEASE?.releaseDelay(skill)||0),target:primary?{x:primary.x,y:primary.y-14}:null,points:[],keys:new WeakMap,events:new WeakSet,records:new WeakSet};}
 function point(g,obj,x,y,weight=1){if((g.captureUntil??g.release)<=g.at+1e-9)return;if(!obj||!Number.isFinite(obj[x])||!Number.isFinite(obj[y])||Math.abs(weight)<=1e-9)return;let keys=g.keys.get(obj);if(!keys)g.keys.set(obj,keys=new Set);const key=x+':'+y;if(keys.has(key))return;keys.add(key);g.points.push({obj,x,y,sx:obj[x],sy:obj[y],weight,until:g.captureUntil??g.release,done:false});}
 function pathPoint(g,obj,x,y,locked,anchor){let weight=1;if(locked&&g.target){const ax=anchor?.x1??g.x,ay=anchor?.y1??g.y-20,dx=g.target.x-ax,dy=g.target.y-ay,length=dx*dx+dy*dy;weight=length>1e-9?1-Math.max(0,Math.min(1,((obj[x]-ax)*dx+(obj[y]-ay)*dy)/length)):1;}point(g,obj,x,y,weight);}
 function near(g,x,y){return Number.isFinite(x)&&Number.isFinite(y)&&Math.hypot(x-g.x,y-(g.y-20))<=160;}
 function atCaster(g,x,y){return Math.abs(x-g.x)<.01&&[0,-6,-14,-20].some(off=>Math.abs(y-g.y-off)<.01);}
 // v612: a missile aimed at the primary target's centre keeps that end on the target while the caster moves during the wind-up.
 function aimed(g,o){return !!(g.target&&o&&Number.isFinite(o.x2)&&Number.isFinite(o.y2)&&Math.hypot(o.x2-g.target.x,o.y2-g.target.y)<4);}
 // v613: a free ray passing within 60 px of the primary target pivots on its point nearest the target while the caster moves during the wind-up
 // (start follows the caster, the line keeps crossing the target), instead of sliding sideways past it.
 function through(g,o){if(!g.target||!o||![o.x1,o.y1,o.x2,o.y2].every(Number.isFinite))return 0;const dx=o.x2-o.x1,dy=o.y2-o.y1,L=Math.hypot(dx,dy);if(L<1)return 0;const tx=g.target.x-o.x1,ty=g.target.y-o.y1,s=(tx*dx+ty*dy)/L;if(s<20||s>L+1)return 0;return Math.abs(tx*dy-ty*dx)/L<=60?s:0;}
 function pivot(g,o,s){if((g.captureUntil??g.release)<=g.at+1e-9)return;const dx=o.x2-o.x1,dy=o.y2-o.y1,L=Math.hypot(dx,dy);if(!(L>1))return;(g.pivots||(g.pivots=[])).push({o,sx:o.x1,sy:o.y1,px:o.x1+dx/L*s,py:o.y1+dy/L*s,L,until:g.captureUntil??g.release,done:false});}
 // v617: the pivot keeps the ray's length (and so its speed): the start follows the caster, the ray turns through its point nearest the target.
 function targetStart(g,x,y){return g.target&&Math.hypot(x-g.target.x,y-g.target.y)<.01&&!atCaster(g,x,y);}
 function geometry(g,e,locked,chain=false,anchor=e){if(chain){pathPoint(g,e,'x1','y1',true,anchor);pathPoint(g,e,'x2','y2',true,anchor);}else{point(g,e,'x1','y1');if(!locked)point(g,e,'x2','y2');}point(g,e,'x','y');}
 function linked(g,obj,parent){let root=parent;while(root.__parentFlight451)root=root.__parentFlight451;if(!near(g,root.x1,root.y1)||targetStart(g,root.x1,root.y1))return;g.captureUntil=Math.min(g.release,g.at+Math.max(0,-Number(root.t)||0));const locked=!!root.__phiLongLegs||!!root.__thienHaLegs||!!root.__collision433?.target||aimed(g,root)||aimed(g,obj)||!!root.__follow352?.end||[357,359].includes(g.skill);if(locked){for(const [x,y]of [['x1','y1'],['x2','y2'],['x','y']])pathPoint(g,obj,x,y,true,root);}else geometry(g,obj,false);if(obj.path)for(const leg of obj.path)geometry(g,leg,false);if(obj.lastPoint)point(g,obj.lastPoint,'x','y');}
 function record(g,r){if(!r||g.records.has(r))return;g.records.add(r);if(r.visual?.__parentFlight451){linked(g,r,r.visual.__parentFlight451);return;}const moving=Math.hypot(r.x2-r.x1,r.y2-r.y1)>.01;
  if(!near(g,r.x1,r.y1)||targetStart(g,r.x1,r.y1)||(!moving&&!atCaster(g,r.x1,r.y1)))return;
  g.captureUntil=Math.min(g.release,g.at+Math.max(0,-Number(r.age)||0));
  const chain=!!r.path,locked=chain||!!r.target||aimed(g,r)||[357,359].includes(g.skill),pv=!locked&&through(g,r);if(pv)pivot(g,r,pv);else geometry(g,r,locked,chain);
  if(r.path)for(const leg of r.path)geometry(g,leg,true,true,r.visual||r.path[0]);
  if(r.off?.launch)point(g,r.off.launch,'x','y');
  if(r.lastPoint)point(g,r.lastPoint,'x','y');
  if(r.follow?.target===g.actor)point(g,r.follow,'x','y');
 }
 function event(g,e){if(!e||g.events.has(e))return;g.events.add(e);g.captureUntil=g.release;
  if(e.__parentFlight451){linked(g,e,e.__parentFlight451);if(e.__collision433)record(g,e.__collision433);return;}
  if(e.__terminalFollow343||e.__longChien315||e.__native351Hidden||e.k==='drop')return;
  const moving=Number.isFinite(e.x1)&&Number.isFinite(e.x2)&&Math.hypot(e.x2-e.x1,e.y2-e.y1)>.01;
  if(moving){if(!near(g,e.x1,e.y1)||targetStart(g,e.x1,e.y1))return;
   g.captureUntil=Math.min(g.release,g.at+Math.max(0,-Number(e.t)||0));
   const legs=e.__phiLongLegs||e.__thienHaLegs,locked=!!legs||!!e.__collision433?.target||aimed(g,e)||!!e.__follow352?.end||[357,359].includes(g.skill);
   // Free fan rays keep their authored vector; homing and return paths retain their target anchor.
   const pv=!locked&&!legs&&through(g,e);if(pv)pivot(g,e,pv);else geometry(g,e,locked,!!legs);if(legs)for(const leg of legs)geometry(g,leg,true,true,e);
   if(e.__collision433)record(g,e.__collision433);
  }else if(atCaster(g,e.x??e.x1,e.y??e.y1)&&!e.__follow352&&!e.__follow353){geometry(g,e,false);if(e.__collision433)record(g,e.__collision433);}
 }
 function sync(){if(!pending.size)return;const now=clock(),runtime=window.R;for(const g of pending){if(scene()!==g.map||runtime.deadT>0||runtime.town){pending.delete(g);if(last===g)last=null;stats.cancelled++;continue;}
  const dx=g.actor.x-g.x,dy=g.actor.y-g.y,turned=new Set;for(const v of g.pivots||[]){if(v.done)continue;if(dx||dy){const nx=v.sx+dx,ny=v.sy+dy,ex=v.px-nx,ey=v.py-ny,d=Math.hypot(ex,ey);if(d>1){const o=v.o;o.x1=nx;o.y1=ny;o.x2=nx+ex/d*v.L;o.y2=ny+ey/d*v.L;turned.add(o);}}if(now+1e-9>=v.until)v.done=true;}for(const p of g.points){if(p.done)continue;if(dx||dy){p.obj[p.x]=p.sx+dx*p.weight;p.obj[p.y]=p.sy+dy*p.weight;if(p.x==='x1'||p.x==='x2')turned.add(p.obj);}if(now+1e-9>=p.until)p.done=true;}if(dx||dy)stats.reanchored++;
  // v615: a projectile whose path was re-anchored turns its head along the new path (toward the target), never sideways.
  for(const o of turned){if((o.k!=='adv310-flight'&&o.k!=='mis')||o.__ox!==undefined||!Number.isFinite(o.dir))continue;const ex=o.x2-o.x1,ey=o.y2-o.y1;if(ex*ex+ey*ey<1)continue;o.dir=Math.round(((Math.atan2(-ex,ey)/(Math.PI/8))%16+16)%16)%16;}
  if(now+1e-9>=g.release){pending.delete(g);if(last===g)last=null;}
 }}
 function wrap(previous,stage=false){const fn=function(skill){const runtime=window.R,primary=stage?arguments[1]:arguments[2]||arguments[1]?.[0];if(!skill||runtime?.quiet||runtime?.aiCastSource||primary?.isPlayer||primary?.avatar)return previous.apply(this,arguments);
   const old=active,g=stage&&last?.skill===Number(skill.id)&&Math.abs(last.at-clock())<1e-7?last:group(skill,primary),start=runtime.fx.length;active=g;let result;
   try{result=previous.apply(this,arguments);}finally{active=old;for(let i=start;i<runtime.fx.length;i++)event(g,runtime.fx[i]);if((g.points.length||g.pivots?.length)&&g.release>clock()){pending.add(g);if(pending.size>64)pending.delete(pending.values().next().value);}if(!stage){last=g;stats.casts++;}}
   return result;
  };if(previous.__collision433Wrapper)fn.__collision433Wrapper=true;return fn;
 }
 function install(){if(installed)return true;const engine=window.VLI_COLLISION433,perf=window.VLI_RUNTIME_PERF;
  if(!engine||!perf||!window.strikeTargets?.__collision433Wrapper||!window.VLI_KHANG_LONG_PIERCE?.status().installed||!window.VLI_PHI_LONG_RETURN?.status().installed||!window.VLI_THIEN_HA_VO_CAU?.status().installed)return false;
  const end=engine.end;engine.end=function(ctx){try{return end.apply(this,arguments)}finally{if(active&&!ctx.source)for(const r of ctx.records||[])record(active,r);}};
  window.strikeTargets=wrap(window.strikeTargets);window.skillEventStage2=wrap(window.skillEventStage2,true);
  installed=true;return true;
 }
 window.VLI_CAST_ORIGIN450={status:()=>({installed,pending:pending.size,...stats}),sync};
 if(!install()){let attempts=0;const timer=setInterval(()=>{if(install()||++attempts>=600)clearInterval(timer)},50);}
})();
