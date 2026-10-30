const fs=require('fs'),vm=require('vm');
const original=JSON.parse(fs.readFileSync('tools/maps-v419/92-original-nav.json','utf8'));
function decode(str,n){const b=Buffer.from(str,'base64'),v=new Uint8Array(n);let i=0,p=0;while(i<b.length){const value=b[i++];let count=0,s=0,c;do{c=b[i++];count+=(c&127)*2**s;s+=7}while(c&128);v.fill(value,p,p+count);p+=count}return v;}
const W=448,H=448,raw=decode(original.ok,448*448),before=Uint8Array.from(raw),lines=require('./maps-v419/corridors.json'),factor=3584/1600;
// Preserve isolated native tree/stone foot holes even if a corridor brushes one.
const protectedMask=new Uint8Array(raw.length),seen=new Uint8Array(raw.length);for(let s=0;s<raw.length;s++){if(raw[s]||seen[s])continue;const q=[s];seen[s]=1;let edge=false;for(let i=0;i<q.length;i++){const k=q[i],x=k%W,y=k/W|0;edge||=x===0||y===0||x===W-1||y===H-1;for(const [dx,dy]of [[1,0],[-1,0],[0,1],[0,-1]]){const nx=x+dx,ny=y+dy,n=ny*W+nx;if(nx<0||ny<0||nx>=W||ny>=H||raw[n]||seen[n])continue;seen[n]=1;q.push(n);}}if(!edge&&q.length<=100)for(const k of q)protectedMask[k]=1;}
const dist=(x,y,a,b)=>{const dx=b[0]-a[0],dy=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(y-a[1])*dy)/(dx*dx+dy*dy)));return Math.hypot(x-a[0]-t*dx,y-a[1]-t*dy)};
for(const line of lines)for(let y=0;y<H;y++)for(let x=0;x<W;x++){const px=(x+.5)*8/factor,py=(y+.5)*8/factor;for(let i=1;i<line.points.length;i++)if(dist(px,py,line.points[i-1],line.points[i])<=line.radius){raw[y*W+x]=1;break;}}
for(let i=0;i<raw.length;i++)if(protectedMask[i])raw[i]=0;
function encode(v){const out=[];for(let i=0;i<v.length;){let j=i+1;while(j<v.length&&v[j]===v[i])j++;out.push(v[i]);let n=j-i;do{out.push((n&127)|(n>127?128:0));n>>>=7}while(n);i=j;}return Buffer.from(out).toString('base64')}
const nav=fs.readFileSync('js/nav-v278.js','utf8'),c={window:{}};vm.runInNewContext(nav,c);const J=c.window.JMO_V278;J[92].ok=encode(raw);fs.mkdirSync('js',{recursive:true});fs.writeFileSync('js/nav-v278.js','/* Original 8px grids; Thuc Cuong Son connected paths v419. */\nwindow.JMO_V278='+JSON.stringify(J)+';\n');
console.log("Thuc Cuong Son v419 paths installed");