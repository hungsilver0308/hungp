const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const paths=JSON.parse(process.argv[2].startsWith('[')?process.argv[2]:fs.readFileSync(process.argv[2],'utf8'));const b=await chromium.launch();const p=await b.newPage();
await p.goto('http://127.0.0.1:8120/client-config.js');await p.evaluate(()=>{window.JXWEB_CONFIG={bridge:'',resBase:'',gateway:'',nativePlace:1,report:'',zalo:''}});
const r=await p.evaluate(async(paths)=>{const R=await import('http://127.0.0.1:8120/js/m/ea2024dbcb.js');const out={};for(const pth of paths){const u8=await R.resLoad(pth);if(!u8){out[pth]=null;continue}let bin='';for(let i=0;i<u8.length;i+=8192)bin+=String.fromCharCode(...u8.subarray(i,i+8192));out[pth]=btoa(bin)}return out},paths);
const D=process.env.SPRDIR||'spr';fs.mkdirSync(D,{recursive:true});for(const [k,v] of Object.entries(r)){const name=require('crypto').createHash('sha1').update(k,'latin1').digest('hex').slice(0,16)+'.spr';if(v)fs.writeFileSync(D+'/'+name,Buffer.from(v,'base64'));console.log(k.length,name,v?v.length:null)}
await b.close()})().catch(e=>{console.error(e.stack);process.exit(1)});
