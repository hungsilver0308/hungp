const fs=require('fs');let s=fs.readFileSync('assets/game.hungp-v285.js','utf8');const helper=fs.readFileSync('js/playtime-buffs-v306.extension.js','utf8').trim();if(!s.includes(helper))throw Error('helper mismatch');s=s.replace(helper,'');if(!s.includes('mA(),(()=>'))throw Error('startup not found');s=s.replace('mA(),(()=>',helper+'\n mA(),(()=>');
const start=s.indexOf('function Pu(){'),end=s.indexOf('function Fu(){',start);if(start<0||end<0)throw Error('load not found');
const load=`function Pu(){
 let primary=null,backup=null;
 try{primary=localStorage.getItem(au());backup=localStorage.getItem(au()+\`_bak\`)}catch(error){console.warn('Không truy cập được bản lưu',error)}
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
    try{if(primary)localStorage.setItem(au()+\`_recovery\`,primary);localStorage.setItem(au(),raw)}catch{}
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
}`;
s=s.slice(0,start)+load+s.slice(end);fs.writeFileSync('assets/game.hungp-v286.js',s);fs.writeFileSync('js/save-load-v307.source.js',load+'\n');
let index=fs.readFileSync('index.html','utf8').replaceAll('game.hungp-v285.js','game.hungp-v286.js').replaceAll('20261026-v306','20261026-v307');fs.writeFileSync('index.html',index);
for(const f of fs.readdirSync('tools').filter(x=>x.startsWith('verify')&&x.endsWith('.cjs'))){const p='tools/'+f,old=fs.readFileSync(p,'utf8'),next=old.replaceAll('game.hungp-v285.js','game.hungp-v286.js').replaceAll('20261026-v306','20261026-v307');if(old!==next)fs.writeFileSync(p,next)}
require('child_process').execFileSync(process.execPath,['--input-type=module','--check'],{input:s});
