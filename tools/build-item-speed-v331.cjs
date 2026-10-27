const fs = require('fs'), cp = require('child_process');
const file = 'assets/game.hungp-v294.js';
let code = fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n');
function replace(before, after) {
 if (code.split(before).length !== 2) throw Error('Expected one marker: ' + before.slice(0, 100));
 code = code.replace(before, after);
}
const helper = fs.readFileSync('js/item-speed-cap-v331.extension.js', 'utf8').replace(/\r\n/g, '\n');
if (code.includes('/* Per-item effective speed limits.')) {
 const start = code.indexOf('/* Per-item effective speed limits.');
 code = code.slice(0, start) + helper + '\n' + code.slice(code.indexOf('function Er(', start));
} else {
 replace('function Er(e){e||=I.eq;', helper + '\nfunction Er(e){e||=I.eq;');
 replace('o=Un(),s={},c=(e,n)=>', 'o=Un(),s={},speedItem331=null,speedPlan331=null,speedBefore331=null,c=(e,n)=>');
 replace('Ln(t,r,i),Cr[r]&&Ln(t,Cr[r],i)}};for(let t in e)', 'let key=itemSpeedKey331(speedItem331,r),limit=key&&speedPlan331[key];if(limit&&i[0]>0)i[0]*=limit.scale;Ln(t,r,i),Cr[r]&&Ln(t,Cr[r],i)}};for(let t in e)');
 replace('if(!n||!Tr(n))continue;Ft(n);for(let[e,r,i]of n.base)', 'if(!n||!Tr(n))continue;Ft(n);speedItem331=n;speedPlan331=itemSpeedPlan331(n,e);speedBefore331={};for(const key of Object.keys(speedPlan331))speedBefore331[key]=O(speedAttrs331,key);for(let[e,r,i]of n.base)');
 // The native loop's `t` is the slot name, shadowing the outer accumulator.
 replace('s={},speedItem331=', 's={},speedAttrs331=t,speedItem331=');
 replace('(n.ext||[]).slice(0,r).forEach(e=>c(e,t))}}advancedStats310(t,s);', '(n.ext||[]).slice(0,r).forEach(e=>c(e,t))}for(const [key,row] of Object.entries(speedPlan331)){if(t===`horse`&&I.ride===!1&&key===`fastwalkrun_p`)continue;if(speedAttrs331[key])speedAttrs331[key][0]=speedBefore331[key]+row.value}}advancedStats310(t,s);');
 replace('if(n===28||n===29||a===`durability_v`||a===`item_purple`)continue;', 'if(n===28||n===29||a===`durability_v`||a===`item_purple`||itemSpeedKey331(e,a))continue;');
 replace('s=At(n.a),c=la(s);t.push([i?a?', 's=At(n.a),c=la(s);if(itemSpeedKey331(e,s))return;t.push([i?a?');
 replace('let a=At(r.a),o=la(a);t.push([i<n?', 'let a=At(r.a),o=la(a);if(itemSpeedKey331(e,a))return;t.push([i<n?');
 replace('}let s={36:`Cấp`,32:`Sức mạnh`', '}t.push(...itemSpeedLines331(e));let s={36:`Cấp`,32:`Sức mạnh`');
}
cp.execFileSync(process.execPath, ['--input-type=module', '--check'], {input: code});
fs.writeFileSync(file, code);
fs.writeFileSync('index.html', fs.readFileSync('index.html', 'utf8').replaceAll('20261027-v330', '20261027-v331'));
fs.writeFileSync('version.json', JSON.stringify({version: '20261027-v331', message: 'Có bản mới: giới hạn mỗi chỉ số tốc độ tối đa 100% trên từng món trang bị và thú cưỡi.'}, null, 2) + '\n');
