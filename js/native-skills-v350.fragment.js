 // v349/v350: attack skills of every faction (levels 10-150) follow the
 // original client's skill/missile rules (play.htz.vn KSkill/KMissle port): per-level Skills.txt + skill-script
 // values (child count, form, Param1/Param2, WaitTime, MslsGenerate timing, level-gated start/fly/collide/vanish
 // events, missile speed/lifetime overrides), Wall/Line/Spread/Circle/Zone geometry in 64 directions, ManyAttack
 // repeats, collision vanish and events spawned from the missile's position and heading. Damage is unchanged.
 // v350: missiles show their original collision animation on every monster they touch (once per monster and
 // missile; missiles that vanish on contact stop at the first one), attached to the monster.
 const N150=NATIVE150_DATA,N150roots=new Set(N150.roots),N150legacy=new Set(N150.legacy||[]),N150custom=new Set(N150.custom||[]),N150sound=new Set(N150.soundOnly||[]),N150F=18;
 function n150Meta(mid){return ADV310.fx.m['htz-'+mid]||N150.missiles[mid]?.fx||null}
 function n150Node(id,level){const n=N150.nodes[id];if(!n)return null;const l=n.lv[Math.max(0,Math.min(n.lv.length-1,level-1))];return {...n,...l}}
 function n150Unit(d){const a=d*Math.PI/32;return {x:-Math.sin(a),y:Math.cos(a)}}
 function n150Dir(dx,dy){return ((Math.round(Math.atan2(-dx,dy)/(Math.PI/32))%64)+64)%64}
 function n150Gen(node,k,fixed=false){const w=node.wait||0,g=node.genData||0,r=n=>fixed||!(n>0)?0:Math.floor(Math.random()*n);
  switch(node.gen){case 1:return w+g;case 2:return w+k*g;case 3:return r(2)===1?w+k*g+r(g):w+k*g-r(Math.trunc(g/2));case 4:return w+r(g);case 5:return node.num>1?w+g*Math.abs(k-Math.trunc(node.num/2)):w;default:return w}}
 function n150Enemies(){return (j.enemies||[]).filter(e=>e&&!e.dead&&e.hp>0&&!e.isPlayer)}
 // First enemy met along a straight flight (for missiles that vanish on contact / raise a collide event).
 function n150FirstHit(x1,y1,x2,y2,radius){const dx=x2-x1,dy=y2-y1,len2=dx*dx+dy*dy;if(!len2)return null;let best=null;
  for(const e of n150Enemies()){const ex=e.x,ey=e.y-14,t=((ex-x1)*dx+(ey-y1)*dy)/len2;if(t<0||t>1)continue;const px=x1+dx*t,py=y1+dy*t,r=(Number(e.r)||18)+radius;if((ex-px)**2+(ey-py)**2>r*r)continue;if(!best||t<best.t)best={t,enemy:e}}
  return best}
 function n150Contacts(x1,y1,x2,y2,radius){const dx=x2-x1,dy=y2-y1,len2=dx*dx+dy*dy,out=[];
  for(const e of n150Enemies()){const ex=e.x,ey=e.y-14,r=(Number(e.r)||18)+radius;let t=len2?((ex-x1)*dx+(ey-y1)*dy)/len2:0;if(t<0||t>1){if(len2)continue;t=0}const px=x1+dx*t,py=y1+dy*t;if((ex-px)**2+(ey-py)**2<=r*r)out.push({t,enemy:e})}
  return out.sort((a,b)=>a.t-b.t)}
 // v352: like the original client (npcPaintPos), effects attached to a monster are anchored at its feet.
 function n150Impact(enemy,sprites,delay,scale,dir,rate,off=null){const layers=sprites.filter(Boolean);if(!layers.length)return;const old=terminalTarget343;terminalTarget343=enemy;try{return burst(layers,enemy.x+(off?off.x:0),enemy.y+(off?off.y:0),delay,scale,dir,rate)}finally{terminalTarget343=old}}
 // Cast a skill node at time `at` (frames from now) with inherited wait `wait` (frames).
 function n150Cast(id,level,ctx,at,wait,depth){
  if(depth>6||active.size>=240)return;const node=n150Node(id,level);if(!node)return;
  if(node.style===1){ // melee: ManyAttack repeats the child skill, one per generate interval
   if(!(node.child>0))return;const count=node.form===12?Math.max(1,node.num):1;let t=0;
   for(let k=0;k<count;k++){if(k)t+=Math.max(1,n150Gen(node,k));n150Cast(node.child,node.childLvl===-1?level:node.childLvl,ctx,at+t,wait,depth+1)}
   return}
  if(node.style!==0)return;
  const origin=ctx.parent?{x:ctx.parent.x,y:ctx.parent.y}:{x:ctx.from.x,y:ctx.from.y};
  const aim=ctx.parent?ctx.parent.dir:n150Dir(ctx.to.x-ctx.from.x,ctx.to.y-ctx.from.y)+(ctx.aimOffset||0);
  const num=Math.max(1,node.num|0),p1=node.p1|0,p2=node.p2|0,spawns=[];
  const add=(x,y,d,k)=>spawns.push({x,y,d:((d%64)+64)%64,k});
  if(node.form===0){ // Wall: across the aim, centred on the caster (Param2 high word) or the target point
   const d=ctx.parent?aim+16:aim+16,c=ctx.parent||(p2>>>16)?origin:{x:ctx.to.x,y:ctx.to.y},u=n150Unit(d);let m=Math.trunc(p1*num/-2);
   for(let k=0;k<num;k++,m+=p1)add(c.x+u.x*m,c.y+u.y*m,(p2&65535)?d-16:d,k)}
  else if(node.form===1){const u=n150Unit(aim);for(let k=0;k<num;k++)add(origin.x+u.x*p1*(k+1),origin.y+u.y*p1*(k+1),aim,k)}
  // v358: Cửu Cung Phi Tinh throws nine knives over the same fan (one between each original pair, same release order).
  else if(node.form===2&&ctx.fan9&&!ctx.parent){const n=num*2-1,half=(n-1)/2;for(let k=0;k<n;k++){const d=aim-(half-k)*p1/2,u=n150Unit(d);add(origin.x+u.x*p2,origin.y+u.y*p2,d,k/2)}}
  else if(node.form===2){let o=Math.trunc(num/2);for(let k=0;k<num;k++,o--){const d=aim-o*p1,u=n150Unit(d);add(origin.x+u.x*p2,origin.y+u.y*p2,d,k)}}
  else if(node.form===3){const c=!ctx.parent&&p1?{x:ctx.to.x,y:ctx.to.y}:origin,step=Math.trunc(64/num);for(let k=0;k<num;k++){const d=aim+k*step,u=n150Unit(d);add(c.x+u.x*p2,c.y+u.y*p2,d,k)}}
  else if(node.form>=5&&node.form<=7){const c=node.form===6&&!ctx.parent?{x:ctx.to.x,y:ctx.to.y}:origin,h=num>1?Math.trunc(num*32/2):0,mid=Math.trunc(num/2);
   for(let f=0;f<num;f++)for(let r=0;r<num;r++){if(p1===1&&num>1&&(r-mid)**2+(f-mid)**2>Math.trunc(num*num/4))continue;add(c.x-h+r*32,c.y-h+f*32,aim,r+f*num)}}
  for(const s of spawns){const start=at+wait+(ctx.sameStart&&!ctx.parent?node.wait||0:n150Gen(node,s.k,ctx.fixedGen));
   if(node.base)n150Missile(node,level,{x:s.x,y:s.y},s.d,start,ctx,depth);
   else if(node.child>0)n150Cast(node.child,node.childLvl===-1?level:node.childLvl,{...ctx,parent:{x:s.x,y:s.y,dir:s.d}},start,0,depth+1)}
  if(node.ev.start&&!ctx.noStart)n150Cast(node.ev.start,node.evLevel||level,ctx,at,0,depth+1);
 }
 function n150Missile(node,level,pos,dir,start,ctx,depth){
  const mis=N150.missiles[node.child];if(!mis)return;const meta=n150Meta(node.child);
  const speed=node.spd??mis.spd,lifeF=Math.max(1,node.life??mis.life),u=n150Unit(dir),group=ctx.group;
  // v358: Thời Thặng Lục Long's fire ball flies just ahead of the dragon's mouth with a small gap (v359), at the head's speed; on the upward diagonals (10:30, 1:30) the mouth is lower than the nose, so it goes lower (v361).
  let off357=null;if(ctx.root===1073&&node.id===1101){const m=(ctx.scale||1),launch={x:pos.x,y:pos.y};const up=(Math.max(0,-u.y)*Math.abs(u.x)*2)**3;pos={x:pos.x+u.x*60*m,y:pos.y+u.y*60*m+(17+10*Math.abs(u.x)*(1-Math.max(0,u.y))+18*up)*m};const ox=pos.x-launch.x,oy=pos.y-launch.y,along=ox*u.x+oy*u.y;off357={x:ox-u.x*along,y:oy-u.y*along,launch}}
  // Forward rays of a tier-150 cast keep the piercing combat route (full skill reach, one hit per monster,
  // impacts attached to the monsters); everything else moves exactly as the original missile.
  const pierce=!!(group&&ctx.primary&&mis.mk!==0&&group.nodes.has(node.id)&&meta&&(meta.fly||meta.flyb));
  let end={x:pos.x,y:pos.y},hit=null,contacts=[];
  const dynamic=!pierce&&!ctx.passThrough&&!ctx.soundOnly&&!ctx.hide?.has(node.id)&&mis.mk!==0&&mis.mk!==5&&speed>0&&!(ctx.root===1076&&node.id===363)&&!!(meta&&(meta.fly||meta.flyb)); // v386: only drawn flights collide while they fly; invisible ones use the straight-line contacts
  if(pierce)end={x:pos.x+u.x*group.range,y:pos.y+u.y*group.range};
  else if(mis.mk===5&&ctx.target&&!ctx.target.dead){end={x:ctx.target.x,y:ctx.target.y-14};hit={enemy:ctx.target,t:1};contacts=[hit]}
  // v353: the fire patches of Tật Hỏa Liệu Nguyên (363 in the 1076 graph) burn where they appear instead of drifting.
  // v354: Kháng Long's wall and Cửu Cung Phi Tinh's knives pass through monsters (their damage comes from the
  // handlers); Cửu Cung Phi Tinh then flies back to the caster.
  else if(ctx.passThrough&&mis.mk!==0&&speed>0){const reach=ctx.passRange||speed*lifeF*(ctx.flightScale||1);end={x:pos.x+u.x*reach,y:pos.y+u.y*reach}}
  // v354: other moving missiles collide while they fly (monsters keep moving), see n354Dyn.
  else if(dynamic){end={x:pos.x+u.x*speed*lifeF*(ctx.flightScale||1),y:pos.y+u.y*speed*lifeF*(ctx.flightScale||1)}}
  else if(mis.mk!==0&&speed>0&&!(ctx.root===1076&&node.id===363)){end={x:pos.x+u.x*speed*lifeF*(ctx.flightScale||1),y:pos.y+u.y*speed*lifeF*(ctx.flightScale||1)};
   contacts=n150Contacts(pos.x,pos.y,end.x,end.y,ctx.root===322?40:mis.colVan?18:12);if(mis.colVan&&contacts.length){contacts.length=1;hit=contacts[0];end={x:pos.x+(end.x-pos.x)*hit.t,y:pos.y+(end.y-pos.y)*hit.t};if(meta&&(meta.fly||meta.flyb)&&!pierce)end={x:hit.enemy.x,y:hit.enemy.y-14}}else if(contacts.length)hit=contacts[0]}
  else if(mis.mk===0){contacts=n150Contacts(pos.x,pos.y,pos.x,pos.y,30);if(mis.colVan&&contacts.length){contacts.length=1;hit=contacts[0]}else if(contacts.length)hit=contacts[0]}
  const length=Math.hypot(end.x-pos.x,end.y-pos.y),still=length<.01,visualStart=start/N150F/(ctx.rate||1),dir16=Math.round(dir/4)%16;
  const trapped=mis.mk===0&&mis.colVan&&hit;
  const life=(ctx.root===342&&!still?1.25:1)*(ctx.passSpeed&&ctx.passThrough&&!still?Math.max(.12,length/ctx.passSpeed):still?Math.max(.05,node.id===1077&&meta?.fly?Math.min(lifeF/N150F,meta.fly.n*meta.fly.ms/1000):(trapped?Math.min(lifeF,6):lifeF)/N150F):Math.max(.12,length/Math.max(60,(node.id===1084?speed*N150F:0)||meta?.spd||speed*N150F||300))),frames=life*N150F; // v386: Hào Hùng Trảm's wave moves at its node speed (36 px/frame) like the original, so the cracks fall under it
  // v386: probe run (no drawing): when does this missile first reach the probe target?
  if(ctx.probe){const pr=ctx.probe,e=pr.target;if(e){let t=null;
    if(mis.mk===5)t=visualStart+(still?0:life);
    else{const dx=end.x-pos.x,dy=end.y-pos.y,len2=dx*dx+dy*dy,ex=e.x,ey=e.y-14,rr=(Number(e.r)||18)+(mis.mk===0?30:12);let q=len2?Math.max(0,Math.min(1,((ex-pos.x)*dx+(ey-pos.y)*dy)/len2)):0;const px=pos.x+dx*q,py=pos.y+dy*q;
     if((ex-px)**2+(ey-py)**2<=rr*rr){if(len2){const back=Math.sqrt(Math.max(0,rr*rr-((ex-px)**2+(ey-py)**2)))/Math.sqrt(len2);q=Math.max(0,q-back)}t=visualStart+(still?0:q*life)}}
    if(t!==null&&t<pr.best)pr.best=t}
   if(node.ev.fly&&node.flyT>0)for(let f=node.flyT;f<frames;f+=node.flyT){const r=still?0:f/frames;n150Cast(node.ev.fly,node.evLevel||level,{...ctx,primary:false,parent:{x:pos.x+(end.x-pos.x)*r,y:pos.y+(end.y-pos.y)*r,dir}},start+f,0,depth+1)}
   return}
  let dynRec=null;
  // v357: the fire ball released with Thời Thặng Lục Long (1101) is drawn 50% larger and deals the skill damage.
  const fireball357=ctx.root===1073&&node.id===1101;
  if(!ctx.soundOnly&&!ctx.hide?.has(node.id)){
  if(meta&&(meta.fly||meta.flyb)){
   // The flight ends with its vanish layers; collision layers play on the monsters it touches.
   const flightMeta=pierce||!(meta.hit||meta.hitb)?meta:(meta.__n150End||(meta.__n150End={...meta,hit:null,hitb:null}));
   // The combat ray is registered even when the visual budget drops the flight (damage never depends on drawing).
   const ray=pierce?registerForward339(group,node.id,pos,end,life,visualStart,meta,dir16):null;
   if(ray){ray.rootSkill345=group.id;ray.keepEndpoint345=[1071,1073,1074].includes(group.id);
     group.endings.set(node.id,{spec:{},meta,id:node.id,depth,dir:dir16,scale:ctx.scale,rate:ctx.rate,flightScale:ctx.flightScale,
      n150End:node.ev.collide?(point,target,ending)=>n150Cast(node.ev.collide,node.evLevel||level,{...ctx,primary:false,target,parent:{x:point.x,y:point.y,dir}},0,0,depth+1):null});}
   const event=push({k:'adv310-flight',spec:{},meta:flightMeta,id:node.id,x1:pos.x,y1:pos.y,x2:end.x,y2:end.y,x:pos.x,y:pos.y,t:-visualStart,life,still,target:hit?.enemy||null,depth,dir:dir16,scale:ctx.scale*(fireball357?1.5:1),rate:ctx.rate,flightScale:ctx.flightScale,trail:0,trailCount:0,__native150:true});
   if(event&&ray){ray.visual=event;event.__piercingFlight343=ray}
   if(event&&dynamic)dynRec=event.__dyn354={node,level,ctx:fireball357?{...ctx,scale:ctx.scale*1.5,damage:n357FireballDamage(ctx.group)}:ctx,depth,dir,dir16,meta,mid:node.child,colVan:!!mis.colVan,hits:new Set,flies:[],prev:off357?off357.launch:null,off:off357};
   if(event&&ctx.returnTo)event.__return354={caster:ctx.returnTo,speed:length/Math.max(.01,life)};
   if(event&&ctx.pierce356)event.__pierce356={...ctx.pierce356,prev:null};}
  else if(meta&&mis.colVan&&hit&&!still){const e=hit.enemy,ux=(end.x-pos.x)/length,uy=(end.y-pos.y)/length,wx=e.x-pos.x,wy=e.y-14-pos.y,along=wx*ux+wy*uy,sx=wx-ux*along,sy=wy-uy*along;n150Impact(e,[meta.van,meta.vanb],visualStart+life,ctx.scale,dir16,ctx.rate,{x:-sx*.5,y:-sy*.5})} // v386: on the monster, not short of it; v389: half-way toward its own line, so parallel rays stay a little apart
  else if(meta&&!mis.colVan&&!still&&contacts.length&&!(meta.hit||meta.hitb))for(const c of contacts.slice(0,8))n150Impact(c.enemy,[meta.van,meta.vanb],visualStart+c.t*life,ctx.scale,dir16,ctx.rate); // v386: a pass-through missile without hit layers shows its burst on the monsters it crosses
  else if(meta)burst([meta.van,meta.vanb],end.x,end.y,visualStart+life,ctx.scale,dir16,ctx.rate);
  if(meta&&!pierce&&(meta.hit||meta.hitb))for(const c of contacts.slice(0,8))n150Impact(c.enemy,[meta.hit,meta.hitb],visualStart+(still?0:c.t*life),ctx.scale,dir16,ctx.rate);
  }
  if(ctx.sound&&dynamic)n351Missile(node.child,'fly',visualStart);
  else if(ctx.sound){n351Missile(node.child,'fly',visualStart);const first=pierce?n150Contacts(pos.x,pos.y,end.x,end.y,12)[0]:contacts[0];if(first)n351Missile(node.child,'hit',visualStart+(still?0:first.t*life));n351Missile(node.child,'van',visualStart+life)}
  // v386: the original raises the fly event on the launch frame too (life - start) % FlyEventTime === 0
  if(node.ev.fly&&node.flyT>0)for(let f=ctx.root===1073?node.flyT:0;f<frames;f+=node.flyT){const r=still?0:f/frames,mark=j.fx.length;n150Cast(node.ev.fly,node.evLevel||level,{...ctx,primary:false,parent:{x:pos.x+(end.x-pos.x)*r,y:pos.y+(end.y-pos.y)*r,dir}},start+f,0,depth+1);if(dynRec)dynRec.flies.push({r,events:j.fx.slice(mark)})}
  if(node.ev.collide&&hit&&!pierce){const r=mis.colVan?1:hit.t;n150Cast(node.ev.collide,node.evLevel||level,{...ctx,primary:false,target:hit.enemy,parent:{x:pos.x+(end.x-pos.x)*r,y:pos.y+(end.y-pos.y)*r,dir}},start+Math.round(frames*r),0,depth+1)}
  if(node.ev.vanish&&!dynRec)n150Cast(node.ev.vanish,node.evLevel||level,{...ctx,primary:false,parent:{x:end.x,y:end.y,dir}},start+Math.round(frames),0,depth+1);
 }
 // v354: a moving original missile collides with the monsters it meets while it flies, so moving monsters are hit
 // where they are: impact layers and the collide event are attached to the monster, the vanish event plays where the
 // missile stops (ColVanish) or ends. Called by the renderer's step after the flight point is updated.
 // v363: the fire ball is drawn ahead of the dragon's mouth (off) but collides on the dragon's own line, from the caster on,
 // so monsters close to the caster or level with the head are hit too.
 function n354Dyn(event){const d=event.__dyn354,o=d.off||{x:0,y:0},prev=d.prev||{x:event.x1-o.x,y:event.y1-o.y},cur={x:event.x-o.x,y:event.y-o.y};d.prev=cur;
  const contacts=n150Contacts(prev.x,prev.y,cur.x,cur.y,12).filter(c=>!d.hits.has(c.enemy));if(!contacts.length)return;const ctx=d.ctx,node=d.node,meta=d.meta;
  for(const c of contacts){d.hits.add(c.enemy);const point={x:prev.x+(cur.x-prev.x)*c.t,y:prev.y+(cur.y-prev.y)*c.t};
   if(meta&&(meta.hit||meta.hitb)&&d.hits.size<=8)n150Impact(c.enemy,[meta.hit,meta.hitb],0,ctx.scale,d.dir16,ctx.rate);
   // Thua Long / Truy Phong: the tier-10 contact spark stays attached to the monster.
   if((ctx.root===324||ctx.root===325)&&d.hits.size<=8){const m=n150Meta(63),fx=m&&n150Impact(c.enemy,[m.van,m.vanb],0,ctx.scale,d.dir16,ctx.rate);if(fx)fx.__tianwangHit395=ctx.root;}
   if(d.hits.size===1){if(ctx.sound)n351Missile(d.mid,'hit',0);ctx.damage?.(c.enemy);
    if(node.ev.collide){const old=terminalTarget343;terminalTarget343=c.enemy;try{n150Cast(node.ev.collide,node.evLevel||d.level,{...ctx,primary:false,target:c.enemy,parent:{x:point.x,y:point.y,dir:d.dir}},0,0,d.depth+1)}finally{terminalTarget343=old}}}
   if(d.colVan){const r=Math.max(0,Math.min(1,event.t/event.life));event.x=event.x2=c.enemy.x;event.y=event.y2=c.enemy.y-14;event.life=Math.max(0,event.t);
    for(const fly of d.flies)if(fly.r>r)for(const e of fly.events)if(e)e.__cancel354=true;break}}}
 function n357FireballDamage(group){if(!group?.attack)return null;return enemy=>{if(enemy.dead||!(enemy.hp>0))return;Yc({attack:group.attack,target:enemy,P:group.offense,__thoiThangFireball357:true},0);stats.fireballHits357=(stats.fireballHits357||0)+1}}
 function n354DynEnd(event){const d=event.__dyn354;if(d.ended)return;d.ended=true;const ctx=d.ctx,node=d.node;if(ctx.sound)n351Missile(d.mid,'van',0);
  if(node.ev.vanish&&d.hits.size)n150Cast(node.ev.vanish,node.evLevel||d.level,{...ctx,primary:false,parent:{x:event.x2,y:event.y2,dir:d.dir}},0,0,d.depth+1)}
 function n356Pierce(event,back){const p=event.__pierce356,prev=p.prev||{x:event.x1,y:event.y1},cur={x:event.x,y:event.y};p.prev=cur;const seen=back?p.back:p.seen,f=p.fan;
  for(const c of n150Contacts(prev.x,prev.y,cur.x,cur.y,28)){const m=c.enemy;if(seen.has(m))continue;seen.add(m);
   for(let k=0;k<(back?1:f.strikes||1)&&!m.dead&&m.hp>0;k++)Jc({attack:f.attack,target:m,P:f.offense,source:f.source});
   if(p.impact&&!j.quiet)j.fx.push({k:'boom',s:p.impact,x:m.x,y:m.y-14,t:0,life:xf(p.impact),dir:0})}}
 // v354: Cửu Cung Phi Tinh's knives come back to the caster after their full flight (the handler deals the return hit).
 function n354Return(event,dt){const r=event.__return354,c=r.caster;if(!r.phase){r.phase=1;r.x=event.x2;r.y=event.y2}
  const tx=c.x,ty=c.y-20,dx=tx-r.x,dy=ty-r.y,dist=Math.hypot(dx,dy),step=r.speed*dt;if(!(dist>step+.5)||(r.age=(r.age||0)+dt)>5)return false;
  r.x+=dx/dist*step;r.y+=dy/dist*step;event.x=event.x1=event.x2=r.x;event.y=event.y1=event.y2=r.y;event.dir=Math.round(n150Dir(dx,dy)/4)%16;if(event.__pierce356)n356Pierce(event,true);return true}
 // Original cast animation (PreCastSpr) of a routed legacy skill, drawn at the caster.
 // Every atlas a skill graph can draw (all levels), for loading before the cast is released.
 function n150Files(id){const files=new Set,seen=new Set,add=v=>{if(v&&typeof v==='object'){if(v.f)files.add(v.f);for(const k of ['fly','flyb','hit','hitb','van','vanb'])if(v[k]?.f)files.add(v[k].f)}};
  if(Number(id)===324||Number(id)===325)add(n150Meta(63));
  (function visit(n){if(seen.has(n))return;seen.add(n);const node=N150.nodes[n];if(!node)return;add(N150.pre?.[node.pre]);if(node.base)add(n150Meta(node.child));else if(node.child>0)visit(node.child);for(const l of node.lv)for(const k in l.ev)visit(l.ev[k])})(id);
  return files}
 // v394: these melee graphs have no drawn flight. Their WaitTime and invisible missile travel
 // belong to the contact phase; do not add them after the actor has already swung.
 const TW_MELEE394=new Set([29,30,34,31,35,37,32,41,322,323]);
 function tianwangMelee394(skill,events){
  if(!TW_MELEE394.has(Number(skill.id)))return;
  const root=n150Node(Number(skill.id),Math.max(1,skill.L||20)),count=root?.form===12?Math.max(1,root.num):1;
  const nativeStep=Math.max(1,n150Gen(root,1,true))/18,hitStep=Math.min(.12,.75/(Math.max(.5,skill.rate||1)*count));
  const visible=events.filter(e=>e.k==='adv310-static'&&e.sprites?.length);if(!visible.length)return;
  const lead=Math.min(...visible.map(e=>Math.max(0,-e.t))),rate=window.VLI_SKILL_TIMING?.attackRate?.(skill)||1;
  for(const event of visible){const offset=Math.max(0,-event.t-lead),beat=Math.min(count-1,Math.max(0,Math.round(offset/nativeStep)));
   event.t=-(beat*hitStep+Math.max(0,offset-beat*nativeStep));event.rate=rate;event.__tianwangContact394=Number(skill.id);}
 }
 function n150Pre(id,caster,scale,rate){const pre=N150.pre?.[N150.nodes[id]?.pre];if(pre)burst([pre],caster.x,caster.y-6,0,scale,0,rate)}
 // v386: time (s) until an original skill graph first reaches the target, for damage that lands with the animation.
 function n150Probe(id,from,to,target,level,flightScale=1){const pr={target,best:Infinity};
  try{n150Cast(Number(id),Math.max(1,Math.min(25,level||20)),{from,to,target,scale:sf,rate:1,flightScale,group:null,primary:true,parent:null,root:Number(id),fixedGen:true,sound:false,probe:pr},0,0,0)}catch(e){return null}
  return Number.isFinite(pr.best)?pr.best:null}
 function n150Emit(id,from,to,target,scale,rate,flightScale,given=0,skill=null){
  const caster=j.aiCastSource||null,level=Math.max(1,Math.min(25,given||(caster?caster.sk?.[id]:(typeof I!=='undefined'?I:null)?.sk?.[id])||20));
  stats.native150=(stats.native150||0)+1;
  const base={from,to,target,scale,rate,flightScale,group:cast?.group339||null,primary:true,parent:null,root:Number(id),fixedGen:Number(id)===1081,sound:!caster&&!j.quiet}; // 1081: damage beats are scheduled from the same timeline
  const sid=Number(id),hero=caster||(typeof N!=='undefined'?N:null);
  // v354: pass-through flights (damage comes from the handlers); Cửu Cung Phi Tinh flies as far and as fast as the fan
  // handler's knives, then returns to the caster with them.
  if(sid===128||sid===342)base.passThrough=true;
  // Kháng Long: the wall reaches as far as the handler's damage fan.
  if(sid===128){const t=window.VLI_KHANG_LONG_PIERCE?.timing?.(target,skill);if(t)base.passRange=t.range+Math.hypot(t.sx-from.x,t.sy-from.y)}
  // v356: Cửu Cung Phi Tinh keeps its original (v351) flight: five knives fanned and released in turn, full original
  // reach; they pierce, then fly back to the caster. The knives deal the damage themselves (the fan handler's hidden
  // rays stop dealing it): every monster once on the way out (skill strikes), once on the way back.
  // v358: its reach is the skill range (333 at level 20), nine knives.
  if(sid===342){if(hero)base.returnTo=hero;base.passRange=Number(skill?.rad)||333;base.fan9=true;const fan=window.__fanContext356,legacy=typeof B!=='undefined'?B.m?.[B.f?.[342]?.c||B.s?.[342]]:null;
   if(fan?.attack&&fan.id===342){fan.native356=true;base.pierce356={fan,seen:new Set,back:new Set,impact:legacy?.hit||null}}}
  // v354: Bổng Đả Ác Cẩu: each original staff deals the skill damage to the first monster it meets (as the v349 volley).
  if(sid===125&&window.__bongDaDamage354?.attack&&!window.__bongDaDamage354.emitted){const v=window.__bongDaDamage354;v.emitted=true;stats.bongDaCasts354=(stats.bongDaCasts354||0)+1;
   base.damage=enemy=>{if(enemy.dead||!(enemy.hp>0))return;Jc({attack:v.attack,target:enemy,P:v.offense,source:v.source});stats.bongDaHits354=(stats.bongDaHits354||0)+1}}
  n150Cast(Number(id),level,base,0,0,0);
  // v353: Thời Thặng Lục Long fans three dragon-head rays over 60 degrees (+-30 degrees = +-16/3 of the 64 directions);
  // the side rays reuse the same pierce group (one hit per monster) and skip the start event and the cast sound.
  if(Number(id)===1073)for(const off of [-16/3,16/3])n150Cast(1073,level,{...base,aimOffset:off,noStart:true,sound:false},0,0,0);
 }

 // v351: original sounds of play.htz.vn. A skill plays its PreCast sound (Skills.txt ManCastSnd / FMCastSnd), every
 // missile of the graph its own fly, collide and vanish sounds (Missles.txt SndFile2/3/4, back layer as fallback), and
 // the hero the action sounds of 主角动作声音表 (attack swing, mounted attack, wound, death).
 const N351S=NATIVE351_SOUND,n351Queue=[];let n351Serial=-1,n351Hurt=-9,n351Act='',n351WarmKey='';
 function n351Url(name){return name?'snd/htz/'+name+'.mp3':''}
 function n351Play(name,vol){if(name&&typeof jm==='function')jm(n351Url(name),vol)}
 function n351At(delay,name,vol){if(!name)return;if(!(delay>.016))return n351Play(name,vol);if(n351Queue.length<96)n351Queue.push({at:(j.clock||0)+delay,name,vol})}
 function n351Missile(mid,kind,delay){const s=N351S.missile[mid];if(s)n351At(delay,s[kind]||s[kind+'b'],kind==='fly'?.4:.45)}
 function n351Cast(id){const c=N351S.cast[id];if(!c)return false;n351Play((typeof I!=='undefined'&&I?.sex&&c.f)||c.m,.5);return true}
 function n351Action(id){if(typeof I==='undefined'||!I)return;const sk=(typeof SK!=='undefined'&&SK[id])||{},f=!!I.sex,ride=!!j.jx?.ride;let n='';
  if(sk.phys&&sk.melee)n=ride?(f?'sound_m34':'sound_m15'):!I.eq?.weapon?(f?'sound_m22':'sound_m03'):I.fac==='cuiyan'?(f?'sound_m27':'sound_m08'):(f?'sound_m24':'sound_m05');
  else if(sk.phys)n=ride?(f?'sound_m35':'sound_m16'):(f?'sound_m29':'sound_m10');
  n351Play(n,.38)}
 function n351Warm(){if(typeof Am!=='function'||typeof I==='undefined'||!I?.sk||!U?.ctx)return;const key=Object.keys(I.sk).join(',')+'|'+I.sex;if(key===n351WarmKey)return;n351WarmKey=key;const names=new Set;
  for(const id of Object.keys(I.sk)){const c=N351S.cast[id];if(c)names.add((I.sex&&c.f)||c.m);const seen=new Set;(function visit(n){if(seen.has(n))return;seen.add(n);const node=N150.nodes[n];if(!node)return;if(node.base){const m=N351S.missile[node.child];if(m)for(const v of Object.values(m))names.add(v)}else if(node.child>0)visit(node.child);for(const l of node.lv)for(const k in l.ev)visit(l.ev[k])})(Number(id))}
  for(const n of ['sound_m01','sound_m02','sound_m03','sound_m05','sound_m08','sound_m10','sound_m15','sound_m16','sound_m20','sound_m21','sound_m22','sound_m24','sound_m27','sound_m29','sound_m34','sound_m35'])names.add(n);
  for(const n of names)if(n)Am(n351Url(n))}
 // v352: hit effects of the earlier engines ('boom' at a monster) move with the monster, as attached effects do.
 const n352Seen=new WeakSet,n352Follow=new Set;
 // v354: hit effects of the earlier engines stay on a moving monster: impact sprites ('boom', up to 1.6 s) placed on or
 // around a live monster (body y-14 or feet, within 20 px) and projectiles ('mis') aimed at a monster move with it.
 let n357Hits=null;function n357IsHit(sp){if(!sp)return false;if(!n357Hits){n357Hits=new Set;const m=typeof B!=='undefined'?B.m:null;if(m)for(const v of Object.values(m))for(const k of ['hit','hitb'])if(v?.[k]){n357Hits.add(v[k]);if(v[k].f)n357Hits.add(v[k].f)}}return n357Hits.has(sp)||!!sp.f&&n357Hits.has(sp.f)||n357Hits.size===0}
 function n352FollowHits(){const fx=j.fx||[],enemies=j.enemies||[],now=j.clock||0;const bolt375=typeof B!=='undefined'?B.m?.[B.f?.[375]?.c||B.s?.[375]]?.fly:null;
  for(let i=fx.length-1;i>=0;i--){const e=fx[i];if(!e||typeof e!=='object')continue;if(n352Seen.has(e))break;n352Seen.add(e);if(e.__advanced310||e.__noFollow352||e.__follow353||e.__longChienFx||e.__fanPierce||e.__bongDaVolley)continue;
   // v356: Lôi Động Cửu Thiên's lightning bolts strike the ground where they fall (no follow).
   if(e.k==='boom'&&bolt375&&e.s&&(e.s===bolt375||e.s.f===bolt375.f))continue;
   // v357: only collision art (a 'hit' layer) follows; effects cast at the monster's place (skills that strike at
   // a location) stay where they appear.
   if(e.k==='boom'&&Number.isFinite(e.x)&&Number.isFinite(e.y)&&!(e.life>1.6)&&(n357IsHit(e.s)||e.__fanImpact||e.__khangLongImpact354)){let best=null,score=Infinity;
    for(const m of enemies){if(!m||m.isPlayer||m.dead)continue;const dx=Math.abs(m.x-e.x);if(dx>20)continue;const body=Math.abs(m.y-14-e.y),feet=Math.abs(m.y-e.y);if(body>14&&feet>4)continue;const d=dx+Math.min(body,feet);if(d<score){score=d;best=m}}
    if(best){e.__follow352={m:best,x:best.x,y:best.y,until:now+Math.max(0,-(e.t||0))+(e.life||1)+.1};n352Follow.add(e)}}
   else if(e.k==='mis'&&Number.isFinite(e.x2)&&Number.isFinite(e.y2)){for(const m of enemies)if(m&&!m.isPlayer&&!m.dead&&Math.abs(m.x-e.x2)<.5&&(Math.abs(m.y-14-e.y2)<.5||Math.abs(m.y-e.y2)<.5)){e.__follow352={m,x:m.x,y:m.y,until:now+Math.max(0,-(e.t||0))+(e.life||1)+1.5,end:true};n352Follow.add(e);break}if(e.hit&&!e.__follow352&&!enemies.some(m=>m&&!m.isPlayer&&!m.dead&&Math.abs(m.x-e.x2)<=20&&Math.abs(m.y-14-e.y2)<=20))e.hit=undefined}}
  for(const e of n352Follow){const f=e.__follow352;if(now>f.until||f.m.dead){n352Follow.delete(e);continue}const dx=f.m.x-f.x,dy=f.m.y-f.y;if(!dx&&!dy)continue;
   if(f.end&&e.k==='mis'){e.x2+=dx;e.y2+=dy}else{e.x+=dx;e.y+=dy;if(f.end&&Number.isFinite(e.x2)){e.x2+=dx;e.y2+=dy}}f.x=f.m.x;f.y=f.m.y}
  if(n352Follow.size>300)n352Follow.clear()}
 function n351Tick(){const now=j.clock||0;try{n352FollowHits()}catch(e){}for(let i=n351Queue.length-1;i>=0;i--)if(n351Queue[i].at<=now){const q=n351Queue[i];n351Queue.splice(i,1);n351Play(q.name,q.vol)}
  if(typeof N!=='undefined'&&N){if(N.act==='die'&&n351Act!=='die')n351Play(typeof I!=='undefined'&&I?.sex?'sound_m21':'sound_m02',.5);n351Act=N.act}
  if(((now*4)|0)%8===0)n351Warm()}
 function n351InstallSound(){if(window.__n351Sound)return true;if(typeof Nm==='undefined'||typeof Xl!=='function'||typeof Dc!=='function')return false;window.__n351Sound=true;
  const oldCast=Nm,oldTick=Xl,oldDamage=Dc;
  Nm=function(id){const hero=j.castSerial322!==n351Serial;n351Serial=j.castSerial322;if(hero&&!j.aiCastSource)n351Action(id);if(n351Cast(id))return;return oldCast.apply(this,arguments)};
  Xl=function(){const result=oldTick.apply(this,arguments);try{n351Tick()}catch(e){}return result};
  Dc=function(damage){const result=oldDamage.apply(this,arguments);const now=j.clock||0;if(damage>0&&!j.quiet&&now-n351Hurt>1.2){n351Hurt=now;n351Play(typeof I!=='undefined'&&I?.sex?'sound_m20':'sound_m01',.32)}return result};
  return true}
 if(typeof window!=='undefined'&&typeof setInterval==='function'&&!n351InstallSound()){const timer=setInterval(()=>{if(n351InstallSound())clearInterval(timer)},100)}

 // v351: skills with dedicated piercing / return / radial handlers keep those handlers for damage, but their
 // drawing is replaced by the original graph. Installed after the handlers so it wraps them.
 // v352: original collide event of a skill drawn by the earlier renderer (Vô Ảnh Xuyên), played on the monster.
 // v354: Vô Ảnh Xuyên is drawn as in v349 again, without the original collide chain (the set stays for other skills).
 const N352Collide=new Set([]);
 // v353: the knife ball stuck in the monster (1097, tm_150_daotang_bz) is not drawn; its Ngân Đao blast (340) still plays.
 const N353Hide=new Set([1097]);
 function n352Collide(id,enemy,dir16){if(!N352Collide.has(Number(id))||!enemy)return false;const root=n150Node(Number(id),Math.max(1,Math.min(25,(typeof I!=='undefined'&&I?.sk?.[id])||20)));const ev=root?.ev?.collide;if(!(ev>0))return false;
  const p={x:enemy.x,y:enemy.y},old=terminalTarget343,oldSkill=terminalSkill343;terminalTarget343=enemy;terminalSkill343=Number(id);try{n150Cast(ev,root.evLevel||20,{from:p,to:p,target:enemy,scale:sf,rate:1,flightScale:1,group:null,primary:false,parent:{x:p.x,y:p.y,dir:((dir16|0)*4)%64},hide:N353Hide,sound:!j.aiCastSource&&!j.quiet},0,0,1)}finally{terminalTarget343=old;terminalSkill343=oldSkill}return true}
 // v352: skills drawn as in v349 keep the original fly / collide / vanish sounds: their graph runs for sound only.
 function n351SoundOnly(id,from,target,skill){stats.soundOnly352=(stats.soundOnly352||0)+1;const level=Math.max(1,Math.min(25,skill?.L||(typeof I!=='undefined'?I:null)?.sk?.[id]||20));
  n150Cast(Number(id),level,{from:{x:from.x,y:from.y-20},to:{x:target.x,y:target.y-14},target,scale:sf,rate:1,flightScale:skill?.rangeScale296||1,group:null,primary:false,parent:null,sound:true,soundOnly:true},0,0,0)}
 function n351WrapCustom(){
  const ready=window.VLI_KHANG_LONG_PIERCE&&window.VLI_PHI_LONG_RETURN&&window.VLI_FAN_PIERCE&&window.VLI_THIEN_HA_VO_CAU;
  if(!ready)return false;if(window.skillFx?.__n351)return true;
  // Always the outermost wrapper (handlers installed later are wrapped again; inner copies pass through).
  const prev=window.skillFx;let active=false;
  const wrapped=function(from,target,skill){const id=Number(skill?.id);
   if(!active&&!window.__n351Active&&N150sound.has(id)&&target&&!j.quiet&&!j.aiCastSource){const result=prev.apply(this,arguments);n351SoundOnly(id,from,target,skill);return result}
   if(active||window.__n351Active||!N150custom.has(id)||!target||j.quiet||(id===111&&!skill.radial))return prev.apply(this,arguments);
   window.__n351Active=active=true;const start=j.fx.length;let result;
   try{result=prev.apply(this,arguments)}finally{window.__n351Active=active=false}
   for(let i=start;i<j.fx.length;i++){const e=j.fx[i];if(e&&!e.__advanced310){e.__native351Hidden=true;if(e.__thienHaLegs)for(const leg of e.__thienHaLegs)leg.__native351Hidden=true}}
   stats.customNative351=(stats.customNative351||0)+1;n150Pre(id,from,sf,1);
   // The handler releases its projectiles (and damage) right away, so the graph starts with its first missile
   // instead of after the original WaitTime: the artwork reaches each monster when its damage lands.
   const mark=j.fx.length,queued=n351Queue.length;n150Emit(id,{x:from.x,y:from.y-20},{x:target.x,y:target.y-14},target,sf,1,skill.rangeScale296||1,skill.L||0,skill);
   let lead=Infinity;for(let i=mark;i<j.fx.length;i++){const e=j.fx[i];if(e?.__native150&&e.t<0)lead=Math.min(lead,-e.t)}
   if(lead>.02&&lead<5){for(let i=mark;i<j.fx.length;i++){const e=j.fx[i];if(e&&e.t<0)e.t=Math.min(0,e.t+lead)}for(let i=queued;i<n351Queue.length;i++)n351Queue[i].at-=lead}
   // v352: Kháng Long's damage lands when the handler's (hidden) dragons pass each monster; the original wall
   // keeps its path and moves on that clock. v353: both fly at Thời Thặng Lục Long's speed (540 px/s), so the wall's
   // timeline is scaled to that speed on every distance (before, it was fitted per cast and reached ~1700 px/s close in).
   if(id===128){const hit=(j.hitSeq||[]).filter(h=>h.__khangLongImpact&&h.target===target).sort((x,y)=>x.at-y.at)[0],wall=j.fx.slice(mark).find(e=>e?.__native150&&e.k==='adv310-flight'&&e.life>0);
    const delay=hit?hit.at-(j.hitClock||0):0;
    if(wall){const len=Math.hypot(wall.x2-wall.x1,wall.y2-wall.y1),k=len/wall.life/(540*.8);
     if(k>0&&k<4){for(let i=mark;i<j.fx.length;i++){const e=j.fx[i];if(!e?.__advanced310)continue;if(typeof e.t==='number')e.t*=k;if(e.k==='adv310-flight')e.life*=k}for(let i=queued;i<n351Queue.length;i++)n351Queue[i].at=(j.clock||0)+(n351Queue[i].at-(j.clock||0))*k}
     // then the first wall missile that crosses the target arrives exactly with the hit
     let reach=Infinity;const tx=target.x,ty=target.y-14;for(let i=mark;i<j.fx.length;i++){const e=j.fx[i];if(!e?.__native150||e.k!=='adv310-flight')continue;const dx=e.x2-e.x1,dy=e.y2-e.y1,L=Math.hypot(dx,dy);if(L<1)continue;const ex=tx-e.x1,ey=ty-e.y1,a=(ex*dx+ey*dy)/L;if(a<0||a>L||Math.abs(ex*dy-ey*dx)/L>(Number(target.r)||18)+28)continue;reach=Math.min(reach,-e.t+e.life*a/L)}
     const shift=reach-delay;if(delay>.02&&Number.isFinite(shift)&&Math.abs(shift)>.01){for(let i=mark;i<j.fx.length;i++){const e=j.fx[i];if(e?.__advanced310&&typeof e.t==='number')e.t+=shift}for(let i=queued;i<n351Queue.length;i++)n351Queue[i].at-=shift}}}
   return result};
  wrapped.__n351=true;window.skillFx=wrapped;window.__n351Wrapped=true;return true;
 }
 if(typeof window!=='undefined'&&typeof setInterval==='function'){n351WrapCustom();let checks=0;const timer=setInterval(()=>{n351WrapCustom();if(++checks>600)clearInterval(timer)},100)}
