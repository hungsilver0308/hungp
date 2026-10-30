const fs=require('fs'),vm=require('vm'),path=require('path');
const root=path.resolve(__dirname,'..'),geometry=require('./maps-v421/geometry.json'),W=448,H=448;
function inside(x,y,p){let hit=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const a=p[i],b=p[j];if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])hit=!hit;}return hit;}
function build(){const cells=new Uint8Array(W*H).fill(1);for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(x<2||y<2||x>=W-2||y>=H-2)cells[y*W+x]=0;
for(const c of geometry.colliders)for(const [y,x,n]of c.runs)cells.fill(0,y*W+x,y*W+x+n);
for(const c of geometry.cliffs)for(let y=0;y<H;y++)for(let x=0;x<W;x++){const px=x*8+4,py=y*8+4;if([[-8,0],[8,0],[0,-8],[0,8],[0,0]].some(([dx,dy])=>inside(px+dx,py+dy,c.polygon)))cells[y*W+x]=0;}
return cells;}
function encode(v){const out=[];for(let i=0;i<v.length;){let j=i+1;while(j<v.length&&v[j]===v[i])j++;out.push(v[i]);let n=j-i;do{out.push((n&127)|(n>127?128:0));n>>>=7;}while(n);i=j;}return Buffer.from(out).toString('base64');}
if(require.main===module){const file=path.join(root,'js/nav-v278.js'),c={window:{}};vm.runInNewContext(fs.readFileSync(file,'utf8'),c);c.window.JMO_V278[167].ok=encode(build());fs.writeFileSync(file,'/* Map 167: solid rock silhouettes, tree roots and cliff faces v421. */\nwindow.JMO_V278='+JSON.stringify(c.window.JMO_V278)+';\n');console.log('Map 167 collision geometry installed');}
module.exports={build,inside};
