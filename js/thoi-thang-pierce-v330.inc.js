 // One combat group owns all three rays, independently of visual effect budgets.
 const thoiFlights330=new Set();
 function thoiImpact330(){const fx=window.JFX;return fx?.m?.[fx.f?.[128]?.c||fx.s?.[128]]?.hit||null;}
 function thoiRange330(skill){const scale=skill.rangeScale296>0&&skill.rangeScale296<1?skill.rangeScale296:1,original=(Number(skill.rad)||448)/(skill.__fullVisual298?1:scale);return Math.min(650,Math.max(220,original))*scale;}
 function thoiPlan330(from,to,skill,primary=null){
  const angle=Math.atan2(to.y-from.y,to.x-from.x),range=thoiRange330(skill),speed=Math.max(60,family(1073)?.spd||540),rays=[];
  for(let i=0;i<3;i++){const direction=angle+(i/2-.5)*Math.PI/3,dx=Math.cos(direction)*range,dy=Math.sin(direction)*range;rays.push({x1:from.x,y1:from.y,x2:from.x+dx,y2:from.y+dy,x:from.x,y:from.y,t:0,life:range/speed,length:range,ux:dx/range,uy:dy/range,visual:null});}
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
