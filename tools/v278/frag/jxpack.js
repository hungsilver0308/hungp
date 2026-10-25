/* v282: JX-look character sheets come from this site (js/jxpack-v282.js + img/jxpack-v282/*.webp), rebuilt from
   the original client sprites; no request goes to volamidle.pages.dev any more. A sheet lives in a packed page at
   (x,y); very wide sheets wrap their frames in rows of `cols`. Keys missing from the pack keep the old URL. */
function __jxl282Url(key){const p=window.JX_PACK282,e=p&&p.s[key];return e?'img/jxpack-v282/'+p.pages[e[0]]:`https://volamidle.pages.dev/img/jx/${key}.webp`;}
function __jxl282Img(key){return z(__jxl282Url(key));}
function __jxl282Draw(ctx,image,key,frame,dir,w,h,dx,dy,dw,dh){
 const e=window.JX_PACK282?.s[key];
 if(!e){ctx.drawImage(image,frame*w,dir*h,w,h,dx,dy,dw,dh);return;}
 let sx=e[1]+frame*w,sy=e[2]+dir*h;
 if(e[3]){const cols=e[3],n=nm.sheets[key]?.[4]||cols,rows=Math.ceil(n/cols);sx=e[1]+(frame%cols)*w;sy=e[2]+(dir*rows+Math.floor(frame/cols))*h;}
 ctx.drawImage(image,sx,sy,w,h,dx,dy,dw,dh);
}
