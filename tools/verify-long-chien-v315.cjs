const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert/strict'),root=path.resolve(__dirname,'..');
const file=process.argv[2]||path.join(root,'js/cai-bang-long-chien-fx.js'),source=fs.readFileSync(file,'utf8');
const cast={f:'fx/htz-v313/70d46004.webp',n:26,ms:35},fly={f:'fx/htz-v313/377228dc.webp',n:1,ms:55,rects:Array.from({length:16},()=>[0,0,192,164,99,101]).flat()},draws=[],ctx={save(){},translate(){},scale(){},rotate(){},restore(){}};
let warm=true,fallback=0,oldSteps=0,oldDraws=0;
const window={H:{x:100,y:100},R:{fx:[],txt:[],quiet:false},VLI_AI_CAST_OVERLAY:{draw(){}},CX:ctx,VLI_ADVANCED_SKILLS:{data:{fx:{f:{1073:{pre:'pre',c:'335'}},c:{pre:cast},m:{335:{fly}}}},drawSprite(...args){draws.push(args);return true}},VLI_MONSTER_HQ:{residentImage(){return warm?{}:null}},skillFx(){for(let n=0;n<4;n++)window.R.fx.push({originalDragon:n});return 'native'},skillEventFx(){fallback++;return 'fallback'},stepFx(){oldSteps++;return 'originalStep'},drawFx(){oldDraws++;return 'originalDraw'},addText(x,y,t,color,size){this.R.txt.push({x,y,t,color,size})},setInterval(){throw Error('Failed to install')}};
vm.runInNewContext(source,{window,console,Date,Number,Math,Image:function(){}});
assert.equal(window.skillFx(window.H,{x:200,y:100},{id:357}),'native');assert.equal(window.R.fx.length,4);
window.skillEventFx({x:200,y:100},{id:357},null,window.H);assert.equal(window.R.fx.length,6);
const [ring,head]=window.R.fx.slice(4);assert.equal(ring.s,cast);assert.equal(head.s,fly);assert.equal(ring.x,200);assert.equal(ring.y,100);assert.equal(head.flipX,false);assert.equal(ring.k,'boom');assert.equal(head.k,'mis');for(const key of ['x1','y1','x2','y2'])assert.ok(Number.isFinite(head[key]),'Missing projectile coordinates '+key);
warm=false;assert.equal(window.stepFx(head,.5),true);assert.equal(head.t,0);warm=true;assert.equal(window.stepFx(head,.2),true);window.drawFx(head);window.VLI_AI_CAST_OVERLAY.draw();assert.equal(draws[0][0].f,fly.f);assert.equal(draws[0][0].rects[12*6+4],96);assert.equal(draws[0][0].rects[12*6+5],82);assert.equal(fly.rects[12*6+4],99);assert.equal(fly.rects[12*6+5],101);assert.equal(window.stepFx(head,1),false);
assert.equal(window.stepFx(ring,.2),true);window.drawFx(ring);assert.equal(draws[1][0],cast);assert.equal(window.stepFx(ring,1),false);
assert.equal(window.stepFx({},.1),'originalStep');assert.equal(window.drawFx({}),'originalDraw');assert.equal(oldSteps,1);assert.equal(oldDraws,1);
window.R.fx=[];window.skillEventFx({x:50,y:100},{id:357},null,window.H);assert.equal(window.R.fx[1].flipX,true);
window.skillEventFx({x:50,y:100},{id:1});window.VLI_LONG_CHIEN_FX.setEnabled(false);window.skillEventFx({x:50,y:100},{id:357});assert.equal(fallback,2);
window.VLI_LONG_CHIEN_FX.setEnabled(true);window.R.fx=[];window.skillEventFx({x:200,y:100},{id:357},null,window.H);const delayed=window.R.fx[1];delayed.t=-.4;assert.equal(window.stepFx(delayed,.25),true);assert.equal(window.drawFx(delayed),false);assert.equal(window.stepFx(delayed,.2),true);assert.equal(window.drawFx(delayed),true);window.VLI_AI_CAST_OVERLAY.draw();
assert.ok(!source.includes('makeGoldSprite'));assert.ok(!source.includes('vli-pc-cai-bang-150-v247'));
// Names are emitted on the head's first visible draw, once per proc group.
assert.equal(window.R.txt.filter(t=>t.t==='Long Chiến Vu Dã').length,1);
window.skillFx(window.H,{x:200,y:100},{id:357});window.R.fx=[];
window.skillEventFx({x:200,y:100},{id:357},null,window.H);window.skillEventFx({x:210,y:100},{id:357},null,window.H);
const heads=window.R.fx.filter(e=>e.k==='mis');const count=window.R.txt.length;for(const e of heads){window.stepFx(e,.1);window.drawFx(e)}assert.equal(window.R.txt.length,count);window.VLI_AI_CAST_OVERLAY.draw();assert.equal(window.R.txt.length,count+1);window.VLI_AI_CAST_OVERLAY.draw();assert.equal(window.R.txt.length,count+1);
// A full text budget does not hide the skill name or grow the list.
window.R.txt=[{t:'damage'},{t:'damage'}];window.addText=()=>{};
window.skillFx(window.H,{x:200,y:100},{id:357});window.R.fx=[];window.skillEventFx({x:200,y:100},{id:357},null,window.H);const h=window.R.fx[1];window.stepFx(h,.1);window.drawFx(h);window.VLI_AI_CAST_OVERLAY.draw();assert.equal(window.R.txt.length,2);assert.equal(window.R.txt[1].t,'Long Chiến Vu Dã');
console.log('PASS: native 1073 sprite identity, four parent dragons, target-ground cast, mirrored rising head, cold-image wait, cleanup and unrelated FX preserved');
