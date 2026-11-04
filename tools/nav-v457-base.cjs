// v457: the recorded pre-v457 grid of an indoor/cave map, for archived checks of unchanged grids.
const fs=require('fs'),path=require('path');let doc=null;
function grid453(id,v){if(v&&v.wide462){v=JSON.parse(JSON.stringify(v));v.ok=require('./nav-v456-base.cjs').ok462(id,v);delete v.wide462;}if(!v||!v.indoor457)return v;doc=doc||JSON.parse(fs.readFileSync(path.join(__dirname,'../docs/terrain-v457.json'),'utf8'));const m=doc.maps.find(t=>String(t.id)===String(id));const c=JSON.parse(JSON.stringify(v));c.ok=m.base;delete c.indoor457;return c;}
module.exports={grid453};
