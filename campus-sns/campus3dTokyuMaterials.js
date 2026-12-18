import { ceilingSurface } from "./campus3dTokyuLamps.js";

// Soft ambient occlusion under a pack. Store corner coordinates and
// opacity in the unused RGB channels, in the same instance as the pack.
// No depth write, new uniforms or per-article draw call.
export function contactPatch(m, x=0, y=0, z=.018, w=1.39, d=1.41, opacity=.43) {
  const start = m.v.length;
  m.face(m.rect(x,y,z,w,d),44,[0,0,1]);
  for (let j=0;j<4;j++) {
    const i=start+j*10;
    m.v[i+6]=j===1||j===2?1:-1;
    m.v[i+7]=j>1?1:-1;
    m.v[i+8]=opacity;
  }
}

// Package lids, wrapping and shadows form one instanced transparent pass
// after opaque geometry. Keep the existing glass order for non-shop meshes.
export function separateFilm(mesh) {
  const { vertices, indices, opaqueCount } = mesh;
  if (opaqueCount !== indices.length) return mesh;
  let count = 0;
  const transparent = i => {
    const material = vertices[indices[i]*10+9];
    return material===3 || material===44 || material===48 || material===49;
  };
  for (let i = 0; i < opaqueCount; i += 3) if (transparent(i)) count += 3;
  if (!count) return mesh;
  const sorted = new indices.constructor(opaqueCount);
  let a = 0, b = opaqueCount-count;
  for (let i = 0; i < opaqueCount; i += 3) {
    const clear = transparent(i);
    const j = clear ? b : a;
    sorted[j]=indices[i]; sorted[j+1]=indices[i+1]; sorted[j+2]=indices[i+2];
    if (clear) b+=3;
    else a+=3;
  }
  return { vertices, indices:sorted, opaqueCount:a, film:true };
}

// In physical units (after nonuniform scale), turn the goods, their normals
// and the contact patches to match the inclined display deck. Shop modes
// 2 and 4 are goods, 3 is a fixture. The incline rises .375 m in .676 m.
export const stockPitch = `
  mat2 deck = mat2(1.,0.,0.,1.);
  if(u_shop>3.5) {
    deck=mat2(.87446,.48510,-.48510,.87446);
    scaled.yz=deck*scaled.yz;
  }
`;
export const cabinetLight = `
  bool skin = a_material.a>44.5 && a_material.a<45.5;
  if (skin) color=mix(a_primary,a_accent,a_material.r)*a_material.g;
  if (u_shop>1.5 && (a_material.a<3.5 || skin)) {
    float height=clamp(a_local.z,0.,1.);
    float up=max(0.,n.z);
    float down=max(0.,-n.z);
    float edge=max(0.,1.-abs(dot(eye,n)));
    vec3 overhead=normalize(vec3(.21,-.23,1.));
    float shine=pow(max(0.,dot(n,normalize(eye+overhead))),16.);
    float stripe=pow(max(0.,dot(n,normalize(eye+vec3(-.39,.45,.75)))),30.);
    if(u_shop<2.5 || u_shop>3.5){
      float foot=smoothstep(.015,.268,height);
      float facelight=.76+.24*up-.27*down+.046*dot(n,vec3(.46,.67,0.));
      float ao=.601+.322*foot+.077*height;
      v_color=color*vec3(1.047,1.025,1.016)*facelight*ao*a_size.w;
      v_color+=vec3(.116*shine+.094*stripe+.071*edge*edge)*ao;
    } else {
      float ao=.80+.20*smoothstep(.0,.17,height);
      vec3 room=color*(.721+.185*up-.143*down)*a_size.w;
      v_color=mix(v_color,room,.52)*ao+vec3(.057*shine);
    }
  }
`;

export const marketSurface = `
  ${ceilingSurface}
  if (v_finish>45.5 && v_finish<46.5) {
    vec3 n=abs(v_normalStreet);
    vec2 p=vec2(n.y>n.x?v_metres.x:v_metres.y,v_metres.z)*vec2(12.8,15.7);
    vec2 cell=floor(p),uv=fract(p);
    float q=mod(cell.x+cell.y,2.)>.5?uv.x:uv.y;
    float yarn=.077*sin(q*6.283)+.056*sin(q*62.8)/(1.+length(v_localEye));
    float edge=smoothstep(.0,.087,min(q,1.-q));
    col*=.843+.182*hash21(cell)+yarn+.15*edge;
    col*=.598+.41*smoothstep(.11,.627,v_metres.z);
    gl_FragColor=vec4(col,1.);
    return;
  }
  if (v_finish>44.5 && v_finish<45.5) {
    vec2 p=v_metres.xy+v_metres.z*vec2(.37,.77);
    float d=length(v_localEye);
    float speckle=hash21(floor(p*587.));
    float pores=noise21(p*414.)-.5;
    float blush=noise21(p*51.)-.5;
    vec3 n=normalize(v_normalStreet),eye=normalize(v_localEye);
    float light=max(0.,dot(n,normalize(eye+vec3(.153,.579,.89))));
    float glint=pow(light,73.)+.57*pow(max(0.,dot(n,normalize(eye+vec3(-.541,-.215,1.)))),61.);
    float nearSkin=1.-smoothstep(.61,2.38,d);
    col*=.975+.186*blush+.12*nearSkin*pores;
    col+=vec3(.19,.16,.127)*(glint+nearSkin*.334*smoothstep(.963,1.,speckle));
    gl_FragColor=vec4(col,1.);
    return;
  }
  if(v_finish>43.5 && v_finish<44.5) {
    vec2 p=v_color.xy;
    float d2=dot(p,p);
    float square=max(abs(p.x),abs(p.y));
    float coverage=1.-smoothstep(.028,1.,.74*d2+.26*square*square);
    float opacity=v_color.z*coverage*(1.-smoothstep(3.4,7.5,length(v_localEye)));
    gl_FragColor=vec4(vec3(.097,.051,.057)*opacity,opacity);
    return;
  }
  if (v_film < -.05) {
    vec3 eye=normalize(v_localEye);
    vec3 n=normalize(v_normalStreet);
    // Narrow strip lights move across the creases as the viewer turns.
    vec3 p=v_metres;
    vec2 uv=p.xy+vec2(.48,1.)*p.z;
    float d=length(v_localEye);
    float fold=noise21(uv*vec2(110.,22.))-.5;
    float wrinkle=noise21(uv*vec2(64.,95.))-.5;
    n=normalize(n+vec3(fold,wrinkle,.4*(fold+wrinkle))*.32*(1.-smoothstep(.55,2.8,d)));
    if(dot(n,eye)<0.)n=-n;
    float edge=1.-abs(dot(n,eye));
    vec3 r=reflect(-eye,n);
    float band=pow(max(0.,1.-abs(r.x*.83+r.y*.37-.08)),18.);
    float sheen=pow(max(0.,r.z),9.);
    float fresnel=edge*edge*edge;
    float strip=pow(max(0.,1.-abs(r.y+.35*r.x-.312)),44.)*smoothstep(-.1,.47,r.z);
    float alpha=.027+.19*fresnel+.134*band+.061*sheen+.33*strip+
      .094*abs(fold)*(1.-smoothstep(1.1,3.2,d));
    vec3 light=mix(vec3(.78,.89,.93),vec3(1.,.995,.976),clamp(sheen+band+fresnel,0.,1.));
    gl_FragColor=vec4(light*alpha,alpha);
    return;
  }
  if(v_finish>42.5 && v_finish<43.5){
    vec2 p=v_metres.xy;
    float dist=length(v_localEye);
    float ridge=sin(p.x*556.)*(1.-smoothstep(.42,1.54,dist));
    float fleck=hash21(floor(p*183.))-.5;
    float pile=noise21(p*30.)+.65*noise21(p*9.)-.825;
    vec2 diamond=fract(vec2(p.x+p.y,p.x-p.y)*2.39+.5)-.5;
    vec2 dotID=fract(diamond*10.+.5)-.5;
    float threads=dot(dotID,dotID);
    float diamondStitch=(1.-smoothstep(.045,.105,threads))*
      (1.-smoothstep(.012,.032,min(abs(diamond.x),abs(diamond.y))));
    float fade=1.-smoothstep(1.95,4.,dist);
    col*=.895+pile*.118+fade*(.314*fleck+.122*ridge+.342*diamondStitch);
    gl_FragColor=vec4(col,1.);
    return;
  }
  if (v_finish>40.5 && v_finish<42.5) {
    // Sand-coloured wall panels. The perforated screens over the stone
    // follow a diagonal grid. Resolve the holes only at walking range.
    vec2 p=v_metres.xz;
    float d=length(v_localEye);
    float grain=noise21(p*3.8)+.41*noise21(p*11.)+.17*noise21(p*39.)-.78;
    float glaze=pow(max(0.,dot(normalize(v_localEye),vec3(.62,-.61,-.48))),8.);
    float wash=.082*(1.-smoothstep(.0,.54,p.y))-.16*smoothstep(.61,1.04,p.y);
    col=col*(1.044+.117*grain+wash)+vec3(.056*glaze);
    if(v_finish>41.5){
      vec2 q=vec2(p.x+p.y,p.y-p.x)*21.36;
      float r=length(fract(q+.5)-.5);
      float aa=.032+.032*min(d,7.);
      float dotMask=1.-smoothstep(.267-aa,.267+aa,r);
      col*=1.-.605*mix(dotMask,.226,smoothstep(3.,11.,d));
    }
    gl_FragColor=vec4(col,1.);
    return;
  }
`;
