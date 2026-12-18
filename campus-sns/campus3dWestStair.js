// West 9, east side. IMG_1382.MOV 187.105, 189.073, 255.3–261.833.
// See docs/ookayama-openair/field-notes.md for the filtered laser
// returns and the discrepancy between the old stair and the survey.
import { toXY } from "./campusCoordinates.js";
import { westCrib } from "./campus3dWestCrib.js";

const stations=[57.254,61.349,62.431,66.371];
const levels=[23.904,25.989,25.989,28.055];
// 259.5 and 261.833 s. The pale tiled cheek runs past the final
// riser along a level bed. Its end is close to the end of the rail.
const cheek=[...stations,68.076];
const cheekLevels=[...levels,levels.at(-1)];
// Median elevations in centimetres above 23 m along the bank. One
// sample every metre north, 40 cm across. Exclude the upper rail and
// the tiled wall from the end samples.
const bank=[
  [492,422,337,265,176,109],
  [489,427,352,269,188,161],
  [492,475,362,298,208,175],
  [493,476,371,306,216,222],
  [505,492,411,364,274,275],
  [501,498,486,385,325,285],
  [505,513,518,430,370,335],
  [502,502,500,491,420,389],
  [503,502,502,500,494,428],
  [503,503,501,500,493,478],
  [504,504,504,506,505,501],
];

export function westStair(options){
  const {get,at,ll,place,patch}=options;
  const stair=get("w9-stair-se"),road=get("w9-g-road"),south=get("w9-g-1f");
  const wall=get("w9-crib-n"),pad=get("film-crib-base-n"),slope=get("w9-g-bank");
  if(stair?.type!=="stairs" || stair.width!==1.9 || stair.material!=="brick" ||
    stair.steps?.[0]!==13 || stair.steps[1] || stair.steps[2]!==13 || stair.fixedHeights || stair.walkTreads ||
    !at(stair.coords[0],50.697,-78.008) || !at(stair.coords[3],62.196,-78.041) ||
    road?.elev!==28.1 || road.coords.length!==14 || !at(road.coords[0],62.096,-79.17) ||
    !at(road.coords[1],62.112,-76.147) || south?.elev!==23.6 ||
    !at(south.coords[6],61.905,-76.749) || !at(south.coords[7],61.896,-79.398) ||
    wall?.height!==4.5 || !at(wall.coords[2],62.107,-76.101) ||
    slope?.width!==45 || !at(slope.coords[0],39.598,-77.674) ||
    !at(pad?.coords[3],62.101,-77.946) || pad.grade?.some(z=>z!==23.51))return;
  const blocks=Array.from({length:11},(_,i)=>get("film-crib-bay-n"+i));
  if(!blocks.every((f,i)=>f?.streetFixture==="retainingCells" && f.height===4.48 &&
    f.coords.length===4 && at((f.untrimmedCrib||f.coords)[0],33.638+2.588*i,-75.752-.009*i)))return;

  // Preserve the older stairs, planting and wall components as editable
  // source objects. Pull only their display profiles back from the stair.
  patch(road,{coords:[ll(66.371,-79.185),ll(66.371,-76.152),...road.coords.slice(2)]});
  // Match the notch on the lower terrace. Leaving its old corner at
  // 61.9 m creates an automatic 26.6 m high edge across the upper run.
  patch(south,{coords:[...south.coords.slice(0,6),ll(66.35,-76.765),ll(66.341,-79.414),
    ...south.coords.slice(8)]});
  patch(slope,{width:40.05,coords:[ll(37.13,-77.674),ll(37.135,-76.021)]});
  westCrib(options,wall,pad,blocks);

  // Match the facade without moving it. The old straight ramp used to
  // continue under the bank for more than six metres at its lower end.
  patch(stair,{width:1.43,material:"checker",walkTreads:true,westChecks:true,
    coords:stations.map(a=>ll(a,-78.481)),fixedHeights:levels,
    walls:false,rails:[]});
  const flank=(id,o,side,thickness)=>place({id,type:"wall",kind:"rail",
    name:side>0?"西9号館東階段の笠木付き側壁":"西9号館東階段の壁付け手すり",
    westStairSide:side,thickness,height:side>0?1.033:.827,
    coords:(side>0?cheek:stations).map(a=>ll(a,o))});
  flank("deck-lane-cheek",-77.624,1,.286);
  flank("deck-lane-handrail",-79.105,-1,.045);
  const bed=get("w9-hedge-stair-se");
  if(bed?.height===.9 && at(bed.coords[0],49.899,-76.655) && at(bed.coords[1],55.71,-76.675)){
    patch(bed,{coords:[ll(64.839,-77.036),ll(66.727,-77.206),ll(67.799,-77.329)],
      height:.52,thickness:.407,laneBed:"edge",rim:true});
  }
  place({id:"deck-lane-w9-foot",type:"surface",kind:"tile",paving:"stoneCourse",
    name:"西9号館の外階段の下の敷石",pavingBearing:7.9,
    coords:[[54.12,-77.94],[57.254,-77.94],[57.254,-79.25],[54.12,-79.97]].map(p=>ll(...p)),
    grade:[23.686,23.904,23.904,23.65],groundBlend:.25});
  // The measured grid runs out across the lane as the rail bends.
  // Trim the planting strip to the rail and resample its cross slope.
  const edge=[75.4,75.4,75.4,75.4,75.4,75.516,75.716,75.949,76.263,76.588,76.97];
  const pts=j=>bank.map((r,i)=>{
    const d=edge[i]+(77.4-edge[i])*j/(r.length-1);
    const u=Math.min(5,(d-75.4)/.4),k=Math.min(4,Math.floor(u));
    return [57+i,-d,23+.01*(r[k]+(u-k)*(r[k+1]-r[k]))];
  });
  for(let k=0;k<bank[0].length-1;k++){
    const all=pts(k).concat(pts(k+1).reverse());
    place({id:"deck-lane-w9-bank-"+k,type:"surface",kind:"soil",paving:"rootBed",
      name:"西9号館の外階段の法面",sections:true,groundBlend:.16,
      coords:all.map(([a,o])=>ll(a,o)),grade:all.map(p=>p[2])});
  }
}

const steel=[.71,.722,.727,1],mount=[.43,.441,.444,1];
const cap=[.866,.823,.748,1],rim=[.754,.716,.656,1],joint=[.401,.373,.334,1];
// 218.26, 227.513 and 257.1 show tile faces on the risers as well
// as the treads. Keep the dark joint just below the projecting nose.
export function checkRiser(m,a,b,top,low,k,palette){
  const ux=b[0]-a[0],uy=b[1]-a[1],w=Math.hypot(ux,uy);
  if(w<.05 || top-low<.045)return;
  const nx=uy/w,ny=-ux/w,n=Math.round(w/.15);
  const point=(t,d,h)=>[[a[0]+t*ux+d*nx,a[1]+t*uy+d*ny],h];
  const face=(l,r,d,z0,z1,c)=>m.quad([point(l,d,z0),point(r,d,z0),
    point(r,d,z1),point(l,d,z1)],[nx,ny,0],c);
  const {dark,pale,grout}=palette;
  face(0,1,.003,low,top,grout);
  for(let i=0;i<n;i++){
    const l=i/n+.003/w,r=(i+1)/n-.003/w;
    const col=(i+k)%2===0 ? pale : dark;
    face(l,r,.006,low+.008,top-.029,col);
    face(l,r,.013,top-.018,top+.002,dark);
    m.quad([point(l,.013,top+.002),point(r,.013,top+.002),
      point(r,-.023,top+.005),point(l,-.023,top+.005)],[0,0,1],dark);
  }
}

// Distinct rail and coping, following the real slope on either side.
// The horizontal part at the landing has its own brackets (257.1 s).
export function westStairSide(m,f,tube) {
  const [a,b]=[f.coords[0],f.coords.at(-1)].map(toXY);
  const len=Math.hypot(b[0]-a[0],b[1]-a[1]);
  const ux=(b[0]-a[0])/len,uy=(b[1]-a[1])/len;
  const at=(s,d,z)=>[[a[0]+ux*s+uy*d,a[1]+uy*s-ux*d],z];
  const normal=k=>[k*uy,-k*ux,0];
  const points=f.westStairSide>0?cheek:stations;
  for(let i=0;i<points.length-1;i++){
    const s=points[i]-points[0],end=points[i+1]-points[0];
    const grade=(cheekLevels[i+1]-cheekLevels[i])/(end-s);
    const foot=u=>cheekLevels[i]+grade*(u-s);
    if(f.westStairSide<0) {
      const railAt=u=>at(u,0,foot(u)+.831);
      tube(m,railAt(s),railAt(end),.023,steel,10);
      const n=i===1?2:4;
      for(let j=0;j<n;j++){
        const u=s+(end-s)*((j+.5)/n);
        const anchor=d=>at(u,d,foot(u)+.749);
        tube(m,anchor(-.026),anchor(.003),.009,mount,6);
        tube(m,anchor(-.162),anchor(-.026),.011,mount,6);
        tube(m,anchor(-.115),anchor(-.085),.036,mount,9);
        tube(m,anchor(0),railAt(u),.009,steel,6);
      }
      // Short returns meet the facade, including a level tail at the top.
      if(i!==1){
        const u=i===0?s:end,k=i===0?-1:1;
        const q=at(u+.425*k,0,foot(u)+.831);
        tube(m,railAt(u),q,.023,steel,10);
        tube(m,q,at(u+.425*k,-.16,foot(u)+.831),.022,steel,10);
      }
      continue;
    }
    const height=u=>foot(u)+.965;
    const wall=(l,r,d,k,z0,z1,col)=>m.quad([at(l,d,z0(l)),at(r,d,z0(r)),
      at(r,d,z1(r)),at(l,d,z1(l))],normal(k),col);
    for(const k of [-1,1]){
      const d=.143*k;
      wall(s,end,d,k,()=>23.46,height,joint);
      // Narrow horizontal tiles, staggered vertical joints. The last
      // course is cut off at the incline of the pale rounded coping.
      const lower=cheekLevels[i]-.36;
      for(let j=0;lower+j*.068<height(end);j++){
        const h=lower+j*.068;
        for(let start=s-(j%2)*.135;start<end;start+=.27){
          if(grade===0 && h>height(end))continue;
          const l=Math.max(s,start+.003,grade>0?s+(h-height(s))/grade:s),r=Math.min(end,start+.268);
          if(l+.005>=r)continue;
          const tone=.024*Math.sin(13*j+start*21);
          wall(l,r,d+k*.003,k,()=>h,u=>Math.min(h+.063,height(u)),
            [.805+tone,.768+tone,.701+tone,1]);
        }
      }
      if(k>0 && (i===0 || i===points.length-2)){
        const u=i===0?s:end,n=i===0?-1:1;
        m.quad([at(u,-.143,23.46),at(u,.143,23.46),at(u,.143,height(u)),at(u,-.143,height(u))],
          [n*ux,n*uy,0],rim);
      }
    }
    const n=Math.ceil((end-s)/.112);
    for(let j=0;j<n;j++){
      const l=s+(end-s)*j/n,r=s+(end-s)*(j+1)/n;
      const cross=(u,k)=>at(u,.154*Math.cos(k),height(u)+.086*Math.sin(k));
      for(let k=0;k<7;k++){
        const p=k*Math.PI/7,q=(k+1)*Math.PI/7;
        const draw=(u,v,col)=>m.quad([cross(u,p),cross(v,p),cross(v,q),cross(u,q)],null,col);
        draw(l,r-.004,k===0||k===6?rim:cap);
        draw(r-.004,r,joint);
      }
    }
  }
}
