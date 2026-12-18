// Thin luminaires seen edge-on need a softly lit surround. It shares the
// film pass and is occluded by signage and the lamp's own trim.
export function halo(m,z,long=false) {
  const [w,d]=long?[5.41,1.206]:[.84,.84];
  m.face(m.rect(0,0,z,w,d),long?49:48,[0,0,-1]);
}
function collar(m,x,y,z,outer,inner,color,n=m.detail?18:10) {
  const top=m.ring(x,y,z,outer,outer,n),rim=m.ring(x,y,z,inner,inner,n);
  for(let i=0;i<n;i++){
    const j=(i+1)%n;
    m.face([top[i],top[j],rim[j],rim[i]],color,[0,0,-1]);
  }
}
// The wood panels are below the plain acoustic ceiling. The underside of
// the face plate is slightly proud, the actual lamp is recessed in its rim.
export function downLight(m) {
  m.turned(0,0,[[.019,.074],[.031,.078],[.049,.063]],"#625c57",16);
  collar(m,0,0,.012,.076,.063,"#c2b6a8");
  collar(m,0,0,.009,.063,.048,"#3b3434");
  m.turned(0,0,[[.01,.046],[.021,.047]],"lit:#fffdf9",16);
  if(m.detail){
    collar(m,0,0,.007,.058,.053,"#66605a");
    m.turned(0,0,[[.008,.035],[.018,.038]],"lit:#ffffff",15);
    m.turned(.069,0,[[.01,.004],[.013,.003]],"#5b514a",6);
  }
  halo(m,.019);
}

export function stripLight(m){
  m.box(0,0,.039,5,.061,.039,"#c8c6c0");
  m.box(0,0,.01,4.993,.06,.038,"lit:#fffef7");
  m.box(0,0,.002,4.987,.052,.012,"lit:#ffffff");
  if (m.detail)for (const x of [-2.21,-1.05,.01,1.14,2.28])
    m.box(x,0,.056,.033,.082,.021,"#92918e");
  halo(m,.048,true);
}
function cassette(m) {
  // Four-way discharge vanes, inlet grille and control receiver.
  const shell="#eeebe5",shadow="#766f66";
  m.box(0,0,.043,.898,.898,.041,"#8a817b");
  m.box(0,0,.027,.874,.874,.027,shell);
  m.box(0,0,.018,.54,.54,.009,"#8d8881");
  m.box(0,0,.013,.49,.49,.006,"#787472");
  if(m.detail)for(let i=-13;i<=13;i++) {
    m.box(i*.018,0,.009,.006,.49,.008,"#c2bbb0");
    m.box(0,i*.018,.007,.49,.004,.006,"#cac5b8");
  }
  for(const side of [-1,1]) {
    m.box(side*.354,0,.015,.09,.646,.019,shadow);
    m.box(0,side*.354,.015,.646,.09,.019,shadow);
    for(const d of [.339,.372]) {
      m.box(side*d,0,.005,.023,.626,.014,shell);
      m.box(0,side*d,.005,.626,.023,.014,shell);
    }
    for(const s of [-1,1])
      m.box(.385*s,.39*side,.013,.077,.081,.019,"#ddd8cf");
  }
  m.box(.375,.385,.01,.043,.019,.006,shadow);
  m.turned(.382,.385,[[.006,.006],[.011,.007]],"lit:#8dcd95",6);
}
function maintenance(m){
  m.box(0,0,.009,.478,.478,.019,"#8b8780");
  m.box(0,0,.008,.466,.466,.019,"#e6e1d8");
  m.box(0,0,.007,.449,.449,.017,"#928f86");
  m.box(0,0,.006,.442,.442,.017,"#d3cfc6");
  for(const s of [-1,1])m.box(s*.174,-.205,.003,.028,.015,.004,"#958d82");
}
function baffle(m){
  m.box(0,0,.014,.5,.197,.019,"#d6cdc2");
  m.box(0,0,.013,.472,.165,.013,"#575656");
  if(m.detail)for(let i=-7;i<=7;i++)m.box(i*.031,0,.01,.008,.167,.009,"#a7a398");
}
function lining(m){
  // Coordinates are local metres relative to the same U,V origin as
  // storeXY. The bevel at the service counter follows the front glazing.
  const p=(u,v)=>[v-8.564,u-32.91,.002];
  m.face([p(2.697,.092),p(2.697,14.014),p(11.056,17.036),p(63.123,17.036),p(63.123,.092)],47,[0,0,-1]);
}
export const lampModels={
  cassetteAC:{size:[.9,.9,.084],draw:cassette},
  servicePanel:{size:[.478,.478,.028],draw:maintenance},
  airReturn:{size:[.5,.197,.036],draw:baffle},
  plaster:{size:[16.944,60.426,.021],draw:lining}
};

// A darkened insert surrounds the fruit department. The rounded edge is
// visible above the banana column, the till numbers and the deli cross-aisle.
export const ceilingSurface = `
  if (v_finish>46.5 && v_finish<47.5){
    vec2 p=v_metres.yx+vec2(32.91,8.564);
    // Long central part with an arc tangent to the aisle at V=8.0.
    float a=max((p.x-17.944)*.531,11.08-p.x);
    float inside=length(vec2(max(a,0.),p.y-1.8))-6.194;
    float margin=min(min(17.07-p.y,p.y),min(p.x-2.68,63.2-p.x));
    float noise=noise21(p*4.6)+.47*noise21(p*24.)-.732;
    float grain=(hash21(floor(p*141.))-.5)*(1.-smoothstep(2.3,5.,length(v_localEye)));
    float panel=seam(p/vec2(1.82,.91),vec2(.0018,.0035));
    float edge=smoothstep(.1,1.94,margin);
    float insert=1.-smoothstep(-.02,.01,inside);
    float trim=1.-smoothstep(.009,.038,abs(inside));
    vec3 white=mix(vec3(.804,.788,.779),vec3(.564,.542,.545),insert);
    float ambient=.692+.293*edge-.051*trim+.038*noise+.024*grain-.046*panel;
    ambient*=1.-.541*trim;
    ambient*=1.-.096*smoothstep(-.43,0.,inside)*(1.-smoothstep(.0,.75,inside));
    white+=vec3(.085,.078,.066)*smoothstep(25.,33.,p.x);
    white+=vec3(.086,.069,.056)*smoothstep(51.,57.,p.x);
    gl_FragColor=vec4(white*ambient,1.);
    return;
  }
  if (v_finish>47.5 && v_finish<49.5) {
    float a;
    vec2 p=v_metres.xy;
    if(v_finish<48.5) {
      float x=dot(p,p);
      a=.28*exp(-x*53.)+.097*exp(-x*21.);
    } else {
      float x=abs(p.y);
      float end=1.-smoothstep(.448,.541,abs(v_color.x));
      a=(.39*exp(-x*23.)+.223*exp(-x*5.4))*end;
    }
    gl_FragColor=vec4(vec3(1.,.974,.922)*a,a);
    return;
  }
`;
