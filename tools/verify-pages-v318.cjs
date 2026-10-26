const fs=require('fs'),path=require('path'),assert=require('assert/strict');
let prepare;try{prepare=require('./prepare-pages-v318.cjs')}catch{prepare=require('./prepare-pages318.cjs')}
const source={
 'index.html':'<script src="./assets/game.current.js?v=1"></script><script src="./js/external.js"></script><link href="./assets/current.css">',
 'assets/game.current.js':'import "./polyfill.js";const load="js/lazy.js";',
 'assets/polyfill.js':'','assets/current.css':'','js/external.js':'','js/lazy.js':'','assets/manifest.json':'{"src":"./android-chrome-512x512.png"}','android-chrome-512x512.png':'',
 'edit_map.html':'<script src="edit_map.js"></script>','edit_map.js':'','_worker.js':'',
 'tools/report.json':'','docs/report.md':'','server.js':'','index_original_jx.html':'',
 'assets/game.old.js':'','js/not-used.extension.js':'',
 'doll/dynamic.webp':'','img/unknown-monster.webp':'','graphics/map.json':'','fx/shared.webp':'',
 'fx/advanced-v310/old.webp':'','vli-pc-cai-bang-150-v247/assets/cast_1073_fit.webp':''
};
const files=Object.keys(source),selected=prepare.plan(files,p=>source[p]);
for(const p of ['assets/game.current.js','assets/polyfill.js','js/lazy.js','edit_map.js','_worker.js','doll/dynamic.webp','img/unknown-monster.webp','graphics/map.json','fx/shared.webp','android-chrome-512x512.png'])assert.ok(selected.includes(p),p);
for(const p of ['assets/game.old.js','tools/report.json','docs/report.md','server.js','index_original_jx.html','js/not-used.extension.js','fx/advanced-v310/old.webp','vli-pc-cai-bang-150-v247/assets/cast_1073_fit.webp'])assert.ok(!selected.includes(p),p);
assert.equal(new Set(selected).size,selected.length);
console.log('PASS production package: entry modules/imports, lazy scripts, map editor, dynamic media preserved; old bundles, replaced art and development sources excluded');
const vm=require('vm'),worker="export default {async fetch(request,env){\n    const url = new URL(request.url);\nreturn env.ASSETS.fetch(request);}}";
const sandbox={module:{exports:{}},URL,Response};vm.runInNewContext(prepare.guard(worker,['old.webp','server.js']).replace('export default','module.exports='),sandbox);
(async()=>{let hits=0;const env={ASSETS:{fetch(){hits++;return new Response('Current',{status:200})}}};
for(const p of ['/old.webp','/server.js']){const response=await sandbox.module.exports.fetch({url:'https://hungp.pages.dev'+p},env);assert.equal(response.status,404);assert.equal(response.headers.get('X-Hungp-Retired'),'1')}
assert.equal(hits,0);assert.equal((await sandbox.module.exports.fetch({url:'https://hungp.pages.dev/index.html'},env)).status,200);assert.equal(hits,1);console.log('PASS retired-path Worker guard: old assets bypass stale static caches; current assets preserved')})().catch(e=>{console.error(e);process.exitCode=1});
