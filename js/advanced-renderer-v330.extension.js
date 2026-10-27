/* Advanced tier renderer v310 */
(()=>{
 const extents=new WeakMap(),active=new Set(),packs=new Map();let epoch=0;const stats={casts:0,events:0,draws:0,culled:0,waits:0,passiveProcs:0};
 const now=()=>window.VLI_SKILL_TIMING?.status().simulationTime||0;
 const duration=s=>s?Math.max(.001,s.n*s.ms/1000):0;
 function family(id){return ADV310.fx.m[ADV310.fx.f[id]?.c]||null;}
 function filesFor(id){if(packs.has(id))return packs.get(id);const files=new Set,seen=new Set;
  function add(value){if(!value||typeof value!=='object')return;if(value.f)files.add(value.f);if(value.pages)for(const file of value.pages)files.add(file);for(const v of Object.values(value))if(v&&typeof v==='object')add(v)}
  function visit(key){if(seen.has(key))return;seen.add(key);const spec=ADV310.fx.f[key];if(!spec)return;add(family(key));add(ADV310.fx.c[spec.pre]);for(const next of ['sk','es','ef','ec','ev'])if(spec[next])visit(spec[next])}
  visit(id);const list=[...files];packs.set(id,list);return list;
 }
 // Decode complete atlases away from the synchronous draw call, two at a time.
 const decodedImages=new WeakMap(),frameImages=new Map(),decodeQueue=[];let decoding=0,imageClock=-1,imageStamp=0;
 Object.assign(stats,{decodes:0,decodeFallbacks:0,imagePoolReads:0,imageCacheHits:0});
 function pumpDecode(){
  while(decoding<2&&decodeQueue.length){
   const job=decodeQueue.shift(),im=job.im,state=job.state;
   if(im.src!==state.src||!im.naturalWidth)continue;
   decoding++;
   Promise.resolve().then(()=>im.decode?.()).then(()=>{if(im.src===state.src&&im.naturalWidth){state.ready=true;stats.decodes++}})
    .catch(()=>{if(im.src===state.src&&im.complete&&im.naturalWidth){state.ready=true;stats.decodeFallbacks++}})
    .finally(()=>{decoding--;pumpDecode()});
  }
 }
 function image(file,visible=true){
  const info=ADV_ASSETS310[file];if(!info)return null;
  const clock=now(),stamp=performance.now();
  if(clock!==imageClock||stamp-imageStamp>16){frameImages.clear();imageClock=clock;imageStamp=stamp}
  let im;if(frameImages.has(file)){im=frameImages.get(file);stats.imageCacheHits++}
  else{stats.imagePoolReads++;im=window.VLI_MONSTER_HQ?.residentImage(file,info[0],info[1],N.x,N.y,visible);frameImages.set(file,im)}
  if(!im||!im.complete||!im.naturalWidth)return null;
  let state=decodedImages.get(im);
  if(!state||state.src!==im.src){state={src:im.src,ready:false};decodedImages.set(im,state);decodeQueue.push({im,state});pumpDecode()}
  return state.ready?im:null;
 }
 function prepare(attack){if(j.quiet||window.JXAFK||document.hidden)return true;if(advancedSkill310(attack?.id)?.tier!==150)return true;let ready=true;for(const file of filesFor(attack.id))if(!image(file))ready=false;if(attack?.id===1073){const hit=thoiImpact330();if(hit){const im=z(hit.f);if(im)im.fetchPriority='high';if(!nf(im))ready=false;}}if(!ready)stats.waits++;return ready}
 function visible(x,y,sprite,scale){let size=extents.get(sprite);if(size===undefined){size=Math.max(sprite?.w||0,sprite?.h||0);if(sprite?.rects)for(let i=0;i<sprite.rects.length;i+=6)size=Math.max(size,sprite.rects[i+2],sprite.rects[i+3]);extents.set(sprite,size)}const extent=size*scale;return x+extent>V.x-160&&x-extent<V.x+M.w+160&&y+extent>V.y-160&&y-extent<V.y+M.h+160}
 function sprite(sprite,dir,time,x,y,loop,scale){
  if(!sprite||time<0)return false;
  // Native atlas pixels: remove the inherited 1.4x zoom for all advanced FX layers.
  scale*=5/7*(Number.isFinite(sprite.scale)&&sprite.scale>0?sprite.scale:1);
  if(!visible(x,y,sprite,scale)){stats.culled++;return true}
  
  const frame=loop?Math.floor(time*1000/sprite.ms)%sprite.n:Math.min(sprite.n-1,Math.floor(time*1000/sprite.ms)),direction=sprite.d>1?Math.round(dir*sprite.d/16)%sprite.d:0;
  const im=image(sprite.pages?.[sprite.page[direction*sprite.n+frame]]||sprite.f);if(!im)return false;
  let sx,sy,sw,sh,ax,ay;if(sprite.rects){const rects=sprite.rects,at=(direction*sprite.n+frame)*6;sx=rects[at];sy=rects[at+1];sw=rects[at+2];sh=rects[at+3];ax=rects[at+4];ay=rects[at+5]}else{const cols=sprite.cols||sprite.n;sx=frame%cols*sprite.w;sy=(Math.floor(frame/cols)+direction*Math.ceil(sprite.n/cols))*sprite.h;sw=sprite.w;sh=sprite.h;ax=sprite.ax;ay=sprite.ay}
  if(!(sw>0&&sh>0))return true;R.save();R.globalCompositeOperation=sprite.blend||'source-over';if(R.imageSmoothingEnabled)R.imageSmoothingQuality='high';R.drawImage(im,sx,sy,sw,sh,x-ax*scale,y-ay*scale,sw*scale,sh*scale);R.restore();stats.draws++;return true;
 }
 function push(event){if(j.quiet||j.fx.length>cf||active.size>=240)return null;event.__advanced310={last:now(),epoch};j.fx.push(event);active.add(event);stats.events++;return event}
 function burst(sprites,x,y,delay=0,scale=sf,dir=0,rate=1){const layers=sprites.filter(Boolean);if(!layers.length)return;return push({k:'adv310-static',sprites:layers,x,y,t:-delay,life:Math.max(...layers.map(duration)),dir,scale,rate})}
 function emitNode(id,from,to,delay=0,depth=0,target=null,scale=sf,rate=1,pierce=null,flightScale=1){
  if(depth>5||active.size>=240)return;const sourceRule=ADV310.fx.f[id];if(!sourceRule)return;
  // Visual counts are local to this emitter; keep combat metadata and balancing intact.
  const rule=id===1073?{...sourceRule,form:2,num:4,fanAngle:Math.PI/2}:id===1074?{...sourceRule,num:6}:sourceRule;
  if(rule.es)emitNode(rule.es,from,to,delay,depth+1,target,scale,rate,null,flightScale);
  if(rule.sk)for(let i=0;i<Math.min(3,rule.num||1);i++)emitNode(rule.sk,from,to,delay+i*.12,depth+1,target,scale,rate,null,flightScale);
  const meta=family(id);if(!meta)return;
  const dx=to.x-from.x,dy=to.y-from.y,distance=id===1073&&pierce?pierce.range:Math.hypot(dx,dy)||1,angle=Math.atan2(dy,dx),count=Math.min(16,Math.max(1,rule.num||1)),form=rule.form??1;
  let rayIndex=0;const launch=(start,end,wait=0,victim=null)=>{
   const still=Math.hypot(end.x-start.x,end.y-start.y)<.01;
   // Two complete copies retain the authored animation without stacking identical stationary trails.
   if(still&&depth>0){let copies=0;for(const event of active)if(event.k==='adv310-flight'&&event.still&&event.id===id&&event.target===victim&&Math.hypot(event.x1-start.x,event.y1-start.y)<24&&++copies>=2){stats.coalesced=(stats.coalesced||0)+1;return}}
   if(!meta.fly&&!meta.flyb){burst([meta.hit,meta.hitb,meta.van,meta.vanb],end.x,end.y,delay+wait,scale,0,rate);for(const key of ['ec','ev'])if(rule[key])emitNode(rule[key],end,end,delay+wait+.05,depth+1,victim,scale,rate,null,flightScale);return}
   const life=id===1073&&!still?Math.hypot(end.x-start.x,end.y-start.y)/Math.max(60,meta.spd||540):still?Math.max(meta.life||.6,duration(meta.fly),duration(meta.flyb)):Math.max(.12,Math.hypot(end.x-start.x,end.y-start.y)/Math.max(60,meta.spd||300));
   const event=push({k:'adv310-flight',spec:rule,meta,id,x1:start.x,y1:start.y,x2:end.x,y2:end.y,x:start.x,y:start.y,t:-(delay+wait),life,still,target:victim,depth,dir:ff(end.x-start.x,end.y-start.y),scale,rate,flightScale,trail:0,trailCount:0});if(id===1073&&pierce?.rays?.[rayIndex])pierce.rays[rayIndex].visual=event;if(id===1073&&rayIndex===0&&pierce?.primaryRay)pierce.primaryRay.visual=event;rayIndex++;return event;
  };
  if(form===6||form>=8){for(let i=0;i<Math.min(count,6);i++){const p={x:to.x+(i?(i%3-1)*35:0),y:to.y+(i?(Math.floor(i/3)-.5)*25:0)};launch(p,p,i*.08,i?null:target)}}
  else if(form===7)launch(from,from,0,target);
  else for(let i=0;i<count;i++){
   if(form===0){const offset=30*(i-(count-1)/2),ox=-dy/distance*offset,oy=dx/distance*offset;launch({x:from.x+ox,y:from.y+oy},{x:to.x+ox,y:to.y+oy},0,i===Math.floor(count/2)?target:null)}
   else if(form===2){const a=angle+(rule.fanAngle?(i/Math.max(1,count-1)-.5)*rule.fanAngle:.2*(i-(count-1)/2));launch(from,{x:from.x+Math.cos(a)*distance,y:from.y+Math.sin(a)*distance},0,i===Math.floor(count/2)?target:null)}
   else if(form===3){const a=angle+i/count*Math.PI*2,range=Math.min(280,Math.max(90,(meta.spd||300)*Math.min(meta.life||.6,1)))*flightScale;launch(from,{x:from.x+Math.cos(a)*range,y:from.y+Math.sin(a)*range*.75})}
   else if(i<6)launch(from,to,i*.09,target);
  }
 }
 function step(event){const clock=now(),record=event.__advanced310;if(record.last===clock)return record.alive??true;const dt=Math.max(0,clock-record.last);record.last=clock;const before=event.t,elapsedClock=dt*(event.rate||1);event.t+=elapsedClock;if(event.t<0)return record.alive=true;
  if(event.k==='adv310-static')return record.alive=event.t<event.life;
  const elapsed=Math.min(Math.max(0,event.life-Math.max(0,before)),Math.max(0,Math.min(elapsedClock,event.t)));
  const r=Math.max(0,Math.min(1,event.t/event.life)),meta=event.meta,rule=event.spec;
  if(meta.mk===5&&event.target&&!event.target.dead){event.x2=event.target.x;event.y2=event.target.y-14}
  event.x=event.x1+(event.x2-event.x1)*r;event.y=event.y1+(event.y2-event.y1)*r;
  if(meta.mk===7&&!event.still)event.y-=Math.sin(Math.PI*r)*Math.min(90,.35*Math.hypot(event.x2-event.x1,event.y2-event.y1));
  if(meta.mk===4&&!event.still){const len=Math.hypot(event.x2-event.x1,event.y2-event.y1)||1,wave=14*Math.sin(r*Math.PI*4);event.x-=(event.y2-event.y1)/len*wave;event.y+=(event.x2-event.x1)/len*wave}
  if(rule.ef&&event.trailCount<6){event.trail+=elapsed;const interval=Math.min((rule.eft||1)/18,event.life/3);while(event.trail>=interval&&event.trailCount<6){event.trail-=interval;event.trailCount++;emitNode(rule.ef,event,{x:event.x2,y:event.y2},0,event.depth+1,event.target,event.scale,event.rate||1,null,event.flightScale||1)}}
  if(event.t<event.life)return record.alive=true;
  burst([meta.hit,meta.hitb,meta.van,meta.vanb],event.x,event.y,0,event.scale,event.dir,event.rate||1);
  for(const key of ['ec','ev'])if(rule[key])emitNode(rule[key],event,event,0,event.depth+1,event.target,event.scale,event.rate||1,null,event.flightScale||1);
  return record.alive=false;
 }
 function draw(event){if(event.t<0)return false;
  if(event.k==='adv310-static'){let drawn=false;for(const s of event.sprites)if(event.t<duration(s))drawn=sprite(s,event.dir,event.t,event.x,event.y,false,event.scale)||drawn;return drawn}
  const back=event.meta.flyb,front=event.meta.fly;let drawn=false;if(back)drawn=sprite(back,event.dir,event.t,event.x,event.y,true,event.scale);if(front)drawn=sprite(front,event.dir,event.t,event.x,event.y,true,event.scale)||drawn;return drawn;
 }
 // One combat group owns all four rays, independently of visual effect budgets.
 const thoiFlights330=new Set();
 function thoiImpact330(){const fx=window.JFX;return fx?.m?.[fx.f?.[128]?.c||fx.s?.[128]]?.hit||null;}
 function thoiRange330(skill){const scale=skill.rangeScale296>0&&skill.rangeScale296<1?skill.rangeScale296:1,original=(Number(skill.rad)||448)/(skill.__fullVisual298?1:scale);return Math.min(650,Math.max(220,original))*scale;}
 function thoiPlan330(from,to,skill,primary=null){
  const angle=Math.atan2(to.y-from.y,to.x-from.x),range=thoiRange330(skill),speed=Math.max(60,family(1073)?.spd||540),rays=[];
  for(let i=0;i<4;i++){const direction=angle+(i/3-.5)*Math.PI/2,dx=Math.cos(direction)*range,dy=Math.sin(direction)*range;rays.push({x1:from.x,y1:from.y,x2:from.x+dx,y2:from.y+dy,x:from.x,y:from.y,t:0,life:range/speed,length:range,ux:dx/range,uy:dy/range,visual:null});}
  // The existing central auxiliary flame guarantees the selected target, as Kháng Long does.
  let primaryRay=null;const distance=Math.hypot(to.x-from.x,to.y-from.y);
  if(primary&&distance>0&&distance<=range+(Number(primary.r)||18)){primaryRay={x1:from.x,y1:from.y,x2:to.x,y2:to.y,x:from.x,y:from.y,t:0,life:distance/speed,length:distance,ux:(to.x-from.x)/distance,uy:(to.y-from.y)/distance,only:primary,visual:null};rays.push(primaryRay);}
  return {range,rays,primaryRay,hits:new Set(),last:now(),map:Ht.key};
 }
 function stepThoi330(){
  if(j.quiet){thoiFlights330.clear();return;}
  for(const group of thoiFlights330){
   if(group.map!==Ht.key){thoiFlights330.delete(group);continue;}
   const clock=now(),dt=Math.max(0,clock-group.last);group.last=clock;if(!dt)continue;let alive=false;
   for(const ray of group.rays){
    ray.t=ray.visual&&active.has(ray.visual)?ray.visual.t:ray.t+dt;if(ray.t<ray.life)alive=true;if(ray.t<0)continue;
    const ratio=Math.min(1,ray.t/ray.life),x=ray.x1+(ray.x2-ray.x1)*ratio,y=ray.y1+(ray.y2-ray.y1)*ratio,dx=x-ray.x,dy=y-ray.y,len2=dx*dx+dy*dy;
    for(const enemy of j.enemies||[]){
     if(!enemy||enemy.dead||!(enemy.hp>0)||enemy.isPlayer||ray.only&&ray.only!==enemy||group.hits.has(enemy))continue;
     const ex=enemy.x,ey=enemy.y-14,radius=Number(enemy.r)||18,along=(ex-ray.x1)*ray.ux+(ey-ray.y1)*ray.uy;
     if(along<0||along>ray.length+radius)continue;
     const t=len2?Math.max(0,Math.min(1,((ex-ray.x)*dx+(ey-ray.y)*dy)/len2)):0;
     // The native head is roughly 150 px across: include its visible width, not just its centerline.
     if((ex-ray.x-dx*t)**2+(ey-ray.y-dy*t)**2>(72+radius)**2)continue;
     group.hits.add(enemy);Yc({attack:group.attack,target:enemy,P:group.offense,__thoiThangPierce330:true},0);stats.pierceHits=(stats.pierceHits||0)+1;
     const hit=thoiImpact330();if(hit&&j.fx.length<cf)j.fx.push({k:'boom',s:hit,x:enemy.x,y:enemy.y-14,t:0,life:hit.n*hit.ms/1000,dir:0,__thoiThangImpact330:true});
    }
    ray.x=x;ray.y=y;
   }
   if(!alive)thoiFlights330.delete(group);
  }
 }

 function minimumFPS330(){
  if(j.quiet||window.JXAFK||document.hidden)return 0;
  for(const event of active){if(event.rate!==2||event.t<0)continue;const s=event.meta?.fly||event.meta?.flyb||event.sprites?.[0];if(s&&visible(event.x??event.x1,event.y??event.y1,s,event.scale||sf))return 60;}
  return 0;
 }
 const oldEmit=vf,oldStrike=Zc,oldStep=Cf,oldDraw=wf,oldTravel=tc,oldInfo=Wr;let cast=null;
 vf=function(from,target,skill){if(advancedSkill310(skill?.id)?.tier!==150)return oldEmit.apply(this,arguments);if(cast?.id===skill.id&&cast.emitted)return; if(cast)cast.emitted=true;stats.casts++;
  if(j.quiet)return;const spec=ADV310.fx.f[skill.id],scale=sf,rate=skill.id===1081?2:1,pre=ADV310.fx.c[spec?.pre];
  
  if(spec?.pre&&!pre&&advancedSkill310(skill.id)?.f==='tianren'&&B.c[5]){const legacy=B.c[5];j.fx.push({k:'boom',s:legacy,x:from.x,y:from.y-6,t:0,life:duration(legacy),dir:0,scale:sf*5/7,__legacyAdvancedPrecast313:true});}burst([pre],from.x,from.y-6,0,scale,0,rate);emitNode(skill.id,{x:from.x,y:from.y-20},{x:target.x,y:target.y-14},0,0,target,scale,rate,skill.id===1073?(cast?.pierce||{range:thoiRange330(skill)}):null,skill.rangeScale296||1);
 };
 Zc=function(skill,targets,primary=targets?.[0]){if(advancedSkill310(skill?.id)?.tier!==150)return oldStrike.apply(this,arguments);const previous=cast;cast={id:skill.id,emitted:false};try{if(skill.id===1073&&primary&&!j.quiet){const from={x:N.x,y:N.y-20},to={x:primary.x,y:primary.y-14},group=thoiPlan330(from,to,skill,primary);group.attack=Kc(skill);group.attack.strikes=1;group.offense=qc();cast.pierce=group;thoiFlights330.add(group);vf(N,primary,skill);return;}return oldStrike.apply(this,arguments)}finally{cast=previous}};
 tc=function(from,target,skill){if(advancedSkill310(skill?.id)?.tier!==150)return oldTravel.apply(this,arguments);const spec=ADV310.fx.f[skill.id],meta=family(spec?.sk||skill.id),distance=Math.hypot(target.x-from.x,target.y-14-(from.y-20));return spec?.form>=6?Math.min(.35,meta?.life||.2):Math.max(.12,distance/Math.max(60,meta?.spd||300))};
 Wr=function(P,skill,level){const out=oldInfo.apply(this,arguments);if(advancedSkill310(skill?.id)?.tier===150){const rule=ADV310.fx.f[skill.id];const weight=xi(out);out.targets=Math.max(out.targets,Math.min(8,rule?.num||1));out.dps*=xi(out)/weight;}return out};

 // Apply the same reference-build principle as Oi to the imported tier, once at startup.
 // Use live DPS (crit, poison, attack speed and AoE included), shared by damage and combat power.
 const balanceSkills=Object.values(ADV310.skills).filter(s=>s.tier===150).map(s=>w[s.id]);
 const referenceScore=skill=>Math.max(...[0,1].map(build=>Wr(Ci(150,skill.fac,build),skill,20).dps));
 const originals=balanceSkills.map(skill=>({skill,score:referenceScore(skill)}));
 const sorted=originals.map(r=>r.score).sort((a,b)=>a-b),balanceTarget=(sorted[11]+sorted[12])/2;
 const balanceAudit=[];
 for(const record of originals){const skill=record.skill;let lo=.001,hi=64;for(let i=0;i<24;i++){skill.norm=(lo+hi)/2;if(referenceScore(skill)<balanceTarget)lo=skill.norm;else hi=skill.norm}skill.norm=(lo+hi)/2;balanceAudit.push({id:skill.id,before:record.score,after:referenceScore(skill),factor:skill.norm})}
 if(j.P)j.dirty=true;
 Cf=function(event){return event.__advanced310?step(event):oldStep.apply(this,arguments)};
 wf=function(event){return event.__advanced310?draw(event):oldDraw.apply(this,arguments)};
 const after=window.VLI_RUNTIME_PERF.afterTick;
 window.VLI_RUNTIME_PERF.afterTick=function(){const result=after.apply(this,arguments);if(active.size){epoch++;j.fx=window.VLI_RUNTIME_PERF.compact(j.fx,event=>{if(!event.__advanced310)return true;event.__advanced310.epoch=epoch;const alive=step(event);if(!alive)active.delete(event);return alive});for(const event of active)if(event.__advanced310.epoch!==epoch)active.delete(event)}stepThoi330();return result};
 window.VLI_ADVANCED_SKILLS={version:'313',performanceVersion:'319',balance:{referenceLevel:150,target:balanceTarget,skills:balanceAudit},readySprite:s=>!!image(s.f),visualScale:5/7,minimumFPS:minimumFPS330,tuning329:{kunlunSwordRate:2,dragonRays:4,dragonFanDegrees:90,staffCount:6,thoiThangPiercing:true},source:'play.htz.vn',data:ADV310,prepare,filesFor,drawSprite:sprite,emitNode,emitPassive(id,from){const pre=ADV310.fx.c[ADV310.fx.f[id]?.pre];if(pre)burst([pre],from.x,from.y-6,0,sf);},status:()=>({skills:Object.keys(ADV310.skills).length,active:active.size,piercingGroups:thoiFlights330.size,pendingDecode:decoding+decodeQueue.length,...stats})};
})();
