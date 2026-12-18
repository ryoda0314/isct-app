// Ishikawadai service gate, IMG_0729 43.40 / 43.97 / 44.77,
// IMG_1139 21.13 / 22.49. The panel outlines and the legible header are
// model-space faces. At this scale the lists can only resolve into rows.
import { textCells } from "./campus3dSignText.js";

const areas=[
  [[.085,.145],[.257,.068],[.257,.323],[.123,.337]],
  [[.182,.358],[.352,.367],[.516,.517],[.422,.734],[.199,.764]],
  [[.464,.541],[.603,.514],[.672,.686],[.464,.746]],
  [[.301,.801],[.599,.731],[.727,.847],[.451,.838]],
  [[.635,.733],[.762,.703],[.894,.936],[.747,.893]]
];
const badges=[0x74acbf,0xd6a946,0xd86a64,0x617aa8,0xb66284,0xadbd6a];
export function gateBoard(mesh,f,at,n,night){
  const W=f.width,H=f.height;
  const tone=hex=>[(hex>>16)/255*(1-.728*night),((hex>>8)&255)/255*(1-.714*night),(hex&255)/255*(1-.639*night),.5];
  const point=(u,v,z)=>at(u*W,(1-v)*H,z);
  const quad=(corners,d,c)=>{
    const [a,b,e,g]=corners.map(p=>point(...p,d));
    mesh.quad([g,e,b,a],n,tone(c));
  };
  const rect=(x,y,w,h,d,c)=>quad([[x,y],[x+w,y],[x+w,y+h],[x,y+h]],d,c);
  const lettering=(title,x,y,size,d,c)=>{
    const ink=textCells(title,size,{b:700});
    if(!ink)return;
    const k=Math.min(1,W*.94/ink.w);
    for(const [a,b,w,h] of ink.rects)
      rect(x+(a-ink.w*.5)*k/W,y-(b+h)*k/H,w*k/W,h*k/H,d,c);
  };
  const white=0xf0eee7,grey=0x777775,ink=0x3c4144;
  if(f.id==="ig-sign"){
    rect(0,0,1,1,.002,white);
    rect(0,0,1,.134,.004,0x505181);
    lettering("東京科学大学構内遵守事項",.48,.117,.068,.006,white);
    for(let i=0;i<14;i++){
      const y=.179+.051*i;
      if(i===0 || i===4 || i===8 || i===12)rect(.044,y,.022,.016,.004,ink);
      rect(.091,y,.568+.067*((5*i)%5.7),.009,.004,ink);
      if(i%3===2)rect(.257,y-.01,.219,.004,.005,0xa55b49);
    }
    rect(.425,.929,.178,.018,.005,ink);
    return;
  }
  if(f.id==="ig-directory"){
    rect(0,0,1,1,.002,0x3b3e42);
    for(const [i,tint] of badges.entries()){
      const col=i%3,row=i<3 ? .074 : i===3 ? .532 : i===4 ? .608 : .685;
      const left=.008+col*.332;
      rect(left,row,.33,.022,.004,tint);
      for(let j=0;j<[14,16,18,16,13,8][i];j++){
        const y=row+.036+.0244*j;
        rect(left+.014,y,.029,.006,.004,white);
        rect(left+.057,y,.119+.026*((j*7+i*2)%5),.006,.004,0xb5b4ad);
      }
    }
    return;
  }
  rect(0,0,1,1,.002,white);
  // Five areas, the main pedestrian axes and courtyard blocks.
  // Only the overall diagram is visible in the footage.
  for(const [i,ring] of areas.entries()){
    const c=tone([0xc2cc8a,0xbbc97c,0xd1d674,0xbac680,0xafc97b][i]);
    for(let j=1;j+1<ring.length;j++){
      for(const k of [0,j+1,j]){
        const [p,z]=point(...ring[k],.004);
        mesh.vert(p,z,n,c);
      }
    }
  }
  quad([[.195,.704],[.556,.604],[.566,.632],[.205,.735]],.006,white);
  quad([[.247,.314],[.271,.314],[.303,.806],[.279,.806]],.006,white);
  for(const [x,y,cols,rows] of [[.121,.153,2,3],[.205,.373,2,5],[.322,.471,2,3],
    [.353,.644,2,2],[.502,.583,2,2],[.469,.79,3,1],[.690,.744,2,2],[.777,.842,1,1]]){
    for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){
      const a=x+.061*i,b=y+.056*j;
      rect(a,b,.052,.043,.008,0xedead5);
      rect(a+.005,b+.005,.039,.032,.009,0x97966d);
    }
  }
  for(const [i,[x,y]] of [[.278,.16],[.372,.864],[.743,.939],[.038,.395],[.052,.603],[.743,.676]].entries())
    rect(x,y,.109,.026,.011,badges[i]);
  for(let j=0;j<6;j++)rect(.701-.016*j,.041+.028*j,.245+.016*j,.005,.005,grey);
  rect(.469,.225,.458,.004,.005,grey);
}
