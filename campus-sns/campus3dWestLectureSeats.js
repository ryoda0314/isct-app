// Furniture of the west teaching rooms. The backs of the seats are
// edges 0-1 in the interaction data (some rings run clockwise). Fit
// the mesh to the same four corners instead of guessing a heading.
import { POLISHED_STEEL } from "./campus3dSunMaterials.js";
import { furnitureShade } from "./campus3dPublicRooms.js";

const ash=[.871,.771,.632,.5],honey=[.689,.489,.28,.5],oak=[.626,.413,.225,.5];
const dark=[.349,.201,.105,.5],stain=[.501,.341,.213,.5],cherry=[.638,.397,.308,.5];
const trim=[.395,.295,.217,.5],gold=[.83,.634,.387,.5],base=[.178,.182,.18,.5];
const white=[.85,.846,.824,.5],grey=[.652,.65,.612,.5],fog=[.784,.787,.754,.5];
const steel=[.431,.446,.453,POLISHED_STEEL],bright=[.713,.727,.731,POLISHED_STEEL];
const black=[.102,.094,.095,.5],charcoal=[.227,.234,.244,.5],blue=[.295,.322,.356,.5];
const red=[.664,.143,.164,.5],wine=[.431,.099,.112,.5],redEdge=[.763,.236,.231,.5];
const cream=[.912,.803,.575,.5],slate=[.343,.359,.366,.5],up=[0,0,1],down=[0,0,-1];

// Tapered rectangular sections share the 4 corners of each ring.
// A post, for instance, only needs four visible sides, no end caps.
export function lectureFrame(m,r,z,desk){
  const [p,q,,v]=r,a=q[0]-p[0],b=q[1]-p[1],c=v[0]-p[0],e=v[1]-p[1];
  const A=Math.hypot(a,b),B=Math.hypot(c,e);
  const [w,d,x,y]=desk && B>A?[B,A,c/B,e/B]:desk?[A,B,a/A,b/A]:[A,B,e/B,-c/B];
  const ox=(p[0]+r[2][0])/2+y*d/2,oy=(p[1]+r[2][1])/2-x*d/2;
  const at=(u,v,h)=>[[ox+x*u-y*v,oy+y*u+x*v],z+h];
  const back=[y,-x,0],front=[-y,x,0],left=[-x,-y,0],right=[x,y,0];
  function slab(l,h,f,t,z0,z1,col,edge=col,drift=0,bevel=0,caps=true){
    const p=at(l,f,z0),q=at(h,f,z0),u=at(h,t,z0),v=at(l,t,z0);
    const P=at(l+bevel,f+drift,z1),Q=at(h-bevel,f+drift,z1);
    const U=at(h-bevel,t+drift,z1),V=at(l+bevel,t+drift,z1);
    m.quad([p,q,Q,P],back,edge);
    m.quad([u,v,V,U],front,col);
    m.quad([q,u,U,Q],right,edge);
    m.quad([v,p,P,V],left,edge);
    if(caps){
      m.quad([P,Q,U,V],up,col);
      m.quad([p,v,u,q],down,edge);
    }
  }
  return {at,m,w,d,slab,back,front};
}

function fixedSeat(F,h,seat,name){
  const {w,d,m,at,slab,back}=F;
  const tall=name.startsWith("WL1"),rose=name==="WL2-201",pale=name==="WL2-101";
  const col=rose?cherry:tall?stain:name.startsWith("W3")?oak:pale?gold:honey;
  const edge=rose?trim:tall?dark:stain;
  const frame=tall?base:steel;
  const l=w*.426,b=d*.23;
  // Steel foot and pivot below a cantilevered moulded-ply shell.
  slab(-.066,.066,b-.052,d-.032,0,.024,frame,base);
  slab(-.032,.032,d*.39,d*.61,.024,seat-.03,frame,slate,.038,0,false);
  slab(-l,l,.048,d-.005,seat-.039,seat,col,edge);
  // Gently dished, flared sides with a lighter laminated top edge.
  const ys=.061,yt=.012;
  for(const k of [-1,1]){
    const p=at(0,ys,seat-.024),q=at(k*l,ys+.033,seat-.024);
    const a=at(0,yt,h-.003),b=at(k*(l-.024),yt+.027,h);
    const u=at(0,yt+.019,h-.003),v=at(k*(l-.024),yt+.046,h);
    const e=at(k*l,ys+.052,seat-.024),f=at(0,ys+.019,seat-.024);
    m.quadColors([p,q,b,a],back,[edge,edge,col,col]);
    m.quad([f,e,v,u],F.front,col);
    m.quad([a,b,v,u],up,tall?honey:gold);
    m.quad([q,e,v,b],null,edge);
  }
}

function mobile(F,h,seat,name){
  const {w,d,m,at,slab,back}=F;
  const pale=name[1]==="3",half=w*.425,frame=pale?steel:bright;
  const rear=pale?grey:charcoal,upper=pale?fog:blue;
  // Splayed legs and the horizontal grip below the rounded back.
  for(const k of [-1,1]){
    const x=k*(half+.005);
    slab(x-.013,x+.013,.045,.073,0,h-.063,frame,steel,-.014,0,false);
    slab(x-.013,x+.013,d-.043,d-.014,0,seat,frame,steel,-.051,0,false);
  }
  slab(-half,half,.058,d-.003,seat-.043,seat,upper,rear);
  slab(-half,half,.056,.087,seat+.077,h-.035,upper,rear,-.042,.011);
  const a=half-.011;
  m.quad([at(-a,.014,h-.035),at(a,.014,h-.035),at(a-.025,.014,h),at(.025-a,.014,h)],back,upper);
  m.quad([at(-a+.025,.014,h),at(a-.025,.014,h),at(a-.025,.045,h),at(.025-a,.045,h)],up,pale?white:slate);
}

function theatre(F,h,end){
  const {w,d,slab}=F;
  const edge=w*.5;
  // Upholstered tip-up seats with continuous black standards. Aisle
  // ends close the last side of a bank. The writing pad is stowed.
  slab(-edge+.034,edge-.034,.078,d-.056,.351,.44,red,wine);
  slab(-edge+.028,edge-.028,.088,.19,.326,h-.032,red,wine,-.083,.01);
  slab(-edge+.038,edge-.038,.005,.107,h-.032,h,redEdge,red,0,.025);
  slab(-edge+.027,edge-.027,.095,.143,.273,.35,black,base,0,0,false);
  for(const x of end?[-edge+.005,edge-.023]:[-edge+.005]){
    slab(x-.022,x+.022,.085,.419,0,.039,base,black);
    slab(x-.018,x+.018,.145,.336,.039,.606,black,base,-.022,0,false);
    slab(x-.024,x+.024,.104,d-.05,.602,.645,cream,stain);
    slab(x-.021,x+.021,.34,.476,.26,.587,ash,gold,-.016,.002);
  }
}

function desk(F,h,room){
  const {w,d,slab}=F,move=room.moving,brown=room.name==="WL2-201";
  const tall=room.stepped,front=d>.52 || h>.93,half=w*.5;
  const top=front && h>.93?ash:move?white:brown?[.827,.632,.554,.5]:tall?[.69,.559,.417,.5]:ash;
  const rail=move?grey:tall?dark:trim,frame=tall?base:steel;
  slab(-half,half,.003,d-.003,h-.036,h,top,rail);
  if(front && h>.93){
    slab(-half+.056,half-.056,.045,d-.045,.027,h-.036,ash,gold);
    slab(-half+.044,half-.044,.051,d-.051,0,.04,trim,stain);
    return;
  }
  slab(-half+.077,half-.077,d*.56,d*.67,h-(move?.31:.144),h-.036,move?slate:rail,move?grey:frame);
  const count=Math.max(2,Math.ceil(w/2.1)+1);
  for(let i=0;i<count;i++){
    const x=(i/(count-1)-.5)*(w-.19);
    slab(x-.032,x+.032,.02,d-.022,0,.036,frame,base);
    slab(x-.024,x+.024,.48*d,.65*d,.032,h-.039,frame,frame,0,0,false);
  }
}

export function westDeskOrChair(m,veil,it,r,z0,z1,room){
  const table=it.kind==="table",fan=it.theatreBlock!=null;
  const F=lectureFrame(m,r,z0,table),height=z1-z0,seat=Math.min(.45,height*.56);
  if(table)desk(F,height,room);
  else if(fan)theatre(F,height,it.aisleEnd);
  else if(room.moving)mobile(F,height,seat,room.name);
  else fixedSeat(F,height,seat,room.name);
  furnitureShade(veil,r,z0,room.stepped?"tseat":it.kind);
}
