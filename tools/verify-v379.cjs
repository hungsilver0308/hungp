// v379: maps open by level as well as by bosses; entering a map puts the player in the open middle of the walkable ground.
const fs=require('fs'),assert=require('node:assert/strict'),vm=require('vm');
global.window={};require('../js/nav-v278.js');const J=window.JMO_V278;
const bundle=fs.readFileSync('assets/game.hungp-v294.js','utf8'),part=(a,b)=>bundle.slice(bundle.indexOf(a),bundle.indexOf(b,bundle.indexOf(a)+a.length));
assert(bundle.includes('function hg(){__lvOpen380(!1);')&&bundle.includes('if(e=u(e,1,__lvOpen380(!1)),')&&bundle.includes('i=Math.max(I.maxStage,I.lvOpen380||1)>=r;')&&bundle.includes('typeof Rk==`function`&&Rk(),__lvOpen380(!0)}'),'level opens maps');
assert(bundle.includes('if(enemy.cls==="boss"&&!enemy.goldBoss)continue;')&&!bundle.includes('caster.avatar&&t&&(t.cls'),'v641: AI skips trùm cam (stage boss) but may fight Trùm Hoàng Kim');
{const ctx={I:{fac:1,lvl:55,maxStage:3},j:{},ot:10,ct:200,nt:[{n:'A',lo:1},{n:'B',lo:20},{n:'C',lo:50},{n:'D',lo:60}],y:s=>s,said:[]};ctx.G=m=>ctx.said.push(m);vm.createContext(ctx);
 const src=bundle.slice(bundle.indexOf('function __lvOpen380('),bundle.indexOf('function hg(){'));vm.runInContext(src+';__lvOpen380(true)',ctx);
 assert.equal(ctx.I.lvOpen380,21,'level 55 opens zone C');assert.equal(ctx.I.maxStage,3,'boss progress unchanged (no automatic move)');assert.equal(ctx.said.length,1);assert.equal(vm.runInContext('I.maxStage=40;__lvOpen380(true)',ctx),40,'travel limit is the higher of both')}
assert(!/\[N\.x,N\.y\]=kt\(D\.w\/2,D\.h\/2\)/.test(bundle),'every map entry uses the open spawn');
const c={window,atob:s=>Buffer.from(s,'base64').toString('binary'),Math,Ht:{key:0},D:{w:3584,h:3584,pad:20},u:(v,a,b)=>Math.max(a,Math.min(b,v))};vm.createContext(c);
vm.runInContext(part('function __nav278Decode(','function Wt(')+part('function __clear379(','window.VLI_NAV=')+part('var Gt=','var sn=')+';var Ot=(e,t)=>[u(e,D.pad,D.w-D.pad),u(t,D.pad+30,D.h-D.pad)],kt=(e,t)=>{let n=Ot(e,t);return Ht!==void 0&&Ht.g?Yt(n[0],n[1]):n};',c);c.qt=3;
let n=0,full=0,low=[];
for(const id of Object.keys(J)){const v=J[id];if(!v.native)continue;const g=c.__nav278Decode(v);c.Ht.g=g;c.Ht.key=id;c.D.w=v.w;c.D.h=v.h;const d=c.__clear379(g);let maxc=0;for(let k=0;k<d.length;k++)if(g.ok[k]&&d[k]>maxc)maxc=d[k];
 for(const [x,y] of [[v.w/2,v.h/2],[60,60],[v.w-60,v.h-60],[v.w*.3,v.h*.7]]){const [sx,sy]=c.__spawn379(x,y),k=Math.floor(sy/g.ch)*g.gw+Math.floor(sx/g.cw);
  assert(g.ok[k],'spawn on walkable ground '+id);if(d[k]<Math.min(3,maxc))low.push(id+':'+d[k]);if(d[k]>=12.5||d[k]>=maxc-.01)full++;n++}}
assert(!low.length,'spawn clearance '+low.join(' '));assert(full/n>.9,'100 px clearance where the map has it: '+full+'/'+n);
console.log('PASS v379/v381: maps open by level; '+n+' map entries on open ground, '+full+' with 100 px clearance (or the most open spot)');
