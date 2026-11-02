const fs=require('fs'),cp=require('child_process');
cp.execFileSync(process.execPath,['tools/build-release-v446.cjs'],{stdio:'inherit'});
for(const p of ['assets/game.hungp-v294.js','index.html','js/priority-loading-v328.extension.js'])fs.writeFileSync(p,fs.readFileSync(p,'utf8').replaceAll('20261102-v446','20261102-v448').replaceAll('20261102-v447','20261102-v448'));
fs.writeFileSync('version.json',JSON.stringify({version:'20261102-v448',message:'Số sát thương Long Chiến Vu Dã hiện ngay khi đầu rồng bay lên; giữ khoảng cách số HP như v446.'},null,2)+'\n');
