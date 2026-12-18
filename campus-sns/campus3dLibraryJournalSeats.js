// IMG_1077, aligned against the metal end plates of the ten double desks.
// The first trip looks along +Y, the return along -Y. Both halves below
// are ordered from the journal aisle towards the windows (+X).
// Each tuple is [offset from desk centre in cm, depth in cm, degrees,
// sighting in seconds]. A zero time denotes an inferred place. The times
// identify a visible back, lip or foot, not a measurement of exact pose.
const doubles=[
  [[-73,55,2,457.8],[-2,67,5,457.8],[80,94,-4,457.8],
   [-77,76,0,0],[0,57,0,0],[79,57,0,0]],
  [[-82,56,-2,460.17],[0,64,0,0],[88,55,0,458.8],
   [-72,78,0,0],[0,57,0,0],[79,57,0,0]],
  [[-72,55,-1,463.07],[-3,73,7,461.4],[81,55,0,461.4],
   [-73,55,0,463.73],[-1,55,0,464.1],[78,57,0,0]],
  [[-71,55,2,464.1],[-1,55,0,464.1],[76,55,0,464.1],
   [-76,65,0,465.93],[-3,56,0,464.97],[80,56,0,464.97]],
  [[-75,60,2,466.53],[-1,58,0,464.23],[84,60,0,464.97],
   [-78,76,-3,563.6],[-5,59,0,563.77],[77,56,1,563.6]],
  [[-76,55,-1,468.17],[-2,56,0,467.1],[79,56,0,466.37],
   [-78,76,-3,563.77],[-19,79,-4,561.63],[71,56,-3,561.63]],
  [[-70,55,0,470.53],[0,78,0,0],[82,55,0,468.03],
   [-72,57,3,561.17],[-2,77,0,559.97],[79,57,0,0]],
  [[-65,55,0,472.83],[-6,55,0,471.83],[76,56,0,471],
   [-76,57,-2,557.87],[-1,55,0,557.87],[72,55,0,557.87]],
  [[-75,55,0,474.63],[0,79,0,0],[84,55,1,473.43],
   [-70,56,2,556.4],[-13,60,-6,556.4],[73,55,0,556.4]],
  [[-68,55,-1,476.47],[-4,55,0,475.5],[81,55,0,474.77],
   [-72,70,-2,554.57],[0,60,0,0],[79,57,0,0]],
];

// Behind the last pair of grey panels. The coat over the south back
// and its foot are visible at 456.63. On the other desk the dark back
// next to a bag appears at 457.17. The person beyond it locates another
// place but the contour of that chair cannot be separated reliably.
const ends=[
  [[-71,86,-3,456.63],[0,58,0,0],[78,58,0,0],
   [-75,58,0,0],[0,58,0,0],[78,58,0,0]],
  [[-75,58,0,0],[0,58,0,0],[78,58,0,0],
   [-73,63,0,457.17],[1,86,0,0],[78,58,0,0]],
];

export function journalPlace(row,side,slot,bank="aisle") {
  const [u,d,ang,sighting]=(bank==="end"?ends:doubles)[row][slot+(side===1?3:0)];
  const turn=ang*Math.PI/180;
  const depth=d*.01;
  return {dx:u*.01,dy:side*depth,turn,sighting,
    pullOut:Math.max(.022,(.91-depth)/Math.cos(turn))};
}

// At the west counter a continuous full-depth top hides the front legs.
// The pairs of rear feet are particularly clear at 425.8 and 438.53 s.
// Order from the south end of each alcove. There is no desk at key 2.
// As above, the positions are relative to the desk, here in Y, X order.
const counter={
  4:[[-103,58,4,424.8],[-48,55,2,424.8],[68,26,0,423.9]],
  3:[[-98,29,4,426.97],[-26,26,0,425.8],[59,26,1,425.8]],
  1:[[-105,67,-9,431.13],[-38,43,2,430.97],[65,55,4,430.1]],
  0:[[-100,42,1,433.07],[-43,25,-4,432.73],[59,45,-2,432.1]],
  [-1]:[[-102,23,2,435.27],[-46,22,0,434.67],[53,44,-2,434.33]],
  [-2]:[[-78,60,0,437.3],[-1,25,0,436.7],[64,56,2,436.3]],
  [-3]:[[-103,24,0,439.5],[-48,25,-5,438.53],[47,23,-3,438.53]],
};

export function westPlace(row,slot) {
  const [u,d,ang,sighting]=counter[row][slot];
  const turn=ang*Math.PI/180;
  const depth=d*.01;
  return {dx:depth,dy:u*.01,turn,sighting,
    pullOut:Math.max(.021,(.637-depth)/Math.cos(turn))};
}

// Aisle to window on each side of the square table, starting at -Y.
// In the reverse pass the first two tables disappear behind a metal
// return. At 565.73 and 566.17 the second pair of backs, both far
// legs and the power lead can be separated. Do not align one footprint
// to both parties' feet. Each chair slides independently.
const squares=[
  [[-35,66,0,0],[35,65,0,0],[-34,66,0,563.77],[34,65,0,0]],
  [[-35,65,0,0],[35,66,0,0],[-35,64,0,0],[34,85,-2,564.4]],
  [[-34,61,1,565.1],[34,60,0,564.63],[-35,64,2,564.13],[34,64,0,0]],
  [[-35,57,2,566.17],[33,60,1,565.89],[-32,61,-2,566.12],[35,62,1,566.42]],
  [[-37,65,5,567.37],[36,57,-3,567.83],[-36,84,0,0],[34,85,0,0]],
];
export function squarePlace(index,side,slot){
  const [u,d,angle,sighting]=squares[index][slot+(side===1?2:0)];
  const turn=angle*Math.PI/180;
  return {dx:u*.01,dy:d*.01*side,turn,sighting,pullOut:(.894-d*.01)/Math.cos(turn)};
}

// Each full glazed bay has two T fittings, with the four plywood seats
// numbered from +Y. The two empty seats at 569.00 are well under the
// top, the last at the right pulled out by about a third of a metre.
const glazed=[
  [[37,55,-2,564.63],[-35,28,0,0]],
  [[99,54,3,565.89],[33,26,0,565.89],[-36,24,0,565.89],[-96,27,-2,565.89]],
  [[97,51,3,566.12],[33,23,-2,566.12],[-31,51,2,565.89],[-96,25,1,565.89]],
  [[95,23,3,569.0],[35,22,1,569.0],[-34,33,-1,568.2],[-94,56,5,568.2]],
  [[97,29,0,570.53],[35,26,0,0],[-31,46,-3,570.53],[-94,53,1,567.8]],
  [[34,53,-1,571.21],[-32,29,0,0]],
];
export function glazedPlace(index,slot){
  const [u,d,angle,sighting]=glazed[index][slot],turn=angle*Math.PI/180;
  return {dx:-d*.01,dy:u*.01,turn,sighting,pullOut:(.58-d*.01)/Math.cos(turn)};
}

// The aisle-facing screens alternate sides. The end nearest the round
// pier is unoccupied in both passes. Its back stops barely proud of
// the top at 482.11. The opposite middle places are best seen at 553 s.
const baffled=[
  [[-79,59,-3,478.4],[-4,57,3,553.87],[80,43,0,0]],
  [[-81,55,4,479.72],[0,33,-1,553.13],[80,43,0,0]],
  [[-83,29,2,482.11],[0,39,0,0],[80,43,0,0]],
];
export function screenPlace(row,slot){
  const [u,d,ang,sighting]=baffled[row][slot];
  const turn=ang*Math.PI/180,side=slot===1?1:-1;
  return {dx:u*.01,dy:d*.01*side,side,turn,sighting,pullOut:(.644-d*.01)/Math.cos(turn)};
}
