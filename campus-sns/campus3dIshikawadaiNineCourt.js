// Between the I9 ramp and the south wall of I8. The four lights, two
// outdoor units, paving edge and sign are visible together in i9ent3.
// The height of the post and the slots in the grilles are estimates.
import { POLISHED_STEEL } from "./campus3dSunMaterials.js";
import { approach } from "./campus3dEntrance.js";
import { tintBy, up, wallFrame } from "./campus3dEnvelope.js";
import { clippedBed } from "./campus3dIshikawadaiSouthBeds.js";
import { SOUTH_PAVING } from "./campus3dIshikawadaiSouthMaterials.js";


// Five flexible bollards in a row plus one at the near edge. Projected
// from i9v1-4, a wider crop of i9.jpg. Last one has its foot out of shot.
const markerFeet=[[-.55,16.30],[-.06,14.83],[.45,13.45],[.96,11.87],[1.37,10.32],[-1.85,16.56]];

function nineWalkway(mesh,F,S,api){
  const {band,at}=F;
  const {box,line,block}=approach(mesh,F,S,api);
  const ivory=S.color(0xc1b498),steel=S.color(0x98998b,POLISHED_STEEL);
  const metal=S.color(0x726f68);
  box(-3.041,-1.762,14.135,14.857,.125,2.284,ivory);
  box(-2.961,-1.798,14.162,14.832,.006,.132,S.frame);
  box(-1.084,-.899,15.442,15.605,-.08,.065,metal);
  block(-1.064,-.922,15.45,15.59,.025,7.31);
  for(const [x,y] of markerFeet)block(x-.038,x+.038,y-.039,y+.039,-.03,.791);
  block(-2.974,-.641,10.01,13.788,-.079,.591);
  if(!mesh)return;
  const cab=wallFrame(mesh,at(-3.042,14.858),at(-1.768,14.858),1,F.pt(0,0,0)[1]);
  for(const x of [.166,.572,.97]){
    for(let i=0;i<5;i++){
      const z=2.047+i*.031;
      cab.face(x-.087,x+.095,z,z+.013,.008,metal);
      cab.band(x-.091,x+.096,z+.013,z+.02,.004,.017,ivory,false);
    }
    cab.face(x-.08,x+.083,.184,.209,.009,metal);
  }
  band(-3.074,-1.748,2.266,2.312,14.13,14.893,ivory);
  const rod=z=>[-.989,15.526,z];
  line(rod(.022),rod(1.363),.066,steel,10);
  line(rod(1.351),rod(1.384),.07,S.trim,10);
  line(rod(1.365),rod(7.156),.045,metal,8);
  line(rod(7.116),rod(7.276),.156,S.trim,10);
  line(rod(7.27),rod(7.327),.079,S.night>.174?S.lamp:S.rim,10);
  const orange=S.color(0xd34f29),pale=S.color(0xe0d9c9);
  for(const [x,y] of markerFeet){
    const p=z=>[x-.003*z,y+.009*z,z];
    line(p(-.04),p(.05),.111,orange,10);
    line(p(.04),p(.781),.039,orange,8);
    for(let i=0;i<3;i++){
      const z=.512+i*.1;
      line(p(z),p(z+.053),.04,pale,8);
    }
    line(p(.765),p(.787),.042,pale,8);
  }
  // The first tree is set in a long grass bed. Its top edge follows
  // the footway. Leave space between the last post and the ramp.
  band(-3.037,-.598,-.081,.071,9.899,13.832,S.dark);
  band(-.625,-.547,.011,.115,9.865,13.87,S.joint);
  if(api.plantings!==false)
    clippedBed(mesh,F,S,api.seeded(930192),-2.981,-.645,9.963,13.763,.089,.583);
}

export function nineCourt(mesh,F,S,api){
  nineWalkway(mesh,F,S,api);
  const {at,pt,band,face}=F;
  const {box,line,block,label}=approach(mesh,F,S,api);
  const steel=S.color(0x788087),dark=S.color(0x383c41);
  const concrete=S.color(0x80796d,SOUTH_PAVING);
  const frame=S.color(0xc2c0b5);
  box(1.565,2.436,3.178,3.363,-.133,1.512,S.color(0x777572));
  box(-2.738,-.22,1.421,8.238,-.196,.124,S.dark);
  box(-2.745,-1.94,1.54,3.881,.103,.247,S.joint);
  for(const d of [1.603,2.723])block(-2.72,-2.037,d,d+.968,.23,1.046);
  block(-2.8,-.73,5.383,8.29,.1,1.06);
  block(-.261,-.051,1.672,1.892,-.153,6.274);
  if(!mesh)return;
  // Steel plinth and narrow contrasting number strip.
  band(1.551,2.445,.014,.469,3.155,3.382,steel);
  face(1.564,2.434,1.332,1.506,3.37,dark);
  face(1.567,1.749,1.332,1.509,3.384,S.color(0x327299));
  label(1.66,3.4,1.377,"9",.089,S.rim);
  label(2.069,3.385,1.438,"ISHIKAWADAI BLDG 9",.041,S.rim);
  label(1.968,3.386,1.353,"石川台9号館",.042,S.rim);
  // Dry-laid blocks. The wheelchair route is to the left of these,
  // between the two sandstone kerbs. Leave the crossing flush.
  const rnd=api.seeded(935483);
  const edge=d=>3.243+.315*Math.min(1,Math.max(0,(d-4.04)*.511))-
    1.093*Math.pow(Math.max(0,(d-6.343)/2.637),2);
  const ground=(x,d,h)=>pt(x,d,h+.012*(d-5.831)*(d-5.831)*.268);
  for(let j=0;j<38;j++){
    const d=2.793+.161*j,e=d+.161;
    const u=edge(d),v=edge(e);
    const stone=tintBy(concrete,.655+.136*rnd());
    mesh.quad([ground(1.566,d,.029),ground(u,d,.029),ground(v,e,.029),ground(1.566,e,.029)],up,S.dark);
    for(let k=0;k<15;k++){
      const a=1.569+k*.139;
      if(a>Math.min(u,v)-.014)break;
      const h=.032+.006*rnd();
      const tone=tintBy(concrete,.586+.39*rnd());
      mesh.quad([ground(a,d,h),ground(Math.min(u,a+.133),d,h),
        ground(Math.min(v,a+.133),e-.006,h),ground(a,e-.006,h)],up,tone);
    }
    mesh.quad([ground(u-.024,d,.049),ground(u+.12,d,.049),
      ground(v+.12,e,.049),ground(v-.024,e,.049)],up,stone);
    mesh.quad([ground(u+.12,d,-.13),ground(v+.12,e,-.13),
      ground(v+.12,e,.049),ground(u+.12,d,.049)],null,tintBy(stone,.737));
  }
  // Round inspection cover set into the ramp.
  const lid=a=>[.746+.327*Math.cos(a),5.687+.327*Math.sin(a)];
  const atop=([x,d])=>[x,d,.407-(d-2.53)*.363/6.09];
  for(let i=0;i<22;i++)line(atop(lid(i*.2855993)),atop(lid((i+1)*.2855993)),.012,S.dark,4);
  // The yellow start strip extends beyond both low kerbs.
  band(-.026,1.59,-.146,.036,8.622,9.034,S.color(0xd4a554,SOUTH_PAVING));
  for(let i=0;i<6;i++)band(.015,1.55,.036,.048,8.634+.062*i,8.656+.062*i,S.color(0xe5bc72),false);
  band(-2.738,-.23,.127,.149,1.421,8.238,S.color(0x44372c));
  band(-.26,-.074,.09,.189,1.453,8.285,concrete);
  clippedBed(mesh,F,S,rnd,-2.786,-.713,5.322,8.283,.143,1.109);
  const units=wallFrame(mesh,at(-2.134,0),at(-2.134,-1),1,F.pt(0,0,0)[1]);
  for(const d of [1.603,2.723]){
    const a=-d-.947;
    for(const offset of [.144,.702])units.band(a+offset,a+offset+.062,.237,.327,-.457,.041,S.dark);
    units.band(a,a+.935,.31,.989,-.469,.041,frame);
    units.band(a-.019,a+.959,.981,1.016,-.496,.063,S.concrete);
    units.face(a+.136,a+.2,.86,.909,.047,S.frame);
    units.face(a+.246,a+.823,.365,.908,.047,S.dark);
    for(let i=0;i<14;i++){
      const y=.385+i*.037;
      units.face(a+.243,a+.837,y,y+.014,.063,steel);
    }
    for(let i=0;i<9;i++){
      const u=a+.275+.063*i;
      units.face(u,u+.018,.371,.905,.066,frame);
    }
    for(let i=0;i<2;i++)line([-2.439,d+.046,.411+i*.122],[-3.17,d+.046,.411+i*.122],.022,S.joint);
  }
  // Low post light beside the north return. One rounded cap in the
  // oblique view. The stem is visible beyond the ramp in i9ent3.
  const point=h=>[-.156,1.782,h+.166];
  line(point(.112),point(5.818),.051,steel,9);
  line(point(.086),point(.482),.105,S.joint,10);
  line(point(5.706),point(5.852),.141,steel,10);
  line(point(5.811),point(6.012),.242,S.night>.155?S.lamp:S.concrete,12);
  line(point(6.01),point(6.062),.248,S.rim,12);
}
