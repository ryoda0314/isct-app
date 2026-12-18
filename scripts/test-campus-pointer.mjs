import test from "node:test";
import assert from "node:assert/strict";
import { walkPointer } from "../campus-sns/campus3dPointer.js";

function fixture(nav = {}) {
  const doc = new EventTarget(), win = new EventTarget();
  let active = true, grant, fail;
  const count = { requests: 0, releases: 0, changes: 0, resets: 0 };
  win.navigator = { userAgent: "Chrome/150", webdriver: false, ...nav };
  doc.defaultView = win;
  doc.hasFocus = () => active;
  doc.exitPointerLock = () => {
    count.releases++;
    doc.pointerLockElement = null;
    doc.dispatchEvent(new Event("pointerlockchange"));
  };
  const box = {
    ownerDocument: doc,
    requestPointerLock() {
      count.requests++;
      return new Promise((resolve, reject) => { grant = resolve; fail = reject; });
    }
  };
  const fresh = () => walkPointer(box, () => count.resets++, () => count.changes++);
  const ptr = fresh();
  const down = { pointerType:"mouse", button:0, isTrusted:true };
  return { doc, win, box, count, ptr, down, fresh, blur: () => { active = false; win.dispatchEvent(new Event("blur")); },
    fail: () => fail(Error("not permitted")),
    accept: () => {
      doc.pointerLockElement = box;
      doc.dispatchEvent(new Event("pointerlockchange"));
      grant?.();
    } };
}

test("automated desktop tours must never request native cursor confinement", () => {
  for (const nav of [{ webdriver: true }, { userAgent:"Mozilla/5.0 HeadlessChrome/150.0" }]) {
    const { ptr, down, count } = fixture(nav);
    ptr.request(down);
    ptr.dispose();
    assert.equal(count.requests, 0);
    assert.equal(count.releases, 0);
  }
});

test("only an active, visible, primary mouse click may enter look mode", () => {
  const { ptr, down, count, doc, blur } = fixture();
  for (const e of [{ isTrusted:false },{ pointerType:"touch" },{ button:2 }]) ptr.request({ ...down, ...e });
  doc.hidden = true; ptr.request(down);
  doc.hidden = false; blur(); ptr.request(down);
  assert.equal(count.requests, 0);
  ptr.dispose();
});

test("look mode releases the map's lock at blur, pagehide, hidden tab and walk end", () => {
  for (const how of ["blur", "hidden", "pagehide", "dispose"]) {
    const { ptr, down, count, doc, win, accept, blur } = fixture();
    ptr.request(down); ptr.request(down); accept();
    assert.equal(count.requests, 1);
    assert.equal(count.changes, 1);
    if (how === "blur") blur();
    if (how === "pagehide") win.dispatchEvent(new Event("pagehide"));
    if (how === "hidden") { doc.hidden = true; doc.dispatchEvent(new Event("visibilitychange")); }
    if (how === "dispose") ptr.dispose();
    assert.equal(count.releases, 1, how);
    assert.equal(count.resets, 1, how);
    assert.equal(doc.pointerLockElement, null);
    const elsewhere = {};
    doc.pointerLockElement = elsewhere;
    win.dispatchEvent(new Event("blur"));
    ptr.dispose();
    assert.equal(doc.pointerLockElement, elsewhere);
    const n = count.resets;
    win.dispatchEvent(new Event("blur"));
    assert.equal(count.resets, n);
  }
});

test("an asynchronous grant arriving after blur or disposal is released", async () => {
  for (const disposed of [false, true]) {
    const { ptr, down, blur, accept, count } = fixture();
    ptr.request(down);
    if (disposed) ptr.dispose(); else blur();
    accept();
    await Promise.resolve();
    assert.equal(count.releases, 1);
    if (!disposed) ptr.dispose();
  }
});

test("denied and legacy pointer locks still allow a later real click", async () => {
  const { ptr, box, count, doc, down, accept, fail } = fixture();
  ptr.request(down); fail(); await Promise.resolve();
  box.requestPointerLock = () => { count.requests++; };
  ptr.request(down);
  doc.dispatchEvent(new Event("pointerlockerror"));
  ptr.request(down); accept();
  assert.equal(count.requests, 3);
  assert.equal(doc.pointerLockElement, box);
  ptr.dispose();
  assert.equal(count.releases, 1);
});
