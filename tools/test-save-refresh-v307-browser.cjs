const fs=require('fs'),path=require('path'),{chromium}=require(path.resolve(path.dirname(process.execPath),'../node_modules/playwright')),root=path.resolve(__dirname,'..');
(async()=>{const b=await chromium.launch({channel:'msedge',headless:true});try{const p=await b.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));if(!process.argv.includes('--live'))await p.route('https://hungp.pages.dev/**',async route=>{const u=new URL(route.request().url()).pathname;if(u==='/'||u==='/assets/game.hungp-v286.js')return route.fulfill({contentType:u==='/'?'text/html':'text/javascript',body:fs.readFileSync(path.join(root,u==='/'?'index.html':u.slice(1)))});return route.continue()});await p.goto('https://hungp.pages.dev/');await p.waitForFunction(()=>window.VLI_ACTOR_LABEL_ANCHOR?.version==='306'&&window.VLI_PLAYTIME_BUFFS?.version==='306',null,{timeout:45000});console.log(JSON.stringify(await p.evaluate(()=>{
stopGameLoop();const check=(v,m)=>{if(!v)throw Error(m)};S=newSave();S.fac=Object.keys(FAC)[0];S.lvl=50;R.P=calc();R.tower=null;R.tyvo=false;
const savedGain=gainXp,savedRandom=Math.random;let earned=0;gainXp=x=>{earned+=x};Math.random=()=>.99;const xp=[];
try{for(const cls of ['normal','elite','boss'])for(const L of [1,5,10,11,20]){const e=makeEnemy(Object.keys(MON)[0],L,cls,300,300);earned=0;const d=L-S.lvl,f=d<-10?.4:d<-5?.8:1.2;payKill(e);const expected=expFor(L)*CLS[cls].xp*f*diffOf().rew*2*(L<=10?2:1);check(Math.abs(earned-expected)<1e-7,'Wrong kill XP '+L+' '+cls);xp.push({L,cls,multiplier:L<=10?2:1})}}finally{gainXp=savedGain;Math.random=savedRandom}
const realNow=Date.now,realPerf=performance.now.bind(performance);let wall=Date.UTC(2026,9,26,14,30),clock=1000;Date.now=()=>wall;Object.defineProperty(performance,'now',{configurable:true,value:()=>clock});
try{
 S.buf={};delete S.dailyTienThaoDay;VLI_PLAYTIME_BUFFS.sync();check(VLI_PLAYTIME_BUFFS.claimDaily(),'Missing daily');check(buffP('tt')===1,'Daily is not x2');check(S.buf.tt.remaining===3600000,'Daily duration');check(!VLI_PLAYTIME_BUFFS.claimDaily(),'Daily duplicated');
 addBuff('luck',20,60);clock+=10000;wall+=10000;VLI_PLAYTIME_BUFFS.sync();check(S.buf.tt.remaining===3590000&&S.buf.luck.remaining===3590000,'Online timer');
 const hidden=Object.getOwnPropertyDescriptor(document,'hidden');
 Object.defineProperty(document,'hidden',{configurable:true,value:true});document.dispatchEvent(new Event('visibilitychange'));
 const paused=S.buf.tt.remaining;clock+=7200000;wall+=7200000;VLI_PLAYTIME_BUFFS.sync();check(S.buf.tt.remaining===paused,'Hidden page consumed timer');
 Object.defineProperty(document,'hidden',{configurable:true,value:false});document.dispatchEvent(new Event('visibilitychange'));
 if(hidden)Object.defineProperty(document,'hidden',hidden);else delete document.hidden;
 const saved=JSON.parse(JSON.stringify(S));clock+=86400000;wall+=86400000;S=saved;normalizeEventSave(S);check(S.buf.tt.remaining===3590000&&S.buf.luck.remaining===3590000,'Offline time consumed');check(buffP('tt')===1&&buffP('luck')===20,'Buff lost on reload');
 check(VLI_PLAYTIME_BUFFS.claimDaily(),'New day missing');check(Math.abs(S.buf.tt.remaining-7190000)<1,'New daily did not stack time');check(!VLI_PLAYTIME_BUFFS.claimDaily(),'New daily duplicated');
 clock+=1000;wall+=1000;check(buffP('tt')===1,'Buff inactive');check(S.buf.tt.remaining===7189000,'Resume timer wrong');
 S.buf={tt:{p:.5,until:wall+60000},luck:{p:20,until:wall+120000}};S.last=wall;VLI_PLAYTIME_BUFFS.sync();check(S.buf.tt.remaining===60000,'Legacy migration');clock+=70000;wall+=70000;check(buffP('tt')===0&&buffP('luck')===20,'Expiry not independent');
 check(VLI_PLAYTIME_BUFFS.day(Date.UTC(2026,9,26,16,59))==='2026-10-26'&&VLI_PLAYTIME_BUFFS.day(Date.UTC(2026,9,26,17))==='2026-10-27','Vietnam day boundary');
}finally{Date.now=realNow;Object.defineProperty(performance,'now',{configurable:true,value:realPerf})}
const labelCases=[];const oldJx=R.jx,oldJxl=JXL,oldDoll=window.JDOLL;
try{
 JXL={tabs:{man:{'头部':{0:{ride:'head'}},'躯体':{0:{ride:'body'}}}},sheets:{'man/head':[0,0,0,40],'man/body':[0,0,0,60]},foot:[100,180]};
 R.jx={ride:true,sx:'man',rows:{helm:0,armor:0},asc:{st:'ride'}};H.y=400;
 for(const drawn of [50,100,180]){const y=heroLabelY('test',.5,drawn,50);check(y===312,'Mounted label not at stable head');labelCases.push({mounted:true,drawn,y})}
 H.y=450;check(heroLabelY('test',.5,90,50)===362,'Label not following position');
}finally{R.jx=oldJx;JXL=oldJxl;window.JDOLL=oldDoll}
const savedAI=R.aiPlayers,savedLabel=label,savedDraw=drawJxHero,savedDoll=drawDoll;
const captured=[];try{
 label=function(...args){captured.push(args)};drawJxHero=()=>70;drawDoll=()=>70;
 R.aiPlayers=[false,true].map((mounted,index)=>({name:'Anchor'+index,x:500,y:430,dead:false,mounted,jx:{ride:mounted,sx:'man',rows:{helm:0,armor:0},asc:{st:'ride'}},avatar:{...S,sex:index?1:0},act:'st',actT:0,dir:0,attack:{useAR:true},P:{},hp:100,max:100,lvl:1,animKey:'test'}));
 for(const ai of R.aiPlayers){captured.length=0;window.__drawAIPlayers(document.querySelector('canvas').getContext('2d'),false,ai);check(captured.length===1&&captured[0][0]===ai.x&&Number.isFinite(captured[0][1]),'AI label missing');const first=captured[0][1];ai.y+=30;captured.length=0;window.__drawAIPlayers(document.querySelector('canvas').getContext('2d'),false,ai);check(Math.abs(captured[0][1]-first-30)<1e-9,'AI label detached');}
}finally{R.aiPlayers=savedAI;label=savedLabel;drawJxHero=savedDraw;drawDoll=savedDoll}
return {xp,dailyOncePerVietnamDay:true,fullX2:true,offlinePause:true,resume:true,stacking:true,legacyMigration:true,independentExpiry:true,labelCases};
})));await p.evaluate(()=>{S=newSave();S.fac=Object.keys(FAC)[0];S.name='Test306';S.dailyTienThaoDay=VLI_PLAYTIME_BUFFS.day();S.buf={tt:{p:1,remaining:1234000,until:Date.now()+1234000},luck:{p:20,remaining:2345000,until:Date.now()+2345000}};R.P=calc();SAVE_LOCK=false;save();VLI_SAVE278.flush();if(!localStorage.getItem(saveKey()))throw Error('Save did not write')});
await p.reload();await p.waitForFunction(()=>window.VLI_PLAYTIME_BUFFS?.version==='306');
const persisted=await p.evaluate(()=>{stopGameLoop();VLI_PLAYTIME_BUFFS.sync();if(S.name!=='Test306'||!(S.buf.tt.remaining>1220000&&S.buf.tt.remaining<=1234000)||!(S.buf.luck.remaining>2330000&&S.buf.luck.remaining<=2345000))throw Error('Real reload lost buff/save '+JSON.stringify({name:S.name,buf:S.buf}));return {tt:Math.round(S.buf.tt.remaining),luck:Math.round(S.buf.luck.remaining),realSaveReload:true}});console.log(JSON.stringify(persisted));
for(let slot=0;slot<3;slot++){
 await p.evaluate(slot=>{stopGameLoop();S=newSave();S.fac=Object.keys(FAC)[0];S.name='Refresh'+slot;S.lvl=42;S.xp=123;S.gold=765432;S.autoAtk=false;S.autoPts=false;S.stackItems.tt=7;S.dailyTienThaoDay=VLI_PLAYTIME_BUFFS.day();SLOT=slot;SAVE_LOCK=false;R.P=calc();save();VLI_SAVE278.flush();S.gold=876543;},slot);
 await p.reload();await p.waitForFunction(()=>window.VLI_PLAYTIME_BUFFS?.version==='306');
 await p.evaluate(slot=>{stopGameLoop();if(S.name!=='Refresh'+slot||S.lvl!==42||S.gold!==876543||S.stackItems.tt!==7||SLOT!==slot)throw Error('F5 lost progress in slot '+slot+' '+JSON.stringify({name:S.name,lvl:S.lvl,gold:S.gold,slot:SLOT}));},slot);
}
await p.evaluate(()=>{stopGameLoop();localStorage.setItem(saveKey()+'_bak',pack(S));SAVE_LOCK=true;localStorage.setItem(saveKey(),'{broken-json');});
await p.reload();await p.waitForFunction(()=>window.VLI_PLAYTIME_BUFFS?.version==='306');
await p.evaluate(()=>{stopGameLoop();if(S.name!=='Refresh2'||S.gold!==876543||SAVE_LOCK)throw Error('Backup not restored');if(localStorage.getItem(saveKey()+'_recovery')!=='{broken-json')throw Error('Original not preserved');SAVE_LOCK=true;localStorage.setItem(saveKey(),'{both-broken');localStorage.setItem(saveKey()+'_bak','bad-backup')});
await p.reload();await p.waitForFunction(()=>window.VLI_PLAYTIME_BUFFS?.version==='306');
await p.evaluate(()=>{stopGameLoop();if(!SAVE_LOCK)throw Error('Corrupt saves not protected');S.fac=Object.keys(FAC)[0];save();VLI_SAVE278.flush();if(localStorage.getItem(saveKey())!=='{both-broken'||localStorage.getItem(saveKey()+'_bak')!=='bad-backup')throw Error('Damaged saves overwritten')});
console.log(JSON.stringify({automaticF5Reload:true,allThreeSlots:true,unsavedChangesFlushed:true,backupRecovery:true,unreadableDataProtected:true}));
if(errors.length)throw Error(errors.join('\n'));}finally{await b.close()}})().catch(e=>{console.error(e.stack);process.exitCode=1});





