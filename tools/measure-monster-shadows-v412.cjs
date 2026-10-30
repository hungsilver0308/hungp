const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const sharp=require(path.resolve(path.dirname(process.execPath),'../node_modules/sharp'));
const root=path.resolve(__dirname,'..'),folder=path.join(__dirname,'monster-shadow-v412'),catalogue=require('./monster-shadow-v412/catalogue.json'),kinds=require('./monster-shadow-v412/kinds.json');
const quantile=(a,q)=>{const total=a.reduce((n,x)=>n+x,0),want=total*q;let sum=0;for(let k=0;k<a.length;k++){sum+=a[k];if(sum>=want)return k;}return a.length-1;};
function measure(pixels,width,x0,y0,w,h,fly){
 const mask=new Uint8Array(w*h),candidate=new Uint8Array(w*h),seed=new Uint8Array(w*h),seen=new Uint8Array(w*h),queue=[];
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){const k=((y+y0)*width+x+x0)*4,v=pixels[k+3],hi=Math.max(pixels[k],pixels[k+1],pixels[k+2]),lo=Math.min(pixels[k],pixels[k+1],pixels[k+2]),i=y*w+x;if(v>=80&&v<=160&&lo>=6&&hi<=28&&hi-lo<=3)candidate[i]=1;if(v>=124&&v<=132&&lo>=16&&hi<=20&&hi-lo<=1)seed[i]=1;}
 for(let i=0;i<candidate.length;i++){if(!candidate[i]||seen[i])continue;queue.length=0;queue.push(i);seen[i]=1;let seeds=0;for(let n=0;n<queue.length;n++){const p=queue[n],x=p%w,y=Math.floor(p/w);seeds+=seed[p];for(const k of [x?p-1:-1,x<w-1?p+1:-1,y?p-w:-1,y<h-1?p+w:-1])if(k>=0&&candidate[k]&&!seen[k]){seen[k]=1;queue.push(k);}}if(queue.length>=Math.max(8,w*h*.008)&&seeds>=queue.length*.6)for(const k of queue)mask[k]=1;}
 const masks=[];for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(mask[y*w+x]){const start=x;while(x+1<w&&mask[y*w+x+1])x++;masks.push([start,y,x-start+1,1]);}
 const rows=new Float64Array(h);let left=w,right=-1,top=h,bottom=-1;
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){const v=pixels[((y+y0)*width+x+x0)*4+3];if(v<64||mask[y*w+x])continue;rows[y]+=v;left=Math.min(left,x);right=Math.max(right,x);top=Math.min(top,y);bottom=Math.max(bottom,y);}
 if(right<0)return null;
 const y1=quantile(rows,.15),y2=quantile(rows,.7),cols=new Float64Array(w);
 for(let y=y1;y<=y2;y++)for(let x=left;x<=right;x++){const v=pixels[((y+y0)*width+x+x0)*4+3];if(v>=64&&!mask[y*w+x])cols[x]+=v;}
 const lo=quantile(cols,fly?.2:.04),hi=quantile(cols,fly?.8:.96);
 const result=[Number(((lo+hi+1)/2).toFixed(3)),Math.max(4,hi-lo+1),bottom+1,Math.max(4,y2-y1+1),left,right+1,top];if(masks.length)result.push(masks);return result;
}
(async()=>{const data={},sources=[];for(const animal of catalogue){if(data[animal.anim])continue;const fly=kinds.flying[animal.anim]||0,entry={kind:fly?'flying':'quadruped',lift:fly,states:{},ground:[]};
 for(const act of ['st','run','at','hurt']){const s=animal.states[act];if(!s)continue;const file=path.resolve(root,'../monster-shadow-assets-v412',s.f),bytes=fs.readFileSync(file),{data:p,info}=await sharp(bytes).ensureAlpha().raw().toBuffer({resolveWithObject:true}),q=s.s||1,w=Math.round(s.w*q),h=Math.round(s.h*q);if(info.width!==s.w*s.n||info.height!==s.h*s.d)throw Error('HQ atlas layout '+s.f);const legacy=await sharp(path.join(root,'img/a',s.f)).ensureAlpha().raw().toBuffer({resolveWithObject:true});let ax=s.ax*q,ay=s.ay*q;if(ax<0||ax>w)ax=Math.round(w/2);if(ay<0||ay>h*1.5)ay=h-3;const frames=[],low=[];
 for(let d=0;d<s.d;d++)for(let f=0;f<s.n;f++){const m=measure(p,info.width,f*s.w,d*s.h,s.w,s.h,fly),v=m&&m.slice(0,7).map((v,k)=>Number((v*([0,1,4,5].includes(k)?w/s.w:h/s.h)).toFixed(3)));if(m?.[7])v.push(m[7].map(r=>r.map((x,k)=>Number((x*(k%2===0?w/s.w:h/s.h)).toFixed(4)))));frames.push(v);low.push(measure(legacy.data,legacy.info.width,Math.min(f*w,legacy.info.width-w),Math.min(d*h,legacy.info.height-h),w,h,fly));}
 entry.states[act]={f:s.f,n:s.n,d:s.d,ms:s.ms,w,h,ax,ay,frames,low};sources.push({file:'img/monsters-hq-v250/'+s.f,sha256:crypto.createHash('sha256').update(bytes).digest('hex'),frames:frames.length});
 }
 const st=entry.states.st,run=entry.states.run;for(const quality of ['frames','low']){const ground=[];for(let d=0;d<8;d++){const stDir=Math.floor(d*st.d/8),standing=st[quality].slice(stDir*st.n,(stDir+1)*st.n).filter(Boolean);let foot=Math.max(...standing.map(x=>x[2]-st.ay)),span=standing.map(x=>x[1]).sort((a,b)=>a-b)[Math.floor(standing.length/2)];if(fly)for(const state of [st,run].filter(Boolean)){const rd=Math.floor(d*state.d/8),running=state[quality].slice(rd*state.n,(rd+1)*state.n).filter(Boolean);foot=Math.max(foot,...running.map(x=>x[2]-state.ay));}ground.push([Number(foot.toFixed(4)),span]);}entry[quality==='frames'?'ground':'lowGround']=ground;}
 data[animal.anim]=entry;
 }
 fs.writeFileSync(path.join(folder,'profiles.json'),JSON.stringify(data)+'\n');fs.writeFileSync(path.join(folder,'sources.json'),JSON.stringify({models:Object.keys(data).length,templates:catalogue.length,frames:sources.reduce((n,x)=>n+x.frames,0),sources},null,2)+'\n');console.log({models:Object.keys(data).length,templates:catalogue.length,frames:sources.reduce((n,x)=>n+x.frames,0)});
})().catch(e=>{console.error(e);process.exitCode=1});
