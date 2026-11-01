const fs=require('fs'),vm=require('vm'),path=require('path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8'),s=read('js/advanced-renderer-v330.extension.js');
const start=s.indexOf(' // v437: an authored auxiliary skill'),end=s.indexOf(' function minimumFPS330(){',start);assert(start>=0&&end>start);
let clock=0,damage=25,impacts=0,rolls=0;const c={Math,Number,Set,Map,console,window:{},Ht:{key:'a'},j:{enemies:[],fx:[],quiet:false},now:()=>clock,
 Kc:a=>({...a}),qc:()=>({ar:100}),Yc(){},Jc(hit){rolls++;if(damage==='poison'){hit.target.poison=4;hit.target.poisonDmg=10;return 0;}hit.target.hp-=damage;return damage;},
 B:{},N:{},N150:{missiles:{63:{fx:{van:{f:'fallback'}}}}},sf:1,contactLayers426:()=>[{f:'impact'}],n150Impact(){impacts++},
 pierceCandidates339:()=>c.j.enemies,flightPoint333(e,t,o){const f=Math.min(1,Math.max(0,t/e.life));o.x=e.x1+(e.x2-e.x1)*f;o.y=e.y1+(e.y2-e.y1)*f;return o;},n351Missile(){},n150Cast(){}};
c.ADV310={skills:{}};vm.createContext(c);vm.runInContext(s.slice(start,end),c);
const engine=c.window.VLI_COLLISION433,enemy=(x=50,y=14)=>({x,y,r:1,hp:1000}),tick=(n,dt=1/60)=>{for(let i=0;i<n;i++){clock+=dt;engine.tick()}};
function volley(count=2,ys=[0,0],options={}){const ctx=engine.begin({id:321,parts:[{min:25,max:25}],strikes:9});for(let i=0;i<count;i++)c.register433(ctx,{x1:0,y1:ys[i]||0,x2:100,y2:ys[i]||0,life:1,delay:0,radius:1,meta:{},effect435:{signature:'fixture-'+i,window:.1,layers:[{f:'impact'}]},...options,impact:e=>c.layeredImpact433(e,[{f:'a'},{f:'b'}],1,0,1)});engine.end(ctx);return ctx;}
let e=enemy();c.j.enemies=[e];volley();tick(120);assert.equal(e.hp,950);assert.equal(rolls,2);assert.equal(impacts,2,'front/back layers caused extra logical impacts');tick(120);assert.equal(rolls,2,'animation frames repeated damage');
e=enemy();c.j.enemies=[e];volley(3,[0,0,0],{effect435:{signature:'one-original-effect',window:1,layers:[{f:'impact'}]}});tick(120);assert.equal(e.hp,975,'three rays with one original impact must deal one hit');
e=enemy();c.j.enemies=[e];volley(2,[0,40]);tick(120);assert.equal(e.hp,975,'one physical ray only');
e=enemy();c.j.enemies=[e];volley();tick(1,2);assert.equal(e.hp,950,'long frame tunnelling');
e=enemy();c.j.enemies=[e];damage=0;const before=impacts,attempts=rolls;volley();tick(120);assert.equal(e.hp,1000);assert.equal(impacts,before,'dodge spawned an impact');assert.equal(rolls-attempts,2,'miss re-rolled every frame');
damage=25;e=enemy();e.hp=1;c.j.enemies=[e];volley();tick(120);assert.equal(e.hp,-24);assert.equal(impacts,before+1,'lethal hit lost its impact');
damage='poison';e=enemy();c.j.enemies=[e];volley(1);tick(120);assert.equal(e.hp,1000);assert.equal(e.poisonDmg,10);assert.equal(impacts,before+2,'DoT application lost impact');
damage=25;e=enemy();const behind=enemy(90);c.j.enemies=[e,behind];volley(1,[0],{colVan:true});tick(120);assert.equal(e.hp,975);assert.equal(behind.hp,1000,'vanishing bullet pierced');
e=enemy();c.j.enemies=[e];volley(1,[0],{returnTo:{x:0,y:20}});tick(240);assert.equal(e.hp,950,'outgoing and return are separate contacts');
e=enemy();c.j.enemies=[e];volley(1,[0],{delay:1,rate:3});tick(48);assert.equal(e.hp,1000,'attack rate shortened release wait');tick(30);assert.equal(e.hp,975);tick(120);
e=enemy();c.j.enemies=[e];volley();c.Ht.key='b';tick(120);assert.equal(e.hp,1000,'old-map bullets damaged new-map targets');assert.equal(engine.status().active,0);
assert(read('assets/game.hungp-v294.js').includes(s.trimEnd()),'maintained renderer/bundle differ');
assert(read('index.html').includes('js/collision-hits-v433.js'));
// Wind-up / falling art must not inflict damage before the original impact starts.
c.duration=s=>s.n*s.ms/1000;c.ADV_ASSETS310={};c.z=()=>({});c.n150Node=()=>null;c.N.x=c.N.y=0;
const fly={f:'windup',n:5,ms:100},hit={f:'original-impact',n:4,ms:100};
for(const kind of ['boom','drop']){
 e=enemy();c.j.enemies=[e];c.B.s={999:1};c.B.m={1:{fly,hit}};
 const ctx=engine.begin({id:999,parts:[25],L:20});
 const event={k:kind,s:fly,next:kind==='boom'?hit:undefined,hit:kind==='drop'?hit:undefined,x:50,y:0,t:0,life:.5,scale:1};
 c.j.fx.push(event);engine.end(ctx);tick(20,.02);assert.equal(e.hp,1000,kind+' damaged during wind-up');
 tick(10,.02);assert.equal(e.hp,975,kind+' missing landing damage');assert.equal(event.__contact435Await,false);
 tick(60,.02);assert.equal(e.hp,975,kind+' impact frame repeated damage');
}
for(const marker of ['if(event.__collision433)return;','group.attack?.__collision433?.physical','if(physical433)nativeRecord433','!attack?.__collision433Event'])assert(s.includes(marker),marker);
console.log('PASS v435: original impact identity, three converging rays / one hit, distinct effects, delayed original impact, dodge, lethal hit, DoT, return and cleanup; bundle/source match');
