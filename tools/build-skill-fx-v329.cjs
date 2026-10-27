const fs=require('fs'),cp=require('child_process'),file='assets/game.hungp-v294.js';let s=fs.readFileSync(file,'utf8').replace(/\r\n/g,'\n');
const start=s.indexOf('/* Advanced tier renderer v310 */'),end=s.indexOf('\n})();',start)+6;if(start<0||end<start)throw Error('Advanced renderer marker changed');
s=s.slice(0,start)+fs.readFileSync('js/advanced-renderer-v329.extension.js','utf8').replace(/\r\n/g,'\n').trimEnd()+s.slice(end);
cp.execFileSync(process.execPath,['--input-type=module','--check'],{input:s});fs.writeFileSync(file,s);
fs.writeFileSync('index.html',fs.readFileSync('index.html','utf8').replaceAll('20261027-v328','20261027-v329'));
fs.writeFileSync('version.json',JSON.stringify({version:'20261027-v329',message:'Có bản mới: tăng tốc Thiên Lôi Chấn Nhạc, 4 tia rồng góc 90°, 6 bổng Cái Bang 150 và thu nhỏ Long Chiến Vu Dã trên quái.'},null,2)+'\n');
