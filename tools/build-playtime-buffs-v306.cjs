const fs=require('fs');let s=fs.readFileSync('assets/game.hungp-v284.js','utf8');function replace(a,b){if(!s.includes(a))throw Error('Missing '+a.slice(0,100));s=s.replace(a,b)}
replace('bl(bc(n)*dc[e.cls].xp*i*pc().rew*2*(t?yy.xp:j.tower?hy:1))','bl(bc(n)*dc[e.cls].xp*i*pc().rew*2*(t?yy.xp:j.tower?hy:1)*(e.L>=1&&e.L<=10?2:1))');
replace('Qf(ai.animKey,Jd,drawn,50)','Qf(ai.animKey,Jd,drawn,50,ai.avatar,!!ai.mounted)');
replace('function Ss(e){let t=I&&I.buf&&I.buf[e];','function Ss(e){__buff306Sync();let t=I&&I.buf&&I.buf[e];');
replace('function Cs(e,t,n){if','function Cs(e,t,n){__buff306Sync();if');
replace('r[e]={p:s,until:(o?i.until:a)+n*6e4*t/s},j.dirty=!0','r[e]={p:s,until:(o?i.until:a)+n*6e4*t/s};if(e===`tt`||e===`luck`)r[e].remaining=r[e].until-a;j.dirty=!0');
replace('function Ts(){let e=','function Ts(){__buff306Sync();__buff306Daily();let e=');
replace('e.buf=fu(e.buf);for(let t of Object.keys(e.buf))','e.buf=fu(e.buf);__buff306Sync(e);for(let t of Object.keys(e.buf))');
replace('e.buf[t]={p:Math.min(t===`luck`?100:5,+n.p),until:+n.until}','e.buf[t]={p:Math.min(t===`luck`?100:5,+n.p),until:+n.until,...((t===`tt`||t===`luck`)?{remaining:n.remaining}:{})}');
replace('function __save278Now(){if','function __save278Now(){__buff306Sync();if');
replace('Cs(`tt`,.5,60),t=`+50% kinh nghiệm trong 60 phút`','Cs(`tt`,1,60),t=`x2 kinh nghiệm trong 60 phút chơi`');
replace('+50% kinh nghiệm chiến đấu trong 60 phút. Dùng thêm cộng dồn thời gian; thời gian tiếp tục trôi khi đóng game.','x2 kinh nghiệm chiến đấu trong 60 phút chơi. Dùng thêm cộng dồn thời gian; tạm dừng khi thoát game.');
replace('+20 may mắn trong 60 phút, tăng chất lượng dòng trang bị và thêm 10% tỉ lệ rơi trang bị. Dùng thêm cộng dồn thời gian.','+20 may mắn trong 60 phút chơi, tăng chất lượng dòng trang bị và thêm 10% tỉ lệ rơi trang bị. Cộng dồn thời gian; tạm dừng khi thoát game.');
let labels=fs.readFileSync('js/actor-label-anchor.extension.js','utf8').replace("version:'254'","version:'306'");fs.writeFileSync('js/actor-label-anchor.extension.js',labels);
s+='\n'+labels+'\n'+fs.readFileSync('js/playtime-buffs-v306.extension.js','utf8');fs.writeFileSync('assets/game.hungp-v285.js',s);
let html=fs.readFileSync('index.html','utf8').replace('game.hungp-v284.js?v=20261026-v305','game.hungp-v285.js?v=20261026-v306');fs.writeFileSync('index.html',html.replaceAll('20261026-v305','20261026-v306'));
require('child_process').execFileSync(process.execPath,['--input-type=module','--check'],{input:s});
