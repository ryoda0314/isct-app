// Small-scale features in the north gardens. Everything, including the
// relief, inscriptions and ripples, is geometry or a procedural material.
import { toXY } from "./campus3dFeatures.js";
import { wallFrame, ringDirection, tintBy, up } from "./campus3dEnvelope.js";
import { WATER, BLOCK } from "./campus3dSunMaterials.js";
import { hillGarden } from "./campus3dRomance.js";
import { nomiBanks, todorokiBanks, greenwayLights } from "./campus3dNomiBridges.js";
import { pondBank } from "./campus3dPond.js";

const random=i=>{const v=Math.sin(i*36.3+2.45)*17485;return v-Math.floor(v);};
const at=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
const add=(p,d,f=1)=>[p[0]+d[0]*f,p[1]+d[1]*f];

function cobble(m,center,z,w,k,angle,col) {
  // A squat rock with an asymmetric top and a dark wet foot.
  const u=Math.cos(angle),v=Math.sin(angle);
  const low=tintBy(col,.56),top=tintBy(col,1.12);
  const point=i=>{
    const a=angle+Math.PI*.4*i,x=Math.cos(a)*w,y=Math.sin(a)*w*k;
    const side=[u*x-v*y,v*x+u*y];
    return [add(center,side),[u*Math.cos(a)-v*Math.sin(a),u*Math.sin(a)+v*Math.cos(a),.16]];
  };
  let [p,n]=point(0);
  for(let j=1;j<=5;j++){
    const [q,o]=point(j);
    const A=add(center,[.13*w,-.1*w]),a=at(p,A,.35),b=at(q,A,.35),h=w*k*.61;
    m.quadColors([[p,z-.25],[q,z-.25],[b,z+h*.72],[a,z+h*.72]],n,[low,low,col,col]);
    m.vert(a,z+h*.72,n,col);m.vert(b,z+h*.72,o,col);m.vert(A,z+h,up,top);
    p=q;n=o;
  }
}
function pond(m,f,g,c) {
  const ring=f.coords.map(toXY),dir=ringDirection(ring);
  const z=g(...ring[0])+.068;
  if(!Number.isFinite(z))return;
  if(f.surveyPool&&pondBank(m,ring,z,g,c))return;
  m.polygon([ring],z,up,c(.163,.315,.243,WATER));
  for(let i=0;i<ring.length;i++) {
    const a=ring[i],b=ring[(i+1)%ring.length],len=Math.hypot(a[0]-b[0],a[1]-b[1]);
    if(len<.01)continue;
    const out=[dir*(b[1]-a[1])/len,dir*(a[0]-b[0])/len];
    const count=Math.ceil(len/.78);
    for(let j=0;j<count;j++){
      const seed=47*i+j+8,t=(j+.4+.19*random(seed))/count;
      const p=at(a,b,t),r=random(seed+1);
      if(r>.31) {
        const center=add(p,out,.09+.29*random(seed+5));
        const tone=.67+random(seed+4)*.59;
        cobble(m,center,z-.031,.32+.53*r,.48+.27*random(seed+2),Math.atan2(out[0],-out[1]),tintBy(c(.39,.385,.328),tone));
      }
      if(random(seed+3)<.44)continue;
      const center=add(p,out,.27+.37*r);
      const turf=g(...center), base=Number.isFinite(turf)?Math.max(z-.04,turf-.09):z;
      for(let k=0;k<9;k++){
        const angle=k*2.4+seed,dx=Math.cos(angle),dy=Math.sin(angle);
        const direction=[dx,dy],point=add(center,direction,.27*random(seed-k));
        const h=.25+random(seed+k*.17)*.68,tilt=k*.06;
        const A=add(point,[-dy,dx],.054),B=add(point,[dy,-dx],.054),T=add(point,direction,tilt);
        const leaf=tintBy(c(.33,.48,.21),.62+random(seed+k)*.72);
        m.vert(A,base,[dx,dy,0],leaf);m.vert(B,base,[dx,dy,0],leaf);
        m.vert(T,base+h,up,tintBy(leaf,1.53));
      }
    }
  }
}

// The axial plaque faces the pond. A stylised bronze silhouette and vertical
// strokes stand in for a literal transcription of the historical tablet.
function memorial(m,f,g,c,tube,solid) {
  const p=f.coords.map(toXY);
  if(p.length<4)return;
  const a=at(p[0],p[1],.5),b=at(p[2],p.at(-1),.5),z=g(...at(a,b,.55));
  if(!Number.isFinite(z))return;
  const s=at(a,b,.66),l=Math.hypot(a[0]-b[0],a[1]-b[1])||1;
  const u=[(a[1]-b[1])/l,(b[0]-a[0])/l];
  const frame=wallFrame(m,s,add(s,u),-1,z),{pt,face,band}=frame;
  const stone=c(.794,.718,.595,BLOCK),trim=c(.653,.56,.427),foot=c(.37,.366,.34);
  const metal=c(.286,.387,.38), relief=c(.623,.436,.309), letters=c(.45,.539,.465);
  // Curved base, fluted cornice, then the free-standing columns.
  const point=t=>frame.at(4.26*Math.sin(t),4.26*(1-Math.cos(t)));
  for(let i=0;i<22;i++) {
    const t=(i-11)*.077;
    const edge=wallFrame(m,point(t),point(t+.077),-1,z);
    const L=edge.length;
    if(solid) {
      solid([edge.at(-.025,-.34),edge.at(L+.025,-.34),edge.at(L+.025,.4),edge.at(-.025,.4)],z-.24,z+.415);
      continue;
    }
    edge.band(-.025,L+.025,-.24,.34,-.34,.39,tintBy(foot,.92+.17*random(i)));
    edge.band(-.028,L+.028,.34,.415,-.34,.404,stone);
    edge.band(-.028,L+.028,2.66,2.83,-.255,.275,trim);
    edge.band(-.032,L+.032,2.83,2.95,-.3,.31,stone);
    tube(m,edge.pt(L*.5,.25,2.805),edge.pt(L*.5,.312,2.805),.132,trim,10);
    tube(m,edge.pt(L*.5,.306,2.805),edge.pt(L*.5,.33,2.805),.103,stone,10);
    for(let k=0;k<6;k++){
      const a=k*Math.PI/3;
      edge.brace(L*.5+.026*Math.cos(a),2.805+.026*Math.sin(a),
        L*.5+.087*Math.cos(a),2.805+.087*Math.sin(a),.343,.033,.025,trim);
    }
  }
  for(const t of [-.794,-.526,-.267,.267,.526,.794]) {
    const xy=point(t);
    if(solid) {
      solid([[-.196,-.196],[.196,-.196],[.196,.196],[-.196,.196]].map(d=>add(xy,d)),z+.36,z+2.83);
      continue;
    }
    for(const [r,lo,hi,col] of [[.222,.38,.51,trim],[.183,.5,2.58,stone],[.211,2.58,2.69,stone]])
      tube(m,[xy,z+lo],[xy,z+hi],r,col,12);
    for(const h of [1.242,1.992])tube(m,[xy,z+h],[xy,z+h+.008],.1838,trim,12);
  }
  if(solid) {
    solid([frame.at(-1.79,-.295),frame.at(1.79,-.295),frame.at(1.79,.39),frame.at(-1.79,.39)],z+.41,z+1.55);
    solid([frame.at(-.6,-.235),frame.at(.6,-.235),frame.at(.6,.35),frame.at(-.6,.35)],z+1.55,z+2.71);
    return;
  }
  band(-1.79,1.79,.414,1.55,-.295,.39,stone);
  face(-1.66,1.66,.5,1.43,.405,metal);
  for(let i=0;i<40;i++){
    const x=1.6-i*.081,low=.59+random(i+3)*.33;
    for(let j=0;j<11;j++){
      const y=1.32-j*.064;
      if(y<low || random(i*50+j)<.16)continue;
      face(x,x+.014,y,y+.042,.415,letters);
    }
  }
  band(-.6,.6,1.55,2.716,-.235,.21,trim);
  face(-.534,.534,1.55,2.665,.225,stone);
  // Recessed oval and shallow bronze portrait. Use separate bevels, a
  // raised silhouette, and patina on the recessed parts of the relief.
  const ellipse=(x,z,w,h,d0,d1,color,n=22)=>{
    const P=(i,d,r)=>pt(x+Math.sin(2*Math.PI*i/n)*w*r,d,z+h*r*Math.cos(2*Math.PI*i/n));
    for(let i=0;i<n;i++){
      const a=P(i,d1,.75),b=P(i+1,d1,.75);
      m.quad([P(i,d0,1),P(i+1,d0,1),b,a],frame.n,tintBy(color,.87+.231*Math.cos((i+.5)*Math.PI*2/n)));
      for(const p of [a,b,pt(x,d1,z)])m.vert(...p,frame.n,color);
    }
  };
  const umber=tintBy(relief,.73),glint=tintBy(relief,1.184);
  ellipse(0,2.183,.391,.468,.227,.252,umber,32);
  ellipse(0,2.183,.367,.442,.253,.27,relief,32);
  ellipse(0,2.183,.342,.407,.271,.281,tintBy(relief,.825),32);
  ellipse(0,2.011,.24,.144,.282,.312,relief);
  ellipse(-.024,2.269,.114,.151,.283,.341,relief);
  ellipse(-.032,2.212,.096,.117,.342,.356,relief);
  ellipse(-.041,2.138,.073,.042,.357,.364,umber,14);
  for(const s of [-1,1]){
    const b=s*.048;
    frame.brace(b-.079*s,2.263,b-.027*s,2.274,.361,.014,.012,umber);
    frame.brace(b-.018*s,2.082,s*.038,1.93,.323,.036,.018,glint);
    frame.brace(.173*s,2.058,.012*s,1.899,.321,.023,.012,umber);
    frame.brace(.05*s,2.082,.015*s,2.058,.338,.02,.012,umber);
  }
  frame.brace(-.045,2.267,-.067,2.193,.374,.023,.017,glint);
  frame.brace(-.085,2.177,.017,2.18,.375,.018,.012,glint);
  for(let i=0;i<8;i++){
    const x=i*.077-.309;
    frame.brace(x,1.592,x+.052,1.641+random(i)*.035,.241,.019,.019,relief);
    frame.brace(x+.009,1.631,x+.067,1.615,.244,.021,.018,relief);
  }
}
function tennis(m,haze,f,g,c,solid) {
  const [a,b,d,e]=f.coords.map(toXY);
  if(!e)return;
  const x=at(a,e,.5),y=at(b,d,.5),z=g(...x);
  if(!Number.isFinite(z))return;
  const edge=wallFrame(m,x,y,1,z), {length:L,pt,n,band,brace}=edge;
  const steel=c(.19,.246,.21),ink=c(.125,.16,.155), white=c(.96,.95,.91);
  const hw=L*.5+.91, height=s=>.914+.156*((s-L*.5)/hw)**2;
  if(solid) {
    solid([edge.at(-.947,-.038),edge.at(L+.947,-.038),edge.at(L+.947,.038),edge.at(-.947,.038)],z,z+1);
    return;
  }
  for(const pos of [-.91,L+.91]){
    band(pos-.046,pos+.046,-.05,1.081,-.047,.047,steel);
    band(pos-.066,pos+.066,1.081,1.121,-.066,.066,white);
  }
  const N=12;
  for(let i=0;i<N;i++){
    const u=-.91+2*hw*i/N,v=-.91+2*hw*(i+1)/N;
    haze.quad([pt(u,0,.044),pt(v,0,.044),pt(v,0,height(v)),pt(u,0,height(u))],n,ink);
    brace(u,height(u),v,height(v),0,.057,.028,white);
  }
  for(let i=0;i<=86;i++) {
    const s=-.91+2*hw*i/86;
    edge.face(s-.006,s+.006,.044,height(s),0,ink);
  }
  for(let j=1;j<10;j++)edge.face(-.91,L+.91,j*.09,j*.09+.009,0,ink);
  band(L*.5-.025,L*.5+.025,0,.93,-.018,.018,white);
}

export function addNorthGarden(m,haze,f,g,night,tube,solid=null) {
  const k=1-.67*night;
  const c=(r,g,b,a=1)=>[r*k,g*k,b*k,a];
  if(f.id==="oky-land-hyotan" && m)pond(m,f,g,c);
  else if(f.id==="oky-land-wagner-plaza")memorial(m,f,g,c,tube,solid);
  else if(f.kind==="court"&&f.coords.length===4)tennis(m,haze,f,g,c,solid);
  else if(f.nomiRail==="timber")nomiBanks(m,f,g,c,solid);
  else if(f.nomiRail==="road")todorokiBanks(m,f,g,c,solid);
  else if(m&&f.nomiLights)greenwayLights(m,f,g,c,tube);
  else if(f.slopeGarden)hillGarden(m,f,g,c,tube,solid);
}
