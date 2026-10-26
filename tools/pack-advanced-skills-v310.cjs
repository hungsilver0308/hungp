const fs=require('fs'),path=require('path'),crypto=require('crypto'),sharp=require(path.resolve(path.dirname(process.execPath),'../node_modules/sharp'));
(async()=>{const data=JSON.parse(fs.readFileSync('tools/skills-v310/data.json')),resources=JSON.parse(fs.readFileSync('tools/skills-v310/resources.json')),byFile=new Map;function walk(value){if(!value||typeof value!=='object')return;if(value.f&&value.n){if(!byFile.has(value.f))byFile.set(value.f,[]);byFile.get(value.f).push(value)}for(const v of Object.values(value))if(v&&typeof v==='object')walk(v)}walk(data);const changes=[];
for(const record of resources){const sprites=byFile.get(record.path),s=sprites?.[0];if(!s||s.rects||record.width<=4096||s.cols)continue;const bytes=fs.readFileSync(record.path),cols=Math.max(1,Math.floor(4096/s.w)),rows=Math.ceil(s.n/cols),width=cols*s.w,height=rows*s.h*(s.d||1),pieces=[];
 const source=await sharp(bytes).ensureAlpha().raw().toBuffer(),packed=Buffer.alloc(width*height*4);
 for(let dir=0;dir<(s.d||1);dir++)for(let f=0;f<s.n;f++)for(let y=0;y<s.h;y++){
  const from=((dir*s.h+y)*record.width+f*s.w)*4,to=(((dir*rows+Math.floor(f/cols))*s.h+y)*width+(f%cols)*s.w)*4;
  source.copy(packed,to,from,from+s.w*4);
 }
 const output=await sharp(packed,{raw:{width,height,channels:4}}).webp({lossless:true,effort:5}).toBuffer();
 // Compare every premultiplied visible pixel before replacing the source atlas.
 for(let dir=0;dir<(s.d||1);dir++)for(let f=0;f<s.n;f++){
  const a=await sharp(bytes).extract({left:f*s.w,top:dir*s.h,width:s.w,height:s.h}).ensureAlpha().raw().toBuffer(),b=await sharp(output).extract({left:f%cols*s.w,top:(dir*rows+Math.floor(f/cols))*s.h,width:s.w,height:s.h}).ensureAlpha().raw().toBuffer();
  for(let i=0;i<a.length;i+=4){if(a[i+3]!==b[i+3]||a[i+3]&&(a[i]!==b[i]||a[i+1]!==b[i+1]||a[i+2]!==b[i+2]))throw Error('Pixel mismatch '+record.path+' '+f)}
 }
 fs.writeFileSync(record.path,output);for(const sprite of sprites)sprite.cols=cols;changes.push({path:record.path,from:[record.width,record.height],to:[width,height],frames:s.n*(s.d||1),pixelsPreserved:true});record.originalSha256=record.sha256;record.sha256=crypto.createHash('sha256').update(output).digest('hex');record.width=width;record.height=height;record.bytes=output.length;record.transform='lossless-grid-wrap';
}
fs.writeFileSync('tools/skills-v310/data.json',JSON.stringify(data,null,2)+'\n');fs.writeFileSync('tools/skills-v310/resources.json',JSON.stringify(resources,null,2)+'\n');fs.writeFileSync('tools/skills-v310/repacked.json',JSON.stringify(changes,null,2)+'\n');console.log(changes);
})().catch(e=>{console.error(e.stack);process.exitCode=1});
