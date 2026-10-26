function Pu(){
 let primary=null,backup=null;
 try{primary=localStorage.getItem(au());backup=localStorage.getItem(au()+`_bak`)}catch(error){console.warn('Không truy cập được bản lưu',error)}
 for(const [raw,isBackup] of [[primary,false],[backup,true]]){
  if(!raw)continue;
  try{
   const parsed=_u(raw);if(!parsed.ok)continue;
   const next=Eu(parsed.state);if(!next||!next.fac)continue;
   const needsSave=next._attrPotentialChanged||next._itemCapsChanged||next._challengeEquipmentChanged||!cu(parsed.state?.rankId);
   delete next._attrPotentialChanged;delete next._itemCapsChanged;delete next._challengeEquipmentChanged;
   I=next;
   try{if(localStorage.getItem(pu())!=null)I.kps=mu()}catch{}
   if(isBackup){
    try{if(primary)localStorage.setItem(au()+`_recovery`,primary);localStorage.setItem(au(),raw)}catch{}
    console.warn('Đã khôi phục nhân vật từ bản lưu dự phòng');
   }
   if(needsSave||isBackup)L();return true;
  }catch(error){console.warn('Không đọc được bản lưu'+(isBackup?' dự phòng':''),error)}
 }
 if(primary||backup){
  ru=true;
  setTimeout(()=>K('Không tải được bản lưu. Đã giữ nguyên dữ liệu để khôi phục; không ghi đè nhân vật.'),0);
 }
 I=lu();I.kps=mu();return false;
}
