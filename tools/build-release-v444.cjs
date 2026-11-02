const fs=require('fs');
const file='assets/game.hungp-v294.js';let code=fs.readFileSync(file,'utf8').replace(/\r\n/g,'\n'),renderer=fs.readFileSync('js/advanced-renderer-v330.extension.js','utf8').replace(/\r\n/g,'\n').trimEnd();
const a=code.indexOf('/* Advanced tier renderer v310 */'),api=code.indexOf(' window.VLI_ADVANCED_SKILLS={',a),b=code.indexOf('\n})();',api);if(a<0||api<a||b<api)throw Error('renderer markers');code=code.slice(0,a)+renderer+code.slice(b+6);
const marker='// v444: decorate existing HP-loss text';if(code.includes(marker))code=code.slice(0,code.indexOf(marker)).trimEnd();code+='\n'+fs.readFileSync('js/combat-text-v444.fragment.js','utf8').replace(/\r\n/g,'\n');code=code.replaceAll('20261102-v443','20261102-v444');fs.writeFileSync(file,code);
for(const file of ['index.html','js/priority-loading-v328.extension.js'])fs.writeFileSync(file,fs.readFileSync(file,'utf8').replaceAll('20261102-v443','20261102-v444'));
const manifest='assets/manifest.N3640dwC.json',m=JSON.parse(fs.readFileSync(manifest,'utf8'));m.theme_color=m.background_color='#121212';fs.writeFileSync(manifest,JSON.stringify(m,null,2)+'\n');
fs.writeFileSync('version.json',JSON.stringify({version:'20261102-v444',message:'Va chạm đòn thường và Hàng Long; số HP nổi riêng cho Long Chiến và cầu lửa; UI đen, mô tả Vô Hình Độc.'},null,2)+'\n');
console.log('v444 renderer/text fragments and release entry points synchronized');
