/* Stable overhead labels use each actor's standing head, including mounted JX art. */
(()=>{
 const GAP=18;
 function headHeight(anim,scale,drawn,fallback,avatar=I,mounted=!!j.jx?.ride){
  const actor=j.jx;
  if(mounted&&actor&&nm){
   const table=nm.tabs[actor.sx],foot=nm.foot[1];
   let head=0,body=0;
   for(const layer of ['头部','发型','躯体']){
    const row=actor.rows[sm[layer]],ref=table?.[layer]?.[row]?.[actor.asc.st];
    const sheet=ref&&nm.sheets[cm(actor.sx,ref)];
    if(!sheet)continue;
    const height=(foot-sheet[3])*scale;
    if(layer==='躯体')body=Math.max(body,height);else head=Math.max(head,height);
   }
   if(head||body)return head||body;
  }
  if(!mounted&&typeof sd==='function'&&sd()&&avatar){
   const parts=ld(avatar).parts;let head=0,body=0;
   for(const part of [0,1,5]){
    if(parts[part]===undefined)continue;
    const sheet=vd(avatar,part,parts[part],'st');if(!sheet)continue;
    const height=sheet.ay*Td(scale);
    if(part===5)body=Math.max(body,height);else head=Math.max(head,height);
   }
   if(head||body)return head||body;
  }
  return mounted?Math.max(1,drawn||fallback):Math.max(1,Zf(anim,scale,drawn||fallback));
 }
 Qf=function(anim,scale,drawn,fallback,avatar=I,mounted=!!j.jx?.ride){return N.y-headHeight(anim,scale,drawn,fallback,avatar,mounted)-GAP};
 window.VLI_ACTOR_LABEL_ANCHOR={version:'306',gap:GAP,headHeight};
})();
