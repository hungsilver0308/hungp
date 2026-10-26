/* Version notification with explicit cleanup across reload and page restoration. */
(()=>{
 const button=document.getElementById('appUpdateBtn'),current=document.querySelector('meta[name="game-version"]')?.content;
 if(!button||!current||!location.protocol.startsWith('http'))return;
 const base=new URL('./',location.href),manifestURL=new URL('version.json',base);
 let available=null,checking=false,busy=false,away=false,controller=null,poll=0,lastCheck=0,navigating=false,watchdog=0;
 class UpdateError extends Error{}
 const newer=version=>version.localeCompare(current,undefined,{numeric:true})>0;
 function render(){
  button.classList.toggle('hidden',!available);
  button.disabled=busy;button.textContent=busy?'Đang cập nhật…':'Cập nhật ngay';
  if(busy)button.setAttribute('aria-busy','true');else button.removeAttribute('aria-busy');
  button.title=available?`Có phiên bản mới (${available.version}). Lưu nhân vật và cập nhật.`:'Đã dùng phiên bản mới nhất';
  button.setAttribute('aria-label',busy?'Đang cập nhật':available?button.title:'Cập nhật ngay');
 }
 function apply(info){available=info&&newer(info.version)?info:null;render()}
 function resume(){window.dispatchEvent(new Event('game-update-resume'))}
 function notice(error){K(error?.name==='AbortError'?'Kết nối quá lâu. Game vẫn đang chạy, bạn thử cập nhật lại nhé.':error instanceof UpdateError?error.message:'Không tải được bản mới. Kiểm tra mạng rồi thử lại nhé.')}
 async function request(url,read){
  const abort=new AbortController;controller=abort;const timer=setTimeout(()=>abort.abort(),8000);
  try{const response=await fetch(url,{cache:'no-store',credentials:'same-origin',signal:abort.signal});
   if(!response.ok)throw new UpdateError(`Máy chủ cập nhật trả về HTTP ${response.status}. Tiến trình vẫn được giữ nguyên.`);
   if(new URL(response.url||String(url),base).origin!==base.origin)throw new UpdateError('Máy chủ trả về địa chỉ cập nhật không hợp lệ.');
   return await read(response);
  }finally{clearTimeout(timer);if(controller===abort)controller=null}
 }
 function manifest(){return request(manifestURL,async response=>{
  const info=await response.json();if(!info||typeof info.version!=='string'||!/^[a-zA-Z0-9._-]{1,80}$/.test(info.version))throw new UpdateError('Thông tin phiên bản chưa sẵn sàng. Bạn thử lại sau nhé.');
  return {version:info.version,message:typeof info.message==='string'?info.message.slice(0,240):''};
 })}
 async function check(force=false){
  if(away||document.hidden||checking||busy||navigating||!force&&Date.now()-lastCheck<60000)return;
  checking=true;lastCheck=Date.now();
  try{const info=await manifest();if(!away&&!busy&&!navigating)apply(info)}catch{}finally{checking=false;if(!busy)render()}
 }
 button.onclick=async()=>{
  if(!available||busy||away||navigating)return;
  busy=true;controller?.abort();render();
  try{
   const info=await manifest();if(away)return;if(!newer(info.version)){apply(info);return}
   available=info;
   const target=new URL('./',base);target.searchParams.set('__game_version',info.version);target.searchParams.set('__update_at',String(Date.now()));
   const version=await request(target,async response=>new DOMParser().parseFromString(await response.text(),'text/html').querySelector('meta[name="game-version"]')?.content);
   if(away)return;if(version!==info.version)throw new UpdateError('Bản mới đang được phát hành. Bạn thử lại sau một lát nhé.');
   if(I?.fac&&(L()!==true||__sv278Run()!==true))throw new UpdateError('Chưa lưu được nhân vật. Hãy thử lại trước khi cập nhật.');
   navigating=true;window.dispatchEvent(new Event('game-update-pause'));
   // Navigation can be cancelled without throwing. Restore the old page if it survives.
   watchdog=setTimeout(()=>{if(away)return;navigating=false;busy=false;render();resume();K('Chưa chuyển được sang bản mới. Bạn có thể bấm Cập nhật ngay để thử lại.')},8000);
   location.replace(target.href);
  }catch(error){navigating=false;clearTimeout(watchdog);if(!away){resume();notice(error)}}
  finally{busy=false;render()}
 };
 function show(){
  away=false;busy=false;navigating=false;clearTimeout(watchdog);render();resume();
  if(!poll)poll=setInterval(()=>check(true),300000);check(true);
 }
 function cleanURL(){const url=new URL(location.href);if(url.searchParams.has('__game_version')||url.searchParams.has('__update_at')){url.searchParams.delete('__game_version');url.searchParams.delete('__update_at');history.replaceState(history.state,'',url.href)}}
 cleanURL();render();
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)check()});
 window.addEventListener('online',()=>check(true));
 window.addEventListener('pagehide',()=>{away=true;busy=false;render();clearInterval(poll);poll=0;clearTimeout(watchdog);controller?.abort()});
 window.addEventListener('pageshow',()=>{show();requestAnimationFrame(()=>{if(!away&&!busy)render()})});
 window.VLI_GAME_UPDATE={version:'311',check,status:()=>({current,available:available?.version||null,busy,navigating,away})};
 show();
})();
