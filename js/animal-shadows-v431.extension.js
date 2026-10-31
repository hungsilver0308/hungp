/* Original NPC *b.spr shadows, packed at the same pixel density as monster art. */
(()=>{
 const data=__ANIMAL_SHADOW_ATLAS_431__;
 function geometry(actor,scale,tid=actor.tid){
  const model=T[tid],entry=model&&data.models[model.anim];if(!entry||!(scale>0))return null;
  const anim=a.anim[model.anim],act=entry.states[actor.act]?actor.act:'st',state=entry.states[act]||entry.states.st,target=anim?.[act]||anim?.st;if(!state||!target)return null;
  let frame=Math.max(0,Math.floor((actor.actT||0)*1000/target.ms));frame=Jf[act]?Math.min(frame,state.n-1):frame%state.n;
  const dir=Math.max(0,Math.min(7,actor.dir||0)),cell=state.frames[dir*state.n+frame];
  return {kind:'native-animal',anim:model.anim,act,frame,dir,cell,file:cell&&entry.pages[cell[0]],x:actor.x,y:actor.y-(model.height||0),scale};
 }
 function draw(ctx,actor,scale,tid){const g=geometry(actor,scale,tid);if(!g)return false;if(!g.cell)return true;
  const image=z(g.file);if(!nf(image))return true;const c=g.cell,s=g.scale;
  ctx.drawImage(image,c[1],c[2],c[3],c[4],g.x+c[5]*s,g.y+c[6]*s,c[3]*s,c[4]*s);return true;
 }
 window.VLI_ANIMAL_SHADOW431={version:431,data,geometry,draw,status:()=>({models:Object.keys(data.models).length,embedded:data.embedded.length,files:data.files.length})};
})();
