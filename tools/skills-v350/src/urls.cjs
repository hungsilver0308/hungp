const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const paths=JSON.parse(fs.readFileSync(process.argv[2],'utf8'));const b=await chromium.launch();const p=await b.newPage();
await p.goto('http://127.0.0.1:8120/client-config.js');await p.evaluate(()=>{window.JXWEB_CONFIG={bridge:'',resBase:'',gateway:'',nativePlace:1,report:'',zalo:''}});
const r=await p.evaluate(async(paths)=>{const R=await import('http://127.0.0.1:8120/js/m/ea2024dbcb.js');return paths.map(x=>R.resUrl(R.resNorm(x)))},paths);
fs.writeFileSync(process.argv[3],r.join('\n')+'\n');console.log(r.length,r.slice(0,3));await b.close()})();
