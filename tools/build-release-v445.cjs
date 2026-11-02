const fs=require('fs'),cp=require('child_process');
cp.execFileSync(process.execPath,['tools/build-release-v444.cjs'],{stdio:'inherit'});
const file='assets/game.hungp-v294.js';let code=fs.readFileSync(file,'utf8'),balance=fs.readFileSync('js/cast-balance-v437.extension.js','utf8').replace(/\r\n/g,'\n').trimEnd();
const start='/* v437: one complete cast has one shared damage budget per tier and learned rank. */',end=' if(window.R)window.R.dirty=true;\n})();',a=code.indexOf(start),b=code.indexOf(end,a);if(a<0||b<a)throw Error('cast-balance markers');code=code.slice(0,a)+balance+code.slice(b+end.length);code=code.replaceAll('20261102-v444','20261102-v445');fs.writeFileSync(file,code);
for(const file of ['index.html','js/priority-loading-v328.extension.js']){let s=fs.readFileSync(file,'utf8').replaceAll('20261102-v444','20261102-v445');if(file==='index.html'&&!s.includes('active-orange-v445.css'))s=s.replace('</head>','<link rel="stylesheet" href="./assets/active-orange-v445.css?v=20261102-v445">\n</head>');fs.writeFileSync(file,s);}
fs.writeFileSync('version.json',JSON.stringify({version:'20261102-v445',message:'Thời Thặng cấp 1: đầu rồng và cầu lửa trừ HP riêng; số nổi bám thân quái; trạng thái UI màu cam.'},null,2)+'\n');
console.log('v445 low-rank dragon contact, centered numbers and orange active states synchronized');
