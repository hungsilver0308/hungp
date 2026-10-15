const cp=require('child_process'),fs=require('fs'),path=require('path');
const root=path.resolve(__dirname,'..'),rows=[];
for(const scenario of ['wide','mixed','crowded']){
 const results=[];
 for(const baseline of [true,false]){
  const args=[path.join(__dirname,'benchmark-runtime-perf-browser.cjs')];
  if(baseline)args.push('--baseline');if(scenario==='mixed')args.push('--mixed');if(scenario==='crowded')args.push('--crowded');
  const output=cp.execFileSync(process.execPath,args,{cwd:root,encoding:'utf8',maxBuffer:4*1024*1024});
  results.push(JSON.parse(output.trim().split('\n').at(-1)));
 }
 const [before,after]=results;
 const row={scenario,before,after,cpuTimeReductionPercent:100*(1-after.totalMs.mean/before.totalMs.mean)};rows.push(row);
 console.log(JSON.stringify({scenario,beforeMs:before.totalMs.mean,afterMs:after.totalMs.mean,reductionPercent:row.cpuTimeReductionPercent}));
}
fs.writeFileSync(path.join(root,'tools/runtime-performance-v226.json'),JSON.stringify({baseline:'game.hungp-v204',optimized:'game.hungp-v205',measurement:'Main-thread tick + Canvas command submission time; not end-to-end GPU frame time or a device FPS guarantee.',rows},null,2));
