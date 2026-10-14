// Prevent manual and automatic movement while the hero attack animation is playing.
if (!window.__attackMovementLockInstalled) {
  window.__attackMovementLockInstalled = true;
  const isLocked = object => object === window.H && window.H && window.H.act === "at";
  for (const name of ["obsMove", "obsSteer"]) {
    const original = window[name];
    if (typeof original !== "function") continue;
    window[name] = function (object, ...args) {
      if (isLocked(object)) return false;
      return original.call(this, object, ...args);
    };
  }
  const moveManual = window.moveManual;
  if (typeof moveManual === "function") {
    window.moveManual = function (...args) {
      if (window.H && window.H.act === "at") return false;
      return moveManual.apply(this, args);
    };
  }
}
