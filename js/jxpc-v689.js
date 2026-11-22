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
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',apply);else apply();
 mq.addEventListener?mq.addEventListener('change',apply):mq.addListener(apply);
})();
