import { item, placed, market, box } from "./frame.mjs";

// Distances are in the store frame, not offsets from the front of the roof.
// Fit from the first pass at 22–27 s and the reverse pass at 124–136 s.
export const partition = 7.90;
export function vestibule() {
  const out=[];
  const detail=(kind,bounds,h,z=0)=>out.push(market("detail",kind,bounds,h,z));
  detail("entryMat",[2.68,1.67,3.532,3.087],.01);
  detail("dryMat",[3.564,1.603,5.393,6.051],.01);
  detail("entryMat",[5.428,1.66,6.364,3.088],.01);
  detail("salesMat",[6.493,1.59,9.081,3.21],.01);
  detail("salesMat",[6.492,4.307,8.975,5.938],.01);

  // Handles face the mat. Each nested train has a different exposed length.
  for(const [a,b,c,d] of [[2.653,.23,3.311,1.571],[3.471,.28,3.964,1.153],[4.064,.105,4.56,1.407],
    [4.661,.285,5.149,1.157],[5.219,.24,5.712,1.246]])
    out.push(market("carts",null,[a,b,c,d,"right"],.963));
  // The small return line is parallel to the service counter partition.
  out.push(market("carts",null,[4.683,7.324,6.348,7.828,"entry"],.953));
  detail("bagCart",[3.759,7.416,4.094,7.797,"left"],.893);
  detail("ficus",[3.466,7.501,3.725,7.768,"left"],1.627);
  out.push(item("market",placed(3.161,7.485,.49,.442,117),0,1.658,
    {style:"detail",stock:"foyerScreen"}));
  detail("giftShelf",[2.626,6.137,3.018,7.074,"back"],1.751);
  detail("notice",[2.716,.151,3.359,.198,"right"],2.406,1.364);
  detail("cabinetSkirt",[3.451,.103,6.444,.168,"right"],.316);
  detail("partitionBase",[3.39,7.846,6.4,partition-.01,"left"],1.014);
  out.push(box([2.687,7.828,3.39,7.945],0,3.063,"#897e75"));
  for(const [u,v,h] of [[5.767,.252,1.18],[5.767,.689,1.34],[5.767,1.124,.682],
      [6.579,.853,1.11],[6.627,3.257,.661],[6.589,3.619,1.188],[6.558,3.982,1.312]])
    detail("basketStack",[u,v,u+.569,v+(u<6 ? .405 : .344),"right"],h);
  detail("leafletBoard",[5.738,3.329,6.34,3.86],1.662);
  detail("saleBoard",[5.64,3.855,6.071,4.172],1.441);
  detail("leafletBoard",[2.721,3.541,3.186,4.102,"back"],1.317);
  detail("sanitize",[2.777,3.148,3.124,3.531,"back"],1.062);
  detail("leafletBoard",[5.899,6.265,6.345,6.881],1.513);
  detail("threshold",[6.299,.174,6.49,6.878],3.045,2.16);
  detail("foyerCeiling",[2.639,.104,6.415,7.857,"right"],3.072,3.035);
  return out;
}
