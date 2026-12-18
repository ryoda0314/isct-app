// The retaining wall is visible below the foliage from both levels.
// Keep the foot of the stems transparent at eye height. Shrub colours
// and the profile between survey cross-sections are approximations.
import { northAisle as A } from "./campus3dLibraryGrid.js";
import { objectFrame } from "./campus3dJoinery.js";
import { paint, PANEL, SATIN } from "./campus3dLibraryFinish.js";
import { planting as bed } from "./campus3dLibraryForecourtPlan.js";

const wall=paint(0xbfbdb4,PANEL),grate=paint(0x796f68,PANEL);
const earth=paint(0x463e32,188),bark=paint(0x594937,188),twig=paint(0x483828,188);
const lip=paint(0x999996,SATIN),black=paint(0x353738,SATIN);
const base=m=>objectFrame(m,33.9,A.origin,A.angle);

// A clipped crown above the lower branches. Fit to the 0.5 m bands
// of high returns (median Z 36.4–37.0 m, pavement 34.1–34.3 m).
function topAt(b) {
  const dip=(b-1.16)*1.027;
  const height=2.622+.167*Math.max(0,Math.min(1,(b-5.21)*.181));
  return height-.321*Math.exp(-dip*dip)+.041*Math.sin(b*1.336);
}

function row(g,rnd,tint,x,y,r,h) {
  const shade=[0x425c2a,0x557033,0x40622d,0x687c31,0x385a2e,0x5e7437];
  const color=(k,bright,level)=>{
    const v=paint(shade[k],level);
    return tint([v[0]*bright,v[1]*bright,v[2]*bright,v[3]]);
  };
  const foot=[x,y,.253],join=[x+.053*rnd(),y+.073*rnd(),.963+.194*rnd()];
  g.tube(foot,join,.014+.017*rnd(),bark,null,5);
  for(let j=0;j<4;j++){
    const a=1.704*j+.317*rnd();
    g.tube(join,[x+Math.cos(a)*r*(.21+.31*rnd()),y+Math.sin(a)*(.082+.154*rnd()),1.87+.296*rnd()],.008+.009*rnd(),j%2?twig:bark,null,4);
  }
  // Three irregular rings. The outer sprigs have the same variable
  // leaf cutouts as the vines next to the north entrance.
  const k=Math.floor(rnd()*shade.length);
  const phase=rnd()*3.92;
  const ring=(radius,z,dz)=>Array.from({length:8},(_,i)=>{
    const a=phase+i*Math.PI/4,v=radius*(.84+.267*rnd());
    return [x+Math.cos(a)*v*r,y+Math.sin(a)*v*.527,z+dz*(rnd()-.5)];
  });
  const low=ring(.728,1.484,.318),wide=ring(1.04,h-.572,.307);
  const crown=ring(.899,h-.117,.225),head=ring(.414,h,.109);
  const dim=color(k,.681,166),leaf=color(k,.88,166),above=color(k,1.041,165);
  for(let i=0;i<8;i++){
    const a=phase+(i+.5)*Math.PI/4,n=(i+1)%8;
    const x=Math.cos(a),y=Math.sin(a);
    g.face(low[i],low[n],wide[n],wide[i],[x*.91,y*.91,-.414],dim);
    g.face(wide[i],wide[n],crown[n],crown[i],[x*.982,y*.982,.19],leaf);
    g.face(crown[i],crown[n],head[n],head[i],[x*.288,y*.288,.958],above);
    if(i===1 || i===3 || i===5)g.face(head[0],head[i],head[n],head[i+2],g.up,above);
  }
  for(let i=0;i<16;i++){
    const s=i%2?1:-1,yaw=rnd()*.7-.35;
    const u=y+(rnd()-.5)*.813,v=x+s*r*(.709+.253*rnd()),w=.09+.136*rnd();
    const z=1.253+(h-1.414)*rnd(),h1=z+.193+.173*rnd(),p=v+s*.076;
    const ink=color(Math.floor(rnd()*shade.length),.763+(z-1.312)*.304,163);
    g.face([v,u-w,z],[p,u+w,z+.057],[p,u+w*.73+yaw*.143,h1],[v,u-w*.54,h1-.064],
      [s*Math.cos(yaw)*.946,Math.sin(yaw)*.946,.324],ink);
  }
}

export function libraryPlanting(m,rnd,tint) {
  const g=base(m);
  g.box(-14.685,bed.outside,bed.first+.07,bed.last,-.028,.312,earth);
  for(const side of [-1,1]) {
    for(let i=0;i<48;i++){
      const b=bed.first+.342+(bed.last-bed.first-.846)*(i+.386*rnd())/47;
      row(g,rnd,tint,-14.268+side*.312+rnd()*.072,b,.536,topAt(b)+rnd()*.063);
    }
  }
}

// The approach seen through the west panes at 883.77 s. Joints in
// the base metal follow the actual pedestrian direction. End each
// plate separately from the glazed stair curb or the lobby wall.
export function libraryWest(m) {
  const g=base(m);
  const {inside:x,outside,start,end,height}=bed;
  g.face([x+.002,start,-.012],[x+.002,end,-.012],[x+.002,end,height],
    [x+.002,start,height],[1,0,0],wall);
  g.face([outside,start,height+.002],[x,start,height+.002],
    [x,end,height+.002],[outside,end,height+.002],g.up,wall);
  const a=-5.962,at=7.537,last=20.214;
  const u=-11.662,v=-12.136;
  const strip=(lo,hi,right0,right1,z0,z1)=>{
    g.face([x,lo,z0],[right0,lo,z0],[right1,hi,z1],[x,hi,z1],g.up,grate);
  };
  strip(a,-3.79,u,u,.019,.068);
  strip(-3.79,at,u,u,.068,.068);
  strip(at,13.108,u,v,.068,.079);
  strip(13.108,13.824,v,v,.079,.029);
  strip(13.824,last,v,v,.029,.029);
  for(const x0 of [x+.02,-12.173]){
    g.box(x0,x0+.028,-3.76,at,.046,.074,lip);
    g.box(x0+.028,x0+.039,-3.76,at,.055,.073,black);
  }
}
