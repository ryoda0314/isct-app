import { TAKI_FLOOR_Y } from "./takiPlazaSection.js";

// Local metres from the campus mesh. The two work pods share a known area.
const rooms = [
  ["B2F", "Event Space (Library Side)", "イベントスペース（図書館側）", [-3.4,1.0,-3.9]],
  ["B2F", "Event Space (Dry Garden Side)", "イベントスペース（ドライガーデン側）", [7.1,1.0,-2.9]],
  ["B2F", "Event Space (Kitchen)", "キッチンエリア", [22.2,1.1,-2]],
  ["B2F", "Grand Staircase", "大階段エリア", [-.45,1.85,-15.7]],
  ["B2F", "Workshop Room 1", "ワークショップルーム1", [9.6,1.0,11.7]],
  ["B2F", "Workshop Room 2", "ワークショップルーム2", [8.8,1.0,18.7]],
  ...["A","B"].map(booth => ["B1F", "WORK POD " + booth, "WORK POD " + booth, [4.1,1.0,-7.9], booth]),
];
export const TAKI_ROOM_PINS = rooms.map(([floor, en, ja, [x, y, z], booth]) => ({
  floor, en, ja, booth, position: [x, TAKI_FLOOR_Y[floor] + y, z],
}));
export const roomId = name => (name || "").normalize("NFKC").toLowerCase().replace(/[\s()]+/g, "");
export function roomPin(name) {
  const id = roomId(name);
  return TAKI_ROOM_PINS.find(pin => roomId(pin.en) === id || roomId(pin.ja) === id);
}
