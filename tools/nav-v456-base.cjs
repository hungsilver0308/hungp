// v456/v457: rebuild the v453 nav file from the current one (each terrain456/indoor457 grid back to its recorded earlier mask) so archived v449/v453 checks keep verifying the reviewed baseline.
const fs=require('fs'),path=require('path'),vm=require('vm'),root=path.resolve(__dirname,'..');
function navV453(text){const ctx={window:{}};vm.runInNewContext(text,ctx);const J=ctx.window.JMO_V278;let n=0;{const f462=path.join(root,'docs/terrain-v462.json');if(fs.existsSync(f462))for(const m of JSON.parse(fs.readFileSync(f462,'utf8')).maps){const v=J[m.id];if(v&&v.wide462){v.ok=m.base;delete v.wide462;n++;}}}for(const k of Object.keys(J))if(J[k].map459){delete J[k];n++;}
 const f457=path.join(root,'docs/terrain-v457.json');if(fs.existsSync(f457))for(const m of JSON.parse(fs.readFileSync(f457,'utf8')).maps){const v=J[m.id];if(!v||!v.indoor457)continue;v.ok=m.base;delete v.indoor457;n++;}
 for(const m of JSON.parse(fs.readFileSync(path.join(root,'docs/terrain-v456.json'),'utf8')).maps){const v=J[m.id];if(!v||!v.terrain456)continue;v.ok=m.base453;delete v.terrain456;n++;}
 if(!n)return text;return '/* v453: connected outdoor walkable regions, two reviewed crossings per isolated area, Vũ Di cliff feet. */\nwindow.JMO_V278='+JSON.stringify(J)+';\n';}
let d462=null;function ok462(id,v){if(!v||!v.wide462)return v&&v.ok;d462=d462||JSON.parse(fs.readFileSync(path.join(root,'docs/terrain-v462.json'),'utf8'));return d462.maps.find(m=>String(m.id)===String(id)).base;}
module.exports={navV453,ok462};
