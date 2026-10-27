/* A mobile drag uses a floating, two-circle joystick; idle/UI touches draw nothing. */
const __joyMedia324=window.matchMedia?.('(pointer: coarse)');
const __joyUA324=/Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent||'');
function __mobileJoy324(){return !!(__joyMedia324?.matches||__joyUA324);}
function ev(ctx){
 if(!__mobileJoy324())return __legacyDrawJoystick324(ctx);
 if(A_()||!X.active||!X.touchJoy324||!X.moved)return;
 const x=X.ox,y=X.oy,dx=X.x-x,dy=X.y-y,length=Math.hypot(dx,dy),scale=length>b_?b_/length:1;
 ctx.save();
 ctx.fillStyle='rgba(15,22,24,.22)';ctx.strokeStyle='rgba(255,255,255,.38)';ctx.lineWidth=1.5;
 ctx.beginPath();ctx.arc(x,y,b_,0,Math.PI*2);ctx.fill();ctx.stroke();
 ctx.fillStyle='rgba(255,255,255,.48)';ctx.strokeStyle='rgba(255,255,255,.65)';
 ctx.beginPath();ctx.arc(x+dx*scale,y+dy*scale,14,0,Math.PI*2);ctx.fill();ctx.stroke();
 ctx.restore();
}
