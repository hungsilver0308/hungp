const fs=require('fs'),cp=require('child_process');const file='assets/game.hungp-v294.js';let s=fs.readFileSync(file,'utf8').replace(/\r\n/g,'\n');
const helper=fs.readFileSync('js/mobile-joystick-v324.extension.js','utf8').replace(/\r\n/g,'\n');
if(!s.includes('function __mobileJoy324()')){
 const before='let[i,a]=e(t),o=F_(),s=!E_()||Math.hypot(i-o.x,a-o.y)<=b_*1.7;Object.assign(X,{active:!0,id:t.pointerId,fromJoy:s,ox:s&&E_()?o.x:i,oy:s&&E_()?o.y:a,x:i,y:a,moved:!1})';
 const after='let[i,a]=e(t),o=F_(),touch=t.pointerType===`touch`&&__mobileJoy324(),s=touch||!E_()||Math.hypot(i-o.x,a-o.y)<=b_*1.7;Object.assign(X,{active:!0,id:t.pointerId,fromJoy:s,touchJoy324:touch,ox:!touch&&s&&E_()?o.x:i,oy:!touch&&s&&E_()?o.y:a,x:i,y:a,moved:!1})';
 if(s.split(before).length!==2||s.split('function ev(e){').length!==2)throw Error('Joystick marker changed');
 s=s.replace(before,after).replace('function ev(e){',helper+'\nfunction __legacyDrawJoystick324(e){');
}else if(!s.includes(helper))throw Error('Existing joystick implementation differs');
cp.execFileSync(process.execPath,['--input-type=module','--check'],{input:s});fs.writeFileSync(file,s);
fs.writeFileSync('index.html',fs.readFileSync('index.html','utf8').replaceAll('20261027-v323','20261027-v324'));
fs.writeFileSync('version.json',JSON.stringify({version:'20261027-v324',message:'Có bản mới: joystick mobile đơn giản, chỉ hiện khi kéo tay để di chuyển và ẩn ngay khi thả tay.'},null,2)+'\n');
