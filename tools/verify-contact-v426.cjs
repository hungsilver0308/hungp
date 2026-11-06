const fs=require('fs'),vm=require('vm'),path=require('path'),crypto=require('crypto'),assert=require('node:assert/strict'),root=path.resolve(__dirname,'..');
const read=p=>fs.readFileSync(path.join(root,p),'utf8'),bundle=read('assets/game.hungp-v294.js'),manifest=JSON.parse(read('docs/contact-v426.json')),hash=b=>crypto.createHash('sha256').update(b).digest('hex');
assert.equal(hash(fs.readFileSync(path.join(root,manifest.file))),manifest.sha256);
assert.equal(manifest.sprite.n,6);assert.equal(manifest.sourceSha256,manifest.jxSourceSha256,'native resources agree across both sources');
const section=(a,b)=>{const i=bundle.indexOf(a),j=bundle.indexOf(b,i+a.length);assert(i>=0&&j>i,a);return bundle.slice(i,j)};
for(const part of manifest.preservedCombat){assert.equal(hash(section(part.start,part.end).replace('c=Cap505(t,c),','').replace('l+=Cap505(t,wc(d,`poison`,e.series,t.series,m,75,e.series5,p));','l+=wc(d,`poison`,e.series,t.series,m,75,e.series5,p);').replace("t.poisonDmg=(n+l)/i,t.poison=i,t.__poisonOwner452=caster?`ai`:`player`;continue","t.poisonDmg=(n+l)/i,t.poison=i;continue").replace("c>0&&(t.__killOwner452=caster?`ai`:`player`),t.hp-=c,t.hitT=.12","t.hp-=c,t.hitT=.12")),part.sha256,'combat formula/guaranteed ranged accuracy changed');}
assert(bundle.includes(read('js/advanced-renderer-v330.extension.js').trimEnd()));
const helper=section(' // v426: combat owns the result.',' function n150Node('),enemies=[],calls=[];
let damage=125,ticks=0;const c={Math,Number,Map,WeakMap,Set,Ht:{key:1},j:{quiet:false,enemies},N150:{nodes:{},missiles:{63:{fx:{van:{f:'hit'}}}}},now:()=>ticks,Kc:s=>({...s}),qc:()=>({}),n150Meta:()=>null,Tc(a,e){calls.push(a);if(damage==='poison'){e.poison=3;e.poisonDmg=20;return 0;}e.hp-=damage;return damage;},n150Impact(e,l,d,s,di,r,o,ctx){const result=c.contactOutcome426(ctx,e,true);if(result)c.impacts++;},sf:1.4,impacts:0};vm.createContext(c);vm.runInContext(helper,c);
function attempt(amount,hp=1000){damage=amount;const enemy={hp},ctx=c.contactContext426({id:321});enemies.push(enemy);ticks++;const before=calls.length,result=c.Tc({id:321,__contactCast426:ctx},enemy,{});assert.equal(calls.length-before,1,'visual created an extra damage call');assert.equal(c.contactOutcome426(ctx,enemy,true),null,'receipt reused');return {enemy,result};}
assert.equal(attempt(125).enemy.hp,875);assert.equal(c.impacts,1);
assert.equal(attempt(0).enemy.hp,1000);assert.equal(c.impacts,1,'dodge must not emit collision');
assert.equal(attempt('poison').result,0);assert.equal(c.impacts,2,'confirmed poison application keeps its impact');
attempt(125,1);assert.equal(c.impacts,3,'killing blow impact survives');
assert(/^\d{8}-v\d+$/.test(JSON.parse(read('version.json')).version));
console.log('PASS v426: damage receipts gate impacts; misses suppressed, DoT and lethal hits retained, no extra damage calls, combat and ranged guaranteed-hit formulas byte-identical');
