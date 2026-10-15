/* Shared c5 caster effect, including every Cai Bang skill cast. */
(()=>{
  const originalCast=mf;
  const atlas='fx/pc-hq-v194/3CAE8F47_c5.webp';
  const gaibangIds=new Set(C.gaibang.skills.map(Number));
  mf=function(skill,from=N,target=from){
    const id=Number(skill?.id),gaibang=gaibangIds.has(id);
    const pre=B.c?.[B.f?.[id]?.pre],usesShared=B.f?.[id]?.pre===5;
    const start=j.fx.length,result=originalCast.apply(this,arguments);
    if((!usesShared&&!gaibang)||j.quiet)return result;
    let events=j.fx.slice(start).filter(event=>event.k==='boom'&&pre&&(event.s===pre||event.s?.f===pre.f));
    if(!events.length&&gaibang&&j.fx.length<=cf){
      const event={k:'boom',s:B.c[5],x:from.x,y:from.y-6,t:0,dir:0};
      j.fx.push(event);events=[event];
    }
    // Keep the previous caster footprint when replacing a larger effect.
    const size=gaibang&&pre?Math.max(1,pre.w*(pre.renderScale||1)/59,pre.h*(pre.renderScale||1)/56):1;
    for(const event of events){
      event.s={...B.c[5],f:atlas,n:5,d:1,cols:5,w:118,h:112,ax:62,ay:82,ms:56,renderScale:.5*size};
      event.life=.28;event.sp=1;event.loop=false;event.__sharedCastFx=true;
      if(id===359)event.__thienHaCast=true;
    }
    return result;
  };
  window.VLI_SHARED_CAST_FX={version:'202',skills:[...new Set([...Object.keys(B.f).filter(id=>B.f[id].pre===5).map(Number),...gaibangIds])],gaibangSkills:[...gaibangIds]};
})();
