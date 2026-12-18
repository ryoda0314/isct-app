// The white folding desks and nesting chairs are shown close up in
// IMG_1462 at 137.88 / 138.76 / 139.52 / 140.82 s. Local +Y is the
// direction of the knees, towards the modesty panel.
import { ALLOY, FELT, PERFORATED, paint } from "./campus3dTakiSpace.js";
import { rounded, rubber, black, steel } from "./campus3dTakiJoinery.js";
import { pad } from "./campus3dTakiLounge.js";

const white=paint(0xf4f4ef),warm=paint(0xebeae4),underside=paint(0xd3d2ce);
const lid=paint(0xf9f9f7),graphite=paint(0x2b2a2e),hub=paint(0x464446);
const chrome=paint(0xaaa9a7,ALLOY),satin=paint(0xd4d3cc,ALLOY);

function flipDesk(g,h) {
  rounded(g,.698,.45,.008,h-.022,.019,lid,graphite,1);
  rounded(g,.698,.45,.009,h-.005,.005,lid,lid,1);
  g.box(-.339,.339,.198,.212,.302,h-.022,warm);
  g.box(-.331,.331,.194,.203,.298,.304,underside);
  g.box(-.303,.303,.026,.064,.601,.652,underside);
  for(const s of [-1,1]){
    const x=.311*s;
    // Cast hinge, handle and leg on each leaf, including both feet
    // at the seam, where a long table would have had none.
    g.box(x-.025,x+.025,-.137,.151,.647,.68,graphite);
    g.box(x-.022,x+.022,-.054,.079,.614,.656,black);
    g.box(x-.014,x+.014,-.153,-.075,.634,.645,rubber);
    g.box(x-.018,x+.018,-.002,.054,.031,.62,warm);
    g.box(x-.021,x+.021,-.188,.203,.01,.042,warm);
    for(const dy of [-.166,.182])g.box(x-.016,x+.016,dy-.02,dy+.02,0,.011,hub);
  }
}

// The flexible back flares at the shoulders and rolls behind the top
// row of slots. Each section is [half span, depth, height, camber].
// Send the transverse position with the paint so the slot pattern
// stays attached to a tilted or pulled-out chair in the room shader.
const back=[
  [.179,-.205,.499,.044],[.204,-.208,.518,.048],
  [.206,-.192,.618,.047],[.202,-.209,.691,.04],
  [.215,-.254,.772,.034],[.204,-.259,.787,.033]
];
function moulding(g) {
  const n=6;
  let prev;
  for(const [width,y,z,bow] of back){
    const line=[];
    for(let j=0;j<=n;j++){
      const u=2*j/n-1;
      const x=u*width,v=y+bow*u*u;
      line.push([[x,v,z],[x,v+.013,z]]);
    }
    if(prev){
      for(let j=0;j<n;j++){
        const [a,b,c,d]=[prev[j],prev[j+1],line[j+1],line[j]];
        const dx=(d[0][1]-c[0][1])/(d[0][0]-c[0][0]);
        const slope=(d[0][1]-a[0][1])/(d[0][2]-a[0][2]);
        const len=Math.hypot(1,dx,slope);
        for(let i=0;i<2;i++){
          const k=(1-2*i)/len,normal=g.world([k*dx,-k,k*slope]);
          const points=i?[a,d,c,a,c,b]:[a,b,c,a,c,d];
          for(const p of points)g.m.vert(...g.pt(p[i]),normal,
            [.5+2*p[i][0],.947,.94,PERFORATED/255]);
        }
        if(z===.787)g.face(d[0],c[0],c[1],d[1],g.up,white);
        if(a[0][2]===.499)g.face(a[0],a[1],b[1],b[0],g.down,underside);
      }
      for(const j of [0,n])g.face(prev[j][0],line[j][0],line[j][1],prev[j][1],[j?1:-1,0,0],warm);
    }
    prev=line;
  }
}

export function caster(g,x,y,s){
  const p=g.at(x,y,0,.21+s*.49);
  p.tube([0,0,.027],[0,0,.061],.0095,steel,null,5);
  p.tube([-.016,0,.025],[.016,0,.025],.025,rubber,hub,7);
  p.tube([.016,0,.025],[-.017,0,.025],.018,hub,black,5);
}

function frame(g,cloth,folded) {
  moulding(g);
  const fabric=paint(cloth,FELT);
  if(folded){
    pad(g.at(0,-.078),.417,.357,.051,.521,.046,fabric,1.29,1);
  } else {
    pad(g.at(0,.017),.425,.418,.062,.407,.052,fabric,.018,2);
    rounded(g.at(0,.009),.404,.397,.055,.372,.015,hub,rubber,1);
  }
  for(const s of [-1,1]){
    const x=s*.23;
    // The front tubes sweep back under the seat. Their pivots and
    // the short grips stay below a folded-out table.
    const u=.207*s,v=.235*s;
    g.tube([v,-.231,.049],[u,-.081,.568],.0108,chrome,null,6);
    g.tube([v,.209,.048],[u,-.119,.385],.0108,chrome,null,6);
    g.tube([x,-.211,.103],[x,.19,.071],.0064,satin,null,5);
    caster(g,v,-.231,s);
    caster(g,v,.209,-s);
    const p=g.at(s*.22,-.069);
    p.box(-.012,.012,-.097,.092,.581,.596,white);
    p.box(-.01,.01,-.104,-.065,.523,.593,white);
    p.box(-.009,.009,-.078,.014,.531,.549,white);
    p.box(-.011,.011,-.012,.005,.536,.586,warm);
    g.tube([u,-.075,.537],[u,.019,.59],.009,white,null,5);
  }
  g.tube([-.217,-.112,.374],[.217,-.112,.374],.013,steel,null,6);
}

function seminarSeat(g,h,it) {
  frame(g.at(0,it.inset),it.cloth,false);
}
function nestedSeats(g,h,it) {
  for(let j=0;j<it.stack;j++){
    const dy=(j-(it.stack-1)/2)*.171;
    frame(g.at(0,dy),it.cloth || [0x29365e,0x7c804a,0x848591][j%3],it.stack>1);
  }
}

export const seminarFittings={flipDesk,seminarSeat,nestedSeats};
