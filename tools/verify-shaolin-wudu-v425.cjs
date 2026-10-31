const fs=require('fs'),path=require('path'),vm=require('vm'),crypto=require('crypto'),assert=require('node:assert/strict'),root=path.resolve(__dirname,'..');
const read=p=>fs.readFileSync(path.join(root,p),'utf8'),bundle=read('assets/game.hungp-v294.js'),manifest=JSON.parse(read('docs/shaolin-wudu-v425.json')),bytes=fs.readFileSync(path.join(root,manifest.file));
assert.equal(crypto.createHash('sha256').update(bytes).digest('hex'),manifest.sha256);
assert.equal(bytes.toString('ascii',0,4),'RIFF');assert.equal(bytes.toString('ascii',8,12),'WEBP');assert.equal(manifest.frames,8);
assert(bundle.includes(read('js/advanced-renderer-v330.extension.js').trimEnd()),'embedded renderer matches maintained source');
const a=bundle.indexOf('n.poison>0&&(t.fillStyle=`#8fe34a`'),b=bundle.indexOf(',n.petSlowT',a);assert(a>=0&&b>a);const paint=new Function('t','n','f',bundle.slice(a,b));
for(const time of [0,.1,1,3,5,30,120,10000]){const rects=[];paint({fillRect(...r){rects.push(r)}},{x:100,poison:time},20);for(const [x,y,w,h]of rects){assert(w>=0&&w<=44,'poison exceeds minimum monster HP width');assert.equal(x,78);assert.equal(h,2);}}
assert(bundle.includes('return Lp(e,Pp[69],N.x,N.y,Jd,.85,false)'),'aura uses packed native frame reader');
const start=bundle.indexOf(' const shaolinContact425='),end=bundle.indexOf(' function n150Node',start);assert(start>=0&&end>start);
const c={ADV310:{fx:{m:{'htz-319':{van:{f:'tam-gioi-contact'}}}}},N150:{missiles:{63:{fx:{van:{f:'original-contact'}}},136:{fx:{fly:{f:'original-beam'},van:{f:'original-symbol'}}}}}};vm.createContext(c);vm.runInContext(bundle.slice(start,end),c);assert.equal(c.n150Meta(136).hit.f,'original-symbol');assert.equal(c.n150Meta(136).van.f,'original-symbol');assert.equal(c.n150Meta(136),c.n150Meta(136),'cached metadata');assert.equal(c.n150Meta(99),null);assert.equal(c.n150Meta(113).hit,c.n150Meta(319).hit,'Long Trao shares Tam Gioi contact art');
assert(/^\d{8}-v\d+$/.test(JSON.parse(read('version.json')).version));
console.log('PASS v425: native 8-frame Wudu cast, packed 30-frame aura, original Shaolin collision layers and bounded poison bar; maintained renderer matches bundle');
