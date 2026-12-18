// West loggia. The point cloud length (42 m) includes two blind ends.
// JSME p.8, CAD x=484..512 in the 8x crop described in class-observations:
// the nine arch centres fall on the same axes as the B66 gallery doors.
export const diningPitch=4.02;
export const diningBay=n=>-29.50+(n-5)*diningPitch; // 1..9 from the south
const radius=1.51, spring=-1.105;
const axis=i=>21+(i-5)*diningPitch;
const arc=(mid,j,offset=0)=>[
  mid+radius*Math.sin(j*Math.PI/24),spring+radius*Math.cos(j*Math.PI/24)+offset
];

// Rebuild the arch on both sides of each stone pier. A single face per
// pier also supplies panelSlices() with its physical walking boundary.
function cutStone(i,at) {
  const a=i===0?0:axis(i)+radius;
  const b=i===9?42:axis(i+1)-radius;
  const points=[[a,-6.87],[b,-6.87]];
  if(i<9)for(let j=-12;j<=0;j++)points.push(arc(axis(i+1),j));
  points.push([i<9?axis(i+1):b,.77],[i?axis(i):a,.77]);
  if(i)for(let j=0;j<=12;j++)points.push(arc(axis(i),j));
  return {coords:points.map(([t])=>at(.4,t)),zs:points.map(p=>p[1]),kind:"ashlar",thickness:.80};
}

// IMG_1381.MOV 321.63-345.40 s. South shutter, two infills behind the
// awning, unmarked door, then five openings labelled 第2食堂. The window
// panels use the platform datum, about 4.48 m below the stonework datum.
function sash(f,n,at) {
  const mid=axis(n), coords=f.coords, offset=4.48, bottom=1.15, h=spring+offset;
  const pos=(x,depth=.742)=>at(depth,mid+x);
  const members=[],panels=[];
  function panel(points,kind,depth=.742,thickness=.026) {
    panels.push({coords:points.map(([x])=>pos(x,depth)),zs:points.map(p=>p[1]),kind,thickness});
  }
  function line(x,z,X,Z,size=.043,kind="dark",depth=.741) {
    members.push({coords:[pos(x,depth),pos(X,depth)],zs:[z,Z],size,kind});
  }
  const round=Array.from({length:25},(_,i)=>arc(0,12-i,offset));
  const outline=[[-radius,bottom],[radius,bottom],...round];
  if(n<4) {
    panel(outline,n===1?"steel":"brick");
    if(n===1){
      for(let z=bottom+.074;z<h;z+=.084)line(-radius,z,radius,z,.014,"dark",.725);
      line(-radius,h,radius,h,.09);
    } else {
      for(const sign of [-1,1])line(sign*.75,bottom,sign*.75,h+1.30,.017,"dark",.72);
      // Black reveal and sleeve at the circular fan opening above the awning.
      for(let j=0;j<16;j++) {
        const a=j*Math.PI/8,b=a+Math.PI/8;
        line(.132*Math.sin(a),h+.93+.132*Math.cos(a),.132*Math.sin(b),h+.93+.132*Math.cos(b),.044,"dark",.718);
        line(0,h+.93,.113*Math.sin(a),h+.93+.113*Math.cos(a),.056,"dark",.717);
      }
    }
  } else {
    const door=n===4||n===5||n===8;
    // 441.95–442.91 s, the leaf next to the return hatch opens onto
    // the terrace. Only the fanlight and two sidelights stay fixed.
    if(n===4){
      panel(round,"timber");
      for(const sign of [-1,1]){
        const a=sign*radius*2/3,b=sign*radius;
        panel([[a,bottom],[b,bottom],[b,h],[a,h]],"glass");
      }
    } else panel(outline,"glass");
    // Five mullions, continuous through the round head. Doors have a
    // thicker central meeting stile, kick plates and handles below it.
    for(let j=-2;j<=2;j++){
      const x=j*radius/3,top=h+Math.sqrt(radius*radius-x*x);
      line(x,n===4&&Math.abs(j)<2?h:bottom,x,top-.006,door&&j%2===0?.078:j===0?.058:.037);
    }
    line(-radius,h,radius,h,.071);
    for(const z of [bottom+.457,bottom+1.105]){
      if(n===4)for(const sign of [-1,1])line(sign*radius,z,sign*radius*2/3,z,.041);
      else line(-radius,z,radius,z,.041);
    }
    for(let j=-3;j<3;j++) {
      if(n===4 && j>=-2 && j<2)continue;
      const a=j*radius/3,b=(j+1)*radius/3;
      const plinth=door&&j>=-2&&j<2?.13:.455;
      panel([[a,bottom],[b,bottom],[b,bottom+plinth],[a,bottom+plinth]],"steel",.713);
    }
    if(door && n!==4){
      for(const i of [-1,1]){
        line(i*.086,bottom+.836,i*.086,bottom+1.168,.034,"steel",.672);
        for(const z of [.838,1.165]) line(i*.086,bottom+z,i*.086,bottom+z+.03,.056,"dark",.699);
      }
    }
  }
  // The tiny support used by the editor stays directly under its window.
  const foot=[[-.026,-.05],[.026,-.05],[.026,.05],[-.026,.05]].map(([x,y])=>pos(y+(n===4?1.31:0),.742+x));
  return {...f,coords:coords.length===4?foot:coords,panels,members,loggiaBay:n};
}

export function diningLoggia(features,toXY,toLngLat){
  const wall=features.find(f=>f.id==="hon-west-loggia");
  if(!wall || wall.surveyedLoggia || wall.coords?.length!==4 || wall.panels?.length!==12)return features;
  const windows=features.filter(f=>/^hon-v-warch-[1-9]$/.test(f.id));
  if(windows.length!==9 || windows.some(f=>f.panels?.length!==1))return features;
  const [a,b,,e]=wall.coords.map(toXY);
  const using=([x,y])=>[x-a[0],y-a[1]];
  const u=using(b),v=using(e);
  if(Math.abs(Math.hypot(...v)-42)>.15 || Math.abs(Math.hypot(...u)-6)>.1)return features;
  const at=(s,t)=>toLngLat([a[0]+s*u[0]/6+t*v[0]/42,a[1]+s*u[1]/6+t*v[1]/42]);
  const piers=Array.from({length:10},(_,i)=>cutStone(i,at));
  const panels=[...piers,...wall.panels.slice(10)];
  const result=features.map(f=>f===wall?{...f,panels,surveyedLoggia:true}:
    /^hon-v-warch-[1-9]$/.test(f.id)?sash(f,Number(f.id.at(-1)),at):f);
  return westLanding(result,at);
}

// IMG_1381.MOV 320.80, 322.01, 347.81 and 348.74 s. The curb under
// the stairs is continuous with the approach. Five straight risers to
// the north. Six to the south, each returning around the corner.
function westLanding(features,at){
  const plat=features.find(f=>f.id==="hon-v-wplat");
  const canopy=features.find(f=>f.id==="hon-v-awning");
  const stairs=features.filter(f=>/^hon-v-wstep-[ns][1-5]$/.test(f.id));
  const cabinets=features.filter(f=>/^hon-v-vend-[1-6]$/.test(f.id));
  if(!plat || !canopy || stairs.length!==10 || cabinets.length!==6 ||
     features.some(f=>f.id==="hon-v-wstep-s6" || f.id==="hon-v-vend-7"))return features;
  const point=(s,t)=>at(s+31.45,t+50.5);
  // Use the shared 29.60 m road plane. The raw platform was 1.15 m
  // above a 29.40 m DEM sample which is itself under this new curb.
  const groundRef=point(-35.41,-30);
  const rect=(x,y,X,Y)=>[point(x,y),point(X,y),point(X,Y),point(x,Y)];
  const replace=new Map();
  const more=[];
  for(const side of ["s","n"]){
    const north=side==="n",count=north?5:6;
    for(let i=1;i<=count;i++){
      const r=.95*i/count;
      const x=-34.65+(north?.423:.354)*(i-1);
      const y=north?-15.613:-50.264+.354*(i-1);
      const id="hon-v-wstep-"+side+i;
      const f={...stairs.find(p=>p.id===id),id,type:"building",height:r,groundRef,
        name:"本館西側の"+(north?"北":"南")+"石段 "+i+"段目",material:"granite",
        coords:rect(x,y,-30.694,north?-9.007:-43.386),landingRise:.95/count};
      if(i>5)more.push(f);
      else replace.set(id,f);
    }
  }
  // The raw DEM dips 35 cm short of the measured 29.60 m road in
  // front of both bottom treads. Carry the paving to the foot of the steps.
  more.push({type:"terrace",id:"hon-v-walk-apron",elev:29.60,side:1,
    name:"本館西の石段前",coords:rect(-36.038,-50.31,-33.97,-9.003)});
  // 325.75 and 328.32. Three blue cabinets, a ticket machine, three
  // white machines and one narrow stocked cabinet beside the doorway.
  // None of them stands in front of the shutter or on the steps.
  const widths=[1.057,1.039,1.024,.848,1.063,.92,.926,.813];
  let t=-43.324;
  for(let i=0;i<widths.length;i++){
    const id="hon-v-vend-"+(i+1),end=t+widths[i];
    const unit={id,type:"building",name:"本館西のひさし下 "+(i+1),height:2.78,
      groundRef,coords:rect(-32.199,t,-31.498,end),material:i<3?"blue":"glazed",diningVendor:i+1};
    if(i>=6)more.push(unit);
    else replace.set(id,unit);
    t=end+.031;
  }
  const a=-43.394,b=-35.287;
  more.push({type:"building",id:"hon-v-awning-north",name:"本館西のひさし北端の柱",
    material:"steel",groundRef,coords:rect(-33.102,b-.074,-33.028,b),height:3.116});
  replace.set(canopy.id,{...canopy,groundRef,coords:rect(-33.102,a,-33.028,a+.077),
    height:3.116,panels:[
      {kind:"red",coords:[point(-31.45,a),point(-31.45,b),point(-33.11,b),point(-33.11,a)],zs:[3.298,3.298,3.127,3.127],thickness:.051},
      {kind:"red",coords:[point(-33.11,a),point(-33.11,b),point(-33.11,b),point(-33.11,a)],zs:[2.998,2.998,3.164,3.164],thickness:.046}],
    members:[]});
  replace.set(plat.id,{...plat,groundRef,height:.95,diningPlinth:true});
  const lower=p=>({...p,zs:p.zs.map(z=>z-.20)});
  for(const f of features)if(f.loggiaBay)
    replace.set(f.id,{...f,groundRef,height:.95,members:f.members.map(lower),panels:f.panels.map(lower)});
  return features.map(f=>replace.get(f.id) || f).concat(more);
}
