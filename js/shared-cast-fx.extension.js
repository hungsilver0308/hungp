/* Correct the shared c5 caster effect for every skill that selects it. */
(()=>{
  const originalCast=mf;
  const atlas='fx/pc-hq-v194/3CAE8F47_c5.webp';
  mf=function(skill,...args){
    const shared=B.c?.[5],usesShared=B.f?.[skill?.id]?.pre===5;
    const start=j.fx.length,result=originalCast.call(this,skill,...args);
    if(!usesShared||!shared)return result;
    for(const event of j.fx.slice(start)){
      if(event.k!=='boom'||!(event.s===shared||event.s?.f===shared.f))continue;
      event.s={...event.s,f:atlas,n:5,d:1,cols:5,w:118,h:112,ax:62,ay:82,ms:56,renderScale:.5};
      event.life=.28;event.sp=1;event.loop=false;event.__sharedCastFx=true;
      if(Number(skill.id)===359)event.__thienHaCast=true;
    }
    return result;
  };
  window.VLI_SHARED_CAST_FX={version:'200',skills:Object.keys(B.f).filter(id=>B.f[id].pre===5).map(Number)};
})();
