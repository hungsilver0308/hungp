const fs=require('fs'),cp=require('child_process');let s=fs.readFileSync('assets/game.hungp-v293.js','utf8').replace(/\r\n/g,'\n');
function replace(a,b){if(s.split(a).length!==2)throw Error('Marker '+a.slice(0,100));s=s.replace(a,b)}
const start=s.indexOf('function __manual296Visible('),end=s.indexOf('(()=>{\n let installed298=',start);if(start<0||end<start)throw Error('Manual block');s=s.slice(0,start)+fs.readFileSync('js/manual-cast-v322.extension.js','utf8').replace(/\r\n/g,'\n')+'\n'+s.slice(end);
replace('return f.unshift(r),N.face=', 'return f.unshift(r),j.castSerial322=(j.castSerial322||0)+1,N.face=');
replace('(r.homeX!==void 0&&!T_()?Math.min(i.rad,Hs.leash*.75):i.rad)', '(r.homeX!==void 0&&!e&&!T_()?Math.min(i.rad,Hs.leash*.75):i.rad)');
replace('(T_()||I.autoAtk===!1)&&!$.on&&!j.town&&__manual296Queue(t)', '!$.on&&!j.town&&__manual296Queue(t)');
replace('function B_(e){j.manualCast296=null;', 'function B_(e){');replace('function V_(){j.manualCast296=null;', 'function V_(){');
replace('let r=150*(j.P?j.P.speed:1)*e;X.target&&', "__manual322Cancel('movement');let r=150*(j.P?j.P.speed:1)*e;X.target&&");
replace('else if(I.autoAtk!==!1&&(!n||!j.pickTarget))', 'else if(!j.manualMove322&&I.autoAtk!==!1&&(!n||!j.pickTarget))');
fs.writeFileSync('assets/game.hungp-v294.js',s);cp.execFileSync(process.execPath,['--input-type=module','--check'],{input:s});fs.writeFileSync('index.html',fs.readFileSync('index.html','utf8').replaceAll('game.hungp-v293.js','game.hungp-v294.js').replaceAll('20261027-v321','20261027-v322'));
fs.writeFileSync('version.json',JSON.stringify({version:'20261027-v322',message:'Có bản mới: bấm chiêu thủ công một lần, tự tiến gần và giữ lệnh đến khi xuất chiêu; sửa cả skill 150.'},null,2)+'\n');
