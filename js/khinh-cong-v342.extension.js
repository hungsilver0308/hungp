
const __jxLeapConfig=Object.freeze({charges:3,chargeCd:15,range:300,minRange:120,reduction:.8,durationScale:1.2,heightScale:1.2});
const __jxLeapFrames=new Map();let __jxLeapFrameBytes=0,__jxLeapArtCache=null;
function __jxLeapMap(){return Ht?.key??null;}
function __jxLeapState(){if(!j.khinhCong||j.khinhCong.owner!==I){N.z=0;j.khinhCong={owner:I,map:__jxLeapMap(),charges:3,rechargeT:0,jump:null,ghosts:[],particles:[],dust:[],hudT:0};}return j.khinhCong;}
function __jxLeapFlying(){const s=j.khinhCong;return !!(s&&s.owner===I&&s.map===__jxLeapMap()&&s.jump&&j.deadT<=0&&j.life>0);}
function __jxLeapCancel(){const s=j.khinhCong;if(s){s.jump=null;s.ghosts.length=s.particles.length=s.dust.length=0;}N.z=0;}
function __jxLeapReduce(damage){return damage*(__jxLeapFlying()?1-__jxLeapConfig.reduction:1);}
function __jxLeapParticles(state,x,y,count,speed,life){if(j.quiet)return;for(let i=0;i<count;i++){const a=Math.random()*Math.PI*2,v=speed*(.3+Math.random()*.7);state.particles.push({x,y,z:2,vx:Math.cos(a)*v,vy:Math.sin(a)*v*.6,vz:40+Math.random()*120,life:life*(.6+Math.random()*.4),max:life});}}
function __jxLeapStart(x,y){
 const state=__jxLeapState(),cfg=__jxLeapConfig;
 if(!I.fac||$.on||j.deadT>0||j.life<=0||state.jump||N.stunT>0||N.rootT>0||j.quiet)return false;
 if(!state.charges){K(`Khinh công hồi sau ${Math.ceil(state.rechargeT)} giây`);return false;}
 if(!Number.isFinite(x)||!Number.isFinite(y)){
  let [dx,dy]=R_();if(!dx&&!dy&&X.aim&&A_()){x=X.aim.x+V.x;y=X.aim.y+V.y;}
  if(!dx&&!dy){const a=Math.PI/2+(N.dir||0)*Math.PI/4;dx=Math.cos(a);dy=Math.sin(a);}
  const n=Math.hypot(dx,dy)||1;if(!Number.isFinite(x)||!Number.isFinite(y)){x=N.x+dx/n*cfg.range;y=N.y+dy/n*cfg.range;}
 }
 let dx=x-N.x,dy=y-N.y,distance=Math.hypot(dx,dy);if(distance<1){const a=Math.PI/2+(N.dir||0)*Math.PI/4;dx=Math.cos(a);dy=Math.sin(a);distance=1;}
 const ux=dx/distance,uy=dy/distance,max=Math.min(cfg.range,Math.max(distance,cfg.minRange));let landing=null;
 for(let length=max;length>=60;length-=16){const px=N.x+ux*length,py=N.y+uy*length,bound=Ot(px,py);if(Math.abs(bound[0]-px)<.01&&Math.abs(bound[1]-py)<.01&&Jt(px,py)&&Kt(px,py-6)&&Kt(px,py+6)){landing={x:px,y:py};break;}}
 if(!landing){K('Không có chỗ đặt chân');return false;}
 if(I.ride!==false&&I.eq?.horse){I.ride=false;j.dirty=true;F();L();}
 distance=Math.hypot(landing.x-N.x,landing.y-N.y);state.charges--;if(state.rechargeT<=0)state.rechargeT=cfg.chargeCd;
 state.map=__jxLeapMap();state.jump={sx:N.x,sy:N.y,tx:landing.x,ty:landing.y,t:0,dur:(.34+distance/950)*cfg.durationScale,h:(38+distance*.2)*cfg.heightScale,ghostT:0};
 N.dir=qf(ux,uy);N.face=ux<0?-1:1;N.act='run';N.actT=0;N._mpActionSeq=(N._mpActionSeq||0)+1;
 if(typeof __manual322Cancel==='function')__manual322Cancel('movement');N._pp=null;N._pk=null;N._pr=0;j.autoApproach296=null;j.autoPathWatch=null;X.target=null;j.moveTo=j.pickTarget=null;__jxLeapParticles(state,N.x,N.y,8,80,.45);__jxLeapHud();__jxLeapSound();return true;
}
function __jxLeapSound(){if(j.quiet||!U.ctx||!Em().on)return;const ctx=U.ctx,osc=ctx.createOscillator(),gain=ctx.createGain(),now=ctx.currentTime;osc.type='triangle';osc.frequency.setValueAtTime(520,now);gain.gain.setValueAtTime(.04,now);gain.gain.exponentialRampToValueAtTime(.001,now+.18);osc.connect(gain);gain.connect(U.gain);osc.start();osc.stop(now+.18);osc.onended=()=>{osc.disconnect();gain.disconnect();};}
function __jxLeapTick(dt){
 const state=__jxLeapState(),cfg=__jxLeapConfig;if(state.map!==__jxLeapMap()||j.deadT>0||j.life<=0){__jxLeapCancel();state.map=__jxLeapMap();}
 if(state.charges<cfg.charges){state.rechargeT-=dt;while(state.rechargeT<=0&&state.charges<cfg.charges){state.charges++;state.rechargeT+=cfg.chargeCd;}if(state.charges===cfg.charges)state.rechargeT=0;}
 for(const ghost of state.ghosts)ghost.life-=dt;for(const dust of state.dust)dust.life-=dt;for(const p of state.particles){p.life-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;p.vz-=200*dt;}
 state.ghosts=state.ghosts.filter(p=>p.life>0);state.dust=state.dust.filter(p=>p.life>0);state.particles=state.particles.filter(p=>p.life>0);
 const jump=state.jump;if(jump){jump.t=Math.min(jump.dur,jump.t+dt);const k=jump.t/jump.dur;N.x=jump.sx+(jump.tx-jump.sx)*k;N.y=jump.sy+(jump.ty-jump.sy)*k;N.z=4*jump.h*k*(1-k);N.act='run';jump.ghostT-=dt;if(jump.ghostT<=0&&!j.quiet){state.ghosts.push({x:N.x,y:N.y,z:N.z,dir:N.dir,progress:k,life:.32});jump.ghostT=(typeof __nav278Mobile==='function'&&__nav278Mobile())?.1:.035;}
  if(k>=1){state.jump=null;N.z=0;N.act='st';N.actT=0;if(!j.quiet)state.dust.push({x:N.x,y:N.y,life:.5});__jxLeapParticles(state,N.x,N.y,10,110,.5);}
 }
 state.hudT-=dt;if(state.hudT<=0&&!j.quiet){state.hudT=.2;__jxLeapHud();const art=__jxLeapArt();if(art&&state.warmKey!==art.key){state.warmKey=art.key;for(const layer of Object.values(art.layers)){const image=z(layer.image);if(image)image.fetchPriority='low';}}}
}
function __jxLeapArt(){
 const art=window.JX_KHINH_CONG_ART;if(!art||!I.fac)return null;const parts=typeof ld==='function'?ld(I).parts:{},sex=I.sex?'lady':'man',key=[sex,I.fac,...[0,1,5,6,7,8,9].map(p=>parts[p]??'')].join(':');
 if(__jxLeapArtCache?.key===key)return __jxLeapArtCache;
 const source=art.sexes[sex],fallback={shaolin:87,tianwang:88,wudu:89,tangmen:90,emei:91,cuiyan:92,tianren:93,gaibang:94,kunlun:95,wudang:96}[I.fac]||1,layers={};
 for(const [part,rows]of Object.entries(source.parts)){let name=parts[part]==null?null:rows[parts[part]];if(!name&&[0,5,6,7].includes(+part))name=rows[fallback]||rows[1];if(name&&art.files[name])layers[part]=art.files[name];}
 return __jxLeapArtCache={key,source,layers};
}
function __jxLeapHud(){
 const button=document.getElementById('bKhinhCong');if(!button||!I?.fac)return;const state=__jxLeapState(),flying=__jxLeapFlying();button.querySelector('.charges').textContent='●'.repeat(state.charges)+'○'.repeat(3-state.charges);button.querySelector('.timer').textContent=flying?'Đang bay':state.rechargeT>0?Math.ceil(state.rechargeT)+'s':'Space';button.querySelector('.cd').style.setProperty('--p',state.rechargeT/15*100+'%');button.disabled=flying||state.charges<=0||j.deadT>0||j.life<=0;button.title='Khinh công · '+state.charges+'/3 lượt · hồi 1 lượt/15 giây · giảm 80% sát thương khi bay · Space';button.setAttribute('aria-label',button.title);
}
function __jxLeapDraw(ctx,x,y,dir,progress,alpha=1){
 const art=__jxLeapArt();if(!art||!Object.keys(art.layers).length)return 0;for(const layer of Object.values(art.layers))if(!nf(z(layer.image)))return 0;
 dir=((dir|0)%8+8)%8;const duration=j.khinhCong?.jump?.dur||.8,visualProgress=progress,frame=Math.min(19,Math.floor(u(visualProgress,0,1)*20)),key=art.key+':'+dir+':'+frame;let entry=__jxLeapFrames.get(key);
 if(entry){__jxLeapFrames.delete(key);__jxLeapFrames.set(key,entry);}else{
  const order=art.source.order.lines.find(row=>row.frame===dir*20+frame)?.order||art.source.order.dirs[2*dir+1],slots={0:0,1:1,4:5,6:6,7:7,8:8,9:9},scale=Jd*.6,draws=[];
  for(const part of order||[]){const layer=art.layers[slots[part]];if(!layer)continue;const index=(dir%layer.dirs*layer.frames+Math.min(layer.frames-1,Math.floor(frame*layer.frames/20)))*6,[sx,sy,w,h,ax,ay]=layer.rects.slice(index,index+6);if(w&&h)draws.push({image:z(layer.image),sx,sy,w,h,x:-ax*scale,y:-ay*scale,dw:w*scale,dh:h*scale});}
  if(!draws.length)return 0;const left=Math.floor(Math.min(...draws.map(p=>p.x)))-1,top=Math.floor(Math.min(...draws.map(p=>p.y)))-1,right=Math.ceil(Math.max(...draws.map(p=>p.x+p.dw)))+1,bottom=Math.ceil(Math.max(...draws.map(p=>p.y+p.dh)))+1;
  const canvas=document.createElement('canvas');canvas.width=right-left;canvas.height=bottom-top;const target=canvas.getContext('2d');target.imageSmoothingEnabled=true;for(const p of draws)target.drawImage(p.image,p.sx,p.sy,p.w,p.h,p.x-left,p.y-top,p.dw,p.dh);
  entry={canvas,left,top,bytes:canvas.width*canvas.height*4};__jxLeapFrames.set(key,entry);__jxLeapFrameBytes+=entry.bytes;
  while(__jxLeapFrames.size>96||__jxLeapFrameBytes>16*1024*1024){const first=__jxLeapFrames.keys().next().value,old=__jxLeapFrames.get(first);__jxLeapFrames.delete(first);__jxLeapFrameBytes-=old.bytes;old.canvas.width=old.canvas.height=0;}
 }
 ctx.save();ctx.globalAlpha=alpha;ctx.drawImage(entry.canvas,x+entry.left,y+entry.top);ctx.restore();return Math.max(1,-entry.top);
}
function __jxLeapEffects(ctx){const state=j.khinhCong;if(!state||j.quiet||!state.ghosts.length&&!state.dust.length&&!state.particles.length)return;ctx.save();for(const p of state.ghosts)__jxLeapDraw(ctx,p.x,p.y-p.z,p.dir,p.progress,.22*p.life/.32);for(const p of state.dust){const k=1-p.life/.5;ctx.globalAlpha=p.life/.5;ctx.fillStyle='rgba(196,176,130,.45)';for(let i=0;i<6;i++){const a=i/6*Math.PI*2;ctx.beginPath();ctx.ellipse(p.x+Math.cos(a)*46*k,p.y+Math.sin(a)*46*.4*k,10*(1-k)+4,5*(1-k)+2,0,0,Math.PI*2);ctx.fill();}}for(const p of state.particles){ctx.globalAlpha=Math.max(0,p.life/p.max);ctx.fillStyle='#bda97c';ctx.fillRect(p.x-1.5,p.y-p.z-1.5,3,3);}ctx.restore();}
window.__jxLeap44=window.VLI_KHINH_CONG={version:'342',prepare:()=>{const art=__jxLeapArt();if(!art)return false;let ready=true;for(const layer of Object.values(art.layers))if(!nf(z(layer.image)))ready=false;return ready;},draw:__jxLeapDraw,start:__jxLeapStart,cancel:__jxLeapCancel,isFlying:__jxLeapFlying,config:__jxLeapConfig,status:()=>{const s=__jxLeapState();return{charges:s.charges,rechargeT:s.rechargeT,flying:__jxLeapFlying(),height:N.z||0,duration:s.jump?.dur||0,peak:s.jump?.h||0,frameBytes:__jxLeapFrameBytes,cachedFrames:__jxLeapFrames.size};}};

function __jxLeapHero339(ctx,render){if(!__jxLeapFlying())return render();const leap=j.khinhCong.jump,height=__jxLeapDraw(ctx,N.x,N.y-(N.z||0),N.dir||0,leap.t/leap.dur,1);if(height)return height;ctx.save();ctx.translate(0,-(N.z||0));try{return render()}finally{ctx.restore()}}
