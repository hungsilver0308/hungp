const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..');
for(const file of ['js/ai-players.extension.js','assets/game.hungp-v294.js']){
 const source=fs.readFileSync(path.join(root,file),'utf8');
 const section=(start,end)=>{const i=source.indexOf(start),j=source.indexOf(end,i+start.length);assert(i>=0&&j>i);return source.slice(i,j)};
 const player={life:10000,mana:4000,def:800,res:{phys:75,fire:60},series:0,sorbDamage:20,manaShield:40,regen:120,main:{dps:5000}};
 const identity={lvl:200,fac:'shaolin',sk:{1:20},eq:{armor:{set:true}}};
 let rolls=0;
 const ctx={j:{P:player},I:identity,C:{emei:{series:2}},aiRand:()=>[.5,.75,1][rolls++],Er(){throw Error('Player stats must not be rebuilt using NPC identity')}};
 vm.createContext(ctx);
 vm.runInContext(section('  const aiNoScale=','  function aiRecommendedBuild(').split('  // Choose once per spawn:')[0]+section('  function aiStatsForFaction(','\n  }')+'\n  }',ctx);
 const before=JSON.stringify({player,identity});
 for(const factor of [.5,.75,1]){
  const base=ctx.aiStatsForFaction('emei',{allocation:{2:1}},100);
  const {stats,factor:actual}=ctx.aiSnapshotStats(base);
  assert.equal(actual,factor);assert.equal(stats.life,player.life*factor);
  assert.equal(stats.mana,player.mana*factor);assert.equal(stats.def,player.def*factor);
  assert.equal(stats.res.phys,player.res.phys*factor);assert.equal(stats.series,2);
  assert.equal(stats.sorbDamage,player.sorbDamage*factor);assert.equal(stats.manaShield,player.manaShield*factor);
  stats.res.phys=0;assert.equal(player.res.phys,75,'NPC stats must be detached');
 }
 assert.equal(JSON.stringify({player,identity}),before,'Player state must remain unchanged');
 console.log('PASS '+file+': player baseline, 50/75/100% HP and defenses, AI element, detached stats, unchanged player');
}
