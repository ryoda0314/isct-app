// Low silhouettes along the west edge. Survey heights constrain the
// envelopes. Panel construction, colour and the contents are estimates.
// The same footprint is used for close views and walking.
import { wallFrame,tintBy } from "./campus3dEnvelope.js";
import { approach } from "./campus3dEntrance.js";
import { WHITE_METAL } from "./campus3dSunMaterials.js";
import { yard,farPad,sections } from "./campus3dSouthFiveYardPlan.js";

const datum=31.05;
function frame({mesh,S,api},pos,a,b,direction=1){
  const F=wallFrame(mesh,pos(...a),pos(...b),direction,datum);
  return {...F,...approach(mesh,F,S,api)};
}

function retaining(G){
  const {mesh,S}=G;
  const wall=S.color(0xa29e90),base=S.color(0x706d63),cap=S.color(0xbab8ad);
  const trim=S.color(0x757d75,WHITE_METAL);
  for(let i=1;i<sections.length;i++){
    const [a,b,h,z]=sections[i-1],[u,v,k,l]=sections[i];
    const {length:L,pt,n,block,line}=frame(G,yard,[a,b],[u,v],-1);
    block(-.017,L+.017,-.152,.069,Math.min(z,l)-.28,Math.max(h,k)+.214);
    if(!mesh)continue;
    const face=(d,x,y,p,q,c,w)=>mesh.quadColors(
      [pt(0,d,x),pt(L,d,y),pt(L,d,q),pt(0,d,p)],n,[c,c,w,w]);
    face(.074,z-.436,l-.436,h+.148,k+.148,base,wall);
    face(.092,h+.131,k+.131,h+.233,k+.233,wall,cap);
    mesh.quad([pt(0,.092,h+.233),pt(L,.092,k+.233),pt(L,-.166,k+.233),pt(0,-.166,h+.233)],[0,0,1],cap);
    mesh.quad([pt(0,-.153,h-.138),pt(0,-.153,h+.232),pt(L,-.153,k+.232),pt(L,-.153,k-.138)],
      [-n[0],-n[1],0],base);
    for(let j=1;j<=5;j++)face(.08,h-j,k-j,h-j+.014,k-j+.014,base,wall);
    const count=Math.ceil(L/2.193);
    for(let j=0;j<count;j++){
      const x=j*L/count,y=h+(k-h)*j/count;
      line([x,-.04,y+.23],[x,-.04,y+1.096],.024,trim,5);
    }
    for(const e of [.579,1.093])line([0,-.04,h+e],[L,-.04,k+e],.021,trim,6);
  }
}

// The point cloud has a narrow return at ~2.23 m around the perimeter,
// with substantially lower surfaces visible inside. Leave the top open.
function surround(G,a,b,postCount){
  const {mesh,S}=G;
  const {length:L,block,band,face,brace}=frame(G,yard,a,b);
  block(-.025,L+.025,-.048,.049,.414,2.254);
  if(!mesh)return;
  const steel=S.color(0x92958d,WHITE_METAL),trim=S.color(0x6b716c),low=S.color(0x515755);
  band(0,L,.45,.688,-.087,.053,S.joint);
  for(const h of [.739,1.505,2.192])band(0,L,h,h+.054,-.033,.019,trim);
  const step=L/(postCount-1);
  for(let j=0;j<postCount;j++){
    const x=step*j;
    band(x-.038,x+.038,.596,2.254,-.066,.047,steel);
    if(j===postCount-1)continue;
    face(x+.042,x+step-.042,.67,1.445,.014,low,trim);
    // Narrow folded ribs and a see-through upper rail.
    for(let l=1;l<7;l++){
      const q=x+l*step/7;
      face(q-.009,q+.009,.693,1.445,.022,trim,steel);
    }
    brace(x+.054,1.578,x+step-.052,2.165,-.009,.032,.028,steel);
  }
}

function housing(G,pos,u,v,w,d,h,c){
  const {mesh,S}=G;
  const {block,band,face}=frame(G,pos,[u,v],[u+1,v]);
  const a=-w/2,b=w/2,e=d/2;
  block(a,b,-e,e,.376,h);
  if(!mesh)return;
  const col=S.color(c),shade=tintBy(col,.773),bright=tintBy(col,1.091);
  band(a+.046,b-.046,.321,.661,-e+.055,e-.042,S.dark);
  band(a,b,.634,h-.087,-e,e,col);
  band(a-.029,b+.029,h-.093,h,-e-.029,e+.029,bright);
  face(a,b,.652,h-.121,e+.002,shade,col);
  face(a,b,h-.13,h-.078,e+.005,S.frame,shade);
  for(const x of [a+.063,b-.063]){
    band(x-.029,x+.029,.648,h-.099,e+.003,e+.031,bright);
    band(x-.041,x+.041,h-.194,h-.14,e+.031,e+.05,S.trim);
  }
  for(let i=1;i<4;i++){
    const x=a+w*i/4;
    band(x-.018,x+.018,h-.001,h+.022,-e+.037,e-.041,bright,false);
  }
}

export function yardEdges(G){
  retaining(G);
  const a=[-4.875,-2.911],b=[-4.875,3.374],c=[4.369,3.374],d=[4.369,-2.911];
  surround(G,a,b,5);surround(G,b,c,7);surround(G,c,d,5);surround(G,d,a,7);
  // Distinct plateaus at 1.5, 2.1 and 2.2 m above the local datum.
  // No use, individual items or text can be identified from overhead.
  housing(G,yard,-2.631,.065,1.889,3.631,2.074,0x727f89);
  housing(G,yard,-.432,.262,1.867,3.864,2.166,0x525d69);
  housing(G,yard,2.754,-.082,1.586,3.507,1.528,0x747f83);
  housing(G,farPad,.963,.064,2.082,3.738,1.866,0x8b8d88);
}
