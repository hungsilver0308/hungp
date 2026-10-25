/* v278: coalesced saves. L() is called from ~140 places; each call serialised the whole character twice
   and rewrote the backup. Now at most one write per 2 s (first call immediate). A pending save is flushed
   before the page hides/unloads and before any localStorage read, so loaders always see the latest data. */
var __sv278={timer:0,last:-1e9,busy:false,writes:0,ms:0};
function L(){if(ru||!I||!I.fac)return!1;if(__jxBusy83){if(!__sv278.timer)__sv278.timer=setTimeout(__sv278Run,300);return!0}
 const now=performance.now();if(!__sv278.timer&&now-__sv278.last>=2000)return __sv278Run();
 if(!__sv278.timer)__sv278.timer=setTimeout(__sv278Run,Math.max(50,2000-(now-__sv278.last)));return!0}
function __sv278Run(){if(__sv278.busy)return!1;clearTimeout(__sv278.timer);__sv278.timer=0;
 if(__jxBusy83){__sv278.timer=setTimeout(__sv278Run,300);return!1}
 __sv278.last=performance.now();__sv278.busy=true;const s=performance.now();
 try{return __save278Now()}finally{__sv278.busy=false;__sv278.writes++;__sv278.ms+=performance.now()-s;}}
(function(){const flush=()=>{if(__sv278.timer)__sv278Run()};addEventListener('pagehide',flush);addEventListener('beforeunload',flush);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)flush()});
 const get=Storage.prototype.getItem;Storage.prototype.getItem=function(k){if(__sv278.timer&&!__sv278.busy&&this===localStorage)__sv278Run();return get.call(this,k)};
 window.VLI_SAVE278={flush,status:()=>({pending:!!__sv278.timer,writes:__sv278.writes,avgMs:__sv278.writes?__sv278.ms/__sv278.writes:0})};})();