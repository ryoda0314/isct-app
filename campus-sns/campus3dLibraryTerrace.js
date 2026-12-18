// On the 2F path to the roof, looking out from beside the lift.
// The tubular stand at 838.867 / 839.300 / 839.800 s measures about
// .85 x .34 m. The two long dividers pass under three shorter bars.
import { objectFrame } from "./campus3dJoinery.js";
import { northAisle as A } from "./campus3dLibraryGrid.js";
import { terraceGate } from "./campus3dLibraryTerracePlan.js";
import { fixtureAxes, glint, nickel, shade, dark, shell } from "./campus3dLibraryDesks.js";
import { paint, SATIN, PANEL, LINO, PAPER } from "./campus3dLibraryFinish.js";

const rim=paint(0x969590,SATIN),silver=paint(0xd0d1ce,SATIN);
const milk=paint(0xf3f3ef),felt=paint(0x797978,PANEL),hem=paint(0x474646,LINO);
const slip=paint(0xf9f8f3,PAPER),ink=paint(0x727875),navy=paint(0x566e81);

function stand(g,w,d,h) {
  const x=w-.012,y=d-.012,z=h-.012;
  const bar=(a,b,r=.006,c=glint)=>g.tube(a,b,r,c,null,7);
  g.box(-x,x,-y,y,.059,.075,shade);
  g.box(-x+.012,x-.012,-y+.012,y-.012,.075,.079,paint(0xa3a19a,LINO));
  for(const u of [-x,x])for(const t of [-y,y]){
    g.tube([u,t,0],[u,t,.03],.013,dark,rim,7);
    g.tube([u,t,.028],[u,t,h],.011,nickel,silver,9);
    bar([u,t,.053],[u,t,.089],.012,rim);
  }
  for(const t of [-y,y]){
    for(const a of [.068,z])bar([-x,t,a],[x,t,a],.01,nickel);
    bar([-x,t,.259],[x,t,.259],.0048,silver);
    bar([-x,t/3,z-.005],[x,t/3,z-.005],.0055,silver);
  }
  for(const u of [-x,x]){
    for(const a of [.068,z])bar([u,-y,a],[u,y,a],.01,nickel);
  }
  for(const u of [-x/2,0,x/2])bar([u,-y,z+.004],[u,y,z+.004],.0057,glint);
  g.box(-.006,.006,-y,y,.079,.085,nickel);
}

function notice(g,x,y,h) {
  // The foot is hollow, and the plain back is visible from the hall.
  for(const s of [-1,1]){
    const u=(x-.007)*s,t=(y-.006)*s;
    g.box(u-.007,u+.007,-y,y,0,.012,silver);
    g.box(-x+.014,x-.014,t-.006,t+.006,0,.012,silver);
    g.box(u-.007,u+.007,-.007,.007,.012,h,rim);
    g.box(u-.007,u+.007,-.008,-.006,.012,h,silver);
  }
  g.box(-x+.012,x-.012,-.005,.005,h-.468,h,silver);
  g.plane(-x+.016,x-.016,-.006,h-.451,h-.017,shell);
  const f=g.at(0,0,0,Math.PI);
  f.plane(-x+.017,x-.017,-.006,h-.451,h-.017,slip);
  f.plane(-x+.031,x-.027,-.007,h-.066,h-.034,navy);
  f.plane(-x+.027,x-.031,-.007,h-.148,h-.142,ink);
  for(let i=0;i<7;i++){
    const lo=h-.181-.022*i;
    f.plane(-x+.037,x-.025-(i%3)*.02,-.007,lo,lo+.008,ink);
  }
  f.plane(-x+.04,x-.038,-.007,h-.361,h-.343,navy);
  for(const u of [-x+.014,x-.014])f.box(u-.003,u+.003,-.009,.004,h-.46,h,silver);
}

export function terraceObject(M,it,r,z0,z1) {
  const {g,w,d}=fixtureAxes(M.m,r,z0);
  const h=z1-z0,x=w/2,y=d/2;
  switch(it.style) {
    case "terraceRack":stand(g,x,y,h);break;
    case "terraceFrame":notice(g,x,y,h);break;
    case "terraceLoop":
      g.box(-x,x,-y,y,.001,h-.002,hem);
      g.box(-x+.009,x-.009,-y+.009,y-.009,h-.002,h,felt);
      break;
    default:return false;
  }
  return true;
}

// The return window above the stair is also the pocket for the only
// moving sash. There is no heavy mullion at the opening edge of it.
export function terraceJamb(m,a,b,z,top,door) {
  const [u,y]=A.local(a),[v,t]=A.local(b);
  if(Math.abs(y-24.312)>.005 || Math.abs(t-24.312)>.005 || v<=u)return false;
  const g=objectFrame(m,z,A.origin,A.angle).at(0,24.311);
  const h=top-z,{left:l,width:w,head:k}=terraceGate,r=l+w;
  if(door){
    g.box(l-.042,r+.004,-.165,.161,0,.013,rim);
    g.box(l-.044,r+.007,-.137,.146,.013,.016,glint);
    for(const s of [-.087,-.072,-.057,.086,.1,.114])g.box(l,r,s,s+.005,.016,.017,dark);
    for(const x of [l-.062,r+.003]){
      const side=x<l?-.108:.001;
      g.box(x,x+.061,side,.161,.003,k+.023,nickel);
      g.box(x+.01,x+.019,side-.001,.163,.012,k+.023,silver);
      g.box(x+.047,x+.052,side-.001,.163,.012,k+.023,rim);
    }
    g.box(l-.003,l+.002,-.099,.036,.012,k,dark);
    g.box(r-.004,r+.003,-.024,.129,.012,k,dark);
    g.box(l-.074,r+w+.058,-.127,.166,k,k+.203,silver);
    g.box(l-.064,r+w+.025,-.091,-.039,k-.007,k,dark);
    g.box(l-.075,r+w+.059,-.126,.162,k+.198,k+.209,nickel);
    g.box(l+.304,r-.286,-.158,-.124,k+.089,k+.132,dark);
    g.box(l+.368,r-.358,-.163,-.157,k+.094,k+.117,paint(0x262d31));
    g.box(l-.033,r+w+.018,.158,.176,k+.077,k+.099,rim);
    return true;
  }
  g.box(u,v,-.023,.077,.008,.089,nickel);
  g.box(u,v,-.031,.076,.086,.093,glint);
  g.box(u,v,-.022,.079,h-.043,h,silver);
  if(u>=r-.02) {
    g.box(r,r+.045,-.037,.017,.054,k,rim);
    g.box(r+.018,r+.027,-.041,-.036,.051,k,glint);
    g.box(r+w-.026,r+w+.034,-.023,.07,.076,k,silver);
  }
  const xs=u<l+.013?[-11.926]:Array.from({length:12},(_,j)=>r+w+1.222*(j+1));
  for(const x of xs){
    if(x<u+.012 || x>v)continue;
    g.box(x-.043,x+.043,-.095,.071,.079,h,shell);
    g.box(x-.044,x+.045,-.107,-.094,.076,h,milk);
  }
  if(h>1.12)g.box(u,v,-.037,.034,1.047,1.078,silver);
  return true;
}
