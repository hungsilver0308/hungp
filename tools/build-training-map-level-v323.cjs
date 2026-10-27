const fs=require('fs'),cp=require('child_process');
const file='assets/game.hungp-v294.js';let s=fs.readFileSync(file,'utf8').replace(/\r\n/g,'\n');
const helper=fs.readFileSync('js/training-map-level-v323.extension.js','utf8').replace(/\r\n/g,'\n');
if(!s.includes('function __canAdvanceTraining323()')){
 const marker='I.push&&(I.stage++,I.maxStage=';
 if(s.split(marker).length!==2||s.split('function xl(){').length!==2)throw Error('Training progression marker changed');
 s=s.replace('function xl(){',helper+'\nfunction xl(){').replace(marker,'I.push&&__canAdvanceTraining323()&&(I.stage++,I.maxStage=');
}else if(!s.includes(helper))throw Error('Existing training guard differs');
cp.execFileSync(process.execPath,['--input-type=module','--check'],{input:s});fs.writeFileSync(file,s);
fs.writeFileSync('index.html',fs.readFileSync('index.html','utf8').replaceAll('20261027-v322','20261027-v323'));
fs.writeFileSync('version.json',JSON.stringify({version:'20261027-v323',message:'Có bản mới: tự chuyển map luyện công chỉ khi đủ cấp tối thiểu của map kế tiếp; chưa đủ cấp sẽ tiếp tục luyện ở map cũ.'},null,2)+'\n');
