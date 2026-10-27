const fs=require('fs'),cp=require('child_process');const file='assets/game.hungp-v294.js';let s=fs.readFileSync(file,'utf8').replace(/\r\n/g,'\n');
const helper=fs.readFileSync('js/mobile-loading-v325.extension.js','utf8').replace(/\r\n/g,'\n');
function replace(before,after){if(s.split(before).length!==2)throw Error('Marker changed: '+before.slice(0,80));s=s.replace(before,after);}
if(!s.includes('function __mobileLoad325()')){
 replace('function z(e){',helper+'\nfunction z(e){');
 replace('n.src=$d(e);else if(r', '__imagePriority325(t,n),__assignImage325(t,n,$d(e));else if(r');
 replace('function Sm(e=j.jx,t=null){if(!e)return;', 'function Sm(e=j.jx,t=null){if(!e||__preloadActor325(e,t))return;');
 replace('let e=yd(R,i,o,t,n,r,f,c,I);if(e)return e}', 'let e=yd(R,i,o,t,n,r,f,c,I);if(e)return e;if(__mobileLoad325()&&Hd(I,t))return 0}');
 replace('function Ud(e,t){let n=Hd(e,t);if(!n)return!1;let r=!0;for(let e of n){let t=z(Xu+e.f);', 'function Ud(e,t){let n=Hd(e,t);if(!n)return!1;let r=!0,hero325=e===I;for(let e of n){let t=hero325?__heroImage325(Xu+e.f):z(Xu+e.f);');
 replace('let s=z(Xu+ne.f),l=md(i,ne.d);', 'let s=c===I?__heroImage325(Xu+ne.f):z(Xu+ne.f),l=md(i,ne.d);');
 replace('let h=z(Xu+f.f);if(!h', 'let h=c===I?__heroImage325(Xu+f.f):z(Xu+f.f);if(!h');
 replace('function Rd(){if(I===void 0', 'function Rd(){if(__mobileLoad325()&&(!__core325()||j.bgImg&&!nf(j.bgImg)))return;if(I===void 0');
 replace('function __warm281Run(){', 'function __warm281Run(){if(__mobileLoad325()&&!__core325()){__warm281.timer=setTimeout(__warm281Run,150);return;}');
 replace('function Pf(e,t){if(!nf(t)){', 'function Pf(e,t){if(!nf(t))t=__preview325(t)||t;if(!nf(t)){');
 replace('let o=j.bgImg;if(nf(o)){', 'let o=j.bgImg;if(!nf(o))o=__preview325(o)||o;if(nf(o)){');
 replace('function Fm(e){let t=', 'function Fm(e){if(__deferMusic325(e))return;let t=');
 replace('if(heroReady){for(const act of', 'if(heroReady&&(!mobile()||!j.bgImg||nf(j.bgImg))){for(const act of');
 replace('const stop=time+3;for(const ai of actors.slice', 'if(__deferAI325())return;const stop=time+3;for(const ai of actors.slice');
 replace('window.__drawAIPlayers=(ctx,deadOnly=false,onlyAI=null)=>{', 'window.__drawAIPlayers=(ctx,deadOnly=false,onlyAI=null)=>{if(__deferAI325())return;');
 replace('function aiStep(dt){','function aiStep(dt){if(__deferAI325())return;');
}else if(!s.includes(helper))throw Error('Existing loading implementation differs');
cp.execFileSync(process.execPath,['--input-type=module','--check'],{input:s});fs.writeFileSync(file,s);
fs.writeFileSync('index.html',fs.readFileSync('index.html','utf8').replaceAll('20261027-v324','20261027-v325'));
fs.writeFileSync('version.json',JSON.stringify({version:'20261027-v325',message:'Có bản mới: sửa tải map mobile chậm, ưu tiên hoạt ảnh người chơi và Auto, hiển thị nền xem trước trong lúc tải nền gốc.'},null,2)+'\n');
