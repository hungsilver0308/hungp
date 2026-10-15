/* Fill missing active Wudang cast effects from Thien Dia Vo Cuc. */
(()=>{
 const reference=B.f[365].pre,added=[];
 for(const id of C.wudang.skills){
  if(!w[id]||!Qe(w[id])||B.f[id]?.pre!=null)continue;
  B.f[id]={...(B.f[id]||{}),pre:reference};added.push(id);
 }
 window.VLI_WUDANG_CAST={version:'211',reference:365,added};
})();
