// A shared ceramic grid and directional brushed-metal response for the
// surveyed porches. The anti-aliased joints fade at street-map distance.
export const DISTRICT_LIGHT=`
float districtShade(vec2 q,vec2 center,vec2 halfSize){
  vec2 d=max(abs(q-center)-halfSize,0.);
  return 1.-smoothstep(.0,.243,length(d));
}
vec4 districtFinish(vec3 p,vec3 n,vec3 v,vec4 base,float id,float day){
  vec3 col=base.rgb;
  float x=p.x,y=p.y,z=p.z;
  float wall=abs(n.x)>.58?y:x;
  vec2 q=abs(n.z)>.6?p.xy:vec2(wall,z);
  float nearDoor=0.;
  if(z<5.){
    vec2 d=vec2(16.);
    if(y< -224.)d=vec2(y+234.4,x-102.88);
    else if(y< -194.)d=x<27.?vec2(x-19.1,y+215.51):vec2(x-40.32,y+215.53);
    else if(y< -168.7)d=vec2((x-24.1)*.6,y+172.32);
    else if(y< -140.)d=x>15.?vec2(y+154.4,x-44.9):vec2((x+1.25)*.53,y+164.69);
    else if(y< -120.)d=vec2((x-38.51)*.65,y+134.52);
    else if(y< -112.)d=vec2(x+1.35,y+116.43);
    else d=y< -101.?vec2(x+7.95,y+107.88):vec2((x-29.)*.32,y+96.04);
    nearDoor=(1.-smoothstep(2.86,4.44,z))*(1.-smoothstep(.8,3.99,length(d)));
  }
  float up=smoothstep(2.74,11.,z);
  // Room footprint and lamp spacing, in the same grid as the sash and
  // aisle. Avoid adding night spill to the roof or to the street beyond.
  bool bridge=x>.21&&x<2.97&&y< -165.64&&y> -171.24&&z>15.73&&z<19.34;
  vec2 room=vec2(7.),lamp=vec2(7.);
  float contact=0.;
  if(bridge){
    room=abs(p.xy-vec2(1.55,-168.4))-vec2(1.37,2.82);
    lamp=vec2(abs(x-1.55),abs(y+168.4)-1.198);
  }else if(z<3.417){
    if(y> -157.11&&y< -155.43&&x> -7.98&&x<6.16){
      room=abs(p.xy-vec2(-.91,-156.255))-vec2(7.07,.925);
      lamp=vec2(mod(x+.502,3.)-1.5,y+156.318);
    }else if(y> -155.693&&y< -147.515&&x> -5.39&&x< -1.368){
      room=abs(p.xy-vec2(-3.394,-151.603))-vec2(2.11,4.06);
      lamp=vec2(x+3.366,mod(y+155.42,2.63)-1.315);
    }else if(y> -183.807&&y< -178.739&&x>7.837&&x<10.717){
      room=abs(p.xy-vec2(9.21,-181.297))-vec2(1.489,2.52);
      lamp=vec2(x-9.17,abs(y+181.198)-1.146);
    }else if(y< -207.898&&y> -210.486&&x>33.592&&x<46.26){
      room=abs(p.xy-vec2(39.924,-209.188))-vec2(6.33,1.295);
      lamp=vec2(mod(x-35.876,2.366)-1.183,y+209.14);
    }else if(y< -210.486&&x>37.9){
      room=abs(p.xy-vec2(40.4,-213.019))-vec2(1.963,2.489);
      lamp=abs(p.xy-vec2(40.41,-213.444))-vec2(.98,.935);
      contact=max(districtShade(p.xy,vec2(42.067,-213.253),vec2(.256,1.45)),
        districtShade(p.xy,vec2(38.687,-214.342),vec2(.178,.369)));
    }else if(y< -171.7&&y> -186.){
      room=abs(p.xy-vec2(23.91,-178.03))-vec2(4.01,5.899);
      lamp=abs(p.xy-vec2(23.755,-178.505))-vec2(2.25,1.5);
      if(abs(y+184.751)<1.115&&x> -6.8&&x<43.8){
        room=vec2(-1.,abs(y+184.75)-1.088);
        lamp=vec2(mod(x+5.5,3.)-1.5,y+184.75);
      }
    }else if(y> -165.2&&y< -155.&&x<3.21&&x> -5.55){
      room=abs(p.xy-vec2(-1.15,-160.49))-vec2(4.23,3.81);
      lamp=abs(p.xy-vec2(-1.25,-161.))-vec2(1.75,1.5);
      contact=districtShade(p.xy,vec2(-1.061,-161.657),vec2(.675))+
        districtShade(p.xy,vec2(-1.058,-159.447),vec2(.675));
      contact+=.55*districtShade(p.xy,vec2(.954,-159.246),vec2(.43));
      contact+=.71*districtShade(p.xy,vec2(2.391,-159.247),vec2(.252,.819));
    }else if(y< -127.&&y> -134.58&&x>34.96&&x<42.07){
      room=abs(p.xy-vec2(38.5,-130.774))-vec2(3.48,3.732);
      lamp=abs(p.xy-vec2(38.5,-131.36))-vec2(1.5,1.849);
    }else if(y< -122.&&y> -126.25&&x>31.64&&x<41.81){
      room=abs(p.xy-vec2(36.72,-124.125))-vec2(5.1,2.13);
      lamp=vec2(abs(abs(x-36.6)-3.)-.386,y+122.98);
    }
  }
  float border=max(room.x,room.y);
  float indoor=1.-smoothstep(.0,.36,border);
  float rings=exp(-.59*dot(lamp,lamp));
  float edgeShade=smoothstep(-.43,-.012,border)*indoor;
  vec3 daylight=vec3(.943,.962,.987)*(.89+.122*n.z+.063*n.x-.058*n.y+.134*up);
  vec3 porch=mix(vec3(.153,.177,.24),vec3(.812,.764,.647),nearDoor);
  vec3 light=mix(porch,daylight,day);
  vec3 bulbs=vec3(.596,.562,.496)+vec3(.13,.134,.149)*day;
  bulbs+=vec3(.297,.292,.265)*rings;
  // The S9 foyer and its lift corridor have cool fluorescent strips.
  // Bounce from the pale walls is visible at the edge of the room.
  if(x>33.591&&x<46.26&&y< -207.89&&y> -215.58&&z<3.417){
    bulbs=vec3(.832,.845,.855)+vec3(.108,.103,.085)*day+.159*rings;
    edgeShade*=.48;
  }
  light=mix(light,bulbs,indoor);
  if(x> -5.382&&x<3.198&&y> -164.344&&y< -147.622&&z<3.229){
    float shade=smoothstep(-163.58,-155.355,y);
    light*=vec3(.966,.959,.945)-.119*shade;
    if(id==126.&&col.r>.56&&col.b<.42)light+=vec3(.215,.213,.142);
  }
  float soil=(1.-smoothstep(.16,.87,z))*contact;
  light*=1.-.21*edgeShade-.49*soil;
  // Weathered cast concrete on the two exterior staircases. Short
  // run-off at the coping and the darker strip by each side of a tread
  // are read from the local dimensions, including the change of pitch.
  if(id==126.&&y> -111.&&y< -93.2&&x<45.62&&col.r<.98&&col.r>.148){
    float streak=shopNoise(q*vec2(26.2,2.15));
    float grit=shopNoise(q*33.62)-.5;
    float height=x>14.?1.134+.4045*(31.607-x):4.47;
    if(x<.01&&x> -6.4&&y< -109.69)
      height=.199+.813*min(2.958,max(.0,-x-.4))+.774*max(.0,-x-4.017);
    float lip=x>14.&&x<26.04?3.4:height;
    if(x>14.)lip+=.713;
    if(x>27.46&&x<33.8&&z>4.3)lip=6.514;
    float fringe=1.-smoothstep(.036,.39,abs(z-lip));
    float arc=1.-smoothstep(.27,.77,z);
    float onRake=step(-96.,y)*step(x,33.7)*step(24.4,x)+step(y,-109.68)*step(x,.1)*step(-10.,x);
    float patchiness=shopNoise(q*vec2(4.5,6.2));
    float mark=fringe*onRake+arc;
    col*=.982+.081*grit+.042*(patchiness-.5)-mark*(.058+.225*streak*streak);
    col+=vec3(.093,.091,.082)*smoothstep(.64,.861,patchiness+.28*grit)
      *step(col.r,.46)*step(.18,col.r)*onRake;
    if(x>24.39&&x<33.725&&y> -96.40&&y< -93.96&&z<4.27)
      light*=1.-.252*(1.-smoothstep(.24,.99,abs(y+95.37)))*step(31.4,x);
  }
  vec3 r=reflect(-v,n);
  if(id==123.){
    bool floorTile=abs(n.z)>.55;
    bool square=x>37.8&&y< -211.&&y> -218.;
    vec2 pitch=floorTile?vec2(.245):square?vec2(.092):vec2(.218,.066);
    bool lobby7=x> -5.44&&x<3.11&&y> -164.23&&y< -147.616&&z<3.41;
    if(lobby7)pitch=floorTile?vec2(.231):vec2(.104,.094);
    vec2 uv=q/pitch;
    if(lobby7&&floorTile){
      vec2 seam=abs(fract((uv-vec2(.32,.68))/8.)-.5);
      if(min(seam.x,seam.y)<.06)col*=vec3(.796,.748,.707);
    }
    vec2 t=abs(fract(uv-.5)-.5),fw=max(vec2(.0001),fwidth(uv));
    vec2 a=vec2(.0022)/pitch;
    vec2 band=1.-smoothstep(a-.52*fw,a+.52*fw,t);
    band*=1.-smoothstep(vec2(.11),vec2(.57),fw);
    float tint=stipple(floor(uv));
    float varTile=(tint-.5)*(1.-smoothstep(.24,.87,length(fw)));
    float dirt=(shopNoise(q*vec2(3.7,11.4))-.5)*.084;
    col*=1.+.104*varTile-.294*max(band.x,band.y)+dirt;
    col+=vec3(.082,.081,.076)*nearDoor*max(.0,r.z)*max(.0,n.z);
    if(floorTile&&indoor>.12){
      vec2 reflected=lamp+r.xy*min(4.,2.77/max(.02,r.z));
      float shine=exp(-dot(reflected,reflected)*1.228);
      col+=vec3(.146,.129,.091)*shine*indoor;
    }
  }else if(id==124.){
    bool slat=x> -32.25&&x<48.31&&z>2.56&&
      (abs(y+115.34)<.044||abs(y+135.66)<.044);
    if(slat||(x< -5.32&&y< -170.27&&y> -189.76)){
      vec2 pitch=slat?vec2(.028,.027):vec2(.045,.043);
      vec2 p0=vec2(slat?x:y,z)/pitch;
      vec2 cell=abs(fract(p0)-.5);
      float dist=max(cell.x,cell.y);
      float aa=max(.015,length(fwidth(p0))*.34);
      float hole=1.-smoothstep(.323-aa,.323+aa,dist);
      col*=1.-mix(.589*hole,.291,smoothstep(.15,.732,aa));
      return vec4(col*light,base.a);
    }
    float sky=smoothstep(-.25,.57,r.z);
    float rim=pow(1.-min(1.,abs(dot(v,n))),2.);
    float strip=shopBand(fract(q.y*19.73)-.89,.037,.103)*(1.-smoothstep(.017,.046,fwidth(q.y)));
    float seam=shopBand(fract(q.x*.91)-.16,0.,.022);
    float neighbor=shopBand(r.z-.34,.14,.219)*(1.-seam);
    col*=.95+.119*strip-.21*seam+.138*sky;
    col+=vec3(.101,.128,.152)*(.63*sky+.88*rim-.49*neighbor);
  }else if(id==125.){
    float edge=1.-clamp(abs(dot(n,v)),0.,1.);
    float glint=shopBand(r.z-.47,.038,.174);
    col*=.82+.189*smoothstep(-.38,.56,r.z)+.113*glint+.208*edge;
    col+=.054*shopNoise(q*vec2(5.6,79.));
  }else if(col.r>.993&&col.g>.927)return base;
  return vec4(col*light,base.a);
}
`;
