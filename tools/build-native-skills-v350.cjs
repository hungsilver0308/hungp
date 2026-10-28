// v350: every attack skill (levels 10-150, all factions) uses the original client's geometry, timing, events and
// SPR art (see docs/native-skills-v350.md). Inputs: tools/skills-v350/native.json, tools/skills-v350/assets.json,
// js/native-skills-v350.fragment.js. Re-runnable on a renderer that already carries the v349 fragment.
const fs=require('fs');
const file='assets/game.hungp-v294.js',rendererFile='js/advanced-renderer-v330.extension.js',FROM=/20261028-v3(49|50)/g,TO='20261028-v351';
const data=JSON.parse(fs.readFileSync('tools/skills-v350/native.json','utf8')),assets=JSON.parse(fs.readFileSync('tools/skills-v350/assets.json','utf8'));
const fragment=fs.readFileSync('js/native-skills-v350.fragment.js','utf8').replace(/\r\n/g,'\n').replace('NATIVE351_SOUND',fs.readFileSync('tools/skills-v350/sound.json','utf8').trim()).replace('NATIVE150_DATA',JSON.stringify({roots:data.roots,legacy:data.legacy,custom:data.custom,nodes:data.nodes,missiles:data.missiles,pre:data.pre}));
let renderer=fs.readFileSync(rendererFile,'utf8').replace(/\r\n/g,'\n');
const anchor=' function emitNode(id,from,to,delay=0,depth=0,target=null,scale=sf,rate=1,pierce=null,flightScale=1){\n';
const a=renderer.indexOf(' // v349'),b=renderer.indexOf(anchor);if(a<0||b<a)throw Error('v349 fragment not found');
renderer=renderer.slice(0,a)+fragment.trimEnd()+'\n'+renderer.slice(b);
const hook='vf=function(from,target,skill){if(advancedSkill310(skill?.id)?.tier!==150)return oldEmit.apply(this,arguments);';
const routed='vf=function(from,target,skill){if(advancedSkill310(skill?.id)?.tier!==150){if(N150legacy.has(Number(skill?.id))&&!skill.radial&&target){if(j.quiet)return;stats.legacyNative350=(stats.legacyNative350||0)+1;n150Pre(Number(skill.id),from,sf,1);n150Emit(skill.id,{x:from.x,y:from.y-20},{x:target.x,y:target.y-14},target,sf,1,skill.rangeScale296||1,skill.L||0);return}return oldEmit.apply(this,arguments)}';
if(!renderer.includes(routed)){if(renderer.split(hook).length!==2)throw Error('vf hook');renderer=renderer.replace(hook,routed)}
const files0='visit(id);const list=[...files];packs.set(id,list);return list;',files1='visit(id);if(N150legacy.has(Number(id))||N150roots.has(Number(id)))for(const f of n150Files(Number(id)))files.add(f);const list=[...files];packs.set(id,list);return list;';
const files2=files1.replace('N150legacy.has(Number(id))||','N150legacy.has(Number(id))||N150custom.has(Number(id))||');
if(!renderer.includes(files2)){if(renderer.includes(files1))renderer=renderer.replace(files1,files2);else{if(renderer.split(files0).length!==2)throw Error('filesFor');renderer=renderer.replace(files0,files2)}}
const prep0='if(advancedSkill310(attack?.id)?.tier!==150)return true;',prep1='if(advancedSkill310(attack?.id)?.tier!==150&&!N150legacy.has(Number(attack?.id)))return true;';
const prep2=prep1.replace('&&!N150legacy.has(Number(attack?.id))','&&!N150legacy.has(Number(attack?.id))&&!N150custom.has(Number(attack?.id))');
if(!renderer.includes(prep2)){if(renderer.includes(prep1))renderer=renderer.replace(prep1,prep2);else{if(renderer.split(prep0).length!==2)throw Error('prepare');renderer=renderer.replace(prep0,prep2)}}
const beats0=" function thunderBeats344(){const root=family(1081),child=family(1109),rate=2,rootLife=Math.max(root.life||.6,duration(root.fly),duration(root.flyb));return [{node:1081,frame:1,at:(root.fly||root.flyb).ms/1000/rate},{node:1109,frame:16,at:(rootLife+16*(child.fly||child.flyb).ms/1000)/rate},{node:1109,frame:46,at:(rootLife+46*(child.fly||child.flyb).ms/1000)/rate}];}";
const beats1=" // v351: damage beats follow the original timing (WaitTime, missile lifetime, vanish event) of Thiên Lôi Chấn Nhạc.\n function thunderBeats344(){const rate=2,level=Math.max(1,Math.min(25,(typeof I!=='undefined'&&I?.sk?.[1081])||20)),root=n150Node(1081,level),child=n150Node(1109,level),rootMis=N150.missiles[root.child],childMis=N150.missiles[child.child],rootMeta=n150Meta(root.child),childMeta=n150Meta(child.child),rootMs=(rootMeta.fly||rootMeta.flyb).ms/1000,childMs=(childMeta.fly||childMeta.flyb).ms/1000,rootStart=n150Gen(root,0,true)/N150F/rate,childStart=rootStart+(root.life??rootMis.life)/N150F/rate+n150Gen(child,0,true)/N150F/rate,last=Math.max(2,Math.round((child.life??childMis.life)*1000/N150F/(childMs*1000))-1),third=Math.min(46,last);return [{node:1081,frame:1,at:rootStart+rootMs/rate},{node:1109,frame:16,at:childStart+16*childMs/rate},{node:1109,frame:third,at:childStart+third*childMs/rate}];}";
if(!renderer.includes('v351: damage beats')||true){renderer=renderer.replace(/ \/\/ v351: damage beats[^\n]*\n function thunderBeats344\(\)\{[^\n]*\n/,beats0+'\n');if(renderer.split(beats0).length!==2)throw Error('beats anchor');renderer=renderer.replace(beats0,beats1)}
fs.writeFileSync(rendererFile,renderer);
let code=fs.readFileSync(file,'utf8');
const s=code.indexOf('/* Advanced tier renderer v310 */'),e=code.indexOf('\n})();',s)+6;if(s<0||e<s)throw Error('Renderer missing');
code=code.slice(0,s)+renderer.trimEnd()+code.slice(e);
// Image residency sizes for the new atlases.
const marker='ADV_ASSETS310={',m=code.indexOf(marker);if(m<0)throw Error('assets marker');
const add=Object.entries(assets).filter(([f])=>!code.includes('"'+f+'":[')).map(([f,[w,h]])=>JSON.stringify(f)+':['+w+','+h+']').join(',');
if(add)code=code.slice(0,m+marker.length)+add+','+code.slice(m+marker.length);
const hide0='return n&&!t.__aiCastOverlay&&wf(t),n',hide1='return n&&!t.__aiCastOverlay&&!t.__native351Hidden&&wf(t),n';
// Impacts the custom handlers add at hit time (Kháng Long, fan pierce) are drawn by the original graph too.
const hide2='return n&&!t.__aiCastOverlay&&!t.__native351Hidden&&!t.__khangLongImpactFx&&!t.__fanImpact&&wf(t),n';
if(!code.includes(hide2)){if(code.includes(hide1))code=code.replace(hide1,hide2);else{if(code.split(hide0).length!==2)throw Error('draw hide anchor');code=code.replace(hide0,hide2)}}
fs.writeFileSync(file,code);
fs.writeFileSync('index.html',fs.readFileSync('index.html','utf8').replace(FROM,TO));
fs.writeFileSync('version.json',JSON.stringify({version:TO,message:'Mọi chiêu thức theo hình ảnh gốc, thêm âm thanh chiêu thức và thú cưỡi của bản gốc, Thúy Yên mượt hơn.'},null,2)+'\n');
require('child_process').execFileSync(process.execPath,['--input-type=module','--check'],{input:code});
console.log('native skills v350 built',{nodes:Object.keys(data.nodes).length,missiles:Object.keys(data.missiles).length,legacy:data.legacy.length,roots:data.roots.length,assets:Object.keys(assets).length});
