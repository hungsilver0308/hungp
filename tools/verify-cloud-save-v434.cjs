const fs=require('fs'),vm=require('vm'),path=require('path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),bridge=fs.readFileSync(path.join(root,'js/multiplayer_bridge.js'),'utf8'),server=fs.readFileSync(process.argv[2]||path.join(root,'server.js'),'utf8');
function client(seed={}){
 const map=new Map(Object.entries({volam_token:'secret',volam_username:'test',volam_sync:JSON.stringify({user:'test',rev:1,all:1}),jxidle:JSON.stringify({fac:'shaolin',name:'test',lvl:5,xp:10}),...seed})),events={},timers=[],posts=[],sockets=[],beacons=[];
 const storage={getItem:k=>map.get(k)||null,setItem:(k,v)=>map.set(k,String(v)),removeItem:k=>map.delete(k),key:i=>[...map.keys()][i],get length(){return map.size}};
 class WS{static OPEN=1;static CONNECTING=0;constructor(){this.readyState=1;this.messages=[];sockets.push(this)}send(s){this.messages.push(JSON.parse(s))}}
 const c={console:{log(){},warn(){}},Math,Date,JSON,Number,Map,Set,Blob,WebSocket:WS,localStorage:storage,document:{getElementById:()=>null},navigator:{sendBeacon:(url,data)=>{beacons.push({url,data});return true}},alert(){},confirm:()=>false,
 setTimeout:(fn,delay)=>{timers.push({fn,delay});return timers.length},clearTimeout(){},setInterval(){throw Error('periodic cloud save installed')},location:{protocol:'https:',host:'hungp.pages.dev',reload(){}},
 fetch:async(url,init)=>{if(init?.method==='POST'){posts.push({url,body:JSON.parse(init.body)});return{ok:true,status:200,json:async()=>({ok:true,rev:2})}}return{ok:true,status:200,json:async()=>({ok:true,rev:1,raw:storage.getItem('jxidle')})}}};
 c.window={S:{fac:'shaolin'},exportSave(){throw Error('use stored fixture')},addEventListener:(key,fn)=>events[key]=fn};vm.createContext(c);vm.runInContext(bridge,c);return{c,map,events,timers,posts,sockets,beacons,api:c.window.VLI_CLOUD_SAVE434,async start(){events.DOMContentLoaded();await timers.find(t=>t.delay===1500).fn();},async settle(){for(let i=0;i<10;i++)await Promise.resolve()}};
}
async function run(){
 const a=client();await a.start();for(let i=0;i<1000;i++)a.c.localStorage.setItem('jxidle',JSON.stringify({fac:'shaolin',name:'test',lvl:5,xp:11+i}));
 assert.equal(a.posts.length,0,'local autosave uploaded');assert(!a.timers.some(t=>t.delay===4000),'debounced cloud upload still present');
 assert(await a.api.manual());assert.equal(a.posts.length,1);assert.equal(a.posts[0].body.baseRev,1);assert(a.posts[0].body.saveId);
 a.events.pagehide({});a.events.pagehide({});assert.equal(a.sockets[0].messages.length,1,'duplicate lifecycle saves');assert.equal(a.sockets[0].messages[0].baseRev,2);assert(a.map.has('volam_exit_test'));
 const pending=JSON.parse(a.map.get('volam_exit_test'));assert(!('token'in pending),'pending save retained credentials');
 const b=client({volam_exit_test:JSON.stringify(pending)});await b.start();assert.equal(b.posts.length,1,'exit not retried once');assert(!b.map.has('volam_exit_test'));
 const offline=client({volam_exit_test:JSON.stringify(pending)});offline.c.fetch=async()=>{offline.posts.push({});throw Error('offline')};await offline.api.retry();await offline.api.retry();assert.equal(offline.posts.length,1,'exit retry became continuous');
 const ahead=client();ahead.c.fetch=async(url,init)=>{if(init?.method==='POST')throw Error('startup uploaded local progress');return{status:200,json:async()=>({ok:true,rev:1,raw:JSON.stringify({fac:'shaolin',name:'test',lvl:5,xp:1})})}};await ahead.start();assert.equal(ahead.posts.length,0);
 const d=client();await d.start();d.sockets[0].readyState=3;d.events.pagehide({});assert.equal(d.beacons.length,1);assert.equal(d.beacons[0].data.type,'text/plain;charset=utf-8');
 const e=client();await e.start();e.c.localStorage.setItem('jxidle',JSON.stringify({fac:'shaolin',name:'test',lvl:5,xp:10,padding:'x'.repeat(70000)}));e.sockets[0].readyState=3;e.events.pagehide({});assert.equal(e.beacons.length,0);assert(e.map.has('volam_exit_test'),'large exit lost local pending');
 const full=client();await full.start();const set=full.c.localStorage.setItem;full.c.localStorage.setItem=(k,v)=>{if(k.startsWith('volam_exit_'))throw Error('quota');set(k,v)};full.events.pagehide({});assert.equal(full.sockets[0].messages.length,1,'full browser storage blocked exit transport');
 const p=server.indexOf('function saveDb()'),q=server.indexOf('function hashPassword',p),writes=[];
 const ctx={console,Map,JSON,Number,String,Date,Promise,db:{users:{test:{username:'test',state:{fac:'shaolin',lvl:5},rev:1}}},bannedUsers:new Set(),mongoUsersCol:{bulkWrite(){throw Error('background bulk write')},async updateOne(...args){writes.push(args)}},saveDb:null,
 fs:{writeFileSync(){},existsSync:()=>true},DATA_DIR:'.',DB_FILE:'none',allFromClient:x=>x||null,stateFromRaw:s=>{try{return JSON.parse(s)}catch{return null}},cloudPayload:u=>({rev:u.rev}),sanitizeAndValidateState:(_,s)=>s};
 vm.createContext(ctx);vm.runInContext(server.slice(p,q),ctx);
 const pa=server.indexOf('async function persistUser'),pe=server.indexOf('async function loadDb',pa);vm.runInContext(server.slice(pa,pe),ctx);
 const ha=server.indexOf('// v434: authentication writes'),he=server.indexOf('\n\nloadDb();',ha);vm.runInContext(server.slice(ha,he),ctx);
 for(let i=0;i<1000;i++)ctx.saveDb();assert.equal(writes.length,0,'background Mongo writes');
 await ctx.persistAuth434({username:'test',token:'t',lastLogin:123,state:{padding:'not sent'}});assert.equal(writes.length,1);assert(!JSON.stringify(writes[0]).includes('padding'));
 const session={username:'test',user:ctx.db.users.test},data={raw:JSON.stringify({fac:'shaolin',lvl:6}),baseRev:1,saveId:'once'};
 const [one,two]=await Promise.all([ctx.saveAccount434(session,{...data}),ctx.saveAccount434(session,{...data})]);assert.equal(one.status,200);assert.equal(two.body.duplicate,true);assert.equal(writes.length,2,'same exit written twice');
 const stale=await ctx.saveAccount434(session,{...data,saveId:'other'});assert.equal(stale.status,409);assert.equal(writes.length,2);
 const unauth=await ctx.saveAccount434(null,data);assert.equal(unauth.status,401);
 ctx.mongoUsersCol.updateOne=async()=>{throw Error('offline')};const failed=await ctx.saveAccount434(session,{...data,baseRev:2,saveId:'fail'});assert.equal(failed.status,503);assert.equal(ctx.db.users.test.rev,2,'failed write advanced revision');
 assert(!server.includes('mongoUsersCol.bulkWrite'));assert(!bridge.includes('35000'));assert(server.includes("pathname === '/api/save-exit'"));
 console.log('PASS v434: 1000 local saves / 1000 server background calls cause zero uploads; explicit save, exit socket/beacon, large-save fallback, restart retry, auth-only writes, dedup, concurrent exits, conflict and failed-write rollback');
}
run().catch(e=>{console.error(e);process.exitCode=1});
