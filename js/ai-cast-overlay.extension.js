/* Draw AI-attached casting FX after AI bodies, stepping each FX only once. */
(()=>{
  const original=mf;
  mf=function(skill,from=N){
    const source=j.aiCastSource,start=j.fx.length,pre=B.c?.[B.f?.[skill?.id]?.pre];
    const result=original.apply(this,arguments);
    if(source)for(const event of j.fx.slice(start)){
      if(event.k!=='boom'||!(event.__sharedCastFx||event.s===pre||pre&&event.s?.f===pre.f))continue;
      event.__aiCastOverlay={source,dx:event.x-source.x,dy:event.y-source.y};
    }
    return result;
  };
  window.VLI_AI_CAST_OVERLAY={version:'207',draw(){
    for(const event of j.fx){
      const overlay=event.__aiCastOverlay;
      if(!overlay)continue;
      wf({...event,x:overlay.source.x+overlay.dx,y:overlay.source.y+overlay.dy});
    }
  }};
})();
