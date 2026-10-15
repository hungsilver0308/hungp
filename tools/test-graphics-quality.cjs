const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const root=path.resolve(__dirname,'..');
const report=JSON.parse(fs.readFileSync(path.join(root,'tools/graphics-v194/summary.json')));
const manifest=JSON.parse(fs.readFileSync(path.join(root,'tools/graphics-v194/native-hq-manifest.json')));
const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
const bundle=fs.readFileSync(path.join(root,html.match(/src="\.\/(assets\/game\.hungp-[^"?]+)/)[1]),'utf8');
const extension=fs.readFileSync(path.join(root,'js/graphics-quality.extension.js'),'utf8');
assert.ok(bundle.includes(extension));
assert.ok(bundle.startsWith(fs.readFileSync(path.join(root,'assets/game.hungp-v178.js'),'utf8')),'Existing gameplay code must remain unchanged');
assert.equal(fs.readdirSync(path.join(root,'fx/pc-hq-v194')).length,Object.keys(manifest).length);
const metadata={};function visit(v){if(!v||typeof v!=='object')return;if(v.f&&v.w)metadata[v.f]=v;Object.values(v).forEach(visit)}
for(const name of ['complete-JFX.json','complete-JXST.json'])visit(JSON.parse(fs.readFileSync(path.join(root,'tools/graphics-v194',name))));
let calls=[],ready=true;const ctx={window:{},j:{clock:.73},N:{x:111,y:222},kp:12,sf:1.4,nf:image=>image.complete&&image.naturalWidth>0,R:{drawImage(...args){calls.push(args)}},z(file){const entry=Object.values(manifest).find(x=>x.f===file);return {f:file,complete:!entry||ready,naturalWidth:entry?entry.w*entry.n*entry.density:100,naturalHeight:entry?entry.h*entry.d*entry.density:100}}};
function fn(name,next){const i=bundle.indexOf('function '+name+'(');return bundle.slice(i,bundle.indexOf(next,i))}
vm.createContext(ctx);vm.runInContext(fn('Sf','function Cf('),ctx);vm.runInContext(fn('Lp','var Rp='),ctx);
const originalEffect=ctx.Sf,originalState=ctx.Lp;vm.runInContext(extension,ctx);
function near(a,b,message){assert.ok(Math.abs(a-b)<1e-8,`${message}: ${a} != ${b}`)}
const drawing={save(){},restore(){},drawImage(...args){calls.push(args)}};
let checks=0;
for(const [file,entry] of Object.entries(manifest)){
 assert.notEqual(file,'fx/m166_hit.webp');assert.ok(!file.includes('vli-pc-cai-bang-150-v247'));
 const bytes=fs.readFileSync(path.join(root,entry.f));assert.equal(crypto.createHash('sha256').update(bytes).digest('hex'),entry.sha256);
 assert.ok(bytes.length<25*1024*1024);
 const sprite={...metadata[file]},snapshot=JSON.stringify(sprite);
 for(let direction=0;direction<16;direction++)for(const t of [0,.071,.44,1.23]){
  calls=[];originalEffect(sprite,direction,t,111,222,true,.7,1.1,.9);const before=calls.pop();
  ctx.Sf(sprite,direction,t,111,222,true,.7,1.1,.9);const after=calls.pop();
  assert.equal(after[0].f,entry.f);
  for(let i=1;i<=4;i++)near(after[i],before[i]*entry.density,'source rectangle');
  for(let i=5;i<=8;i++)near(after[i],before[i],'world size and anchor');checks++;
 }
 calls=[];originalState(drawing,sprite,111,222,.8);const before=calls.pop();ctx.Lp(drawing,sprite,111,222,.8);const after=calls.pop();
 for(let i=5;i<=8;i++)near(after[i],before[i],'state anchor');
 ready=false;calls=[];ctx.Sf(sprite,0,0,111,222,true);assert.equal(calls.pop()[0].f,file,'loading failure keeps original');ready=true;
 assert.equal(JSON.stringify(sprite),snapshot,'no gameplay metadata mutation');
}
for(const file of report.protectedFiles)assert.equal(crypto.createHash('sha256').update(file.normalizeLineEndings?fs.readFileSync(path.join(root,file.path),'utf8').replace(/\r\n/g,'\n'):fs.readFileSync(path.join(root,file.path))).digest('hex'),file.sha256,file.path+' is protected');
assert.equal(report.factions.length,10);assert.ok(report.factions.every(f=>f.skills.length>0));
console.log(`PASS: ${Object.keys(manifest).length} high-density atlases, ${checks} frame/direction render checks; state anchors, load fallback, ten factions, file hashes and Long Chien preservation.`);
