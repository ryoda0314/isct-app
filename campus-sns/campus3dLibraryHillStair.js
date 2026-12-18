// 広場から緑の丘へ。11/4 11:56:49 の記録 23.39–26.14 秒と
// 竣工時の写真 01,02。中央だけ左右に握り棒。金網は左右の縁だけ。
// 最下段前の石帯と踊り場は、丘の段板と同じ実寸の目地で割る。
import { objectFrame } from "./campus3dJoinery.js";
import { stacks as H } from "./campus3dLibraryGrid.js";
import { hillStair as stair,railBounds,railLevel } from "./campus3dLibraryHillPlan.js";
import { paint,PANEL,SATIN } from "./campus3dLibraryFinish.js";
import { nickel,glint } from "./campus3dLibraryDesks.js";

const {left,right,axis,low,high,rails,rise}=stair;
const stone=paint(0xaaa69f,PANEL),apron=paint(0xbeb5a6,PANEL);
const inside=paint(0x958e89,PANEL),light=paint(0xd9d8d1,PANEL);
const nose=paint(0x504f4c,PANEL),slot=paint(0x53514f,PANEL);
const grey=paint(0x848887,SATIN),iron=paint(0x55585a,SATIN);
const mat=[.612,.638,.621,58/255];
const stride=(axis[3]-axis[2])/stair.upper;
const second=axis[2]-stride,last=axis[3]-stride;

function tile(g,x,u,a,b,z,ink) {
  g.face([x,a,z],[u,a,z],[u,b,z],[x,b,z],g.up,ink);
}
function stairStones(g,treads) {
  const l=left-.049,r=right+.049;
  let bottom=low-.095;
  for(const [i,t] of treads.entries()){
    const a=axis[0]+t.s0,b=axis[0]+t.s1,z=t.top;
    // Pitched front arris, dark inset, light leading edge and
    // recessed joint between the back and the next riser.
    g.plane(l,r,a,bottom-.001,z-.036,inside);
    g.plane(l,r,a-.005,z-.036,z-.006,stone);
    g.face([l,a-.005,z-.006],[r,a-.005,z-.006],[r,a+.002,z],[l,a+.002,z],[0,-.707,.707],light);
    tile(g,l,r,a+.002,a+.032,z,stone);
    tile(g,l,r,a+.032,a+.065,z-.0011,nose);
    const far=i===treads.length-1;
    tile(g,l,r,a+.065,b-.008,z,stone);
    tile(g,l,r,b-.008,b,z,far?stone:slot);
    for(const [x,s] of [[l,-1],[r,1]]){
      g.face([x,a,z-.984],[x,b,z-.984],[x,b,z],[x,a,z],[s,0,0],inside);
    }
    if(far)g.face([l,b,z-.24],[r,b,z-.24],[r,b,z],[l,b,z],[0,1,0],inside);
    bottom=z;
  }
  const y=axis[0];
  tile(g,l,r,y-.953,y-.903,low+.008,slot);
  tile(g,l,r,y-.903,y-.004,low+.008,apron);
  tile(g,l,r,y-.004,y,low+.007,slot);
  // Stainless edge rods and longitudinal joints along the drain.
  for(let i=1;i<=3;i++)tile(g,l,r,y-.953+i*.012,y-.948+i*.012,low+.012,grey);
}

function railTop(y) {
  // The line touching the steps passes above the mean plane at their
  // fronts. Follow it across both changes in slope.
  if(y<axis[0])return low+rise;
  if(y<axis[1])return railLevel(y)+rise*(axis[1]-y)/(axis[1]-axis[0]);
  if(y<second)return stair.heights[1];
  return y<last?railLevel(y+stride):high;
}

const path=[railBounds[0],axis[0],axis[1],second,last,railBounds.at(-1)];
const grip=[.676,.891];

function railPost(g,x,sides,at,y,floor){
  const z=railTop(y),center=sides.length===2;
  const head=z+(center?.926:1.101);
  const v=at?.031:.016;
  g.box(x-v,x+v,y-v,y+v,floor-.022,head,grey);
  g.box(x-v-.001,x-v+.006,y-v-.001,y+v,floor+.027,head,glint);
  g.box(x-v-.029,x+v+.029,y-v-.021,y+v+.021,floor,floor+.016,iron);
  g.box(x-v-.022,x+v+.022,y-v-.017,y+v+.017,floor+.015,floor+.023,nickel);
  for(const s of sides){
    const u=x+s*.078;
    for(const h of grip){
      const end=z+h-.034;
      g.box(Math.min(x,u)-.002,Math.max(x,u)+.002,y-.008,y+.008,end-.008,end+.007,nickel);
      g.box(u-.007,u+.007,y-.008,y+.008,end,end+.021,grey);
    }
  }
}

function handrails(g,hz,treads) {
  for(const x of rails){
    const center=x===rails[1];
    const sides=center?[-1,1]:[x===left?1:-1];
    const stations=[path[0],axis[1]+.132,second-.024,path.at(-1)];
    for(const y of stations){
      const foot=y<axis[0]?low+.01:y>=last?high:stair.heights[1];
      railPost(g,x,sides,true,y,foot);
    }
    for(const i of [1,4,7,10,13,16,19,22,24,27,30,33,36,39]){
      const t=treads[i];
      if(t.flat)continue;
      const y=axis[0]+(t.s0+t.s1)*.5;
      railPost(g,x,sides,false,y,t.top);
    }
    for(let j=1;j<path.length;j++){
      const a=path[j-1],b=path[j],h=railTop(a),k=railTop(b);
      if(!center) {
        const stem=(y,z,offset)=>[x,y,z+offset];
        // A thin woven panel. Reuse the fine diamond-wire pass of
        // the light well in place of hundreds of hairline triangles.
        hz.quad([stem(a,h,.06),stem(b,k,.06),stem(b,k,1.073),stem(a,h,1.073)].map(g.pt),
          g.world([sides[0],0,0]),mat);
        g.tube(stem(a,h,.06),stem(b,k,.06),.011,grey,grey,5);
        g.tube(stem(a,h,1.089),stem(b,k,1.089),.02,nickel,glint,7);
      }
      for(const s of sides){
        const u=x+s*.078;
        for(const height of grip) {
          const p=[u,a,h+height],q=[u,b,k+height];
          g.tube(p,q,.0197,nickel,glint,9);
          g.tube([u,a,p[2]+.019],[u,b,q[2]+.019],.0028,glint,null,5);
          if(j===1)g.tube(p,[x,a,p[2]],.0195,nickel,null,8);
          if(j===path.length-1)g.tube(q,[x,b,q[2]],.0195,nickel,null,8);
        }
      }
    }
  }
}

export function gardenStair(m,haze,treads){
  const g=objectFrame(m,0,H.origin,H.angle);
  stairStones(g,treads);
  handrails(g,haze,treads);
}
