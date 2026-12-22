import { patioGroups } from "./campus3dTakiPatioPlan.js";

// Two bonds on the west side. Both repeat in whole masonry courses,
// so colour, bevels and joints meet again at every mip level. A common
// multiple of four (herringbone) and three (running bond) is essential.
export const patioPitch=3.6;
export function patioGrain(ctx,size,herring) {
  const surface=ctx.createImageData(size,size), dst=surface.data;
  let seed=98171;
  const sample=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const n=36, gap=1.003, stride=size/n;
  const colors=Array.from({length:n*n},()=>{
    const r=sample(), warmth=sample()*8;
    return [(herring?141+(r-.5)*25:r<.14?192:r<.43?162:r<.72?143:r<.95?123:102)+13*sample(),warmth];
  });
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){
    let u=(x+.5)/stride,v=(y+.5)/stride;
    let i=Math.floor(u),j=Math.floor(v);
    if(herring) {
      // Alternating pairs on diagonals. The other two residues run
      // along the perpendicular axis, including across the wrap.
      const k=(i-j+n)%4;
      if(k>=2){[u,v]=[v,u];[i,j]=[j,i];}
      if(k===1 || k===2)i--;
    }else{
      u+=j%2?1.5:0;
      i=3*Math.floor(u/3);
    }
    const w=herring?2:3, a=u-i,b=v-j;
    const edge=Math.min(a,b,w-a,1-b)*stride;
    const [tone,warm]=colors[((i+n)%n)+n*((j+n)%n)];
    const speck=sample(), grit=23*(sample()-.5)+(speck>.932?28:speck<.067?-34:0);
    const bevel=(Math.min(a,b)<Math.min(w-a,1-b)?10:-9)*Math.max(0,1-edge*.54);
    const joint=Math.min(1,Math.max(0,gap-edge+sample()*.32));
    const t=(tone+grit+bevel+4*(a/w-.5))*(1-joint)+joint*(73+grit*.67);
    const ix=4*(x+size*y);
    dst[ix]=t+warm;
    dst[ix+1]=t;
    dst[ix+2]=t-warm*.9-1;
    dst[ix+3]=235;
  }
  ctx.putImageData(surface,0,0);
}

// Surveyed graded slabs already receive canopy, sun and lamp shadows.
// Add only the occluded light at the concrete toe, below loose tables,
// and the short throw from the glass and three footlights after sunset.
const centres=patioGroups.map(([a,b])=>"vec2("+a+","+b+")");
const pairs=patioGroups.map(([,,turns],i)=>{
  const offsets=turns.map(t=>"length("+"uvw"[i]+"-vec2("+(.664*Math.sin(t)).toFixed(3)+","+(-.664*Math.cos(t)).toFixed(3)+"))");
  return "min("+offsets.join(",")+")";
});
export const PATIO_LIGHT=`
  // IMG_0723 71.34: the road catches the midday sun beyond the
  // shaded tables. Fade into the adjoining road at both open edges.
  if(abs(group-231./255.)<.00195 && u_paverSun.z>.001) {
    vec2 d=p-vec2(84.209525,133.306425);
    vec2 q=vec2(.993314*d.x-.115443*d.y,.115443*d.x+.993314*d.y);
    float edge=smoothstep(-15.47,-11.19,q.x)*smoothstep(-3.44,3.72,q.y);
    float sun=u_paverSun.z*(1.-u_patioWet)*edge*(1.-smoothstep(.04,.53,shadow));
    float streak=elsiWear(q*vec2(1.83,.62))-.5;
    color+=sun*(.83+.28*streak)*(vec3(.207,.189,.156)+.34*color);
  }
  if(group>232.5/255. && group<235.5/255.){
    vec2 d=p-vec2(84.209525,133.306425);
    vec2 q=vec2(.993314*d.x-.115443*d.y,.115443*d.x+.993314*d.y);
    float rim=length(max(abs(q-vec2(-7.49,17.39))-vec2(1.718,3.53),vec2(0.)));
    float wall=1.-smoothstep(.04,1.17,-q.x);
    float footing=(1.-smoothstep(.01,.63,rim))*.46+wall*.33;
    float detail=elsiWear(q*1.72);
    if(group<233.5/255.){
      vec2 u=q-${centres[0]},v=q-${centres[1]},w=q-${centres[2]};
      float r=min(length(u),min(length(v),length(w)));
      footing+=.34*(1.-smoothstep(.12,.86,r));
      footing+=.124*(1.-smoothstep(.3,1.17,r));
      // Two loose seats per table. Keep their contact cores even on
      // overcast days when the longer cast shadows have disappeared.
      float seat=min(${pairs[0]},min(${pairs[1]},${pairs[2]}));
      footing+=.315*(1.-smoothstep(.08,.473,seat));
    }
    color*=vec3(1.-footing)*(.918+.136*detail+.062*elsiWear(q*14.1));
    float day=1.-u_night.x;
    color*=1.-.124*shadow*u_paverSun.z;
    float light=1.-smoothstep(.08,4.23,abs(q.x));
    float glaze=1.-smoothstep(1.35,3.54,min(abs(q.y-8.76),abs(q.y-15.78)));
    float lamp=min(length(q-vec2(-.78,-.12)),min(length(q-vec2(-.68,10.664)),length(q-vec2(-.44,18.23))));
    color+=vec3(1.,.841,.626)*(.15*light*glaze+.22*(1.-smoothstep(.04,1.14,lamp)))*u_night.x;
    color+=day*vec3(.038,.038,.036)*light*(1.-wall);
    // A thin film persists on exposed stone even where there is no
    // standing water. It breaks up at the joints and under the eaves.
    if(u_patioWet>.001) {
      vec3 ray=vec3((point.xy-u_eye.xy)*u_worldMetres,point.z-u_eye.z);
      float grazing=1.-smoothstep(.04,.59,abs(normalize(ray).z));
      float openSky=smoothstep(.8,3.,-q.x);
      float stone=smoothstep(.24,.57,color.g+.18*footing);
      float wet=u_patioWet*(.18+.82*openSky);
      float glass=grazing*wet*(.07+.18*stone)*(.62+.69*detail);
      color=mix(color*(1.-.139*wet),vec3(.872,.905,.94)*(.18+.82*day),glass);
    }
  }
`;

// Fine aggregate and runoff streaks in the sloping stair enclosure.
// This is limited to the measured side planes and cap, above the paving.
export const PATIO_CONCRETE=`
  if(mat>.996 && abs(v_uv.x-78.7)<3. && abs(v_uv.y+152.4)<4.5 && v_uv.w>33.8 && v_uv.w<37.27){
    vec2 d=v_uv.xy*vec2(1.,-.996676)-vec2(84.209525,133.306425);
    vec2 q=vec2(.993314*d.x-.115443*d.y,.115443*d.x+.993314*d.y);
    float h=34.135+.433*(q.y-13.86)-v_uv.w;
    float edge=min(q.x+9.21,-5.774-q.x);
    bool cap=v_finish.z>.86 && v_finish.z<.96;
    if(edge>-.018 && q.y>13.845 && q.y<20.94 && (cap || edge<.016 && abs(v_finish.z)<.05)){
      vec2 p=cap?q:vec2(q.y,v_uv.w);
      float grain=swell(p*27.);
      float stain=swell(p*vec2(17.3,1.1));
      float wash=swell(p*.86);
      float nearBase=1.-smoothstep(.01,.34,v_uv.w-33.88);
      float drip=cap?.248*(1.-smoothstep(.01,.41,edge)):
        (.105+.493*stain*stain)*(1.-smoothstep(.0,.38+.89*wash,h));
      float tie=cap?0.:1.-smoothstep(.011,.021,length(mod(p+.36,.72)-.36));
      float salt=stipple(floor(p*151.));
      float tone=1.023+.118*(wash-.5)+.074*(salt-.5)+.083*(grain-.5)-drip-.245*nearBase-.323*tie;
      if(cap)tone*=.902+.047*stain;
      col=(col+vec3(.052,.048,.04)*(1.-u_night.x))*tone;
    }
  }
`;
