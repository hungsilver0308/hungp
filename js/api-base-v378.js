/* v378: the game talks to hungp's own server (Render, hungp-api) directly instead of through the Pages Worker.
   Every static file request used to run the Worker, so the daily Workers quota of the free plan ran out and
   /api/* then fell through to the static 404 page: the game showed "Mất mạng" while the internet was fine.
   Relative "/api/..." fetches are sent to the server; WebSocket uses API_WS. Localhost keeps same-origin. */
(function(){
  var local=/^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname)||location.protocol==='file:';
  var base=local?'':'https://hungp-api.onrender.com';
  window.HUNGP_API=base;
  window.HUNGP_WS=local?((location.protocol==='https:'?'wss:':'ws:')+'//'+(location.host||'localhost:8080')+'/api/ws'):'wss://hungp-api.onrender.com/api/ws';
  if(!base||!window.fetch)return;
  var f=window.fetch.bind(window);
  window.fetch=function(input,init){
    try{
      if(typeof input==='string'){if(input.indexOf('/api/')===0)input=base+input;else if(input.indexOf(location.origin+'/api/')===0)input=base+input.slice(location.origin.length);}
      else if(input&&input.url&&input.url.indexOf(location.origin+'/api/')===0)input=new Request(base+input.url.slice(location.origin.length),input);
    }catch(e){}
    return f(input,init);
  };
})();
