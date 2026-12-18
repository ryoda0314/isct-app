// Two edges of the S7–8 alley. s7v1-4.jpg shows the low south return
// of laboratory 4, including its paired changes of pipe direction;
// s8view1.jpg shows the taller ground-floor sashes behind the planting.
// Map the visible groups to the jamb centres of the existing survey.
import { color,enamel,glass,alloy,steel,zinc,gun,rubber,slate } from "./campus3dSouthPorch.js";
import { toXY } from "./campusCoordinates.js";
import { storeST } from "./campus3dSouthStorePlan.js";
const warm=color(0xaea89e),pipe=alloy(0xb5b6b4),rim=alloy(0x9fa3a0);
const shade=enamel(0x706b63),dark=alloy(0x514d4a),brown=alloy(0x584b43);
const grey=enamel(0x8c9392);
const square=(v,a,b)=>v>a&&v<b;
function bank(F,x,z,w,h,n,south,tint,blind){
  const frame=south?rim:brown;
  const width=w/n,lip=south?.124:.147;
  F.box(x-w/2-.044,x+w/2+.044,-lip-.026,-.02,z-.081,z+.013,frame);
  F.box(x-w/2-.025,x+w/2+.025,-.072,.005,z+h-.014,z+h+.033,frame);
  for(let j=0;j<=n;j++){
    const a=x-w/2+j*width;
    F.box(a-.032,a+.032,-lip,-.05,z,z+h,frame);
    if(j===n)continue;
    const depth=-.08-.014*(j%2);
    F.plane(a+.022,a+width-.022,depth,z+.008,z+h-.004,tint);
    if(blind&&j>0){
      F.plane(a+.052,a+width-.052,depth-.003,z+.047,z+h-.052,grey);
      for(let l=z+.094;l<z+h-.048;l+=.081)
        F.box(a+.031,a+width-.026,depth-.036,depth-.009,l,l+.021,zinc);
    }
  }
}
function serviceDoor(F,x){
  F.box(x-1.237,x+1.237,-.166,.027,.043,2.821,shade);
  F.box(x-1.153,x+1.153,-.178,-.152,.054,2.756,gun);
  for(const s of [-1,1]){
    const a=x+s*.555;
    F.box(a-.548,a+.548,-.196,-.172,.074,2.198,grey);
    F.box(a-.55,a+.55,-.203,-.178,2.225,2.71,grey);
    F.box(a-.418,a+.418,-.216,-.185,2.118,2.15,slate);
    F.tube([a-.391*s,-.18,1.113],[a-.391*s,-.29,1.113],.046,gun,zinc,9);
  }
  F.box(x-1.558,x+1.551,-1.121,.012,2.941,3.019,dark);
  F.box(x-1.522,x+1.506,-1.069,-.046,2.927,2.951,steel);
  for(const u of [x-1.25,x+1.25]){
    F.box(u-.025,u+.025,-1.083,-.051,2.864,2.939,gun);
    F.tube([u,-.963,2.878],[u,-.068,2.349],.027,gun,null,5);
  }
}
function bends(F,x,z,diam,sign){
  const t=.255;
  const elbow=[[x,-t,12.196],[x,-t,z+.24],[x+.068*sign,-t,z+.089],
    [x+.192*sign,-t,z],[x+.657*sign,-t,z],[x+.84*sign,-t,z-.146],
    [x+.901*sign,-t,z-.304],[x+.901*sign,-t,.107]];
  for(let i=1;i<elbow.length;i++){
    const a=elbow[i-1],b=elbow[i];
    F.tube(a,b,diam,pipe,pipe,9);
    if(i<elbow.length-1)F.tube(b,[b[0],b[1],b[2]+.021],diam*.992,rim,rim,9);
  }
  for(const h of [1.116,3.552,5.133,7.718,10.157,11.798]){
    const a=h<z?x+.901*sign:x;
    F.tube([a,-t,h],[a,-t,h+.044],diam+.023,zinc,zinc,10);
    F.box(a-.041,a+.041,-.243,.031,h-.021,h+.026,gun);
  }
}
export function serviceWall(F,windows){
  const S=F.at(0,-160.203);
  for(const w of windows){
    const [a,t]=storeST(toXY(w.coords[0]));
    if(!square(t,-160.4,-160))continue;
    const b=storeST(toXY(w.coords[1]))[0],x=(a+b)*.5;
    if((w.bottom<3)&&(square(x,19,22)||square(x,38,40))){
      serviceDoor(S,x);
      continue;
    }
    const first=w.bottom<3;
    const duct=square(x,30,33);
    if(first&&duct){
      S.box(x-1.096,x+1.094,-.104,.008,.17,2.785,slate);
      for(const side of [-1,1])S.box(x+.54*side-.531,x+.54*side+.531,-.124,-.095,.189,2.699,grey);
      continue;
    }
    const width=duct?1.813:2.504;
    const z=first?.697:w.bottom-.17;
    bank(S,x,z,width,w.top-z+.061,first?3:4,true,glass(first?0x686a68:0x76726b),first&&x>33);
    if(first){
      S.box(x-width*.51,x+width*.51,-.104,.002,.099,z-.081,grey);
      S.box(x-width*.51,x+width*.51,-.122,-.074,.485,.523,steel);
    }
  }
  for(const h of [3.962,7.974,11.923]){
    S.box(15.115,44.692,-.113,.013,h-.114,h+.044,warm);
    S.box(15.103,44.707,-.116,-.073,h-.128,h-.099,shade);
  }
  for(const x of [18.8,22.485,26.196,29.901,33.604,37.306,41.006]){
    S.box(x-.093,x+.092,-.126,.01,.199,x>38?15.426:12.092,warm);
    for(const h of [3.084,7.086,11.09]){
      const a=x-.731;
      S.box(a-.199,a+.198,-.407,-.02,h,h+.238,shade);
      S.box(a-.178,a+.179,-.402,-.028,h-.03,h,gun);
      S.box(a-.213,a+.209,-.43,-.023,h+.198,h+.248,zinc);
    }
  }
  bends(S,32.648,4.584,.203,1);
  bends(S,31.997,4.226,.145,-1);
  for(const [a,b] of [[18.973,29.666],[31.299,37.16]]){
    S.tube([a,-.153,3.521],[b,-.153,3.521],.046,pipe,zinc,7);
    S.tube([a,-.179,3.386],[b,-.179,3.386],.03,steel,steel,6);
  }
}
export function alleyWindows(F,windows){
  const S=F.at(0,-171.05,0,Math.PI);
  for(const w of windows){
    const [a,t]=storeST(toXY(w.coords[0]));
    if(!square(t,-171.13,-170.96)||w.kind!=="dark"||w.bottom>16.2)continue;
    const b=storeST(toXY(w.coords[1]))[0],x=-(a+b)*.5;
    const l=Math.abs(a-b),h=w.top-w.bottom;
    const first=w.bottom<2;
    const tint=glass(first?0x49565b:0x59616b);
    bank(S,x,w.bottom-(first?.135:0),l,h+(first?.135:0),4,false,tint,false);
    if(first){
      S.box(x-l/2,x+l/2,-.063,.017,w.top,w.top+.627,rubber);
      for(let k=0;k<=8;k++)S.box(x-l/2,x+l/2,-.137,-.052,w.top+.073*k,w.top+.073*k+.026,brown);
      for(let i=0;i<=4;i++){
        const u=x+l*(i/4-.5);
        S.box(u-.031,u+.031,-.141,-.039,w.top-.012,w.top+.64,brown);
      }
    }else{
      const d=w.bottom+h*.83;
      S.box(x-l/2,x+l/2,-.128,-.049,d-.023,d+.023,brown);
    }
  }
}
