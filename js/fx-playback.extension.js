/* Complete one-shot FX cycles without changing combat or phase durations. */
(()=>{
  const repaired=[];
  for(const id of [2,4,5,6,7]){
    const sprite=B.c[id];
    if(sprite&&sprite.ms>=1000){repaired.push({id,oldMs:sprite.ms,n:sprite.n});sprite.ms=56}
  }
  function normalize(event){
    if(!event||event.__longChienFx||event.__longChienBackground||event.loop||!['boom','drop'].includes(event.k)||!event.s||!(event.life>0))return event;
    const duration=event.s.n*event.s.ms/1000;
    if(duration>event.life*(event.sp||1)+1e-9)event.sp=duration/event.life;
    return event;
  }
  const step=Cf,draw=wf;
  Cf=function(event,dt){normalize(event);const alive=step.apply(this,arguments);normalize(event);return alive};
  function renderSprite(event){
    const sprite=event?.s;
    if(!sprite||event.__longChienFx||event.__longChienBackground||event.k!=='mis'||!(event.life>0)||sprite.n*sprite.ms<=event.life*1000)return sprite;
    return {...sprite,ms:event.life*1000/sprite.n};
  }
  wf=function(event){normalize(event);const sprite=renderSprite(event);return draw.call(this,sprite!==event.s?{...event,s:sprite}:event)};
  window.VLI_FX_PLAYBACK={version:'206',repaired,normalize,renderSprite};
})();
