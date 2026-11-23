// v458: first paint no longer waits for the 9 MB of riding/nav/pack data, static files are cached between visits, unused files removed.
const fs=require('fs'),path=require('path'),assert=require('node:assert/strict'),root=path.resolve(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8');
const html=read('index.html');
for(const s of ['riding-v276.js','riding-extra-v351.js','nav-v278.js','jxpack-v282.js']){const m=html.match(new RegExp('<script[^>]*src="\\./js/'+s.replace(/\./g,'\\.')+'[^"]*"[^>]*>'));assert(m&&/\sdefer[\s>]/.test(m[0]),'deferred '+s);}
const order=['riding-v276.js','riding-extra-v351.js','nav-v278.js','jxpack-v282.js','game.hungp-v294.js'].map(s=>html.indexOf(s));assert(order.every((v,i)=>v>0&&(!i||v>order[i-1])),'deferred data runs before the game module');
assert(/<div id="boot458"[^>]*>[\s\S]*?Đang tải dữ liệu game…/.test(html)&&html.includes("getElementById('boot458')")&&html.includes("DOMContentLoaded"),'loading scene until DOMContentLoaded (v722: same scene as the map loading)');
const h=read('_headers');assert(/\/version\.json\n\s+Cache-Control: no-store/.test(h));assert(/\/index\.html\n\s+Cache-Control: no-cache/.test(h));for(const d of ['js','assets','img','doll','fx','ui','snd','music'])assert(new RegExp('/'+d+'/\\*\\n\\s+Cache-Control: public, max-age=3600, stale-while-revalidate=604800').test(h),'cache '+d);
const c=JSON.parse(read('tools/cleanup-v458.json'));assert(c.removed.length>=300);for(const f of c.removed)assert(!fs.existsSync(path.join(root,f.p)),'removed '+f.p);
assert.deepEqual(fs.readdirSync(path.join(root,'assets')).filter(f=>/^game\..*\.js$/.test(f)).sort(),['game.hungp-v290.js','game.hungp-v294.js']);
console.log(JSON.stringify({version:458,deferredBytes:['riding-v276.js','riding-extra-v351.js','nav-v278.js','jxpack-v282.js'].reduce((a,s)=>a+fs.statSync(path.join(root,'js',s)).size,0),removedFiles:c.removed.length,removedBytes:c.bytes}));
