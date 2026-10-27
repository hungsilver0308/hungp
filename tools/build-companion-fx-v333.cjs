const fs=require('fs'),cp=require('child_process');
const renderer='js/advanced-renderer-v330.extension.js',file='assets/game.hungp-v294.js';
let text=fs.readFileSync(renderer,'utf8').replace(/\r\n/g,'\n');
function once(before,after){if(text.includes(after))return;if(text.split(before).length!==2)throw Error('Expected one marker '+before.slice(0,100));text=text.replace(before,after)}
const helper=fs.readFileSync('js/advanced-trails-v333.inc.js','utf8').replace(/\r\n/g,'\n');
const helperStart=text.indexOf(' // Sample trails along the entire flight');
if(helperStart>=0){text=text.slice(0,helperStart)+helper+'\n'+text.slice(text.indexOf(' function emitNode(',helperStart))}
else once(' function emitNode(',helper+'\n function emitNode(');
once('form:2,num:4,fanAngle:Math.PI/2','form:2,num:3,fanAngle:Math.PI/3');
once('if(rule.es)emitNode(rule.es,from,to,delay,depth+1,target,scale,rate,null,flightScale);','if(rule.es&&id!==1073)emitNode(rule.es,from,to,delay,depth+1,target,scale,rate,null,flightScale);');
once('rayIndex++;return event;', 'rayIndex++;if(event&&id===1073&&rule.es)companion333(event,rule.es,start,end,delay+wait);return event;');
once('if(rule.ef&&event.trailCount<6){event.trail+=elapsed;const interval=Math.min((rule.eft||1)/18,event.life/3);while(event.trail>=interval&&event.trailCount<6){event.trail-=interval;event.trailCount++;emitNode(rule.ef,event,{x:event.x2,y:event.y2},0,event.depth+1,event.target,event.scale,event.rate||1,null,event.flightScale||1)}}', 'emitTrails333(event);');
once('dragonRays:4,dragonFanDegrees:90', 'dragonRays:3,dragonFanDegrees:60');
once("performanceVersion:'319'", "performanceVersion:'333'");
// Reuse the renderer's path sampler for the main sprite and every child emission.
const motionStart=text.indexOf('  event.x=event.x1+(event.x2-event.x1)*r;'),motionEnd=text.indexOf('  emitTrails333(event);',motionStart);
if(motionStart>=0){if(motionEnd<motionStart)throw Error('Motion marker missing');text=text.slice(0,motionStart)+'  flightPoint333(event,event.t,event);\n'+text.slice(motionEnd)}
const oldElapsed='const before=event.t,elapsedClock=dt*(event.rate||1);';
if(text.includes(oldElapsed))text=text.replace(oldElapsed,'const elapsedClock=dt*(event.rate||1);');
text=text.replace('  const elapsed=Math.min(Math.max(0,event.life-Math.max(0,before)),Math.max(0,Math.min(elapsedClock,event.t)));\n','').replace('  const r=Math.max(0,Math.min(1,event.t/event.life)),meta=event.meta,rule=event.spec;','  const meta=event.meta,rule=event.spec;');
let thoi=fs.readFileSync('js/thoi-thang-pierce-v330.inc.js','utf8').replace(/\r\n/g,'\n');
thoi=thoi.replace('for(let i=0;i<4;i++){const direction=angle+(i/3-.5)*Math.PI/2','for(let i=0;i<3;i++){const direction=angle+(i/2-.5)*Math.PI/3');
const start=text.indexOf(' // One combat group owns all '),end=text.indexOf(' function minimumFPS330(){',start);
if(start>=0)text=text.slice(0,start)+thoi+'\n'+text.slice(end);
text=text.replace('One combat group owns all four rays','One combat group owns all three rays');
fs.writeFileSync('js/thoi-thang-pierce-v330.inc.js',thoi.replace('One combat group owns all four rays','One combat group owns all three rays'));
let bundle=fs.readFileSync(file,'utf8').replace(/\r\n/g,'\n');const a=bundle.indexOf('/* Advanced tier renderer v310 */'),b=bundle.indexOf('\n})();',a)+6;if(a<0||b<a)throw Error('Renderer marker missing');bundle=bundle.slice(0,a)+text.trimEnd()+bundle.slice(b);
cp.execFileSync(process.execPath,['--input-type=module','--check'],{input:bundle});fs.writeFileSync(renderer,text);fs.writeFileSync(file,bundle);
fs.writeFileSync('index.html',fs.readFileSync('index.html','utf8').replaceAll('20261027-v332','20261027-v333'));
fs.writeFileSync('version.json',JSON.stringify({version:'20261027-v333',message:'Có bản mới: Thời Thặng Lục Long 3 tia/góc 60°, lửa đi cùng rồng và các vệt hiệu ứng phủ hết tầm bay.'},null,2)+'\n');
