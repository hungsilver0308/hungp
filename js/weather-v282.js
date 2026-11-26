// v278: continuous particle motion.
// Rain/snow/night canvas and scheduling ported directly from jxhungp.pages.dev
// assets/game.hungp-v231-world88.js?v=20261025-world88, retrieved 2026-10-25.
(()=>{
'use strict';
let runtime=null,M={w:0,h:0},N={x:0,y:0},V={x:0,y:0},Kd=1;
const __jxWorld=()=>runtime?.scene();
const Nk=()=>runtime.options();
function climate(world){
 if(!world)return null;
 const cfg=window.VLI_WEATHER_MAPS?.[world.climateId??world.id];
 // Unknown scenes and enclosed instances can have night, but never precipitation.
 const indoor=world.indoor??cfg?.indoor??true;
 const snowOnly=!indoor&&cfg?.snow==='only';
 return {indoor,rain:!indoor&&!snowOnly,snow:!indoor?(snowOnly?'only':'mix'):false};
}
var __jxMobile75=null;function __jxMobileDevice49(){if(__jxMobile75===null){__jxMobile75=!!(window.matchMedia?.('(pointer: coarse)').matches||window.innerWidth<700);if(!window.__jxMobile75Bound){window.__jxMobile75Bound=true;window.addEventListener('resize',()=>{__jxMobile75=null},{passive:true});}}return __jxMobile75;}

const __jxProfile49=()=>{const opts=Nk();return {mobile:__jxMobileDevice49(),superFrames:opts.superFrames&&!opts.saver};};
function syncFrame(){const frame=runtime.frame();M=frame.view;N=frame.hero;V=frame.camera;Kd=frame.dpr;}
var __jxWeather59States=new Map(),__jxWeather61Force=null;
(function(){try{const q=new URLSearchParams(location.search).get('weather');if(q&&/^(rain|snow|dark|storm|clear)$/.test(q))__jxWeather61Force=q;}catch(e){}})();
window.__jxWeatherForce=function(kind){__jxWeather61Force=/^(rain|snow|dark|storm|clear)$/.test(kind||'')?kind:null;__jxWeather59States.clear();return __jxWeather61Force||'auto';};
function __jxWeatherPick61(cfg){
 const roll=Math.random();
 if(cfg.indoor)return roll<.5?'clear':'dark';
 if(cfg.snow==='only')return roll<1/3?'clear':roll<2/3?'snow':'dark';
 return roll<.25?'clear':roll<.5?'rain':roll<.75?'snow':'dark';
}
function __jxWeatherState59(world,cfg,now){
 let state=__jxWeather59States.get(world.id);
 if(!state){
  // Pick immediately on first entry; revisiting keeps the current schedule.
  state={start:now,end:now,next:now,kind:'clear',randomNext:true};
  if(__jxWeather59States.size>=160)__jxWeather59States.delete(__jxWeather59States.keys().next().value);
  __jxWeather59States.set(world.id,state);
 }
 if(__jxWeather61Force){
  let kind=__jxWeather61Force;
  if(kind==='snow'&&!cfg.snow)kind=cfg.rain?'rain':'dark';
  if((kind==='rain'||kind==='storm')&&!cfg.rain)kind=cfg.snow?'snow':'dark';
  if(state.kind!==kind||state.end<now+60000){state.kind=kind;state.wind=.16;state.power=1;state.start=now-4000;state.end=now+3600000;state.next=state.end;}
  return state;
 }
 if(now>=state.next){
  state.phase=state.randomNext?'random':'clear';
  state.kind=state.randomNext?__jxWeatherPick61(cfg):'clear';
  state.randomNext=!state.randomNext;
  state.start=now;state.end=now+40000+Math.random()*60000;state.wind=(Math.random()<.5?-1:1)*(.08+Math.random()*.22);state.power=.6+Math.random()*.4;
  // Every random interval is followed by a full clear interval, even after a clear roll.
  state.next=state.end;
 }
 return state;
}
// World77: night veil cached at device resolution. A full-screen radial gradient cost ~5 ms per frame on
// CPU-rasterised canvases (most phones); a 1:1 copy of the cached veil costs ~0.35 ms. It is re-rendered only
// when the canvas size, the darkness step (1/20) or the hero's screen position (24px steps) changes.
var __jxVignette77=null;
// v279: the veil is rendered once per canvas size (full darkness, half resolution, twice the view so the light
// circle can follow the hero continuously). Darkness is applied with globalAlpha (gradient alphas scale
// linearly), so fades and hero movement no longer re-render it or move it in 24 px steps.
function __jxNightVeil77(ctx,hx,hy,night,mobile){
 if(night>.001&&__wxLayer708(ctx)){__wxv708.night=night;__wxv708.hx=hx;__wxv708.hy=hy;__wxv708.mob=!!mobile;return}
 const cv=ctx.canvas,W=cv.width,H=cv.height,k=Kd||1;if(night<=.001)return;
 const key=W+'x'+H+':'+(mobile?1:0);let v=__jxVignette77;
 if(!v||v.key!==key){
  const c=(v&&v.canvas)||document.createElement('canvas');c.width=W;c.height=H;// = (2W x 2H) at half scale
  const g=c.getContext('2d'),cssW=W/k,cssH=H/k,s=.5,inner=Math.min(cssW,cssH)*(mobile?.16:.14)*k*s,outer=Math.max(cssW,cssH)*.62*k*s;
  const gr=g.createRadialGradient(W/2,H/2,inner,W/2,H/2,outer);
  gr.addColorStop(0,'rgba(8,14,36,.22)');gr.addColorStop(.4,'rgba(6,12,32,.62)');gr.addColorStop(1,'rgba(3,6,20,.82)');
  g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,W,H);g.fillStyle=gr;g.fillRect(0,0,W,H);v=__jxVignette77={key,canvas:c};
 }
 const px=hx*k,py=hy*k;
 ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=Math.min(1,night);ctx.imageSmoothingEnabled=true;
 ctx.drawImage(v.canvas,(W-px)/2,(H-py)/2,W/2,H/2,0,0,W,H);ctx.restore();
}
// v708: the full-screen tint, the lightning flash and the top mist are drawn by a DOM layer over the canvas (composited by the
// browser for free) instead of full-screen canvas fills, which were most of the rain/snow cost. Same colours and opacities.
// Falls back to canvas drawing where no DOM is available (tests) or the layer cannot be made.
let __wx708=null,__wxv708={tint:0,tc:'',flash:0,mist:0,night:0,hx:0,hy:0,mob:false};
function __wxLayer708(ctx){
 if(__wx708!==null)return __wx708||null;
 try{const cv=ctx&&ctx.canvas,doc=typeof document!=='undefined'?document:null;if(!cv||!cv.parentNode||!doc||typeof doc.createElement!=='function'){__wx708=false;return null}
  const mk=css=>{const d=doc.createElement('div');d.style.cssText='position:absolute;left:0;right:0;top:0;pointer-events:none;opacity:0;'+css;return d};
  const root=mk('bottom:0;opacity:1;contain:strict;overflow:hidden;z-index:'+((window.getComputedStyle&&getComputedStyle(cv).zIndex)||'auto'));root.id='wx708';
  const tint=mk('bottom:0'),mist=mk('height:45%;background:linear-gradient(rgba(170,186,204,1),rgba(170,186,204,0))'),flash=mk('bottom:0;background:rgb(220,232,255)');
  const night=mk('will-change:transform,opacity');root.append(night,tint,mist,flash);cv.after(root);__wx708={root,night,tint,mist,flash,set:{tint:-1,tc:'',flash:-1,mist:-1,night:-1,key:'',tx:NaN,ty:NaN}};setTimeout(__wxIdle708,500);
 }catch(e){__wx708=false}
 return __wx708||null;
}
let __wxLast708=0;// if the arena stops drawing (menus, hidden tab) the layer is cleared so no tint is left behind
function __wxIdle708(){if(__wx708&&performance.now()-__wxLast708>400){__wxv708.tint=__wxv708.flash=__wxv708.mist=__wxv708.night=0;__wxApply708()}if(__wx708)setTimeout(__wxIdle708,500)}
function __wxApply708(){const L=__wx708;if(!L)return;const v=__wxv708,o=L.set,q=x=>Math.round(x*250)/250;
 /* v756: the layer is in CSS px, the game's view (M, hero, HUD rects) in canvas units; they differ by the zoom of v749 (phones 120% by
    default), which put the joystick / minimap holes in the wrong place: a bright square beside the joystick at night */
 const sc=(L.root.clientWidth&&M.w)?L.root.clientWidth/M.w:1;
 // holes for the HUD the game draws on the canvas after the weather (closed minimap, touch joystick, map banner)
 let hs=[];try{hs=(v.tint>0||v.flash>0||v.mist>0||v.night>0)&&runtime.hud?runtime.hud():[]}catch(e){}
 const clip=hs.length?'polygon(evenodd,0 0,100% 0,100% 100%,0 100%,0 0'+hs.map(([x,y,w,h])=>{x=Math.round(x*sc);y=Math.round(y*sc);w=Math.round(w*sc);h=Math.round(h*sc);return','+x+'px '+y+'px,'+(x+w)+'px '+y+'px,'+(x+w)+'px '+(y+h)+'px,'+x+'px '+(y+h)+'px,'+x+'px '+y+'px,0 0'}).join('')+')':'none';
 if(clip!==o.clip){o.clip=clip;L.root.style.clipPath=clip}
 // night: a 2x view-sized layer with the same radial gradient as the canvas veil (stops .22/.62/.82 between the inner and outer radius), moved with a transform so the light circle follows the hero without repainting
 const n=q(Math.min(1,v.night));if(n>0){const w=M.w*sc,h=M.h*sc,key=w+'x'+h+':'+(v.mob?1:0);if(key!==o.key){o.key=key;const a=Math.min(w,h)*(v.mob?.16:.14),b=Math.max(w,h)*.62;L.night.style.width=2*w+'px';L.night.style.height=2*h+'px';L.night.style.bottom='auto';L.night.style.background='radial-gradient(circle at 50% 50%, rgba(8,14,36,.22) '+a.toFixed(1)+'px, rgba(6,12,32,.62) '+(a+.4*(b-a)).toFixed(1)+'px, rgba(3,6,20,.82) '+b.toFixed(1)+'px)'}
  const tx=Math.round(v.hx*sc-w),ty=Math.round(v.hy*sc-h);if(tx!==o.tx||ty!==o.ty){o.tx=tx;o.ty=ty;L.night.style.transform='translate('+tx+'px,'+ty+'px)'}}
 if(n!==o.night){o.night=n;L.night.style.opacity=n}
 const t=q(v.tint),f=q(v.flash),m=q(v.mist);
 if(v.tc!==o.tc){o.tc=v.tc;L.tint.style.backgroundColor=v.tc}
 if(t!==o.tint){o.tint=t;L.tint.style.opacity=t}if(f!==o.flash){o.flash=f;L.flash.style.opacity=f}if(m!==o.mist){o.mist=m;L.mist.style.opacity=m}}
function __jxWeather59(ctx){
 const world=__jxWorld(),cfg=climate(world);if(!cfg)return;
 const profile=__jxProfile49(),mobile=profile.mobile,saver=Nk().saver,now=performance.now();
 const state=__jxWeatherState59(world,cfg,now),fade=Math.max(0,Math.min(1,(now-state.start)/4000,(state.end-now)/4000));
 if(fade<=.001||state.kind==='clear')return;
 const kind=state.kind,snow=kind==='snow',storm=kind==='storm',rain=kind==='rain'||storm;
 ctx.save();ctx.setTransform(Kd,0,0,Kd,0,0);
 // Night (and the heavy sky of a storm): dark blue veil with a soft light
 // circle around the hero so the character and nearby monsters stay readable.
 const night=kind==='dark'?fade:storm?fade*.55:0;
 if(night>.001){
  const hx=N.x-Math.round(V.x),hy=N.y-Math.round(V.y)-36,inner=Math.min(M.w,M.h)*(mobile?.16:.14),outer=Math.max(M.w,M.h)*.62;
  __jxNightVeil77(ctx,hx,hy,night,mobile);
 }
 const veil=rain?fade*.1:snow?fade*.06:0;
 if(veil>.001){if(__wxLayer708(ctx)){__wxv708.tint=veil;__wxv708.tc=snow?'rgb(200,215,235)':'rgb(14,24,44)'}else{ctx.fillStyle=snow?'rgba(200,215,235,'+veil+')':'rgba(14,24,44,'+veil+')';ctx.fillRect(0,0,M.w,M.h);}}
 if(rain&&!saver){
  // Brief lightning flashes, derived from time only (no timers).
  // v279: two smooth flashes (rise/decay) instead of hard on/off frames.
  const event=Math.floor(now/9000),cycle=now%9000,pulse=cycle<160?Math.sin(Math.PI*cycle/160):(cycle>260&&cycle<360?.8*Math.sin(Math.PI*(cycle-260)/100):0);if(pulse>.01){if(__wxLayer708(ctx))__wxv708.flash=.22*fade*pulse;else{ctx.fillStyle='rgba(220,232,255,'+(.22*fade*pulse).toFixed(3)+')';ctx.fillRect(0,0,M.w,M.h);}}if(cycle>=500&&cycle<1500&&state.thunder449!==event){state.thunder449=event;__jxThunder449();}
 }
 if(snow||(!saver&&rain))__jxWeatherParticles61(ctx,state,profile,mobile,fade,now,saver);
 ctx.restore();
}

// Layered precipitation. Positions are pure functions of (index, time), so no
// arrays or entities are kept between frames. PC: three depth layers.
// Mobile: two layers, fewer streaks and lower update rate. No ground splashes.
var __mist278=null;
function __jxHash61(i,k){return (((i+1)*2654435761^(k*40503))>>>0)/4294967296;}
function __jxSnowHash451(i,k){let n=Math.imul(i+1,0x9e3779b1)^Math.imul(k+1,0x85ebca6b);n=Math.imul(n^(n>>>16),0x7feb352d);n=Math.imul(n^(n>>>15),0x846ca68b);return ((n^(n>>>16))>>>0)/4294967296;}
function __jxWeatherParticles61(ctx,state,profile,mobile,fade,now,saver=false){
 const snow=state.kind==='snow',storm=state.kind==='storm',W=M.w,H=M.h;
 // v278: particles advance with the real frame clock (was stepped at 30/15 fps, which made snow and rain stutter).
 const t=now/1000;
 const area=Math.min(1.3,Math.max(.35,W*H/(mobile?320000:900000)));
 // Slow gusts change intensity and wind without any timers.
 const gust=.82+.18*Math.sin(t*.37+state.start*.001)+.06*Math.sin(t*1.9);
 const power=(state.power||1)*(storm?1.3:1)*gust*fade,windBase=(state.wind??.16)*(snow?3.8:storm?1.6:1),wind=windBase*(1+.6*Math.sin(t*.7)),drift=windBase*(t-.6/.7*Math.cos(t*.7));
 const layers=snow&&saver?[[.75,20,1.5,.7]]:snow?(mobile?[[.55,45,1.1,.55],[1,75,1.9,.85]]:[[.45,95,.9,.45],[.75,140,1.5,.7],[1,180,2.3,.9]])
  :(mobile?[[.6,60,1,.34],[1,42,1.3,.5]]:[[.5,120,.8,.18],[.75,95,1,.3],[1,70,1.3,.45]]);
 for(let L=0;L<layers.length;L++){
  const [depth,base,size,alpha]=layers[L],count=Math.floor(base*area*power);if(count<1)continue;
  ctx.beginPath();
  if(snow){
   ctx.globalAlpha=alpha*Math.min(1,fade*1.4);ctx.fillStyle='#f6faff';
   const fall=22+depth*38,span=W+80;
   for(let i=0;i<count;i++){
    const a=__jxSnowHash451(i,L*7+1),b=__jxSnowHash451(i,L*7+2),c=__jxSnowHash451(i,L*7+3);
    const sway=Math.sin(t*(.6+c*.8)+i)*(snow?28+depth*35:10+depth*16);
    const x=((a*span+drift*fall*3+sway)%span+span)%span-40,y=(b*(H+40)+t*fall*(.75+c*.5))%(H+40)-20;
    const r=size*(.7+c*.6);if(r*Kd<1.6)ctx.rect(x-r,y-r,r*2,r*2);else{ctx.moveTo(x+r,y);ctx.arc(x,y,r,0,6.2832);}
   }
   ctx.fill();
  }else{
   // Streak length/speed grow with depth; wind tilts all layers consistently.
   const speed=(mobile?820:900)+depth*600,len=(mobile?10:12)+depth*(mobile?10:16),dx=wind*len,span=W+120;
   ctx.globalAlpha=alpha*Math.min(1,fade*1.3);ctx.strokeStyle=L===layers.length-1?'#dbe9f5':'#b9cde0';ctx.lineWidth=size;ctx.lineCap='butt';
   for(let i=0;i<count;i++){
    const a=__jxHash61(i,L*5+1),b=__jxHash61(i,L*5+2),c=__jxHash61(i,L*5+3),v=speed*(.85+c*.3);
    const y=(b*(H+80)+t*v)%(H+80)-40,x=((a*span+v*drift)%span+span)%span-60,l=len*(.8+c*.4);
    ctx.moveTo(x,y);ctx.lineTo(x+dx*(l/len),y+l);
   }
   ctx.stroke();
  }
 }
 if(!snow){
  // Soft mist near the top of the view, cheap single gradient.
  // v278: one cached gradient, opacity applied with globalAlpha.
  if(!__mist278||__mist278.h!==H){const g=ctx.createLinearGradient(0,0,0,H*.45);g.addColorStop(0,'rgba(170,186,204,1)');g.addColorStop(1,'rgba(170,186,204,0)');__mist278={h:H,g};}
  if(__wxLayer708(ctx))__wxv708.mist=Math.min(1,.12*fade*(storm?1.4:1));else{ctx.globalAlpha=Math.min(1,.12*fade*(storm?1.4:1));ctx.fillStyle=__mist278.g;ctx.fillRect(0,0,W,H*.45);}
 }
 ctx.globalAlpha=1;
}



let __thunder449=null;
function __jxThunder449(){
 const sound=runtime?.sound?.();if(!sound?.on||!(sound.vol>0)||document.hidden||!navigator.userActivation?.hasBeenActive)return;
 try{if(!__thunder449){const Audio=window.AudioContext||window.webkitAudioContext;if(!Audio)return;const ctx=new Audio(),buffer=ctx.createBuffer(1,44100,22050),data=buffer.getChannelData(0);let seed=449;for(let k=0;k<data.length;k++){seed=(Math.imul(seed,1664525)+1013904223)|0;data[k]=(seed/2147483648)*Math.exp(-k/15000);}__thunder449={ctx,buffer};}
 const {ctx,buffer}=__thunder449;if(ctx.state!=='running')return;const source=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),gain=ctx.createGain();source.buffer=buffer;filter.type='lowpass';filter.frequency.value=280;gain.gain.setValueAtTime(0,ctx.currentTime);gain.gain.linearRampToValueAtTime(Math.min(1,sound.vol)*.45,ctx.currentTime+.12);gain.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+1.9);source.connect(filter);filter.connect(gain);gain.connect(ctx.destination);source.onended=()=>{source.disconnect();filter.disconnect();gain.disconnect()};source.start();}catch{}
}

window.VLI_WEATHER={
 version:'20261103-v451',
 source:'jxhungp world88 (ported)',
 install(bridge){runtime=bridge;},
 draw(ctx){if(!runtime)return;syncFrame();__wxLast708=performance.now();__wxv708.tint=__wxv708.flash=__wxv708.mist=__wxv708.night=0;try{__jxWeather59(ctx)}finally{__wxApply708()}},
 force:window.__jxWeatherForce,
 status(){const scene=runtime?.scene(),cfg=climate(scene),state=scene&&__jxWeather59States.get(scene.id);return {version:this.version,scene:scene?.id??null,indoor:cfg?.indoor??true,mode:__jxWeather61Force||'auto',kind:state?.kind||'clear',phase:__jxWeather61Force?'forced':state?.phase||'random',saver:runtime?!!Nk().saver:false,precipitationAllowed:!!(cfg?.rain||cfg?.snow),start:state?.start,end:state?.end,next:state?.next};}
};
})();
