const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert/strict'),{performance}=require('perf_hooks'),root=path.resolve(__dirname,'..');
const base=fs.readFileSync(path.join(root,'assets/game.hungp-v204.js'),'utf8'),next=fs.readFileSync(path.join(root,'js/ai-players.extension.js'),'utf8');
function run(source){
 let seed=9;const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
 const enemies=Array.from({length:400},(_,id)=>({id,x:random()*800,y:random()*600,hp:100,dead:false,r:16}));
 const ais=Array.from({length:40},(_,id)=>({id,x:random()*800,y:random()*600,act:'at',actT:0,attackLockT:100,hp:100,max:100,mana:0,maxMana:0,atkT:1,wanderT:5,P:{},attack:{melee:true},animKey:'hero'}));
 // Include coincident targets to test stable tie order and invalid previous locks.
 Object.assign(enemies[1],{x:enemies[0].x,y:enemies[0].y});enemies[3].dead=true;ais[0].targetEnemy=enemies[3];
 const hits=[],context={Math,I:{fac:'gaibang'},N:{x:0,y:0},j:{aiPlayers:ais,enemies},aiEnsurePopulation(){},aiTakeDamage(ai,enemy){hits.push([ai.id,enemy.id])},Yf:()=>.5,sp(a,dt){a.actT+=dt},op(){},aiCastSkill(){throw Error('Attack lock bypassed')},aiWalkPoint:()=>null,aiRand:()=>5,qf:()=>0,on(){}};
 vm.createContext(context);const helpers=source.slice(source.indexOf('  function aiMoveDuration'),source.indexOf('  const aiBaseSim'));
 vm.runInContext(helpers,context);const samples=[];
 for(let i=0;i<90;i++){const start=performance.now();context.aiStep(1/60);if(i>=10)samples.push(performance.now()-start)}
 return {targets:ais.map(a=>a.targetEnemy?.id??null),hits,meanMs:samples.reduce((a,b)=>a+b,0)/samples.length};
}
const before=run(base),after=run(next);assert.deepEqual(after.targets,before.targets);assert.deepEqual(after.hits,before.hits);
const result={monsters:400,ai:40,frames:90,targetSelectionIdentical:true,enemyTargetSelectionIdentical:true,beforeMs:before.meanMs,afterMs:after.meanMs,reductionPercent:100*(1-after.meanMs/before.meanMs)};
fs.writeFileSync(path.join(root,'tools/ai-target-performance-v226.json'),JSON.stringify(result,null,2));console.log(JSON.stringify(result));
