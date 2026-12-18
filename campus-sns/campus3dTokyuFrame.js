// Local metres in the store. The long axis U runs from the front canopy
// towards the fish counter. V runs from the street wall towards Kuramae Hall.
// Origin and yaw are from the two long wall traces in 09LD4656 (JGD2011 IX).
export const STORE_BEARING = 252.25;
const a = STORE_BEARING * Math.PI / 180;
const sin = Math.sin(a), cos = Math.cos(a);
const X = 117.7233, Y = 253.3877;
export const storeXY = (u, v) => [X + u * sin + v * cos, Y + u * cos - v * sin];
export const storeUV = ([x, y]) => [(x - X) * sin + (y - Y) * cos, (x - X) * cos - (y - Y) * sin];

