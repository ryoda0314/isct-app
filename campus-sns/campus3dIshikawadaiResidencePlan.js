// International House. See ishikawadai-house.md and the two outlines
// on p.1 of bikeparking-oj.pdf. The local frame is shared with the main
// house, but the two wings can still be edited or hidden independently.
import { originalShell } from "./campus3dEntrancePlan.js";
import { wallFrame } from "./campus3dEnvelope.js";

export const singleId="oky-b-aux-32",familyId="oky-b-aux-36";
const singleOriginal=[
  [33.579,-485.295],[32.312,-492.951],[29.777,-492.951],[29.415,-493.506],[28.058,-506.154],
  [30.502,-506.598],[28.329,-528.677],[44.259,-531.007],[44.802,-530.452],[45.164,-528.011],
  [56.749,-529.564],[57.926,-521.687],[57.564,-521.243],[45.345,-519.468],[45.526,-517.804],
  [44.802,-517.138],[41.182,-516.805],[40.457,-517.693],[40.548,-518.691],[41.272,-519.246],
  [43.625,-519.468],[43.354,-522.02],[37.833,-521.576],[38.919,-508.262],[36.566,-507.929],
  [37.652,-494.837],[43.897,-495.392],[43.625,-498.276],[40.548,-498.498],[40.005,-499.941],
  [40.729,-500.384],[43.263,-500.495],[44.259,-499.941],[44.711,-498.498],[57.292,-500.163],
  [58.65,-491.619],[46.793,-489.844],[46.793,-486.96]
];
const familyOriginal=[
  [149.611,-492.951],[142.28,-491.619],[139.384,-492.174],[138.931,-489.955],[133.953,-490.51],
  [133.772,-492.729],[119.472,-493.949],[118.657,-494.282],[118.657,-495.392],[106.258,-496.945],
  [105.895,-495.059],[101.551,-495.503],[100.827,-497.944],[88.608,-499.608],[88.065,-507.929],
  [95.125,-509.15],[95.668,-507.596],[100.917,-508.262],[101.551,-506.82],[107.253,-507.374],
  [107.706,-505.932],[113.408,-506.709],[113.86,-505.266],[120.105,-506.265],[120.648,-504.379],
  [126.622,-505.266],[127.708,-503.602],[133.591,-504.712],[134.406,-502.714],[140.379,-503.824],
  [141.284,-502.603],[147.892,-503.158]
];

export function originalResidence(f,ring){
  if(!f || f.material!=="beige" || f.members?.length || !f.groundRef)return false;
  const single=f.id===singleId;
  if(!single && f.id!==familyId)return false;
  const [a,b]=single?[139.684077,35.600337]:[139.684944,35.600306];
  return Math.abs(f.groundRef[0]-a)<.00000002 && Math.abs(f.groundRef[1]-b)<.00000002 &&
    originalShell(f,ring,single?singleOriginal:familyOriginal,9.4);
}

export const residenceDatum=24.9;
export function residenceFrame(mesh) {
  return wallFrame(mesh,[61.455575,-485.5172],[88.06657,-488.62412],-1,residenceDatum);
}

// South setbacks in the laser returns, west to east. These delimit nine
// projecting bays. They do not resolve the number of panes or bedrooms.
export const familyBays=[
  [28.913,36.813,-19.933],[36.813,42.812,-18.427],[42.812,48.813,-16.923],
  [48.813,54.803,-15.414],[54.803,60.856,-13.896],[60.856,67.605,-12.384],
  [67.605,74.513,-10.864],[74.513,81.434,-9.353],[81.434,88.784,-7.838]
];
// Front edge of the gallery. The two changes of direction are distinct
// from the nine right-angle projections on the glazed southern face.
export const frontDepth=(i,x)=>i===0?.2526*x-18.526:i===1?.2183*x-14.953:.0206*x+.943;
export const familyFront=[
  [0,28.913,41.682,2],[0,46.521,58.175,3],[1,58.175,73.681,2],
  [1,78.501,80.404,0],[2,80.404,88.784,2]
];
export const familyStairs=[[0,43.603,2.304],[1,75.581,2.338]];
export const familyRing=[
  [28.913,frontDepth(0,28.913)],
  [58.175,frontDepth(0,58.175)],[58.175,frontDepth(1,58.175)],
  [80.404,frontDepth(1,80.404)],
  [88.784,frontDepth(2,88.784)],
  ...familyBays.flatMap(([a,b,y])=>[[a,y],[b,y]]).reverse()
];

// Single residents' wing. Two different re-entrant galleries wrap a
// court open to the east. The small landings at the elbows have their
// own roofs and handrails. The parapet is stepped at the SW corner.
export const singleRing=[
  [-27.698,-3.542],[-13.565,-3.542],[-13.565,-6.385],[-1.856,-6.385],
  [-1.856,-15.016],[-16.325,-15.016],[-16.325,-12.067],[-22.133,-12.067],
  [-22.133,-25.349],[-19.106,-25.349],[-19.106,-38.737],[-13.308,-38.737],
  [-13.308,-35.953],[1.295,-35.953],[1.295,-44.413],[-10.503,-44.413],
  [-10.503,-47.485],[-24.689,-47.485],[-24.689,-40.205],[-27.685,-40.205],
  [-27.685,-25.317],[-30.686,-25.317],[-30.686,-10.786],[-27.698,-10.786]
];
// Ground-level view of these bays is obscured. Repetitions are estimates
// constrained by the changes in direction, not measured window counts.
export const singleFaces=[
  [0,4],[2,4],[14,4],[16,4],[19,5],[21,5]
];
export const singleGalleries=[[4,5],[7,5],[9,5],[12,5]];
export const singleLandings=[[-19.677,-14.324,-17.531,-14.845],[-16.537,-11.301,-36.13,-33.457]];
