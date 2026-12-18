// Chromium on Windows can confine the shared desktop cursor to the tab's
// bounds. Never request that mode from an offscreen browser test, or for
// an inactive tab. Dragging and clicking at screen coordinates still work.
const owners = new WeakMap();

export function walkPointer(box, cancelInput, changed) {
  const doc = box.ownerDocument;
  const win = doc.defaultView;
  const active = () => !doc.hidden && doc.hasFocus();
  const owned = () => doc.pointerLockElement === box;
  let disposed = false;
  let wanted = false;
  let pending = false;

  const release = () => {
    if (owned()) doc.exitPointerLock?.();
  };
  const cancel = () => {
    wanted = false;
    cancelInput();
    release();
  };
  const visibility = () => { if (doc.hidden) cancel(); };
  const onChange = () => {
    pending = false;
    if (owned() && (!wanted || !active())) {
      wanted = false;
      release();
      return;
    }
    if (!owned()) wanted = false;
    changed();
  };
  const rejected = () => { pending = wanted = false; };
  function request(e) {
    if (disposed || pending || doc.pointerLockElement || !box.requestPointerLock ||
        !e.isTrusted || e.button !== 0 || e.pointerType !== "mouse" || !active()) return;
    const nav = win.navigator;
    if (nav.webdriver || /HeadlessChrome\//i.test(nav.userAgent)) return;
    try {
      wanted = pending = true;
      // Older implementations return void and report completion by event.
      // A promise may resolve after walking stopped or the tab lost focus.
      box.requestPointerLock()?.then?.(() => {
        if (owners.get(box) === request && (!wanted || !active())) release();
      }, rejected);
    } catch {
      rejected();
    }
  }
  owners.set(box, request);
  doc.addEventListener("pointerlockchange", onChange);
  doc.addEventListener("pointerlockerror", rejected);
  doc.addEventListener("visibilitychange", visibility);
  win.addEventListener("blur", cancel);
  win.addEventListener("pagehide", cancel);
  return {
    request,
    dispose() {
      disposed = true;
      doc.removeEventListener("pointerlockchange", onChange);
      doc.removeEventListener("pointerlockerror", rejected);
      doc.removeEventListener("visibilitychange", visibility);
      win.removeEventListener("blur", cancel);
      win.removeEventListener("pagehide", cancel);
      cancel();
    }
  };
}
