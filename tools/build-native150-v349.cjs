// v349: original-client geometry/timing for tier-150 skills of six factions (see docs/native150-v349.md).
// Inputs: tools/skills-v349/native150.json (exported from play.htz.vn's own skill modules, levels 1-25),
//         tools/skills-v349/htz-352.json (Tử Vi Băng Hoa explosion atlas), js/native150-v349.fragment.js.
const fs=require('fs');
const file='assets/game.hungp-v294.js',rendererFile='js/advanced-renderer-v330.extension.js',FROM='20261028-v348',TO='20261028-v349';
const data=JSON.parse(fs.readFileSync('tools/skills-v349/native150.json','utf8')),m352=JSON.parse(fs.readFileSync('tools/skills-v349/htz-352.json','utf8'));
const fragment=fs.readFileSync('js/native150-v349.fragment.js','utf8').replace(/\r\n/g,'\n').replace('NATIVE150_DATA',JSON.stringify({roots:data.roots,nodes:data.nodes,missiles:data.missiles}));
let renderer=fs.readFileSync(rendererFile,'utf8').replace(/\r\n/g,'\n');
if(!renderer.includes('n150Emit(')){
 const anchor=' function emitNode(id,from,to,delay=0,depth=0,target=null,scale=sf,rate=1,pierce=null,flightScale=1){\n';
 if(renderer.split(anchor).length!==2)throw Error('emitNode anchor');
 const guard='  if(depth>5||active.size>=240&&!cast?.group339)return;const sourceRule=ADV310.fx.f[id];if(!sourceRule)return;';
 if(renderer.split(anchor+guard).length!==2)throw Error('emitNode guard');
 const finish='}finally{terminalTarget343=oldTarget;terminalSkill343=oldSkill;terminalEnd345=oldEnd;}\n }\n';
 if(renderer.split(finish).length!==2)throw Error('finishFlight343 anchor');
 renderer=renderer.replace(finish,'}finally{terminalTarget343=oldTarget;terminalSkill343=oldSkill;terminalEnd345=oldEnd;}\n  if(event.n150End&&target)event.n150End(point,target,event);\n }\n');
 renderer=renderer.replace(anchor+guard,fragment.trimEnd()+'\n'+anchor+'  if(!depth&&N150roots.has(Number(id))){n150Emit(id,from,to,target,scale,rate,flightScale);return}\n'+guard);
 fs.writeFileSync(rendererFile,renderer);
}
let code=fs.readFileSync(file,'utf8');
const a=code.indexOf('/* Advanced tier renderer v310 */'),b=code.indexOf('\n})();',a)+6;if(a<0||b<a)throw Error('Renderer missing');
code=code.slice(0,a)+renderer.trimEnd()+code.slice(b);
// Sprite data: Hào Hùng Trảm's wave is one frame per direction (16 directions), and the Tử Vi Băng Hoa explosion.
const marker='const ADV310=',i=code.indexOf(marker)+marker.length;let end=i,depth=0,q=false,esc=false;
for(;end<code.length;end++){const c=code[end];if(q){if(esc)esc=false;else if(c==='\\')esc=true;else if(c==='"')q=false;continue}if(c==='"')q=true;else if(c==='{')depth++;else if(c==='}'&&--depth===0){end++;break}}
const adv=JSON.parse(code.slice(i,end));
const wave=adv.fx.m['htz-320'].fly;if(wave.d!==16){if(!(wave.rects.length>=16*6))throw Error('320 rects');wave.n=1;wave.d=16;wave.rects=wave.rects.slice(0,16*6);}
adv.fx.m['htz-352']=m352;
adv.fx.f[1201]=adv.fx.f[1201]||{form:7,num:1,c:'htz-318'};adv.fx.f[1090]=adv.fx.f[1090]||{form:3,num:3,c:'htz-352'};
if(!adv.fx.f[1056].es)adv.fx.f[1056].es=1201;if(!adv.fx.f[1062].es)adv.fx.f[1062].es=1090;
code=code.slice(0,i)+JSON.stringify(adv)+code.slice(end);
if(!code.includes('ADV_ASSETS310={"'+m352.van.f+'"')&&!code.includes('"'+m352.van.f+'":['))code=code.replace('ADV_ASSETS310={','ADV_ASSETS310={"'+m352.van.f+'":['+m352.size.join(',')+'],');
fs.writeFileSync(file,code);
for(const f of ['index.html'])fs.writeFileSync(f,fs.readFileSync(f,'utf8').replaceAll(FROM,TO));
fs.writeFileSync('version.json',JSON.stringify({version:TO,message:'Chiêu 150 của Thiên Vương, Thiếu Lâm, Ngũ Độc, Thiên Nhẫn, Nga My, Thúy Yên theo đúng cách bay, tỏa và thời điểm của bản gốc.'},null,2)+'\n');
require('child_process').execFileSync(process.execPath,['--input-type=module','--check'],{input:code});
console.log('native150 v349 built',{nodes:Object.keys(data.nodes).length,missiles:Object.keys(data.missiles).length});
