/* One fixed ellipse per animal model, independent of direction and animation pose. */
const __shadow412=(()=>{
 const data=__MONSTER_SHADOW_PROFILES_412__;
 const humanoidFeet=__HUMANOID_SHADOW_FEET_414__,nativeShadows=new Set(__NATIVE_MONSTER_SHADOWS_414__);
 const footprints=Object.fromEntries(Object.entries(data).map(([anim,p])=>{
  let half=0;
  for(const act of ['st','run']){const s=p.states[act]||p.states.st;for(const m of s.frames)half=Math.max(half,Math.abs(m[0]-s.ax)+m[1]/2);}
  // Ground animals use their resting torso, not the extreme running pose or
  // distance from the sprite anchor (which also counts tails and head offsets).
  // One measurement per direction keeps a fixed footprint without breathing.
  let torso=0;
  if(p.kind==='quadruped'){
   const s=p.states.st;
   for(let d=0;d<s.d;d++){
    const widths=s.frames.slice(d*s.n,(d+1)*s.n).filter(Boolean).map(m=>m[1]).sort((a,b)=>a-b);
    if(widths.length)torso=Math.max(torso,widths[Math.floor(widths.length/2)]);
   }
  }
  const rx=Math.max(4,p.kind==='quadruped'?torso*.5:half*1.08),ry=Math.max(2.5,Math.min(p.kind==='flying'?12:18,rx*(p.kind==='flying'?.28:.32)));
  let y=Math.max(...p.ground.map(g=>g[0]))+2;
  if(p.kind==='quadruped'){
   const feet=p.ground.map(g=>g[0]).sort((a,b)=>a-b);
   y=(feet[3]+feet[4])/2;
  }
  if(p.kind==='flying'){
   y=Math.max(...p.ground.map(g=>g[0]))+Math.max(14,p.lift);
   for(const act of ['st','run']){const s=p.states[act]||p.states.st;for(const m of [...s.frames,...s.low])y=Math.max(y,m[2]-s.ay+ry+Math.max(8,p.lift*.6));}
  }
  return [anim,{rx,ry,y,kind:p.kind}];
 }));
 function geometry(actor,scale,tid=actor.tid){
  const model=T[tid];if(!model||!(scale>0))return null;
  const baseY=actor.y-(model.height||0);
  if(nativeShadows.has(model.anim))return {x:actor.x,y:baseY,rx:0,ry:0,kind:'native',anim:model.anim,baseY};
  const p=footprints[model.anim];if(!p)return null;
  return {x:actor.x,y:baseY+p.y*scale,rx:p.rx*scale,ry:p.ry*scale,kind:p.kind,anim:model.anim,baseY};
 }
 function draw(ctx,actor,scale,tid){const g=geometry(actor,scale,tid);if(!g)return false;if(g.kind==='native')return true;ctx.fillStyle='#0007';ctx.beginPath();ctx.ellipse(g.x,g.y,g.rx,g.ry,0,0,Math.PI*2);ctx.fill();return true;}
 // Native silhouette shadows remain part of the original sprite; never clip or cover them.
 window.VLI_MONSTER_SHADOW={version:'416',geometry,draw,data,footprints,humanoidFeet,nativeShadows,status:()=>({installed:true})};return draw;
})();