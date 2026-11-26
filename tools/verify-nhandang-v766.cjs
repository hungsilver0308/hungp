// v766: Nhạn Đãng sơn (195) rebuilt from the native scene as a 3584 px window like the other maps.
const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('node:assert/strict'),root=path.resolve(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8');
const c={window:{}};vm.runInNewContext(read('js/nav-v278.js'),c);const v=c.window.JMO_V278[195];
assert(v&&v.nhan766&&v.native&&v.outdoor422,'flags');assert.deepEqual([v.w,v.h,v.gw,v.gh,v.cw,v.ch],[3584,3584,448,448,8,8]);assert.deepEqual(Array.from(v.off),[29696,8704]);assert.equal(v.occ,'195-v766');
for(const f of ['img/z/195.jpg','img/map-preview-v325/195.webp','img/occlusion-v278/195-v766.json','img/occlusion-v278/195-v766-0.webp'])assert(fs.existsSync(path.join(root,f)),f);
const jpg=fs.readFileSync(path.join(root,'img/z/195.jpg'));let i=2,W=0,H=0;while(i<jpg.length){const m=jpg[i+1],L=jpg.readUInt16BE(i+2);if(m>=0xc0&&m<=0xc2){H=jpg.readUInt16BE(i+5);W=jpg.readUInt16BE(i+7);break;}i+=2+L;}assert.deepEqual([W,H],[3584,3584],'background size');
const b=Buffer.from(v.ok,'base64'),ok=new Uint8Array(448*448);let p=0;for(let k=0;k<b.length;){const val=b[k++];let n=0,s=0,q;do{q=b[k++];n+=(q&127)*2**s;s+=7;}while(q&128);ok.fill(val,p,p+n);p+=n;}assert.equal(p,ok.length);
const seen=new Uint8Array(ok.length),Q=new Int32Array(ok.length);let comps=0,free=0;for(let k=0;k<ok.length;k++){if(!ok[k])continue;free++;if(seen[k])continue;comps++;let h=0,t=0;Q[t++]=k;seen[k]=1;while(h<t){const a=Q[h++],x=a%448,y=a/448|0;for(const n of [x?a-1:-1,x<447?a+1:-1,y?a-448:-1,y<447?a+448:-1])if(n>=0&&ok[n]&&!seen[n]){seen[n]=1;Q[t++]=n;}}}
assert.equal(comps,1,'one connected area');assert(free*64>4.5e6,'walkable area above the old 2304 crop ('+free*64+' px²)');
const occ=JSON.parse(read('img/occlusion-v278/195-v766.json'));assert(occ.objects.length>100,'native occluders');
console.log(JSON.stringify({version:766,map:195,size:[W,H],walkablePx2:free*64,occluders:occ.objects.length}));
