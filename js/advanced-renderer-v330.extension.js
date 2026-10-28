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
 let terminalTarget343=null,terminalSkill343=0,terminalEnd345=0;
 function push(event){if(j.quiet||j.fx.length>cf||active.size>=240)return null;if(terminalTarget343){event.__terminalFollow343={target:terminalTarget343,x:terminalTarget343.x,y:terminalTarget343.y};event.__advancedImpact339=terminalSkill343;}if(terminalEnd345)event.__advancedEndpoint345=terminalEnd345;event.__advanced310={last:now(),epoch};j.fx.push(event);active.add(event);stats.events++;return event}
 function burst(sprites,x,y,delay=0,scale=sf,dir=0,rate=1){const layers=sprites.filter(Boolean);if(!layers.length)return;return push({k:'adv310-static',sprites:layers,x,y,t:-delay,life:Math.max(...layers.map(duration)),dir,scale,rate})}
 // Sample trails along the entire flight, including its endpoint. A longer path
 // increases the lifetime of the stream, not the duration of each fire/smoke sprite.
 const TRAIL_LIMIT333=48;
 function flightPoint333(event,time,out){
  const r=Math.max(0,Math.min(1,time/event.life)),dx=event.x2-event.x1,dy=event.y2-event.y1;
  out.x=event.x1+dx*r;out.y=event.y1+dy*r;
  if(event.meta.mk===7&&!event.still)out.y-=Math.sin(Math.PI*r)*Math.min(90,.35*Math.hypot(dx,dy));
  if(event.meta.mk===4&&!event.still){const len=Math.hypot(dx,dy)||1,wave=14*Math.sin(r*Math.PI*4);out.x-=dy/len*wave;out.y+=dx/len*wave;}
  return out;
 }
 function emitTrails333(event){
  const rule=event.spec;if(!rule.ef||event.t<0||!(event.life>0))return;
  const interval=Math.max(Math.min((rule.eft||1)/18,event.life/3),event.life/TRAIL_LIMIT333);
  const count=Math.min(TRAIL_LIMIT333,Math.ceil(event.life/interval-1e-9));
  const until=Math.min(event.life,event.t),point=event.__trailPoint333||(event.__trailPoint333={x:0,y:0});
  while(event.trailCount<count){
   const at=Math.min(event.life,(event.trailCount+1)*interval);
   if(at>until+1e-9)break;
   event.trailCount++;
   flightPoint333(event,at,point);
   const start=j.fx.length;
   emitNode(rule.ef,point,{x:event.x2,y:event.y2},0,event.depth+1,event.target,event.scale,event.rate||1,null,event.flightScale||1);
   for(let i=start;i<j.fx.length;i++)j.fx[i].__trail333={parent:event.id,dir:event.dir,at,x:point.x,y:point.y,end:at>=event.life-1e-9};
   stats.trails333=(stats.trails333||0)+(j.fx.length-start);
  }
 }
 function companion333(event,id,start,end,delay){
  const index=j.fx.length;
  emitNode(id,start,end,delay,event.depth+1,event.target,event.scale,event.rate||1,null,event.flightScale||1);
  for(let i=index;i<j.fx.length;i++){
   const child=j.fx[i];
   if(child.id!==id||child.k!=='adv310-flight')continue;
   child.life=event.life;child.t=event.t;child.__companion333={parent:event.id,dir:event.dir};if(event.__piercingFlight343){child.__piercingFlight343=event.__piercingFlight343;}
  }
 }

 function emitNode(id,from,to,delay=0,depth=0,target=null,scale=sf,rate=1,pierce=null,flightScale=1){
  if(depth>5||active.size>=240&&!cast?.group339)return;const sourceRule=ADV310.fx.f[id];if(!sourceRule)return;
  // Visual counts are local to this emitter; keep combat metadata and balancing intact.
  const rule=id===1073?{...sourceRule,form:2,num:3,fanAngle:Math.PI/3}:id===1074?{...sourceRule,num:6}:sourceRule;
  if(rule.es&&id!==1073)emitNode(rule.es,from,to,delay,depth+1,target,scale,rate,null,flightScale);
  if(rule.sk)for(let i=0;i<Math.min(3,rule.num||1);i++)emitNode(rule.sk,from,to,delay+i*.12,depth+1,target,scale,rate,null,flightScale);
  const meta=family(id);if(!meta)return;
  const dx=to.x-from.x,dy=to.y-from.y,distance=id===1073&&pierce?pierce.range:Math.hypot(dx,dy)||1,angle=Math.atan2(dy,dx),count=Math.min(16,Math.max(1,rule.num||1)),form=rule.form??1;
  let rayIndex=0;const launch=(start,end,wait=0,victim=null)=>{
   const group339=cast?.group339;let length339=Math.hypot(end.x-start.x,end.y-start.y);if(group339?.nodes.has(id)&&length339>.01){end={x:start.x+(end.x-start.x)/length339*group339.range,y:start.y+(end.y-start.y)/length339*group339.range};}const still=Math.hypot(end.x-start.x,end.y-start.y)<.01;
   // Two complete copies retain the authored animation without stacking identical stationary trails.
   if(still&&depth>0){let copies=0;for(const event of active)if(event.k==='adv310-flight'&&event.still&&event.id===id&&event.target===victim&&Math.hypot(event.x1-start.x,event.y1-start.y)<24&&++copies>=2){stats.coalesced=(stats.coalesced||0)+1;return}}
   if(!meta.fly&&!meta.flyb){burst([meta.hit,meta.hitb,meta.van,meta.vanb],end.x,end.y,delay+wait,scale,0,rate);for(const key of ['ec','ev'])if(rule[key])emitNode(rule[key],end,end,delay+wait+.05,depth+1,victim,scale,rate,null,flightScale);return}
   const life=id===1073&&!still?Math.hypot(end.x-start.x,end.y-start.y)/Math.max(60,meta.spd||540):still?Math.max(meta.life||.6,duration(meta.fly),duration(meta.flyb)):Math.max(.12,Math.hypot(end.x-start.x,end.y-start.y)/Math.max(60,meta.spd||300));
   const ray339=registerForward339(group339,id,start,end,life,delay+wait,meta,ff(end.x-start.x,end.y-start.y));const event=push({k:'adv310-flight',spec:rule,meta,id,x1:start.x,y1:start.y,x2:end.x,y2:end.y,x:start.x,y:start.y,t:-(delay+wait),life,still,target:victim,depth,dir:ff(end.x-start.x,end.y-start.y),scale,rate,flightScale,trail:0,trailCount:0});if(ray339){ray339.rootSkill345=group339.id;ray339.keepEndpoint345=[1071,1073,1074].includes(group339.id);ray339.visual=event;group339.endings.set(id,{spec:rule,meta,id,depth,dir:ray339.dir,scale,rate,flightScale});if(id===1073&&rule.es&&family(rule.es))group339.endings.set(rule.es,{spec:ADV310.fx.f[rule.es],meta:family(rule.es),id:rule.es,depth:depth+1,dir:ray339.dir,scale,rate,flightScale});if(event)event.__piercingFlight343=ray339;}rayIndex++;if(event&&id===1073&&rule.es)companion333(event,rule.es,start,end,delay+wait);return event;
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
 function finishFlight343(event,target=null,skill=0){
  const oldTarget=terminalTarget343,oldSkill=terminalSkill343,oldEnd=terminalEnd345;terminalTarget343=target||event.__terminalFollow343?.target||null;terminalSkill343=skill||event.__advancedImpact339||0;terminalEnd345=terminalTarget343?0:event.__piercingFlight343?.rootSkill345||event.__advancedEndpoint345||0;
  const point=target?{x:target.x,y:target.y-14}:event,meta=event.meta,rule=event.spec;
  try{burst([meta.hit,meta.hitb,meta.van,meta.vanb],point.x,point.y,0,event.scale,event.dir,event.rate||1);for(const key of ['ec','ev'])if(rule[key])emitNode(rule[key],point,point,0,event.depth+1,target||event.target,event.scale,event.rate||1,null,event.flightScale||1);}finally{terminalTarget343=oldTarget;terminalSkill343=oldSkill;terminalEnd345=oldEnd;}
 }
 function step(event){const clock=now(),record=event.__advanced310;if(record.last===clock)return record.alive??true;const dt=Math.max(0,clock-record.last);record.last=clock;const follow=event.__terminalFollow343;if(follow){const dx=follow.target.x-follow.x,dy=follow.target.y-follow.y;for(const key of ['x','x1','x2'])if(Number.isFinite(event[key]))event[key]+=dx;for(const key of ['y','y1','y2'])if(Number.isFinite(event[key]))event[key]+=dy;follow.x=follow.target.x;follow.y=follow.target.y;}const pending=Math.max(0,-event.t),wait=Math.min(dt,pending),elapsedClock=wait+(dt-wait)*(event.rate||1);event.t+=elapsedClock;if(event.t<0)return record.alive=true;
  if(event.k==='adv310-static')return record.alive=event.t<event.life;
  const meta=event.meta,rule=event.spec;
  if(meta.mk===5&&event.target&&!event.target.dead){event.x2=event.target.x;event.y2=event.target.y-14}
  flightPoint333(event,event.t,event);
  emitTrails333(event);
  if(event.t+1e-9<event.life)return record.alive=true;
  if(!event.__piercingFlight343||event.__piercingFlight343.keepEndpoint345)finishFlight343(event);
  return record.alive=false;
 }
 function draw(event){if(event.t<0)return false;
  if(event.k==='adv310-static'){let drawn=false;for(const s of event.sprites)if(event.t<duration(s))drawn=sprite(s,event.dir,event.t,event.x,event.y,false,event.scale)||drawn;return drawn}
  const back=event.meta.flyb,front=event.meta.fly;let drawn=false;if(back)drawn=sprite(back,event.dir,event.t,event.x,event.y,true,event.scale);if(front)drawn=sprite(front,event.dir,event.t,event.x,event.y,true,event.scale)||drawn;return drawn;
 }
 // One combat group owns all forward tier-150 rays independently of visual budgets.
 const thoiFlights330=new Set(),forwardCache339=new Map(),pierceCells339=new Map(),pierceBuckets339=[],pierceScratch339=[];
 let pierceClock339=-1,pierceEnemies339=null,pierceCount339=-1;
 function thoiImpact330(){const fx=window.JFX;return fx?.m?.[fx.f?.[128]?.c||fx.s?.[128]]?.hit||null;}
 function thoiRange330(skill){const scale=skill.rangeScale296>0&&skill.rangeScale296<1?skill.rangeScale296:1,original=(Number(skill.rad)||448)/(skill.__fullVisual298?1:scale);return Math.min(650,Math.max(220,original))*scale;}
 function forwardNodes339(id){
  if(forwardCache339.has(id))return forwardCache339.get(id);
  const nodes=new Set,seen=new Set;
  function visit(key){if(seen.has(key))return;seen.add(key);const rule=ADV310.fx.f[key],meta=family(key);if(!rule)return;
   if(meta&&(meta.fly||meta.flyb)&&meta.spd>0&&[0,1,2].includes(rule.form??1))nodes.add(Number(key));
   if(rule.sk)visit(rule.sk);if(rule.es&&key!==1073)visit(rule.es);
  }visit(id);forwardCache339.set(id,nodes);return nodes;
 }
 function forwardGroup339(from,skill){
  const scale=skill.rangeScale296>0&&skill.rangeScale296<1?skill.rangeScale296:1;
  return {id:Number(skill.id),range:skill.id===1073?thoiRange330(skill):Math.min(650,Math.max(60,(Number(skill.rad)||448)*(skill.__fullVisual298?scale:1))),
   nodes:forwardNodes339(Number(skill.id)),rays:[],endings:new Map,hits:new Set,last:now(),map:Ht.key,from:{x:from.x,y:from.y-20},
   release:window.VLI_ATTACK_RELEASE?.releaseDelay?.(skill)||0,attack:Kc(skill),offense:qc()};
 }
 function registerForward339(group,id,start,end,life,delay,meta,dir){
  if(!group||!group.nodes.has(id)||Math.hypot(end.x-start.x,end.y-start.y)<.01)return null;
  const ray={id,x:start.x,y:start.y,t:-delay-group.release,life,visual:null,width:id===1073?72:Math.min(72,Math.max(16,(meta.fly?.w||meta.flyb?.w||48)*.35)),
   virtual:{x1:start.x,y1:start.y,x2:end.x,y2:end.y,life,meta,still:false},dir,meta};group.rays.push(ray);return ray;
 }
 function pierceCandidates339(x1,y1,x2,y2){
  const enemies=j.enemies||[],clock=now();
  if(clock!==pierceClock339||enemies!==pierceEnemies339||enemies.length!==pierceCount339){
   pierceClock339=clock;pierceEnemies339=enemies;pierceCount339=enemies.length;pierceCells339.clear();let used=0;
   for(const enemy of enemies){if(!enemy||enemy.dead||!(enemy.hp>0)||enemy.isPlayer)continue;const key=Math.floor(enemy.x/128)+','+Math.floor((enemy.y-14)/128);let bucket=pierceCells339.get(key);if(!bucket){bucket=pierceBuckets339[used]||(pierceBuckets339[used]=[]);used++;bucket.length=0;pierceCells339.set(key,bucket)}bucket.push(enemy)}
   for(let i=used;i<pierceBuckets339.length;i++)pierceBuckets339[i].length=0;
  }
   const list=pierceScratch339;list.length=0;for(let x=Math.floor((Math.min(x1,x2)-128)/128);x<=Math.floor((Math.max(x1,x2)+128)/128);x++)for(let y=Math.floor((Math.min(y1,y2)-128)/128);y<=Math.floor((Math.max(y1,y2)+128)/128);y++){const bucket=pierceCells339.get(x+','+y);if(bucket)for(const e of bucket)list.push(e)}return list;
 }
 function impact339(group,ray){
  if(ray.meta.hit||ray.meta.hitb)return ray.meta.hit||ray.meta.hitb;
  if(typeof B==='object'){const fac=advancedSkill310(group.id)?.f;for(const id of typeof C==='object'?C[fac]?.skills||[]:[]){const meta=B.m?.[B.f?.[id]?.c||B.s?.[id]];if(meta?.hit)return meta.hit}}
  return thoiImpact330();
 }
 function stepThoi330(){
  if(j.quiet){thoiFlights330.clear();return;}
  for(const group of thoiFlights330){
   if(group.map!==Ht.key){thoiFlights330.delete(group);continue;}
   const clock=now(),dt=Math.max(0,clock-group.last);group.last=clock;if(!dt)continue;let alive=false;
   for(const ray of group.rays){
    ray.t=ray.visual&&active.has(ray.visual)?ray.visual.t:ray.t+dt;if(ray.t<ray.life)alive=true;if(ray.t<0)continue;
    if(ray.visual&&ray.meta.mk===5){ray.virtual.x2=ray.visual.x2;ray.virtual.y2=ray.visual.y2;}
    const point=flightPoint333(ray.virtual,ray.t,ray.point||(ray.point={x:0,y:0})),dx=point.x-ray.x,dy=point.y-ray.y,len2=dx*dx+dy*dy;
    for(const enemy of pierceCandidates339(ray.x,ray.y,point.x,point.y)){
     if(enemy.dead||!(enemy.hp>0)||enemy.isPlayer||group.hits.has(enemy))continue;
     const ex=enemy.x,ey=enemy.y-14,radius=Number(enemy.r)||18,vx=ray.virtual.x2-ray.virtual.x1,vy=ray.virtual.y2-ray.virtual.y1,length=Math.hypot(vx,vy)||1;
     const along=((ex-ray.virtual.x1)*vx+(ey-ray.virtual.y1)*vy)/length;if(along<0||along>length+radius)continue;
     const t=len2?Math.max(0,Math.min(1,((ex-ray.x)*dx+(ey-ray.y)*dy)/len2)):0;
     if((ex-ray.x-dx*t)**2+(ey-ray.y-dy*t)**2>(ray.width+radius)**2)continue;
     group.hits.add(enemy);Yc({attack:group.attack,target:enemy,P:group.offense,__thoiThangPierce330:group.id===1073,__advancedPierce339:true},0);stats.pierceHits=(stats.pierceHits||0)+1;
     let hasEnding=false;for(const ending of group.endings.values()){const meta=ending.meta,rule=ending.spec;if(meta.hit||meta.hitb||meta.van||meta.vanb||rule.ec||rule.ev){hasEnding=true;finishFlight343({...ending,dir:ray.dir},enemy,group.id);}}
     const hit=hasEnding?null:impact339(group,ray);if(hit){const oldTarget=terminalTarget343,oldSkill=terminalSkill343;terminalTarget343=enemy;terminalSkill343=group.id;try{const event=burst([hit],enemy.x,enemy.y-14,0,sf,ray.dir);if(event)event.__thoiThangImpact330=group.id===1073;}finally{terminalTarget343=oldTarget;terminalSkill343=oldSkill;}}
    }ray.x=point.x;ray.y=point.y;
   }
   if(!alive)thoiFlights330.delete(group);
  }
  if(!thoiFlights330.size){pierceCells339.clear();for(const bucket of pierceBuckets339)bucket.length=0;pierceScratch339.length=0;pierceEnemies339=null;pierceClock339=-1;}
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
 function thunderBeats344(){const root=family(1081),child=family(1109),rate=2,rootLife=Math.max(root.life||.6,duration(root.fly),duration(root.flyb));return [{node:1081,frame:1,at:(root.fly||root.flyb).ms/1000/rate},{node:1109,frame:16,at:(rootLife+16*(child.fly||child.flyb).ms/1000)/rate},{node:1109,frame:46,at:(rootLife+46*(child.fly||child.flyb).ms/1000)/rate}];}
 Zc=function(skill,targets,primary=targets?.[0]){if(advancedSkill310(skill?.id)?.tier!==150)return oldStrike.apply(this,arguments);if(Number(skill.id)===1081){const attack=Kc(skill),offense=qc(),beats=thunderBeats344();attack.strikes=1;for(const target of new Set(targets||[])){for(let i=0;i<beats.length;i++)Yc({attack,target,P:offense,__thunderBeat344:i+1,__thunderFrame344:beats[i].frame},beats[i].at);vf(N,target,skill);}return;}if(!primary||primary.isPlayer||j.quiet||!forwardNodes339(Number(skill.id)).size)return oldStrike.apply(this,arguments);const previous=cast,group=forwardGroup339(N,skill);group.attack.strikes=1;cast={id:skill.id,emitted:false,group339:group,pierce:skill.id===1073?group:null};thoiFlights330.add(group);try{return vf(N,primary,skill)}finally{cast=previous}};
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
 window.VLI_ADVANCED_SKILLS={version:'313',performanceVersion:'342',terminalImpactVersion:'343',thunderDamageVersion:'344',endpointVersion:'345',endpointSkills:()=>[1071,1073,1074],thunderBeats:thunderBeats344,balance:{referenceLevel:150,target:balanceTarget,skills:balanceAudit},readySprite:s=>!!image(s.f),visualScale:5/7,minimumFPS:minimumFPS330,tuning329:{kunlunSwordRate:2,dragonRays:3,dragonFanDegrees:60,staffCount:6,thoiThangPiercing:true,forwardTier150Piercing:true},piercingSkills:()=>Object.values(ADV310.skills).filter(s=>s.tier===150&&s.enemy&&forwardNodes339(s.id).size).map(s=>s.id),source:'play.htz.vn',data:ADV310,prepare,filesFor,drawSprite:sprite,emitNode,emitPassive(id,from){const pre=ADV310.fx.c[ADV310.fx.f[id]?.pre];if(pre)burst([pre],from.x,from.y-6,0,sf);},status:()=>({skills:Object.keys(ADV310.skills).length,active:active.size,piercingGroups:thoiFlights330.size,pendingDecode:decoding+decodeQueue.length,...stats})};
})();
