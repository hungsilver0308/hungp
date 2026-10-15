const fs=require('fs'),path=require('path'),assert=require('assert/strict'),{chromium}=require(path.resolve(path.dirname(process.execPath),'../node_modules/playwright')),root=path.resolve(__dirname,'..');
(async()=>{const browser=await chromium.launch({channel:'msedge',headless:true});try{
 const pictures=[];
 for(const module of ['205','207']){
  const page=await browser.newPage({viewport:{width:1100,height:800}});
  await page.route('https://hungp.pages.dev/**',route=>{const u=new URL(route.request().url()).pathname;
   if(u==='/')return route.fulfill({contentType:'text/html',body:fs.readFileSync(path.join(root,'index.html'),'utf8').replace(/game.hungp-v\d+\.js\?v=[^"]+/,`game.hungp-v${module}.js?v=parity`)});
   if(u===`/assets/game.hungp-v${module}.js`)return route.fulfill({contentType:'text/javascript',body:fs.readFileSync(path.join(root,u.slice(1)))});
   return route.continue();
  });
  await page.goto('https://hungp.pages.dev/');await page.waitForFunction(()=>window.VLI_SKILL_TIMING?.status().installed&&window.VLI_THIEN_HA_VO_CAU?.status().installed);
  if(module==='207')await page.waitForFunction(()=>window.VLI_STATUS_TINT_CACHE?.status().installed);
  pictures.push(await page.evaluate(async()=>{
   stopGameLoop();Math.random=()=>.5;S=newSave();S.fac='gaibang';S.lvl=150;R.P=calc();R.life=R.P.life;R.mana=R.P.mana;R.town=true;R.deadT=0;R.dirty=false;R.field=null;R.enemies=[];R.aiPlayers=[];R.ground=[];R.corpses=[];R.txt=[];R.fx=[];R.bgImg=null;R.banner=null;R.petPos=null;R.clock=1;H.x=-2000;H.y=-2000;H.act='st';H.actT=0;AR.w=500;AR.h=400;DPR=2;CX.canvas.width=1000;CX.canvas.height=800;CAM.x=0;CAM.y=0;
   const tid=Object.keys(MON)[0];R.enemies=Array.from({length:10},(_,i)=>{const e=makeEnemy(tid,1,'normal',100+(i%5)*60,200+Math.floor(i/5)*80);e.hp=e.max=1000;e.act='st';e.actT=0;e.moving=false;e.burnT=10;e.hitT=.12;return e});
   for(let i=0;i<4;i++){draw(0);await Promise.all(Object.values(IMG).filter(im=>im.src).map(im=>im.decode?.().catch(()=>{})));await document.fonts.ready;await new Promise(requestAnimationFrame)}stopGameLoop();R.clock=1;H.actT=0;R.txt=[];R.fx=[];CAM.x=0;CAM.y=0;for(const e of R.enemies)e.actT=0;
   const draws=[],nativeDraw=CX.drawImage;CX.drawImage=function(im,...args){if(args.length===8)draws.push({src:im.__volamImageSrc||im.src?.slice(-140)||im.tagName,args});return nativeDraw.call(this,im,...args)};draw(0);return {poses:R.enemies.map(e=>({act:e.act,t:e.actT,dir:e.dir,anim:e.animKey})),draws,png:CX.canvas.toDataURL(),perf:window.VLI_RUNTIME_PERF?.status(),tint:window.VLI_STATUS_TINT_CACHE?.status()};
  }));await page.close();
 }
 if(pictures[0].png!==pictures[1].png){const sharp=require(path.resolve(path.dirname(process.execPath),'../node_modules/sharp'));const before=Buffer.from(pictures[0].png.split(',')[1],'base64'),after=Buffer.from(pictures[1].png.split(',')[1],'base64');fs.writeFileSync(path.join(root,'../perf-before.png'),before);fs.writeFileSync(path.join(root,'../perf-after.png'),after);const a=await sharp(before).ensureAlpha().raw().toBuffer(),b=await sharp(after).ensureAlpha().raw().toBuffer();let minX=500,minY=400,maxX=0,maxY=0,count=0;for(let i=0;i<a.length;i+=4)if(a[i]!==b[i]||a[i+1]!==b[i+1]||a[i+2]!==b[i+2]||a[i+3]!==b[i+3]){const x=i/4%1000,y=Math.floor(i/4/1000);minX=Math.min(minX,x);minY=Math.min(minY,y);maxX=Math.max(maxX,x);maxY=Math.max(maxY,y);count++}throw Error('Pixel difference '+JSON.stringify({count,minX,minY,maxX,maxY,stats:pictures[1].perf,poses:pictures.map(p=>p.poses.slice(0,1)),draws:pictures.map(p=>p.draws.slice(0,1)),tint:pictures[1].tint}))}
 console.log(JSON.stringify({pixelIdentical:true,monsters:10,statusTint:true,hitOpacity:true,tint:pictures[1].tint}));
}finally{await browser.close()}})().catch(e=>{console.error(e.message.slice(0,2200));process.exitCode=1});
