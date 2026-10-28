 // v349: tier-150 skills of Thiên Vương, Thiếu Lâm, Ngũ Độc, Thiên Nhẫn, Nga My and Thúy Yên follow the
 // original client's skill/missile rules (play.htz.vn KSkill/KMissle port): per-level Skills.txt + skill-script
 // values (child count, form, Param1/Param2, WaitTime, MslsGenerate timing, level-gated start/fly/collide/vanish
 // events, missile speed/lifetime overrides), Wall/Line/Spread/Circle/Zone geometry in 64 directions, ManyAttack
 // repeats, collision vanish and events spawned from the missile's position and heading. Damage is unchanged.
 const N150=NATIVE150_DATA,N150roots=new Set(N150.roots),N150F=18;
 function n150Node(id,level){const n=N150.nodes[id];if(!n)return null;const l=n.lv[Math.max(0,Math.min(n.lv.length-1,level-1))];return {...n,...l}}
 function n150Unit(d){const a=d*Math.PI/32;return {x:-Math.sin(a),y:Math.cos(a)}}
 function n150Dir(dx,dy){return ((Math.round(Math.atan2(-dx,dy)/(Math.PI/32))%64)+64)%64}
 function n150Gen(node,k){const w=node.wait||0,g=node.genData||0,r=n=>n>0?Math.floor(Math.random()*n):0;
  switch(node.gen){case 1:return w+g;case 2:return w+k*g;case 3:return r(2)===1?w+k*g+r(g):w+k*g-r(Math.trunc(g/2));case 4:return w+r(g);case 5:return node.num>1?w+g*Math.abs(k-Math.trunc(node.num/2)):w;default:return w}}
 function n150Enemies(){return (j.enemies||[]).filter(e=>e&&!e.dead&&e.hp>0&&!e.isPlayer)}
 // First enemy met along a straight flight (for missiles that vanish on contact / raise a collide event).
 function n150FirstHit(x1,y1,x2,y2,radius){const dx=x2-x1,dy=y2-y1,len2=dx*dx+dy*dy;if(!len2)return null;let best=null;
  for(const e of n150Enemies()){const ex=e.x,ey=e.y-14,t=((ex-x1)*dx+(ey-y1)*dy)/len2;if(t<0||t>1)continue;const px=x1+dx*t,py=y1+dy*t,r=(Number(e.r)||18)+radius;if((ex-px)**2+(ey-py)**2>r*r)continue;if(!best||t<best.t)best={t,enemy:e}}
  return best}
 // Cast a skill node at time `at` (frames from now) with inherited wait `wait` (frames).
 function n150Cast(id,level,ctx,at,wait,depth){
  if(depth>6||active.size>=240)return;const node=n150Node(id,level);if(!node)return;
  if(node.style===1){ // melee: ManyAttack repeats the child skill, one per generate interval
   if(!(node.child>0))return;const count=node.form===12?Math.max(1,node.num):1;let t=0;
   for(let k=0;k<count;k++){if(k)t+=Math.max(1,n150Gen(node,k));n150Cast(node.child,node.childLvl===-1?level:node.childLvl,ctx,at+t,wait,depth+1)}
   return}
  if(node.style!==0)return;
  const origin=ctx.parent?{x:ctx.parent.x,y:ctx.parent.y}:{x:ctx.from.x,y:ctx.from.y};
  const aim=ctx.parent?ctx.parent.dir:n150Dir(ctx.to.x-ctx.from.x,ctx.to.y-ctx.from.y);
  const num=Math.max(1,node.num|0),p1=node.p1|0,p2=node.p2|0,spawns=[];
  const add=(x,y,d,k)=>spawns.push({x,y,d:((d%64)+64)%64,k});
  if(node.form===0){ // Wall: across the aim, centred on the caster (Param2 high word) or the target point
   const d=ctx.parent?aim+16:aim+16,c=ctx.parent||(p2>>>16)?origin:{x:ctx.to.x,y:ctx.to.y},u=n150Unit(d);let m=Math.trunc(p1*num/-2);
   for(let k=0;k<num;k++,m+=p1)add(c.x+u.x*m,c.y+u.y*m,(p2&65535)?d-16:d,k)}
  else if(node.form===1){const u=n150Unit(aim);for(let k=0;k<num;k++)add(origin.x+u.x*p1*(k+1),origin.y+u.y*p1*(k+1),aim,k)}
  else if(node.form===2){let o=Math.trunc(num/2);for(let k=0;k<num;k++,o--){const d=aim-o*p1,u=n150Unit(d);add(origin.x+u.x*p2,origin.y+u.y*p2,d,k)}}
  else if(node.form===3){const c=!ctx.parent&&p1?{x:ctx.to.x,y:ctx.to.y}:origin,step=Math.trunc(64/num);for(let k=0;k<num;k++){const d=aim+k*step,u=n150Unit(d);add(c.x+u.x*p2,c.y+u.y*p2,d,k)}}
  else if(node.form>=5&&node.form<=7){const c=node.form===6&&!ctx.parent?{x:ctx.to.x,y:ctx.to.y}:origin,h=num>1?Math.trunc(num*32/2):0,mid=Math.trunc(num/2);
   for(let f=0;f<num;f++)for(let r=0;r<num;r++){if(p1===1&&num>1&&(r-mid)**2+(f-mid)**2>Math.trunc(num*num/4))continue;add(c.x-h+r*32,c.y-h+f*32,aim,r+f*num)}}
  for(const s of spawns){const start=at+wait+n150Gen(node,s.k);
   if(node.base)n150Missile(node,level,{x:s.x,y:s.y},s.d,start,ctx,depth);
   else if(node.child>0)n150Cast(node.child,node.childLvl===-1?level:node.childLvl,{...ctx,parent:{x:s.x,y:s.y,dir:s.d}},start,0,depth+1)}
  if(node.ev.start)n150Cast(node.ev.start,node.evLevel||level,ctx,at,0,depth+1);
 }
 function n150Missile(node,level,pos,dir,start,ctx,depth){
  const mis=N150.missiles[node.child];if(!mis)return;const meta=ADV310.fx.m['htz-'+node.child]||null;
  const speed=node.spd??mis.spd,lifeF=Math.max(1,node.life??mis.life),u=n150Unit(dir),group=ctx.group;
  // Forward rays of the cast keep the piercing combat route (full skill reach, one hit per monster,
  // impacts attached to the monsters); everything else moves exactly as the original missile.
  const pierce=!!(group&&ctx.primary&&mis.mk!==0&&group.nodes.has(node.id)&&meta&&(meta.fly||meta.flyb));
  let end={x:pos.x,y:pos.y},hit=null;
  if(pierce)end={x:pos.x+u.x*group.range,y:pos.y+u.y*group.range};
  else if(mis.mk===5&&ctx.target&&!ctx.target.dead){end={x:ctx.target.x,y:ctx.target.y-14};hit={enemy:ctx.target,t:1}}
  else if(mis.mk!==0&&speed>0){end={x:pos.x+u.x*speed*lifeF*(ctx.flightScale||1),y:pos.y+u.y*speed*lifeF*(ctx.flightScale||1)};
   if(mis.colVan||node.ev.collide){const first=n150FirstHit(pos.x,pos.y,end.x,end.y,12);if(first){hit=first;if(mis.colVan)end={x:pos.x+(end.x-pos.x)*first.t,y:pos.y+(end.y-pos.y)*first.t}}}}
  const length=Math.hypot(end.x-pos.x,end.y-pos.y),still=length<.01,visualStart=start/N150F,dir16=Math.round(dir/4)%16;
  const life=still?Math.max(.05,lifeF/N150F):Math.max(.12,length/Math.max(60,meta?.spd||speed*N150F||300)),frames=life*N150F;
  if(meta&&(meta.fly||meta.flyb)){
   const event=push({k:'adv310-flight',spec:{},meta,id:node.id,x1:pos.x,y1:pos.y,x2:end.x,y2:end.y,x:pos.x,y:pos.y,t:-visualStart,life,still,target:hit?.enemy||null,depth,dir:dir16,scale:ctx.scale,rate:ctx.rate,flightScale:ctx.flightScale,trail:0,trailCount:0,__native150:true});
   if(event&&pierce){const ray=registerForward339(group,node.id,pos,end,life,visualStart,meta,dir16);if(ray){ray.visual=event;ray.rootSkill345=group.id;ray.keepEndpoint345=[1071,1073,1074].includes(group.id);event.__piercingFlight343=ray;
     group.endings.set(node.id,{spec:{},meta,id:node.id,depth,dir:dir16,scale:ctx.scale,rate:ctx.rate,flightScale:ctx.flightScale,
      n150End:node.ev.collide?(point,target,ending)=>n150Cast(node.ev.collide,node.evLevel||level,{...ctx,primary:false,target,parent:{x:point.x,y:point.y,dir}},0,0,depth+1):null});}}}
  else if(meta)burst([meta.van,meta.vanb,meta.hit,meta.hitb],end.x,end.y,visualStart+life,ctx.scale,dir16,ctx.rate);
  if(node.ev.fly&&node.flyT>0)for(let f=node.flyT;f<frames;f+=node.flyT){const r=still?0:f/frames;n150Cast(node.ev.fly,node.evLevel||level,{...ctx,primary:false,parent:{x:pos.x+(end.x-pos.x)*r,y:pos.y+(end.y-pos.y)*r,dir}},start+f,0,depth+1)}
  if(node.ev.collide&&hit&&!pierce){const r=mis.colVan?1:hit.t;n150Cast(node.ev.collide,node.evLevel||level,{...ctx,primary:false,target:hit.enemy,parent:{x:pos.x+(end.x-pos.x)*r,y:pos.y+(end.y-pos.y)*r,dir}},start+Math.round(frames*r),0,depth+1)}
  if(node.ev.vanish)n150Cast(node.ev.vanish,node.evLevel||level,{...ctx,primary:false,parent:{x:end.x,y:end.y,dir}},start+Math.round(frames),0,depth+1);
 }
 function n150Emit(id,from,to,target,scale,rate,flightScale){
  const caster=j.aiCastSource||null,level=Math.max(1,Math.min(25,(caster?caster.sk?.[id]:(typeof I!=='undefined'?I:null)?.sk?.[id])||20));
  stats.native150=(stats.native150||0)+1;
  n150Cast(Number(id),level,{from,to,target,scale,rate,flightScale,group:cast?.group339||null,primary:true,parent:null},0,0,0);
 }
