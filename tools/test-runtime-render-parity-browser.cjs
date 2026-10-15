const fs=require('fs'),path=require('path'),assert=require('assert/strict'),{chromium}=require(path.resolve(path.dirname(process.execPath),'../node_modules/playwright')),root=path.resolve(__dirname,'..');
(async()=>{const browser=await chromium.launch({channel:'msedge',headless:true});try{
 const pictures=[];
 for(const module of ['204','205']){
  const page=await browser.newPage({viewport:{width:1100,height:800}});
  await page.route('https://hungp.pages.dev/**',route=>{const u=new URL(route.request().url()).pathname;
   if(u==='/')return route.fulfill({contentType:'text/html',body:fs.readFileSync(path.join(root,'index.html'),'utf8').replace(/game.hungp-v\d+\.js\?v=[^"]+/,`game.hungp-v${module}.js?v=parity`)});
   if(u===`/assets/game.hungp-v${module}.js`)return route.fulfill({contentType:'text/javascript',body:fs.readFileSync(path.join(root,u.slice(1)))});
   return route.continue();
  });
  await page.goto('https://hungp.pages.dev/');await page.waitForFunction(()=>window.VLI_SKILL_TIMING?.status().installed&&window.VLI_THIEN_HA_VO_CAU?.status().installed);
  if(module==='205')await page.waitForFunction(()=>window.VLI_RUNTIME_PERF?.status().installed);
  pictures.push(await page.evaluate(async()=>{
   stopGameLoop();Math.random=()=>.5;S=newSave();S.fac='gaibang';S.lvl=150;R.P=calc();R.life=R.P.life;R.mana=R.P.mana;R.town=true;R.deadT=0;R.dirty=false;R.field=null;R.enemies=[];R.aiPlayers=[];R.ground=[];R.corpses=[];R.txt=[];R.fx=[];R.bgImg=null;R.banner=null;R.petPos=null;R.clock=1;H.x=-2000;H.y=-2000;H.act='st';H.actT=0;AR.w=500;AR.h=400;DPR=1;CX.canvas.width=500;CX.canvas.height=400;CAM.x=0;CAM.y=0;
   const sprites=[JFX.m[47].fly,JFX.m[48].hit,JFX.m[168].hit,JFX.c[5]];await Promise.all(sprites.map(async s=>{const im=img(s.f);await im.decode();for(let i=0;i<60&&!imageReady(im);i++)await new Promise(requestAnimationFrame)}));await document.fonts.ready;
   // Warm player appearance before taking a deterministic capture.
   for(let i=0;i<4;i++){draw(0);await new Promise(requestAnimationFrame)}await Promise.all(Object.values(IMG).filter(im=>im.src).map(im=>im.decode?.().catch(()=>{})));await document.fonts.ready;R.clock=1;H.actT=0;R.txt=[];R.fx=[];CAM.x=0;CAM.y=0;
   const points=[[200,180],[-10,100],[510,180],[220,-10],[200,420],[-2000,-2000],[3000,3000]];
   for(const s of sprites)for(const [x,y]of points){R.fx.push({k:'boom',s,x,y,t:.06,life:3,dir:0});R.fx.push({k:'mis',s,x1:x,y1:y,x2:x+20,y2:y+20,t:.06,life:3,dir:0,rotation:Math.PI*.7,flipX:true})}
   R.fx.push({k:'boom',s:sprites[0],x:900,y:500,t:.06,life:3,scale:8,dir:0});
   draw(0);return {png:CX.canvas.toDataURL(),perf:window.VLI_RUNTIME_PERF?.status()};
  }));await page.close();
 }
 if(pictures[0].png!==pictures[1].png){const sharp=require(path.resolve(path.dirname(process.execPath),'../node_modules/sharp'));const before=Buffer.from(pictures[0].png.split(',')[1],'base64'),after=Buffer.from(pictures[1].png.split(',')[1],'base64');fs.writeFileSync(path.join(root,'../perf-before.png'),before);fs.writeFileSync(path.join(root,'../perf-after.png'),after);const a=await sharp(before).ensureAlpha().raw().toBuffer(),b=await sharp(after).ensureAlpha().raw().toBuffer();let minX=500,minY=400,maxX=0,maxY=0,count=0;for(let i=0;i<a.length;i+=4)if(a[i]!==b[i]||a[i+1]!==b[i+1]||a[i+2]!==b[i+2]||a[i+3]!==b[i+3]){const x=i/4%500,y=Math.floor(i/4/500);minX=Math.min(minX,x);minY=Math.min(minY,y);maxX=Math.max(maxX,x);maxY=Math.max(maxY,y);count++}throw Error('Pixel difference '+JSON.stringify({count,minX,minY,maxX,maxY,stats:pictures[1].perf}))}
 console.log(JSON.stringify({pixelIdentical:true,cases:57,rotations:true,mirroring:true,largeEffects:true,viewportEdges:true,culledFX:pictures[1].perf.culledFX}));
}finally{await browser.close()}})().catch(e=>{console.error(e.message.slice(0,500));process.exitCode=1});
