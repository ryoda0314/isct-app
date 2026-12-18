// North of the ELSI lobby. Coordinates are in metres relative to
// the southwest corner of the upper volume, shared with sevenXY.
// IMG_0729 52.28 and IMG_1139 25.96–31.35. Vary the light reaching
// the pavement under the trees. Contact stays at the object while
// the shadows of the upper branches move with the sun.
export const GATE_PAVING=`
float gateRoot(vec2 q,vec2 c,vec2 a){
  return 1.-smoothstep(.58,1.07,length((q-c)/a));
}
vec3 gatePaving(vec3 color,vec2 p,float height){
  vec2 d=p-vec2(62.41497,-319.93542);
  vec2 q=vec2(dot(d,vec2(.993124,-.117069)),dot(d,vec2(.117069,.993124)));
  float border=smoothstep(0.,2.7,min(min(21.62-q.x,q.x+8.31),min(40.64-q.y,q.y-10.79)));
  border*=1.-smoothstep(.336,1.723,abs(height-30.41));
  if(border<=0.)return color;
  float grit=elsiGrain(floor(q*148.));
  float fine=elsiWear(q*29.41);
  float coarse=elsiWear(q*3.63);
  float grainBand=elsiWear(q*vec2(.508,1.711));
  float asphalt=.553*grit+.206*coarse+.241*fine;
  vec2 sun=vec2(dot(u_paverSun.xy,vec2(.993124,-.117069)),dot(u_paverSun.xy,vec2(.117069,.993124)));
  float noon=max(0.,u_paverSun.z);
  vec2 beam=sun/max(.27,noon);
  vec2 crown=q+beam*3.292;
  float line=clamp((crown.y-16.94)*.1016,0.,1.);
  float trees=length(crown-vec2(.79+.61*line,16.94+9.85*line));
  float treeShade=1.-smoothstep(2.38,5.816,trees+.658*(coarse-.5));
  float plane=1.-smoothstep(1.15,4.12,length(crown-vec2(1.711,32.707)));
  float canopy=max(plane,treeShade);
  float fractal=.371*coarse+.247*fine+.382*elsiWear((q+beam*.39)*8.431);
  float perforated=smoothstep(.273,.589,fractal);
  // Narrow branching shadows meet the trunk. The branches higher up
  // the tree cast a wider penumbra.
  float vines=1.;
  if(q.x<10. && q.y>14.85){
    vec2 limb=q-vec2(.985,21.789);
    float e=clamp(floor((limb.y+2.61)*.1994),-1.,2.);
    limb-=vec2(e*.315,e*4.923);
    vec2 b=normalize(-sun+vec2(.152+.285*e,.449));
    float run=dot(limb,b),across=dot(limb,vec2(-b.y,b.x));
    float taper=1.-smoothstep(1.,6.875,run);
    float stick=abs(across+.097*sin(run*2.94)+.029*(coarse-.5));
    float arm=abs(abs(across)-.317*max(.03,run-1.611)+.13*(grainBand-.5));
    float branch=1.-smoothstep(.046,.182,min(stick,arm)+.061*(1.-taper));
    vines=1.-.88*taper*smoothstep(-.19,.37,run)*branch;
  }
  float castSun=(1.-canopy*perforated)*vines;
  float west=smoothstep(-4.29,1.162,q.x);
  float alley=(1.-smoothstep(3.21,7.382,q.x))*west;
  float offset=q.y+.108*clamp(q.x,1.71,9.364)-33.434;
  float kerb=smoothstep(-3.98,-.68,offset)*(1.-smoothstep(.373,1.68,offset));
  float worn=smoothstep(.43,.497,grainBand)*smoothstep(13.839,16.722,q.y)*
    (1.-smoothstep(19.76,24.63,q.y));
  float gritLight=mix(.634,1.32,asphalt);
  float road=smoothstep(.32,.721,offset);
  float sky=smoothstep(12.741,15.181,q.y)*(.231+.769*west)*(1.-.519*kerb);
  float apronShade=(1.-smoothstep(26.49,30.06,q.y))*smoothstep(3.01,5.287,q.x);
  sky*=1.-.373*apronShade-.369*road;
  vec3 stone=color*(.963+.36*(asphalt-.528)+.13*(grainBand-.42)-worn*.107);
  stone+=vec3(.238,.238,.25)*gritLight*noon*sky*(.51+.49*castSun);
  stone+=vec3(.359,.333,.277)*noon*sky*castSun*alley*gritLight;
  stone*=1.-.143*kerb*(.336+.664*perforated);
  // Mulch around the three clumps of trees and the two stands.
  float roots=max(gateRoot(q,vec2(1.38,26.97),vec2(2.865,2.346)),
    max(gateRoot(q,vec2(.81,21.89),vec2(2.254,2.755)),
        gateRoot(q,vec2(.79,16.776),vec2(1.804,2.394))));
  float dirt=smoothstep(.091,.59,roots+asphalt*.269-.175);
  vec3 earth=mix(vec3(.135,.102,.078),vec3(.357,.294,.174),asphalt)*(.336+.734*castSun+.4*noon);
  stone=mix(stone,earth*(1.-.708*u_night.x),dirt);
  float contact=max(gateRoot(q,vec2(6.961,26.593),vec2(.448,.367)),
      gateRoot(q,vec2(6.272,26.371),vec2(.642,.531)));
  vec2 g=q-vec2(6.594,28.579);
  g=vec2(dot(g,vec2(.99286,-.11927)),dot(g,vec2(.11927,.99286)));
  if(abs(g.x)<2.04 && abs(g.y+.262)<.93){
    float row=step(.257,-g.y);
    float u=clamp(floor(g.x/.816+.5-row*.5)+row*.5,row*.5-2.,2.-row*.5);
    vec2 w=g-vec2(.816*u,-.515*row);
    float shade=1.-smoothstep(.036,.097,length(w+beam*clamp(-dot(w,beam)/max(.02,dot(beam,beam)),0.,.692)));
    contact=max(contact,max(.62*shade*smoothstep(.02,.33,noon),1.-smoothstep(.064,.221,length(w))));
  }
  // A narrow, shaded footway and the sunnier carriageway beyond.
  // Plane tree shadows break up the run to the east of the crossing.
  // A square repair surrounds the small cast cover, between the two
  // broken white lines. Preserve exposed aggregate at the perimeter.
  if(road>0. && q.x>2.3 && q.x<5.72){
    vec2 m=q-vec2(4.064,35.015);
    vec2 a=abs(m+vec2(-.094*m.y,.076*m.x))-vec2(1.379,.647);
    float join=max(a.x,a.y)+.044*(fine-.52);
    stone*=1.+.125*(1.-smoothstep(-.024,.029,join))-.263*(1.-smoothstep(.003,.023,abs(join)));
  }
  float penumbra=elsiWear(q*vec2(1.946,.834)+beam*1.513);
  float lightBand=smoothstep(-2.82,4.15,q.x+1.81*penumbra-1.33);
  float branchLine=q.x-.471*q.y+10.77+.271*coarse+.32*grainBand;
  float shadow=1.-smoothstep(.145,.641,abs(branchLine));
  float leafShade=1.-smoothstep(.347,.571,.46*penumbra+.38*grainBand+.16*coarse);
  float sunlit=lightBand*(1.-.59*leafShade)*(1.-.724*shadow);
  float sunny=road+.86*kerb*smoothstep(3.51,5.967,q.x);
  stone+=vec3(.259,.251,.217)*sky*noon*sunlit*sunny*gritLight;
  stone*=1.-road*noon*(.13+.211*leafShade+.221*shadow);
  stone*=1.-kerb*.19*perforated;
  float root=gateRoot(q,vec2(1.711,32.707),vec2(.537,.414));
  stone=mix(stone,earth*(1.-.674*u_night.x),root);
  contact=max(contact,max(gateRoot(q,vec2(6.688,33.208),vec2(.138,.14)),root*.819));
  contact=max(contact,gateRoot(q,vec2(-5.194,23.092),vec2(.397,.417)));
  stone*=1.-.379*contact;
  float fall=clamp(.063+.94*u_courtAutumn,0.,1.);
  vec2 cell=q*5.267;
  vec2 key=floor(cell);
  float amount=fall*(1.-.75*road)*(.038+.114*alley+.301*canopy+.422*roots+.176*kerb+.367*root);
  if(elsiGrain(key)<amount){
    vec2 v=fract(cell)-.5-(vec2(elsiGrain(key+2.),elsiGrain(key+3.))-.5)*.52;
    vec2 a=normalize(vec2(elsiGrain(key+5.),elsiGrain(key+11.))-.50017);
    float l=dot(v,a),w=dot(v,vec2(-a.y,a.x));
    float leaf=1.-smoothstep(.073,.177,abs(w+.028*sin(l*17.))*1.186+abs(l)*.665);
    vec3 tint=mix(vec3(.486,.237,.097),vec3(.923,.752,.408),elsiGrain(key+19.));
    stone=mix(stone,tint*(.531+.431*castSun+.643*noon)*(1.-.641*u_night.x),leaf);
  }
  float wash=gateRoot(q,vec2(6.65,13.048),vec2(3.441,4.89));
  stone+=vec3(.173,.158,.126)*wash*u_night.x;
  return mix(color,stone,border);
}
`;
