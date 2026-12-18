// Short shoots leaning out over the north end of the parking strip.
// IMG_0728.MOV 100.397–101.246 s. Tips resolved across the pan are in
// the store grid, relative to the soil. The sheltered lower shoots,
// leaf curvature and the sides hidden by the wall are interpolated.
import { storeXY,storeLL } from "./campus3dSouthStorePlan.js";

const green=[.514,.621,.265],yellow=[.788,.802,.37],light=[.821,.876,.637];
const soft=[.748,.822,.522],silver=[.71,.784,.597],dark=[.305,.395,.195];
const sage=[.49,.58,.461],forest=[.351,.464,.286];
const scale=(a,b)=>a.map(x=>x*b);
const sub=(a,b)=>a.map((x,i)=>x-b[i]);
const move=(a,b,t)=>a.map((x,i)=>x+b[i]*t);
const up=[0,0,1];

// Form two bent sides and a raised, tapering vein. Normals follow
// the arch down to the edges. Both faces share the same wind phase.
function blade(m,root,tip,w,tint,roll,parts,fine){
  const {unit,cross}=parts;
  const d=sub(tip,root),axis=unit(d);
  const across=unit(cross(up,axis)),lift=cross(axis,across);
  const side=move(scale(across,Math.cos(roll)),lift,Math.sin(roll));
  const normal=cross(axis,side);
  const vertex=([p,n,c,u])=>{
    // Transverse and longitudinal positions in the spare shade/alpha
    // channels of this plant part, for the near-field veins.
    m.part(parts.part.veined,u);
    m.vert(p,p[2],n,c);
  };
  const shape=fine?[.004,.218,.463,.651,.792,.908,.977,.994,1,.978,.932,.838,.713,.574,.413,.208,.006]:
    [.004,.479,.766,.933,1,.916,.758,.441,.006];
  const twist=(root[0]*17+tip[1]*7)%6.28;
  const exposure=tint===sage||tint===forest||tint===dark ? .912:1.068;
  let last;
  for(let i=0;i<shape.length;i++){
    const t=i/(shape.length-1),arc=4*t*(1-t);
    const h=w*(.353*arc-.063*Math.sin(2*Math.PI*t));
    const bend=move(move(root,d,t),normal,h);
    const center=move(bend,side,w*arc*.092*Math.sin(twist+.933*t));
    const width=w*shape[i]*(1+.021*Math.sin(i*2.96));
    const n=unit(move(normal,axis,.43*(2*t-1)));
    const sample=(x,k)=>{
      const p=move(move(center,side,x*width),normal,-Math.abs(x)*width*
        (.151+.043*Math.sin(i*1.74+x*2.2)+x*(.078*Math.cos(twist+t*4.26))));
      const g=unit(move(move(n,side,x*.342),axis,.083*Math.sin(i*2.6+x)));
      return [p,g,[...scale(tint,exposure*k*(.835+.124*t+.061*arc)),t],x*.5+.5];
    };
    const section=[sample(-1,.963+.061*Math.sin(i*2.33)),sample(0,1.06),
      sample(1,1+.058*Math.cos(i*1.96))];
    if(last)for(let j=0;j<2;j++){
      vertex(last[j]);vertex(section[j]);vertex(section[j+1]);
      vertex(section[j+1]);vertex(last[j+1]);vertex(last[j]);
    }
    last=section;
  }
}

export function courtShoots(m,groundAt,rnd,parts){
  const soil=groundAt(storeLL(72.39,-150.703));
  if(!Number.isFinite(soil))return;
  const base=m.base;
  m.base=soil;
  const point=([s,t,z])=>[...storeXY(s,t),soil+z+.008];
  const arm=(path,r0,r1,tint)=>{
    m.part(parts.part.branch);
    const r=path.map((_,i)=>r0+(r1-r0)*i/(path.length-1));
    parts.bough(m,path.map(point),r,[...tint,1],6);
  };
  const leaves=(bud,items,fine=true)=>{
    const root=point(bud);
    for(const [x,y,z,w,col,twist] of items)
      blade(m,root,point([x,y,z]),w,col,twist,parts,fine);
  };
  const wood=[.546,.439,.269],twig=[.739,.672,.416],shoot=[.594,.656,.29];
  const joint=[72.506,-150.96,1.02],fork=[72.577,-150.921,1.104];
  const lower=[72.846,-150.897,1.058],end=[72.838,-150.897,1.151];
  const mid=[72.671,-150.875,1.136],high=[72.618,-150.924,1.222];
  arm([[72.062,-151.378,.03],[72.192,-151.246,.473],[72.373,-151.078,.87],joint,fork],
    .024,.007,wood);
  arm([fork,[72.691,-150.91,1.086],[72.801,-150.898,1.123],end],.007,.0037,twig);
  arm([fork,[72.637,-150.912,1.113],mid],.005,.003,shoot);
  arm([end,lower],.0045,.003,shoot);
  arm([joint,[72.579,-150.949,1.143],high],.005,.0038,twig);
  leaves(end,[
    [72.943,-150.944,1.184,.027,light,-.53],
    [72.834,-150.999,1.172,.035,soft,.148],
    [72.868,-150.814,1.065,.034,soft,-.387],
    [72.919,-150.884,1.075,.03,yellow,-.164],
    [72.705,-150.932,1.112,.05,soft,1.282]
  ]);
  leaves(lower,[
    [72.923,-150.842,1.068,.046,soft,.682],
    [72.939,-150.876,1.035,.043,soft,-1.218],
    [72.866,-150.937,.965,.03,yellow,.418],
    [72.823,-150.869,1.122,.035,green,.043],
    [72.785,-150.926,1.053,.038,green,.225]
  ]);
  leaves(mid,[
    [72.795,-150.922,1.072,.049,light,-.779],
    [72.729,-150.913,1.199,.051,soft,-.712],
    [72.595,-150.872,1.162,.042,yellow,-1.007],
    [72.607,-150.798,1.105,.032,soft,-.141],
    [72.693,-150.806,1.105,.038,soft,-.176],
    [72.662,-151.023,1.091,.066,green,1]
  ]);
  leaves([72.67,-150.908,1.086],[
    [72.748,-151.01,.913,.067,green,1.218],[72.57,-150.948,.982,.042,green,1.38]
  ]);
  leaves(high,[
    [72.718,-150.962,1.297,.039,light,-.568],
    [72.777,-150.904,1.215,.037,silver,-.618],
    [72.649,-150.814,1.201,.04,soft,-.618],
    [72.532,-150.952,1.22,.05,soft,-.96],
    [72.689,-151.004,1.304,.044,yellow,-.138],
    [72.583,-150.918,1.278,.037,silver,-.722]
  ]);
  const root=[72.206,-150.766,.892],near=[72.365,-150.55,1.231];
  const broad=[72.286,-150.439,1.287],upper=[72.274,-150.609,1.377];
  const head=[72.341,-150.677,1.487];
  arm([[72.04,-151.19,.1],[72.147,-150.931,.54],root,near],.022,.007,wood);
  arm([near,[72.35,-150.479,1.263],broad],.006,.004,shoot);
  arm([root,[72.212,-150.695,1.258],upper,head],.014,.006,shoot);
  leaves(near,[
    [72.542,-150.851,1.226,.077,sage,.262],
    [72.481,-150.565,1.214,.064,sage,.874],
    [72.327,-150.63,1.103,.056,dark,-.627],
    [72.425,-150.661,1.208,.048,forest,-.893],
    [72.237,-150.546,1.257,.077,dark,.769]
  ]);
  leaves(broad,[
    [72.371,-150.436,1.373,.066,silver,-.673],
    [72.336,-150.372,1.298,.063,sage,-.27],
    [72.241,-150.399,1.159,.059,green,.076]
  ]);
  leaves(upper,[
    [72.396,-150.689,1.387,.062,green,-.669],
    [72.345,-150.571,1.355,.063,green,-1.112],
    [72.195,-150.592,1.31,.071,dark,.76]
  ]);
  leaves(head,[
    [72.449,-150.688,1.556,.047,silver,-.463],
    [72.356,-150.58,1.427,.024,soft,-1.437],
    [72.365,-150.753,1.6,.052,soft,1.437],
    [72.258,-150.603,1.602,.043,green,-1.045],
    [72.239,-150.68,1.444,.077,green,1.055]
  ]);
  // Darker secondary stems terminate inside the clipped shrubs below.
  for(let i=0;i<8;i++){
    const a=i*2.399;
    const tip=[72.282+.28*Math.cos(a),-150.957+.23*Math.sin(a),.85+.269*rnd()];
    arm([i%2?joint:root,tip],.005,.0027,wood);
    const leavesAt=[];
    for(let j=0;j<4;j++){
      const t=a+j*1.54,reach=.085+.073*rnd();
      leavesAt.push([tip[0]+reach*Math.cos(t),tip[1]+reach*Math.sin(t),
        tip[2]+.074*rnd()-.035,.03+.023*rnd(),j%2?dark:green,.63*(rnd()-.5)]);
    }
    leaves(tip,leavesAt,false);
  }
  m.base=base;
}
