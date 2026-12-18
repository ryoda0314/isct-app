import { objectFrame } from "./campus3dJoinery.js";
import { storeAngle,storeXY } from "./campus3dSouthStorePlan.js";
import { color,zinc,steel,nickel,gun,alloy,rubber,snow,scarlet } from "./campus3dSouthPorch.js";
const oxide=color(0x514e49),stone=color(0x928877),iron=color(0x464747);

export function laneModel(m,z,{kind,x,t,angle,l,w,h},night){
  const F=objectFrame(m,z,storeXY(x,t),storeAngle+angle);
  if(kind==="tower")return transmission(F);
  if(kind==="warning")return serviceSign(F,h);
  if(kind==="intake"){
    F.box(-l/2,l/2,-w/2,w/2,-.125,h,stone);
    F.plane(-l/2+.183,l/2-.183,-w/2-.015,.298,h-.136,gun);
    for(let v=.352;v<h-.121;v+=.076)F.box(-l/2+.17,l/2-.167,-w/2-.061,-w/2-.017,v,v+.02,oxide);
    F.box(-l/2-.048,l/2+.048,-w/2-.062,w/2+.04,h,h+.051,steel);
    return;
  }
  if(kind==="lantern"){
    const paint=color(0x50555c),frost=[.75+.24*night,.75+.238*night,.74+.186*night,.5];
    F.box(-.072,.072,-.071,.071,-.137,.91,paint);
    F.box(-.083,.083,-.082,.082,.902,.94,gun);
    F.box(-.055,.055,-.057,.057,.894,h-.032,paint);
    F.box(-.067,.067,-.062,.513,h-.119,h,gun);
    F.box(-.149,.149,.188,.627,h-.081,h+.023,paint);
    F.box(-.132,.132,.203,.61,h-.116,h-.083,frost);
    for(let i=0;i<4;i++)F.box(-.151,.151,.195+i*.138,.207+i*.138,h-.121,h-.076,gun);
    return;
  }
  if(kind==="plinth"){
    F.box(-l/2,l/2,-w*.5,w*.5,-.153,h-.038,stone);
    F.box(-l/2-.021,l/2+.021,-w*.5-.02,w*.5+.02,h-.038,h,color(0xaaa08b));
    for(let a=-l/2+.892;a<l/2;a+=.893)F.plane(a,a+.012,-w*.5-.007,.003,h-.038,oxide);
    return;
  }
  if(kind==="lid"){
    const r=l*.5;
    F.tube([0,0,-.093],[0,0,.009],r,iron,iron,20);
    F.tube([0,0,.009],[0,0,.013],r*.961,steel,steel,20);
    F.tube([0,0,.013],[0,0,.015],r*.883,iron,iron,20);
    for(const sign of [-1,1])F.box(-.032,.032,sign*r*.65-.013,sign*r*.65+.013,.014,.018,rubber);
    return;
  }
  if(kind==="rail"){
    const count=Math.ceil(l/2.08);
    for(let i=0;i<=count;i++){
      const a=l*(i/count-.5);
      F.tube([a,0,-.165],[a,0,h-.024],.024,zinc,nickel,7);
      F.tube([a,0,-.084],[a,0,.076],.065,iron,steel,8);
    }
    F.tube([-l/2,0,h-.022],[l/2,0,h-.022],.025,steel,steel,8);
    F.tube([-l/2,0,h*.48],[l/2,0,h*.48],.018,zinc,null,6);
  }
}

// The three groups of steelwork occur at roughly 20, 22.6 and 25.2 m
// above the base. Fit the splay from the point returns, not from the
// exaggerated perspective of the wide-angle guide photo.
function transmission(F){
  const steel=alloy(0x767c83),guy=alloy(0x515960),lamp=color(0xb4b7aa);
  const tube=(a,b,r=.025,c=steel)=>F.tube(a,b,r,c,null,4);
  const section=[[.23,2.271],[3.28,1.984],[6.218,1.757],[9.012,1.526],
    [11.773,1.273],[14.203,1.021],[16.43,.846],[18.383,.728],[19.877,.695],
    [21.126,.674],[22.451,.655],[23.627,.643],[25.064,.628],[26.42,.59],[28.638,.196]];
  const corner=(j,i)=>{
    const [h,r]=section[i];
    return [[-1,1,1,-1][j]*r,[-1,-1,1,1][j]*r,h];
  };
  for(let j=0;j<4;j++){
    const [x,y]=corner(j,0),k=(j+1)%4;
    F.box(x-.335,x+.335,y-.335,y+.335,-.523,.386,stone);
    F.box(x-.241,x+.241,y-.241,y+.241,.386,.454,steel);
    for(let i=0;i<section.length-1;i++){
      const a=corner(j,i),b=corner(j,i+1),c=corner(k,i),d=corner(k,i+1);
      tube(a,b,i<7?.081:.047);
      tube(a,d,.033,guy);tube(c,b,.033,guy);
      if(i>0)tube(a,c,.037);
    }
  }
  for(const h of [19.92,22.505,25.113]){
    for(const sign of [-1,1]){
      const tip=sign*3.426;
      for(const d of [-1,1]){
        const a=[.629*sign,d*.567,h],b=[tip,d*.296,h+.317];
        tube(a,b,.058);
        tube([.629*sign,d*.571,h+1.03],b,.04,guy);
        tube([.63*sign,-d*.57,h],b,.029,guy);
        tube([.633*sign,d*.562,h+.991],[sign*2.241,d*.382,h+.183],.033);
      }
      tube([tip,-.337,h+.31],[tip,.337,h+.31],.042);
      tube([tip,0,h-.814],[tip,0,h+.316],.044);
      for(let j=0;j<6;j++){
        const z=h+.2-j*.152;
        F.tube([tip,0,z-.052],[tip,0,z],.12,lamp,lamp,6);
      }
    }
  }
  for(let i=0;i<4;i++){
    const P=F.at(0,0,0,i*Math.PI/2);
    for(const x of [-2.29,0,2.284])P.box(x-.04,x+.04,-2.345,-2.255,-.306,1.772,guy);
    for(const z of [.307,.932,1.664])P.box(-2.297,2.297,-2.309,-2.272,z,z+.033,steel);
    for(let j=0;j<24;j++){
      const x=-2.216+j*.191;
      P.box(x-.009,x+.009,-2.31,-2.298,.048,1.725,guy);
    }
  }
}

function serviceSign(F,h){
  for(const x of [-.186,.186])F.box(x-.018,x+.018,-.023,.023,-.165,h-.021,gun);
  F.box(-.274,.274,-.058,.032,h-.78,h,snow);
  F.box(-.279,.279,-.064,-.048,h-.138,h,scarlet);
  F.tube([0,-.062,h-.376],[0,-.074,h-.376],.187,scarlet,scarlet,12);
  F.tube([0,-.076,h-.376],[0,-.084,h-.376],.156,snow,snow,12);
  F.tube([-.132,-.09,h-.489],[.132,-.09,h-.259],.023,scarlet,null,5);
  F.plane(-.269,.269,-.073,h-.762,h-.626,gun);
}
