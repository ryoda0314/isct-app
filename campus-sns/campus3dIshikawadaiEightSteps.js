// East service stair. 09LD4676 gives one straight lower run with a
// short pause, two reverse turns and a long platform under the eaves.
// The individual treads, posts and hardware are interpolated.
import { wallFrame, tintBy, down } from "./campus3dEnvelope.js";
import { elsiXY } from "./campus3dIshikawadaiEightPlan.js";
import { approach, exteriorPalette } from "./campus3dEntrance.js";

const turns=[
  [57.327,58.533,-1.93,-4.412,-.044,1.712,10],
  [57.327,58.533,-4.979,-8.358,1.712,4.3,14],
  [57.335,58.581,-10.922,-14.207,4.3,6.116,10],
  [58.681,59.887,-14.207,-10.922,6.116,8.3,12],
  [57.335,58.581,-10.922,-14.207,8.3,10.116,10],
  [58.681,59.887,-14.207,-10.922,10.116,12.3,12]
];

export function eightSteps(mesh,g,night,api){
  const F=wallFrame(mesh,elsiXY(0,0),elsiXY(1,0),-1,g);
  const S=exteriorPalette(night*.895);
  const {pt,band}=F;
  const {slab,box,block,line,rail}=approach(mesh,F,S,api);
  const steel=S.color(0x707477),edge=S.color(0xadb3b1),beam=S.color(0x515659),tread=S.color(0x95938f);
  const panel=(l,r,a,b,h,thick=.174)=>{
    slab(l,r,a,b,h,h,tread,{step:0,under:h-thick,face:steel});
    if(!mesh)return;
    mesh.quad([pt(l,a,h-thick),pt(r,a,h-thick),pt(r,b,h-thick),pt(l,b,h-thick)],down,beam);
    for(const x of [l,r-.024])band(x,x+.024,h-thick,h-thick+.025,a,b,edge);
    const n=Math.round((b-a)/.327);
    for(let i=1;i<n;i++){
      const t=a+(b-a)*i/n;
      band(l,r,h,h+.006,t,t+.015,steel,false);
    }
  };
  panel(57.163,58.831,-11.421,-9.099,.30,.46);
  panel(58.83,59.151,-11.421,-9.099,.122,.276);
  panel(57.327,58.533,-4.98,-4.411,1.712);
  panel(57.192,58.607,-10.924,-8.356,4.30);
  panel(57.192,59.912,-10.924,-8.356,8.3);
  panel(57.193,59.912,-10.924,-8.356,12.3);
  panel(57.234,58.526,-8.357,.033,12.3);
  panel(57.234,58.526,-16.957,-10.922,12.3);
  for(const z of [6.116,10.116])panel(57.33,59.909,-16.012,-14.205,z);

  function barrier(x,y,X,Y,z,posts=3){
    rail([x,y,z],[X,Y,z],{posts,radius:.021,bars:[.269,.609,1.046],half:.055,paint:steel});
    line([x,y,z+1.045],[X,Y,z+1.045],.029,edge,7);
  }
  for(const [l,r,a,b,lo,hi,n] of turns){
    const dt=(b-a)/n,dh=(hi-lo)/n;
    for(let i=0;i<n;i++){
      const t=a+i*dt,p=t+dt,z=lo+(i+1)*dh;
      const u=Math.min(t,p),v=Math.max(t,p);
      block(l,r,u,v,z-.117,z);
      if(!mesh)continue;
      band(l,r,z-.058,z,u,v,tintBy(tread,i&1?.981:1.019));
      band(l,r,z-.057,z+.007,t-.018,t+.018,edge,false);
      for(const x of [l+.015,r-.044])band(x,x+.029,z-.113,z+.01,u,v,steel);
    }
    for(const x of [l+.016,r-.014]){
      // Segment the rail bounds too, so a pedestrian can walk under
      // the high end of the flight without running into its lower end.
      for(let i=0;i<4;i++){
        const t=a+(b-a)*i*.25,q=t+(b-a)*.25,z=lo+(hi-lo)*i*.25;
        block(x-.056,x+.056,Math.min(t,q),Math.max(t,q),z-.12,z+(hi-lo)*.25+1.063);
      }
      if(!mesh)continue;
      for(let k=0;k<=4;k++){
        const t=a+(b-a)*k*.25,z=lo+(hi-lo)*k*.25;
        line([x,t,z-.062],[x,t,z+1.05],.022,steel);
      }
      const W=wallFrame(mesh,elsiXY(x,0),elsiXY(x,1),1,g);
      W.brace(a,lo-.061,b,hi-.061,0,.212,.076,beam);
      W.brace(a,lo-.137,b,hi-.137,0,.032,.109,steel);
      for(const h of [.28,.617,1.046])line([x,a,lo+h],[x,b,hi+h],h===1.046?.03:.016,h===1.046?edge:steel);
    }
  }
  for(const x of [57.344,58.519])barrier(x,-4.979,x,-4.411,1.712,2);
  for(const z of [6.116,10.116]){
    barrier(57.347,-16,59.894,-16,z,5);
    for(const x of [57.347,59.894])barrier(x,-16,x,-14.206,z);
  }
  barrier(58.59,-10.92,58.59,-8.37,4.30,4);
  for(const z of [8.3,12.3])barrier(59.908,-10.92,59.908,-8.37,z,4);
  barrier(57.344,-8.365,59.909,-8.365,8.3,4);
  barrier(58.521,-8.369,59.909,-8.369,12.3);
  barrier(58.528,-8.375,58.528,.018,12.3,9);
  barrier(58.528,-16.952,58.528,-10.927,12.3,7);
  for(const y of [-16.949,.02])barrier(57.244,y,58.53,y,12.3);
  for(const [x,t,h] of [[58.522,-4.626,12.234],[58.522,-8.378,12.234],
    [59.915,-8.372,12.254],[59.915,-10.965,12.254],[59.915,-16.012,10.12],
    [57.342,-8.365,12.237],[57.342,-10.936,12.237],[57.342,-16.012,12.227]]){
    box(x-.073,x+.073,t-.074,t+.074,-.223,h,beam);
    if(mesh){
      band(x-.104,x+.105,-.101,.126,t-.109,t+.11,S.concrete);
      for(const u of [x-.081,x+.073])band(u,u+.011,.101,h,t-.089,t+.089,edge);
    }
  }
  if(!mesh)return;
  const W=wallFrame(mesh,elsiXY(57.2,0),elsiXY(57.2,1),1,g);
  for(let j=0;j<4;j++){
    const a=j?-10.4:-11.2,b=a+1.8,z=.3+j*4;
    for(const k of [a,b])W.band(k-.051,k+.051,z-.011,z+2.225,-.232,.076,steel);
    W.band(a,b,z+2.141,z+2.238,-.243,.075,beam);
    W.band(a,b,z,z+.021,-.126,.139,edge);
    W.band(a+.366,b-.363,z+2.343,z+2.433,.038,.206,steel);
    W.band(a+.392,b-.386,z+2.332,z+2.346,.058,.202,S.lamp);
    api.addDoor({kind:"room",a:W.at(a+.047,-.088),b:W.at(b-.047,-.088),
      n:W.n.slice(0,2).map(v=>-v),width:1.706,z0:g+z+.023,z1:g+z+2.146,
      off:0,split:.5,glazed:!j,motif:"i8Stair"});
  }
}
