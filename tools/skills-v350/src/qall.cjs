const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const roots=JSON.parse(fs.readFileSync(process.argv[2]));const b=await chromium.launch();const p=await b.newPage();
await p.goto('http://127.0.0.1:8120/client-config.js');await p.evaluate(()=>{window.JXWEB_CONFIG={bridge:'',resBase:'',gateway:'',nativePlace:1,report:'',zalo:''}});
const r=await p.evaluate(async(roots)=>{
 const L=await import('http://127.0.0.1:8120/js/m/79a382438c.js');const TT=await import('http://127.0.0.1:8120/js/m/f7b7bd649c.js');const M=await import('http://127.0.0.1:8120/js/m/9bc7b68e8a.js');
 await TT.skillsReady;await M.MisslesReady;const T=TT.skillTab();
 const nodes={};const q=[...roots];const seen=new Set();const miss=new Set();
 while(q.length){const id=q.shift();if(seen.has(id))continue;seen.add(id);const row=TT.skillRow(id);if(!row){nodes[id]=null;continue}
  const raw=k=>T.int(row,k,0),str=k=>T.str(row,k,'');const lv=[];
  for(let l=1;l<=25;l++){const s=await L.loadSkill(id,l);if(!s){lv.push(null);continue}lv.push({form:s.missleForm,num:s.childSkillNum,p1:s.param1,p2:s.param2,wait:s.waitTime,r:s.attackRadius,ev:s.events,on:s.eventOn||null,missle:s.missle,el:s.eventSkillLevel})}
  const n={id,name:str('SkillName'),style:raw('SkillStyle'),base:raw('BaseSkill'),child:raw('ChildSkillId'),childLvl:raw('ChildSkillLevel'),gen:raw('MslsGenerate'),genData:raw('MslsGenerateData'),melee:raw('IsMelee'),anim:raw('CharAnimId'),rowEv:{start:raw('StartEvent'),fly:raw('FlyEvent'),flyT:raw('FlyEventTime'),col:raw('CollideEvent'),van:raw('VanishedEvent')},pre:str('PreCastSpr'),lv};
  nodes[id]=n;if(n.base&&n.child>0)miss.add(n.child);else if(n.child>0)q.push(n.child);
  for(const l of lv)if(l)for(const k of ['start','fly','collide','vanish'])if(l.ev[k]>0)q.push(l.ev[k]);}
 const mis={};for(const mid of miss){const m=M.g_MisslesLib[mid];if(!m){mis[mid]=null;continue}const o={};for(const k of Object.keys(m))if(['number','string','boolean'].includes(typeof m[k]))o[k]=m[k];o.res=m.m_MissleRes.m_MissleRes.map(r=>({...r}));o.loop=m.m_MissleRes.m_bLoopAnim;o.sub=[m.m_MissleRes.m_bSubLoop,m.m_MissleRes.m_nSubStart,m.m_MissleRes.m_nSubStop];mis[mid]=o}
 return {nodes,mis};
},roots);
fs.writeFileSync(process.argv[3],JSON.stringify(r));console.log(Object.keys(r.nodes).length,Object.keys(r.mis).length,Object.values(r.nodes).filter(x=>!x).length);await b.close()})().catch(e=>{console.error(e.stack);process.exit(1)});
