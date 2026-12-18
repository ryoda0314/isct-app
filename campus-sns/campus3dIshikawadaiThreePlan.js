// Reference line from the northwest corner towards the south, v into
// the building. Align both sets of leaves to the six panes above using
// the independent views 0729 138.56 / 138.76 and 1139 75.50 / 77.50.
import { toXY, toLngLat } from "./campusCoordinates.js";
import { featureKey } from "./campus3dIshikawadaiSurvey.js";

export const threeDoorCentre=3.61, threeShift=threeDoorCentre-4.2;
export function threeApproach(list){
  const front=list.find(f=>f.id==="i3-main");
  const floor=list.find(f=>f.id==="i3-1f");
  if(!front || !floor || ![-1150632324,-371921284].includes(featureKey(front)) ||
      ![-1199835374,-479866724].includes(featureKey(floor)))return list;
  const [x,y]=toXY(front.coords[3]),[X,Y]=toXY(front.coords[0]);
  const length=Math.hypot(X-x,Y-y),c=(X-x)/length,s=(Y-y)/length;
  const at=(u,v)=>toLngLat([x+u*c-v*s,y+u*s+v*c]);
  const fitted={...floor,items:floor.items.slice(2),walls:floor.walls.slice(),rooms:floor.rooms.slice(),threeHall:true};
  const opening=[threeDoorCentre-1.7,threeDoorCentre+1.7];
  const [l,r]=opening;
  const shell={...front,threeHall:true,windows:front.windows.slice()};
  shell.windows[71]={...front.windows[71],coords:[at(r,0),at(l,0)]};
  fitted.rooms[0]={...floor.rooms[0],coords:[at(r,.25),at(r,3.4),at(l,3.4),at(l,.25)]};
  fitted.walls[4]={...floor.walls[4],coords:[at(r,.257),at(l,.257)]};
  fitted.walls[5]={...floor.walls[5],coords:[at(r,3.4),at(l,3.4)]};
  fitted.walls[6]={...floor.walls[6],coords:[at(r,.218),at(r,3.4)]};
  fitted.walls[7]={...floor.walls[7],coords:[at(l,.218),at(l,3.4)]};
  // The original white/red pair was on the left of the inner doors.
  // The detailed cabinet is on the right, facing the arriving visitor.
  // Align the lining's reveals to the visible windows on the same wall.
  fitted.walls[0]={...floor.walls[0],doors:[[44.68-r,44.68-l]],wins:[
    [7.12,12.412,1.046,3.52],[13.458,18.61,1.046,3.52],
    [25.86,31.13,.085,3.52],[32.17,37.39,.085,3.52],
    [38.46,44.68-r,.008,2.418],[44.68-l,43.59,.008,2.418]
  ]};
  fitted.walls[1]={...floor.walls[1],wins:[[1.024,13.63,.084,3.388]]};
  const seat=(u,v,w,turn)=>{
    // The first edge of the rectangle is always the backrest.
    const a=[0,1,0,-1][turn],b=[1,0,-1,0][turn];
    const point=(l,d)=>at(u+threeShift+a*l+b*d,v+b*l-a*d);
    const coords=[point(-w/2,-.374),point(w/2,-.374),point(w/2,.374),point(-w/2,.374)];
    fitted.items.push({kind:"lounge",style:"wrap",coords,z0:0,z1:.813,color:"#74a5aa",color2:"#465456"});
  };
  // Two pairs of pale blue seats can be distinguished through the two
  // doors. Spacing in depth is estimated from the saved entrance view.
  for(const u of [2.067,6.473]){
    seat(u,6.133,1.157,u<3?0:2);
    seat(u,7.399,1.155,u<3?0:2);
  }
  return list.map(f=>{
    if(f===floor)return fitted;
    if(f===front)return shell;
    if(f.id==="elsi-tree-20" && f.kind==="cherry" && f.height===11 && f.crown===11 &&
      !f.staked && !f.forkHeight && !f.trunkDiameter && f.coords?.length===1) {
      const [a,b]=toXY(f.coords[0]);
      if(Math.hypot((a-x)*c+(b-y)*s-1.36,(a-x)*s-(b-y)*c-7.15)<.038){
        // The crown lies west of the flared base. Do not collide
        // with the centre of the crown in the middle of the planter.
        const u=1.016,v=6.114;
        shell.cherryNameplate=true;
        return {...f,coords:[at(u,-v)],courtCherry:[c,s,u,v],forkHeight:1.59,trunkDiameter:.596,fallDelay:15};
      }
    }
    return f;
  });
}
