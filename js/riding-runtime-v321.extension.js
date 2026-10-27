// Keep complete directional animations, so advancing a frame never re-decodes an atlas.
(function(){
 const __jxFrames76=window.JX_RIDING33.frames,__jxFrameCache76=new Map();
 function FR76(key){if(__jxFrameCache76.has(key))return __jxFrameCache76.get(key);const s=__jxFrames76[key];let out;
  if(typeof s==='string'){const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);const a=new Uint16Array(u.buffer),n=a.length/7;out=new Array(n);
   for(let i=0;i<n;i++)out[i]=[0,0,0,0,0,0,0];for(let j=0;j<7;j++){let p=0;for(let i=0;i<n;i++){p=p+a[j*n+i]&65535;out[i][j]=p;}}for(let i=0;i<n;i++)if(out[i][0]===65535)out[i]=null;}
  __jxFrameCache76.set(key,out);return out;}

 const data=window.JX_RIDING33,pages=new Map(),queue=new Set(),strips=new Map(),waiting=new Map(),copies=[],last=new Map(),retries=new Map(),queuePriority=new Map();
 const marker={complete:true,naturalWidth:1,naturalHeight:1},MOBILE=!!(window.matchMedia?.('(pointer: coarse)').matches||window.innerWidth<700),MAX_PAGES=MOBILE?6:8,MAX_BYTES=(MOBILE?24:64)*1024*1024;let loading=0,bytes=0,scheduled=false,loads=0,builds=0,copyCount=0;
 const touch=(map,key,value)=>(map.delete(key),map.set(key,value),value);
 function trim(extra=0,slots=0){while(bytes+extra>MAX_BYTES||strips.size+slots>2048){let victim;const now=performance.now();for(const entry of strips)if(!entry[1].pending&&!(entry[1].pinUntil>now)){victim=entry;break;}if(!victim)return false;const [key,s]=victim;strips.delete(key);if(last.get(key)?.s===s)last.delete(key);bytes-=s.bytes;s.canvas.width=s.canvas.height=0;}return true;}
 function requestPage(id,priority){queue.add(id);queuePriority.set(id,Math.max(queuePriority.get(id)||0,priority));const entry=pages.get(id);if(entry?.im&&priority>=2)entry.im.fetchPriority='high';}
 function schedule(){if(scheduled||!copies.length)return;scheduled=true;window.setTimeout(drain,0);}
 function drain(){scheduled=false;copies.sort((a,b)=>(b.s.priority||0)-(a.s.priority||0));const end=performance.now()+(MOBILE?1:2);do{const job=copies.shift();if(!job)break;const {s,frames,record}=job,target=s.canvas.getContext('2d');target.setTransform(s.pixelScale,0,0,s.pixelScale,0,0);
   while(frames.length){const [frame,f,pos]=frames.shift();target.drawImage(record.im,f[1],f[2],f[3],f[4],pos[0],pos[1],f[3],f[4]);s.ready.add(frame);s.pending--;copyCount++;if(performance.now()>=end)break;}
   if(frames.length)copies.push(job);else record.pins--;if(!s.pending)builds++;
  }while(copies.length&&performance.now()<end);trim();pump();schedule();}
 function accept(id,record){const jobs=waiting.get(id);if(!jobs)return;waiting.delete(id);for(const [s,frames]of jobs){record.pins++;copies.push({s,frames,record});}schedule();}
 function pump(){while(loading<2&&queue.size){let id,best=-1;for(const key of queue){const priority=queuePriority.get(key)||0;if(priority>best){id=key;best=priority}}if(pages.has(id)){queue.delete(id);queuePriority.delete(id);continue;}if((retries.get(id)?.until||0)>Date.now()){queue.delete(id);queuePriority.delete(id);continue;}
   if(pages.size>=MAX_PAGES){let victim;for(const entry of pages)if((entry[1].ready||entry[1].error)&&!entry[1].pins){victim=entry[0];break;}if(victim===undefined)return;pages.delete(victim);}
   queue.delete(id);const im=new Image(),record={im,ready:false,error:false,pins:0};pages.set(id,record);loading++;loads++;
   const finish=ok=>{record.ready=ok;record.error=!ok;loading--;if(ok){retries.delete(id);accept(id,record);}else{pages.delete(id);const count=(retries.get(id)?.count||0)+1,delay=Math.min(30000,500*2**Math.min(count-1,6));retries.set(id,{count,until:Date.now()+delay});window.setTimeout(()=>{if(waiting.has(id)){queue.add(id);pump();}},delay);}pump();};
   im.decoding='async';im.fetchPriority=best>=2?'high':'low';queuePriority.delete(id);im.onload=()=>{if(im.decode)im.decode().then(()=>finish(true),()=>finish(true));else finish(true);};im.onerror=()=>finish(false);im.src='./'+data.pages[id].path+'?v=20261020-world33';
  }}
 function texture(id){const record=pages.get(id);if(record){touch(pages,id,record);return record.ready?record.im:null;}queue.add(id);pump();return null;}
 function strip(key,dir,priority=2){const id=key+':'+dir,existing=strips.get(id),now=performance.now();if(existing){existing.priority=Math.max(existing.priority||0,priority);if(priority>=2)existing.pinUntil=now+750;for(const page of existing.pages)if(queue.has(page))requestPage(page,priority);return touch(strips,id,existing);}
  const count=data.sheets[key][4],positions=[],groups=new Map();let x=0,y=0,rowH=0,width=1,pending=0;
  for(let frame=0;frame<count;frame++){const f=FR76(key)[dir*count+frame];if(!f)continue;if(x+f[3]>1024){x=0;y+=rowH+1;rowH=0;}const pos=positions[frame]=[x,y];width=Math.max(width,x+f[3]);rowH=Math.max(rowH,f[4]);x+=f[3]+1;const jobs=groups.get(f[0])||[];jobs.push([frame,f,pos]);groups.set(f[0],jobs);pending++;}
  const height=Math.max(1,y+rowH);if(priority<2&&bytes+width*height*4>MAX_BYTES*.6)return null;if(!trim(width*height*4,1))return null;const canvas=document.createElement('canvas');canvas.width=Math.max(1,Math.ceil(width*(MOBILE?.75:1)));canvas.height=Math.max(1,Math.ceil(height*(MOBILE?.75:1)));const s={canvas,pixelScale:MOBILE?.75:1,key,dir,priority,pinUntil:priority>=2?now+750:0,pages:[...groups.keys()],positions,ready:new Set(),pending,bytes:canvas.width*canvas.height*4};strips.set(id,s);bytes+=s.bytes;
  for(const [page,frames]of groups){const record=pages.get(page);if(record?.ready){touch(pages,page,record);record.pins++;copies.push({s,frames,record});}else{let jobs=waiting.get(page);if(!jobs)waiting.set(page,jobs=new Map());jobs.set(s,frames);requestPage(page,priority);}}
  pump();schedule();trim();return s;
 }
 // Eagerly warming every action of every AI used to evict the currently visible pages.
 function image(){return marker;}
 function poseFor(key,frame,dir){const f=FR76(key)?.[dir*data.sheets[key][4]+frame];if(!f)return null;
  const s=strip(key,dir),base=key.replace(/_(rd\d+|hr\d+|ha\d+|hi\d+|hm\d+|hd\d+)$/,'');let pose;
  if(s?.ready.has(frame))pose={s,frame,f};else{const previous=last.get(key+':'+dir);if(previous?.s.canvas.width)pose=previous;else if(s?.ready.size){const available=s.ready.values().next().value;pose={s,frame:available,f:FR76(key)[dir*data.sheets[key][4]+available]};}}
  if(!pose?.s.canvas.width)return null;return {pose,base};
 }
 function ready(key,frame,dir){if(!FR76(key)?.[dir*data.sheets[key][4]+frame])return true;const s=strip(key,dir);return !!(s?.canvas.width&&s.ready.has(frame));}
 function complete(key,dir,priority=2){if(!data.sheets[key])return true;const s=strip(key,dir,priority);return !!(s?.canvas.width&&!s.pending);}
 function warmPose(requests,priority=0){let done=true;for(const [key,dir]of requests)if(!complete(key,dir,priority))done=false;return done;}
 function mountActionScale69(key){return /^m\/ma_(?:hb|hh|ht)_043_(?:ha01|ha02|hm01)$/.test(key)?4/3:1;}
 function draw(ctx,key,frame,dir,x,y,scale,footX,footY){if(!FR76(key)?.[dir*data.sheets[key][4]+frame])return true;const result=poseFor(key,frame,dir);if(!result)return false;const {pose,base}=result;last.set(key+':'+dir,pose);const p=pose.s.positions[pose.frame],g=pose.f,pixel=data.pixelScale,old=ctx.imageSmoothingEnabled;ctx.imageSmoothingEnabled=true;
  const mountFactor=/ma_(?:hb|hh|ht)_044_/.test(key)?.75:/ma_(?:hb|hh|ht)_043_/.test(key)?.8:1,actionFactor=mountActionScale69(key),mountScale=scale*mountFactor*actionFactor;
  ctx.drawImage(pose.s.canvas,p[0]*pose.s.pixelScale,p[1]*pose.s.pixelScale,g[3]*pose.s.pixelScale,g[4]*pose.s.pixelScale,x+(g[5]*pixel-footX)*mountScale,y+(footY-90)*scale*mountFactor*(actionFactor-1)+(g[6]*pixel-footY)*mountScale,g[3]*pixel*mountScale,g[4]*pixel*mountScale);ctx.imageSmoothingEnabled=old;return true;
 }
 // Composite the actor before fading: rear layers must not bleed through its clothing.
 let actorCanvas=null;
 function beginGroup(ctx,alpha,layers,x,y,scale,footX,footY,mountFactor){
  let left=Infinity,top=Infinity,right=-Infinity,bottom=-Infinity;
  for(const [,sheet,part,,key]of layers){const horse=part.startsWith('马'),actionFactor=horse?mountActionScale69(key):1,size=scale*(horse?mountFactor*actionFactor:1),py=y+(horse?(footY-90)*scale*mountFactor*(actionFactor-1):(footY-90)*(1-mountFactor)*scale),lx=x+(sheet[2]-footX)*size,ty=py+(sheet[3]-footY)*size;left=Math.min(left,lx);top=Math.min(top,ty);right=Math.max(right,lx+sheet[0]*size);bottom=Math.max(bottom,ty+sheet[1]*size);}
  left=Math.floor(left)-2;top=Math.floor(top)-2;const width=Math.ceil(right)-left+2,height=Math.ceil(bottom)-top+2;
  if(!Number.isFinite(width+height)||width<1||height<1||width>2048||height>2048)return null;
  actorCanvas||=document.createElement('canvas');if(actorCanvas.width<width)actorCanvas.width=width;if(actorCanvas.height<height)actorCanvas.height=height;
  const target=actorCanvas.getContext('2d');target.setTransform(1,0,0,1,0,0);target.clearRect(0,0,actorCanvas.width,actorCanvas.height);target.globalAlpha=1;target.globalCompositeOperation='source-over';target.imageSmoothingEnabled=ctx.imageSmoothingEnabled;target.setTransform(1,0,0,1,-left,-top);
  return {ctx:target,finish(){target.setTransform(1,0,0,1,0,0);ctx.save();ctx.globalAlpha=alpha;ctx.drawImage(actorCanvas,0,0,width,height,left,top,width,height);ctx.restore();}};
 }
 function apply(look){if(!look)return;Object.assign(look.sheets,data.sheets);for(const sx of ['m','f'])for(const [layer,rows]of Object.entries(data.tabs[sx])){look.tabs[sx][layer]||={};for(const [row,states]of Object.entries(rows))Object.assign(look.tabs[sx][layer][row]||={},states);}look.res.horse=data.res.horse;for(const slot of ['armor','helm'])for(const [id,row]of Object.entries(data.res[slot]||{})){const part=slot==='armor'?'躯体':'头部';if(['m','f'].every(sx=>['骑马站立','骑马跑步','骑马攻击劈','骑马攻击刺','骑马魔法','骑马受伤','骑马死亡'].every(action=>data.tabs[sx][part]?.[row-2]?.[action])))look.res[slot][id]=row;}}
 window.__jxRiding33={actionScale:mountActionScale69,has:key=>!!FR76(key),image,ready,complete,warmPose,draw,texture,beginGroup,apply,status:()=>({pages:pages.size,loading,queued:queue.size,maxPages:MAX_PAGES,textureBytes:[...pages.values()].reduce((sum,p)=>sum+(window.JX_QUALITY50?.bytes(p.im)||2048*2048*4),0),strips:strips.size,stripBytes:bytes,maxStripBytes:MAX_BYTES,copies:copies.length,loads,builds,copyCount})};
})();
