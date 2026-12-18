// The editor's ext wall uses its centreline as the collision reference.
// A centreline on the outer facade put 55 cm of invisible wall outside.
// On the east side a test 30 cm towards the floor hit the rounded edge of
// the plan and faced the white interior finish towards the street as well.
import { toXY, toLngLat } from "./campusCoordinates.js";
import { featureKey } from "./campus3dIshikawadaiSurvey.js";

const ground=[609086431,-1993068418,1770075471,556270682,166254623];
const middle=[-1517459796,1351097046,319221541,-1664036684,-1834878661,10218806];
const high=[-612158303,-1501965139,1933375649,1575659161,1276444590,-846884885];
const roomKeys=[ground,middle,middle,high];
const inward=[[1,0],[-1,0],[0,1],[0,-1],[0,-1]];
const trim=.275;

export function sixRooms(byId,edits,change,xy,ll,west,tower){
  const shell=edits.get(byId.get("i6-main"))[0];
  const bay=edits.get(byId.get("i6-bay-n"))?.[0];
  const floors=[1,2,3,4].map(n=>byId.get("i6-"+n+"f"));
  const original=(f,j)=>f?.host==="i6-main" && f.walls && f.z===[.4,6.3,10.3,14.3][j] &&
    featureKey(f.coords)===(j===0?-776396400:-187485664);
  const open=bay?.sixCourt && floors.every((f,j)=>j===0 || original(f,j) &&
    f.hosts?.includes(bay.id) && f.walls[5] && featureKey(f.walls[5])===roomKeys[j][5]);
  const [ox,oy]=xy(0,0),{left,right,d,eave}=tower;
  if(open){
    // One backing opening through the old straight wall. The short
    // returns and six front panes are supplied by the outer mesh.
    shell.windows.push({kind:"opening",coords:ll([[left+.019,0],[right-.019,0]]),
      bottom:6.30,top:eave-.055});
  }
  floors.forEach((f,j)=>{
    if(!original(f,j))return;
    const current=edits.get(f)?.[0]||f;
    const walls=current.walls.map((w,i)=>{
      // The feature loader omits an empty wins array on the two end walls.
      if(i>=5 || featureKey(!j && i<2 && !w.wins?{...w,wins:[]}:w)!==roomKeys[j][i])return w;
      const [x,y]=xy(...inward[i]);
      const coords=w.coords.map(coord=>{
        const [a,b]=toXY(coord);
        return toLngLat([a+trim*(x-ox),b+trim*(y-oy)]);
      });
      const wall={...w,t:2*trim,coords};
      if(i===3 && shell.windows.some(w=>w.sixStrip && w.bottom===west[j].bottom)){
        const {bottom,top}=west[j];
        wall.wins=w.wins.map(([a,b])=>[a,b,bottom-f.z,top-f.z]);
      }
      // A cutaway without its shell still needs glass of its own.
      if(w.wins?.length)wall.shellGlazing=true;
      return wall;
    });
    if(j && open){
      const coords=ll([[left+.043,-.027],[left+.043,d-.04],[right-.043,d-.04],[right-.043,-.027]]);
      walls[5]={...walls[5],coords,pane:true,shellGlazing:true};
      const outline=ll([[left+.074,-.295],[left+.074,d-.078],[right-.074,d-.078],[right-.074,-.295]]);
      change(f,{...current,sixCourt:true,walls,coords:[...f.coords.slice(0,2),...outline,...f.coords.slice(6)]});
    }else edits.set(f,[{...current,walls}]);
  });
}
