const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
const close=(a,b,label='')=>assert(Math.abs(a-b)<1e-9,label+': '+a+' != '+b);
function fixture(source){const cast={f:'cast',n:5,ms:56},fly={f:'fly',n:5,ms:50},hit={f:'hit',n:6,ms:56},hits=[];
 const window={H:{x:100,y:120},R:{fx:[],quiet:false},JFX:{f:{357:{c:'dragon',pre:5},359:{c:'staff',pre:5}},s:{},c:{5:cast},m:{dragon:{spd:520,fly,hit},staff:{spd:432,fly,hit}}},img:()=>({complete:true,naturalWidth:1485,naturalHeight:2624}),skillFx(){window.R.fx.push({k:'boom',s:cast,life:.28,t:0},{k:'mis',s:fly,life:1,t:0})},strikeTargets(){throw Error('Fallback')},queueSkillHit(hit,delay){hits.push({hit,delay})},snapshotCombatAttack:a=>({...a,parts:{...a.parts}}),snapshotCombatOffense:()=>({tag:1}),skillMissileTravel:(id,x,y,speed)=>Math.hypot(x,y)/(speed||520),stepFx(event,dt){event.t+=dt;return event.t<event.life},setInterval(){throw Error('Install failed')}};
 vm.runInNewContext(source,{window,Math,Number,Map,Set});return{window,hits};
}
for(const [file,id,api]of [['js/phi-long-return.js',357,'VLI_PHI_LONG_RETURN'],['js/thien-ha-vo-cau-return.js',359,'VLI_THIEN_HA_VO_CAU']]){
 const current=fs.readFileSync(file,'utf8'),previous=current.replace('SPEED_BOOST = 1.25','SPEED_BOOST = 1'),old=fixture(previous),now=fixture(current),v334=fixture(current.replace('SPEED_BOOST = 1.25','SPEED_BOOST = 1.2'));
 close(now.window[api].status().speedFactor,id===357?.8125:1,'Same baseline as v334');
 close(now.window[api].status().speedFactor,old.window[api].status().speedFactor*1.25);
 const skill={id,nMis:4,form:0,parts:{fire:100},strikes:5};
 for(const target of [{x:100,y:114},{x:105,y:116},{x:400,y:240},{x:-100,y:400}]){
  const a=old.window[api].plan(old.window.H,target,skill),b=now.window[api].plan(now.window.H,target,skill);assert.equal(a.length,b.length);
  const reference=v334.window[api].plan(v334.window.H,target,skill);for(let i=0;i<b.length;i++)for(const key of ['incoming','outgoing','finalHit'])close(b[i][key],reference[i][key]*.96,'v334 timing ratio');
  for(let i=0;i<a.length;i++){for(const key of ['start','hit','exit'])assert.equal(JSON.stringify(a[i][key]),JSON.stringify(b[i][key]));for(const key of ['incoming','outgoing','finalHit'])close(b[i][key],a[i][key]/1.25,id+' '+key);for(let j=0;j<a[i].segments.length;j++){const x=a[i].segments[j],y=b[i].segments[j];assert.equal(JSON.stringify(x.from),JSON.stringify(y.from));assert.equal(JSON.stringify(x.to),JSON.stringify(y.to));close(y.life,x.life/1.25)}}
 }
 const target={x:400,y:240};old.window.strikeTargets(skill,[target],target);now.window.strikeTargets(skill,[target],target);assert.equal(now.hits.length,old.hits.length);
 for(let i=0;i<now.hits.length;i++){close(now.hits[i].delay,old.hits[i].delay/1.25);assert.equal(JSON.stringify(now.hits[i].hit.attack),JSON.stringify(old.hits[i].hit.attack));assert.equal(now.hits[i].hit.attack.strikes,1)}
 const flag=id===357?'__phiLongReturn':'__thienHaReturn',legs=id===357?'__phiLongLegs':'__thienHaLegs';
 const a=old.window.R.fx.filter(e=>e[flag]),b=now.window.R.fx.filter(e=>e[flag]);assert.equal(a.length,b.length);for(let i=0;i<a.length;i++){close(b[i].life,a[i].life/1.25);close(b[i][legs].reduce((sum,e)=>sum+e.life,0),a[i][legs].reduce((sum,e)=>sum+e.life,0)/1.25);assert.equal(JSON.stringify(a[i].s),JSON.stringify(b[i].s))}
 const oldCast=old.window.R.fx.find(e=>e.k==='boom'&&e.t===0),newCast=now.window.R.fx.find(e=>e.k==='boom'&&e.t===0);assert.equal(oldCast.life,newCast.life);assert.equal(JSON.stringify(oldCast.s),JSON.stringify(newCast.s));
 const oldImpact=old.window.R.fx.filter(e=>e.k==='boom'&&e.t<0),newImpact=now.window.R.fx.filter(e=>e.k==='boom'&&e.t<0);for(let i=0;i<oldImpact.length;i++){close(newImpact[i].t,oldImpact[i].t/1.25);assert.equal(newImpact[i].life,oldImpact[i].life)}
 if(id===357)close(now.window.skillMissileTravel(357,1,0,520),old.window.skillMissileTravel(357,1,0,520)/1.25);
 console.log('PASS v338 '+id+': speed x1.25, every outbound/overshoot/return segment and hit time /1.25, same geometry/count/damage/source frames');
}
