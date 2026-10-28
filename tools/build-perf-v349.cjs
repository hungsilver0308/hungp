// v349 performance: per-frame work that allocated or queried the browser without need.
//  - input mode (mouse/joystick) detection: matchMedia result cached until resize/orientation change;
//  - gamepad polling only after the browser reports a connected gamepad;
//  - daily play-time key: Date/ISO string rebuilt once per day boundary instead of every tick;
//  - level-120 passive lookup without Object.values(...).find per call;
//  - Khinh Công effects: no save/restore when there is nothing to draw.
const fs=require('fs');
function patch(file,pairs){let s=fs.readFileSync(file,'utf8');for(const [a,b] of pairs){if(s.includes(b))continue;const n=s.split(a).length-1;if(n!==1)throw Error(file+': '+n+'x '+a.slice(0,80));s=s.replace(a,()=>b)}fs.writeFileSync(file,s)}
const day=['function __buff306Day(now=Date.now()){return new Date(now+7*3600000).toISOString().slice(0,10)}',
 'var __buff349Day={from:1,to:0,value:\'\'};function __buff306Day(now=Date.now()){const c=__buff349Day;if(now>=c.from&&now<c.to)return c.value;const local=now+7*3600000,start=local-local%86400000;c.from=start-7*3600000;c.to=c.from+86400000;c.value=new Date(local).toISOString().slice(0,10);return c.value}'];
const leap=['function __jxLeapEffects(ctx){const state=j.khinhCong;if(!state||j.quiet)return;ctx.save();',
 'function __jxLeapEffects(ctx){const state=j.khinhCong;if(!state||j.quiet||!state.ghosts.length&&!state.dust.length&&!state.particles.length)return;ctx.save();'];
const passive=['function advancedPassive310(){return Object.values(ADV310.skills).find(s=>s.tier===120&&s.f===I?.fac&&I.sk?.[s.id]>0)?.id||0}',
 'const __adv349Passives=Object.values(ADV310.skills).filter(s=>s.tier===120);function advancedPassive310(){const fac=I?.fac,sk=I?.sk;if(!fac||!sk)return 0;for(const s of __adv349Passives)if(s.f===fac&&sk[s.id]>0)return s.id;return 0}'];
const input=['(){if(window.matchMedia&&window.matchMedia(`(pointer: fine)`).matches)return`mouse`;let e=typeof navigator<`u`&&navigator.userAgent||``;return e&&!/Android|iPhone|iPad|iPod|Mobile/i.test(e)?`mouse`:`joy`}',
 '(){if(window.__input349)return window.__input349;let r;if(window.matchMedia&&window.matchMedia(`(pointer: fine)`).matches)r=`mouse`;else{let e=typeof navigator<`u`&&navigator.userAgent||``;r=e&&!/Android|iPhone|iPad|iPod|Mobile/i.test(e)?`mouse`:`joy`}if(!window.__input349Bound){window.__input349Bound=1;const reset=()=>{window.__input349=null};addEventListener(`resize`,reset);addEventListener(`orientationchange`,reset)}return window.__input349=r}'];
const pad=['(){let e=(navigator.getGamepads?Array.from(navigator.getGamepads()):[]).find(e=>e&&e.connected);',
 '(){if(!window.__pad349Bound){window.__pad349Bound=1;window.__pad349=0;addEventListener(`gamepadconnected`,()=>{window.__pad349++});addEventListener(`gamepaddisconnected`,()=>{window.__pad349=Math.max(0,window.__pad349-1)})}let e=window.__pad349>0&&navigator.getGamepads?Array.from(navigator.getGamepads()).find(e=>e&&e.connected):null;'];
patch('assets/game.hungp-v294.js',[day,leap,passive,input,pad]);
patch('js/playtime-buffs-v306.extension.js',[day]);patch('js/khinh-cong-v342.extension.js',[leap]);
require('child_process').execFileSync(process.execPath,['--input-type=module','--check'],{input:fs.readFileSync('assets/game.hungp-v294.js','utf8')});
console.log('perf v349 applied');
