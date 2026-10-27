const fs=require('fs'),cp=require('child_process');
const file='assets/game.hungp-v294.js';let code=fs.readFileSync(file,'utf8').replace(/\r\n/g,'\n');
function once(before,after){if(code.includes(after))return;if(code.split(before).length!==2)throw Error('Expected one marker: '+before.slice(0,90));code=code.replace(before,after)}
once('ne.rangeScale296=.5;ne.rad=l*.5;if(ne.rayWidth)ne.rayWidth*=.5;', 'ne.rangeScale296=.75;ne.rad=l*.75;if(ne.rayWidth)ne.rayWidth*=.75;');
once('rad:e.ranged?130:60,rangeScale296:e.ranged?.5:1', 'rad:e.ranged?195:60,rangeScale296:e.ranged?.75:1');
once('event.x2=event.x1+(event.x2-event.x1)*.5;event.y2=event.y1+(event.y2-event.y1)*.5;event.life*=.5;event.__halfFlight299=true;', 'const flightScale332=attack.rangeScale296;event.x2=event.x1+(event.x2-event.x1)*flightScale332;event.y2=event.y1+(event.y2-event.y1)*flightScale332;event.life*=flightScale332;event.__halfFlight299=true;event.__flightScale332=flightScale332;');
once("window.VLI_RANGED_RANGE={version:'301',scale:.5,status:()=>({installed:installed298,scale:.5,freeFlightScale:.5,targetLockedFlightScale:1,visualClip:false,damageClip:false})};", "window.VLI_RANGED_RANGE={version:'332',scale:.75,status:()=>({installed:installed298,scale:.75,freeFlightScale:.75,targetLockedFlightScale:1,visualClip:false,damageClip:false})};");
const oldThoi='function thoiRange330(skill){const half=skill.rangeScale296===.5?.5:1,original=(Number(skill.rad)||448)/(skill.__fullVisual298?1:half);return Math.min(650,Math.max(220,original))*half;}',newThoi='function thoiRange330(skill){const scale=skill.rangeScale296>0&&skill.rangeScale296<1?skill.rangeScale296:1,original=(Number(skill.rad)||448)/(skill.__fullVisual298?1:scale);return Math.min(650,Math.max(220,original))*scale;}';
// Update readable sources as well as the embedded runtime.
function sourceReplace(path,before,after){let text=fs.readFileSync(path,'utf8').replace(/\r\n/g,'\n');if(!text.includes(after)){if(!text.includes(before))throw Error('Source marker changed: '+path);text=text.replace(before,after);fs.writeFileSync(path,text)}}
once(oldThoi,newThoi);
sourceReplace('js/thoi-thang-pierce-v330.inc.js',oldThoi,newThoi);
sourceReplace('js/advanced-renderer-v330.extension.js',oldThoi,newThoi);
const oldLife='Math.max(.12,Math.min(Math.max(.2,meta.life||.9),Math.hypot(end.x-start.x,end.y-start.y)/Math.max(60,meta.spd||300)))',newLife='Math.max(.12,Math.hypot(end.x-start.x,end.y-start.y)/Math.max(60,meta.spd||300))';
once(oldLife,newLife);sourceReplace('js/advanced-renderer-v330.extension.js',oldLife,newLife);
const oldTravel='Math.max(.12,Math.min(.9,distance/Math.max(60,meta?.spd||600)))',newTravel='Math.max(.12,distance/Math.max(60,meta?.spd||300))';
once(oldTravel,newTravel);sourceReplace('js/advanced-renderer-v330.extension.js',oldTravel,newTravel);
// Secondary radial flights use authored reach, not the target distance. Pass the scale down the tree.
for(const [before,after] of [
 ['rate=1,pierce=null){','rate=1,pierce=null,flightScale=1){'],
 ['depth+1,target,scale,rate);','depth+1,target,scale,rate,null,flightScale);'],
 ['depth+1,victim,scale,rate);','depth+1,victim,scale,rate,null,flightScale);'],
 ['scale,rate,trail:0,trailCount:0}', 'scale,rate,flightScale,trail:0,trailCount:0}'],
 ['event.target,event.scale,event.rate||1)', 'event.target,event.scale,event.rate||1,null,event.flightScale||1)'],
 ['range=Math.min(280,Math.max(90,(meta.spd||300)*Math.min(meta.life||.6,1)));','range=Math.min(280,Math.max(90,(meta.spd||300)*Math.min(meta.life||.6,1)))*flightScale;'],
 ["(cast?.pierce||{range:thoiRange330(skill)}):null);", "(cast?.pierce||{range:thoiRange330(skill)}):null,skill.rangeScale296||1);"]
]){
 let path='js/advanced-renderer-v330.extension.js',text=fs.readFileSync(path,'utf8');
 if(!text.includes(after)){if(!text.includes(before))throw Error('Renderer marker missing '+before);text=text.replaceAll(before,after);fs.writeFileSync(path,text)}
 if(!code.includes(after)){if(!code.includes(before))throw Error('Bundle marker missing '+before);code=code.replaceAll(before,after)}
}
for(const [before,after] of [
 ['if(primary&&distance>0&&distance<=range+1e-6){primaryRay=', 'if(primary&&distance>0&&distance<=range+(Number(primary.r)||18)){primaryRay='],
 ['if(along<0||along>ray.length)continue;', 'if(along<0||along>ray.length+radius)continue;']
]){
 once(before,after);
 sourceReplace('js/thoi-thang-pierce-v330.inc.js',before,after);
 sourceReplace('js/advanced-renderer-v330.extension.js',before,after);
}
const khang='js/khang-long-pierce.js';sourceReplace(khang,"const VERSION = '299-free-flight-half';", "const VERSION = '332-free-flight-three-quarters';");
sourceReplace(khang,'const flightScale = Number(skill && skill.rangeScale296) === .5 ? .5 : 1;', 'const requestedScale = Number(skill && skill.rangeScale296);\n    const flightScale = requestedScale > 0 && requestedScale < 1 ? requestedScale : 1;');
cp.execFileSync(process.execPath,['--input-type=module','--check'],{input:code});fs.writeFileSync(file,code);
fs.writeFileSync('index.html',fs.readFileSync('index.html','utf8').replaceAll('20261027-v331','20261027-v332'));
fs.writeFileSync('version.json',JSON.stringify({version:'20261027-v332',message:'Có bản mới: tầm đánh xa bằng 75% gốc, đồng bộ đường bay, thời gian bay và va chạm.'},null,2)+'\n');
