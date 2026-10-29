// resLoad original resources through the local mirror. Usage: node rl.cjs OUTDIR paths.json  (paths: GBK bytes as latin1)
// Output: OUTDIR/index.json {path: file} and the files.
const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const out=process.argv[2];const paths=JSON.parse(fs.readFileSync(process.argv[3],'utf8'));fs.mkdirSync(out,{recursive:true});
const idxFile=out+'/index.json';const idx=fs.existsSync(idxFile)?JSON.parse(fs.readFileSync(idxFile,'utf8')):{};
const b=await chromium.launch();const p=await b.newPage();
await p.goto('http://127.0.0.1:8120/client-config.js');await p.evaluate(()=>{window.JXWEB_CONFIG={bridge:'',resBase:'',gateway:'',nativePlace:1,report:'',zalo:''}});
const todo=paths.filter(x=>!(x in idx));let i=0,ok=0,miss=0;const conc=+(process.env.CONC||8);
async function worker(){while(i<todo.length){const x=todo[i++];
 const r=await p.evaluate(async(x)=>{const R=await import('http://127.0.0.1:8120/js/m/ea2024dbcb.js');try{const d=await R.resLoad(x);if(!d)return null;const u=d instanceof Uint8Array?d:new Uint8Array(d.buffer||d);let s='';for(let k=0;k<u.length;k+=8192)s+=String.fromCharCode.apply(null,u.subarray(k,k+8192));return btoa(s)}catch(e){return null}},x);
 if(!r){idx[x]=null;miss++;continue}const name='f'+Object.keys(idx).length+'_'+i+'.bin';fs.writeFileSync(out+'/'+name,Buffer.from(r,'base64'));idx[x]=name;ok++;
 if((ok+miss)%200===0){fs.writeFileSync(idxFile,JSON.stringify(idx));console.log('progress',ok,miss,todo.length)}}}
await Promise.all(Array.from({length:conc},worker));fs.writeFileSync(idxFile,JSON.stringify(idx));console.log('done ok',ok,'miss',miss);await b.close()})();
