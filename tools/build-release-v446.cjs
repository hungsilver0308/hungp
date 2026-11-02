const fs=require('fs'),cp=require('child_process');
cp.execFileSync(process.execPath,['tools/build-release-v445.cjs'],{stdio:'inherit'});
for(const file of ['assets/game.hungp-v294.js','index.html','js/priority-loading-v328.extension.js']){let s=fs.readFileSync(file,'utf8').replaceAll('20261102-v445','20261102-v446');if(file==='index.html'){s=s.replace(/^.*<link[^\n]+(?:black-ui-v444|active-orange-v445)\.css[^\n]*\n/gm,'');if(!s.includes('panel-black-v446.css'))s=s.replace('</head>','<link rel="stylesheet" href="./assets/panel-black-v446.css?v=20261102-v446">\n</head>');}fs.writeFileSync(file,s);}
fs.writeFileSync('version.json',JSON.stringify({version:'20261102-v446',message:'Số sát thương theo vị trí Thiên Hạ Vô Cẩu; vòng lửa có số riêng; UI v399 với nền panel và thanh bar đen.'},null,2)+'\n');
console.log('v446 native-anchor HP numbers, independent fire-ring number and v399 UI synchronized');
