/* Share image bandwidth across caches; keep capacity for map/hero demand on PC and mobile. */
(()=>{
 if(window.VLI_IMAGE_QUEUE)return;
 const mobile=!!(window.matchMedia?.('(pointer: coarse)').matches||/Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent||''));
 const fast=(navigator.hardwareConcurrency||4)>=8&&(navigator.deviceMemory||4)>=8&&(!navigator.connection||navigator.connection.downlink>=5);
 const Original=window.Image,src=Object.getOwnPropertyDescriptor(HTMLImageElement.prototype,'src'),waiting=new Map(),active=new Map();
 let started=0,finished=0,scheduled=false;const limit=mobile?4:fast?8:6,reserve=mobile?1:2;
 function priority(job){return /\/map-preview-v325\//.test(job.url)?3:job.image.fetchPriority==='high'?2:job.image.fetchPriority==='low'?0:/\/(?:img\/monsters[^/]*|doll\/(?:man|lady))\//.test(job.url)?1.5:1;}
 function schedule(){if(scheduled)return;scheduled=true;setTimeout(pump,0);}
 function release(image,job){if(active.get(image)!==job)return;active.delete(image);finished++;schedule();}
 function pump(){scheduled=false;
  /* v760: a request with no answer for 12 s gives its slot back (the image keeps loading), so a stalled phone connection cannot hold the
     queue; monster and character sheets go before effects and other art of the same priority — in a crowded Tống Kim
     on a phone the monsters and AI on screen waited behind hundreds of effect requests and showed as coloured circles */
  const now=Date.now();for(const [img,job] of active)if(now-(job.t0||now)>12000){active.delete(img);finished++}
  while(active.size<limit&&waiting.size){let best=null;for(const job of waiting.values())if(!best||priority(job)>priority(best))best=job;if(active.size>=limit-reserve&&priority(best)<2)return;
   waiting.delete(best.image);best.t0=now;active.set(best.image,best);started++;src.set.call(best.image,best.url);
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
