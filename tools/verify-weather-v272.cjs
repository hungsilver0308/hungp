const fs=require('fs');
const vm=require('vm');
const assert=require('node:assert/strict');
const game=fs.readFileSync('assets/game.hungp-v272.js','utf8');
const weatherSource=fs.readFileSync('js/weather-v272.js','utf8');
const mapsSource=fs.readFileSync('js/weather-maps-v271.js','utf8');
function classes(...initial){const values=new Set(initial);return {contains:k=>values.has(k),toggle(k,on){if(on===undefined)on=!values.has(k);on?values.add(k):values.delete(k);return on;},remove:k=>values.delete(k)};}
const buttons=['log','char','skill','inv','more'].map(t=>({dataset:{t},textContent:t,classList:classes(),attrs:{},setAttribute(k,v){this.attrs[k]=v;},removeAttribute(k){delete this.attrs[k];}}));
const panels=['log','char','skill','inv','more','auto'].map(t=>({id:'t-'+t,classList:classes()}));
const body={classList:classes()};let mobile=false,options={compact:false};
const document={body,documentElement:{style:{setProperty(){}}},querySelectorAll(q){if(q.startsWith('#tabs'))return buttons;if(q==='.tab.tab-entering')return [];return panels;},querySelector(q){return buttons.find(b=>q.includes('"'+b.dataset.t+'"'));},getElementById(){return null;}};
const ui=vm.createContext({document,window:{matchMedia:()=>({matches:true})},performance:{now:()=>0},Ak:[1,1,1,1],Nk:()=>options,Ef:()=>mobile,Y(){},I:{fac:'gaibang'},clearTimeout(){},setTimeout(){return 0;}});
const extract=(from,to)=>game.slice(game.indexOf(from),game.indexOf(to,game.indexOf(from)));
vm.runInContext('var Lm="log",iA=false,aA=false,zm=null,oA=()=>Ef();'+extract('function sA(){','function lA(){')+extract('function t_(','function Y(){')+extract('function Pk(){','function Fk('),ui);
function active(expected){assert.deepEqual(buttons.filter(b=>b.classList.contains('on')).map(b=>b.dataset.t),expected);for(const b of buttons)assert.equal(b.attrs['aria-pressed'],String(expected.includes(b.dataset.t)));}
ui.sA();active(['log']);
options.compact=true;ui.Pk();active([]);
ui.t_('char');active([]); // programmatic tab changes must not relight a hidden panel
options.compact=false;ui.Pk();ui.t_('skill');active(['skill']);
mobile=true;ui.sA();active([]); // rotate into the initially closed landscape panel
ui.t_('char');active(['char']);ui.cA(false);active([]);
ui.t_('inv');active(['inv']);options.compact=true;ui.Pk();active([]);
options.compact=false;ui.Pk();active(['inv']);
body.classList.toggle('sv',true);ui.sA();active([]);
body.classList.toggle('sv',false);mobile=false;ui.sA();active(['inv']);
console.log('PASS panel visibility: desktop, compact, programmatic tabs, mobile landscape, close/reopen, rotation and special mode');

let clock=0,scene={id:2},opts={saver:false},profile={mobile:false,superFrames:false};
const metrics={gradients:0,arcs:0,lines:0,images:0,saves:0,lightning:0};
function context(canvas){return {canvas,save(){metrics.saves++;},restore(){metrics.saves--;},setTransform(){},clearRect(){},fillRect(){if(typeof this.fillStyle==='string'&&this.fillStyle.startsWith('rgba(220,232,255,'))metrics.lightning++;},beginPath(){},moveTo(){},lineTo(){metrics.lines++;},arc(){metrics.arcs++;},fill(){},stroke(){},drawImage(){metrics.images++;},createLinearGradient(){return {addColorStop(){}};},createRadialGradient(){metrics.gradients++;return {addColorStop(){}};}};}
const arena={width:1000,height:600};const ctx=context(arena);
let resize=()=>{};
const ws={window:{innerWidth:1000,matchMedia:()=>({matches:false}),addEventListener(type,fn){if(type==='resize')resize=fn;}},location:{search:''},URLSearchParams,performance:{now:()=>clock},document:{createElement(){const cv={width:0,height:0};cv.getContext=()=>context(cv);return cv;}},Math:Object.create(Math)};
ws.Math.random=()=>.1;
const weather=vm.createContext(ws);vm.runInContext(mapsSource,weather);vm.runInContext(weatherSource,weather);
const fx=ws.window.VLI_WEATHER;
fx.install({scene:()=>scene&&({...scene,w:5000,h:5000}),frame:()=>({view:{w:1000,h:600},hero:{x:500,y:350},camera:{x:0,y:0},dpr:1}),image:()=>({naturalWidth:512,naturalHeight:512}),imageReady:()=>true,options:()=>opts});
fx.draw(ctx);assert.equal(fx.status().kind,'clear');assert.equal(fx.status().next,12000);
clock=12000;fx.draw(ctx);assert.equal(fx.status().kind,'snow');assert.equal(fx.status().end-clock,46000);assert.equal(fx.status().next-fx.status().end,36000);
clock=17000;fx.draw(ctx);assert.ok(metrics.arcs>0);
clock=59000;const before=metrics.arcs;fx.draw(ctx);assert.equal(metrics.arcs,before); // clear gap after fade-out
scene={id:3};fx.draw(ctx);assert.equal(fx.status().kind,'clear');assert.equal(fx.status().next,71000);
scene={id:2};assert.equal(fx.status().next,94000); // map keeps its original schedule
fx.force('rain');fx.draw(ctx);assert.equal(fx.status().kind,'rain');assert.ok(metrics.lines>0);
scene={id:131};fx.draw(ctx);assert.equal(fx.status().kind,'snow'); // snow-only climate coerces rain
scene={id:195};fx.force('snow');fx.draw(ctx);assert.equal(fx.status().kind,'rain'); // warm climate coerces snow
scene={id:4};const particles=metrics.arcs+metrics.lines,images=metrics.images;fx.draw(ctx);assert.equal(metrics.arcs+metrics.lines,particles);assert.ok(metrics.images>images);assert.equal(fx.status().indoor,true);assert.equal(fx.status().kind,'dark');
for(const kind of ['rain','snow','storm','dark']){fx.force(kind);fx.draw(ctx);assert.equal(fx.status().kind,'dark');assert.equal(metrics.arcs+metrics.lines,particles);}
scene={id:'unknown'};fx.force('dark');fx.draw(ctx);assert.equal(fx.status().kind,'dark');assert.equal(fx.status().precipitationAllowed,false);
scene={id:2,indoor:true};fx.force('rain');fx.draw(ctx);assert.equal(fx.status().kind,'dark');assert.equal(metrics.arcs+metrics.lines,particles);
scene={id:'tongkim',climateId:44};fx.force('snow');fx.draw(ctx);assert.equal(fx.status().kind,'snow');
// Indoor auto events can be dark; no precipitation is selected.
scene={id:42};fx.force(null);clock=0;fx.draw(ctx);clock=12000;fx.draw(ctx);assert.equal(fx.status().kind,'dark');clock=17000;fx.draw(ctx);
scene={id:2};fx.force('dark');fx.draw(ctx);const gradients=metrics.gradients;fx.draw(ctx);assert.equal(metrics.gradients,gradients);assert.ok(metrics.images>0);assert.equal(metrics.saves,0);
opts.saver=true;fx.force('rain');const lines=metrics.lines;fx.draw(ctx);assert.equal(metrics.lines,lines);
opts.saver=false;ws.window.innerWidth=400;resize();fx.draw(ctx);assert.ok(metrics.lines>lines);assert.equal(metrics.saves,0);
assert.equal(fx.drawGround,undefined);assert.equal(ws.window.VLI_WEATHER_CLOUD_MASKS,undefined);
assert.ok(!weatherSource.includes('clouds-world59'));assert.ok(!game.includes('VLI_WEATHER?.drawGround'));
scene={id:2};clock=18050;fx.force('storm');fx.draw(ctx);assert.equal(metrics.lightning,1);
clock=18150;fx.draw(ctx);assert.equal(metrics.lightning,1);
clock=18290;fx.draw(ctx);assert.equal(metrics.lightning,2);
clock=18400;fx.draw(ctx);assert.equal(metrics.lightning,2);
clock=18050;fx.force('dark');fx.draw(ctx);assert.equal(metrics.lightning,2);
opts.saver=true;fx.force('storm');fx.draw(ctx);assert.equal(metrics.lightning,2);opts.saver=false;
fx.force(null);fx.draw(ctx);assert.equal(fx.status().mode,'auto');assert.equal(fx.status().kind,'clear');
scene=null;fx.draw(ctx);assert.equal(fx.status().scene,null);
assert.ok(game.includes('window.VLI_WEATHER?.draw(t),typeof ev==`function`&&ev(t),Hf(t)'));
console.log('PASS weather: reference timing, climate, indoor exclusion, rain/snow, night cache, mobile/saver, double lightning pulse, no cloud images, reset and HUD layers');

const bridge=game.slice(game.lastIndexOf('window.VLI_WEATHER.install('));
let j={},I={fac:'gaibang'},Ht={key:2},a={town:{id:37}},D={w:100,h:100},survival={on:false},installed;
vm.runInNewContext(bridge,{window:{VLI_WEATHER:{install:b=>installed=b}},j,I,Ht,a,D,$:survival});
assert.equal(installed.scene().id,2);
for(const key of ['tower','dg','tyvo']){j[key]=key==='dg'?{kind:'dg',id:1}:{id:1};assert.equal(installed.scene().indoor,true);delete j[key];}
j.tk={};assert.equal(installed.scene().climateId,44);delete j.tk;
survival.on=true;survival.zone={id:322};assert.equal(installed.scene().id,322);
assert.equal((game.match(/window\.VLI_WEATHER\?\.draw\(t\)/g)||[]).length,2);
console.log('PASS night in caves/unknown maps/instances/survival; precipitation only outdoors');
