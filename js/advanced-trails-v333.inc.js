 // Sample trails along the entire flight, including its endpoint. A longer path
 // increases the lifetime of the stream, not the duration of each fire/smoke sprite.
 const TRAIL_LIMIT333=48;
 function flightPoint333(event,time,out){
  const r=Math.max(0,Math.min(1,time/event.life)),dx=event.x2-event.x1,dy=event.y2-event.y1;
  out.x=event.x1+dx*r;out.y=event.y1+dy*r;if(event.__curve552&&!event.still){const c=event.__curve552,q=1-r;out.x=q*q*event.x1+2*q*r*c.x+r*r*event.x2;out.y=q*q*event.y1+2*q*r*c.y+r*r*event.y2}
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
   for(let i=start;i<j.fx.length;i++){j.fx[i].__trail333={parent:event.id,dir:event.dir,at,x:point.x,y:point.y,end:at>=event.life-1e-9};event.__me703&&(j.fx[i].__me703=1);event.__ai683&&(j.fx[i].__ai683=1)}/* v780: a trail belongs to whoever cast the flight */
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
