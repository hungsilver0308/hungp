const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const read=p=>fs.readFileSync(p,'utf8').replace(/\r\n/g,'\n'),bundle=read('assets/game.hungp-v294.js');
const near=(a,b,msg)=>assert(Math.abs(a-b)<1e-8,`${msg}: ${a} != ${b}`);
// Exercise the actual actor-clock wrapper when the advanced route never calls legacy Zc.
const clockTest=read('tools/test-skill-timing.cjs');
const make=new Function('require','__dirname',clockTest.slice(0,clockTest.indexOf('for(const fps')).replace('ctx.Zc(attack,[target],target);','ctx.j.castSerial322=(ctx.j.castSerial322||0)+1;ctx.Zc(attack,[target],target);')+';return make;')(require,__dirname);
for(const fps of [15,30,60,120]){
 const {ctx,attack}=make();ctx.I.fac='tianwang';attack.rate=5;ctx.Zc=()=>{};
 ctx.el();near(ctx.window.VLI_SKILL_TIMING.actorRate(ctx.N),2,'advanced cast pose speed');
 ctx.ul(.1);ctx.sp(ctx.N,1/fps,'st');near(ctx.N.actT,.2,'pose follows simulation, not draw FPS');
 ctx.sp(ctx.N,1/fps,'st');near(ctx.N.actT,.2,'duplicate draw cannot advance pose');
 ctx.N.act='st';ctx.el();ctx.ul(.05);ctx.sp(ctx.N,1/fps,'st');near(ctx.N.actT,.1,'next cast restarts its own clock');
}
const releaseStart=bundle.indexOf('// Release projectiles and their contact damage'),releaseEnd=bundle.indexOf('\n})();',releaseStart)+7;
assert(releaseStart>=0&&releaseEnd>releaseStart);
const hero={animKey:'hero'},state={fx:[],hitSeq:[]},r={window:{VLI_SKILL_TIMING:{status:()=>({installed:true,simulationTime:0})}},N:hero,I:{fac:'tianwang'},j:state,a:{anim:{hero:{at:{n:10}}}},Yf:()=>.8,sd:()=>true,gd:()=>1,ld:()=>({parts:{5:0}}),vd:()=>({n:18}),nm:{tabs:{m:{'躯体':{0:{at:'body'}}}},sheets:{body:[0,0,0,0,10]}},cm:(_,ref)=>ref,Jc(){},Yc(){},Zc(){},Qc(){}};
vm.runInNewContext(bundle.slice(releaseStart,releaseEnd),r);
near(r.window.VLI_ATTACK_RELEASE.releaseDelay({rate:1}),10/18,'foot release at 60%');
near(r.window.VLI_ATTACK_RELEASE.releaseDelay({rate:5}),2/18,'fast foot release');
r.I.fac='shaolin';near(r.window.VLI_ATTACK_RELEASE.releaseDelay({rate:1}),.5,'other faction release preserved');
r.I.fac='tianwang';r.j.jx={ride:true,sx:'m',asc:{at:'at'},rows:{armor:0}};
near(r.window.VLI_ATTACK_RELEASE.releaseDelay({rate:5,useAR:true}),.12,'mounted frame and speed');
r.j.aiCastSource={fac:'tianwang',animKey:'hero',avatar:{},jx:r.j.jx};
near(r.window.VLI_ATTACK_RELEASE.releaseDelay({rate:5,useAR:true}),.48,'AI uses its unscaled pose clock');
// Real native graph + piercing renderer: release shifts every layer once, retaining internal volley delays.
const data=JSON.parse(bundle.slice(bundle.indexOf('const ADV310=')+13,bundle.indexOf(',ADV_ASSETS310='))),source=read('js/advanced-renderer-v330.extension.js');
assert(bundle.includes(source.trimEnd()));
const start=source.indexOf(' const balanceSkills='),end=source.indexOf(' Cf=function(event)',start),isolated=source.slice(0,start)+' const balanceTarget=1,balanceAudit=[];\n'+source.slice(end);
function cast(id,delay,fallback=false){let aligning=false;const math=Object.create(Math);math.random=()=>.4;const c={ADV310:data,ADV_ASSETS310:{},Math:math,Number,B:{c:{}},C:{},document:{hidden:false},performance:{now:()=>0},N:{x:200,y:300},V:{x:0,y:0},M:{w:2000,h:2000},j:{fx:[],enemies:[]},I:{sk:{[id]:20}},Ht:{key:1},Kc:a=>({...a,parts:{}}),qc:()=>({}),Jc(hit){return c.Yc(hit)},Yc(){},z:()=>({complete:true,naturalWidth:1}),nf:()=>true,sf:1.4,cf:900,w:data.skills,advancedSkill310:id=>data.skills[id],vf(){},Cf(){},wf(){},tc(){},Wr:()=>({dps:10,targets:1}),xi:()=>1,ff:()=>0};
 c.Zc=function(skill,targets){aligning=true;const before=new Set(c.j.fx);try{c.vf(c.N,targets[0],skill)}finally{aligning=false}for(const e of c.j.fx)if(!before.has(e))e.t-=delay;};
 c.window={JFX:{f:{},m:{}},VLI_SKILL_TIMING:{status:()=>({simulationTime:0})},VLI_ATTACK_RELEASE:{releaseDelay:()=>delay,aligning:()=>aligning},VLI_RUNTIME_PERF:{afterTick(){},compact:(a,keep)=>a.filter(keep)}};
 vm.createContext(c);vm.runInContext(isolated,c);const target={x:400,y:314,hp:1e9,r:18,isPlayer:fallback};c.j.enemies=[target];c.Zc({id,L:20,rad:384,parts:{}},[target],target);return c.j.fx.map(e=>({id:e.id,t:e.t,k:e.k}));
}
for(const id of [1058,1059,1060])for(const fallback of [false,true]){const a=cast(id,0,fallback),b=cast(id,.3,fallback);assert(a.length>0);assert.equal(a.length,b.length);for(let k=0;k<a.length;k++)near(a[k].t-b[k].t,.3,`${id} layer ${k}, fallback=${fallback}`);}
assert(!bundle.includes('__swing392'),'no second cast queue');
assert(bundle.includes('r.actT+i*(r.rate||1)'),'after-images follow the attack pose rate');
console.log('PASS v393: advanced pose clocks at 15/30/60/120 FPS, 60% foot/mounted/AI release, other factions, 3 native graphs and fallback release exactly once, volley intervals and after-images.');
