const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {chromium}=require(path.resolve(path.dirname(process.execPath),'../node_modules/playwright'));
(async()=>{const browser=await chromium.launch({channel:'msedge',headless:true});try{
 const page=await browser.newPage({viewport:{width:1400,height:1000}}),errors=[];page.on('pageerror',e=>errors.push(e.message));
 if(!process.argv.includes('--live'))await page.route('https://hungp.pages.dev/**',r=>{const p=decodeURIComponent(new URL(r.request().url()).pathname),f=path.join(process.cwd(),p==='/'?'index.html':p.slice(1));if(fs.existsSync(f)&&fs.statSync(f).isFile())return r.fulfill({path:f});return r.continue();});
 await page.goto('https://hungp.pages.dev/',{waitUntil:'domcontentloaded'});await page.waitForFunction(()=>window.VLI_MONSTER_SHADOW?.version==='412'&&window.VLI_MONSTER_SHADOW.status().installed);
 const report=await page.evaluate(async()=>{
  stopGameLoop();closeModal(true);S=newSave();S.fac='shaolin';S.lvl=200;S.autoAtk=false;R.P=calc();R.enemies=[];R.aiPlayers=[];R.corpses=[];R.fx=[];R.txt=[];R.ground=[];R.town=false;R.field=R.tk=R.dg=R.tower=R.tyvo=null;R.deadT=0;R.life=R.P.life;R.mana=R.P.mana;R.quiet=false;R.dirty=false;CAM.x=CAM.y=0;AR.w=1400;AR.h=1000;H.x=1100;H.y=800;
  const api=VLI_MONSTER_SHADOW,canvas=document.createElement('canvas');canvas.width=420;canvas.height=270;const cx=canvas.getContext('2d',{willReadFrequently:true}),old=CX;const rows=[],sheets=[];let sheet=null,g=null,row=0;
  const catalogue=Object.entries(MON).filter(([id,m])=>api.data[m.anim]),unique=[...new Map(catalogue.map(([id,m])=>[m.anim,[Number(id),m]])).values()];
  for(const [tid,model]of unique){const actor={tid,x:210,y:180,act:'st',actT:0,dir:6},scale=.82*enemyArtScale(actor)*MON_SCALE;
   for(const act of ['st','run']){actor.act=act;actor.actT=0;const deadline=performance.now()+20000,before=VLI_MONSTER_HQ.status().draws;
    while(VLI_MONSTER_HQ.status().draws===before){CX=cx;try{drawAnim(model.anim,act,6,0,210,180-(model.height||0),scale)}finally{CX=old}if(performance.now()>deadline)throw Error('HQ not ready '+model.anim+' '+act);await new Promise(r=>setTimeout(r,10));}const im=IMG['img/monsters-hq-v250/'+W.anim[model.anim][act].f];if(im?.decode)await im.decode();await new Promise(requestAnimationFrame);VLI_VIEWPORT_BUDGET.afterCamera();
    for(const dir of [0,1,2,3,4,5,6,7])for(const phase of [0,.5]){actor.dir=dir;actor.actT=phase*animLen(model.anim,act);const shape=api.geometry(actor,scale);if(!shape)throw Error('no profile '+model.anim);cx.clearRect(0,0,420,270);CX=cx;try{drawAnim(model.anim,act,dir,actor.actT,210,180-(model.height||0),scale)}finally{CX=old}
     const pixels=cx.getImageData(0,0,420,270).data;let count=0;for(let k=3;k<pixels.length;k+=4)if(pixels[k]>64)count++;if(!count)throw Error('no body pixels '+JSON.stringify({anim:model.anim,act,dir,phase,scale,shape,cell:VLI_MONSTER_HQ.cell(model.anim,act,dir,actor.actT,210,180-(model.height||0),scale),alpha:cx.globalAlpha,transform:cx.getTransform().toString(),status:VLI_MONSTER_HQ.status()}));
     const state=api.data[model.anim].states[act],nativeMask=state.frames[dir*state.n+shape.frame]?.[7];if(nativeMask?.length){let checked=0;for(const b of nativeMask.filter(b=>b[2]>3).slice(2,12)){const x=Math.floor(actor.x+(b[0]+b[2]/2-state.ax)*scale),y=Math.floor(actor.y-(model.height||0)+(b[1]+b[3]/2-state.ay)*scale);if(x>=0&&y>=0&&x<420&&y<270){if(pixels[(y*420+x)*4+3]>100)throw Error('native shadow remains '+model.anim);checked++;}}if(!checked)throw Error('no mask samples');}
     // Record the actual companion shadow rather than only comparing geometry helpers.
     S.rw.pet={tid,lvl:1};R.petPos={...actor};const recorded=[],ellipse=cx.ellipse;cx.ellipse=function(...a){recorded.push(a);return ellipse.apply(this,a)};CX=cx;try{drawPet(cx,0)}finally{CX=old;cx.ellipse=ellipse}const pet=recorded[0];if(!pet||Math.max(...[shape.x,shape.y,shape.rx,shape.ry].map((v,k)=>Math.abs(v-pet[k])))>.001)throw Error('pet footprint differs '+model.anim);
     rows.push({tid,anim:model.anim,act,dir,phase,kind:shape.kind,rx:shape.rx,ry:shape.ry,bodyPixels:count,petMatches:true});
    }
   }
   if(!sheet||row===8){if(sheet)sheets.push(sheet.toDataURL('image/png'));sheet=document.createElement('canvas');sheet.width=1260;sheet.height=8*220;g=sheet.getContext('2d');g.fillStyle='#283c30';g.fillRect(0,0,sheet.width,sheet.height);row=0;}
   for(let col=0;col<3;col++){const act=col?'run':'st',dir=col===2?0:6;actor.act=act;actor.dir=dir;actor.actT=col===1?.5*animLen(model.anim,act):0;cx.clearRect(0,0,420,270);cx.fillStyle='#283c30';cx.fillRect(0,0,420,270);api.draw(cx,actor,scale);CX=cx;try{drawAnim(model.anim,act,dir,actor.actT,210,180-(model.height||0),scale)}finally{CX=old}cx.fillStyle='#eee5bf';cx.font='14px Arial';cx.fillText(model.n+' / '+act+' / '+dir,8,23);g.drawImage(canvas,0,0,420,220,col*420,row*220,420,220);}row++;
  }
  if(sheet)sheets.push(sheet.toDataURL('image/png'));delete S.rw.pet;R.petPos=null;
  const enemy=makeEnemy(0,1,'normal',500,350);enemy.act='run';enemy.moving=true;enemy.dir=6;enemy.actT=W.anim[MON[0].anim].run.ms/1000-1/120;R.enemies=[enemy];R.hitClock=0;
  const recorded=[],ellipse=old.ellipse,body=drawAnim;let bodyTime=null;old.ellipse=function(...a){recorded.push(a);return ellipse.apply(this,a)};drawAnim=function(...a){if(a[0]===MON[0].anim&&a[4]===enemy.x)bodyTime=a[3];return body.apply(this,a)};CX=old;try{draw(1/60)}finally{old.ellipse=ellipse;drawAnim=body;}
  if(bodyTime===null)throw Error('normal scene did not render monster');const expected=api.geometry({...enemy,actT:bodyTime},.82*enemyArtScale(enemy)*MON_SCALE);if(!recorded.some(a=>Math.max(...[expected.x,expected.y,expected.rx,expected.ry].map((v,k)=>Math.abs(v-a[k])))<.001))throw Error('normal scene shadow used another animation frame');
  return{rows,sheets};
 });
 fs.mkdirSync(path.resolve(__dirname,'../../shadow-proof-v412'),{recursive:true});for(let k=0;k<report.sheets.length;k++)fs.writeFileSync(path.resolve(__dirname,`../../shadow-proof-v412/sheet-${k+1}.png`),Buffer.from(report.sheets[k].split(',')[1],'base64'));
 fs.writeFileSync(path.join(__dirname,'monster-shadow-v412/browser.json'),JSON.stringify({cases:report.rows.length,errors,rows:report.rows},null,2));assert.deepEqual(errors,[]);console.log(JSON.stringify({cases:report.rows.length,models:new Set(report.rows.map(x=>x.anim)).size,petMatches:true,errors}));
 }finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1});
