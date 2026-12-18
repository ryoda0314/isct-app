// Glazing on the older laboratory and lecture blocks. Keep the real
// through views and separately modelled room faces. Doors, painted panels,
// frosted glass and the W9 curtain wall have their own optical treatments.
// IMG_1382.MOV 2–29, 65–110, 136–172 and IMG_1376.MOV 24–46.
export const WEST_GLASS=223/255;
// At a full-height mirror, carry the signed horizontal position across
// a bay instead of relative window height. Keep the same shader program.
export const towerPane=x=>[.5+x/20,.315,.985,WEST_GLASS];

const oldBlocks=/^(?:w[12347]|w8[ew]?|wl[12]|gym|cr[23])-/;
const clear=[[.124,.173,.21,WEST_GLASS],[.352,.447,.75,WEST_GLASS]];

export function westWindowLook(id,w,look){
  if(w.kind!=="glass" || w.glazing || w.pocket || w.pull || w.sash || !oldBlocks.test(id))return look;
  return {...look,glass:clear};
}

// The existing curtain-wall pass provides the view ray in tangent space.
// Store the vertical coordinate along the opening in the blue channel,
// between .372 at the sill and .75 at the head. The depth-shadow flag
// remains set across the whole opening.
export const WEST_RAY=`
    if(abs(material*255.-223.)<.25)v_finish.w=a_color.b>.9?3.+a_color.r:1.+a_color.b;
`;

export const WEST_PANE=`
    if(abs(mat*255.-223.)<.25 && v_finish.w>2.) {
      // IMG_1382 26.600, 28.633, 46.300, 49.200. Project a ray onto
      // the opposite pale facade and the near line of conifers. The
      // reflection moves relative to the actual 3D mullions as we walk.
      float u=(v_finish.w-3.5)*20.;
      float h=v_uv.y;
      vec2 slope=-ray.xy/max(.061,normal);
      vec2 panel=floor(vec2((u+8.54)/1.479,h-.6));
      float variation=stipple(panel);
      slope+=.0061*(variation-.5);
      vec2 farHit=vec2(u,h)+slope*32.;
      vec2 nearHit=vec2(u,h)+slope*21.;
      vec2 rhythm=abs(fract((farHit-vec2(.42,32.35))/vec2(3.12,4.27))-.5);
      float opening=1.-smoothstep(.138,.161,max(rhythm.x,rhythm.y*.61));
      vec3 block=mix(vec3(.749,.738,.679),vec3(.167,.188,.211),opening);
      float canopy=24.-abs(nearHit.x-6.)*2.56;
      float tip=canopy+1.7*stipple(floor(nearHit*4.))+.42*sin(nearHit.y*6.5);
      float crown=smoothstep(nearHit.y-.8,nearHit.y+.1,tip+28.)*smoothstep(29.,34.,nearHit.y);
      vec3 leaf=vec3(.078,.126,.111)+stipple(floor(nearHit*5.))*.098;
      vec3 highSky=mix(vec3(.768,.829,.905),vec3(.368,.515,.71),smoothstep(.2,2.7,slope.y));
      vec3 scene=mix(highSky,block,(1.-smoothstep(44.,44.3,farHit.y))*
        (1.-smoothstep(3.5,3.75,farHit.x))*smoothstep(29.,30.,farHit.y));
      scene=mix(scene,vec3(.32,.345,.359),1.-smoothstep(28.,32.,nearHit.y));
      scene=mix(scene,leaf,crown);
      tint=mix(vec3(.096,.133,.182),scene,.879+.097*fresnel);
      float lamp=step(.81,stipple(vec2(floor(u*.23),floor((h+.8)*.25))));
      tint*=.938+.097*variation;
      tint=mix(tint,vec3(.038,.063,.096)+lamp*vec3(.403,.323,.227),u_night.x);
      if(v_color.a<.98)opacity=mix(.058,mix(.737,.949,smoothstep(33.8,39.,h))+.045*fresnel,front);
    }else if(abs(mat*255.-223.)<.25) {
      float h=clamp((v_finish.w-1.372)/.378,0.,1.);
      float seed=stipple(vec2(floor(v_uv.x/3.26),floor((v_uv.y-h*1.92)*.25+.12)));
      float rimShade=mix(.62,1.,smoothstep(.013,.16,1.-h));
      float glow=smoothstep(.54,.86,seed)*u_night.y;
      // Recessed blinds reflect more skylight than the clear lower
      // portion. Their extents, shade and occupied rooms are estimates.
      float shade=smoothstep(1.21-seed*.72,1.23-seed*.72,h);
      float distFade=1.-smoothstep(6.,15.,v_finish.y);
      float slat=1.-(.065+.055*cos(161.*v_uv.y))*distFade;
      vec3 fabric=mix(vec3(.319,.33,.321),vec3(.672,.66,.617),day)*slat;
      vec3 window=mix(vec3(.074,.111,.132),env,.34+.36*fresnel);
      window*=vec3(.13,.17,.24)+day*vec3(.87,.87,.85);
      window=mix(window,fabric,shade*(.33+.15*seed));
      window=mix(window,vec3(.94,.735,.49)*(.39+.35*h+.13*slat),glow*.82);
      tint=window*(.903+.181*seed)*rimShade;
      // Looking outside from a modelled room, leave a clear sight line.
      if(v_color.a<.98)
        opacity=mix(.071+.044*shade,.748+.132*fresnel+.073*shade,front);
    }
`;
