// Ishikawadai 1, south service lane, facing the glazed entrances of 6 and 8.
// All coordinates are metres in the same survey frame as the north entrance.
// d=-t grows towards the road. Ground is TP 27.70. The field notes separate
// LAS extents from estimates for tread count, posts and cabinet divisions.
export const wells=[
  {name:"west",left:8.061,right:22.391,low:19.93,high:22.244,z:-1.845},
  {name:"east",left:44.487,right:58.237,low:47.02,high:44.732,z:-1.878}
];
export const wellRises=11;

// [west, east, height, divisions]. Clusters across the road in i6ent33.
// These are enclosures, with no assumption about the equipment inside.
export const cases=[
  [-.363,2.197,1.613,2],[2.304,4.526,1.835,2],[4.641,6.967,1.936,3],
  [38.084,40.421,1.708,2],[40.538,42.993,1.787,2]
];

export function laneEdges(rect) {
  return wells.map(({name,left,right,z})=>({
    id:"i1-south-well-"+name,name:"石川台1号館 南側のドライエリア"+(name==="east"?"東":"西"),
    type:"terrace",side:.058,elev:27.7+z,i1ServiceCut:true,
    // Allow for ground interpolation under the curb and under the wall.
    coords:rect(left-.35,right+.35,-2.445,.91)
  }));
}
