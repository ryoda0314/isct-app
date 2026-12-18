// The eave is not a planar arc. Develop the cone along the actual
// sampled generators. Store arc length at each generator end, not its
// angle: multiplying by the radius *before* interpolation keeps the
// same angle everywhere along it, right up to the tip. The linear
// combination of the two bytes interpolates even across a carry.
import { paint,LINO } from "./campus3dLibraryFinish.js";
import { objectFrame } from "./campus3dJoinery.js";
import { northAisle as A } from "./campus3dLibraryGrid.js";

export const wallTile=paint(0xced4c9,LINO);
export const jambTile=paint(0xb0bcc9,LINO);
export function fanTile(angle,length) {
  const u=Math.min(65535,Math.round(angle*length*1024));
  return [(u>>8)/255,(u&255)/255,211/255,LINO/255];
}
export function ceramicFan(m,{P,D,L,N,IN,cum}){
  const end=(i,r)=>{
    const p=P(r,D[i]);
    m.vert([p[0],p[1]],p[2],N[i],fanTile(cum[i],r));
  };
  for(let j=0;j+1<L.length;j++){
    if(cum[j+1]-cum[j]<1e-7)continue;
    // Inner and outer cuts collapse to one point at either end.
    if(L[j+1]-IN[j+1]>.00001){
      end(j,IN[j]);end(j+1,IN[j+1]);end(j+1,L[j+1]);
    }
    if(L[j]-IN[j]>.00001){
      end(j,IN[j]);end(j+1,L[j+1]);end(j,L[j]);
    }
  }
}

const metal=[.664,.657,.625,1],dark=[.13,.143,.154,1],sash=[.76,.751,.717,1];
const glass=[.282,.299,.304,1],silver=[.864,.851,.815,1];
// Single door offset to the left in the recess visible in S__47112218.
// Keep the saved reveal and door width. The latch and small sign are
// estimates. The print is unreadable at this distance.
export function serviceDoor(m,z) {
  const g=objectFrame(m,z,A.xy(44.594,34.855),A.angle+Math.PI/2);
  const {box,tube,plane}=g;
  box(-.557,.557,-.024,.004,.016,2.268,dark);
  for(const d of [-.51,.51])box(d-.034,d+.034,-.091,-.026,.022,2.253,sash);
  box(-.48,.48,-.09,-.026,2.182,2.253,sash);
  box(-.543,.543,-.142,-.01,.003,.033,metal);
  box(-.468,.468,-.059,-.018,.057,2.168,metal);
  box(-.381,.381,-.074,-.041,.245,2.073,dark);
  box(-.35,.35,-.078,-.073,.272,2.048,glass);
  for(const d of [-.346,.346])
    box(d-.006,d+.006,-.085,-.072,.258,2.054,metal);
  box(-.322,-.016,-.112,-.034,2.111,2.178,dark);
  tube([-.071,-.123,2.157],[.167,-.112,2.209],.011,silver,metal,6);
  box(.394,.441,-.074,-.043,.874,1.185,dark);
  tube([.418,-.088,.99],[.418,-.167,.99],.017,metal,metal,8);
  tube([.418,-.164,.99],[.288,-.164,.99],.013,silver,metal,8);
  plane(-.127,.111,-.084,1.302,1.539,sash);
  plane(-.071,.069,-.088,1.36,1.508,dark);
  tube([-.065,-.09,1.375],[.063,-.09,1.494],.011,metal);
  // Recessed ceiling, shadow gap and the header seen edge-on.
  box(-.612,1.519,-1.57,-.016,2.552,2.602,[.562,.541,.501,1]);
  box(-.629,1.531,-1.608,-1.565,2.544,2.603,metal);
  box(-.43,.436,-.976,-.785,2.535,2.552,dark);
  box(-.389,.392,-.947,-.814,2.531,2.539,sash);
}
