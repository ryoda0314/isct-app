import { treeSeason } from "./campus3dEnv.js";
import { toLngLat } from "./campusCoordinates.js";

// Small, view-dependent reflections in the water film. World-space positions
// come from the same tree/shadow and lamp builders as the visible scene.
// No screen readback or second render of the campus is needed.
export const WEATHER_LIGHTS=4;
const TREES=6, LIGHTS=WEATHER_LIGHTS;
const radius=24;
const fade=(d,r)=>Math.max(0,Math.min(1,(r-d)/Math.min(5,r*.45)));

export function reflectorSet() {
  const stems=new Float32Array(4*(TREES+LIGHTS));
  const tops=new Float32Array(4*(TREES+LIGHTS));
  let trees=[],lights=[],changed=true,px=Infinity,py=Infinity,day=-1,version=0;

  // Fade out before a nearer tree displaces a distant one. A pedestrian
  // step usually doesn't change this set. Geometry is stable during a pan.
  function pick(eye,list,limit,start) {
    const close=[];
    for (const item of list) {
      const dx=eye[0]-item.x,dy=eye[1]-item.y;
      const d2=dx*dx+dy*dy;
      if (d2<radius*radius)close.push({item,d:Math.sqrt(d2)});
    }
    close.sort((a,b)=>a.d-b.d);
    const reach=close[limit]?.d ?? radius;
    for(let i=0;i<Math.min(limit,close.length);i++) {
      const {item:t,d}=close[i],at=4*(start+i);
      const weight=fade(d,reach);
      if(t.light) {
        stems.set([t.x,t.y,t.base,t.radius],at);
        tops.set([t.h,t.rgb[0],t.rgb[1],t.rgb[2]].map((v,j)=>j ? v*weight/255 : v),at);
      } else {
        stems.set([t.x,t.y,t.base,t.radius],at);
        tops.set([t.h,t.spread*.43,treeSeason(t,day).shade,weight],at);
      }
    }
  }
  return {
    stems,tops,
    // The droplet pass uses the same four lights. These views share data
    // and are valid even on dry ground with snow in the air.
    posts:stems.subarray(4*TREES),bulbs:tops.subarray(4*TREES),
    get version(){return version;},
    setTrees(shade) {
      trees=shade || [];
      changed=true;
    },
    setLights(lamps,ground) {
      lights=[];
      for(const l of lamps || []) {
        if (l.pendant || l.h<.4) continue;
        const base=ground(l.ref || toLngLat([l.hx,l.hy]));
        if(!Number.isFinite(base)) continue;
        lights.push({light:true,x:l.hx,y:l.hy,base,h:l.h,radius:l.fixed?.077:.12,rgb:l.rgb});
      }
      changed=true;
    },
    update(eye,doy) {
      const d=Math.floor(doy || 1);
      if(!changed && d===day && (eye[0]-px)**2+(eye[1]-py)**2<.64) return false;
      px=eye[0];py=eye[1];day=d;changed=false;
      stems.fill(0);
      tops.fill(0);
      pick(eye,trees,TREES,0);
      pick(eye,lights,LIGHTS,TREES);
      version++;
      return true;
    }
  };
}

// Cylinder silhouettes for the trunks and posts. The crowns act as diffuse
// blockers around their measured height. Lamp reflections brighten only
// after the lamp has actually switched on. Rougher bricks scatter more light.
export const REFLECTORS_GLSL=`
uniform vec4 u_stems[${TREES+LIGHTS}],u_tops[${TREES+LIGHTS}];
uniform float u_lamp;
vec4 silhouettes(vec3 p,vec3 reflected,float roughness,float grain) {
  float narrow=1./max(.003,dot(reflected.xy,reflected.xy));
  float block=0.;
  vec3 glow=vec3(0.);
  for(int i=0;i<${TREES+LIGHTS};i++) {
    vec4 pole=u_stems[i],cap=u_tops[i];
    if(pole.w<=.001)continue;
    vec3 delta=pole.xyz-p;
    float t=max(0.,dot(delta.xy,reflected.xy)*narrow);
    float h=t*reflected.z-delta.z;
    float width=.022+roughness*(.46+.64*t);
    float off=length(delta.xy-reflected.xy*t);
    float halo=1.-smoothstep(max(.0,pole.w-width),pole.w+width,off);
    float w=i<${TREES}?cap.w:min(1.,max(cap.y,max(cap.z,cap.w))*1.3);
    float trunk=i<${TREES}?cap.x*.51:cap.x;
    float hit=halo*smoothstep(-.13,.07,h)*(1.-smoothstep(trunk-.22,trunk+.16,h));
    block=max(block,w*hit*min(1.,pole.w/(width*.8)));
    vec3 center=delta;
    if(i<${TREES}) {
      center.z+=cap.x*.72;
      float dist=length(center-reflected*max(.0,dot(center,reflected)));
      float spread=cap.y*(.91+.21*grain);
      float crown=1.-smoothstep(.44*spread,1.25*spread,dist);
      block=max(block,w*crown*(.18+.73*cap.z)*(.72+.28*grain));
    } else if(u_lamp>.001) {
      center.z+=cap.x;
      float along=max(.0,dot(center,reflected));
      vec3 b=center-along*reflected;
      float sw=.14+along*roughness;
      float dotDist=dot(b,b)/(sw*sw);
      glow+=cap.yzw*(1.35/(1.+dotDist*1.65)+.25/(1.+dotDist*.23));
    }
  }
  return vec4(glow*u_lamp,block);
}`;
