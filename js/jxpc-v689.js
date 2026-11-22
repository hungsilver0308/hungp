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
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',apply);else apply();
 mq.addEventListener?mq.addEventListener('change',apply):mq.addListener(apply);
})();
