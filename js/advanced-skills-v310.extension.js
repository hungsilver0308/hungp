/* Data-driven advanced skills. Original sprite cells and timers stay intact. */
const ADV310=__ADVANCED_DATA_310__,ADV_ASSETS310=__ADVANCED_ASSETS_310__;
function advancedSkill310(id){return ADV310.skills[Number(id)]}
function advancedValues310(id,level=I?.sk?.[id]||0){const entry=ADV310.mechanics120[id];return level>0&&entry?entry.levels[Math.min(entry.levels.length-1,Math.max(0,Math.floor(level)-1))].values:null}
function advancedPassive310(){return Object.values(ADV310.skills).find(s=>s.tier===120&&s.f===I?.fac&&I.sk?.[s.id]>0)?.id||0}
function advancedStats310(attrs,levels){const id=advancedPassive310(),v=advancedValues310(id);if(!v)return;const add=(key,value)=>Ln(attrs,key,[value,0,0]);if(id===708){add('allres_p',v.allResPct);add('allresmax_p',v.maxResPct);add('lifereplenish_p',v.regenLifePctPerSecond*100);add('block_rate',v.blockPct)}if(id===709){add('meleedamagereturn_p',v.reflectPct);add('rangedamagereturn_p',v.reflectPct)}if(id===712)for(const skill of ADV310.support120)levels[skill]=(levels[skill]||0)+v.supportLevels}
(()=>{
 for(const original of Object.values(ADV310.skills)){
  const skill={...original,attr:{...original.attr},fac:C[original.f],norm:1};
  // New tiers use this game's existing level/skill-point learning; old books are unchanged.
  delete skill.book;delete skill.bookCount;delete skill.exp;delete skill.xp;
  w[skill.id]=skill;if(C[skill.f]&&!C[skill.f].skills.includes(skill.id))C[skill.f].skills.push(skill.id);
 }
 const extents=new WeakMap(),active=new Set(),packs=new Map();let epoch=0;const stats={casts:0,events:0,draws:0,culled:0,waits:0,passiveProcs:0};
 const now=()=>window.VLI_SKILL_TIMING?.status().simulationTime||0;
 const duration=s=>s?Math.max(.001,s.n*s.ms/1000):0;
 function family(id){const base=ADV310.fx.m[ADV310.fx.f[id]?.c];if(!base)return null;
  if(id===1065)return {...base,fly:ADV310.custom.thuyAnh.fly,hit:ADV310.custom.thuyAnh.impact};
  if(id===1093)return {...base,fly:ADV310.custom.thuyAnh.trail};
  if(id===1071)return {...base,fly:ADV310.custom.canKhon.fly,hit:ADV310.custom.canKhon.impact};
  if(id===1057||id===1085)return {...base,fly:ADV310.custom.tamGioi.fly,hit:ADV310.custom.tamGioi.impact};return base;
 }
 function filesFor(id){if(packs.has(id))return packs.get(id);const files=new Set,seen=new Set;
  function add(value){if(!value||typeof value!=='object')return;if(value.f)files.add(value.f);for(const v of Object.values(value))if(v&&typeof v==='object')add(v)}
  function visit(key){if(seen.has(key))return;seen.add(key);const spec=ADV310.fx.f[key];if(!spec)return;add(family(key));add(ADV310.fx.c[spec.pre]);for(const next of ['sk','es','ef','ec','ev'])if(spec[next])visit(spec[next])}
  visit(id);if(id===1063)add(ADV310.custom.bangTuoc.sprites);const list=[...files];packs.set(id,list);return list;
 }
 function image(file,visible=true){const info=ADV_ASSETS310[file];return info&&window.VLI_MONSTER_HQ?.residentImage(file,info[0],info[1],N.x,N.y,visible)}
 function prepare(attack){if(j.quiet||window.JXAFK||document.hidden)return true;if(advancedSkill310(attack?.id)?.tier!==150)return true;let ready=true;for(const file of filesFor(attack.id))if(!image(file))ready=false;if(!ready)stats.waits++;return ready}
 function visible(x,y,sprite,scale){let size=extents.get(sprite);if(size===undefined){size=Math.max(sprite?.w||0,sprite?.h||0);if(sprite?.rects)for(let i=0;i<sprite.rects.length;i+=6)size=Math.max(size,sprite.rects[i+2],sprite.rects[i+3]);extents.set(sprite,size)}const extent=size*scale;return x+extent>V.x-160&&x-extent<V.x+M.w+160&&y+extent>V.y-160&&y-extent<V.y+M.h+160}
 function sprite(sprite,dir,time,x,y,loop,scale){
  if(!sprite||time<0)return false;if(!visible(x,y,sprite,scale)){stats.culled++;return true}
  const im=image(sprite.f);if(!im)return false;
  const frame=loop?Math.floor(time*1000/sprite.ms)%sprite.n:Math.min(sprite.n-1,Math.floor(time*1000/sprite.ms)),direction=sprite.d>1?Math.round(dir*sprite.d/16)%sprite.d:0;
  let sx,sy,sw,sh,ax,ay;if(sprite.rects)[sx,sy,sw,sh,ax,ay]=sprite.rects.slice((direction*sprite.n+frame)*6,(direction*sprite.n+frame+1)*6);else{const cols=sprite.cols||sprite.n;sx=frame%cols*sprite.w;sy=(Math.floor(frame/cols)+direction*Math.ceil(sprite.n/cols))*sprite.h;sw=sprite.w;sh=sprite.h;ax=sprite.ax;ay=sprite.ay}
  if(!(sw>0&&sh>0))return false;R.save();R.globalCompositeOperation=sprite.blend||'source-over';if(R.imageSmoothingEnabled)R.imageSmoothingQuality='high';R.drawImage(im,sx,sy,sw,sh,x-ax*scale,y-ay*scale,sw*scale,sh*scale);R.restore();stats.draws++;return true;
 }
 function push(event){if(j.quiet||j.fx.length>cf||active.size>=240)return null;event.__advanced310={last:now(),epoch};j.fx.push(event);active.add(event);stats.events++;return event}
 function burst(sprites,x,y,delay=0,scale=sf,dir=0){const layers=sprites.filter(Boolean);if(!layers.length)return;return push({k:'adv310-static',sprites:layers,x,y,t:-delay,life:Math.max(...layers.map(duration)),dir,scale})}
 function emitNode(id,from,to,delay=0,depth=0,target=null,scale=sf){
  if(depth>5||active.size>=240)return;const rule=ADV310.fx.f[id];if(!rule)return;
  if(rule.es)emitNode(rule.es,from,to,delay,depth+1,target,scale);
  if(rule.sk)for(let i=0;i<Math.min(3,rule.num||1);i++)emitNode(rule.sk,from,to,delay+i*.12,depth+1,target,scale);
  const meta=family(id);if(!meta)return;
  const dx=to.x-from.x,dy=to.y-from.y,distance=Math.hypot(dx,dy)||1,angle=Math.atan2(dy,dx),count=Math.min(16,Math.max(1,rule.num||1)),form=rule.form??1;
  const launch=(start,end,wait=0,victim=null)=>{
   const still=Math.hypot(end.x-start.x,end.y-start.y)<.01;
   if(!meta.fly&&!meta.flyb){burst([meta.hit,meta.hitb,meta.van,meta.vanb],end.x,end.y,delay+wait,scale);for(const key of ['ec','ev'])if(rule[key])emitNode(rule[key],end,end,delay+wait+.05,depth+1,victim,scale);return}
   const life=still?Math.max(meta.life||.6,duration(meta.fly),duration(meta.flyb)):Math.max(.12,Math.min(Math.max(.2,meta.life||.9),Math.hypot(end.x-start.x,end.y-start.y)/Math.max(60,meta.spd||300)));
   return push({k:'adv310-flight',spec:rule,meta,id,x1:start.x,y1:start.y,x2:end.x,y2:end.y,x:start.x,y:start.y,t:-(delay+wait),life,still,target:victim,depth,dir:ff(end.x-start.x,end.y-start.y),scale,trail:0,trailCount:0});
  };
  if(form===6||form>=8){for(let i=0;i<Math.min(count,6);i++){const p={x:to.x+(i?(i%3-1)*35:0),y:to.y+(i?(Math.floor(i/3)-.5)*25:0)};launch(p,p,i*.08,i?null:target)}}
  else if(form===7)launch(from,from,0,target);
  else for(let i=0;i<count;i++){
   if(form===0){const offset=30*(i-(count-1)/2),ox=-dy/distance*offset,oy=dx/distance*offset;launch({x:from.x+ox,y:from.y+oy},{x:to.x+ox,y:to.y+oy},0,i===Math.floor(count/2)?target:null)}
   else if(form===2){const a=angle+.2*(i-(count-1)/2);launch(from,{x:from.x+Math.cos(a)*distance,y:from.y+Math.sin(a)*distance},0,i===Math.floor(count/2)?target:null)}
   else if(form===3){const a=angle+i/count*Math.PI*2,range=Math.min(280,Math.max(90,(meta.spd||300)*Math.min(meta.life||.6,1)));launch(from,{x:from.x+Math.cos(a)*range,y:from.y+Math.sin(a)*range*.75})}
   else if(i<6)launch(from,to,i*.09,target);
  }
 }
 function emitBang(from,target){const data=ADV310.custom.bangTuoc,angle=Math.atan2(target.y-14-from.y,target.x-from.x);burst([data.sprites.precast],from.x,from.y+14,0,1);for(let i=0;i<data.main.count;i++){
  const a=angle+(i-(data.main.count-1)/2)*data.main.fanStep*Math.PI/32;push({k:'adv310-bird',x:from.x,y:from.y,t:0,life:data.main.range/data.main.speed,dir:ff(Math.cos(a),Math.sin(a)),angle:a,speed:data.main.speed,primary:true,sprites:data.sprites,targets:j.enemies.slice(),seen:new WeakSet,scale:1});
 }}
 function step(event){const clock=now(),record=event.__advanced310;if(record.last===clock)return record.alive??true;const dt=Math.max(0,clock-record.last);record.last=clock;const before=event.t;event.t+=dt;if(event.t<0)return record.alive=true;
  if(event.k==='adv310-static')return record.alive=event.t<event.life;
  const elapsed=Math.min(Math.max(0,event.life-Math.max(0,before)),Math.max(0,Math.min(dt,event.t)));
  if(event.k==='adv310-bird'){
   const data=ADV310.custom.bangTuoc,oldX=event.x,oldY=event.y;event.x+=Math.cos(event.angle)*event.speed*elapsed;event.y+=Math.sin(event.angle)*event.speed*elapsed;
   for(const enemy of event.targets){if(enemy.dead||enemy.hp<=0||event.seen.has(enemy))continue;const dx=event.x-oldX,dy=event.y-oldY,len=dx*dx+dy*dy,k=len?Math.max(0,Math.min(1,((enemy.x-oldX)*dx+(enemy.y-14-oldY)*dy)/len)):0;if(Math.hypot(enemy.x-oldX-dx*k,enemy.y-14-oldY-dy*k)>44)continue;
    event.seen.add(enemy);burst([event.sprites[event.primary?'impact':'shardImpact']],enemy.x,enemy.y-14,0,1);
    if(event.primary){for(let i=0;i<data.child.count;i++){const a=event.angle+(i-(data.child.count-1)/2)*data.child.fanStep*Math.PI/32;push({...event,__advanced310:undefined,x:enemy.x,y:enemy.y-14,t:0,life:data.child.life,angle:a,dir:ff(Math.cos(a),Math.sin(a)),speed:data.child.speed,primary:false,seen:new WeakSet})}return record.alive=false}
   }
   return record.alive=event.t<event.life;
  }
  const r=Math.max(0,Math.min(1,event.t/event.life)),meta=event.meta,rule=event.spec;
  if(meta.mk===5&&event.target&&!event.target.dead){event.x2=event.target.x;event.y2=event.target.y-14}
  event.x=event.x1+(event.x2-event.x1)*r;event.y=event.y1+(event.y2-event.y1)*r;
  if(meta.mk===7&&!event.still)event.y-=Math.sin(Math.PI*r)*Math.min(90,.35*Math.hypot(event.x2-event.x1,event.y2-event.y1));
  if(meta.mk===4&&!event.still){const len=Math.hypot(event.x2-event.x1,event.y2-event.y1)||1,wave=14*Math.sin(r*Math.PI*4);event.x-=(event.y2-event.y1)/len*wave;event.y+=(event.x2-event.x1)/len*wave}
  if(rule.ef&&event.trailCount<6){event.trail+=elapsed;const interval=Math.min((rule.eft||1)/18,event.life/3);while(event.trail>=interval&&event.trailCount<6){event.trail-=interval;event.trailCount++;emitNode(rule.ef,event,{x:event.x2,y:event.y2},0,event.depth+1,event.target,event.scale)}}
  if(event.t<event.life)return record.alive=true;
  burst([meta.hit,meta.hitb,meta.van,meta.vanb],event.x,event.y,0,event.scale,event.dir);
  for(const key of ['ec','ev'])if(rule[key])emitNode(rule[key],event,event,0,event.depth+1,event.target,event.scale);
  return record.alive=false;
 }
 function draw(event){if(event.t<0)return false;
  if(event.k==='adv310-static'){let drawn=false;for(const s of event.sprites)drawn=sprite(s,event.dir,event.t,event.x,event.y,false,event.scale)||drawn;return drawn}
  if(event.k==='adv310-bird')return sprite(event.sprites[event.primary?'fly':'shard'],event.dir,event.t,event.x,event.y-(event.primary?ADV310.custom.bangTuoc.main.height:ADV310.custom.bangTuoc.child.height),true,1);
  let drawn=false;for(const s of [event.meta.flyb,event.meta.fly])drawn=sprite(s,event.dir,event.t,event.x,event.y,true,event.scale)||drawn;return drawn;
 }
 const oldEmit=vf,oldStrike=Zc,oldStep=Cf,oldDraw=wf,oldTravel=tc,oldInfo=Wr;let cast=null;
 vf=function(from,target,skill){if(advancedSkill310(skill?.id)?.tier!==150)return oldEmit.apply(this,arguments);if(cast?.id===skill.id&&cast.emitted)return; if(cast)cast.emitted=true;stats.casts++;
  if(j.quiet)return;const spec=ADV310.fx.f[skill.id],scale=skill.id===1061?.7:sf,pre=skill.id===1065?ADV310.custom.thuyAnh.precast:ADV310.fx.c[spec?.pre];
  if(skill.id===1063){emitBang({x:from.x,y:from.y-20},target);return}
  burst([pre],from.x,from.y-6,0,scale);emitNode(skill.id,{x:from.x,y:from.y-20},{x:target.x,y:target.y-14},0,0,target,scale);
 };
 Zc=function(skill){if(advancedSkill310(skill?.id)?.tier!==150)return oldStrike.apply(this,arguments);const previous=cast;cast={id:skill.id,emitted:false};try{return oldStrike.apply(this,arguments)}finally{cast=previous}};
 tc=function(from,target,skill){if(advancedSkill310(skill?.id)?.tier!==150)return oldTravel.apply(this,arguments);const spec=ADV310.fx.f[skill.id],meta=family(spec?.sk||skill.id),distance=Math.hypot(target.x-from.x,target.y-14-(from.y-20));return spec?.form>=6?Math.min(.35,meta?.life||.2):Math.max(.12,Math.min(.9,distance/Math.max(60,meta?.spd||600)))};
 Wr=function(P,skill,level){const out=oldInfo.apply(this,arguments);if(advancedSkill310(skill?.id)?.tier===150){const rule=ADV310.fx.f[skill.id];out.targets=Math.max(out.targets,Math.min(8,rule?.num||1));}return out};
 Cf=function(event){return event.__advanced310?step(event):oldStep.apply(this,arguments)};
 wf=function(event){return event.__advanced310?draw(event):oldDraw.apply(this,arguments)};
 const after=window.VLI_RUNTIME_PERF.afterTick;
 window.VLI_RUNTIME_PERF.afterTick=function(){const result=after.apply(this,arguments);if(active.size){epoch++;j.fx=window.VLI_RUNTIME_PERF.compact(j.fx,event=>{if(!event.__advanced310)return true;event.__advanced310.epoch=epoch;const alive=step(event);if(!alive)active.delete(event);return alive});for(const event of active)if(event.__advanced310.epoch!==epoch)active.delete(event)}return result};
 window.VLI_ADVANCED_SKILLS={version:'310',data:ADV310,prepare,filesFor,drawSprite:sprite,emitNode,status:()=>({skills:Object.keys(ADV310.skills).length,active:active.size,...stats})};
})();
