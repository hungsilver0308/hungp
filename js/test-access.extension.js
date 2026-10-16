/* Remember Test-tab access on this browser without changing the character save. */
(()=>{
 'use strict';
 const KEY='vli.test-access.v1';let sessionUnlocked=false;
 function unlocked(){if(sessionUnlocked)return true;try{return localStorage.getItem(KEY)==='1'}catch{return false}}
 function request(onUnlock){
  if(unlocked()){onUnlock();return}
  q(`<h3>Mở khóa Test</h3><form id="testAccessForm"><label for="testAccessPassword">Mật khẩu</label><input id="testAccessPassword" type="password" autocomplete="current-password" required style="display:block;width:100%;box-sizing:border-box;margin:12px 0"><p id="testAccessError" role="alert" style="color:#ff8585" hidden></p><div class="btnrow"><button class="btn" type="submit">Mở khóa</button><button class="btn" id="testAccessCancel" type="button">Hủy</button></div></form>`,()=>{
   const input=o('#testAccessPassword'),error=o('#testAccessError');
   o('#testAccessCancel').onclick=()=>J();
   o('#testAccessForm').onsubmit=event=>{event.preventDefault();if(input.value!=='hungkut3'){error.textContent='Mật khẩu không đúng.';error.hidden=false;input.select();return}sessionUnlocked=true;try{localStorage.setItem(KEY,'1')}catch{}J();onUnlock()};
  },false,false);
  o('#testAccessPassword').focus();
 }
 const openTest=YT;YT=function(){const args=arguments,self=this;return request(()=>openTest.apply(self,args))};
 window.VLI_TEST_ACCESS={version:'246',unlocked,request};
})();
