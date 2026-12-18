import { toLngLat } from "../../campus-sns/campusCoordinates.js";
import { STORE_BEARING, storeXY } from "../../campus-sns/campus3dTokyuFrame.js";

export const point = (u,v) => toLngLat(storeXY(u,v)).map(x => +x.toFixed(9));
export const points = pairs => pairs.map(([u,v]) => point(u,v));
export const groundRef = point(-3,6);
export const faceBearing = {entry: STORE_BEARING - 180, left: STORE_BEARING - 90,
  back: STORE_BEARING, right: STORE_BEARING + 90};
// The first edge is the face seen by the shopper. Winding is the same for
// cabinets, labels, door openings, and the contact patches under the cabinets.
export function rect(a,b,c,d,face="entry") {
  if (!(c>a && d>b)) throw new Error("Empty rectangle " + [a,b,c,d]);
  const corners = [[a,b],[a,d],[c,d],[c,b]];
  const i = ["entry","right","back","left"].indexOf(face);
  if (i<0) throw new Error("Unknown direction " + face);
  return points([...corners.slice(i), ...corners.slice(0,i)]);
}
export function placed(u,v,w,d,turn=0) {
  const a=turn*Math.PI/180, c=Math.cos(a), s=Math.sin(a);
  return [[-d,-w],[-d,w],[d,w],[d,-w]].map(([x,y]) => point(u+(c*x-s*y)/2,v+(s*x+c*y)/2));
}
export const wall = (pairs, height, options={}) => ({coords:points(pairs), kind:"wall", h:height, t:.12, ...options});
export const glass = (a,b,h,options={}) => wall([a,b],h,{kind:"glass",t:.055,frame:"dark",...options});
export const building = (id,name,coords,height,material="stone",props={}) =>
  ({id,type:"building",name,coords,height,material,groundRef,...props});
export const sign = (id,name,u,v,z,width,height,face,props={}) =>
  ({id,type:"sign",name,coords:[point(u,v)],bearing:faceBearing[face],width,height,thickness:.035,
    z,style:"white",legs:0,elev:33.4,lines:[],...props});
export const item = (kind,coords,z0,z1,props={}) => ({kind,coords,z0,z1,...props});
export const market = (style,stock,bounds,height,z=0,props={}) => item("market",rect(...bounds),z,height,
  {style,...(stock?{stock}:{}),...props});
export const box = (bounds,z0,z1,color) => item("box",rect(...bounds),z0,z1,{color});
export const floorMat = (bounds,color,z=.011) => item("mat",rect(...bounds),0,z,{color});
export const room = (name,coords,u,v,finish="marketVinyl") =>
  ({name,coords,at:point(u,v),finish,...(finish==="marketTile"?{grid:[17.75,.15]}:{})});

