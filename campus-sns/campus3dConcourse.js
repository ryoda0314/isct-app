// Station concourse. The two sides of the ticket gates share a ceiling
// and a floor grid. Build one light map from the surveyed footprints, so
// passing through a gate does not change the highlights or the shadows.
export const isConcourse = f => (f.id==="stn1fp-paid" || f.id==="stn1fu-free") &&
  f.finish==="stationHallTile" && f.ceiling?.kind==="plain";

export function concourseLightPlan(floors,z,project,unit) {
  const lamps=[],occluders=[],points=[];
  const platform=!!floors[0]?.platformLights;
  let ceiling=0,sum=0;
  for (const f of floors) {
    points.push(...f.coords.map(project));
    ceiling=Math.max(ceiling,f.ceiling.z);
    for (const it of f.items||[]) {
      if ((it.kind==="light" || it.kind==="dlight") && it.z0>2) {
        lamps.push(it.coords.map(project));
        sum+=it.z0;
      } else if (it.z0<.2 && it.z1>.31 && it.coords.length>2) {
        let r=it.coords.map(project);
        if (platform && it.kind==="column" && r.length===4) {
          const [x,y]=[(r[0][0]+r[2][0])/2,(r[0][1]+r[2][1])/2];
          const rad=Math.hypot(r[0][0]-r[1][0],r[0][1]-r[1][1])/2;
          r=Array.from({length:16},(_,i)=>[x+rad*Math.cos(i*Math.PI/8),y+rad*Math.sin(i*Math.PI/8)]);
        }
        occluders.push({r,closed:true});
      }
    }
    for(const w of f.walls||[]) {
      if(w.z0>.1 || w.h<.22 || w.kind==="curtain")continue;
      occluders.push({r:w.coords.map(project)});
    }
  }
  if(!lamps.length || !points.length)return null;
  const x=Math.min(...points.map(p=>p[0])),y=Math.min(...points.map(p=>p[1]));
  const w=Math.max(...points.map(p=>p[0]))-x, h=Math.max(...points.map(p=>p[1]))-y;
  const span=Math.max(w,h)+4*unit;
  return {
    hall:true,platform,unit,x:x-(span-w)/2,y:y-(span-h)/2,span,z,ceiling,
    // The station is long and narrow. Do not activate its lighting while
    // walking at the same height elsewhere on campus.
    limits:platform?[x,y,x+w,y+h]:null,
    bands:[lamps,[],[]],regions:[],occluders,heights:[sum/lamps.length,0,0]
  };
}

// R = specular light source, G = proximity to feet of walls, machines
// and ticket gates, B = scattered light. XY uses scaled Mercator units,
// while z and the physical penumbra diameters are in metres.
export function concourseLightPixels(ctx,plan,size) {
  const scale=size/plan.span,k=scale*plan.unit;
  const line=(r,closed)=>{
    r.forEach(([x,y],i)=>{
      if (i===0) ctx.moveTo((x-plan.x)*scale,(y-plan.y)*scale);
      else ctx.lineTo((x-plan.x)*scale,(y-plan.y)*scale);
    });
    if (closed) ctx.closePath();
  };
  const blur=v=>{ctx.filter="blur("+v*k+"px)";};
  ctx.save();
  ctx.globalCompositeOperation="lighter";
  ctx.lineJoin="round";
  ctx.lineCap="round";
  for(const [radius,spread,intensity] of [[.46,.35,106],[.097,.08,160]]) {
    const color="rgb(0,"+intensity+",0)";
    ctx.strokeStyle=ctx.fillStyle=color;
    // Filter once per pass, including the two halves of each column.
    ctx.beginPath();
    for(const item of plan.occluders)line(item.r,!!item.closed);
    blur(radius);
    ctx.lineWidth=(spread+.11)*k;
    ctx.stroke();
    ctx.beginPath();
    for(const item of plan.occluders)if(item.closed)line(item.r,true);
    ctx.fill();
  }
  ctx.beginPath();
  for(const r of plan.bands[0])line(r,true);
  ctx.lineWidth=1.34*k;
  ctx.strokeStyle="#0000db";
  blur(.63);
  ctx.stroke();
  ctx.strokeStyle=ctx.fillStyle="#e90000";
  ctx.lineWidth=1.1;
  blur(.109);
  ctx.stroke();
  ctx.fill();
  ctx.restore();
  return ctx.getImageData(0,0,size,size);
}

// Eight modules across a seamless material. The pigments, fine flecks,
// recessed grout and roughness are procedural, at a known .30 m module.
export function concoursePixels(ceiling=false,platform=false) {
  const size=512, pitch=size/8, data=new Uint8Array(size*size*4);
  const rand=i=>{let a=Math.imul(i^0x471a25,0x45d9f3b);a=Math.imul(a^(a>>>16),0x45d9f3b);return ((a^(a>>>16))>>>0)/4294967296;};
  const base=ceiling ? [157,149,139] : [149,134,117];
  const platformBase=[[229,227,221],[205,200,190],[190,187,181]];
  const cell=Array.from({length:64},(_,i)=>rand(i));
  const waves=Array.from({length:size},(_,i)=>Math.cos(2*Math.PI*i/(size/16)));
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){
    const j=y*size+x,v=4*j;
    const panel=cell[Math.floor(y/pitch)*8+Math.floor(x/pitch)];
    const l=x%pitch,b=y%pitch;
    const grit=rand(j+3166)-.5;
    const joint=platform&&ceiling?y%(pitch/2)<2 || (x===0 && Math.floor(y/(pitch/2))%2===0):l===0||b===0;
    const edge=l===1||b===pitch-1;
    const low=l===pitch-1||b===1;
    let g;
    if(ceiling)g=joint?-27:(panel-.5)*5+grit*3;
    else g=joint?-46+12*grit:(edge?11:low?-8:0)+(panel-.5)*18+grit*(grit>.454?54:18)+waves[x]*waves[y]*1.6;
    const ink=platform ? platformBase[ceiling?2:(Math.floor(y/128)+Math.floor(x/128))%2] : base;
    for(let i=0;i<3;i++)data[v+i]=Math.min(255,Math.round(ink[i]+g));
    data[v+3]=joint?14:Math.floor(87+panel*73+grit*78);
  }
  return {size,data};
}

export const CONCOURSE_GLSL=`
uniform float u_hall;
vec3 concourse(vec2 uv, vec4 body) {
  bool platform=u_hall>2.5;
  bool ceiling=platform ? u_hall>3.5 : u_hall>1.5;
  vec3 rgb=body.rgb;
  if(u_sheen<=0.)return rgb;
  vec2 at=(v_floorPos.xy-u_lightMap.xy)*u_lightMap.z;
  if(any(lessThan(at,vec2(0.))) || any(greaterThan(at,vec2(1.))))return rgb;
  vec3 m=texture2D(u_ceilingLights,at).rgb;
  vec3 white=platform?vec3(.983,.993,1.):vec3(1.,.956,.896);
  if(ceiling) {
    return rgb*(.88+.19*m.b)+white*(.26*m.r+.097*m.b);
  }
  float h=max(.24,u_eye.z-u_floorZ);
  vec2 sight=(v_floorPos.xy-u_eye.xy)/h;
  float k=u_sheen;
  float grazing=1.-inversesqrt(1.+dot(sight,sight)/(k*k));
  vec2 scatter=vec2(.5-body.a,fract(dot(floor(uv),vec2(.367,.841)))-.5);
  vec2 p=at+(sight*u_lampHeights.x+scatter*(k*.285))*u_lightMap.z;
  vec3 highlight=vec3(0.);
  if(all(greaterThan(p,vec2(0.))) && all(lessThan(p,vec2(1.)))) {
    vec3 bounce=texture2D(u_ceilingLights,p).rgb;
    highlight=white*(bounce.r*.41+bounce.b*.119)*body.a*(.354+1.28*grazing);
  }
  if(platform) return (rgb*(.907+.174*m.b)+highlight*.72+white*(grazing*.054))*(1.-.52*m.g);
  return (rgb*(.84+.29*m.b)+highlight+white*(grazing*.037))*(1.-.59*m.g);
}
`;
