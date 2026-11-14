/* Install after faction handlers: keep a cast's physical missiles independent of target scheduling. */
(()=>{
 function install(){
  if(!window.VLI_COLLISION433||!window.VLI_KHANG_LONG_PIERCE||!window.VLI_PHI_LONG_RETURN||!window.VLI_THIEN_HA_VO_CAU)return false;
  if(window.strikeTargets?.__collision433Wrapper)return true;
  const previous=window.strikeTargets;
  window.strikeTargets=function(skill){
   const primary=arguments[2]||arguments[1]?.[0];
   if(!skill||primary===window.H||primary?.isPlayer||primary?.avatar||window.R?.quiet||window.VLI_COLLISION433.current())return previous.apply(this,arguments);
   const engine=window.VLI_COLLISION433,ctx=engine.begin(skill),args=Array.from(arguments);ctx.primary614=primary||null;
   args[0]={...skill,__collision433:ctx};
   try{return previous.apply(this,args)}finally{engine.end(ctx)}
  };
  window.strikeTargets.__collision433Wrapper=true;return true;
 }
 install();let count=0;const timer=setInterval(()=>{install();if(++count>600)clearInterval(timer)},100);
})();
