const fs=require('fs'),cp=require('child_process');
cp.execFileSync(process.execPath,['tools/build-release-v446.cjs'],{stdio:'inherit'});
for(const p of ['assets/game.hungp-v294.js','index.html','js/priority-loading-v328.extension.js'])fs.writeFileSync(p,fs.readFileSync(p,'utf8').replaceAll('20261102-v446','20261102-v447'));
fs.writeFileSync('version.json',JSON.stringify({version:'20261102-v447',message:'Phi Long Tại Thiên và Long Chiến Vu Dã: hai nguồn sát thương riêng, số HP lệch dọc rõ hơn trên thân quái.'},null,2)+'\n');
