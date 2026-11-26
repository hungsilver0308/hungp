/* PC/mobile bootstrap: prepare the hero and matching map before speculative assets. */
const __loadMedia325=window.matchMedia?.('(pointer: coarse)'),__loadUA325=/Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent||'');
const __previews325=new Map(),__heroWait325=new Map(),__deferredImages325=new Map(),__previewIds325=new Set([1,2,3,4,7,8,11,13,19,20,21,25,41,42,43,45,50,53,54,56,59,68,70,74,75,78,80,81,90,92,93,99,100,101,103,115,121,122,123,131,140,145,153,154,162,167,174,175,176,179,183,193,195,201,205,206,212,213,221,224,225,226,227,319,320,321,322,326,329,332,333,336,337,340,341,342,344,347,350,353,377,378,384,386,580,876,926,960,9037,9176]);
let __heroPriority325=0,__coreKey325='',__coreOwner325=null,__coreNext325=0,__coreReady325=false,__audioPending325=null;
const __loadStats325={skippedLegacy:0,aiDeferrals:0,previewRequests:0};
function __mobileLoad325(){return !!(__loadMedia325?.matches||__loadUA325);}
function __bootstrap328(){return true;}
function __previewWait328(){return __mobileLoad325()?1500:500;}
function __preview325(image){
 if(!__bootstrap328()||!image)return null;
 const path=image.__mapBackgroundOriginal||image.__volamImageSrc||'',id=+(path.match(/^img\/z\/(\d+)\.(?:jpg|webp)$/i)?.[1]||0);
 if(!__previewIds325.has(id))return null;
 let entry=__previews325.get(id);
 if(!entry){const im=new Image();entry={im,ready:false,started:performance.now()};__previews325.set(id,entry);im.decoding='async';im.fetchPriority='high';im.onload=()=>{entry.ready=!!im.naturalWidth;};im.onerror=()=>{entry.failed=true;};im.src='./img/map-preview-v325/'+id+'.webp?v=20261105-v770';__loadStats325.previewRequests++;
  while(__previews325.size>2){const old=__previews325.keys().next().value;__previews325.delete(old);}
 }
 return entry.ready?entry.im:null;
}
function __imagePriority325(file,image){
 if(!__bootstrap328())return;
 const map=/^img\/z\/.+\.(?:jpg|webp)$/i.test(file);
 image.fetchPriority=__heroPriority325?'high':map?'auto':'low';
 if(map)__preview325(image);
}
function __heroImage325(file){const before=__heroPriority325;__heroPriority325=1;try{return z(file);}finally{__heroPriority325=before;}}
function __assignImage325(file,image,url){
 if(__bootstrap328()&&__heroPriority325){
  const id=Ht.key==='town'?a.town.id:Ht.key??ic(I.stage)?.id;
  if(__previewIds325.has(+id)){__preview325({__mapBackgroundOriginal:'img/z/'+id+'.jpg'});const entry=__previews325.get(+id);if(entry&&!entry.ready&&!entry.failed&&performance.now()-entry.started<__previewWait328()){__heroWait325.set(image,{url,entry});return;}}
 }
 const mapId=+(file.match(/^img\/z\/(\d+)\.(?:jpg|webp)$/i)?.[1]||0);
 if(__bootstrap328()&&__previewIds325.has(mapId)){image.__deferredBg325=true;__deferredImages325.set(image,url);return;}
 // The Phi Long integration initializes both dragon atlases even for other factions.
 if(__bootstrap328()&&/^fx\/(?:phi-long|native-skills-v239)\/A31B9F04(?:_native)?\.webp$/i.test(file)&&(!I?.fac||!__core325())){__deferredImages325.set(image,url);return;}
 image.src=url;
}
function __core325(){
 if(!__bootstrap328()||!I?.fac||j.quiet||window.JXAFK)return true;
 const key=Ht.key+':'+I.fac,now=performance.now();if(key===__coreKey325&&__coreOwner325===I&&(__coreReady325||now<__coreNext325))return __coreReady325;
 __coreKey325=key;__coreOwner325=I;__coreNext325=now+150;__coreReady325=false;
 const current=N.act==='run'?'run':N.act==='at'?'at':'st';
 let hero=true;for(const act of new Set([current,'at']))if(window.VLI_ACTOR_STREAM?.warm&&!window.VLI_ACTOR_STREAM.warm(N,act,N.dir||0,2))hero=false;
 // A failed/missing preview must never block gameplay or the original background.
 __preview325(j.bgImg);__coreReady325=hero;return __coreReady325;
}
function __deferAI325(){const wait=__bootstrap328()&&!__core325();if(wait)__loadStats325.aiDeferrals++;return wait;}
function __deferMusic325(id){
 if(!__bootstrap328())return false;
 if(!__core325()||j.bgImg&&!nf(j.bgImg)){__audioPending325={id,map:Ht.key};return true;}
 __audioPending325=null;return false;
}
function __preloadActor325(config,act){
 if(!__bootstrap328())return false;
 if(!config.ride&&sd()&&Hd(I,'st')){__loadStats325.skippedLegacy++;return true;}
 if(config===j.jx&&window.VLI_ACTOR_STREAM){window.VLI_ACTOR_STREAM.warm(N,act||N.act||'st',N.dir||0,2);return true;}
 return false;
}
setInterval(()=>{for(const [image,job]of __heroWait325)if(job.entry.ready||job.entry.failed||performance.now()-job.entry.started>=__previewWait328()){image.src=job.url;__heroWait325.delete(image);}if(I?.fac&&__deferredImages325.size&&__core325()){for(const [image,url]of __deferredImages325){if(image.__deferredBg325&&image!==j.bgImg)continue;image.src=url;__deferredImages325.delete(image);}}if(__audioPending325){if(__audioPending325.map!==Ht.key)__audioPending325=null;else if(__core325()&&(!j.bgImg||nf(j.bgImg)))Fm(__audioPending325.id);}},100);
window.VLI_MOBILE_LOAD={version:'325',coreReady:__core325,status:()=>({mobile:__mobileLoad325(),coreReady:__core325(),backgroundReady:!j.bgImg||nf(j.bgImg),previewReady:!!__preview325(j.bgImg),previewCount:__previews325.size,audioPending:!!__audioPending325,deferredImages:__deferredImages325.size,heroWait:__heroWait325.size,...__loadStats325})};

window.VLI_PRIORITY_LOAD={...window.VLI_MOBILE_LOAD,version:'328'};
