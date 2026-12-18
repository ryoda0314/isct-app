// West 9, Digital Multipurpose Hall. hall1-02.jpg faces the side
// windows, sound booth and stage. Dimensions not given in hall1-05.jpg
// are fitted to the outer survey. No bitmap surfaces or light maps.
import { objectFrame } from "./campus3dJoinery.js";
import { nineOrigin,nineAngle,hallCentre } from "./campus3dWestNinePlan.js";
import { lectureFrame } from "./campus3dWestLectureSeats.js";
import { furnitureShade } from "./campus3dPublicRooms.js";
import { inscription } from "./campus3dWestEight.js";
const black=[.086,.074,.071,.5],walnut=[.281,.189,.139,.5],deep=[.454,.267,.126,.5];
const copper=[.696,.365,.125,.5],amber=[.822,.49,.191,.5],ochre=[.694,.415,.177,.5];
const honey=[.881,.587,.269,.5],beech=[.925,.666,.35,.5];
const red=[.725,.19,.263,.5],wine=[.427,.116,.14,.5],rose=[.801,.305,.377,.5];
const ivory=[.934,.872,.78,.5],white=[.969,.954,.922,.5],sand=[.82,.729,.621,.5];
const dark=[.158,.135,.122,.5],grey=[.483,.433,.396,.5],bright=[1,.971,.835,225/255];
const pi=Math.PI,up=[0,0,1];

function bucket(m,r,z0,aisleEnd){
  const {w,d,slab,at,back,front}=lectureFrame(m,r,z0,false),b=w*.437;
  slab(-b,b,.129,d-.019,.338,.437,red,wine,.024,.001);
  slab(-b,b,.095,.172,.435,.819,red,wine,-.05,.008);
  m.quadColors([at(-b+.008,.122,.819),at(b-.008,.122,.819),
    at(b-.027,.096,.849),at(-b+.027,.096,.849)],front,[red,red,rose,rose]);
  m.quad([at(-b+.027,.096,.849),at(b-.027,.096,.849),
    at(b-.03,.065,.849),at(-b+.03,.065,.849)],up,red);
  // Two planes form the dished plywood back, with a pale cut edge.
  for(const k of [-1,1]){
    const a=at(0,.065,.09),p=at(k*b,.098,.09);
    const t=at(0,0,.982),q=at(k*(b-.014),.025,.971);
    const u=at(0,.017,.982),v=at(k*(b-.014),.042,.971);
    m.quadColors([a,p,q,t],back,[deep,ochre,amber,honey]);
    m.quad([at(0,.086,.09),at(k*b,.12,.09),v,u],front,copper);
    m.quad([t,q,v,u],up,beech);
    m.quad([p,q,v,at(k*b,.12,.09)],null,deep);
  }
  // A common stanchion supports two cushions. Only the end of each
  // bank has an extra closed cheek.
  for(const k of aisleEnd?[-1,1]:[-1]){
    const u=k*w*.506;
    slab(u-.029,u+.029,.067,.445,.003,.036,dark,black);
    slab(u-.021,u+.021,.124,.304,.036,.587,white,ivory,.079,0,false);
    if(k>0)slab(u+.021,u+.041,.081,.316,.033,.569,ochre,copper,.025,0,false);
    slab(u-.031,u+.031,.095,d-.035,.571,.624,walnut,dark);
    slab(u-.025,u+.025,.102,.377,.624,.644,honey,deep);
  }
}

export function nineSeatOrStep(m,veil,it,r,z0,z1){
  if(it.hallNine){
    bucket(m,r,z0,it.aisleEnd);
    furnitureShade(veil,r,z0,"tseat");
    return true;
  }
  if(it.nineStep){
    // Only the front edges of the segments get a stair nosing.
    for(let i=0;i<it.frontEdges;i++){
      const a=r[i],b=r[i+1],u=b[0]-a[0],v=b[1]-a[1],d=Math.hypot(u,v);
      if(d<.006)continue;
      const l=-v*.04/d,h=u*.04/d;
      m.quad([[a,z1+.005],[b,z1+.005],[[b[0]+l,b[1]+h],z1+.005],
        [[a[0]+l,a[1]+h],z1+.005]],up,grey);
      m.quad([[a,z1-.031],[b,z1-.031],[b,z1+.004],[a,z1+.004]],[v/d,-u/d,0],dark);
    }
  }
  return false;
}

// Both the straight proscenium and the curved wall run anticlockwise.
// +y points into the auditorium. Retain the underlying solid partitions.
export function nineLining(m,pc,zf,bottom,top){
  const dx=pc.b[0]-pc.a[0],dy=pc.b[1]-pc.a[1],len=Math.hypot(dx,dy);
  if(len<.012 || top<bottom+.01)return;
  const F=objectFrame(m,zf,pc.a,Math.atan2(dy,dx));
  const panel=(a,b,y,z,h,l,r=l,p=l,q=r)=>{
    if(h<=z+.002 || b<=a)return;
    const v=[[a,y,z],[b,y,z],[b,y,h],[a,y,h]].map(F.pt);
    m.quadColors(v,F.world([0,1,0]),[l,r,q,p]);
  };
  const bands=Math.ceil(len/.705);
  for(let j=0;j<bands;j++){
    const a=j*len/bands,b=(j+1)*len/bands;
    const side=j%2?amber:ochre;
    const split=Math.min(3.72,top);
    panel(a,b,.131,bottom,split,ochre,side,honey,amber);
    panel(a,b,.131,Math.max(bottom,split),top,amber,honey,deep,ochre);
    panel(a,a+.01,.138,bottom,top,deep);
    if(bottom<2.325 && top>=2.325)panel(a,b,.139,2.311,2.323,deep);
    if(bottom<3.72 && top>3.726)panel(a,b,.139,3.716,3.726,deep);
  }
  if(top<3.4)return;
  const centre=(pc.s0+pc.s1)/2;
  if(pc.win && Math.abs(centre-(pc.win[0]+pc.win[1])/2)>.565){
    // Closed pale roller blinds, with a reveal and a bottom weight.
    // The centre opening is behind the control booth.
    const n=Math.ceil(len/.161);
    for(let j=0;j<n;j++)panel(j*len/n,(j+1)*len/n,.149,Math.max(.16,bottom),4.12,
      ivory,white,white,sand);
    F.box(0,len,.145,.23,4.058,4.17,walnut);
    if(Math.abs(pc.s0-pc.win[0])<.013)F.box(0,.079,.142,.21,.16,4.1,copper);
    if(Math.abs(pc.s1-pc.win[1])<.013)F.box(len-.079,len,.142,.21,.16,4.1,copper);
  }else if(pc.door){
    F.box(0,len,.124,.182,bottom,bottom+.107,walnut);
  }else if(len>.82 && len<2 && top>4.86){
    // Low contrast cones on the timber behind the perimeter lights.
    panel(.019,len*.5,.143,3.1,4.798,amber,honey,ochre,beech);
    panel(len*.5,len-.019,.143,3.1,4.798,honey,ochre,beech,ochre);
  }
}

function flat(F,x,y,z,w,h,col){
  const l=x-w*.5,r=x+w*.5,a=y-h*.5,b=y+h*.5;
  F.face([l,a,z],[l,b,z],[r,b,z],[r,a,z],F.down,col);
}
export function pinlight(F,x,y,z,r=.082){
  F.turn(x,y,[[z,r],[z-.014,r,dark],[z-.017,r*.82,ivory]],9,bright);
}
function cassette(F,x,y,z){
  F.turn(x,y,[[z,.355],[z-.022,.326,grey],[z-.038,.284,sand],
    [z-.019,.247,dark],[z-.063,.16,grey],[z-.086,.116,ivory]],16,sand);
}
function coffer(F){
  const [cx,cy]=hallCentre,R=7.6,lip=4.923,h=5.159;
  const circle=(i,r,z)=>{
    const a=2*i*pi/80;
    return [cx+r*Math.cos(a),cy+Math.max(-8.38,r*Math.sin(a)),z];
  };
  for(let i=0;i<80;i++){
    F.face(circle(i,R,lip),circle(i+1,R,lip),circle(i+1,11.26,lip),circle(i,11.26,lip),F.down,ivory);
    F.face(circle(i,R,lip),circle(i+1,R,lip),circle(i+1,R,h+.017),circle(i,R,h+.017),
      [-Math.cos(i*pi/40),-Math.sin(i*pi/40),0],dark);
    F.face(circle(i,R-.008,h+.014),circle(i+1,R-.008,h+.014),[cx,cy,h+.014],[cx,cy,h+.014],F.down,sand);
    const a=i*pi/40;
    if(i%2===0 && Math.sin(a)*9.7>-8.06){
      const x=cx+9.52*Math.cos(a),y=cy+9.52*Math.sin(a);
      pinlight(F,x+.167*Math.cos(a),y+.167*Math.sin(a),lip);
      pinlight(F,x-.167*Math.cos(a),y-.167*Math.sin(a),lip);
      if(i%8===0)cassette(F,cx+10.44*Math.cos(a),cy+10.44*Math.sin(a),lip);
    }
  }
  for(let i=-6;i<=6;i++)for(let j=-6;j<=6;j++){
    const r=Math.hypot(i,j)*1.203;
    if(r>R+.73)continue;
    const x=cx+i*1.203,y=cy+j*1.203,check=(i+j)%2!==0;
    flat(F,x,y,h,1.177,1.177,check?[.858,.769,.644,.5]:[.957,.898,.814,.5]);
    if(r>R-.4)continue;
    if(check){
      for(let k=-3;k<=3;k++){
        flat(F,x+k*.153,y,h-.004,.008,1.161,sand);
        flat(F,x,y+k*.153,h-.007,1.161,.008,sand);
      }
    }else if(!((i+2)%4) && !((j+2)%4))cassette(F,x,y,h);
    else if((i-j)%4===0){
      pinlight(F,x,y-.158,h,.107);
      pinlight(F,x,y+.158,h,.107);
    }
  }
  F.box(cx-3,cx+3,32.834,32.941,4.921,h+.02,ivory);
  for(const x of [cx-2.41,cx,cx+2.41]){
    F.box(x-.051,x+.051,32.851,32.932,4.677,4.92,black);
    F.tube([x,33.118,4.759],[x,32.768,4.596],.162,dark,black,9);
  }
}
const ink=[.302,.217,.689,.5],lavender=[.812,.769,.939,.5];
export function titleCard(F,x,y,z,w,h,legend=true){
  // Projected title field. Reusable short wordmark made of strokes.
  F.plane(x-w*.5,x+w*.5,y,z,z+h,[.932,.935,.996,.5]);
  for(const k of [-1,1]){
    const a=x+k*w*.5,b=x+k*w*.419;
    F.face([a,y-.009,z],[b,y-.009,z+h*.065],[b,y-.009,z+h*.724],[a,y-.009,z+h*.937],
      [0,-1,0],k<0?lavender:ink);
    F.face([a,y-.01,z+h],[x+k*w*.312,y-.01,z+h],[b,y-.01,z+h*.928],[a,y-.01,z+h*.839],
      [0,-1,0],k<0?ink:lavender);
  }
  if(legend)inscription(F,"SCIENCE TOKYO",x,y-.012,z+.545*h,h*.117,ink,w*.595);
  else F.plane(x-w*.244,x+w*.244,y-.012,z+.549*h,z+.587*h,ink);
  for(let i=0;i<3;i++)F.plane(x-w*(.161+i*.04),x+w*(.161+i*.04),y-.012,z+h*(.202-i*.047),z+h*(.215-i*.047),i<2?lavender:ink);
}
function stage(F){
  const [x,y]=hallCentre;
  const G=F.at(x,27.454,0,pi);
  G.box(-3.11,3.11,-.134,.037,1.097,4.068,deep);
  G.box(-3.061,3.061,-.15,-.126,1.14,4.023,black);
  G.plane(-2.628,2.628,-.154,1.396,3.891,[.218,.193,.185,.5]);
  titleCard(G,0,-.167,1.396,4.297,2.495);
  for(let k=0;k<17;k++){
    const v=k*.124,l=4.963-v*.588;
    F.face([x-l,27.491+v,.458],[x+l,27.491+v,.458],[x+l-.073,27.613+v,.458],
      [x-l+.073,27.613+v,.458],up,k%3?honey:beech);
  }
  for(let i=0;i<3;i++){
    const [a,b]=[[30.675,27.51],[39.39,29.59],[40.63,27.51]][i];
    if(i===1)F.box(31.88,39.42,29.58,29.618,.386,.459,amber);
    else F.line(a,b,i===0?31.9:39.4,29.594,.397,.453,.034,amber);
  }
  // Lectern with recessed plinth and slim gooseneck mic.
  F.box(37.962,39.244,29.047,29.088,.55,1.489,amber);
  F.box(37.926,39.291,28.085,29.12,1.498,1.558,ochre);
  F.tube([38.209,28.939,1.55],[38.209,28.771,1.887],.011,dark);
  F.tube([38.209,28.771,1.887],[38.209,28.678,1.914],.023,black,black);
  // The control room is inset behind the last curved walk.
  F.box(31.567,39.732,44.289,44.321,1.811,4.791,ochre);
  for(const k of [-1,0,1]){
    const s=x+1.935*k;
    const b=k?.403:.699;
    F.box(s-b,s+b,44.232,44.29,3.082,4.017,deep);
    F.plane(s-b+.041,s+b-.041,44.221,3.119,3.976,[.128,.117,.134,.5]);
    if(!k)F.box(s-.019,s+.019,44.188,44.224,3.106,3.994,honey);
    for(let i=-4;i<=4;i++)F.plane(s-.939,s+.939,44.28,2.15+i*.047,2.168+i*.047,deep);
  }
  for(const a of [-.92,-.184,.193,1.098,2.028,3.024,3.938]){
    const P=F.at(x+10.99*Math.cos(a),y+10.99*Math.sin(a),0,a+pi/2);
    P.box(-.04,.04,0,.281,3.37,3.461,black);
    P.box(-.14,.14,.231,.448,2.833,3.34,black);
    P.box(-.15,.15,.232,.29,3.364,3.441,grey);
  }
}
export function nineHall(m,zf,cut){
  const F=objectFrame(m,zf,nineOrigin,nineAngle);
  if(!cut)coffer(F);
  stage(F);
}
