// East switchback to the outdoor dining terrace. IMG_1375.MOV
// 83.967–85.433, 95.500–98.967 (both strips at 96.867), 105.100–107.900.
// Keep the five routing points. Intermediate vertices level the turns
// independently of the running slopes, including at the inner handrail.
import { coord } from "./campus3dTsubameGrid.js";
import { LEVEL } from "./campus3dTsubameDatum.js";
import { paint } from "./campus3dTsubameFinish.js";

const down=64.35,up=62.34,foot=-4.10,bend=13.59,join=.47;
const path=points=>points.map(([s,t])=>coord(s,t));
export const bridgeEdge=up+1;
export const switchback=[[65.98,foot],[down,foot],[down,bend],[up,bend],[up,join]];
export const warningBands=[
  ["j",down,foot,33.4],["n",down,13.06,34.273],
  ["nw",up,13.06,34.273],["s",up,-.36,35],
];
export function eastBridge(f) {
  if(f.id==="w5r-ramp" && f.z?.length===5 && f.groundRef) {
    const coords=path(switchback),[a,b,c,d,e]=coords;
    return {...f,coords,flatBars:true,
      profile:{coords:[a,b,coord(down,-2.91),coord(down,12.42),c,d,coord(up,12.42),e],
        z:[0,1,1,2,2,3,3,4].map(i=>f.z[i]),supports:[1,4,5]}};
  }
  switch(f.id){
    case "w5r-link":return {...f,coords:path([[70.802,-4.663],[65.98,-3.10],[65.98,-5.10],[70.053,-6.195]])};
    case "w5r-link-fence":return {...f,coords:path([[69.954,-4.28],[65.98,-3.10]])};
    case "w5r-brick-fence":return {...f,coords:path([[65.98,-5.10],[65.574,-6.854]])};
    case "w5r-bed":return {...f,coords:path([[65.36,-2.94],[65.719,16.239],[67.414,16.077],[65.882,-3.02]])};
    case "w5r-bed-hedge":return {...f,coords:path([[65.919,-2.42],[66.528,15.763]])};
    default:
      if(!f.id.startsWith("w5r-tac-"))return f;
      return warningBands.filter(([k])=>k===f.id.slice(8) || k==="nw" && f.id==="w5r-tac-n")
        .map(([k,s,t])=>({...f,id:"w5r-tac-"+k,kind:"tactileWarning",
          coords:path([[s-.60,t],[s+.60,t]])}));
  }
}

// Four square panels per band. The disk size and recess are estimates.
// Geometry only. The raised dots do not create hundreds of walk surfaces.
export function bridgeWarnings(F) {
  const joint=paint(0x787975),ceramic=paint(0xe4dfac),dot=paint(0xf6f3d6);
  for(const [,s,t,elevation] of warningBands){
    const h=elevation-LEVEL;
    F.box(s-.60,s+.60,t-.15,t+.15,h+.001,h+.004,joint);
    for(let i=0;i<4;i++){
      const x=s-.60+.30*i;
      F.box(x+.002,x+.298,t-.149,t+.149,h+.004,h+.006,ceramic);
      for(let u=0;u<5;u++)for(let v=0;v<5;v++){
        const a=x+.038+u*.056,b=t-.112+v*.056;
        F.tube([a,b,h+.006],[a,b,h+.012],.013,joint,dot,6);
      }
    }
  }
}
