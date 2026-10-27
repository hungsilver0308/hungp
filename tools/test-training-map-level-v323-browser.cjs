const fs=require('fs'),path=require('path'),assert=require('node:assert/strict'),{chromium}=require(path.resolve(path.dirname(process.execPath),'../node_modules/playwright'));
(async()=>{const browser=await chromium.launch({channel:'msedge',headless:true});try{
 const page=await browser.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
 if(!process.argv.includes('--live'))await page.route('https://hungp.pages.dev/**',route=>{const u=new URL(route.request().url()).pathname;return u==='/'||u==='/assets/game.hungp-v294.js'?route.fulfill({contentType:u==='/'?'text/html':'text/javascript',body:fs.readFileSync(path.join(__dirname,'..',u==='/'?'index.html':u.slice(1)))}):route.continue()});
 await page.goto('https://hungp.pages.dev/');await page.waitForFunction(()=>window.waveCleared&&document.querySelector('meta[name="game-version"]').content==='20261027-v323',null,{timeout:45000});
 const result=await page.evaluate(()=>{
  stopGameLoop();closeModal(true);const assert=(value,message)=>{if(!value)throw Error(message)};const boundaries=[];
  function fixture(stage,lvl,push=true){S=newSave();S.fac='kunlun';S.autoPts=false;S.autoEquip=false;S.lvl=lvl;S.stage=stage;S.maxStage=stage;S.wave=WAVES;S.push=push;R.P=calc();R.life=R.P.life;R.mana=R.P.mana;R.farm=0;R.dg=R.tower=R.tk=R.tyvo=null;R.field=null;}
  for(let i=1;i<ZONES.length;i++){
   const stage=i*ZONE_STAGES,min=ZONES[i].lo;fixture(stage,min-1);
   for(let count=0;count<WAVES*5;count++)waveCleared();
   assert(S.stage===stage&&S.maxStage===stage&&S.push,'Insufficient level escaped map '+i);
   S.lvl=min;R.P=calc();S.wave=WAVES;waveCleared();
   assert(S.stage===stage+1&&S.maxStage===stage+1,'Exact minimum level did not unlock map '+i);
   fixture(stage,min-1,false);R.farm=2;waveCleared();
   assert(S.stage===stage&&S.push,'Farm auto-push bypassed gate '+i);
   fixture(stage-1,min-1);waveCleared();assert(S.stage===stage,'Within-map progression blocked '+i);
   boundaries.push({map:ZONES[i].n,min});
  }
  fixture(ZONE_STAGES,9);S.xp=expNeed(9)-1;gainXp(100);assert(S.lvl>=10&&S.stage===ZONE_STAGES,'Level-up teleported without stage completion');S.wave=WAVES;waveCleared();assert(S.stage===ZONE_STAGES+1,'Level-up did not release pending transition');
  return {version:document.querySelector('meta[name="game-version"]').content,mapsChecked:boundaries.length,firstBoundaries:boundaries.slice(0,4),repeatedClearsBlocked:true,farmAutoPushBlocked:true,withinMapUnchanged:true,levelUpThenClearAdvances:true};
 });assert.equal(errors.length,0,errors.join('\n'));console.log(JSON.stringify(result));
}finally{await browser.close()}})().catch(e=>{console.error(e.message);process.exitCode=1});
