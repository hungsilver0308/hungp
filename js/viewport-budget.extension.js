/* Padded camera visibility, dormant map actors and bounded decoded-image cache. */
(()=>{
 'use strict';
 const lastImageUse=new WeakMap(),warming=new WeakMap(),scratch=[],point=new Float64Array(2);
 const CAMERA_MARGIN=160;
 const IMAGE_BUDGET=(navigator.deviceMemory&&navigator.deviceMemory<=4?128:256)*1024*1024;
 let frameTime=performance.now(),lastSweep=frameTime,sweepPending=false,installed=false,lastWrittenSave=null;
 const stats={hiddenFX:0,discardedFX:0,sleepingEnemySteps:0,imageEvictions:0,imageBytes:0,imageEntries:0,protectedBytes:0,saveValidationReuses:0};
 function inCamera(x,y){return !(M.w>0&&M.h>0)||x>=Math.round(V.x)-CAMERA_MARGIN&&x<=Math.round(V.x)+M.w+CAMERA_MARGIN&&y>=Math.round(V.y)-CAMERA_MARGIN&&y<=Math.round(V.y)+M.h+CAMERA_MARGIN}
 function position(event){
  if(event.k==='mis'){const t=u((event.t||0)/event.life,0,1);point[0]=event.x1+(event.x2-event.x1)*t;point[1]=event.y1+(event.y2-event.y1)*t;return point}
  if(event.k==='drop'){const t=Math.floor((event.t||0)*18),z=Math.max(0,event.z0+(event.vz0||0)*t-(event.za??2)*t*(t-1)/2);point[0]=event.x;point[1]=event.y-z*.5;return point}
  if(event.k==='orbit'){const a=event.ang+(event.t||0)*18*Math.PI*2/64;point[0]=event.x+Math.cos(a)*30;point[1]=event.y-14+Math.sin(a)*15;return point}
  point[0]=event.x;point[1]=event.y;return point;
 }
 function hideFX(event){
  if(event.k==='line')return Math.max(event.x1,event.x2)<Math.round(V.x)-CAMERA_MARGIN||Math.min(event.x1,event.x2)>Math.round(V.x)+M.w+CAMERA_MARGIN||Math.max(event.y1,event.y2)<Math.round(V.y)-CAMERA_MARGIN||Math.min(event.y1,event.y2)>Math.round(V.y)+M.h+CAMERA_MARGIN;
  const p=position(event),x=p[0],y=p[1],hidden=Number.isFinite(x)&&Number.isFinite(y)&&!inCamera(x,y);if(hidden)stats.hiddenFX++;return hidden;
 }
 function mapSleep(enemy){return !!(j.field&&!j.dg&&!j.tyvo&&!j.tk&&!j.tower&&!($.on)&&!inCamera(enemy.x,enemy.y))}
 function sleepEnemy(enemy,dt){if(!mapSleep(enemy))return false;enemy.moving=false;enemy.atkCd=Math.max(0,(enemy.atkCd||0)-dt);stats.sleepingEnemySteps++;return true}
 function skipIdleEnemy(enemy,dt){
  if(!mapSleep(enemy))return false;
  if(enemy.poison>0||enemy.petBleedT>0||enemy.burnT>0||enemy.coldT>0||enemy.stun>0||enemy.stunImm>0||enemy.petSlowT>0||enemy.petExposeT>0||enemy.curse||enemy.regen>0)return false;
  return sleepEnemy(enemy,dt);
 }
 function attackReady(attack){
  if(!attack||!window.VLI_SKILL_TIMING?.prepareAttack)return true;
  if(window.VLI_SKILL_TIMING.prepareAttack(attack)){warming.delete(attack);return true}
  const started=warming.get(attack)??performance.now();warming.set(attack,started);
  // Keep the native fallback if a remote image cannot be fetched.
  return performance.now()-started>=1500;
 }
 function trimImages(options={}){
  const now=options.now??performance.now(),budget=options.budgetBytes??IMAGE_BUDGET,grace=options.graceMs??10000;
  let bytes=0,protectedBytes=0,count=0;scratch.length=0;
  for(const key in Yd){const image=Yd[key];if(!image?.complete||!image.naturalWidth)continue;const size=image.naturalWidth*image.naturalHeight*4;bytes+=size;count++;
   const last=lastImageUse.get(image)??0;
   if(image===j.bgImg||now-last<grace){protectedBytes+=size;continue}
   scratch.push({key,image,size,last});
  }
  scratch.sort((a,b)=>a.last-b.last);
  for(const entry of scratch){if(bytes<=budget&&count<=512)break;if(Yd[entry.key]!==entry.image)continue;delete Yd[entry.key];delete Xd[entry.key];bytes-=entry.size;count--;stats.imageEvictions++}
  stats.imageBytes=bytes;stats.imageEntries=count;stats.protectedBytes=protectedBytes;scratch.length=0;
  return {bytes,count,protectedBytes,budget};
 }
 function afterCamera(){
  frameTime=performance.now();
  // Static off-camera visuals have no combat ownership. Flying/returning shots
  // remain simulated and may become visible again; no scheduled hit is removed.
  j.fx=window.VLI_RUNTIME_PERF.compact(j.fx,event=>{
   if(event.k==='boom'&&!event.next&&hideFX(event)){event.life=0;stats.discardedFX++;return false}
   return true;
  });
  if(frameTime-lastSweep<5000||sweepPending)return;
  lastSweep=frameTime;sweepPending=true;
  const task=()=>{try{trimImages()}finally{sweepPending=false}};
  if(window.requestIdleCallback)requestIdleCallback(task,{timeout:1000});else setTimeout(task,0);
 }
 function install(){
  if(installed)return true;if(!window.VLI_RUNTIME_PERF?.status().installed)return false;
  const original=z;z=function(){const image=original.apply(this,arguments);if(image&&typeof image==='object')lastImageUse.set(image,frameTime);return image};
  installed=true;return true;
 }
 window.VLI_VIEWPORT_BUDGET={version:'233',inCamera,hideFX,sleepEnemy,skipIdleEnemy,attackReady,afterCamera,trimImages,
  knownSave(raw){if(raw!==lastWrittenSave)return false;stats.saveValidationReuses++;return true},
  writeSave(key,raw){localStorage.setItem(key,raw);lastWrittenSave=raw},
  status:()=>({version:'233',installed,cameraMargin:CAMERA_MARGIN,imageBudgetBytes:IMAGE_BUDGET,...stats})};
 if(!install()){const timer=setInterval(()=>{if(install())clearInterval(timer)},50)}
})();
