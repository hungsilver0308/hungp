const fs=require('fs'),cp=require('child_process');const riding=fs.readFileSync('js/riding-v276.js','utf8');fs.writeFileSync('js/riding-v276.js',riding.slice(0,riding.indexOf('\n')+1)+fs.readFileSync('js/riding-runtime-v321.extension.js','utf8'));let s=fs.readFileSync('assets/game.hungp-v292.js','utf8');
function replace(a,b){if(s.split(a).length!==2)throw Error('Marker '+a.slice(0,80));s=s.replace(a,b)}
replace('for(const [,,part,,key]of _){if(!window.__jxRiding33?.has(key))continue;', 'let poseReady321=true;for(const [,,part,,key]of _){if(!window.__jxRiding33?.has(key))continue;');
replace('if(!window.__jxRiding33.ready(key,frame,dir))return vliMountedHold274(poseActor274,r,i,o);}', 'if(!(window.__jxRiding33.complete&&!dyingHorse?window.__jxRiding33.complete(key,dir):window.__jxRiding33.ready(key,frame,dir)))poseReady321=false;}if(!poseReady321)return vliMountedHold274(poseActor274,r,i,o);');
replace('function __warm281Hero(){', 'function __warm281Hero(){if(window.VLI_ACTOR_STREAM){window.VLI_ACTOR_STREAM.refresh();return;}');
replace('function aiMove(ai,x,y,speed,dt,stop=0){', 'function aiMove(ai,x,y,speed,dt,stop=0){const nextDir321=qf(x-ai.x,y-ai.y);if(window.VLI_ACTOR_STREAM&&!window.VLI_ACTOR_STREAM.movementReady(ai,nextDir321))return false;');
replace("typeof Sm===\"function\"&&Sm(mountedConf,'st');", '// Actor streaming prepares the actual AI direction before it enters the camera.');
replace('const aiDrawOrder=[];', 'window.__prepareAIVisual321=ai=>{if(ai.mounted&&!ai.jx&&ai.avatar)ai.jx=aiJx(ai.avatar,true);return ai.jx;};const aiDrawOrder=[];');
replace('const conf=ai.jx,counts=[];', 'const conf=ai.jx,counts=[];let native=true;');
replace('const frames=ref&&nm.sheets[cm(conf.sx,ref)]?.[4];\n        if(frames>0)counts.push(frames);', 'const meta=ref&&nm.sheets[cm(conf.sx,ref)],frames=meta?.[4];if(meta?.[7]!==1)native=false;\n        if(frames>0)counts.push(frames*(meta?.[7]===1?meta[6]||1:1));');
replace('return frames*(typeof ym!=="undefined"?ym.run||85:85)/1000;', 'return native?frames/18:frames*(typeof ym!=="undefined"?ym.run||85:85)/1000;');
replace('if(!sr(i))return j.rotI=previousRotation296', 'if(window.VLI_ACTOR_STREAM&&!window.VLI_ACTOR_STREAM.attackReady(N,i,qf(r.x-N.x,r.y-N.y))){j.rotI=previousRotation296;return .05}if(!sr(i))return j.rotI=previousRotation296');
replace('else if(ai.atkT<=0&&!(typeof window', 'else if(ai.atkT<=0&&(!window.VLI_ACTOR_STREAM||window.VLI_ACTOR_STREAM.attackReady(ai,ai.attack,qf(dx,dy)))&&!(typeof window');
s+='\n'+fs.readFileSync('js/actor-stream-v321.extension.js','utf8');fs.writeFileSync('assets/game.hungp-v293.js',s);cp.execFileSync(process.execPath,['--input-type=module','--check'],{input:s});
let index=fs.readFileSync('index.html','utf8').replaceAll('game.hungp-v292.js','game.hungp-v293.js').replaceAll('20261027-v320','20261027-v321').replace('riding-v276.js?v=20261026-v308','riding-v276.js?v=20261027-v321');fs.writeFileSync('index.html',index);
fs.writeFileSync('version.json',JSON.stringify({version:'20261027-v321',message:'Có bản mới: ưu tiên tải nhân vật và AI gần camera, sửa đứng khung khi cưỡi ngựa.'},null,2)+'\n');
