{
const fs=require('fs');let s=fs.readFileSync('assets/game.hungp-v286.js','utf8');function replace(a,b){if(!s.includes(a))throw Error('Missing '+a.slice(0,90));s=s.replace(a,b)}
replace('function xm(',fs.readFileSync('js/mounted-cloak-seat-v308.extension.js','utf8')+'\nfunction xm(');
replace('});let ne=nm.foot[0],re=nm.foot[1],ie=0,','});_=vliMountedLayers308(f,_,t,dyingHorse);let ne=nm.foot[0],re=nm.foot[1],ie=0,');
replace('paint274.globalAlpha=1;for(let','paint274.globalAlpha=1;const riderOffset308=dyingHorse?0:vliMountedRiderOffset308(f,a);for(let');
replace('window.__jxRiding33?.has(key)?window.__jxRiding33.draw(paint274',"const rider308=sm[o]!=='horse';if(rider308&&riderOffset308){paint274.save();paint274.translate(0,riderOffset308)}window.__jxRiding33?.has(key)?window.__jxRiding33.draw(paint274");
replace('s&&dyingHorse&&!deathState.native&&paint274.restore();ie=Math.max(ie,(re-f)*a)','if(rider308&&riderOffset308)paint274.restore();s&&dyingHorse&&!deathState.native&&paint274.restore();ie=Math.max(ie,(re-f)*a-(rider308?riderOffset308:0))');
replace('if(head||body)return head||body;','if(head||body)return (head||body)-vliMountedRiderOffset308(actor,scale);');
fs.writeFileSync('assets/game.hungp-v287.js',s);let index=fs.readFileSync('index.html','utf8').replaceAll('game.hungp-v286.js','game.hungp-v287.js').replaceAll('20261026-v307','20261026-v308').replace('riding-v276.js?v=20261025-v277','riding-v276.js?v=20261026-v308');fs.writeFileSync('index.html',index);
for(const f of fs.readdirSync('tools').filter(x=>x.startsWith('verify')&&x.endsWith('.cjs'))){const p='tools/'+f,old=fs.readFileSync(p,'utf8'),next=old.replaceAll('game.hungp-v286.js','game.hungp-v287.js').replaceAll('20261026-v307','20261026-v308');if(old!==next)fs.writeFileSync(p,next)}require('child_process').execFileSync(process.execPath,['--input-type=module','--check'],{input:s});

}
{
 const fs=require('fs'),cp=require('child_process'),file='assets/game.hungp-v287.js';let s=fs.readFileSync(file,'utf8');
 s=s.replace('a=n.version===t?null:n','a=n.version.localeCompare(t,void 0,{numeric:true})>0?n:null').replace('if(e.version===t){m(e);return}a=e;','if(e.version.localeCompare(t,void 0,{numeric:true})<=0){m(e);return}a=e;');
 s=s.replace('let o=new URL(location.href);o.searchParams.set(`__game_version`,e.version),window.dispatchEvent','if(I?.fac&&__sv278Run()!==true)throw new f(`Chưa lưu được nhân vật. Hãy thử lại trước khi cập nhật.`);let o=new URL(location.href);o.searchParams.set(`__game_version`,e.version),window.dispatchEvent');
 s=s.replace('u||(m(a),window.dispatchEvent','u||(m(a||{version:t}),window.dispatchEvent');fs.writeFileSync(file,s);
 cp.execFileSync(process.execPath,['tools/write-version-manifest.cjs'],{stdio:'inherit'});
}
