// v283: the mounted artwork is stored in this repository (js/riding-v276.js + img/riding-world33/*.webp) and served
// by hungp.pages.dev only. Nothing is downloaded any more; this step just checks the files (SHA-256 of every
// atlas page, and the readiness patch in the runtime).
const fs=require('fs'),path=require('path'),crypto=require('crypto');
const root=path.resolve(__dirname,'..');
const manifest=require('./riding-v274-assets.json');
const hash=b=>crypto.createHash('sha256').update(b).digest('hex');
const runtime=fs.readFileSync(path.join(root,'js/riding-v276.js'),'utf8');
const after="function ready(key,frame,dir){if(!FR76(key)?.[dir*data.sheets[key][4]+frame])return true;const s=strip(key,dir);return !!(s?.canvas.width&&s.ready.has(frame));}";
if(!runtime.includes(after))throw Error('riding-v276.js: readiness patch missing');
if(/https?:\/\/[a-z]/i.test(runtime.replace(/"(source|url)":"[^"]*"/g,'')))throw Error('riding-v276.js refers to another host');
let bad=0;for(const page of manifest.pages){const f=path.join(root,page.path);if(!fs.existsSync(f)||hash(fs.readFileSync(f))!==page.sha256){console.error('bad page '+page.path);bad++;}}
if(bad)process.exit(1);
console.log('Mounted assets ready: '+manifest.pages.length+' atlas pages in the repository, SHA-256 verified.');
