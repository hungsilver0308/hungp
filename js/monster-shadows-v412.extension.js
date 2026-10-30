/* Body-aligned animal shadows. Profiles are measured offline; no pixel reads in the game loop. */
const __shadow412=(()=>{
 const data=__MONSTER_SHADOW_PROFILES_412__;
 function geometry(actor,scale,tid=actor.tid){
  const model=T[tid],p=model&&data[model.anim];if(!p||!(scale>0))return null;
  const dir=((Math.floor(actor.dir||0)%8)+8)%8,act=actor.act||'st',s=p.states[act]||p.states.st;
  let frame=Math.max(0,Math.floor((actor.actT||0)*1000/s.ms));frame=['at','hurt','die'].includes(act)?Math.min(s.n-1,frame):frame%s.n;
  const d=Math.floor(dir*s.d/8),hq=typeof Yd!=='undefined'&&typeof nf==='function'&&nf(Yd['img/monsters-hq-v250/'+s.f]),m=(hq?s.frames:s.low)[d*s.n+frame],plane=(hq?p.ground:p.lowGround)[dir];if(!m)return null;
  const width=(p.kind==='flying'?plane[1]:m[1])*scale*1.08;
  const rx=Math.max(4,width/2),ry=Math.max(2.5,Math.min(rx*.32,m[3]*scale*.22));
  const baseY=actor.y-(model.height||0),ground=baseY+plane[0]*scale;
  const y=p.kind==='flying'?Math.max(ground+Math.max(14,p.lift*scale),baseY+(m[2]-s.ay)*scale+ry+Math.max(8,p.lift*.6)*scale):ground-ry*.15;
  return {x:actor.x+(m[0]-s.ax)*scale,y,rx,ry,kind:p.kind,anim:model.anim,frame,direction:d,baseY};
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
 window.VLI_MONSTER_SHADOW={version:'412',geometry,draw,data,status:()=>({installed})};return draw;
})();
