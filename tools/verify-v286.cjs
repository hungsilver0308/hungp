const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict'),path=require('path');const g=fs.readFileSync(process.argv[2]||path.join(__dirname,'../assets/game.hungp-v287.js'),'utf8');
function part(a,b){const i=g.indexOf(a),j=g.indexOf(b,i+a.length);assert(i>=0&&j>i);return g.slice(i,j)}
let moves=0,hits=0;const foe={x:161,y:150,r:17,hp:100};const ctx={I:{rw:{pet:{tid:1,lvl:1}}},T:{1:{anim:'pet'}},N:{x:100,y:150},V:{x:0,y:0},M:{w:400,h:400},Ht:{key:1},j:{petPos:{x:100,y:150,map:1,t:0,act:'st',actT:0,dir:0}},Yf:()=>.8,Jt:()=>true,Qt:()=>true,Yt:(x,y)=>[x,y],qf:(x,y)=>x+y,Rc:()=>[foe],Zy:()=>[],Wy:()=>1,$y:()=>hits++,on(p,x,y,d){moves++;const r=Math.hypot(x-p.x,y-p.y);p.x+=(x-p.x)*d/r;p.y+=(y-p.y)*d/r;}};
vm.createContext(ctx);vm.runInContext(part('function op(','function cp(')+part('function __pet285InCamera(','var cb=100;'),ctx);
assert.equal(ctx.__pet286Reach(ctx.I.rw.pet,foe),62);ctx.I.rw.pet.ranged=true;assert.equal(ctx.__pet286Reach(ctx.I.rw.pet,foe),31);delete ctx.I.rw.pet.ranged;
ctx.sb(.01);assert.equal(hits,1);assert.equal(moves,0);const p=ctx.j.petPos,initial={x:p.x,y:p.y,dir:p.dir};foe.x=300;
for(let k=0;k<7;k++){ctx.sb(.1);assert.equal(p.x,initial.x);assert.equal(p.y,initial.y);assert.equal(p.dir,initial.dir);assert.equal(p.act,'at');assert.equal(p.moving,false);}assert.equal(hits,1);
ctx.sb(.11);assert(moves>0);assert.equal(p.act,'run');assert(p.x>initial.x);
// A longer attack cannot be restarted just because the 1.2 s cooldown expires.
ctx.Yf=()=>1.6;foe.x=p.x+5;p.t=0;ctx.sb(.01);const attackTime=p.actT;assert.equal(hits,2);for(let k=0;k<14;k++)ctx.sb(.1);assert.equal(hits,2);assert.equal(p.act,'at');assert(p.actT>attackTime);
// Renderer no longer advances the companion clock a second time.
const draw=part('function ub(','function db(');assert(!draw.includes('sp(r,t,'));
console.log('PASS v286: melee reach doubled, ranged unchanged, pose locks position/direction, movement resumes after animation, long attacks cannot restart early, single simulation clock');

