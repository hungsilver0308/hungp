/* Share image bandwidth across caches; keep capacity for map/hero demand on PC and mobile. */
(()=>{
 if(window.VLI_IMAGE_QUEUE)return;
 const mobile=!!(window.matchMedia?.('(pointer: coarse)').matches||/Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent||''));
 const fast=(navigator.hardwareConcurrency||4)>=8&&(navigator.deviceMemory||4)>=8&&(!navigator.connection||navigator.connection.downlink>=5);
 const Original=window.Image,src=Object.getOwnPropertyDescriptor(HTMLImageElement.prototype,'src'),waiting=new Map(),active=new Map();
 let started=0,finished=0,scheduled=false;const limit=mobile?4:fast?8:6,reserve=mobile?1:2;
 function priority(job){return /\/map-preview-v325\//.test(job.url)?3:job.image.fetchPriority==='high'?2:job.image.fetchPriority==='low'?0:1;}
 function schedule(){if(scheduled)return;scheduled=true;setTimeout(pump,0);}
 function release(image,job){if(active.get(image)!==job)return;active.delete(image);finished++;schedule();}
 function pump(){scheduled=false;while(active.size<limit&&waiting.size){let best=null;for(const job of waiting.values())if(!best||priority(job)>priority(best))best=job;if(active.size>=limit-reserve&&priority(best)<2)return;
   waiting.delete(best.image);active.set(best.image,best);started++;src.set.call(best.image,best.url);
  }}
 window.Image=new Proxy(Original,{construct(target,args){const image=Reflect.construct(target,args);let logical='';
  image.addEventListener('load',()=>{const job=active.get(image);if(job)release(image,job);});image.addEventListener('error',()=>{const job=active.get(image);if(job)release(image,job);});
  Object.defineProperty(image,'src',{configurable:true,get(){return logical?new URL(logical,location.href).href:src.get.call(image);},set(value){const url=String(value||'');logical=url;waiting.delete(image);const old=active.get(image);if(old)release(image,old);
   if(!url||/^(?:data:|blob:)/i.test(url)){src.set.call(image,url);return;}
   waiting.set(image,{image,url});schedule();
  }});return image;
 }});
 window.VLI_IMAGE_QUEUE={version:'328',status:()=>({mobile,limit,reserve,active:active.size,queued:waiting.size,started,finished,files:[...active.values()].map(job=>({url:job.url,priority:priority(job)}))})};
})();
