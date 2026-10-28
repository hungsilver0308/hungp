// v351: original sounds, missing mounts and the Ngự Tuyết Ẩn frame-rate fix.
const fs=require('fs'),assert=require('node:assert/strict');
const bundle=fs.readFileSync('assets/game.hungp-v294.js','utf8'),html=fs.readFileSync('index.html','utf8');
// Sounds: every cast / missile sound of the original exists as a file and the runtime hooks are installed.
const sound=JSON.parse(fs.readFileSync('tools/skills-v350/sound.json','utf8'));let files=0;
for(const group of [sound.cast,sound.missile])for(const entry of Object.values(group))for(const name of Object.values(entry)){if(!name)continue;assert(fs.existsSync('snd/htz/'+name+'.mp3'),'missing sound '+name);files++;}
for(const n of ['01','02','03','05','08','10','15','16','20','21','22','24','27','29','34','35'])assert(fs.existsSync('snd/htz/sound_m'+n+'.mp3'),'action sound '+n);
assert(!bundle.includes('NATIVE351_SOUND'),'sound data inlined');for(const hook of ['n351InstallSound','n351Missile(node.child,\'fly\'','n351Action(id)','sound:!caster&&!j.quiet'])assert(bundle.includes(hook),'sound hook '+hook);
assert(Object.keys(sound.cast).length>=120&&Object.keys(sound.missile).length>=80,'sound coverage');
// Ngự Tuyết Ẩn: the hidden hero is faded with the draw alpha, never a canvas filter (an offscreen layer per draw).
assert(!bundle.includes("'opacity(35%)'")&&bundle.includes('faded[7]=(faded[7]??1)*.35'),'hide fade');
// Mounts: rows 33-84 of the original part tables, every frame inside its atlas page.
global.window={};require('../js/riding-v276.js');const before=Object.keys(window.JX_RIDING33.sheets).length;{const timer=global.setInterval;global.setInterval=()=>0;try{require('../js/riding-extra-v351.js')}finally{global.setInterval=timer}}const d=window.JX_RIDING33;
const tabs=JSON.parse(fs.readFileSync('tools/mounts-v351/tabs.json','utf8')),{items,kinds}=JSON.parse(fs.readFileSync('tools/mounts-v351/items.json','utf8'));
const decode=key=>{const b=Buffer.from(d.frames[key],'base64'),a=new Uint16Array(b.buffer,b.byteOffset,b.length/2),n=a.length/7,out=[];for(let i=0;i<n;i++)out.push([0,0,0,0,0,0,0]);for(let j=0;j<7;j++){let p=0;for(let i=0;i<n;i++){p=(p+a[j*n+i])&65535;out[i][j]=p}}return out.map(f=>f[0]===65535?null:f)};
let rows=0,frames=0;for(const row of Object.keys(tabs['马前'])){for(const part of ['马前','马中','马后'])for(const sx of ['m','f']){const states=d.tabs[sx][part][row];assert(states,'row '+sx+part+row);
  for(const ref of Object.values(states)){const key=sx==='f'?ref.replace(/^m:/,'m/'):'m/'+ref;const sheet=d.sheets[key];assert(sheet,'sheet '+key);if(sx==='f')continue;
   const list=decode(key);assert.equal(list.length,sheet[4]*sheet[5],'frame count '+key);for(const f of list){if(!f)continue;const page=d.pages[f[0]];assert(page&&fs.existsSync(page.path),'page '+f[0]);assert(f[1]+f[3]<=page.width&&f[2]+f[4]<=page.height,'rect '+key);frames++;}}}rows++;}
for(const [k,row] of Object.entries(kinds))assert(d.tabs.m['马前'][row]&&d.tabs.m['马中'][row]&&d.tabs.m['马后'][row],'kind '+k+' row '+row);
assert(bundle.includes('{p:869,')&&bundle.includes(',86:6}')&&bundle.includes('e?.k>=34?data.kinds[e.k]'),'horse items');
for(const it of items)assert(fs.existsSync(it.ic),'icon '+it.ic);
assert(html.includes('js/riding-extra-v351.js'),'riding extra script');
console.log(JSON.stringify({version:351,soundFiles:files,castSounds:Object.keys(sound.cast).length,missileSounds:Object.keys(sound.missile).length,mountRows:rows,newSheets:Object.keys(d.sheets).length-before,frames,horseItems:items.length,horseTypes:new Set(items.map(i=>i.k)).size}));
