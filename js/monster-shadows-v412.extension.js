/* One fixed ellipse per animal model, independent of direction and animation pose. */
const __shadow412=(()=>{
 const data=__MONSTER_SHADOW_PROFILES_412__;
 const footprints=Object.fromEntries(Object.entries(data).map(([anim,p])=>{
  let half=0;
  for(const act of ['st','run']){const s=p.states[act]||p.states.st;for(const m of s.frames)half=Math.max(half,Math.abs(m[0]-s.ax)+m[1]/2);}
  const rx=Math.max(4,half*1.08),ry=Math.max(2.5,Math.min(p.kind==='flying'?12:18,rx*(p.kind==='flying'?.28:.32)));
  let y=Math.max(...p.ground.map(g=>g[0]))+2;
  if(p.kind==='flying'){
   y=Math.max(...p.ground.map(g=>g[0]))+Math.max(14,p.lift);
   for(const act of ['st','run']){const s=p.states[act]||p.states.st;for(const m of [...s.frames,...s.low])y=Math.max(y,m[2]-s.ay+ry+Math.max(8,p.lift*.6));}
  }
  return [anim,{rx,ry,y,kind:p.kind}];
 }));
 function geometry(actor,scale,tid=actor.tid){
  const model=T[tid],p=model&&footprints[model.anim];if(!p||!(scale>0))return null;
  const baseY=actor.y-(model.height||0);
  return {x:actor.x,y:baseY+p.y*scale,rx:p.rx*scale,ry:p.ry*scale,kind:p.kind,anim:model.anim,baseY};
 }
 function draw(ctx,actor,scale,tid){const g=geometry(actor,scale,tid);if(!g)return false;ctx.fillStyle='#0007';ctx.beginPath();ctx.ellipse(g.x,g.y,g.rx,g.ry,0,0,Math.PI*2);ctx.fill();return true;}
 // Some original animal sheets contain a separate flat grey shadow. Clip only its measured
 // pixels at draw time, leaving source images and opaque body pixels untouched.
 let installed=false;function install(){if(installed)return true;if(!window.VLI_MONSTER_HQ?.status().installed)return false;const native=Xf;Xf=function(anim,act,dir,time,x,y,scale,alpha=1){
  const p=data[anim],s=p&&(p.states[act]||p.states.st);if(!s)return native.apply(this,arguments);
  let frame=Math.max(0,Math.floor(time*1000/s.ms));frame=['at','hurt','die'].includes(act)?Math.min(s.n-1,frame):frame%s.n;
  const d=s.d>=8?dir:Math.floor(dir*s.d/8),hq=nf(Yd['img/monsters-hq-v250/'+s.f]),m=(hq?s.frames:s.low)[d*s.n+frame],masks=m?.[7];if(!masks?.length)return native.apply(this,arguments);
  const left=x-s.ax*scale,top=y-s.ay*scale;R.save();R.beginPath();R.rect(left,top,s.w*scale,s.h*scale);for(const b of masks)R.rect(left+b[0]*scale,top+b[1]*scale,b[2]*scale,b[3]*scale);R.clip('evenodd');try{return native.apply(this,arguments)}finally{R.restore();}
 };installed=true;return true;}
 if(typeof Xf==='function'&&!install()){const timer=setInterval(()=>{if(install())clearInterval(timer)},50);}
 window.VLI_MONSTER_SHADOW={version:'413',geometry,draw,data,footprints,status:()=>({installed})};return draw;
})();
