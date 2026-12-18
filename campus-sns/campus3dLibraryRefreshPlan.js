// B2 リフレッシュルーム. The 2024 self-guided tour gives the reverse
// view. IMG_1077 508–524 s takes precedence for the movable furniture.
// Coordinates follow the long wall, not the shelf grid to the south.
import { stacks as S } from "./campus3dLibraryGrid.js";

const angle=Math.atan2(16.35418,34.27956),pi=Math.PI;
const c=Math.cos(angle),s=Math.sin(angle);
const point=(t,b)=>[t*c-b*s,t*s+b*c];
const coord=([t,b])=>S.coord(point(t,b));
const place=(kind,style,t,b,w,d,h,yaw=0,z=0)=>
  S.place(kind,style,...point(t,b),w,d,h,angle+yaw,z);

const front=[[7.097,22.146],[8.062,21.704],[10.97,20.575],[13.951,19.632],
  [17.034,19.24],[20.124,19.634],[23.051,20.712],[25.938,21.898],[28.793,22.891]];
const room=[...front,[28.795,24.746],[7.095,24.74]];
const lime="#cada55",snow="#f2efe4",mint="#8adccc",sky="#79bacc",red="#ed5636";
const anthracite="#272732",coral="#f58f66",saffron="#f8b33d",cream="#f6dab7";

function centre(out) {
  // Centre of the twin cable lids, in the frame of the north wall.
  // Seat records give the colour, lateral offset, distance to the
  // centre, twist (deg) and a view of the shell itself in IMG_1077.
  // Zero denotes a seat inferred behind a reader or behind the pier.
  // First pair by the glass, second pair by the periodicals.
  const desks=[
    [10.234,22.632,-.6,[
      [snow,-.302,.529,-3.3,522.71],[red,.271,.561,0,0],
      [mint,-.32,.547,-1.8,519.77],[red,.292,.614,4.3,520.04]]],
    [13.056,22.433,.4,[
      [mint,-.289,.561,-1.4,0],[anthracite,.253,.573,6.1,518.85],
      [anthracite,-.265,.528,1,518.75],[anthracite,.29,.546,-6.2,519.02]]],
    [15.901,22.316,-.5,[
      [lime,-.315,.621,-2.8,516.35],[lime,.288,.549,5.8,516.95],
      [anthracite,-.297,.58,-1.3,0],[mint,.287,.604,0,0]]],
    [18.446,22.387,-.4,[
      [snow,-.296,.674,2.5,515.04],[mint,.309,.56,-5.3,514.64],
      [sky,-.262,.519,-2.1,513.84],[red,.325,.703,3.2,513.71]]],
    [21.079,22.546,.5,[
      [lime,-.285,.533,-1.6,512],[anthracite,.28,.572,5.3,512.5],
      [red,-.298,.52,-4.7,510.94],[mint,.293,.563,3.7,511.87]]],
    [23.046,22.67,0,[
      [anthracite,-.295,.547,-1.9,511.87],[sky,.283,.551,4.1,511.27],
      [snow,-.291,.551,0,0],[lime,.284,.686,2.1,509.87]]],
  ];
  for(const [index,[t,b,deg,row]] of desks.entries()){
    const bank="refresh",r=deg*pi/180;
    out.push({...place("table","refreshDesk",t,b,1.192,1.192,.722,r),bank,index});
    for(const [slot,[color,u,offset,turn,sighting]] of row.entries()){
      const sign=slot<2?-1:1,v=sign*offset,twist=turn*pi/180;
      const yaw=r+(sign>0?pi:0)+twist;
      const item=place("chair","refreshShell",t+u*Math.cos(r)-v*Math.sin(r),
        b+u*Math.sin(r)+v*Math.cos(r),.447,.471,.814,yaw);
      out.push({...item,color,bank,index,slot,sighting,pullOut:(.841-offset)/Math.cos(twist)});
    }
  }
}

function bars(out){
  // Measurements at the floor and seat planes. Distances relative to
  // the discs under each counter are much less sensitive to drift in
  // the camera path than the absolute coordinates behind the glazing.
  // The last two groups use the wall side of the 2024 tour photograph.
  const bars=[
    [12.567,20.372,-17.64,[
      [cream,-.538,.249,-2,0],[saffron,-.021,.289,0,0],[lime,.527,.348,-4.2,521.3]]],
    [15.587,19.758,-7.246,[
      [cream,-.523,.355,-5,0],[saffron,.107,.268,3.8,518.7],[coral,.612,.284,-7.2,518.74]]],
    [17.972,19.673,7.202,[
      [saffron,-.485,.27,4,516.91],[coral,-.034,.227,-5.1,516.37],[cream,.498,.314,4.8,516.51]]],
    [21.226,20.389,20.187,[
      [lime,-.497,.251,2.3,514.2],[coral,-.036,.229,-3.4,513.8],[cream,.465,.241,3.7,513.54]]],
    [26.998,22.606,19.07,[
      [cream,-.412,.269,3.5,508.87],[coral,.057,.271,1.4,508.54],[lime,.518,.274,-2.5,508.3]]],
    [11.542,24.458,180,[
      [lime,-.329,.299,0,0],[saffron,.327,.279,0,0]]],
    [14.678,24.447,180,[
      [lime,-.535,.29,0,0],[saffron,0,.27,0,0],[coral,.52,.283,0,0]]],
  ];
  for(const [index,[t,b,deg,row]] of bars.entries()) {
    const bank="refreshBar",r=deg*pi/180;
    out.push({...place("table","refreshBar",t,b,1.859,.455,.999,r),bank,index});
    for(const [slot,[color,u,v,turn,sighting]] of row.entries()){
      const twist=turn*pi/180;
      const item=place("stool","refreshStool",t+u*Math.cos(r)-v*Math.sin(r),
        b+u*Math.sin(r)+v*Math.cos(r),.386,.378,.867,r+pi+twist);
      out.push({...item,color,bank,index,slot,sighting,pullOut:(.491-v)/Math.cos(twist)});
    }
  }
}

function wallsAndDisplays(out) {
  // The front covers face into the room. Brochure holders break the
  // run of black bays; the last rack has its own blue header.
  for(const [i,t] of [17.949,21.11,24.27,27.367].entries())
    out.push({...place("shelf","refreshRack",t,24.502,2.09,.38,1.249),index:i});
  for(const t of [16.335,22.602])
    out.push(place("shelf","refreshLeaflets",t,23.963,.52,.344,1.602));
  out.push(place("shelf","refreshGuides",8.737,24.32,1.289,.47,1.363));
  out.push({...place("white","refreshPurifier",7.631,24.089,.362,.357,.673,.17),index:1});
  out.push(place("white","refreshPurifier",22.519,20.806,.369,.362,.658,.40));
  out.push(place("white","refreshBoard",7.484,22.792,1.249,.45,1.753,-pi*.5));
  for(const [index,[t,b]] of [[8.001,22.427],[14.22,20.124],[16.771,19.704],[20.059,20.143]].entries())
    out.push({...place("white","refreshPalm",t,b,.341,.341,1.283,1.23*index),index});
  for(const [t,b,yaw] of [[9.996,20.97,-20.75],[23.942,21.13,22.14]])
    out.push(place("white","refreshSlider",t,b,1.192,.041,2.404,yaw*pi/180));
}

function lid(out) {
  // White recessed ceiling and narrow concrete crosspieces, instead
  // of the blades of the exposed ceiling outside. Each soffit panel
  // follows its own glass bay.
  for(let j=1;j<front.length;j++){
    const [t,a]=front[j-1],[u,b]=front[j],v=24.54;
    const y=Math.min(a,b),h=2.623;
    const panel=place("white","refreshCeiling",(t+u)/2,(v+y)/2,u-t,v-y,h+.122,0,h);
    out.push({...panel,inset:[a-y,b-y]});
    if(j>1)out.push(place("white","refreshBeam",t,(v+a)*.5,.212,v-a,h+.021,0,2.572));
    if(j===1)continue;
    const bars=v-y>3.37?[a+.863,v-1.192]:[(a+v)*.5-.051];
    for(const x of [t+.788,u-.788])for(const y of bars)
      out.push(place("dlight","readingSpot",x,y,.128,.128,h+.002,0,h-.013));
    if(j===3 || j===5 || j===6)
      out.push(place("white","studioVent",(u+t)/2,22.508,.863,.863,h+.002,0,h-.059));
    if(j<8)out.push(place("white","refreshHatch",u-.487,23.864,.454,.454,h+.002,0,h-.012));
    if(j%2===0)out.push(place("white","ceilingDisc",(t+u)/2,(v+b)*.5,.14,.14,h+.002,0,h-.032));
  }
}

function furniture(it) {
  if(it.kind!=="chair" && it.kind!=="stool" && it.kind!=="table")return false;
  const [x,y]=S.center(it);
  return y>22.98 && y<34.12 && x> -4.141 && x<15.28;
}

export function refreshPlan(f,original) {
  const glass=f.walls.filter(w=>w.kind==="glass");
  if(original(glass)!==3861657300)return f;
  const group=f.items.filter(furniture);
  let items=f.items.slice();
  if(original(group.filter(it=>it.kind==="chair"))===3164796439 &&
     original(group.filter(it=>it.kind==="stool"))===1121829695 &&
     original(group.filter(it=>it.kind==="table"))===3298480216){
    items=items.filter(it=>!furniture(it));
    centre(items);
    bars(items);
  }
  wallsAndDisplays(items);
  lid(items);
  const walls=f.walls.map(w=>{
    if(w.kind!=="glass" || !w.pane)return w;
    const k=glass.indexOf(w);
    if(k<10) {
      const [x,y]=S.plan(w.coords[0]);
      // The thin seams behind the last nine chairs are not five
      // additional opaque blinds. Leave the mobile cases visible.
      if(x>15.62 && y>34.78)return {...w,frame:"buttJoint",studyGlazing:"plain",pane:true};
      return {...w,frame:"dark",studyGlazing:"plain",pane:false};
    }
    return {...w,h:2.601,studyGlazing:"plain",frame:w.doors?"aluminum":"buttJoint",
      pane:k===10 || !!w.doors,doorHeight:2.394};
  });
  const grid=[(S.angle+angle)*180/pi,.5];
  return {...f,walls,items,rooms:[...f.rooms,{coords:room.map(coord),finish:"libraryCarpet",grid}]};
}
