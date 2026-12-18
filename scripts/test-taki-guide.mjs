import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { TAKI_GUIDE_STOPS, TAKI_ROOM_STORIES } from "../campus-sns/takiPlazaGuide.js";
import { roomPin, TAKI_ROOM_PINS } from "../campus-sns/takiPlazaRooms.js";
import { TAKI_CUT_Y, TAKI_FLOOR_Y } from "../campus-sns/takiPlazaSection.js";

test("each destination has a visible camera target, translated caption and matching model thumbnail", async () => {
  assert.equal(TAKI_GUIDE_STOPS[0].id,"overview");
  assert.equal(new Set(TAKI_GUIDE_STOPS.map(stop => stop.id)).size, TAKI_GUIDE_STOPS.length);
  for (const stop of TAKI_GUIDE_STOPS) {
    const { target, yaw, tilt, zoom } = stop.camera;
    assert.ok([yaw,tilt,zoom,...target].every(Number.isFinite));
    if (stop.floor !== "all") {
      const cut = stop.cut ?? TAKI_CUT_Y[stop.floor];
      assert.ok(target[1] >= TAKI_FLOOR_Y[stop.floor] && target[1] < cut, stop.id);
    }
    for (const lang of ["ja","en","zh","ko","tp"]) {
      assert.ok(stop.title[lang]?.trim() && stop.description[lang]?.trim());
    }
    const thumb = await readFile(new URL("../public/map-3d/taki-guide/" + stop.id + ".webp", import.meta.url));
    assert.equal(thumb.toString("ascii",8,12), "WEBP");
  }
});

test("guide booking destinations resolve to the same pins as official and imported room names", () => {
  for (const stop of TAKI_GUIDE_STOPS.filter(stop => stop.reservationSpace)) {
    assert.equal(roomPin(stop.reservationSpace)?.floor, stop.floor);
  }
  const garden = roomPin("Event Space (Dry Garden Side)");
  assert.equal(garden, roomPin("Event space(Dry Garden Side)"));
  assert.equal(garden, roomPin("イベントスペース（ドライガーデン側）"));
  assert.equal(roomPin("WORK POD A").booth, "A");
  assert.equal(roomPin("WORK POD B").booth, "B");
});

test("every selectable spot and bookable space has a timed eye-level arrival", () => {
  const stops = TAKI_GUIDE_STOPS.filter(stop => stop.id !== "overview");
  const roomTours = TAKI_ROOM_PINS.map(pin => TAKI_ROOM_STORIES[pin.en] ||
    stops.find(stop => stop.reservationSpace && roomPin(stop.reservationSpace) === pin)?.story);
  for (const story of new Set([...stops.map(stop => stop.story), ...roomTours])) {
    assert.ok(story?.duration > 0);
    assert.equal(story.shots[0].at,0);
    assert.equal(story.shots.at(-1).at,1);
    for (const [i, shot] of story.shots.entries()) {
      assert.ok(i === 0 || shot.at > story.shots[i-1].at);
      assert.ok([...shot.eye,...shot.look,shot.fov].every(Number.isFinite));
      assert.ok(Math.hypot(...shot.look.map((n,k) => n - shot.eye[k])) > 0.1);
    }
  }
});
