const fs=require('fs'),cp=require('child_process'),file='assets/game.hungp-v294.js';let s=fs.readFileSync(file,'utf8').replace(/\r\n/g,'\n');
const old=fs.readFileSync('js/mobile-loading-v325.extension.js','utf8').replace(/\r\n/g,'\n'),next=fs.readFileSync('js/priority-loading-v328.extension.js','utf8').replace(/\r\n/g,'\n');
if(s.includes(old)){const [before,after]=s.split(old);s=before.replaceAll('__mobileLoad325()','__bootstrap328()')+next+after.replaceAll('__mobileLoad325()','__bootstrap328()');}else if(!s.includes(next))throw Error('Unexpected bootstrap source');
cp.execFileSync(process.execPath,['--input-type=module','--check'],{input:s});fs.writeFileSync(file,s);
fs.writeFileSync('index.html',fs.readFileSync('index.html','utf8').replaceAll('mobile-image-queue-v327.js','image-queue-v328.js').replaceAll('20261027-v327','20261027-v328'));
fs.writeFileSync('version.json',JSON.stringify({version:'20261027-v328',message:'Có bản mới: tối ưu tải ảnh trên PC, ưu tiên map và hoạt ảnh người chơi, giới hạn lượt tải ảnh phù hợp cấu hình.'},null,2)+'\n');
