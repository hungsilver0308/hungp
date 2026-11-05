// v459: 10 town/village/sect maps in the training chain, 5 battlefield/siege/arena maps in a separate list; each with
// background, preview, occlusion and a walk grid that is one connected area.
const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('node:assert/strict'),root=path.resolve(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8');
const {CHAIN,FREE}=require('./build-maps-v459.cjs');const {decode}=require('./build-outdoor-v422.cjs');
const ctx={window:{}};vm.runInNewContext(read('js/nav-v278.js'),ctx);const J=ctx.window.JMO_V278;let cells=0;
for(const [id] of [...CHAIN,...FREE]){for(const f of ['img/z/'+id+'.jpg','img/map-preview-v325/'+id+'.webp','img/occlusion-v278/'+id+'.json','img/occlusion-v278/'+id+'-0.webp'])assert(fs.existsSync(path.join(root,f)),f);
 const v=J[id];assert(v&&v.map459&&v.native&&v.gw===448&&v.gh===448&&v.occ===String(id),'nav '+id);const ok=decode(v.ok),W=448,seen=new Uint8Array(ok.length),q=new Int32Array(ok.length);let comps=0,free=0;
 for(let k=0;k<ok.length;k++){if(!ok[k])continue;free++;if(seen[k])continue;comps++;let h=0,t=0;q[t++]=k;seen[k]=1;while(h<t){const a=q[h++],x=a%W,y=a/W|0;for(const n of [x?a-1:-1,x<W-1?a+1:-1,y?a-W:-1,y<W-1?a+W:-1])if(n>=0&&ok[n]&&!seen[n]){seen[n]=1;q[t++]=n;}}}
 assert.equal(comps,1,'one connected area '+id);assert(free>15000,'room for monsters '+id);cells+=free;}
for(const id of [53,377,221,960,213])assert([...CHAIN,...FREE].some(m=>m[0]===id),'required map '+id);
{const g=read('assets/game.hungp-v294.js');assert(g.includes('if(pending&&!j.free459&&oc(I.stage)>1&&I.stage>1){I.stage--;'),'death retreat stays in the map');assert(g.includes('index<=(I.lvTravel459??-1))return false;I.lvTravel459=index;'),'hand-picked map kept');}
{const g=read('assets/game.hungp-v294.js'),r=g.match(/occlusion-v278\/'\+id\+'\.json\?v=(20\d{6}-v\d{3})/)[1],m=g.match(/Qd=new Map\(\[\.\.\.\[([\d,]+)\]\.map\(e=>\[`img\/z\/`\+e\+`\.jpg`,`([^`]+)`\]\)/);assert(m&&m[2]===r,'bg version = release');for(const [id] of [...CHAIN,...FREE])assert(m[1].split(',').includes(String(id)),'bg version '+id);}
{const g=read('assets/game.hungp-v294.js');assert(g.includes('if(/^img\\/z\\/[^?#]+\\.(?:jpg|webp)$/i.test(e)){let i=e.replace('),'map backgrounds are versioned');}
console.log(JSON.stringify({version:459,chain:CHAIN.map(m=>m[1]),separate:FREE.map(m=>m[1]),walkableCells:cells}));
