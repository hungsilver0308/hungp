// v371: Điểm Thương sơn (167) and Sa Mạc 1 (225) use new windows of their original scenes (play.htz.vn data, no
// empty ground), every map runs on its native 8px grid, and the maps rebuilt from the original carry occlusion masks.
const fs=require('fs'),assert=require('node:assert/strict'),crypto=require('crypto');
global.window={};require('../js/nav-v278.js');const J=window.JMO_V278,M=JSON.parse(fs.readFileSync('tools/maps-v371/manifest.json','utf8')).maps;
const sha=f=>crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');
const zones=[140,2,195,3,7,19,70,43,179,92,90,193,74,145,21,41,122,167,42,56,68,342,341,319,224,320,123,225,226,93,75,227,321,322,336,340,201,205,37];
for(const id of zones){const v=J[id];assert(v&&v.native&&v.gw===448&&v.gh===448/* v766: Nhạn Đãng sơn is 3584 px too */&&v.ok,'native walk grid '+id)}
const unrle=(t,n)=>{const b=Buffer.from(t,'base64'),o=new Uint8Array(n);let i=0,p=0;while(i<b.length){const v=b[i++];let c=0,s=0;for(;;){const x=b[i++];c|=(x&127)<<s;s+=7;if(x<128)break}o.fill(v,p,p+c);p+=c}return o};
assert.deepEqual(J[167].off,[23552,6144],'Điểm Thương new window');assert.deepEqual(J[225].off,[5632,2048],'Sa Mạc 1 own window');assert.notEqual(J[225].ok,J[224].ok,'Sa Mạc 1 no longer reuses Sa mạc địa biểu');
for(const id of ['167','225']){assert.equal(sha('img/z/'+id+'.jpg'),M[id].backgroundSha256,'background '+id);assert.equal(sha('img/map-preview-v325/'+id+'.webp'),M[id].previewSha256,'preview '+id);
 const g=unrle(J[id].ok,448*448);let free=0;for(const x of g)free+=x;assert(free>448*448*.2,'walkable '+id);
 const jpg=fs.readFileSync('img/z/'+id+'.jpg');let k=2,size=null;while(k<jpg.length){if(jpg[k]!==0xFF){k++;continue}const m=jpg[k+1];if(m>=0xC0&&m<=0xC2){size=[jpg.readUInt16BE(k+7),jpg.readUInt16BE(k+5)];break}k+=2+jpg.readUInt16BE(k+2)}assert.deepEqual(size,[3584,3584],'background size '+id);}
for(const id of ['167','225','42','226','227','321']){assert.equal(J[id].occ,id,'occlusion id '+id);assert.equal(sha('img/occlusion-v278/'+id+'.json'),M[id].occlusionSha256,'occlusion '+id);const o=JSON.parse(fs.readFileSync('img/occlusion-v278/'+id+'.json','utf8'));assert(o.pages===1&&o.objects.length>50&&fs.existsSync('img/occlusion-v278/'+id+'-0.webp'),'occlusion pages '+id)}
const bundle=fs.readFileSync('assets/game.hungp-v294.js','utf8'),release=JSON.parse(fs.readFileSync('version.json','utf8')).version;
assert(bundle.includes("['img/z/167.jpg','"+release+"'],['img/z/225.jpg','"+release+"']")&&bundle.includes("occlusion-v278/'+id+'.json?v="+release),'cache versions');
// v373: Điểm Thương sơn also has many small paths between woods and roads (see docs/v373.md)
// v372: the large areas of Điểm Thương sơn (roads and woods) and Sa Mạc 1 (cave halls) are joined: real A* routes between them.
{const vm=require('vm'),g=bundle,part=(a,b)=>g.slice(g.indexOf(a),g.indexOf(b,g.indexOf(a)+a.length)),pts=JSON.parse(fs.readFileSync('tools/maps-v371/join-points.json','utf8'));
 for(const id of ['167','225']){const c={window,atob:s=>Buffer.from(s,'base64').toString('binary'),Math,performance:{now:()=>0},Ht:{key:+id},D:{w:3584,h:3584},N:{x:1800,y:1800},V:{x:0,y:0},M:{w:3584,h:3584},I:{},u:(v,a,b)=>Math.max(a,Math.min(b,v))};vm.createContext(c);vm.runInContext(part('function __nav278Decode(','function Wt('),c);c.Ht.g=c.__nav278Decode(J[id]);vm.runInContext(part('var Gt=','var sn='),c);c.qt=3;
  assert(c.Ht.g.free>448*448*.6,'joined walkable area '+id);const G=c.Ht.g,seen=new Uint8Array(448*448),q=[],k0=(pts[id][0][1]>>3)*448+(pts[id][0][0]>>3);seen[k0]=1;q.push(k0);
  // walking steps of the game's A* (no corner cutting): 4-neighbour connectivity
  while(q.length){const k=q.pop(),x=k%448,y=k/448|0;for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const nx=x+dx,ny=y+dy,n=ny*448+nx;if(nx>=0&&ny>=0&&nx<448&&ny<448&&!seen[n]&&G.ok[n]){seen[n]=1;q.push(n)}}}
  for(const p of pts[id])assert(seen[(p[1]>>3)*448+(p[0]>>3)],'area joined '+id+' '+p);
  const s0=c.Yt(...pts[id][0]),near=c.Yt(pts[id][0][0]+300,pts[id][0][1]);assert(c.$t(...s0,...near),'A* inside '+id)}}
// v375: Sa Mạc 1 open cliff paths keep actors unfaded
{const o=JSON.parse(fs.readFileSync('img/occlusion-v278/225.json','utf8'));assert(Array.isArray(o.clear)&&o.clear.length===4,'225 clear rects');assert(bundle.includes('S.scene={bins,clear:data.clear||null}')&&bundle.includes('S.scene.clear.some('),'occlusion clear rects in the engine')}
console.log('PASS v371: '+zones.length+' maps on native grids; 167 and 225 new original windows; occlusion for 42, 167, 225, 226, 227, 321');
