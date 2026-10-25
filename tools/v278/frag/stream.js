/* v281: monsters are created only inside the camera plus a margin (1000 px each side on PC, 500 px on phones).
   Every spawn point of the map is kept; points outside the area wait. A calm, unhurt monster that ends up
   farther than the margin (+200 px hysteresis) is parked on its spawn point and comes back unchanged when the
   area reaches it again. Bosses, gold bosses, aggressive, hurt or targeted monsters are never parked. */
var __str280={acc:0,parks:0,unparks:0};
function __str280Margin(){return __nav278Mobile()?500:1000;}
function __str280In(slot,extra=0){
 const m=__str280Margin()+extra,cx=N.x,cy=N.y-M.h*.05;
 return Math.abs(slot.x-cx)<=M.w/2+m&&Math.abs(slot.y-cy)<=M.h/2+m;
}
function __str280Unpark(slot){
 const e=slot.parked;slot.parked=null;
 if(!e||e.dead||e.L!==sc(I.stage)){Ws(slot);return;}
 e.x=e.homeX=slot.x;e.y=e.homeY=slot.y;e.aggro=!1;e.returning=!1;e.moving=!1;e._pp=null;e.hitT=0;
 slot.enemy=e;j.enemies.push(e);__str280.unparks++;
}
function __str280Tick(dt){
 if(!j.field||j.tower||j.town||j.dg||j.tk||j.tyvo||$.on)return;
 if((__str280.acc+=dt)<.3)return;__str280.acc=0;
 let parked=null;
 for(const slot of j.field.slots){const e=slot.enemy;
  if(!e||e.dead||e.aggro||e.returning||e.goldBoss||e.cls===`boss`||e.hp<e.max||e===j.moveTo||e===j.pickTarget||e===X.target)continue;
  if(__str280In(slot,200))continue;
  (parked||=new Set).add(e);slot.parked=e;slot.enemy=null;slot.wait=0;__str280.parks++;}
 if(parked)j.enemies=j.enemies.filter(e=>!parked.has(e));
}
window.VLI_STREAM={version:'20261025-v281',status:()=>({margin:__str280Margin(),slots:j.field?.slots.length||0,active:j.field?j.field.slots.filter(s=>s.enemy).length:0,parked:j.field?j.field.slots.filter(s=>s.parked).length:0,enemies:j.enemies.length,parks:__str280.parks,unparks:__str280.unparks})};

/* v281: warm the hero's and the map monsters' sprites before they are needed. The hero's standing, running,
   attack and cast poses (on foot or mounted) are drawn once onto a hidden canvas, which loads and decodes the
   very images the real draw uses; then every action of the monsters that can appear on the current map. */
var __warm281={hero:'',mon:'',canvas:null,queue:[],timer:0,stats:{hero:0,monster:0}};
function __warm281Run(){
 __warm281.timer=0;const t0=performance.now();
 while(__warm281.queue.length&&performance.now()-t0<6)try{__warm281.queue.shift()()}catch(e){}
 if(__warm281.queue.length)__warm281.timer=window.requestIdleCallback?requestIdleCallback(__warm281Run,{timeout:120}):setTimeout(__warm281Run,16);
}
function __warm281Push(jobs,front){if(front)__warm281.queue.unshift(...jobs);else __warm281.queue.push(...jobs);if(!__warm281.timer)__warm281.timer=setTimeout(__warm281Run,0);}
function __warm281Image(file){const im=z(file);if(im){try{im.fetchPriority='high'}catch(e){}if(im.decode&&!im.__warm281){im.__warm281=1;im.decode().catch(()=>{})}}}
function __warm281Hero(){
 const n=a.hero?.[I.fac];if(!n)return;
 const c=__warm281.canvas||(__warm281.canvas=document.createElement('canvas'));c.width=c.height=16;const g=c.getContext('2d');
 const jobs=[];
 // paper-doll sheets of every action (on foot)
 if(typeof Hd==='function')for(const act of zd){jobs.push(()=>{const s=Hd(I,act);if(s)for(const p of s)__warm281Image(Xu+p.f)});}
 // the real draw path (mounted riding atlas, hero pose cache) for the poses used in combat
 for(const act of ['st','run','at','mag'])for(let dir=0;dir<8;dir+=2)jobs.push(()=>{const old=R;R=g;try{g.setTransform(1,0,0,1,0,0);
  if(n.anim&&typeof Ep==='function')if(!(j.deadT>0))Ep(n.anim,act,dir,0,8,8,.05,1,!1,0,dir);else if(n.anim)Xf(n.anim,act,dir,0,8,8,.05,1);}finally{R=old;}__warm281.stats.hero++;});
 __warm281Push(jobs,true);
}
function __warm281Monsters(){
 const tids=new Set();for(const s of j.field?.slots||[])tids.add(s.tid);const zone=ic(I.stage);if(zone?.boss!=null)tids.add(zone.boss);
 const jobs=[];
 for(const tid of tids){const key=T[tid]?.anim,group=key&&a.anim?.[key];if(!group)continue;
  for(const act of ['st','run','at','hurt','die'])if(group[act]?.f)jobs.push(()=>{__warm281Image(`img/a/`+group[act].f);__warm281.stats.monster++;});}
 __warm281Push(jobs,false);
}
setInterval(()=>{try{
 if(typeof I==='undefined'||!I||!I.fac)return;
 const e=I.eq||{},hero=[I.fac,+!!I.sex,e.helm?.uid,e.armor?.uid,e.weapon?.uid,e.weapon?.lvl,e.horse?.uid,!!(j.jx&&j.jx.ride)].join('|');
 if(hero!==__warm281.hero){__warm281.hero=hero;__warm281Hero();}
 const mon=j.field?j.field.key+':'+j.field.slots.length+':'+I.stage:'';
 if(mon&&mon!==__warm281.mon){__warm281.mon=mon;__warm281Monsters();}
}catch(err){}},250);
window.VLI_WARM={version:'20261025-v281',status:()=>({queued:__warm281.queue.length,...__warm281.stats})};
