const fs=require('fs'),path=require('path');
function plan(files,read){
 const all=new Set(files),keep=new Set(),queue=[];
 const add=p=>{p=path.posix.normalize(p.replace(/^\.\//,''));if(all.has(p)&&!keep.has(p)){keep.add(p);if(/\.(?:js|html|css|json)$/.test(p))queue.push(p)}};
 for(const p of ['index.html','edit_map.html','sw.js','version.json','_worker.js','_headers','_redirects','_routes.json','404.html'])add(p);
 // These collections are selected through runtime IDs, animation tables and map metadata.
 for(const p of files)if(/^(?:doll|graphics|img|fx|fonts|music|snd|ui)\//.test(p)&&!p.startsWith('fx/advanced-v310/'))keep.add(p);
 for(const p of files)if(p.startsWith('assets/')&&!p.endsWith('.js'))add(p);
 while(queue.length){const p=queue.shift(),s=read(p);for(const m of s.matchAll(/[A-Za-z0-9_.\/-]+\.(?:js|css|json|html|png|webp|jpg|jpeg|svg|ico|woff2?|ttf)(?![A-Za-z0-9_])/g)){let name=m[0];if(name.startsWith('//'))continue;add(name);add(path.posix.join(path.posix.dirname(p),name))}}
 return [...keep].sort();
}
function list(root,prefix=''){let out=[];for(const d of fs.readdirSync(path.join(root,prefix),{withFileTypes:true})){if(['.git','.github','.wrangler','.pages-dist','node_modules'].includes(d.name))continue;const p=prefix?prefix+'/'+d.name:d.name;if(d.isDirectory())out.push(...list(root,p));else if(d.isFile())out.push(p)}return out}
function guard(worker,retired){
 const marker='    const url = new URL(request.url);';if(!worker.includes(marker))throw Error('Worker URL marker missing');
 const paths=[...new Set(retired.map(p=>'/'+p))].sort();
 return 'const RETIRED_ASSETS318=new Set('+JSON.stringify(paths)+');\n'+worker.replace(marker,marker+"\n    if(RETIRED_ASSETS318.has(url.pathname))return new Response('Not found',{status:404,headers:{'Cache-Control':'no-store','X-Hungp-Retired':'1'}});");
}
if(require.main===module){
 const root=path.resolve(__dirname,'..'),files=list(root),selected=plan(files,p=>fs.readFileSync(path.join(root,p),'utf8')),out=path.resolve(root,'.pages-dist');
 if(out!==path.join(root,'.pages-dist')||!out.startsWith(root+path.sep))throw Error('Invalid output path');
 fs.rmSync(out,{recursive:true,force:true});fs.mkdirSync(out);
 let bytes=0;for(const p of selected){const from=path.join(root,p),to=path.join(out,p);fs.mkdirSync(path.dirname(to),{recursive:true});fs.copyFileSync(from,to);bytes+=fs.statSync(from).size}
 if(!selected.some(p=>/^assets\/game.*\.js$/.test(p)))throw Error('Missing game module');
 for(const p of selected)if(p.startsWith('tools/')||p.startsWith('docs/')||p.startsWith('vli-pc-cai-bang-150-v247/'))throw Error('Development file in production '+p);
 // Pages should return a real 404 for removed assets instead of serving index.html.
 if(!fs.existsSync(path.join(out,'404.html')))fs.writeFileSync(path.join(out,'404.html'),'<!doctype html><html lang="vi"><meta charset="utf-8"><title>Không tìm thấy</title><p>Không tìm thấy trang hoặc tài nguyên.</p><a href="/">Về game</a></html>');
 const selectedSet=new Set(selected),cleanup=JSON.parse(fs.readFileSync(path.join(root,'tools/cleanup-v318.json'),'utf8'));
 const retired=[...files.filter(p=>!selectedSet.has(p)),...cleanup.removed.map(f=>f.p)];
 const recent=path.join(root,'tools/cleanup-v319.json');if(fs.existsSync(recent))retired.push(...JSON.parse(fs.readFileSync(recent,'utf8')).removed.map(f=>f.p));
 const worker=guard(fs.readFileSync(path.join(root,'_worker.js'),'utf8'),retired);fs.writeFileSync(path.join(out,'_worker.js'),worker);
 console.log(JSON.stringify({files:selected.length,bytes,blockedRetiredPaths:new Set(retired).size,output:'.pages-dist',scripts:selected.filter(p=>p.endsWith('.js'))}));
}
module.exports={plan,guard};