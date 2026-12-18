// Front-facing journals in sloping pockets. The covers are coloured
// paper, mastheads and short ruled lines, with no copied artwork.
import { paint, PAPER, SATIN } from "./campus3dLibraryFinish.js";
import { jacket } from "./campus3dLibraryJackets.js";
import { dark, nickel, glint } from "./campus3dLibraryDesks.js";

const ebony=paint(0x212124),edge=paint(0x38383a),base=paint(0x161817);
const steel=paint(0xa1a5a2,SATIN),blue=paint(0x0e9ad1),page=paint(0xfefff2,PAPER);
function cover(M,g,x,y,z,w,h,k){
  const u=x+w*.5,v=x-w*.5,b=y+.21*h;
  // An exposed sliver of the page block along the right and top edges.
  g.face([v,y,z],[u,y,z],[u,b,z+h],[v,b,z+h],[0,-.979,.206],page);
  g.face([u,y,z],[u,y+.013,z],[u,b+.013,z+h],[u,b,z+h],[1,0,0],glint);
  g.face([v,b,z+h],[u,b,z+h],[u,b+.013,z+h],[v,b+.013,z+h],g.up,page);
  jacket(M,g,x,y-.002,z,w,h,k);
}

export function periodicalStand(M,g,w,d,h,it){
  const x=w*.5,y=d*.5;
  if(it.style==="refreshRack"){
    const pitch=w/6,row=(h-.091)/3;
    g.box(-x,x,-y+.033,y,.009,.079,base);
    g.box(-x,x,y-.016,y,.079,h,edge);
    for(let j=0;j<=6;j++){
      const u=-x+.013+(w-.026)*j/6;
      g.box(u-.012,u+.012,-y,y,.074,h,ebony);
    }
    for(let r=0;r<=3;r++){
      const z=.08+r*row;
      g.box(-x,x,-y,y,z-.005,z+.011,ebony);
      if(r===3)break;
      for(let j=0;j<6;j++){
        const k=j+r*6+it.index*18,u=-x+pitch*(j+.5);
        const q=g.at(u,-y,z+.01);
        q.box(-.147,.147,.122,.193,.006,row-.028,base);
        q.box(-.148,.148,-.009,.111,0,.022,edge);
        cover(M,q,(k%3-1)*.021,.003,.016,k%4===1?.19:.222,k%3?.294:.281,(k*7+it.index+6));
        q.box(-.091,.094,-.009,.003,.002,.027,steel);
        q.plane(-.06,.06,-.0095,.007,.021,page);
      }
    }
    return true;
  }
  const leaflet=it.style==="refreshLeaflets";
  if(!leaflet && it.style!=="refreshGuides")return false;
  const n=leaflet?2:4,m=leaflet?8:4,z0=leaflet?.138:.074;
  const step=(h-z0-(leaflet?.086:.127))/m;
  for(const s of [-1,1]){
    const u=(x-.021)*s;
    g.box(u-.012,u+.012,-y,y,.029,.058,steel);
    for(const v of [y-.032,-y+.032])g.tube([u-.019,v,.026],[u+.019,v,.026],.027,dark,nickel,6);
    g.tube([u,-y+.085,.045],[u,y-.024,h],.011,nickel,null,6);
    g.tube([u,y-.061,.04],[u,.012,h*.643],.009,nickel,null,6);
  }
  g.box(-x,x,y-.05,y-.021,h-(leaflet?.038:.115),h,leaflet?steel:blue);
  for(let j=0;j<m;j++){
    const z=z0+j*step,v=-y+(j/m)*(d-.091);
    g.box(-x,x,v,v+.091,z,z+.013,nickel);
    for(let i=0;i<n;i++){
      const u=-x+(i+.5)*w/n;
      cover(M,g,u,v+.018,z+.009,leaflet?.227:.258,step+.04,17+i+j*n);
    }
    g.tube([-x,v+.008,z+.05],[x,v+.008,z+.05],.004,steel,null,5);
  }
  return true;
}
