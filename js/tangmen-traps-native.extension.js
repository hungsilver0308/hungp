/* Native frame-complete atlases for the remaining five Tang Men traps. */
(()=>{
 const sprites=[{"f":"fx/tangmen-traps-v236/303-ring.webp","n":30,"d":1,"w":109,"h":95,"ax":52,"ay":49,"cols":6,"ms":50,"renderScale":0.6},{"f":"fx/tangmen-traps-v236/303-burst.webp","n":16,"d":1,"w":254,"h":197,"ax":133,"ay":103,"cols":8,"ms":56,"renderScale":0.85},{"f":"fx/tangmen-traps-v236/343-ring.webp","n":30,"d":1,"w":122,"h":104,"ax":58,"ay":54,"cols":6,"ms":50,"renderScale":0.6},{"f":"fx/tangmen-traps-v236/343-burst.webp","n":27,"d":1,"w":284,"h":276,"ax":144,"ay":193,"cols":9,"ms":50,"renderScale":0.7},{"f":"fx/tangmen-traps-v236/345-ring.webp","n":30,"d":1,"w":122,"h":104,"ax":59,"ay":54,"cols":6,"ms":50,"renderScale":0.6},{"f":"fx/tangmen-traps-v236/345-burst.webp","n":27,"d":1,"w":285,"h":294,"ax":146,"ay":208,"cols":9,"ms":50,"renderScale":0.7},{"f":"fx/tangmen-traps-v236/349-ring.webp","n":30,"d":1,"w":126,"h":108,"ax":61,"ay":57,"cols":6,"ms":50,"renderScale":0.6},{"f":"fx/tangmen-traps-v236/349-burst.webp","n":27,"d":1,"w":290,"h":280,"ax":148,"ay":194,"cols":9,"ms":50,"renderScale":0.7},{"f":"fx/tangmen-traps-v236/351-ring.webp","n":30,"d":1,"w":122,"h":104,"ax":58,"ay":54,"cols":6,"ms":50,"renderScale":0.6},{"f":"fx/tangmen-traps-v236/351-burst.webp","n":27,"d":1,"w":285,"h":274,"ax":145,"ay":187,"cols":9,"ms":50,"renderScale":0.7}],ids=[303,343,345,349,351];
 for(let i=0;i<ids.length;i++){
  const id=ids[i],rule=B.f[id],ring='trap'+id+'Ring',burst='trap'+id+'Burst';
  B.m[ring]={fly:sprites[i*2],spd:B.m[rule.c].spd};
  B.m[burst]={fly:sprites[i*2+1],hit:sprites[i*2+1],spd:B.m[rule.sub.c].spd};
  B.f[id]={...rule,c:ring,sub:{...rule.sub,c:burst}};
 }
 window.VLI_TANGMEN_TRAPS_NATIVE={version:'236',skills:ids,ringFrames:30,poisonBurstFrames:16,otherBurstFrames:27};
})();
