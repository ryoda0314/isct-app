// Station details checked from the aisle in IMG_1009 at 76, 86, 95,
// 108–117 and 158–172 s. Model the thin printing in the local coordinate
// system of the curved column or the floor, including at a bend.
import { textCells } from "./campus3dSignText.js";
const colour=h=>[parseInt(h.slice(0,2),16)/255,parseInt(h.slice(2,4),16)/255,parseInt(h.slice(4,6),16)/255,.5];
const paper=colour("fffdf4"),orange=colour("d89051"),grey=colour("7f756a");
const ink=colour("293751"),red=colour("b74e59"),black=colour("3d3d3c");
const rotate=(x,y,cs,sn)=>[x*cs-y*sn,x*sn+y*cs];

function artwork(m,point,n){
  const quad=(r,col=paper,h=.003)=>m.quad(r.map(([x,y])=>point(x,y,h)),n,col);
  const box=(a,b,w,h,col,depth)=>quad([[a,b],[a+w,b],[a+w,b+h],[a,b+h]],col,depth);
  const line=(a,b,x,y,t,c=paper)=>{
    const s=t/(2*Math.hypot(x-a,y-b)),u=(y-b)*s,v=(a-x)*s;
    const count=Math.max(1,Math.ceil(Math.abs(x-a)/.062));
    for(let i=0;i<count;i++){
      const at=(j,d)=>[a+(x-a)*j/count+u*d,b+(y-b)*j/count+v*d];
      quad([at(i,1),at(i+1,1),at(i+1,-1),at(i,-1)],c);
    }
  };
  const arrow=(x,y,w)=>{
    line(x,y,x,y+w,w*.183);
    line(x-w*.453,y+w*.503,x,y+w,w*.177);
    line(x+w*.453,y+w*.503,x,y+w,w*.177);
  };
  const mark=(x,y,r)=>{
    const pt=(a,b)=>[x+r*a,y+r*b];
    const circle=(i,d)=>pt(Math.sin(i*Math.PI/14)*d,Math.cos(i*Math.PI/14)*d);
    for(let i=0;i<28;i++)quad([circle(i,.681),circle(i+1,.681),circle(i+1,1),circle(i,1)]);
    line(...pt(.39,-.526),...pt(1.06,-1.18),r*.318);
    const paths=[
      [[.9,.9],[.72,1],[.13,1],[0,.82],[.04,.58],[.76,.46],[.89,.19],[.7,0],[.14,0],[0,.15]],
      [[2.28,1],[1.45,1],[1.45,0],[2.28,0]],[[1.45,.52],[2.14,.52]],
      [[2.82,0],[3.198,1],[3.29,1],[3.67,0]],[[2.96,.41],[3.55,.41]],
      [[4.10,1],[5,1]],[[4.55,1],[4.55,0]]];
    const label=([a,b])=>pt((a-2.5)*.391,-1.949+b*.535);
    for(const path of paths)for(let i=1;i<path.length;i++)line(...label(path[i-1]),...label(path[i]),r*.080);
  };
  return {quad,box,line,arrow,mark};
}

export function columnGuide(m,center,z,diameter,rot,kind){
  const u=[Math.cos(rot),Math.sin(rot)],v=[-u[1],u[0]],r=diameter/2+.009;
  const face=([x,y])=>[center[0]+x*u[0]+y*v[0],center[1]+x*u[1]+y*v[1]];
  const point=(x,y,d)=>[face(rotate(r+d,0,Math.cos(x/r),Math.sin(x/r))),z+y];
  const {box,quad,line,arrow,mark}=artwork(m,point,[u[0],u[1],0]);
  if(kind==="hazard"){
    // Diagonal red/white band below the collar and an adjacent blue notice.
    const w=.141,y=2.18;
    for(let i=-5;i<5;i++){
      box(i*w,y,w,.517,paper,0);
      for(let j=-3;j<4;j++){
        const a=i*w,b=a+w;
        const f=x=>x*.68+(j+.8)*.23;
        const poly=[[a,0],[b,0],[b,.517],[a,.517]];
        // Clip each chevron to this narrow cylindrical segment.
        let p=poly;
        for(const [s,offset] of [[1,0],[-1,.103]]){
          const d=([x,z])=>s*(z-f(x)-offset);
          const out=[];
          p.forEach((a,k)=>{
            const b=p[(k+1)%p.length],aa=d(a),bb=d(b);
            if(aa>=0)out.push(a);
            if((aa<0)!==(bb<0))out.push(a.map((x,i)=>x+(b[i]-x)*aa/(aa-bb)));
          });
          p=out;
        }
        if(p.length===3)p.push(p[2]);
        if(p.length===4)quad(p.map(([x,h])=>[x,y+h]),red);
        if(p.length===5){
          const [a,b,c,d,e]=p.map(([x,h])=>[x,y+h]);
          quad([a,b,c,d],red);quad([d,e,a,a],red);
        }
      }
    }
    return;
  }
  const here=kind==="here";
  for(let j=-5;j<5;j++)box(j*.058,1.334,.0581,1.374,orange,0);
  if(!here)arrow(0,2.285,.32);
  else {
    line(-.164,2.419,.164,2.419,.058);
    line(.007,2.572,.164,2.419,.054);line(.007,2.267,.164,2.419,.054);
  }
  mark(0,2.061,.154);
  for(let j=-3;j<3;j++)box(j*.066,1.458,.0661,.132,paper,.002);
  const car=textCells("3号車",.081);
  if(car)for(const [x,y,w,h]of car.rects)box(x-car.w*.5,1.483+y,w,h,grey,.006);
}

export function reservedFloor(m,point,z,rot,boarding){
  const p=(x,y,h)=>{const [a,b]=rotate(x,y,Math.cos(rot),Math.sin(rot));
    return [[point[0]+a,point[1]+b],z+.007+h];};
  const {box,mark,arrow}=artwork(m,p,[0,0,1]);
  box(-.371,-.686,.742,1.372,orange,0);
  for(const x of [-.345,.339])box(x,-.667,.006,1.334,paper);
  for(const y of [-.661,.655])box(-.342,y,.684,.006,paper);
  arrow(0,.208,.321);
  mark(0,-.038,.18);
  if(boarding){
    const note=textCells("乗車位置",.105);
    if(note)for(const [x,y,w,h]of note.rects)box(x-note.w*.5,y-.579,w,h,paper,.003);
  }
}

// The wall across tracks 1 and 4 has tall, slightly reflective enamel
// panels. The dark overhead band continues out from the platform soffit.
// Restrict its underside to the intact station so the B1 cut stays open.
const panels=["c8c2b3","dad6ca","b4aa70","c4ba7c","ac7454","bbb7b0","cabf80","ccc8b9"].map(colour);
const base=colour("22232a"),rail=colour("4a4a50"),joint=colour("383840"),rim=colour("55545a");
const shade=(v,d)=>[Math.min(1,v[0]*d),Math.min(1,v[1]*d),Math.min(1,v[2]*d),.5];

export function tunnelPanels(m,pc,t,z0,z1,side,cut){
  const {a,b,s0,s1}=pc,L=Math.hypot(b[0]-a[0],b[1]-a[1]);
  if(L<.01)return;
  const ux=(b[0]-a[0])/L,uy=(b[1]-a[1])/L,nx=-uy*side,ny=ux*side;
  const at=(s,z,d)=>[[a[0]+(s-s0)*ux+nx*d,b[1]+(s-s1)*uy+ny*d],z0+z];
  const n=[nx,ny,0],down=[0,0,-1],depth=t*.5+.012;
  const surface=(x,X,y,Y,d,c,C=c)=>{
    Y=Math.min(Y,z1-z0);
    if(Y<=y)return;
    m.quadColors([at(x,y,d),at(X,y,d),at(X,Y,d),at(x,Y,d)],n,[c,c,C,C]);
  };
  const under=(lo,hi,y,col)=>m.quad([at(s0,y,lo),at(s1,y,lo),at(s1,y,hi),at(s0,y,hi)],down,col);
  const tile=1.985;
  for(let j=Math.floor(s0/tile);j<Math.ceil(s1/tile);j++){
    const a=Math.max(s0,tile*j+.008),b=Math.min(s1,tile*(j+1)-.008);
    if(b-a<.004)continue;
    const hi=panels[(j*11+4+side)%8],mid=panels[(j*13+7+side+(j%3))%8];
    surface(a,b,.48,2.119,depth,shade(mid,.48),shade(mid,.79));
    surface(a,b,2.127,4.296,depth,shade(mid,.826),shade(mid,.924));
    surface(a,b,4.307,4.649,depth,shade(hi,.924),shade(hi,1.07));
    surface(a,b,4.649,5.037,depth,shade(hi,1.07),shade(hi,.738));
  }
  if(cut || z1-z0<5.36)return;
  surface(s0,s1,5.04,5.71,depth+.019,base);
  surface(s0,s1,4.975,5.041,depth+.069,rim);
  under(depth,depth+.07,4.975,joint);
  const extent=3.446;
  under(depth+.019,extent,5.06,base);
  for(const d of [.51,.86,2.08,2.97]){
    surface(s0,s1,4.987,5.06,d,rail);
    under(d-.065,d,4.987,joint);
  }
  // Transverse seams and the return at the platform edge.
  const end=extent-.034;
  surface(s0,s1,4.431,5.068,end,joint,rail);
  surface(s0,s1,4.383,4.441,end+.019,base);
  under(end-.086,end+.019,4.384,rail);
}

// Slim casing for the shuttered kiosk, seen beyond the waiting room.
export function kioskFinish(m,r,z,depth){
  const [a,b,,d]=r,dx=b[0]-a[0],dy=b[1]-a[1],w=Math.hypot(dx,dy);
  const l=Math.hypot(d[0]-a[0],d[1]-a[1]);
  if(w<3.8 || l<2)return;
  const at=(x,y,h)=>[[a[0]+x*dx/w+(d[0]-a[0])*y/l,a[1]+x*dy/w+(d[1]-a[1])*y/l],z+h];
  const n=[dx/w,dy/w,0],panel=colour("a8a6a4"),bright=colour("d4d1ca");
  const front=(y,Y,h,H,c,k=0)=>m.quad([at(w+k,y,h),at(w+k,Y,h),at(w+k,Y,H),at(w+k,y,H)],n,c);
  front(.066,l-.066,.041,depth-.032,panel,.012);
  front(.113,l-.113,.711,depth-.459,grey,.015);
  for(let i=0;i<28;i++){
    const h=.717+i*.04;
    front(.122,l-.122,h,h+.036,bright,.018);
  }
  front(.09,l-.09,.659,.709,black,.036);
  front(.273,l-.273,depth-.403,depth-.063,red,.024);
  const letters=textCells("toks",.267,{b:800});
  if(letters)for(const [x,y,width,h] of letters.rects){
    const u=(l-letters.w)*.5+x,z=depth-.36+y;
    front(u,u+width,z,z+h,paper,.034);
  }
  front(.27,l-.27,depth-.071,depth-.047,paper,.029);
  for(let i=0;i<4;i++){
    const y=.132+i*.489;
    front(y,y+.47,.035,.582,bright,.028);
    front(y+.044,y+.41,.423,.503,black,.041);
    front(y+.171,y+.308,.256,.292,ink,.043);
  }
  front(0,l,.01,.058,grey,.045);
  const side=(x,X,h,H,col,d)=>m.quad([at(x,-d,h),at(X,-d,h),at(X,-d,H),at(x,-d,H)],
    [n[1],-n[0],0],col);
  side(.018,w-.018,.015,depth-.035,bright,.012);
  side(.006,w,.008,.098,black,.026);
  side(.024,w-.024,depth-.383,depth-.35,panel,.026);
  for(let i=0;i<=5;i++)side(.034+i*(w-.084)/5,.045+i*(w-.084)/5,.097,depth-.391,grey,.018);
}
