/* v689: bật giao diện máy tính kiểu Võ Lâm cổ điển (body.jxpc) khi màn hình rộng và dùng chuột; thêm khung đáy JX. */
(function(){
 var mq=window.matchMedia('(min-width: 1024px) and (min-height: 560px) and (hover: hover) and (pointer: fine)');
 function apply(){
  var on=mq.matches&&!/[?&]ui=old\b/.test(location.search);
  if(document.body.classList.contains('jxpc')===on)return;
  document.body.classList.toggle('jxpc',on);
  if(on&&!document.getElementById('jxBot')){var d=document.createElement('div');d.id='jxBot';d.setAttribute('aria-hidden','true');(document.getElementById('battle')||document.getElementById('app')||document.body).appendChild(d)}
  setTimeout(function(){window.dispatchEvent(new Event('resize'))},0);
 }

 /* v690: nút ✕ và phím Esc đóng cửa sổ; bấm lại biểu tượng đang mở thì đóng (logic sẵn có của #tabs) */
 function closePanel(){var c=document.getElementById('compactBtn');if(c&&!document.body.classList.contains('compact'))c.click()}
 document.addEventListener('click',function(e){if(!document.body.classList.contains('jxpc'))return;var b=e.target.closest&&e.target.closest('#mainuiPanelClose,#mainuiShade');if(b){e.stopPropagation();e.preventDefault();closePanel()}},true);
 document.addEventListener('keydown',function(e){if(e.key!=='Escape'||!document.body.classList.contains('jxpc'))return;var m=document.getElementById('modal');if(m&&!m.classList.contains('hidden'))return;if(!document.body.classList.contains('compact')){closePanel();e.preventDefault()}});

 /* v691: ô lớn T hiện kỹ năng chính (ô .sk.cur của #pad); bấm = bấm ô đó */
 function mainSlot(){if(!document.body.classList.contains('jxpc'))return;var m=document.getElementById('jxMain');if(!m){m=document.createElement('div');m.id='jxMain';(document.getElementById('battle')||document.body).appendChild(m);
  m.addEventListener('pointerdown',function(e){var c=document.querySelector('#pad .sk.cur');if(!c)return;e.preventDefault();e.stopPropagation();c.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,cancelable:true}))})}
  var c=document.querySelector('#pad .sk.cur'),i=c&&c.querySelector('i'),bg=i?i.style.backgroundImage:'';if(m.__bg!==bg){m.__bg=bg;m.style.backgroundImage=bg}m.title=c?(c.title||'')+' (kỹ năng chính)':'Kỹ năng chính'}
 setInterval(mainSlot,400);

 /* v693: bấm lại Cài đặt Auto khi bảng Auto đang mở thì đóng */
 document.addEventListener('click',function(e){if(!document.body.classList.contains('jxpc'))return;var b=e.target.closest&&e.target.closest('#autoSettingsBtn');if(!b)return;var t=document.getElementById('t-auto');if(!document.body.classList.contains('compact')&&t&&!t.classList.contains('hidden')){e.stopPropagation();e.preventDefault();closePanel()}},true);

 /* v697: chữ dài trong ô kỹ năng chính / dòng chế độ thì chạy; đánh dấu Tống Kim / Đua Thuyền */
 setInterval(function(){if(!document.body.classList.contains('jxpc'))return;document.body.classList.toggle('jxtk',!!document.getElementById('tk643Hud'));
  var p=document.getElementById('bridgeAuthPill');if(p){var w=Math.round(p.getBoundingClientRect().width)+20;document.body.style.setProperty('--pillw',w+'px')}
  ['mainSk','stageLbl'].forEach(function(id){var e=document.getElementById(id);if(!e)return;var over=e.scrollWidth-e.clientWidth;if(e.classList.contains('jxmq')){var t=e.textContent;if(e.__t!==t){e.__t=t;e.classList.remove('jxmq')}else return;over=e.scrollWidth-e.clientWidth}
   if(over>4){e.style.setProperty('--mq',over+'px');e.style.setProperty('--mqt',Math.max(4,over/25)+'s');e.__t=e.textContent;e.classList.add('jxmq')}});
 },700);

 /* v699: nút ✕ ở góc khung chat (thay nút phóng to) tắt khung chat — máy tính và điện thoại */
 document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('#worldChat .wc-close699');if(!b)return;e.stopPropagation();e.preventDefault();var p=document.querySelector('#worldChat .wc-panel'),t=document.querySelector('#worldChat .wc-toggle');if(p&&!p.hidden&&t)t.click()},true);
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',apply);else apply();
 mq.addEventListener?mq.addEventListener('change',apply):mq.addListener(apply);
})();
