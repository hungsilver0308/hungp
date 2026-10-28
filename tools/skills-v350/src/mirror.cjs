// Local read-only mirror of play.htz.vn public files (fetched once with curl, cached on disk).
const http=require('http'),fs=require('fs'),path=require('path'),{execFile}=require('child_process');
const root=path.join(__dirname,'cache');
const types={'.js':'text/javascript','.json':'application/json','.html':'text/html','.wasm':'application/wasm','.webp':'image/webp','.png':'image/png'};
http.createServer((req,res)=>{let u=new URL(req.url,'http://x');let p=u.pathname;if(p.endsWith('/'))p+='index.html';const f=path.join(root,p);
 if(!f.startsWith(root)){res.writeHead(400);return res.end()}
 const send=()=>{res.writeHead(200,{'content-type':types[path.extname(f)]||'application/octet-stream','access-control-allow-origin':'*'});fs.createReadStream(f).pipe(res)};
 if(fs.existsSync(f))return send();
 fs.mkdirSync(path.dirname(f),{recursive:true});
 execFile('curl',['-sS','-f','-m','60','--retry','3','-o',f,'https://play.htz.vn'+p],(err)=>{if(err){console.error('MISS',p,String(err).slice(0,120));try{fs.unlinkSync(f)}catch{}res.writeHead(404);return res.end()}send()});
}).listen(8120,'127.0.0.1');
