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
