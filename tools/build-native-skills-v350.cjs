// v350: every attack skill (levels 10-150, all factions) uses the original client's geometry, timing, events and
// SPR art (see docs/native-skills-v350.md). Inputs: tools/skills-v350/native.json, tools/skills-v350/assets.json,
// js/native-skills-v350.fragment.js. Re-runnable on a renderer that already carries the v349 fragment.
const fs=require('fs');
const file='assets/game.hungp-v294.js',rendererFile='js/advanced-renderer-v330.extension.js',FROM=/20261028-v349/g,TO='20261028-v350';
const data=JSON.parse(fs.readFileSync('tools/skills-v350/native.json','utf8')),assets=JSON.parse(fs.readFileSync('tools/skills-v350/assets.json','utf8'));
const fragment=fs.readFileSync('js/native-skills-v350.fragment.js','utf8').replace(/\r\n/g,'\n').replace('NATIVE150_DATA',JSON.stringify({roots:data.roots,legacy:data.legacy,nodes:data.nodes,missiles:data.missiles,pre:data.pre}));
let renderer=fs.readFileSync(rendererFile,'utf8').replace(/\r\n/g,'\n');
const anchor=' function emitNode(id,from,to,delay=0,depth=0,target=null,scale=sf,rate=1,pierce=null,flightScale=1){\n';
const a=renderer.indexOf(' // v349'),b=renderer.indexOf(anchor);if(a<0||b<a)throw Error('v349 fragment not found');
renderer=renderer.slice(0,a)+fragment.trimEnd()+'\n'+renderer.slice(b);
const hook='vf=function(from,target,skill){if(advancedSkill310(skill?.id)?.tier!==150)return oldEmit.apply(this,arguments);';
const routed='vf=function(from,target,skill){if(advancedSkill310(skill?.id)?.tier!==150){if(N150legacy.has(Number(skill?.id))&&!skill.radial&&target){if(j.quiet)return;stats.legacyNative350=(stats.legacyNative350||0)+1;n150Pre(Number(skill.id),from,sf,1);n150Emit(skill.id,{x:from.x,y:from.y-20},{x:target.x,y:target.y-14},target,sf,1,skill.rangeScale296||1,skill.L||0);return}return oldEmit.apply(this,arguments)}';
if(!renderer.includes(routed)){if(renderer.split(hook).length!==2)throw Error('vf hook');renderer=renderer.replace(hook,routed)}
const files0='visit(id);const list=[...files];packs.set(id,list);return list;',files1='visit(id);if(N150legacy.has(Number(id))||N150roots.has(Number(id)))for(const f of n150Files(Number(id)))files.add(f);const list=[...files];packs.set(id,list);return list;';
if(!renderer.includes(files1)){if(renderer.split(files0).length!==2)throw Error('filesFor');renderer=renderer.replace(files0,files1)}
const prep0='if(advancedSkill310(attack?.id)?.tier!==150)return true;',prep1='if(advancedSkill310(attack?.id)?.tier!==150&&!N150legacy.has(Number(attack?.id)))return true;';
if(!renderer.includes(prep1)){if(renderer.split(prep0).length!==2)throw Error('prepare');renderer=renderer.replace(prep0,prep1)}
fs.writeFileSync(rendererFile,renderer);
let code=fs.readFileSync(file,'utf8');
const s=code.indexOf('/* Advanced tier renderer v310 */'),e=code.indexOf('\n})();',s)+6;if(s<0||e<s)throw Error('Renderer missing');
code=code.slice(0,s)+renderer.trimEnd()+code.slice(e);
// Image residency sizes for the new atlases.
const marker='ADV_ASSETS310={',m=code.indexOf(marker);if(m<0)throw Error('assets marker');
const add=Object.entries(assets).filter(([f])=>!code.includes('"'+f+'":[')).map(([f,[w,h]])=>JSON.stringify(f)+':['+w+','+h+']').join(',');
if(add)code=code.slice(0,m+marker.length)+add+','+code.slice(m+marker.length);
fs.writeFileSync(file,code);
fs.writeFileSync('index.html',fs.readFileSync('index.html','utf8').replace(FROM,TO));
fs.writeFileSync('version.json',JSON.stringify({version:TO,message:'Chiêu thức cấp 10–150 của mọi môn phái bay, tỏa, nổ và trúng quái theo đúng hình ảnh, cấu hình của bản gốc.'},null,2)+'\n');
require('child_process').execFileSync(process.execPath,['--input-type=module','--check'],{input:code});
console.log('native skills v350 built',{nodes:Object.keys(data.nodes).length,missiles:Object.keys(data.missiles).length,legacy:data.legacy.length,roots:data.roots.length,assets:Object.keys(assets).length});
