/* Full-resolution monster atlases: demand loading, exact cells, bounded residency. */
(()=>{
 'use strict';
 const FILES=__MONSTER_HQ_FILES__,ANIMS=new Set(__MONSTER_HQ_ANIMS__);
 const PREFIX='img/monsters-hq-v250/',LIMIT=(navigator.deviceMemory&&navigator.deviceMemory<=4?64:128)*1024*1024,MAX_LOADING=2;
 const entries=new Map();let bytes=0,loading=0,frameId=0,installed=false;
 const stats={draws:0,legacyDraws:0,offCamera:0,loads:0,evictions:0,throttled:0,invalid:0};
 function release(key,entry){entries.delete(key);bytes-=entry.bytes;if(entry.loading)loading--;if(Yd[key]===entry.image){delete Yd[key];delete Xd[key];entry.image.onload=entry.image.onerror=null;entry.image.src=''}stats.evictions++}
 function sync(){for(const [key,entry] of entries){if(Yd[key]!==entry.image){release(key,entry);continue}if(entry.loading&&(nf(entry.image)||Xd[key]&&!Xd[key].loading&&Xd[key].failures)){entry.loading=false;loading--}}}
 function trim(options={}){sync();const budget=Math.min(LIMIT,options.budgetBytes??LIMIT),grace=options.graceMs??2000,now=performance.now();for(const [key,entry] of entries){if(bytes<=budget)break;if(entry.frame===frameId||now-entry.used<grace)continue;release(key,entry)}return {bytes,entries:entries.size,loading,budget}}
 function acquire(file,info){
  sync();const key=file.startsWith('graphics/hq-v251/')?file:FILES[file]?.[2]||PREFIX+file,now=performance.now();let entry=entries.get(key);
  if(entry){entry.used=now;entry.frame=frameId;entries.delete(key);entries.set(key,entry);if(nf(entry.image)||entry.loading||loading<MAX_LOADING){z(key);if(!entry.loading&&Xd[key]?.loading){entry.loading=true;loading++}}return nf(entry.image)?entry.image:null}
  if(loading>=MAX_LOADING){stats.throttled++;return null}
  const cost=info[0]*info[1]*4;if(cost>LIMIT){stats.throttled++;return null}
  trim({budgetBytes:LIMIT-cost});if(bytes+cost>LIMIT){stats.throttled++;return null}
  const image=z(key);if(!image)return null;
  entry={image,bytes:cost,used:now,frame:frameId,loading:!nf(image)};entries.set(key,entry);bytes+=cost;if(entry.loading)loading++;stats.loads++;
  return nf(image)?image:null;
 }
 function cell(anim,action,dir,time,x,y,scale){
  if(!ANIMS.has(anim))return null;const group=a.anim?.[anim],sprite=group&&(group[action]||group.st),info=sprite&&FILES[sprite.f];if(!info)return null;
  const q=Number.isFinite(sprite.s)&&sprite.s>0?sprite.s:1,w=Math.max(1,Math.round(sprite.w*q)),h=Math.max(1,Math.round(sprite.h*q));
  let ax=sprite.ax*q,ay=sprite.ay*q;ax=ax<0||ax>w?Math.round(w/2):ax;ay=ay<0||ay>h*1.5?h-3:ay;
  let f=Math.max(0,Math.floor(time*1000/sprite.ms));f=Jf[action]?Math.min(f,sprite.n-1):f%sprite.n;const direction=sprite.d>=8?dir:Math.floor(dir*sprite.d/8);
  if(!Number.isInteger(direction)||direction<0||direction>=sprite.d||sprite.w*sprite.n!==info[0]||sprite.h*sprite.d!==info[1])return null;
  return {file:sprite.f,info,sx:f*sprite.w,sy:direction*sprite.h,sw:sprite.w,sh:sprite.h,dx:x-ax*scale,dy:y-ay*scale,dw:w*scale,dh:h*scale,frame:f,direction};
 }
 function install(){
  if(installed)return true;if(!window.VLI_VIEWPORT_BUDGET?.status().installed)return false;
  const native=Xf,afterCamera=window.VLI_VIEWPORT_BUDGET.afterCamera;
  Xf=function(anim,action,dir,time,x,y,scale,alpha=1){
   const rect=cell(anim,action,dir,time,x,y,scale);if(!rect)return native.apply(this,arguments);
   if(!window.VLI_VIEWPORT_BUDGET.inCamera(x,y)){stats.offCamera++;return false}
   const image=acquire(rect.file,rect.info);if(!image){stats.legacyDraws++;return native.apply(this,arguments)}
   if(image.naturalWidth!==rect.info[0]||image.naturalHeight!==rect.info[1]){stats.invalid++;return native.apply(this,arguments)}
   const quality=R.imageSmoothingQuality;R.globalAlpha=alpha;
   try{if(R.imageSmoothingEnabled)R.imageSmoothingQuality='high';R.drawImage(image,rect.sx,rect.sy,rect.sw,rect.sh,rect.dx,rect.dy,rect.dw,rect.dh);stats.draws++;return rect.dh}
   finally{R.globalAlpha=1;R.imageSmoothingQuality=quality}
  };
  window.VLI_VIEWPORT_BUDGET.afterCamera=function(){frameId++;sync();const result=afterCamera.apply(this,arguments);trim();return result};
  installed=true;return true;
 }
 window.VLI_MONSTER_HQ={version:'251',cell,trim,residentImage(file,width,height,x,y,visible=null){if(visible===false||visible!==true&&!window.VLI_VIEWPORT_BUDGET.inCamera(x,y)){stats.offCamera++;return null}return acquire(file,[width,height])},clear(){for(const [key,entry]of entries)release(key,entry)},status:()=>({installed,atlases:Object.keys(FILES).length,animations:ANIMS.size,bytes,loading,entries:entries.size,budget:LIMIT,maxLoading:MAX_LOADING,...stats})};
 if(!install()){const timer=setInterval(()=>{if(install())clearInterval(timer)},50)}
})();
