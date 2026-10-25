// Reproduce the original mounted artwork locally; never hotlink game runtime assets.
const fs=require('fs'),path=require('path'),https=require('https'),crypto=require('crypto');
const root=path.resolve(__dirname,'..');
const manifest=require('./riding-v274-assets.json');
const hash=b=>crypto.createHash('sha256').update(b).digest('hex');
function download(url){return new Promise((resolve,reject)=>{const req=https.get(url,res=>{if(res.statusCode!==200){res.resume();return reject(Error('HTTP '+res.statusCode+' '+url));}const parts=[];res.on('data',b=>parts.push(b));res.on('end',()=>resolve(Buffer.concat(parts)));res.on('error',reject);});req.setTimeout(60000,()=>req.destroy(Error('Download timeout')));req.on('error',reject);});}
async function ensure(url,file,sha){if(fs.existsSync(file)&&hash(fs.readFileSync(file))===sha)return;for(let attempt=0;attempt<3;attempt++){try{const b=await download(url);if(hash(b)!==sha)throw Error('Source checksum mismatch '+url);fs.mkdirSync(path.dirname(file),{recursive:true});fs.writeFileSync(file,b);return;}catch(e){if(attempt===2)throw e;}}}
(async()=>{
 const source=path.join(root,'js/riding-v276.js');
 await ensure(manifest.source,source,manifest.sha256);
 const original=fs.readFileSync(source,'utf8');const before="function ready(key,frame,dir){if(!FR76(key)?.[dir*data.sheets[key][4]+frame])return true;return !!poseFor(key,frame,dir);}",after="function ready(key,frame,dir){if(!FR76(key)?.[dir*data.sheets[key][4]+frame])return true;const s=strip(key,dir);return !!(s?.canvas.width&&s.ready.has(frame));}";if(!original.includes(before))throw Error('Missing original readiness function');fs.writeFileSync(source,original.replace(before,after));
 let next=0;await Promise.all(Array.from({length:6},async()=>{while(next<manifest.pages.length){const page=manifest.pages[next++];await ensure('https://jxhungp.pages.dev/'+page.path,path.join(root,page.path),page.sha256);}}));
 console.log('Mounted assets ready: '+manifest.pages.length+' original atlas pages, SHA-256 verified.');
})().catch(e=>{console.error(e.message);process.exitCode=1;});
