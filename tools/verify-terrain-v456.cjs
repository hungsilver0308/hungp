// v456: outdoor cliff/wall/shore blocking from the original barrier; v453 crossings kept and ~100 px wide; every map stays one connected walkable area.
const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('node:assert/strict'),root=path.resolve(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8');
const {decode}=require('./build-outdoor-v422.cjs'),{navV453}=require('./nav-v456-base.cjs');
const ctx={window:{}};vm.runInNewContext(read('js/nav-v278.js'),ctx);const J=ctx.window.JMO_V278,doc=JSON.parse(read('docs/terrain-v456.json')),links=JSON.parse(read('docs/connectivity-v453.json'));
assert(/^\/\* v(4(5[679]|6[1-9]|[7-9][0-9])|5[0-9][0-9]|[6-9][0-9][0-9]):/.test(read('js/nav-v278.js')));assert.equal(navV453(read('js/nav-v278.js')).length>1e5,true);
let blocked=0,opened=0,crossPts=0,wide=0;const W=448;
for(const m of doc.maps){const v=J[m.id];assert(v&&v.terrain456&&v.outdoor422,'map '+m.id);assert.notEqual(m.id,37,'town untouched');assert.notEqual(m.id,195,'Nhan Dang untouched');
 const now=decode(require('./nav-v456-base.cjs').ok462(m.id,v)),base=decode(m.base453),op=decode(m.opened);let b=0,o=0;
 for(let k=0;k<now.length;k++){if(base[k]&&!now[k])b++;if(now[k]&&!base[k]){o++;assert(op[k],'unlisted opening '+m.id+' '+k);}}
 assert.equal(b,m.blockedCells);assert.equal(o,m.openedCells);blocked+=b;opened+=o;
 const seen=new Uint8Array(now.length),q=new Int32Array(now.length);let comps=0;for(let k=0;k<now.length;k++){if(!now[k]||seen[k])continue;let h=0,t=0;q[t++]=k;seen[k]=1;while(h<t){const a=q[h++],x=a%W,y=a/W|0;for(const n of [x?a-1:-1,x<W-1?a+1:-1,y?a-W:-1,y<W-1?a+W:-1])if(n>=0&&now[n]&&!seen[n]){seen[n]=1;q[t++]=n;}}if(t>=64)comps++;}
 assert.equal(comps,1,'one connected area '+m.id);
 const L=links.maps.find(x=>x.id===m.id);for(const c of (L&&L.connections)||[])for(const p of c.paths)for(const [x,y] of p.points){const cx=x/8|0,cy=y/8|0,k=cy*W+cx;if(!base[k])continue;assert(now[k],'crossing kept '+m.id+' '+x+','+y);crossPts++;
  let run=0;for(const [dx,dy] of [[1,0],[0,1]]){let r=1;for(let s=1;s<20&&now[(cy+dy*s)*W+cx+dx*s];s++)r++;for(let s=1;s<20&&now[(cy-dy*s)*W+cx-dx*s];s++)r++;run=Math.max(run,r);}if(run>=12)wide++;}}
assert(blocked>100000,'cliff feet and shores blocked: '+blocked);assert(crossPts>100);assert(wide/crossPts>.95,'crossings ~100 px wide: '+wide+'/'+crossPts);
console.log(JSON.stringify({version:456,maps:doc.maps.length,blockedCells:blocked,openedCells:opened,crossingPoints:crossPts,wideCrossingPoints:wide}));
