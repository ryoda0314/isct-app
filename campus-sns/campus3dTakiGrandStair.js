// The long skew flight shared by the event space and the light court.
// The same section is sampled in plan, at the feet and at every nosing.
import { plazaSpace, plazaXY, paint, ALLOY, PERFORATED } from "./campus3dTakiSpace.js";
import { wallFrame } from "./campus3dEnvelope.js";
import { guardPanel } from "./campus3dTakiStairs.js";
import { lowerX, midStart, midEnd, upperX, streetX, glassLine, eventLine, backWall } from "./campus3dTakiWellPlan.js";

const oak=[0xe7d6b9,0xe3cfb0,0xdfcbab,0xe6d2b7,0xe3d1b5].map(c=>paint(c,56));
const face=paint(0xdac8ac,57),acoustic=paint(0xdbc9af,PERFORATED);
const vinyl=paint(0xe5e4dd),powder=paint(0xf8f8f4),lacquer=paint(0xd6d4ce);
const inox=paint(0x989797,ALLOY),brite=paint(0xc5c4bf,ALLOY),edging=paint(0x625f58,ALLOY);
const stud=paint(0xe6d9bf,PERFORATED),studOutside=paint(0xafa899,PERFORATED);
const interval=[.218,.327],slope=9.2/11.37;
const edgeN=[slope/Math.hypot(slope,1),-1/Math.hypot(slope,1),0];

// Separate high-contrast studs on the nosing side of each landing.
// The disks are integrated analytically in the material to avoid moiré.
function strip(g,x,z,inside){
  const a=x+interval[0], b=a+interval[1];
  const y=p=>inside?eventLine(p)+.176:glassLine(p)+.183;
  const v=p=>inside?glassLine(p)-.197:backWall(p)-.159;
  if(v(b)>y(b))g.face([a,y(a),z],[b,y(b),z],[b,v(b),z],[a,v(a),z],g.up,inside?stud:studOutside);
}

export function stairRailPoints(){
  return [[lowerX,midStart],[midEnd,upperX]].map(([a,b])=>{
    const l=(b-a)/11;
    return [a+l*1.325,a+l*4.29,a+l*7.27,a+l*10.32].map(x=>[x,glassLine(x)-2.09]);
  });
}

// An upright strip of folded white steel across the two flights by
// the glass (IMG_1462, 166.5, 171.9, 176.5 and 181.2). Gap at the landing.
function whiteRail(g,G,cut) {
  for(const [i,points] of stairRailPoints().entries()){
    const [x,y]=points[0],[a,b]=points.at(-1);
    const rail=wallFrame(g.m,plazaXY(x,y),plazaXY(a,b),-1,G.zA);
    const h=G.R*.5*i, high=Math.min(cut-G.zA,h+G.riser*11+.852);
    const low=h+G.riser*2+.852;
    if(low>high)continue;
    const pitch=(h+G.riser*11+.852-low)/rail.length;
    rail.brace(-.014,low-.014*pitch,(high-low)/pitch+.014,high+.014*pitch,0,.045,.033,powder);
    for(const [j,[p,q]] of points.entries()){
      const s=Math.hypot(p-x,q-y),z=h+(j*3+2)*G.riser;
      if(z>=high)continue;
      rail.band(s-.014,s+.014,z,z+.023,-.035,.035,inox);
      rail.band(s-.011,s+.011,z+.007,Math.min(high,low+s*pitch),-.018,.018,powder);
    }
  }
}

function metal(g,x,z){
  const t=eventLine(x)+.031,b=glassLine(x)-.035;
  g.box(x-.003,x+.031,t,b,z-.015,z+.002,inox);
  g.box(x-.004,x+.002,t,b,z-.007,z+.001,brite);
  g.box(x+.023,x+.028,t,b,z+.002,z+.003,edging);
}

// Acoustic perforations stop before the regular stair lane by the glass.
// The visible face is in runs of alternating lengths. Do not break the
// top into independent boxes, which leave a saw-edge along the raking wall.
function tread(g,i,x,b,z,h){
  const y=u=>eventLine(u)+.008,v=u=>glassLine(u)-.008;
  const side=paint(0xf0eee9);
  g.face([x,y(x),.002],[b,y(b),.002],[b,y(b),z],[x,y(x),z],edgeN,side);
  g.face([b,v(b),.002],[x,v(x),.002],[x,v(x),z],[b,v(b),z],[.643,-.765,0],vinyl);
  const lo=y(x),hi=v(x),end=hi-2.31;
  const riser=(l,r,c)=>g.face([x,l,z-h],[x,l,z],[x,r,z],[x,r,z-h],[-1,0,0],c);
  riser(lo,lo+.06,vinyl);
  riser(lo+.06,end,acoustic);
  riser(end,hi,face);
  for(let t=lo+.26+(i%2)*1.37;t<end;t+=2.669)g.box(x-.002,x,t-.002,t+.002,z-h,z-.014,edging);
  metal(g,x,z);
  if(i===23)return;
  // Both plan edges are linear. Slice the oak along A to maintain the
  // same joints across the long tread even at the oblique boundaries.
  const n=i===11?10:2;
  for(let k=0;k<n;k++){
    const u=x+(b-x)*k/n,vv=x+(b-x)*(k+1)/n;
    g.face([u,y(u),z],[vv,y(vv),z],[vv,v(vv),z],[u,v(u),z],g.up,oak[(i*7+3*k)%oak.length]);
    if(k)g.face([u-.001,y(u),z+.0006],[u+.001,y(u),z+.0006],[u+.001,v(u),z+.0006],[u-.001,v(u),z+.0006],g.up,face);
  }
}

export function grandStair(M,G,cut){
  const {zA,profile,riser:dh}=G;
  const g=plazaSpace(M.m,zA);
  const top=Math.min(24,Math.floor((cut-zA+.00001)/dh));
  for(let i=0;i<top;i++){
    const x=lowerX+profile.edge(i),b=lowerX+profile.edge(Math.min(i+1,23));
    tread(g,i,x,b,(i+1)*dh,dh);
  }
  if(top>=12)strip(g,midStart,G.R*.5+.003,true);
  if(top>=24)strip(g,upperX,G.R+.004,true);
  whiteRail(g,G,cut);
  for(const [a,b,h,k] of [[0,11,1,12],[11,12,12,12],[12,23,13,24]]){
    if(top<=a)continue;
    const x=lowerX+profile.edge(a),r=lowerX+profile.edge(Math.min(b,top));
    const y=t=>eventLine(t)+.017;
    const z=zA+dh*h,up=zA+dh*Math.min(k,top+1);
    const outward=g.world(edgeN).map(v=>-v);
    guardPanel(M,plazaXY(x,y(x)),plazaXY(r,y(r)),z,up,outward,{apron:-.142,ha:1.11,hb:1.11});
  }
}

// The outdoor handrail is fixed directly to the retaining wall. Its
// bends sit over the edges of the landings as seen from above in
// IMG_0406 154.94 and 156.26. The anchors return into the plaster.
// The outdoor treads are actual terrace geometry with their own light.
export function outdoorRail(m,sl) {
  const g=plazaSpace(m,0),steel=paint(0x878681,63),pin=paint(0x66645f,63);
  const e=sl.prof.e.slice(1),s=sl.prof.s.slice(1).map(d=>d-sl.prof.s[1]);
  const y=x=>backWall(x)-.141;
  const at=(i,t)=>{
    const x=streetX-(s[i]+(s[i+1]-s[i])*t);
    return [x,y(x),e[i]+(e[i+1]-e[i])*t+.889];
  };
  let prev;
  for(let i=0;i<s.length-1;i++){
    const p=at(i,i===0?.061:0),q=at(i,1);
    const n=Math.ceil(Math.hypot(q[0]-p[0],q[1]-p[1])/1.27);
    g.tube(p,q,.022,steel,steel,11);
    if(prev)g.tube([p[0],p[1],p[2]-.018],[p[0],p[1],p[2]+.018],.022,steel,steel,9);
    for(let k=0;k<n;k++){
      const [x,b,z]=at(i,(k+(i===0?.85:.27))/n);
      g.tube([x,b,z-.055],[x,b,z-.014],.007,pin);
      g.tube([x,b,z-.055],[x-.082,b+.17,z-.055],.009,pin);
      g.tube([x-.053,b+.11,z-.055],[x-.072,b+.15,z-.055],.029,steel,pin,9);
    }
    prev=q;
  }
  // IMG_0382 36.40: the high end returns into the end fence post.
  const [x,b,h]=at(0,.061),a=27.116,c=62.212;
  g.box(a-.03,a+.03,c-.03,c+.03,e[0]-.049,e[0]+1.104,steel);
  for(const z of [.063,.57,1.077])g.tube([a,c,e[0]+z],[26.633,62.701,e[0]+z],.012,steel);
  g.tube([x,b,h-.021],[x-.042,b+.077,h-.059],.017,pin);
  g.tube([x-.042,b+.077,h-.059],[a,c,h-.059],.016,steel,pin);
  const marker=g.at(27.298,62.215,e[0]);
  marker.tube([0,0,-.034],[0,0,.202],.052,steel,pin,12);
  marker.tube([0,0,.209],[0,0,.347],.051,powder,powder,12);
  const paving=g.at(streetX,58.622,e[0]);
  paving.box(-.003,.095,-.033,3.355,.001,.013,steel);
  for(let i=0;i<10;i++){
    const y=.095+.301*i;
    paving.box(.226,.524,y,y+.298,.001,.014,paint(0xe7d588,63));
  }
  strip(g,upperX,e[1]+.005,false);
  strip(g,midStart,e[3]+.005,false);
}
