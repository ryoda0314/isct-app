// Local metre coordinates. Keep the routing points on the public side
// of the rail and the tennis gate. The courtyard is not a through-route.
import {toLngLat} from "./campusCoordinates.js";

const junctions={
  post_lane:[108.529,3.896],
  south_path:[-186.137,230.372], pond_turn:[-171.402,233.787],
  pond_curve:[-166.782,241.769],
  pond_climb:[-168.285,258.687], upper_path:[-171.984,271.019],
  east_shore:[-174.017,288.023], northeast_path:[-175.514,301.995],
  north_corner:[-180.013,307.184], west_corner:[-202.379,304.223],
  west_turn:[-202.514,302.703], west_end:[-207.706,302.061],
  west_1:[-191.487,239.017], west_2:[-192.421,251.022],
  west_3:[-188.921,264.893], west_4:[-190.305,272.379],
  west_5:[-197.027,277.724], west_6:[-200.317,289.996], west_7:[-198.526,297.022],
  tennis_gate:[-99.149,245.652]
};
const places=[
  ["mailroom","郵便仕分室","郵便",[115.064,3.042],"facility"],
  ["shore","ひょうたん池 北岸","北岸",[-191.576,308.293]],
  ["wagener","ワグネル記念碑","記念碑",[-165.376,249.079]],
  ["tennis_north","北地区テニスコート","テニス",[-99.159,240.574]]
];
const chains=[
  ["wp_mmaoxjzd","post_lane","mailroom"],
  ["wp_mmbpbkvu","south_path","pond_turn","pond_curve","wagener","pond_climb",
    "upper_path","east_shore","northeast_path","north_corner","shore","west_corner",
    "west_end","wp_mmbpc8kq"],
  ["wp_mmbpbkvu","west_1","west_2","west_3","west_4","west_5","west_6","west_7",
    "west_turn","west_corner"],
  ["wp_mmaohx4j","tennis_gate","tennis_north"]
];

const point=xy=>{
  const [lng,lat]=toLngLat(xy);
  return {lat,lng};
};
export const gardenSpots=places.map(([id,label,short,p,cat="outdoor"])=>({
  id,label,short,cat,...point(p),col:cat==="facility"?"#8b5435":"#177e82"
}));

export function joinGarden(nodes,connect) {
  for(const [id,p] of Object.entries(junctions))nodes["garden_"+id]=point(p);
  for(const route of chains){
    let prev;
    for(const id of route){
      const here=junctions[id]?"garden_"+id:id;
      if(prev)connect(prev,here);
      prev=here;
    }
  }
}
