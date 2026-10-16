/* Cache full-sprite elemental recoloring without an outline or glow. */
(()=>{
 'use strict';
 const entries=new Map(),visits=new Map(),ids=new WeakMap(),BUDGET=32*1024*1024;let serial=0,bytes=0,installed=false,enabled=false,parityError=null;
 const stats={hits:0,misses:0,fallbacks:0,evictions:0};
 function clear(){for(const entry of entries.values()){entry.canvas.width=entry.canvas.height=0}entries.clear();visits.clear();bytes=0}
 function cached(ctx,image,args,native,force=false){
  if(args.length!==8||!image||typeof image!=='object'||ctx.globalCompositeOperation!=='source-over'||ctx.shadowBlur||ctx.shadowOffsetX||ctx.shadowOffsetY)return false;
  const filter=ctx.filter;if(!/^sepia\(1\) saturate\(2\.[24]\) hue-rotate\((155|-35|65)deg\)$/.test(filter))return false;
  const [sx,sy,sw,sh,dx,dy,dw,dh]=args,m=ctx.getTransform();
  if(m.b!==0||m.c!==0||m.a<=0||m.d<=0)return false;
  const pw=dw*m.a,ph=dh*m.d,px=dx*m.a+m.e,py=dy*m.d+m.f;
  if(!(pw>0&&ph>0&&pw<=768&&ph<=768))return false;
  const fx=px-Math.floor(px),fy=py-Math.floor(py),qx=+fx.toFixed(8),qy=+fy.toFixed(8);
  let id=ids.get(image);if(!id){id=++serial;ids.set(image,id)}
  const key=[id,sx,sy,sw,sh,pw,ph,m.a,m.d,force?qx:"pixel-snap",force?qy:"pixel-snap",filter,ctx.globalAlpha,ctx.imageSmoothingEnabled,ctx.imageSmoothingQuality].join('|');
  let entry=entries.get(key);
  if(entry){entries.delete(key);entries.set(key,entry);stats.hits++}
  else{
   if(!force&&!visits.has(key)){if(visits.size>=2048)visits.delete(visits.keys().next().value);visits.set(key,1);return false}
   visits.delete(key);
   const pad=16,canvas=document.createElement('canvas');canvas.width=Math.ceil(pw)+pad*2+2;canvas.height=Math.ceil(ph)+pad*2+2;
   const raster=canvas.getContext('2d');raster.imageSmoothingEnabled=ctx.imageSmoothingEnabled;raster.imageSmoothingQuality=ctx.imageSmoothingQuality;raster.filter=filter;raster.globalAlpha=ctx.globalAlpha;
   raster.setTransform(m.a,0,0,m.d,0,0);raster.drawImage(image,sx,sy,sw,sh,(pad+qx)/m.a,(pad+qy)/m.d,dw,dh);
   entry={canvas,pad,qx,qy,bytes:canvas.width*canvas.height*4};
   while(bytes+entry.bytes>BUDGET&&entries.size){const first=entries.keys().next().value,old=entries.get(first);entries.delete(first);bytes-=old.bytes;old.canvas.width=old.canvas.height=0;stats.evictions++}
   entries.set(key,entry);bytes+=entry.bytes;stats.misses++;
  }
  // Reuse the raster 1:1, snapping only the draw position by at most half a
  // physical pixel. Simulation/collision coordinates and atlas resolution stay unchanged.
  ctx.save();try{ctx.setTransform(1,0,0,1,0,0);ctx.filter='none';ctx.globalAlpha=1;native.call(ctx,entry.canvas,Math.round(px-entry.qx)-entry.pad,Math.round(py-entry.qy)-entry.pad)}finally{ctx.restore()}
  return true;
 }
 function parity(){
  const sprite=document.createElement('canvas');sprite.width=sprite.height=16;const paint=sprite.getContext('2d');paint.fillStyle='#ad7458';paint.fillRect(3,2,10,12);paint.clearRect(8,3,2,4);
  for(const filter of ['sepia(1) saturate(2.2) hue-rotate(155deg)','sepia(1) saturate(2.4) hue-rotate(-35deg)','sepia(1) saturate(2.2) hue-rotate(65deg)'])for(const scale of [1,2])for(const alpha of [1,.75])for(const phase of [0,.25,.38,1/3]){
   const pictures=[];
   for(const useCache of [false,true]){const cv=document.createElement('canvas');cv.width=96;cv.height=96;const ctx=cv.getContext('2d');ctx.fillStyle='#26301f';ctx.fillRect(0,0,96,96);ctx.setTransform(scale,0,0,scale,0,0);ctx.globalAlpha=alpha;ctx.filter=filter;const args=[0,0,16,16,(20+phase)/scale,20/scale,16,16];if(useCache){if(!cached(ctx,sprite,args,CanvasRenderingContext2D.prototype.drawImage,true)){parityError={filter:ctx.filter,stage:"unsupported"};return false}}else ctx.drawImage(sprite,...args);pictures.push(ctx.getImageData(0,0,96,96).data)}
   let max=0,count=0;for(let i=0;i<pictures[0].length;i++){const diff=Math.abs(pictures[0][i]-pictures[1][i]);if(diff){max=Math.max(max,diff);count++}}if(count){parityError={scale,alpha,phase,max,count};return false}
  }
  return true;
 }
 function install(){
  if(installed)return true;if(!window.VLI_RUNTIME_PERF?.status().installed)return false;
  try{enabled=parity()}catch{enabled=false}clear();stats.hits=stats.misses=stats.fallbacks=stats.evictions=0;
  if(enabled){const ctx=R,native=ctx.drawImage;ctx.drawImage=function(image,...args){try{if(this===ctx&&this.filter!=='none'&&cached(this,image,args,native))return}catch{enabled=false;clear();ctx.drawImage=native}stats.fallbacks++;return native.call(this,image,...args)}}
  installed=true;return true;
 }
 window.VLI_STATUS_TINT_CACHE={version:'248',clear,status:()=>({installed,enabled,physicalPixelSnap:true,parityError,bytes,entries:entries.size,budget:BUDGET,...stats})};
 if(!install()){const timer=setInterval(()=>{if(install())clearInterval(timer)},50)}
})();
