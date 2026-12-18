// The two halves share the hall reflected in the stainless skin. The
// leaf coordinates remain attached to the door as it slides. The arc
// is a pair of physical inlays (see campus3dLift), visible above it.
// The cool horizontal bands are the neighbouring vending machine.
// IMG_1391.MOV at 57.99 and 62.77 s, i8ev1-22 for the near return.
export const EIGHT_STEEL=`
vec3 eightSteel(vec3 v,float s,float z,float brush,float edge){
  // Approximate the diffuse lobe of brushed metal. At oblique angles
  // the reflection softens and the projecting tile jamb covers it.
  float x=s-2.15*v.x;
  float h=z-1.28*v.y;
  float rise=pool((h-1.47)/.62);
  float tile=pool((h-.683)/.25);
  float warm=1.-smoothstep(-.944,.724,h);
  float arch=abs(s);
  float patina=.82+.118*cos(1.72*x)+.104*sin(4.11*x);
  vec3 metal=mix(vec3(.427,.355,.312),vec3(.686,.677,.695),rise);
  metal*=patina;
  metal-=vec3(.161,.136,.103)*tile;
  metal+=vec3(.21,.128,.017)*warm;
  float stripes=pool((h-1.325)/.085)+.69*pool((h-1.596)/.101);
  float vending=.28+.72*smoothstep(-1.68,.33,x);
  vec3 cool=vec3(.217,.257,.346);
  metal+=vending*cool*(stripes+.308*rise);
  metal+=vec3(.31,.296,.294)*pool((h-1.326)/.022);
  metal+=vec3(.18,.153,.116)*pool((h-2.831)/.118);
  metal-=.12*edge+.17*(1.-smoothstep(.003,.014,arch));
  metal+=.09*pool((arch-.435)/.01);
  // Horizontal grooves, confined to the inside of the double arc.
  float radial=length(vec2(arch,max(.0,z-1.611)));
  float inside=(1.-smoothstep(.33,.343,radial))*smoothstep(.037,.219,z);
  float fade=1.;
#ifdef DERIVATIVES
  fade=1.-smoothstep(.003,.011,fwidth(z));
#endif
  return metal*(1.-.048*inside)+brush+fade*inside*.036*sin(402.1*z);
}
`;
