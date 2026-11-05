// v462: level cap 1000 with map levels spread to 1000; unlimited rebirths every 50 levels up to 1000; rebirth in Giang hồ; Ba Lăng first; crossings >= 200 px.
const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('node:assert/strict'),root=path.resolve(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8'),g=read('assets/game.hungp-v294.js');
assert(g.includes('we=1,Te=1000,Ee=9999'));assert(g.includes('Fv=1e6,Iv=5,Lv=e=>Math.min(1e3,Nv+Pv*Math.max(0,Math.floor(+e||0)))')&&g.includes('Pv=50'));
assert(g.includes('`Chuyển sinh`,()=>Xw(`reborn`)')&&fs.existsSync(path.join(root,'ui/quick/reborn.png')));assert(!g.includes('[`tx`,`Tài Xỉu`],[`reborn`,`Chuyển sinh`]'));
assert(g.includes('z.at<0?i.splice(0,0,N)')&&g.includes('b=Array.from({length:n+1},(e,k)=>k?Math.round(1e3*k/n):1)'));
const d=JSON.parse(read('docs/terrain-v462.json'));assert(d.maps.length>=10);const ctx={window:{}};vm.runInNewContext(read('js/nav-v278.js'),ctx);for(const m of d.maps)assert(ctx.window.JMO_V278[m.id].wide462);
assert(g.includes('if(z.id===53)z.m=z.m.map(m=>m===38&&e.mon[43]?43:m)')&&g.includes('free459:1,m:g.m.slice()'),'v465 humanoid monsters');
console.log(JSON.stringify({version:462,levelCap:1000,rebirthStep:50,widenedMaps:d.maps.length}));
