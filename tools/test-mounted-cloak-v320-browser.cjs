const fs=require('fs'),path=require('path'),{chromium}=require(path.resolve(path.dirname(process.execPath),'../node_modules/playwright')),root=path.resolve(__dirname,'..');
(async()=>{const b=await chromium.launch({channel:'msedge',headless:true});try{const p=await b.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));if(!process.argv.includes('--live'))await p.route('https://hungp.pages.dev/**',route=>{const u=new URL(route.request().url()).pathname;if(u==='/'||u==='/js/riding-v276.js'||/^\/assets\/game\.hungp-v\d+\.js$/.test(u))return route.fulfill({contentType:u==='/'?'text/html':'text/javascript',body:fs.readFileSync(path.join(root,u==='/'?'index.html':process.argv.includes('--baseline')?'assets/game.hungp-v291.js':u.slice(1)))});return route.continue()});await p.goto('https://hungp.pages.dev/');await p.waitForFunction(()=>window.__jxRiding33&&window.JXL&&window.VLI_MOUNTED_CLOAK308);
const result=await p.evaluate(async()=>{
 stopGameLoop();S=newSave();S.fac='kunlun';R.P=calc();R.P.main={useAR:true};const check=(v,m)=>{if(!v)throw Error(m)},api=__jxRiding33,original={ready:api.ready,complete:api.complete,draw:api.draw,image:api.image,has:api.has,CX,jx:R.jx};const canvas=document.createElement('canvas');canvas.width=canvas.height=480;CX=canvas.getContext('2d');let poses=0,casts=0,pixels=0,styles=0;const actions={st:'骑马站立',run:'骑马跑步',at:'骑马攻击劈',thrust:'骑马攻击刺',mag:'骑马魔法',hurt:'骑马受伤'};
 function config(sex,armor,horse,action){return {ride:true,sx:sex,rows:{armor,helm:-1,weapon:-1,horse},asc:{st:'骑马站立',run:'骑马跑步',at:action,mg:action,hurt:'骑马受伤',mag:'骑马魔法'},key:'cloak320'}}
 try{
  api.ready=()=>true;api.complete=()=>true;api.has=()=>true;api.image=()=>({complete:true,naturalWidth:1,naturalHeight:1});let paints=[];api.draw=(ctx,key,frame,dir)=>{paints.push({key,frame,dir});return true};
  for(const sex of ['m','f'])for(const armor of Object.keys(JX_RIDING33.tabs[sex]['肩膀']).map(Number)){
   styles++;for(const horse of [0,31,32])for(let dir=0;dir<8;dir++)for(const [action,native]of Object.entries(actions)){
    const cfg=config(sex,armor,horse,native);R.jx=cfg;const key=jxSheetKey(sex,JXL.tabs[sex]['躯体'][armor][native]),meta=JXL.sheets[key],seen=new Set;
    for(let frame=0;frame<meta[4];frame++){
     paints=[];const act=action==='thrust'?'at':action==='mag'?'at':action,time=['st','run'].includes(act)?(frame+.01)/18:(frame+.01)*.09;
     drawJxHero(act,dir,time,240,300,1,1,'hero',true,time,dir,false,{act});const body=paints.filter(p=>/_bd_/.test(p.key)),cape=paints.filter(p=>/_sh_/.test(p.key));
     check(body.length===1&&cape.length===1,'Duplicate/missing body or cape '+sex+'/'+armor+'/'+action+'/'+dir);seen.add(body[0].frame);
     if([0,1,7].includes(dir))check(paints.indexOf(body[0])>paints.indexOf(cape[0]),'Cape covers front chest '+sex+'/'+armor+'/'+action+'/'+dir+'/'+frame);
     if([3,4,5].includes(dir))check(paints.indexOf(cape[0])>paints.indexOf(body[0]),'Rear cape behind chest');poses++;
    }
    check(seen.size===meta[4],'Skipped native body frame '+sex+'/'+armor+'/'+action+'/'+dir);casts++;
   }
  }
  Object.assign(api,{ready:original.ready,complete:original.complete,draw:original.draw,image:original.image,has:original.has});
  // Render real sprite pixels through drawJxHero. Suppress other parts only to isolate chest-vs-cape occlusion.
  api.ready=(key,...a)=>/_(bd|sh)_/.test(key)?original.ready(key,...a):true;
  if(original.complete)api.complete=(key,...a)=>/_(bd|sh)_/.test(key)?original.complete(key,...a):true;
  api.draw=(ctx,key,...a)=>/_(bd|sh)_/.test(key)?original.draw(ctx,key,...a):true;
  const expected=document.createElement('canvas');expected.width=expected.height=480;const ec=expected.getContext('2d'),scale=1/JX_RIDING33.pixelScale;
  for(const sex of ['m','f'])for(const armor of [21,22,23])for(const [action,native]of Object.entries(actions))for(const dir of [1,7]){
   const cfg=config(sex,armor,0,native);R.jx=cfg;const body=jxSheetKey(sex,JXL.tabs[sex]['躯体'][armor][native]),cape=jxSheetKey(sex,JXL.tabs[sex]['肩膀'][armor][native]),meta=JXL.sheets[body];
   for(const frame of [0,Math.floor(meta[4]/2),meta[4]-1]){
    const deadline=performance.now()+20000;while(![body,cape].every(key=>(original.complete?original.complete(key,dir):original.ready(key,frame,dir)))){if(performance.now()>deadline)throw Error('Warm timeout '+body);await new Promise(r=>setTimeout(r,10))}
    const act=action==='thrust'?'at':action==='mag'?'at':action,time=['st','run'].includes(act)?(frame+.01)/18:(frame+.01)*.09;CX.clearRect(0,0,480,480);ec.clearRect(0,0,480,480);
    drawJxHero(act,dir,time,240,300,scale,1,'hero',true,time,dir,false,{act});original.draw(ec,body,frame,dir,240,300,scale,...JXL.foot);
    const a=CX.getImageData(0,0,480,480).data,e=ec.getImageData(0,0,480,480).data,top=Math.max(0,Math.ceil(300+(meta[3]-JXL.foot[1])*scale)),bottom=Math.min(480,top+Math.floor(meta[1]*scale*.35));let count=0;
    for(let y=top;y<bottom;y++)for(let x=0;x<480;x++){const i=(y*480+x)*4;if(e[i+3]!==255)continue;count++;check(a[i+3]===255&&Math.abs(a[i]-e[i])<=2&&Math.abs(a[i+1]-e[i+1])<=2&&Math.abs(a[i+2]-e[i+2])<=2,'Original chest pixels hidden '+sex+'/'+armor+'/'+action+'/'+dir+'/'+frame)}
    check(count>10,'No chest pixels checked');pixels+=count;
   }
  }
 }finally{Object.assign(api,{ready:original.ready,complete:original.complete,draw:original.draw,image:original.image,has:original.has});CX=original.CX;R.jx=original.jx}
 return {styles,poses,casts,originalOpaqueChestPixels:pixels,noDuplicateBody:true,nativeFramesPreserved:true};
});console.log(JSON.stringify(result));if(errors.length)throw Error(errors.join('\n'));}finally{await b.close()}})().catch(e=>{console.error(e.stack);process.exitCode=1});
