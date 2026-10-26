const fs=require('fs'),path=require('path'),assert=require('assert/strict'),root=path.resolve(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8'),report=JSON.parse(read('tools/cleanup-v318.json'));
for(const f of report.removed){assert.ok(!fs.existsSync(path.join(root,f.p)),'Removed file remains: '+f.p);assert.ok(!f.p.startsWith('../'))}
assert.equal(report.removed.length,197);
const html=read('index.html'),gameModule=html.match(/src="\.\/([^"?]*game\.hungp[^"?]*\.js)/)?.[1];assert.ok(gameModule&&fs.existsSync(path.join(root,gameModule)));
const s=read('js/cai-bang-long-chien-fx.js');assert.ok(!s.includes('vli-pc-cai-bang-150-v247'));assert.ok(s.includes('centeredHead(event.s)'));
const data=JSON.parse(read('tools/skills-v310/data.json')),sprites=[];function walk(v){if(!v||typeof v!=='object')return;if(typeof v.f===\"string\")sprites.push(v.f);for(const c of Object.values(v))if(c&&typeof c==='object')walk(c)}walk(data.fx);for(const file of sprites){assert.ok(file.startsWith('fx/htz-v313/'));assert.ok(fs.existsSync(path.join(root,file)),file)}
console.log('PASS cleanup: 197 retired files absent; current module, centered head and native HTZ skill sprites preserved');
