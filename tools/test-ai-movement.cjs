const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const path=require('node:path'),root=path.resolve(__dirname,'..');
const src=fs.readFileSync(path.join(root,'js/ai-players.extension.js'),'utf8');
const helpers=src.slice(src.indexOf('  function aiMoveDuration'),src.indexOf('  const aiBaseSim'));
function scenario(mounted){
 let casts=0;const ai={x:0,y:0,act:'st',actT:0,animKey:'hero',mounted,horseSpeed:1,walkSpeed:1,hp:100,max:100,mana:0,maxMana:0,P:{},attack:{melee:true,rate:1},atkT:0,wanderT:5,jx:{sx:'m',rows:{armor:0,horse:0},asc:{run:'run'}}};
 const enemy={x:55,y:0,r:12,hp:100};
 const ctx={Math,I:{fac:'test'},N:{x:0,y:0},j:{aiPlayers:[ai],enemies:[enemy]},nm:{tabs:{m:{'躯体':{0:{run:'body'}},'马中':{0:{run:'horse'}}}},sheets:{body:[0,0,0,0,8],horse:[0,0,0,0,6]}},cm:(_,ref)=>ref,ym:{run:85},Yf:()=>.5,aiEnsurePopulation(){},aiTakeDamage(){},aiCastSkill(){casts++},aiWalkPoint:()=>null,qf:()=>0,aiRand:()=>5,op(a,act){if(a.act!==act){a.act=act;a.actT=0}},on(a,x,y,d){const len=Math.hypot(x-a.x,y-a.y);const f=Math.min(1,d/len);a.x+=(x-a.x)*f;a.y+=(y-a.y)*f},sp(a,dt,next){a.actT+=dt;if(['at','hurt'].includes(a.act)&&a.actT>=.5)ctx.op(a,next)}};
 vm.createContext(ctx);vm.runInContext(helpers,ctx);
 const duration=ctx.aiMoveDuration(ai);assert.equal(duration,mounted?2.04:.68);
 ctx.aiStep(.01);assert.equal(ai.act,'run');assert.equal(casts,0);
 for(let t=.01;t<duration-.011;t+=.01){ctx.aiStep(.01);assert.equal(casts,0);assert.equal(ai.act,'run');}
 for(let i=0;i<5&&casts===0;i++)ctx.aiStep(.01);
 assert.equal(casts,1);assert.ok(ai.x>0);assert.equal(ai.move,null);
 const x=ai.x;enemy.x=300;ctx.aiStep(.01);assert.equal(ai.x,x,'attack must finish before chase');
 ctx.op(ai,'st');ai.attackLockT=0;ctx.on=()=>false;ctx.aiStep(.01);assert.equal(ai.move,null,'blocked paths release movement');
}
scenario(false);scenario(true);
assert.ok(src.includes('!!ai.mounted,ai.actT,ai.dir'),'horse and rider share animation clock');
const bundle=fs.readFileSync(path.join(root,fs.readFileSync(path.join(root,'index.html'),'utf8').match(/src="\.\/(assets\/game\.hungp-[^"?]+)/)[1]),'utf8');assert.ok(bundle.includes(src.trimEnd()));
console.log('AI movement: foot, mounted, full cycles, attack lock, blocked paths, bundle parity passed');
