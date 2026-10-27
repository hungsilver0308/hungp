const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
const src=fs.readFileSync('js/mobile-joystick-v324.extension.js','utf8').replace(/\r\n/g,'\n'),bundle=fs.readFileSync('assets/game.hungp-v294.js','utf8');assert(bundle.includes(src));assert(bundle.includes('touchJoy324:touch,ox:!touch&&s&&E_()?o.x:i,oy:!touch&&s&&E_()?o.y:a'));
let coarse=true,mouse=false,legacy=0,arcs=[],saves=0,restores=0;const ctx={window:{matchMedia:()=>({get matches(){return coarse}})},navigator:{userAgent:''},X:{},b_:45,Math,A_:()=>mouse,__legacyDrawJoystick324:()=>legacy++};vm.createContext(ctx);vm.runInContext(src,ctx);
const paint={save(){saves++},restore(){restores++},beginPath(){},arc(...a){arcs.push(a)},fill(){},stroke(){}};
for(const state of [{},{active:true},{active:true,touchJoy324:true},{active:false,touchJoy324:true,moved:true},{active:true,moved:true,touchJoy324:false}]){ctx.X=state;ctx.ev(paint);assert.equal(arcs.length,0)}
ctx.X={active:true,touchJoy324:true,moved:true,ox:80,oy:120,x:180,y:120};ctx.ev(paint);assert.equal(arcs.length,2);assert.equal(arcs[0][2],45);assert.equal(arcs[1][0],125);assert.equal(arcs[1][2],14);assert.equal(saves,restores);
arcs=[];mouse=true;ctx.ev(paint);assert.equal(arcs.length,0);mouse=false;coarse=false;ctx.ev(paint);assert.equal(legacy,1);assert.equal(arcs.length,0);
console.log('PASS v324: idle/tap/release/UI hidden; two-circle mobile drag, clamped thumb, canvas state restored and desktop renderer preserved');
