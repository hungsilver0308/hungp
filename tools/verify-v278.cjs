// v278 regression checks (no browser): navigation data, scenery layers, runtime patches, weather.
const fs=require('fs'),path=require('path'),assert=require('assert'),vm=require('vm');
const root=path.resolve(__dirname,'..'),read=f=>fs.readFileSync(path.join(root,f),'utf8');
const index=read('index.html'),modulePath=index.match(/src="\.\/([^"?]*game\.hungp[^"?]*\.js)/)?.[1];assert.ok(modulePath,'game module');const g=read(modulePath),version=index.match(/name="game-version" content="([^"]+)"/)?.[1];
// index
assert.ok(version===JSON.parse(read('version.json')).version&&index.includes(modulePath)&&index.includes('js/nav-v278.js')&&index.includes('js/weather-v282.js'));
assert.strictEqual((index.match(/riding-v276\.js/g)||[]).length,1,'riding runtime loaded once');
assert.ok(index.indexOf('nav-v278.js')<index.indexOf(modulePath),'nav data before the game module');
// runtime patches present
for(const s of ['function Wt0(e)','__nav278Decode','__jxPathPool75','__repath278','(i>>2)+`,`+(a>>2)','Bk=(typeof matchMedia','__sv278Run','__jxRunSliced83','Math.ceil(I.attrPts/12)','maxCount=__nav278Mobile()?1500:4000','__occ278Begin(t,n.ai||n)','__occ278End(__H)','__mini278(o)','if(n.native&&i>240)continue;','desynchronized:false','__str280In(e)&&Ws(e)','__str280Tick(e)','__warm281Hero','__jxl282Draw(paint274,e,key','__str283Forget(e)','function __str280Margin(){return 150;}','__ai283Park(ai)','__ai283Point(avoid)','__str280.aiReuse++'])assert.ok(g.includes(s),'patch '+s);
assert.ok(!g.includes('20261025-v277')&&!g.includes('desynchronized:true'),'version strings');
// navigation data
const sandbox={window:{}};vm.runInNewContext(read('js/nav-v278.js'),sandbox);const NAV=sandbox.window.JMO_V278;
let maps=0;
for(const [id,v] of Object.entries(NAV)){
 assert.deepStrictEqual([v.w,v.h,v.gw,v.gh,v.cw,v.ch],[3584,3584,448,448,8,8]/* v766: Nhạn Đãng sơn rebuilt at 3584 px */,id);
 const b=Buffer.from(v.ok,'base64');let p=0,i=0,free=0;while(i<b.length){const val=b[i++];let c,cnt=0,sh=0;do{c=b[i++];cnt+=(c&127)*2**sh;sh+=7}while(c>=128);if(val)free+=cnt;p+=cnt;}
 assert.strictEqual(p,v.gw*v.gh,'cells '+id);assert.ok(free>v.gw*v.gh*.05,'walkable '+id);
 if(v.occ){const o=JSON.parse(read('img/occlusion-v278/'+v.occ+'.json'));assert.ok(o.objects.length>0);
  for(let k=0;k<o.pages;k++)assert.ok(fs.existsSync(path.join(root,'img/occlusion-v278/'+v.occ+'-'+k+'.webp')),'page '+v.occ+'-'+k);
  for(const r of o.objects){assert.strictEqual(r.length,11);assert.ok(r[0]<o.pages&&r[3]>0&&r[4]>0&&r[5]<3584&&r[6]<3584&&r[5]+r[3]>0&&r[6]+r[4]>0,'row '+id);}}
 maps++;}
assert.ok(maps>=39,'maps '+maps);
assert.notStrictEqual(NAV['225'].ok,NAV['224'].ok,'v371: Sa Mạc 1 shows and walks its own original scene');
// weather: continuous particle clock, cached mist, snow rect for sub-pixel flakes
const w=read('js/weather-v282.js');assert.ok(w.includes('const t=now/1000;')&&!w.includes('Math.floor(now/1000*fps)/fps')&&w.includes('__mist278')&&w.includes('ctx.globalAlpha=Math.min(1,night)')&&w.includes('Math.sin(Math.PI*cycle/160)'));
// JX-look pack: every sheet the riding pack does not cover is served locally
{const sb={window:{}};vm.runInNewContext(read('js/jxpack-v282.js'),sb);const P=sb.window.JX_PACK282;const sb2={window:{}};vm.runInNewContext(read('jxlook.js'),sb2);
 const rid={window:{}};vm.runInNewContext(read('js/riding-v276.js').split('\n')[0],rid);const rk=new Set(Object.keys(rid.window.JX_RIDING33.sheets));
 const missing=Object.keys(sb2.window.JXLOOK.sheets).filter(k=>!rk.has(k)&&!P.s[k]&&!k.startsWith('m/vli_pc_k'));assert.strictEqual(missing.length,0,'pack missing '+missing.slice(0,5));
 for(const f of P.pages)assert.ok(fs.existsSync(path.join(root,'img/jxpack-v282/'+f)),'page '+f);
 assert.ok(!g.includes('`https://volamidle.pages.dev/img/jx/`+u'),'volamidle url in runtime');}
// one origin: no runtime file loads anything from another host (zalo.me / facebook.com group are community links opened by the player)
{const files=[modulePath,'index.html','js/weather-v282.js','js/nav-v278.js','js/jxpack-v282.js','js/weather-maps-v271.js','js/doll-data.js','js/multiplayer_bridge.js','js/cai-bang-long-chien-fx.js','js/phi-long-return.js','js/khang-long-pierce.js','js/thien-ha-vo-cau-return.js','assets/game.hungp-v79.css','assets/account-tabs-v247.css','jxlook.js'];
 for(const f of files){const hosts=new Set((read(f).match(/https?:\/\/[a-z0-9.-]+/gi)||[]).map(u=>u.toLowerCase()));for(const h of hosts)assert.ok(['https://zalo.me','https://www.facebook.com','http://www.w3.org'].includes(h),f+' loads from '+h);}}
console.log('PASS v278-v284: '+maps+' maps navigation, scenery layers, runtime patches, weather');
