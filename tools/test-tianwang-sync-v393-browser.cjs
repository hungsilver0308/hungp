const fs=require('fs'),path=require('path'),{chromium}=require(path.resolve(path.dirname(process.execPath),'../node_modules/playwright'));(async()=>{const browser=await chromium.launch({channel:'msedge',headless:true});const page=await browser.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));await page.route('https://hungp.pages.dev/**',r=>{const p=decodeURIComponent(new URL(r.request().url()).pathname),f=path.join(process.cwd(),p==='/'?'index.html':p.slice(1));if(fs.existsSync(f)&&fs.statSync(f).isFile())return r.fulfill({path:f});return p.endsWith('modulepreload-polyfill.P2Xu9kJm.js')?r.fulfill({contentType:'text/javascript',body:''}):r.continue()});await page.goto('https://hungp.pages.dev/');await page.waitForFunction(()=>window.VLI_ADVANCED_SKILLS,{},{timeout:10000});const rows=await page.evaluate(async()=>{
stopGameLoop();closeModal(true);const rows=[];const check=(ok,label)=>{if(!ok)throw Error(label)};
for(const id of FAC.tianwang.skills.filter(id=>isAttack(SK[id])))for(const rate of [1,5])for(const sex of [0,1])for(const mounted of [false,true]){
 for(const old of R.enemies||[])old.dead=true;if(R.P)tick(5); S=newSave();S.fac='tianwang';S.sex=sex;S.lvl=200;S.sk[id]=20;S.main=id;S.mainLock=true;S.autoAtk=false;S.autoTownHp=false;S.autoHpPotion=false;S.autoMpPotion=false;S.ctrl='manual';
 const raw=SK[id];S.eq.weapon={d:0,k:raw.eqt>=0?raw.eqt:3,lvl:1,base:[],attr:{}};R.P=calc();R.P.main={...R.P.main,id,rate,useAR:true};R.P.basic=R.P.main;R.P.actives=[];R.life=R.P.life;R.mana=R.P.mana;R.town=false;R.deadT=0;R.field=R.dg=R.tower=R.tk=R.tyvo=null;R.aiPlayers=[];R.fx=[];R.hitSeq=[];R.txt=[];R.ground=[];R.quiet=false;R.atkT=0;R.manualCast296=null;R.dirty=false;
 R.jx=null;if(mounted){const conf=jxSetup(),assoc=Object.values(JXL.assoc[sex?'f':'m']).find(v=>v[1]?.at);conf.ride=1;conf.asc=assoc[1];conf.rows.horse=0;R.jx=conf;}
 OBS.g=null;H.animKey='pl_tianwang';H.x=200;H.y=350;H.act='st';H.actT=0;H.dir=2;CAM.x=CAM.y=0;AR.w=1200;AR.h=700;INPUT.active=false;INPUT.keys={};INPUT.target=null;
 const enemy=makeEnemy(Object.keys(MON)[0],1,'normal',240,350);enemy.hp=enemy.max=1e9;enemy.stun=9999;R.enemies=[enemy];
 const oldPrepare=VLI_ADVANCED_SKILLS.prepare,oldReady=VLI_ACTOR_STREAM.attackReady;VLI_ADVANCED_SKILLS.prepare=()=>true;VLI_ACTOR_STREAM.attackReady=()=>true;
 const serial=R.castSerial322||0,deadline=performance.now()+5000;while((R.castSerial322||0)===serial){heroAttack(true,enemy);if(performance.now()>deadline)throw Error('cannot cast '+id);await new Promise(r=>setTimeout(r,10))}VLI_ADVANCED_SKILLS.prepare=oldPrepare;VLI_ACTOR_STREAM.attackReady=oldReady;
 const delay=VLI_ATTACK_RELEASE.releaseDelay(R.P.main),first=R.fx.filter(e=>e.__advanced310);if(id===40){rows.push({id,sex,mounted,rate,dash:true});continue;}check(first.length>0,'no effects '+id);
 const firstTime=Math.min(...first.map(e=>-e.t));check(firstTime>=delay-1e-8,'early FX '+id+' '+firstTime+' < '+delay);
 if([1058,1059,1060].includes(id))check(firstTime-delay<=2/18+1e-8,'double release '+id+' '+firstTime+' '+delay);
 const poseRate=VLI_SKILL_TIMING.actorRate(H);check(poseRate>=rate*.25,'pose not accelerated '+id);
 tick(delay*.99);check(enemy.hp===1e9,'damage before release '+id);stepAct(H,999,'st');tick(delay*.01);stepAct(H,999,'st');check(H.act==='at','pose ended before release '+id);check(H.actT>0,'pose stalled '+id);
 rows.push({id,sex,mounted,rate,delay,firstTime,poseRate});
}
return rows;
});fs.writeFileSync(path.join(__dirname,'tianwang-sync-v393-browser.json'),JSON.stringify(rows,null,2));console.log(JSON.stringify({cases:rows.length,skills:[...new Set(rows.map(r=>r.id))],allPassed:true,errors}));if(errors.length)throw Error(errors.join(';'));await browser.close()})().catch(e=>{console.error(e);process.exit(1)});

