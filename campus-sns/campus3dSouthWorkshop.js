// East side of South 2. The first bay contains entrance 1, the two
// to its south are glazed overhead doors one reveal further in.
import { objectFrame } from "./campus3dJoinery.js";
import { storeAngle } from "./campus3dSouthStorePlan.js";
import { storeColor } from "./campus3dSouthStoreMaterials.js";
import { posts,columnHalf,workshopDoor,workshopHead,hallFace,shopfront,gates,clearRows } from "./campus3dSouthWorkshopPlan.js";
import { offices,condenser,brow } from "./campus3dSouthWorkshopServices.js";

const frame=(m,g0)=>objectFrame(m,g0,[0,0],storeAngle);
const cement=v=>storeColor(v,124),metal=v=>storeColor(v,125),paint=v=>storeColor(v,126);
const wall=cement(0xe1ddd4),jamb=cement(0xd3d0c4),pier=cement(0x969182),screed=cement(0xbfbcb0);
const satin=metal(0xaaa99f),anodized=metal(0xbab9b2),sash=metal(0xd5d4cd),bleach=metal(0xebe8de);
const seal=metal(0x494844),lead=paint(0x3c3936),timber=paint(0x968169),paper=paint(0xf3f1e7);
const vermilion=paint(0xb63521),shadow=paint(0x6b211d),pane=storeColor(0xfefdf5,108);
const rise=.052,head=4.215,depth=hallFace-shopfront;

function caution(A,x,h){
  // Red crossed pedestrian symbol, on the three concrete piers.
  A.box(x-.135,x+.135,-.301,-.286,h-.188,h+.188,paper);
  A.plane(x-.093,x+.094,-.305,h+.124,h+.143,lead);
  A.tube([x,-.303,h],[x,-.307,h],.086,vermilion,vermilion,12);
  A.tube([x,-.306,h],[x,-.31,h],.072,paper,paper,12);
  A.tube([x,-.31,h+.043],[x,-.313,h+.043],.012,lead,lead,6);
  A.plane(x-.009,x+.011,-.314,h-.019,h+.025,lead);
  for(const s of [-1,1])
    A.tube([x,-.314,h-.008],[x+s*.024,-.314,h-.052],.007,lead,null,4);
  A.tube([x-.055,-.317,h+.057],[x+.055,-.317,h-.057],.008,vermilion,null,4);
  for(const h0 of [-.143,-.119])A.plane(x-.073,x+.074,-.304,h+h0,h+h0+.007,satin);
}

function post(A,i){
  const t=posts[i],back=i===2 || i===3 ? .803 : .17;
  const l=t-columnHalf,r=t+columnHalf;
  A.box(l,r,-.287,back,-.091,4.548,pier);
  if(i>0 && i<4)caution(A,t-(i===2 ? .157 : 0),i===2?1.509:1.423);
  if(i===2){
    // Slender grey riser in front of the shared mullion.
    const x=t+.096;
    A.turn(x,-.385,[[-.042,.041],[.637,.041,satin],[.668,.061,satin],
      [.741,.061,anodized],[.769,.044,anodized],[4.553,.044,satin]],10);
    for(const z of [.337,.728,2.994,4.258]){
      A.box(x-.018,x+.018,-.38,-.285,z,z+.013,seal);
      A.turn(x,-.385,[[z-.012,.05],[z+.021,.05,anodized]],9);
    }
    A.box(x-.057,x+.055,-.448,-.413,.714,.753,bleach);
  }
  if(i===1){
    for(const x of [t-.219,t+.194])A.plane(x-.018,x+.018,-.291,.367,.399,seal);
    for(const x of [t-.137,t+.14])A.plane(x-.018,x+.018,-.291,.599,.628,satin);
  }
}

function bulletin(A){
  const a=-172.389,b=-171.215;
  // Frame, green backing and a projecting aluminium cill.
  A.box(a,b,-.048,.009,1.273,2.238,sash);
  A.box(a+.027,b-.027,-.053,-.047,1.315,2.204,paint(0x34503c));
  A.box(a-.006,b+.006,-.108,-.003,1.273,1.318,satin);
  A.box(a-.006,b+.006,-.108,-.003,1.314,1.335,bleach);
  // A heading, a landscape sheet and four small notices. No guessed
  // text, faces or reproduced artwork on the papers.
  const papers=[
    [.434,.723,2.067,2.181],[.077,.461,1.707,2.032],[.089,.491,1.351,1.656],
    [.493,.788,1.427,1.685],[.795,1.098,1.358,1.783],[.646,1.056,1.84,2.021]
  ];
  papers.forEach(([l,r,z,h],i)=>{
    const x=a+l,y=a+r;
    A.plane(x,y,-.059,z,h,paper);
    if(i===1){
      A.plane(x+.012,y-.009,-.062,z+.028,h-.042,paint(0x90afc7));
      A.plane(y-.199,y-.07,-.064,z+.148,h-.073,paint(0x486399));
    }else{
      if(i===2||i===5)A.plane(x+.027,x+.102,-.063,z+.041,z+.106,i===2?lead:satin);
      const n=i===4?8:3;
      for(let j=0;j<n;j++){
        const v=h-.019-j*(h-z-.021)/n;
        A.plane(x+.034,y-.034-(j%3)*.019,-.062,v-.007,v,j===0?lead:anodized);
      }
    }
  });
  for(const x of [a+.01,b-.01]){
    A.box(x-.012,x+.012,-.04,.004,.006,1.304,satin);
    A.box(x-.012,x+.012,-.026,.005,1.327,2.243,bleach);
  }
  A.box(a,b,-.042,.003,.449,.469,satin);
  A.box(a+.254,a+.293,-.11,-.015,.511,.817,lead);
}

function portal(G,A,V,addDoor){
  const [l,r]=workshopDoor,z=workshopHead;
  const end=posts[0]-columnHalf;
  A.box(r,end,.012,.202,-.05,4.559,wall);
  A.box(posts[1]+columnHalf,l,.021,.193,.008,4.553,jamb);
  A.box(l,r,.003,.215,4.161,4.554,wall);
  A.box(l,r,-.068,.163,.031,.062,sash);
  for(const x of [l,r-.047])
    A.box(x,x+.047,-.037,.089,rise,4.184,sash);
  A.box(l,r,-.04,.087,z,z+.093,sash);
  A.box(l,r,-.038,.085,4.115,4.173,sash);
  A.box(l+.047,r-.047,-.023,.002,z+.091,z+.1,seal);
  V.plane(l+.044,r-.042,0,z+.095,4.118,pane);
  addDoor({kind:"swing",motif:"workshop",a:G.xy(hallFace,l+.046),b:G.xy(hallFace,r-.046),
    n:G.world([1,0,0]).slice(0,2),off:0,z0:G.z0+.064,z1:G.z0+z});
  const x=-172.518;
  A.box(x-.051,x+.052,-.089,.021,1.624,1.889,satin);
  A.box(x-.043,x+.042,-.096,-.078,1.638,1.88,paper);
  A.box(x-.093,x+.093,-.077,.016,1.108,1.301,lead);
  A.box(x-.069,x+.066,-.082,-.071,1.133,1.278,sash);
  A.plane(x-.042,x+.044,-.086,1.148,1.249,paint(0x72be6e));
  A.box(x-.081,x+.082,-.115,.016,.38,.517,seal);
  for(const u of [x-.039,x+.014])
    A.tube([u,-.074,.012],[u,-.074,.406],.011,lead,null,6);
  bulletin(A);
  // Projecting lamp with a dark square back above the blue nameplate.
  const u=-171.827;
  A.box(u-.103,u+.099,-.02,.02,4.001,4.209,lead);
  A.box(u-.137,u+.134,-.247,-.012,4.106,4.146,seal);
  A.box(u-.096,u+.092,-.224,-.056,4.093,4.108,sash);
}

function overhead(A,V,k){
  const [l,r]=gates[k],d=depth;
  A.box(l,r,-.14,d+.161,-.064,rise,screed);
  A.box(l,r,-.187,d+.162,head+.021,4.563,jamb);
  A.box(l,r,-.132,d+.028,head,head+.026,wall);
  for(const [a,b] of [[l,l+.083],[r-.083,r]]){
    A.box(a,b,-.16,d+.149,rise,head,jamb);
    A.box(a,b,d-.057,d+.065,rise,head,seal);
    A.box(a+.016,b-.023,d-.062,d-.029,.081,head-.006,satin);
  }
  const a=l+.079,b=r-.079,bottom=.075,top=head-.028;
  V.plane(a,b,d+.017,bottom,top,pane);
  for(let j=0;j<=clearRows;j++){
    const z=bottom+(top-bottom)*j/clearRows,h=j===0 ? .026 : .034;
    A.box(a,b,d-.032,d+.029,z-h,z+h,anodized);
    A.box(a,b,d-.035,d-.026,z+h-.011,z+h,bleach);
  }
  for(const j of [1,2]){
    const x=a+j*(b-a)/3;
    A.box(x-.026,x+.026,d-.039,d+.034,bottom,top,sash);
    A.box(x-.022,x-.016,d-.041,d-.036,bottom,top,anodized);
  }
  A.box(a,b,d-.056,d+.032,.052,.08,seal);
  A.box(a,b,d-.04,d+.035,.075,.114,anodized);
  if(k===1)for(const u of [l+.107,r-.103]){
    A.box(u-.039,u+.041,.171,.599,2.318,3.009,lead);
    A.box(u-.042,u+.044,.19,.579,2.336,2.992,paper);
  }
  if(k===0){
    for(const u of [.301,.482,.662]){
      A.box(l+.061,l+.208,u-.086,u+.08,.056,.286,screed);
      A.box(l+.084,l+.183,u-.068,u+.056,.285,.289,seal);
    }
  }
}

// The visible line of the red barriers is interrupted at each fold.
// The hinged back, base lip and curved gussets cast their own shadows.
function stopBoards(A){
  const [l,r]=gates[1],a=l+.045,b=r-.046,y=depth-.127;
  for(let i=0;i<4;i++){
    const u=a+i*(b-a)/4,v=u+(b-a)/4-.012;
    A.box(u,v,y-.036,y,.078,.535,shadow);
    A.box(u,v,y-.619,y,.057,.096,vermilion);
    A.box(u,v,y-.034,y+.005,.513,.553,vermilion);
    for(let j=0;j<3;j++){
      const x=u+(.167+.333*j)*(v-u);
      const p=[[y-.029,.486],[y-.114,.484],[y-.135,.238],[y-.174,.196],[y-.252,.164],
        [y-.521,.117],[y-.529,.094],[y-.031,.094]];
      for(const s of [-.023,.023]){
        const side=p.map(([v,w])=>[x+s,v,w]);
        A.face(side[0],side[1],side[2],side[7],[Math.sign(s),0,0],vermilion);
        A.face(side[2],side[3],side[4],side[7],[Math.sign(s),0,0],vermilion);
        A.face(side[4],side[5],side[6],side[7],[Math.sign(s),0,0],vermilion);
      }
      for(let n=1;n<p.length-1;n++){
        const [s,t]=p[n-1],[u0,v0]=p[n],d=Math.hypot(u0-s,v0-t);
        A.face([x-.023,s,t],[x+.023,s,t],[x+.023,u0,v0],[x-.023,u0,v0],
          [0,(v0-t)/d,(s-u0)/d],vermilion);
      }
    }
  }
}

export function workshopPiece(m,f,g0,look,addDoor){
  const G=frame(m,g0),A=G.at(hallFace,0,0,Math.PI/2),i=f.workshopIndex;
  switch(f.s2Workshop){
    case "post": return post(A,i);
    case "dam": return stopBoards(A);
    case "upper": return brow(A,f,i);
    case "ac": return condenser(A,i);
    case "box":
      A.box(-172.231,-171.79,-.185,.009,.625,1.087,anodized);
      A.box(-172.228,-171.793,-.217,-.184,.627,1.11,sash);
      A.box(-172.193,-172.175,-.231,-.213,.796,.858,seal);
      A.plane(-172.059,-171.953,-.222,.987,1.011,paper);
      A.box(-172.212,-171.828,-.214,-.009,.619,.628,timber);
      return;
    case "front":{
      const V=frame(look.glassy,g0).at(hallFace,0,0,Math.PI/2);
      // The upper rooms turn the corner above the entrance. The return
      // projects further east than the parapet over the two shutters.
      A.box(-176.512,-170.204,-1.238,-.929,4.542,12.198,wall);
      A.box(-176.523,-170.19,-1.238,-.049,4.536,4.58,jamb);
      for(const z of [4.728,6.261,7.79,9.308,10.846])
        A.plane(-176.511,-170.212,-1.241,z,z+.009,satin);
      A.box(-171.006,-170.204,-1.236,-.254,3.571,4.559,jamb);
      portal(G,A,V,addDoor);
      for(let k=0;k<gates.length;k++)overhead(A,V,k);
      offices(A,V);
      return;
    }
  }
}
