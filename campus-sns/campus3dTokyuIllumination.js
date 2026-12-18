// The existing floor pass already uploads one light field for the room
// occupied by the eye. Here its three channels carry reflected fixtures,
// contact shading and the spill of the tall cold cases. The three maps
// have the same registration including after a change of campus origin.
export const shopLamp = it => it.kind === "market" && it.style === "detail"
  && (it.stock === "lineLight" || it.stock === "recessedLight");

export function shopContacts(items, project) {
  const feet = [], cold = [];
  for (const it of items) {
    if (it.z0 > .17 || it.z1 < .23 || !["box","register","market"].includes(it.kind)) continue;
    const ring = it.coords.map(project);
    if (ring.length !== 4) continue;
    if (it.style === "produce" || it.style === "island") {
      // Chamfers keep the circular fruit table's shadow inside its curved corners.
      const fraction = it.stock === "oranges" ? .184 : .066;
      const arc = [];
      for(let j=0;j<4;j++) {
        const prev = ring[(j+3)%4], next = ring[(j+1)%4], p=ring[j];
        for(let i=0;i<=4;i++) {
          const a=i*Math.PI/8;
          arc.push(p.map((v,k)=>v + fraction*((prev[k]-v)*(1-Math.sin(a))+(next[k]-v)*(1-Math.cos(a)))));
        }
      }
      feet.push(arc);
    } else feet.push(ring);
    if(it.style==="wallCase" || it.style==="glassFreezer" || it.style==="chest")cold.push(ring.slice(0,2));
  }
  return { feet, cold };
}
export function paintShopLights(ctx, plan, size) {
  const k=size/plan.span;
  // One stroke for an entire group. Lamps are batched before applying a
  // blur so this work is independent of the frame rate and aisle count.
  function path(rings, close, dx=0,dy=0) {
    ctx.beginPath();
    for (const ring of rings) {
      for (let i=0;i<ring.length;i++){
        const x=(ring[i][0]-plan.x)*k+dx,y=(ring[i][1]-plan.y)*k+dy;
        if(i===0)ctx.moveTo(x,y);else ctx.lineTo(x,y);
      }
      if (close) ctx.closePath();
    }
  }
  function tint(rgb, width, blur, filled=false) {
    ctx.filter=blur ? "blur("+blur+"px)" : "none";
    ctx.fillStyle=ctx.strokeStyle=rgb;
    ctx.lineWidth=width;
    if (filled)ctx.fill();
    else ctx.stroke();
  }
  ctx.globalCompositeOperation="lighter";
  ctx.lineJoin="round";
  ctx.lineCap="round";
  path(plan.bands[0],true);
  tint("#e50000",.6,.55,true);
  tint("#320000",1.6,2);
  tint("#140000",8,6);
  path(plan.market.feet,true,1.28,1.71);
  tint("#003600",1,3.9,true);
  path(plan.market.feet,true);
  tint("#004000",1,1.94,true);
  tint("#009000",1,.75,true);
  path(plan.market.cold,false);
  tint("#00009a",12.6,8.6);
  tint("#00005b",6.2,3.5);
  ctx.filter="none";
  return ctx.getImageData(0,0,size,size);
}

// Seamless, deterministic grain at two scales. Geometry provides each
// joint and bevel. The same grain covers the clipped parts of a plank.
export function shopFinish(wood) {
  const n=512, data=new Uint8Array(n*n*4), tau=2*Math.PI;
  const clamp=v=>Math.min(255,Math.max(0,Math.round(v)));
  let state=242831;
  const random=()=>{
    state=Math.imul(state,1664525)+1013904223|0;
    return (state>>>0)/4294967296;
  };
  const field=(columns,rows)=>{
    const a=Float32Array.from({length:columns*rows},()=>random()-.5);
    return (u,v)=>{
      const x=u*columns+columns,y=v*rows+rows,i=Math.floor(x),j=Math.floor(y);
      let f=x-i,g=y-j;
      f*=f*(3-2*f);g*=g*(3-2*g);
      const p=i%columns,q=(i+1)%columns,r=j%rows*columns,s=(j+1)%rows*columns;
      return (a[r+p]*(1-f)+a[r+q]*f)*(1-g)+(a[s+p]*(1-f)+a[s+q]*f)*g;
    };
  };
  const cloud=field(6,9),swell=field(8,23),fiber=field(wood?12:45,wood?256:43),flecks=field(45,141);
  for(let j=0;j<n;j++){
    const v=j/n;
    for(let i=0;i<n;i++){
      const u=i/n,id=(j*n+i)*4;
      if (wood) {
        const warp=v+.014*cloud(u,v)+.007*swell(u,v);
        const a=fiber(u,warp),b=cloud(u,warp),c=swell(u,warp),f=flecks(u,warp);
        const vein=Math.cos(tau*(warp*48+b*3.6+.4*a));
        const r=a*32+b*17+c*33+f*16+vein*4-Math.pow(.5+.5*vein,7)*13+6*random();
        data[id]=clamp(210+r*.92);data[id+1]=clamp(188+r);data[id+2]=clamp(159+r*1.2);
      }else{
        const k=cloud(u,v)*14+swell(u,v)*6+fiber(u,v)*9+flecks(u,v)*5+(random()-.5)*11;
        data[id]=clamp(204+k);data[id+1]=clamp(201+k);data[id+2]=clamp(194+k);
      }
      data[id+3]=255;
    }
  }
  return {size:n,data};
}

export const SHOP_FLOOR = `
uniform float u_tokyu;
vec3 shopFloor(vec3 pigment,vec3 pos,float lamp) {
  vec2 surface=(pos.xy-u_lightMap.xy)*u_lightMap.z;
  vec2 ray=(pos.xy-u_eye.xy)*u_lightMap.z/max(.12,u_eye.z-u_floorZ);
  vec3 fields=texture2D(u_ceilingLights,surface).rgb;
  // Approximate blurred reflections of the plinth, the lit product
  // shelves and the underside of a chiller on the camera's reflected ray.
  vec2 a=texture2D(u_ceilingLights,surface+.18*ray).gb;
  vec2 b=texture2D(u_ceilingLights,surface+.54*ray).gb;
  vec2 c=texture2D(u_ceilingLights,surface+1.04*ray).gb;
  float occlusion=clamp(fields.g*1.3+a.x*.18,0.,1.);
  float reflection=clamp(b.x*.48+c.x*.24,0.,1.);
  float chill=min(1.,a.y*.45+b.y*.76+c.y*.4);
  vec3 color=pigment*(1.052-.43*occlusion-.108*reflection);
  color+=vec3(.045,.050,.081)*fields.b;
  color+=vec3(.082,.102,.173)*chill*(1.-.71*occlusion);
  color+=vec3(.068,.061,.046)*fields.r;
  float mobileLamp=lamp*(1.-clamp(c.x*.87+b.x*.75,0.,1.));
  color=mix(color,vec3(1.,.993,.945),min(mobileLamp*(u_tokyu<1.5?.84:.68),.9));
  return color;
}
`;
