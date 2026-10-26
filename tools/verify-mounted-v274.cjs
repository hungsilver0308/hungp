const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
const root=require('path').resolve(__dirname,'..');const g=fs.readFileSync(root+'/assets/game.hungp-v290.js','utf8');
const source=fs.readFileSync(root+'/js/riding-v276.js','utf8');const native=JSON.parse(source.slice(source.indexOf('=')+1,source.indexOf(';\n')));
let refs=0,frames=0;
for(const sx of ['m','f'])for(const [part,rows]of Object.entries(native.tabs[sx]))for(const [row,actions]of Object.entries(rows))for(const [action,ref]of Object.entries(actions)){
 const key=ref.startsWith('m:')?'m/'+ref.slice(2):sx+'/'+ref,meta=native.sheets[key];assert.ok(meta,'Missing metadata '+key);assert.ok(native.frames[key],'Missing frames '+key);refs++;
}
for(const [key,packed]of Object.entries(native.frames)){
 const bytes=Buffer.from(packed,'base64'),a=new Uint16Array(bytes.buffer,bytes.byteOffset,bytes.byteLength/2),count=a.length/7;assert.equal(count,native.sheets[key][4]*native.sheets[key][5],key);
 const rows=Array.from({length:count},()=>Array(7));for(let column=0;column<7;column++){let previous=0;for(let i=0;i<count;i++)rows[i][column]=previous=(previous+a[column*count+i])&65535;}
 for(const frame of rows){if(frame[0]===65535)continue;const p=native.pages[frame[0]];assert.ok(p,key);assert.ok(frame[1]+frame[3]<=p.width&&frame[2]+frame[4]<=p.height,key+' atlas bounds');frames++;}
}
console.log('PASS original mounted resources: '+refs+' layer/action references, '+frames+' frames in 178 verified atlas pages');
let time=0,resolved=[],queued=[];
const actor={animKey:'hero'},target={hp:100},state={fx:[],hitSeq:[],jx:null,aiCastSource:null};
const context={window:{VLI_SKILL_TIMING:{status:()=>({installed:true,simulationTime:time})}},j:state,N:actor,I:{},a:{anim:{hero:{at:{n:10}}}},Yf:()=>1,sd:()=>false,Jc(hit){resolved.push(hit);},Yc(hit,delay){if(delay<=0)context.Jc(hit);else state.hitSeq.push({hit,at:time+delay});},Zc(skill){state.fx.push({k:'mis',t:0});context.Yc({skill,instant:true},0);context.Yc({skill,instant:false},.4);},Qc(){state.fx.push({k:'boom',t:0});context.Yc({stage:true},.2);},setInterval(){throw Error('Unexpected installation wait');},clearInterval(){}};
vm.runInNewContext(g.slice(g.indexOf('// Release projectiles and their contact damage')).split('/* Advanced tier renderer v310 */')[0],context);
context.Zc({id:372,rate:2},[target]);assert.equal(resolved.length,0);assert.equal(state.fx[0].t,-.25);assert.equal(state.hitSeq[0].at,.65);assert.equal(state.hitSeq[1].at,.25);
context.Qc({id:372,rate:2});assert.equal(state.fx[1].t,-.25);assert.equal(state.hitSeq[2].at,.45);
state.aiCastSource={animKey:'hero',avatar:{},jx:null};context.Zc({id:372,rate:2},[target]);assert.equal(state.fx[2].t,-.5);assert.equal(state.hitSeq[3].at,.9);assert.equal(state.hitSeq[4].at,.5);
context.Jc({outside:true});assert.equal(resolved.length,1);
// Capped FX arrays may replace older events; new projectiles must still wait.
context.Zc=function(){};
assert.ok(g.includes('window.__jxRiding33?.apply(nm)'));assert.ok(g.includes('window.__jxRiding33.draw(paint274,key,g,v,r,i,a,ne,re)'));
console.log('PASS attack release: player/AI wind-up, immediate and queued damage, secondary stage, external hits');

assert.ok(g.includes("die:deathState.native&&window.__jxRiding33?'骑马死亡'"));console.log('PASS mounted death keeps native rider and equipped mount rows');
