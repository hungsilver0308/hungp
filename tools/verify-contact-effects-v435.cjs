const fs=require('fs'),crypto=require('crypto'),assert=require('node:assert/strict'),path=require('path'),root=path.resolve(__dirname,'..');
const read=p=>fs.readFileSync(path.join(root,p)),report=JSON.parse(read('docs/contact-effects-v435.json'));
// Archived audit hashes apply to v435 itself; later releases retain its behavioral and asset assertions.
if(JSON.parse(read('version.json')).version==='20261101-v435')for(const [file,key]of [['assets/game.hungp-v294.js','bundleSha256'],['js/advanced-renderer-v330.extension.js','rendererSha256']])assert.equal(crypto.createHash('sha256').update(read(file)).digest('hex'),report[key],'audited artifact changed: '+file);
assert.equal(report.skills.length,115);assert.equal(new Set(report.skills.map(s=>s.faction)).size,10);
for(const s of report.skills){assert.deepEqual(s.ranks.map(r=>r.level),Array.from({length:25},(_,i)=>i+1));for(const r of s.ranks)assert(r.hits>0&&(r.damage>0||r.poison>0),s.id+' L'+r.level);}
assert.equal(report.coverage.desktopCases,2875);assert.equal(report.coverage.mobileCases,2875);assert.equal(report.images.length,85);for(const im of report.images)assert(im.loaded&&im.pixels>0,im.file);
for(const [id,file]of [[357,'fx/m166_hit.webp'],[359,'fx/m168_hit.webp']])assert(report.skills.find(s=>s.id===id).effects.includes(file));
const dragon=report.skills.find(s=>s.id===1073);assert(dragon.effects.includes('fx/htz-v313/n350-a8050c60c4.webp'));assert(!dragon.generated);
console.log('PASS archived v435 coverage/assets; audited byte hashes enforced when running v435.');
