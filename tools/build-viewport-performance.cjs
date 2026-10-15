const fs=require('fs'),path=require('path'),root=path.resolve(__dirname,'..');let source=fs.readFileSync(path.join(root,'assets/game.hungp-v205.js'),'utf8').replaceAll('\r\n','\n');
function extension(marker,file){const start=source.indexOf(marker),end=source.indexOf('\n})();',start)+6;if(start<0||end<start)throw Error('Missing '+marker);source=source.slice(0,start)+fs.readFileSync(path.join(root,file),'utf8')+source.slice(end)}
function replace(old,next){if(!source.includes(old))throw Error('Missing patch '+old);source=source.replace(old,next)}
extension('/* Ephemeral NPC players,','js/ai-players.extension.js');extension('/* Preserve native graphics and combat;','js/runtime-performance.extension.js');
replace('window.VLI_SKILL_TIMING={status:','window.VLI_SKILL_TIMING={prepareAttack:attack=>{let ready=true;for(const file of assets(attack))if(!nf(z(file)))ready=false;return ready},status:');
replace('Gd=o(`#arena`),R=Gd.getContext(`2d`)','Gd=o(`#arena`),R=Gd.getContext(`2d`,{alpha:true,desynchronized:true})');
replace('function ll(e,t){let n=Kl(e);','function ll(e,t){if(window.VLI_VIEWPORT_BUDGET?.skipIdleEnemy(e,t))return;let n=Kl(e);');
replace('if(e.hp<=0)return;if(e.dummy)','if(e.hp<=0)return;if(window.VLI_VIEWPORT_BUDGET?.sleepEnemy(e,t))return;if(e.dummy)');
replace('Mf(e),t.setTransform(Kd,0,0,Kd,','Mf(e),window.VLI_VIEWPORT_BUDGET?.afterCamera(),t.setTransform(Kd,0,0,Kd,');
replace('for(let e of j.town?[]:j.ground){let n=','for(let e of j.town?[]:j.ground){if(window.VLI_VIEWPORT_BUDGET&&!window.VLI_VIEWPORT_BUDGET.inCamera(e.x,e.y))continue;let n=');
replace('for(let n of j.corpses){n.actT+=e;let r=','for(let n of j.corpses){n.actT+=e;if(window.VLI_VIEWPORT_BUDGET&&!window.VLI_VIEWPORT_BUDGET.inCamera(n.x,n.y))continue;let r=');
replace('n.life-=e;let r=u(n.life/n.max','n.life-=e;if(window.VLI_VIEWPORT_BUDGET?.hideFX(n))continue;let r=u(n.life/n.max');
const saveStart=source.indexOf('function L(){'),saveEnd=source.indexOf('var bu=',saveStart);
let save=source.slice(saveStart,saveEnd);
if(!save.includes('_u(t).ok&&')||!save.includes('localStorage.setItem(e,gu(I))'))throw Error('Missing save validation');
save=save.replace('_u(t).ok&&','(window.VLI_VIEWPORT_BUDGET?.knownSave(t)||_u(t).ok)&&').replace('localStorage.setItem(e,gu(I))','(window.VLI_VIEWPORT_BUDGET?window.VLI_VIEWPORT_BUDGET.writeSave(e,gu(I)):localStorage.setItem(e,gu(I)))');
source=source.slice(0,saveStart)+save+source.slice(saveEnd);
source+='\n'+fs.readFileSync(path.join(root,'js/viewport-budget.extension.js'),'utf8')+'\n'+fs.readFileSync(path.join(root,'js/status-tint-cache.extension.js'),'utf8');
fs.writeFileSync(path.join(root,'assets/game.hungp-v207.js'),source);
