const fs=require('fs'),vm=require('vm'),assert=require('assert/strict');
const source=fs.readFileSync(require('path').join(__dirname,'../assets/game.hungp-v211.js'),'utf8');
const start=source.indexOf('function to(e){'),end=source.indexOf('function no(e){',start);
let draws=[],towerCalls=0;const item={req:[[39,99]]};
const ctx={I:{chal:'',lvl:150,fac:'test'},j:{P:{lucky:0}},C:{},i:{sets:{gold:[item],platina:[item]}},Ra:()=>true,l:a=>a[0],eo:kind=>({kind}),by:()=>true,Za:()=>{towerCalls++;return 'tower'},Math:Object.create(Math)};
ctx.Math.random=()=>{assert(draws.length,'Unexpected random draw');return draws.shift()};vm.createContext(ctx);vm.runInContext(source.slice(start,end),ctx);
const output=[];
for(const [cls,rate] of [['elite',.006],['boss',.025]])for(const L of [69,70]){
 draws=[rate];assert.equal(ctx.to({cls,L}),null);
 draws=L<70?[rate-1e-10]:[rate-1e-10,.35];assert.equal(ctx.to({cls,L}).kind,'gold');
 if(L>=70){draws=[0,.35-1e-10];assert.equal(ctx.to({cls,L}).kind,'platina')}
 output.push({cls,L,totalPercent:rate*100,goldPercent:rate*100*(L>=70?.65:1),platinaPercent:L>=70?rate*100*.35:0});
}
ctx.I.chal='white';draws=[];assert.equal(ctx.to({cls:'boss',L:100}),null);ctx.I.chal='';assert.equal(ctx.to({towerId:2,towerFloor:50,cls:'boss',L:200}),'tower');assert.equal(towerCalls,1);
console.log(JSON.stringify({boundaryChecksPassed:true,whiteChallengePreserved:true,towerFormulaPreserved:true,rates:output},null,2));


for(const L of [1,69,70,150,200,325,9999])for(const towerId of [undefined,2]){draws=[];assert.equal(ctx.to({cls:'normal',L,towerId,towerFloor:100}),null)}
assert(source.includes('function Za(e,t){if(t===`normal`||I.chal===`white`)return null;'));
console.log('Normal monsters: zero set drops at all tested levels and in Tower II; elite/boss preserved');
