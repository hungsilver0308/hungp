"use strict";
(() => {
  const style = document.createElement("style");
  style.textContent = `
    #rideTransitionFx{position:absolute;left:50%;top:50%;z-index:8;pointer-events:none;width:1px;height:1px;opacity:0}
    #rideTransitionFx.play{opacity:1}
    #rideTransitionFx::before{content:"";position:absolute;left:0;top:8px;width:26px;height:12px;border:2px solid #f8d878;border-radius:50%;box-shadow:0 0 12px #f5c84b;transform:translate(-50%,-50%) scale(.35);opacity:0}
    #rideTransitionFx::after{content:attr(data-symbol);position:absolute;left:0;top:-8px;font:28px/1 system-ui,sans-serif;text-shadow:0 2px 10px #f8d878;transform:translate(-50%,10px) scale(.6);opacity:0}
    #rideTransitionFx[data-mode="exit"]::before{border-color:#9de8ff;box-shadow:0 0 12px #65c9ff}
    #rideTransitionFx[data-mode="exit"]::after{text-shadow:0 2px 10px #65c9ff}
    #rideTransitionFx.play::before{animation:rideFxRing 680ms ease-out both}
    #rideTransitionFx.play::after{animation:rideFxSymbol 680ms cubic-bezier(.2,.75,.3,1) both}
    @keyframes rideFxRing{0%{opacity:0;transform:translate(-50%,-50%) scale(.35)}20%{opacity:.9}100%{opacity:0;transform:translate(-50%,-50%) scale(1.65)}}
    @keyframes rideFxSymbol{0%{opacity:0;transform:translate(-50%,12px) scale(.55)}24%{opacity:1}100%{opacity:0;transform:translate(-50%,-28px) scale(1.12)}}
    @media(prefers-reduced-motion:reduce){#rideTransitionFx.play::before,#rideTransitionFx.play::after{animation-duration:1ms}}
  `;
  document.head.appendChild(style);
  let cleanupTimer = 0;
  window.addEventListener("mount-state-change", event => {
    const battle = document.getElementById("battle");
    if (!battle) return;
    let fx = document.getElementById("rideTransitionFx");
    if (!fx) {
      fx = document.createElement("span");
      fx.id = "rideTransitionFx";
      fx.setAttribute("aria-hidden", "true");
      battle.appendChild(fx);
    }
    const mounted = !!(event.detail && event.detail.mounted);
    fx.dataset.mode = mounted ? "enter" : "exit";
    fx.dataset.symbol = mounted ? "🐎" : "✦";
    fx.classList.remove("play");
    void fx.offsetWidth;
    fx.classList.add("play");
    clearTimeout(cleanupTimer);
    cleanupTimer = setTimeout(() => fx && fx.classList.remove("play"), 720);
  });
})();
