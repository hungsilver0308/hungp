// v827: switching characters no longer uploads the character being left into slot 1, and an upload never replaces a
// different, higher character of the account unasked. Server: the level check compares with the same stored character.
const fs=require('fs'),vm=require('vm'),path=require('path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),bridge=fs.readFileSync(path.join(root,'js/multiplayer_bridge.js'),'utf8'),server=fs.readFileSync(process.argv[2]||path.join(root,'server.js'),'utf8');
const ch=(lvl,id)=>JSON.stringify({fac:'kunlun',name:'Côn Lôn phái',lvl,xp:1,rankId:id});
function client(seed,meta,slot){
 const map=new Map(Object.entries({volam_token:'t',volam_username:'u',volam_sync:JSON.stringify({user:'u',rev:5,all:1,meta}),...seed})),events={},sockets=[],posts=[],dialogs=[];
 const storage={getItem:k=>map.has(k)?map.get(k):null,setItem:(k,v)=>map.set(k,String(v)),removeItem:k=>map.delete(k),key:i=>[...map.keys()][i],get length(){return map.size}};
 class WS{static OPEN=1;constructor(){this.readyState=1;this.messages=[];sockets.push(this)}send(s){this.messages.push(JSON.parse(s))}}
 const c={console:{log(){},warn(){}},Math,Date,JSON,Number,Map,Set,Blob,Promise,WebSocket:WS,localStorage:storage,document:{getElementById:()=>null},navigator:{},alert(){},confirm:t=>{dialogs.push(t);return false},
  setTimeout:()=>0,clearTimeout(){},location:{protocol:'https:',host:'x',reload(){}},fetch:async(u,i)=>{posts.push(JSON.parse(i.body));return{status:200,json:async()=>({ok:true,rev:6})}}};
 c.window={SLOT:slot,S:null,addEventListener:(k,f)=>events[k]=f};vm.createContext(c);vm.runInContext(bridge,c);
 return {c,map,events,sockets,posts,dialogs};
}
(async()=>{
 // 1. playing slot 2 (a level 4 character), slot 1 holds the level 181 one; opening the character menu writes "menu" and reloads.
 const meta={jxidle:{id:'B',name:'Côn Lôn phái',lvl:181},jxidle_2:{id:'A',name:'Côn Lôn phái',lvl:3}};
 const run=async(seed,slot)=>{const a=client(seed,meta,slot),T=[];a.c.setTimeout=(f,d)=>{T.push([f,d]);return T.length};
  a.c.window.S={fac:'kunlun'};a.c.window.exportSave=()=>Buffer.from(JSON.stringify({d:ch(4,'A'),h:'x'})).toString('base64');a.c.atob=s=>Buffer.from(s,'base64').toString('binary');a.c.escape=escape;
  a.c.fetch=async(u,i)=>{if(i&&i.method==='POST'){a.posts.push(JSON.parse(i.body));return{status:200,json:async()=>({ok:true,rev:6})}}return{status:200,json:async()=>({ok:true,rev:5,all:JSON.stringify({jxidle:ch(181,'B'),jxidle_2:ch(3,'A')})})}};
  a.events.DOMContentLoaded();await T.find(x=>x[1]===1500)[0]();a.events.pagehide({});return a};
 const a=await run({jxidle:ch(181,'B'),jxidle_2:ch(3,'A'),jxidle_slot:'menu'},1);
 const m=JSON.parse(a.sockets[0].messages.find(x=>x.type==='save_exit').all);
 assert.equal(JSON.parse(m.jxidle).lvl,181,'slot 1 replaced by the character being left');assert.equal(JSON.parse(JSON.parse(m.jxidle_2).d).lvl,4);
 // the same with the old slot reading (no window.SLOT) would have put the level 4 character into slot 1: the guard still stops it
 const b=await run({jxidle:ch(181,'B'),jxidle_2:ch(3,'A'),jxidle_slot:'menu'},undefined);
 assert.equal(b.sockets[0].messages.filter(x=>x.type==='save_exit').length,0,'exit save replaced slot 1 (181) by a level 4 character');
 // 2. risky upload: slot 1 of this browser holds a different, lower character than the account's slot 1
 assert(/function risky\(all\)/.test(bridge)&&/if\(risky\(all\)\.length\)\{updateCloudStatus/.test(bridge),'exit save does not check the account');
 assert(/Number\.isInteger\(g\) && g >= 0/.test(bridge),'slot from jxidle_slot');
 // server: baseline from the same stored character
 const s=server.indexOf('function baseState827'),e=server.indexOf('const cloudWrites434',s);assert(s>0);
 const ctx={JSON,Number,Object,stateFromRaw:x=>{try{return JSON.parse(x)}catch{return null}}};vm.createContext(ctx);vm.runInContext(server.slice(s,e),ctx);
 const u={state:{lvl:3,xp:0},all:JSON.stringify({jxidle:ch(181,'B'),jxidle_2:ch(3,'A')})};
 assert.equal(ctx.baseState827(u,{lvl:189,rankId:'B'}).lvl,181);assert.equal(ctx.baseState827(u,{lvl:5,rankId:'A'}).lvl,3);assert.equal(ctx.baseState827(u,{lvl:50,rankId:'C'}).lvl,50);
 assert(server.includes('sanitizeAndValidateState(baseState827(user,data.state),data.state,key)'));
 console.log('PASS v827: exit save keeps each character in its own slot (game SLOT, not "menu"), risky uploads guarded, server level check per stored character');
})().catch(e=>{console.error(e);process.exitCode=1});
