// v278: performance + navigation + scenery layers for hungp. Input: assets/game.hungp-v277.js.
// Graphics sources are untouched (no sprite/background downscaling, no effect reduction).
//  A. Navigation: original Region_C barriers at 8 px (js/nav-v278.js), half cells kept, regions without a
//     barrier section walkable, flat black void excluded, largest connected area (same rule as before).
//  B. Pathfinding on typed arrays (jxhungp world75), repath budget per rendered frame, coarse repath key,
//     chase flow-field cached per 32 px block and depth-limited.
//  C. Bounded simulation catch-up (6 ticks PC / 4 phone instead of 10).
//  D. Coalesced saves (at most one localStorage write per 2 s, flushed on hide/unload/read).
//  E. No freeze in point suggestion / auto-allocate (chunked attributes, sliced skill search).
//  F. Decoded-image cache no longer churns (4000 PC / 1500 phone images, 60 s grace).
//  G. Front/back scenery: actors behind trees/roofs/walls are cut by the object's depth plane (jxhungp world77/88).
const fs=require('fs'),path=require('path');
const root=path.resolve(__dirname),frag=f=>fs.readFileSync(path.join(root,'frag',f),'utf8').trim();
let rt=fs.readFileSync(process.argv[2]||path.join(root,'../../assets/game.hungp-v277.js'),'utf8').replace(/\r\n/g,'\n');
const once=(a,b)=>{const n=rt.split(a).length-1;if(n!==1)throw Error('patch x'+n+': '+a.slice(0,100));rt=rt.replace(a,()=>b);};
const before=(anchor,code)=>{const i=rt.indexOf(anchor);if(i<0||rt.indexOf(anchor,i+1)>=0)throw Error('anchor '+anchor);rt=rt.slice(0,i)+code+'\n'+rt.slice(i);};

// ---- A. navigation ----
once('function Wt(e){let t=!window.NO_OBS&&window.JMO','function Wt0(e){let t=!window.NO_OBS&&window.JMO');
before('function Wt0(e){',frag('nav.js'));

// ---- B. pathfinding ----
{const a0=rt.indexOf('function $t(e,t,n,r,i=8e3){'),a1=rt.indexOf('}var en={g:null,cell:-1,d:null};',a0);
 if(a0<0||a1<0)throw Error('pathfinder');rt=rt.slice(0,a0)+frag('pathfind.js')+rt.slice(a1+1);}
once('function tn(e,t){let n=Ht.g;if(!n)return null;','function tn(e,t){let n=Ht.g;if(!n)return null;if(n.native){e=(Math.floor(e/32)+.5)*32;t=(Math.floor(t/32)+.5)*32;}');
once('let e=s[c++],t=e%n.gw,r=e/n.gw|0,i=o[e]+1;for(','let e=s[c++],t=e%n.gw,r=e/n.gw|0,i=o[e]+1;if(n.native&&i>240)continue;for(');
once('var rn=2,an=()=>{rn=2};','var rn=2,__repath278=0,an=()=>{const t=performance.now();if(t-__repath278>=14){__repath278=t;rn=2}};');
once('let[i,a]=Gt(t,n),o=i+`,`+a,s=!1;','let[i,a]=Gt(t,n),o=Ht.g.native?(i>>2)+`,`+(a>>2):i+`,`+a,s=!1;');

// ---- C. bounded catch-up ----
once('var zk=1/60,Bk=10,','var zk=1/60,Bk=(typeof matchMedia===`function`&&matchMedia(`(pointer: coarse)`).matches)?4:6,');

// ---- E. point allocation (must precede D: it changes L) ----
const greedy="for(;I.attrPts>0;){let t=ri(Er()),n=`vit`,r=-1/0;for(let e of[`str`,`dex`,`vit`,`eng`]){I.attr[e]++;let i=ri(Er())-t;I.attr[e]--,i>r&&(r=i,n=e)}I.attr[n]++,I.attrPts--,e++}";
if(rt.split(greedy).length-1!==2)throw Error('greedy x'+(rt.split(greedy).length-1));
rt=rt.replaceAll(greedy,"for(;I.attrPts>0;){const __step=Math.max(1,Math.ceil(I.attrPts/12));let t=ri(Er()),n=`vit`,r=-1/0;for(let e of[`str`,`dex`,`vit`,`eng`]){I.attr[e]+=__step;let i=ri(Er())-t;I.attr[e]-=__step,i>r&&(r=i,n=e)}I.attr[n]+=__step,I.attrPts-=__step,e+=__step}");
once("function uE(){let e=lE(),",frag('suggest.js')+"\nfunction uE83(e){let ");
once("ii(),F(),L(),Y(),uE()}","__jxApplySk83()}");
once("function Gk(e){","function Gk(e){if(__jxBusy83)return;");

// ---- D. coalesced saves ----
once('function L(){if(ru||!I||!I.fac)return!1;I.last=Date.now(),','function __save278Now(){if(ru||!I||!I.fac)return!1;I.last=Date.now(),');
before('function __save278Now(){',frag('save.js'));

// ---- F. image cache ----
once("grace=options.graceMs??10000;","grace=options.graceMs??60000,maxCount=__nav278Mobile()?1500:4000;");
once("count<=512)break;","count<=maxCount)break;");

// ---- G. scenery layers ----
before('function vp(e){',frag('occlusion.js'));
once('let r=window.VLI_RUNTIME_PERF.renderOrder(e);for(let n of r){if(n.ai){',
 'let r=window.VLI_RUNTIME_PERF.renderOrder(e);__occ278.frame++;for(let n of r){const __L=n.hero?null:(n.ai||Uf(n.x,n.y))?__occ278Begin(t,n.ai||n):null;if(__L)t=R=__L.ctx;try{if(n.ai){');
once('if(n.hero){(j.jx&&j.jx.ride||typeof wd!=`function`||!wd(I,N.act||`st`))',
 'if(n.hero){__occ278Hero.x=N.x;__occ278Hero.y=N.y;const __H=__occ278Begin(t,__occ278Hero);if(__H)t=R=__H.ctx;try{(j.jx&&j.jx.ride||typeof wd!=`function`||!wd(I,N.act||`st`))');
once('typeof tm==`function`&&tm(t,e);continue}','typeof tm==`function`&&tm(t,e);}finally{if(__H){t=R=__H.original;__occ278End(__H);}}continue}');
once('n.petBleedT/4),2)))}j.fx=','n.petBleedT/4),2)))}finally{if(__L){t=R=__L.original;__occ278End(__L);}}}j.fx=');


// ---- H. minimap: the map background was downscaled from 3584x3584 into the minimap every frame (a heavy
//      resample on phones that rasterise canvas on the CPU). A 512 px copy is made once per background.
once('let o=j.bgImg;if(nf(o)){if(Ht.g)e.drawImage(o,t,n,r,r);','let o=j.bgImg;if(nf(o)){if(Ht.g)e.drawImage(__mini278(o),t,n,r,r);');
before('function Pf(e,t){',"var __mini278c=null;function __mini278(img){if(__mini278c?.src===img&&__mini278c.w===img.naturalWidth)return __mini278c.c;const c=document.createElement('canvas');c.width=c.height=512;const g=c.getContext('2d');g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';g.drawImage(img,0,0,512,512);__mini278c={src:img,w:img.naturalWidth,c};return c}");

// ---- I. presentation: the arena used a desynchronized (low-latency) canvas, so the screen could show a frame
//      while it was still being drawn (background only, actors/labels missing) - visible flicker. Draw into the
//      normal double-buffered canvas (same as jxhungp world47).
once('R=Gd.getContext(`2d`,{alpha:true,desynchronized:true})','R=Gd.getContext(`2d`,{alpha:true,desynchronized:false})');
// ---- J. camera-area monsters + asset warm-up (v281)
before('var Hs={cell:400',frag('stream.js'));
once('for(let e of j.field.slots)Ws(e);Gs()','for(let e of j.field.slots)__str280In(e)&&Ws(e);Gs()');
once('function qs(e){if(!(!j.field||j.tower||j.town)){for(let t of j.field.slots)t.enemy||(t.wait-=e,t.wait<=0&&Math.hypot(t.x-N.x,t.y-N.y)>60&&Ws(t));',
 'function qs(e){if(!(!j.field||j.tower||j.town)){__str280Tick(e);for(let t of j.field.slots)t.enemy||(t.wait-=e,t.wait<=0&&Math.hypot(t.x-N.x,t.y-N.y)>60&&__str280In(t)&&(t.parked?__str280Unpark(t):Ws(t)));');
// ---- K. JX-look sheets from this site (v282)
before('function xm(e,t,n,r,i,a,o,s,',frag('jxpack.js'));
once("z(`https://volamidle.pages.dev/img/jx/`+u+`.webp`)","__jxl282Img(u)");
once("z(a.startsWith(\"m/vli_pc_k\")?`${location.origin}/img/jx/${a}.png`:`https://volamidle.pages.dev/img/jx/${a}.webp`)","(a.startsWith(\"m/vli_pc_k\")?z(`${location.origin}/img/jx/${a}.png`):__jxl282Img(a))");
once("z(k.startsWith(\"m/vli_pc_k\")?`${location.origin}/img/jx/${k}.png`:`https://volamidle.pages.dev/img/jx/${k}.webp`)","(k.startsWith(\"m/vli_pc_k\")?z(`${location.origin}/img/jx/${k}.png`):__jxl282Img(k))");
once("paint274.drawImage(e,g*c,v*l,c,l,r+(u-ne)*a,i+(f-re)*a,c*a,l*a)","__jxl282Draw(paint274,e,key,g,v,c,l,r+(u-ne)*a,i+(f-re)*a,c*a,l*a)");
// ---- L. one origin only + AI inside the monster area, reused from a pool (v283)
once("/^https:\\/\\/volamidle\\.pages\\.dev\\/img\\/jx\\//i.test(e)&&(n.crossOrigin=`anonymous`),","");
{const n=(rt.match(/"url":"https:\/\/volam\.vinarpg\.com\/[^"]*",/g)||[]).length;if(n!==36)throw Error('vinarpg urls '+n);rt=rt.replace(/"url":"https:\/\/volam\.vinarpg\.com\/[^"]*",/g,'');}
once("if(j.aiZone!==key){j.aiZone=key;j.aiPlayers=[];}","if(j.aiZone!==key){j.aiZone=key;for(const ai of j.aiPlayers||[])__ai283Park(ai);j.aiPlayers=[];}");
once(`    j.aiDesired=Math.round(monsters*.1);
    if(!Ht.g||!Ht.g.ok||!Ht.g.gw||!Ht.g.gh){j.aiPlayers=[];return}
    let living=0;
    j.aiPlayers=j.aiPlayers.filter(ai=>ai.dead||++living<=j.aiDesired);
    living=Math.min(living,j.aiDesired);
    while(living<j.aiDesired){
      const point=aiWalkPoint(null,null,null,[{x:N.x,y:N.y},...j.aiPlayers]);
      if(!point)break;
      const [x,y]=point;
      if(!Number.isFinite(x)||!Number.isFinite(y))break;
      const ai=aiSpawn(x,y);if(!ai)break;`,frag('ai-zone.js'));
once('if(ai.dead){ai.deadT-=dt;if(ai.deadT<=0)continue;','if(ai.dead){ai.deadT-=dt;if(ai.deadT<=0){__ai283Park(ai);continue;}');
rt=rt.replaceAll('20261025-v277','20261025-v284').replaceAll('20261025-v282','20261025-v284').replaceAll('20261025-v283','20261025-v284');
const out=process.argv[3]||path.join(root,'../../assets/game.hungp-v284.js');
fs.mkdirSync(path.dirname(out),{recursive:true});fs.writeFileSync(out,rt);
console.log({out,bytes:rt.length});
