// The two short-side holders face the north desks. IMG_1077
// 275–315 s, rectified in the plane of each case. The last numbers
// visible before the turn and the first seen on return are not a
// license to fill in the intervening cases. Blank entries stay blank.
const observed=[
  // along the aisle, left, right, frame time
  [41.506,66,65,275.13], [39.928,64,63,276.93], [38.350,62,61,278.33],
  [36.772,60,59,279.63], [33.616,56,55,281.77], [32.038,54,53,282.93],
  [30.460,52,51,284.00], [28.882,50,49,285.23], [27.304,48,47,286.47],
  [25.726,46,45,287.60], [24.148,44,43,288.60], [22.570,42,41,289.83],
  [20.992,40,39,291.17], [19.414,38,37,292.27],
  [8.368,24,23,299.83], [6.790,22,21,302.07], [3.634,20,19,304.10], [2.056,18,17,305.13],
  [.478,16,15,306.53], [-1.100,14,13,307.83], [-2.678,12,11,308.93],
  [-4.256,10,9,309.93], [-5.834,8,0,310.90], [-7.412,6,5,312.07],
];
const label=n=>n?"B"+String(n).padStart(3,"0"):null;
export function endCardPair(t){
  const q=observed.find(([station])=>Math.abs(station-t)<.09);
  return q ? [label(q[1]),label(q[2])] : null;
}

// Only transcribe the readable ends. At the other end a grey line
// stands for a string which is too blurred or cut off by the frame.
const ranges={
  B064:["575.4","578.45"], B063:["571.7","575.39"],
  B059:["549.7","549.94"],
  B056:["547.11",null], B055:["541.62","547.1"],
  B052:["531.6","534.93/K"], B051:["526.4","531.59"],
  B050:["523.38","526.39"], B049:[null,"523.37"],
  B048:["519.19/Sj","520.8/Sd"],
  B021:["428.4/I","429.09"], B018:["424.3/T","426.5/K"],
  B017:[null,"424.3/S"], B015:["420.8/H","421.3/O"],
  B012:["417/Ti","417.7"], B011:["415.5/N","417/Th"],
  B010:["413.63",null],
};

// Share the lower page of the generic index with all these cards.
// Two high-resolution headings use the former space of the single B063.
// Range blocks fill the bottom 128 px of the existing catalogue sheet,
// the shorter numbers run down the right. Four pixels of bleed.
export const endCards={};
let short=0,full=0;
for(const [,a,b] of observed)for(const id of [a,b]){
  if(!id)continue;
  const name=label(id);
  endCards[name]=id===64||id===63 ? [1029,273+146*(64-id),182,146] :
    ranges[name] ? [128*full++,1920,128,128] : [1920,48*short++,128,48];
}

export function cardDepth(name){
  return !name ? 0 : ranges[name] ? .208 : .068;
}

export function drawEndCards(g){
  for(const [name,[x,y,w,h]] of Object.entries(endCards)){
    const line=ranges[name];
    g.save();
    g.translate(x+4,y+4);
    g.scale((w-8)/212,(h-8)/(cardDepth(name)*1000));
    g.fillStyle="#bebdbc";
    g.fillRect(-5,-8,222,220);
    g.fillStyle="#272929";
    g.font="600 25px Arial, sans-serif";g.fillText(name,13,44);
    if(line){
      g.fillStyle="#f6f4ef";g.fillRect(-5,68,222,147);
      g.fillStyle="#393b39";
      g.font="600 9px Arial,'Yu Gothic',sans-serif";g.fillText("分類",13,88);
      g.font="9px Arial,sans-serif";g.fillText("Classification",38,88);
      g.fillRect(25,141,1.9,22);
      g.font="500 24px Arial,sans-serif";
      for(const [i,s] of line.entries()){
        const v=132+61*i;
        if(s)g.fillText(s,12,v);
        else {
          g.save();g.fillStyle="#a4a59f";
          for(const u of [13,39,58])g.fillRect(u,v-9,u===13?22:15,4);
          g.restore();
        }
      }
    }
    g.restore();
  }
}
