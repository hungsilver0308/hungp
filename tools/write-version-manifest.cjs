const fs=require('fs'),path=require('path');const root=path.resolve(__dirname,'..');
const html=fs.readFileSync(path.join(root,'index.html'),'utf8'),version=html.match(/<meta name="game-version" content="([a-zA-Z0-9._-]+)"/)?.[1];
if(!version)throw Error('Missing game-version meta');
let old={};try{old=JSON.parse(fs.readFileSync(path.join(root,'version.json'),'utf8'))}catch{}
const message=old.version===version&&typeof old.message==='string'?old.message:'Có bản game mới. Lưu nhân vật và cập nhật ngay.';
fs.writeFileSync(path.join(root,'version.json'),JSON.stringify({version,message},null,2)+'\n');console.log('Published version manifest: '+version);
