/* Restore every native SPR frame for Dia Diem Hoa (347) only. */
(()=>{
 const ring={"f":"fx/dia-diem-v235/ring.webp","n":30,"d":1,"w":120,"h":102,"ax":58,"ay":53,"cols":6,"ms":50,"renderScale":0.6},fire={"f":"fx/dia-diem-v235/fire.webp","n":27,"d":1,"w":295,"h":277,"ax":147,"ay":191,"cols":9,"ms":50,"renderScale":0.7};
 B.m.diaDiem347Ring={fly:ring,spd:B.m[157].spd};
 B.m.diaDiem347Fire={fly:fire,hit:fire,spd:B.m[158].spd};
 B.f[347]={...B.f[347],c:'diaDiem347Ring',sub:{...B.f[347].sub,c:'diaDiem347Fire'}};
 window.VLI_DIA_DIEM_NATIVE={version:'235',skill:347,ringFrames:ring.n,fireFrames:fire.n,frameMs:50};
})();
