/* Real play-time consumable timers; stored remaining time survives closing the page. */
const __buff306Clocks=new WeakMap();
let __buff306Paused=typeof document!=='undefined'&&document.hidden;
function __buff306Sync(state=I){
 if(!state||typeof state!=='object')return;
 const now=Date.now(),clock=performance.now(),last=__buff306Clocks.get(state);
 const elapsed=last===undefined||__buff306Paused?0:Math.max(0,clock-last);
 __buff306Clocks.set(state,clock);
 for(const key of ['tt','luck']){
  const buff=state.buf?.[key];if(!buff)continue;
  if(key==='tt'||key==='luck'){/* v631/v632: Tiên Thảo Lộ and Quế Hoa Tửu run on real time, also while idle, hidden or closed; a stored paused remainder is converted once */if(Number.isFinite(buff.remaining)){buff.until=now+Math.max(0,buff.remaining-elapsed);delete buff.remaining}continue}
  if(!Number.isFinite(buff.remaining))buff.remaining=Math.max(0,Number(buff.until)-(Number(state.last)>0?Number(state.last):now));
  buff.remaining=Math.max(0,buff.remaining-elapsed);
  buff.until=now+buff.remaining;
 }
}
var __buff349Day={from:1,to:0,value:''};function __buff306Day(now=Date.now()){const c=__buff349Day;if(now>=c.from&&now<c.to)return c.value;const local=now+7*3600000,start=local-local%86400000;c.from=start-7*3600000;c.to=c.from+86400000;c.value=new Date(local).toISOString().slice(0,10);return c.value}
function __buff306Daily(){
 if(!I?.fac||__buff306Paused)return false;
 const day=__buff306Day();if(I.dailyTienThaoDay===day)return false;
 I.dailyTienThaoDay=day;Cs('tt',1,60);j.dirty=true;
 G('🌿 Quà đầu ngày: Tiên Thảo Lộ x2 kinh nghiệm trong 60 phút.');L();return true;
}
if(typeof document!=='undefined'){
 document.addEventListener('visibilitychange',()=>{__buff306Sync();__buff306Paused=document.hidden;if(document.hidden){L();window.VLI_SAVE278?.flush()}else __buff306Daily()});
 addEventListener('pagehide',()=>{__buff306Sync();__buff306Paused=true;L();window.VLI_SAVE278?.flush()});
 addEventListener('pageshow',()=>{__buff306Paused=document.hidden;__buff306Clocks.delete(I);__buff306Sync()});
}
window.VLI_PLAYTIME_BUFFS={version:'306',sync:__buff306Sync,claimDaily:__buff306Daily,day:__buff306Day,status:()=>({paused:__buff306Paused,dailyMinutes:60})};
