// v456: rebuild the v453 nav file from the v456 one (each terrain456 grid back to its recorded v453 mask) so archived v449/v453 checks keep verifying the reviewed baseline.
const fs=require('fs'),path=require('path'),vm=require('vm'),root=path.resolve(__dirname,'..');
function navV453(text){const ctx={window:{}};vm.runInNewContext(text,ctx);const J=ctx.window.JMO_V278,doc=JSON.parse(fs.readFileSync(path.join(root,'docs/terrain-v456.json'),'utf8'));let n=0;for(const m of doc.maps){const v=J[m.id];if(!v||!v.terrain456)continue;v.ok=m.base453;delete v.terrain456;n++;}if(!n)return text;return '/* v453: connected outdoor walkable regions, two reviewed crossings per isolated area, Vũ Di cliff feet. */\nwindow.JMO_V278='+JSON.stringify(J)+';\n';}
module.exports={navV453};
