const fs=require('fs'),cp=require('child_process'),file='assets/game.hungp-v294.js';let code=fs.readFileSync(file,'utf8').replace(/\r\n/g,'\n');
function once(before,after){if(code.includes(after))return;if(code.split(before).length!==2)throw Error('Expected one marker '+before.slice(0,90));code=code.replace(before,after)}
function read(file){return fs.readFileSync(file,'utf8').replace(/\r\n/g,'\n')}
let renderer=read('js/advanced-renderer-v330.extension.js');
function renderOnce(before,after){if(renderer.includes(after))return;if(renderer.split(before).length!==2)throw Error('Renderer marker '+before.slice(0,90));renderer=renderer.replace(before,after)}
renderOnce('if(depth>5||active.size>=240)return;', 'if(depth>5||active.size>=240&&!cast?.group339)return;');
renderOnce('const still=Math.hypot(end.x-start.x,end.y-start.y)<.01;', 'const group339=cast?.group339;let length339=Math.hypot(end.x-start.x,end.y-start.y);if(group339?.nodes.has(id)&&length339>.01){end={x:start.x+(end.x-start.x)/length339*group339.range,y:start.y+(end.y-start.y)/length339*group339.range};}const still=Math.hypot(end.x-start.x,end.y-start.y)<.01;');
renderOnce("const event=push({k:'adv310-flight'", "const ray339=registerForward339(group339,id,start,end,life,delay+wait,meta,ff(end.x-start.x,end.y-start.y));const event=push({k:'adv310-flight'");
renderOnce('});if(id===1073&&pierce?.rays?.[rayIndex])pierce.rays[rayIndex].visual=event;if(id===1073&&rayIndex===0&&pierce?.primaryRay)pierce.primaryRay.visual=event;', '});if(ray339)ray339.visual=event;');
const start=renderer.indexOf(' // One combat group owns all '),end=renderer.indexOf(' function minimumFPS330(){',start);if(start<0||end<start)throw Error('Piercing helper missing');renderer=renderer.slice(0,start)+read('js/advanced-pierce-v342.inc.js')+'\n'+renderer.slice(end);
const strikeStart=renderer.indexOf(' Zc=function(skill,targets,'),strikeEnd=renderer.indexOf('\n tc=function(',strikeStart);if(strikeStart<0||strikeEnd<strikeStart)throw Error('Advanced strike marker');
renderer=renderer.slice(0,strikeStart)+` Zc=function(skill,targets,primary=targets?.[0]){if(advancedSkill310(skill?.id)?.tier!==150)return oldStrike.apply(this,arguments);if(!primary||primary.isPlayer||j.quiet||!forwardNodes339(Number(skill.id)).size)return oldStrike.apply(this,arguments);const previous=cast,group=forwardGroup339(N,skill);group.attack.strikes=1;cast={id:skill.id,emitted:false,group339:group,pierce:skill.id===1073?group:null};thoiFlights330.add(group);try{return vf(N,primary,skill)}finally{cast=previous}};`+renderer.slice(strikeEnd);
renderOnce("performanceVersion:'333'", "performanceVersion:'342'");
renderOnce('thoiThangPiercing:true}', 'thoiThangPiercing:true,forwardTier150Piercing:true}');
renderOnce('source:\'play.htz.vn\',data:ADV310', 'piercingSkills:()=>Object.values(ADV310.skills).filter(s=>s.tier===150&&s.enemy&&forwardNodes339(s.id).size).map(s=>s.id),source:\'play.htz.vn\',data:ADV310');
const a=code.indexOf('/* Advanced tier renderer v310 */'),b=code.indexOf('\n})();',a)+6;if(a<0||b<a)throw Error('Embedded renderer missing');code=code.slice(0,a)+renderer.trimEnd()+code.slice(b);fs.writeFileSync('js/advanced-renderer-v330.extension.js',renderer);
if(!code.includes('function __auto341Clear('))throw Error('Expected current v341 navigation');
once('inset=attack.melee?10:50;', 'inset=attack.melee?10:100;');
once('reach-(attack?.melee?0:50)', 'reach-(attack?.melee?0:100)');
once('!e&&!i.melee?50-1e-6:', '!e&&!i.melee?100-1e-6:');
once("version:'341',rangedInset:50", "version:'342',rangedInset:100");
if(!code.includes('const __jxLeapConfig='))once('function ul(e){',read('js/khinh-cong-v342.extension.js')+'\nfunction ul(e){');
else{const a=code.indexOf('const __jxLeapConfig='),b=code.indexOf('function ul(e){',a);code=code.slice(0,a)+read('js/khinh-cong-v342.extension.js').trimStart()+'\n'+code.slice(b);}
once('function ul(e){an(),', 'function ul(e){an(),__jxLeapTick(e),');
once('T_()&&z_(e);let n=ja(e);', 'T_()&&z_(e);let n=__jxLeapFlying()?false:ja(e);');
once("if(typeof __manual296Step==='function'&&__manual296Step(e)){}", "if(__jxLeapFlying()){}else if(typeof __manual296Step==='function'&&__manual296Step(e)){}");
once('function z_(e){let[t,n]=R_();', 'function z_(e){if(__jxLeapFlying())return true;let[t,n]=R_();');
once('if(t===`m`){X.keys[t]=!1,', "if(t===' '){X.keys[t]=false;e.preventDefault();__jxLeapStart();return}if(t===`m`){X.keys[t]=!1;");
once('i(o(`#bRide`),M_)', 'i(o(`#bKhinhCong`),()=>__jxLeapStart()),i(o(`#bRide`),M_)');
once('function el(e=!1,manualTarget296=null){', 'function el(e=!1,manualTarget296=null){if(__jxLeapFlying())return .05;');
once('_f(t);let s=1,', '_f(t);__jxLeapEffects(t);let s=1,');
if(!code.includes('u=Kf(t,N,()=>__jxLeapHero339(')){const hs=code.indexOf('u=Kf(t,N,()=>'),he=code.indexOf(');typeof jp==',hs);if(hs<0||he<hs)throw Error('Hero renderer marker');const expr=code.slice(hs+'u=Kf(t,N,()=>'.length,he);code=code.slice(0,hs)+'u=Kf(t,N,()=>__jxLeapHero339(t,()=>'+expr+'))'+code.slice(he+1);}
once('return N.y-headHeight(anim,scale,drawn,fallback,avatar,mounted)-GAP', 'return N.y-(N.z||0)-headHeight(anim,scale,drawn,fallback,avatar,mounted)-GAP');
once(')+e.n,j.mana=Math.min(j.P.mana,j.mana+p*j.P.damage2mana/100)', ')+e.n,p=__jxLeapReduce(p),j.mana=Math.min(j.P.mana,j.mana+p*j.P.damage2mana/100)');
once('j.lastHit=`Tuyệt chiêu của `+e.n,j.life-=Math.max(1,r)', 'j.lastHit=`Tuyệt chiêu của `+e.n,r=__jxLeapReduce(Math.max(1,r)),j.life-=r');
cp.execFileSync(process.execPath,['--input-type=module','--check'],{input:code});fs.writeFileSync(file,code);
let html=read('index.html').replaceAll('20261027-v338','20261028-v342').replaceAll('20261028-v341','20261028-v342');if(!html.includes('khinh-cong-art-v342.js'))html=html.replace('<script type="module"','<script defer src="./js/khinh-cong-art-v342.js?v=20261028-v342"></script>\n<script type="module"');
if(!html.includes('utility-actions-v342.css'))html=html.replace('</head>','<link rel="stylesheet" href="./assets/utility-actions-v342.css?v=20261028-v342">\n</head>');
if(!html.includes('id="bKhinhCong"'))html=html.replace('      <button class="pbtn ride"','      <button class="pbtn khinh-cong" id="bKhinhCong" type="button" aria-label="Khinh công"><div class="cd"></div><span>Khinh công</span><b class="charges">●●●</b><small class="timer">Space</small></button>\n      <button class="pbtn ride"');fs.writeFileSync('index.html',html);
fs.writeFileSync('version.json',JSON.stringify({version:'20261028-v342',message:'Có bản mới: chiêu 150 bay xuyên quái, Auto tầm xa áp sát thêm 100px, thêm khinh công và đồng bộ ba nút tiện ích.'},null,2)+'\n');
