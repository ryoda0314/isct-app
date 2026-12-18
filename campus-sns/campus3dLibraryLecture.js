// B2 Lecture Space. The compact black seat, curved blue back and
// the four little wheels can be seen separately on the 419.63 s pass.
import { paint, LINO, SCREEN, CAST } from "./campus3dLibraryFinish.js";
import { fixtureAxes, white, shell, nickel, glint, shade, dark } from "./campus3dLibraryDesks.js";
import { mobileBoard } from "./campus3dLibraryFittings.js";

const pi=Math.PI, fabric=paint(0x232427,LINO),edge=paint(0x17181c),back=paint(0x495fa8,SCREEN);
const trim=paint(0x333849,SCREEN),bottom=paint(0x344f98),rod=paint(0xe8e9e6);
const ply=paint(0xf5f4e9,SCREEN),steel=paint(0xc4c9c9),recess=paint(0x393a3b);
const cast=paint(0xe6e2d9,CAST),panel=paint(0xb7b6b5),linen=paint(0xf4f1e8);
const rubber=paint(0x252731,LINO),rib=paint(0x191a24,LINO);

function shellBack(g) {
  // The middle of the shell springs away from the seat. A hem
  // returns around both rounded shoulders.
  let prev;
  const profile=[
    [.54,.165,-.211,.036,.012],[.548,.182,-.211,.039,.011],
    [.587,.19,-.212,.041,.005],[.712,.227,-.231,.053,-.012],
    [.791,.222,-.228,.045,-.024],[.811,.199,-.222,.033,-.017],
    [.817,.164,-.219,.027,-.011],
  ];
  for(const [i,[h,w,y,q,v]] of profile.entries()){
    const row=[-1,-.707,-.36,0,.36,.707,1].map(s=>{
      const p=[s*w,y+q*s*s,h+v*s*s];
      return [p,[s*w,p[1]-.012,p[2]]];
    });
    for(let j=1;j<row.length;j++){
      const [a,b]=row[j-1],[u,v]=row[j];
      if(prev){
        const [A,B]=prev[j-1],[U,V]=prev[j];
        const dx=u[0]-a[0],dy=u[1]-a[1],dz=u[2]-U[2];
        const z=-(u[1]-U[1])*dx,l=Math.hypot(dy*dz,dx*dz,z)||1;
        const n=[-dy*dz/l,dx*dz/l,z/l];
        g.face(A,a,u,U,n,back);
        g.face(B,V,v,b,n.map(t=>-t),i===1?bottom:back);
        if(j===1)g.face(A,B,b,a,[-1,0,0],bottom);
        if(j===row.length-1)g.face(U,u,v,V,[1,0,0],bottom);
      }else g.face(a,b,v,u,g.down,bottom);
      if(i===profile.length-1)g.face(a,u,v,b,g.up,back);
    }
    prev=row;
  }
}
function swivel(g,x,y,angle){
  const a=g.at(x,y,0,angle);
  a.tube([-.019,.01,.023],[.019,.01,.023],.022,edge,dark,7);
  a.tube([0,0,.048],[0,0,.024],.016,trim,null,6);
}
function chair(g,index) {
  const p=g.at(0,.008,0);
  p.turn(0,0,[[.362,.158],[.381,.194,edge],[.408,.214,fabric],
    [.431,.207,fabric],[.441,.159,fabric]],15,fabric);
  shellBack(g);
  for(const s of [-1,1]){
    const x=.21*s;
    for(const t of [-1,1]){
      const y=t*.186,q=[x,y,.045],u=[.195*s,.129*t,.55];
      swivel(g,x,y,1.48*t+.917*s+.234*index);
      g.tube(q,u,.0115,rod,null,6);
      g.tube(u,[.195*s,.128*t,.592],.014,dark,dark,6);
    }
    g.box(x-.02,x+.02,-.182,.141,.534,.566,recess);
    g.box(x-.022,x+.022,-.183,.166,.567,.595,edge);
    g.box(x-.019,x+.019,-.202,-.144,.548,.648,dark);
    g.tube([x,-.153,.369],[x,.141,.369],.013,rod,null,6);
  }
  for(const y of [-.116,.114])g.tube([-.204,y,.366],[.204,y,.366],.012,nickel,null,6);
}

// Keep independent pickable desk rectangles. They identify the writing
// place in the seat guide and each must still have its own affordance.
// Draw a three-place top once at its mid-point, bridging two 6 mm seams.
export function lectureWidth(it,w){
  return it.span===3?(it.slot===1?3*w+.012:0):w;
}

function desk(g,w,d,h,it) {
  w=lectureWidth(it,w);
  if(!w)return;
  const x=w*.5,y=d*.5;
  g.box(-x,x,-y,y,h-.024,h,ply);
  g.box(-x+.025,x-.025,-y+.06,-y+.104,h-.092,h-.024,steel);
  g.box(-x+.038,x-.038,-y+.126,y-.047,h-.053,h-.024,shade);
  for(const sign of [-1,1]) {
    const u=(x-.029)*sign;
    g.box(u-.021,u+.021,-y+.012,y-.01,.011,.034,rod);
    for(const t of [-1,1]){
      const v=(y-.038)*t;
      g.box(u-.018,u+.018,v-.014,v+.014,0,.012,panel);
    }
    g.box(u-.018,u+.018,-y+.015,-y+.072,.033,h-.047,shell);
    g.box(u-.017,u+.017,-y+.02,y-.022,h-.069,h-.024,rod);
    g.box(u-.012,u+.012,-y+.07,-y+.121,h-.113,h-.064,glint);
  }
  if(it.lead && [4,11,13].includes(it.group)){
    const u=-x+.059;
    g.box(u-.021,u+.076,-y+.014,-y+.06,h,h+.017,white);
    const line=[[u,-y+.016,h+.009],[u,-y-.009,h],[u+.014,-y-.013,.534],
      [u+.006,-y,.237],[u-.047,-y+.018,.006],[u-.113,-y+.121,.006],[u-.116,-y+.189,.005]];
    for(let j=1;j<line.length;j++)g.tube(line[j-1],line[j],.0037,white,null,5);
  }
}

function curtain(g,w,h) {
  const n=Math.ceil(w/.14);
  let last;
  for(let j=0;j<=n*4;j++){
    const a=j/(n*4),x=(a-.5)*w,ang=j*pi/2;
    const y=.046*Math.cos(ang)+.008*Math.cos(x*3.5);
    const p=[x,y,.018+.005*Math.sin(ang)],q=[x,y*.84,h-.031];
    if(last) {
      const [u,v]=last,dx=x-u[0],dy=y-u[1],l=Math.hypot(dx,dy);
      g.face(u,p,q,v,[dy/l,-dx/l,0],j%4<2?rubber:rib);
      g.face(v,q,p,u,[-dy/l,dx/l,0],rubber);
    }
    last=[p,q];
  }
  g.box(-w/2,w/2,-.064,.064,h-.033,h,edge);
}

function panels(g,w,d,h,n) {
  const x=w*.5,y=-d*.5;
  g.box(-x,x,y+.006,-y,0,h,recess);
  for(let i=0;i<n;i++){
    const u=-x+i*w/n;
    g.box(u+.003,u+w/n-.003,y,y+.014,.022,h-.026,panel);
  }
  if(n===2) {
    g.box(-.016,.016,y-.039,y-.015,1.057,1.241,nickel);
    for(const z of [1.059,1.239])g.box(-.011,.011,y-.035,y,z-.008,z+.007,glint);
    g.tube([0,y,1.295],[0,y-.014,1.295],.018,nickel,dark,8);
  }
}

export function lectureFurniture(m,it,r,z0,z1) {
  if(!it.style?.startsWith("lecture") || r.length!==4)return false;
  const {g,w,d}=fixtureAxes(m,r,z0),h=z1-z0;
  const x=.5*w,y=.5*d;
  switch(it.style){
    case "lectureChair":chair(g,it.index);break;
    case "lectureDesk":desk(g,w,d,h,it);break;
    case "lectureBoard":mobileBoard(g,w,h,false);break;
    case "lecturePanels":panels(g,w,d,h,it.panels);break;
    case "lecturePier":g.box(-x,x,-y,y,0,h,cast);break;
    case "lectureCurtain":curtain(g,w,h);break;
    case "lectureTrack":
      g.box(-x,x,-y,y,.002,h,nickel);
      g.box(-x,x,-.008,.008,0,.003,recess);
      break;
    case "lectureSoffit":{
      const p=it.outline.map(([t,b])=>[t+.57,b-15.66,0]);
      g.face(p[0],p[1],p[4],p[5],g.down,linen);
      g.face(p[1],p[2],p[3],p[4],g.down,linen);
      for(const i of [2,3]){
        const a=p[i],b=p[i+1];
        g.line(a[0],a[1],b[0],b[1],.001,.687,.091,cast);
      }
      break;
    }
    case "lectureLens":
      g.turn(0,0,[[.004,.017],[.027,.047,edge],[.058,.049,dark],[.061,.056,shade],[.11,.056,white]],9);
      break;
    default:return false;
  }
  return true;
}
