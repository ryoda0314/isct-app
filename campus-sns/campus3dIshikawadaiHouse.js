// International House. The accessible entrance is on the lower court,
// behind the building when approaching from Ishikawadai 6. Coordinates
// and uncertainty are recorded in docs/ookayama-campus/ishikawadai-house.md.
import { houseForecourt } from "./campus3dIshikawadaiHouseForecourt.js";
import { houseLane } from "./campus3dIshikawadaiHouseLane.js";
import { houseUpperDoor } from "./campus3dIshikawadaiHouseUpperDoor.js";
import { clippedBed, pottedLeaves } from "./campus3dIshikawadaiSouthBeds.js";
import { SOUTH_PAVING, SOUTH_BOND } from "./campus3dIshikawadaiSouthMaterials.js";
import { HOUSE_SOUTH } from "./campus3dIshikawadaiSouthGlass.js";
import { houseFrame } from "./campus3dEntrancePlan.js";
import { wallFrame, tintBy, up, down } from "./campus3dEnvelope.js";
import { exteriorPalette, approach } from "./campus3dEntrance.js";
import { ROOF, POLISHED_STEEL } from "./campus3dSunMaterials.js";

const sill=.554, upper=3.94, porch=24.46;
const z0=24.90;
function southApproach(mesh,F,S,api){
  const {band,face,pt,at}=F;
  const {box,line,slab,stairs,rail,label,block}=approach(mesh,F,S,api);
  const tile=S.color(0xb6a698,SOUTH_PAVING),stone=S.color(0xd6cfc2,SOUTH_PAVING);
  const lo=.047,first=.232,second=.381;
  const chrome=S.color(0xb8b8b5,POLISHED_STEEL);
  const rails={bars:[.657,.88],posts:4,radius:.024,paint:chrome};
  // The four pale tile nosings in iih-ent1-1.jpg. The mat is behind
  // the leaves. Keep the whole top landing clear up to the right pier.
  stairs(11.73,17.27,1.515,3.054,.026,sill,4,tile,.164);
  slab(11.73,17.27,-.18,1.515,sill,sill,tile,{step:.312});
  slab(17.27,18.55,0,1.515,sill,sill,tile,{step:.312});
  // Three parallel runs, two staggered returns. No step at the joins.
  const slope={step:.56,along:true,grout:S.trim};
  slab(19.93,24.77,2.807,4.102,first,lo,stone,slope);
  slab(18.55,19.93,1.515,4.102,first,first,stone,slope);
  slab(19.93,23.439,1.515,2.807,first,second,stone,slope);
  slab(23.439,24.77,.21,2.807,second,second,stone,slope);
  slab(18.55,23.439,.21,1.515,sill,second,stone,slope);
  for(const [a,b,y,z,h] of [[18.55,23.439,.232,sill,second],[18.55,23.439,1.52,sill,second],
    [19.91,24.77,2.814,first,lo],[19.91,24.77,4.095,first,lo]]){
    slab(a,b,y-.045,y+.045,z+.064,h+.064,stone,{step:0,along:true});
    rail([a,y,z],[b,y,h],rails);
  }
  for(const [x,a,b,z] of [[24.737,.21,2.793,second],[18.606,1.515,4.101,first]]){
    box(x-.064,x+.064,a,b,-.09,z+.188,stone);
    rail([x,a,z],[x,b,z],{...rails,posts:3});
  }
  rail([23.439,.232,second],[24.737,.232,second],{...rails,posts:2});
  rail([18.606,4.095,first],[19.91,4.095,first],{...rails,posts:2});
  for(const x of [11.805,17.2]){
    rail([x,2.928,.145],[x,1.445,sill],{posts:2,bars:[.854],paint:chrome});
    rail([x,1.445,sill],[x,x>15?1.278:.849,sill],{posts:2,bars:[.854],paint:chrome});
  }
  box(17.285,18.54,1.553,3.05,-.1,.624,S.ivory);
  box(17.266,18.56,1.539,3.056,.602,.667,S.trim);
  block(17.34,18.49,1.62,2.98,.667,1.031);
  box(17.312,18.103,3.694,3.89,-.023,1.55,S.color(0x969591,POLISHED_STEEL));
  slab(14.28,16.964,-2.204,-.18,sill,sill,stone,{step:.402});
  block(14.23,14.824,-2.179,.055,sill,3.54);
  block(16.414,17.101,-2.179,.055,sill,3.54);
  if(!mesh)return;
  const panel=S.color(0x252d39),pearl=S.color(0xf2ede2);
  face(17.321,18.098,.034,.484,3.897,S.color(0x8697a8));
  face(17.324,18.098,1.341,1.545,3.897,panel);
  face(17.324,17.542,1.341,1.545,3.901,S.color(0x3787ad));
  label(17.805,3.912,1.452,"International House",.053,pearl,{kx:.793,gap:.002});
  label(17.725,3.912,1.367,"国際交流会館",.052,pearl,{gap:.006});
  for(let i=0;i<4;i++){
    const z=1.18-i*.134;
    face(17.42,17.474,z-.024,z+.018,3.899,S.frame);
    face(17.498,17.785+.061*(i%3),z+.004,z+.019,3.899,S.dark);
    face(17.498,17.684+.075*(i%2),z-.021,z-.011,3.899,S.dark);
  }
  for(const [x,y,a,b,z] of [[23.43,1.52,1,0,second],[19.91,2.814,-1,0,first]]){
    const p=i=>[x+a*.113*Math.sin(i*Math.PI/6),y+b,z+.769+.111*Math.cos(i*Math.PI/6)];
    for(let i=0;i<6;i++)line(p(i),p(i+1),.024,chrome,7);
  }
  for(const y of [2.814,4.095]){
    for(const h of rails.bars){
      const p=i=>[24.887+.12*Math.sin(i*Math.PI/14),y,lo+h-.12+.12*Math.cos(i*Math.PI/14)];
      line([24.77,y,lo+h],p(0),.024,chrome,7);
      for(let i=0;i<7;i++)line(p(i),p(i+1),.024,chrome,7);
      line(p(7),[25.007,y,lo+h-.226],.024,chrome,7);
    }
  }
  const seed=api.seeded(4141);
  band(17.318,18.512,.662,.683,1.584,3.017,S.color(0x3a2e22));
  clippedBed(mesh,F,S,seed,17.289,18.522,1.572,3.044,.666,1.083);
  // Two sliding leaves under a high glazed transom.
  api.addDoor({a:at(14.811,-.073),b:at(16.422,-.073),z0:z0+sill+.016,z1:z0+2.735,
    kind:"bi",off:0,n:F.n.slice(0,2),motif:"bronzeEntry",pane:HOUSE_SOUTH});
  band(14.269,17.011,2.73,2.923,-.102,.046,S.bronze);
  band(15.481,15.751,2.801,2.878,.048,.098,S.shadow);
  band(14.697,16.514,sill+.01,sill+.029,-1.254,-.198,S.dark);
}

// The second door is reached from the east, above the covered drive.
// The photograph shows the flight going away from the north junction.
function eastApproach(mesh,F,S,api){
  const {band,pt,at}=F;
  const {stairs,slab,box,line,block}=approach(mesh,F,S,api);
  const street=1.916, foot=-10.51, landing=-14.402;
  const tile=S.color(0x896446,SOUTH_PAVING);
  stairs(23.472,25.102,landing,foot,street,upper,13,tile,.15,{open:true,side:S.concrete});
  slab(21.528,25.10,-16.76,landing,upper,upper,tile,{under:upper-.264,step:.209});
  box(23.239,23.47,landing,foot,.72,upper+.14,S.ivory);
  box(22.258,23.471,landing,-8.194,upper-.263,upper+.102,S.ivory);
  box(22.258,25.093,-23.55,-16.76,upper-.27,upper,S.concrete);
  box(24.948,25.123,-23.657,-16.703,upper-.054,upper+1.034,S.ivory);
  block(24.973,25.128,-16.71,landing,upper-.262,upper+1.021);
  block(22.411,25.071,-16.849,-16.751,upper,upper+.984);
  for(let j=0;j<13;j++){
    const d=foot+(landing-foot)*j/13,z=street+(upper-street)*j/13;
    block(24.973,25.128,d+(landing-foot)/13,d,z-.235,z+1.159);
  }
  for(const [u,v] of [[-14.48,-14.07],[-8.67,-8.24],[-21.63,-21.19]])
    box(23.033,23.448,u,v,upper,7.574,S.ivory);
  box(21.537,23.447,-14.486,-14.236,upper,7.574,S.ivory);
  if(!mesh)return;
  // Solid dark safety panels suspended between the steel posts.
  const depth=25.076,chrome=S.color(0xa19da0,POLISHED_STEEL);
  const pts=[[-16.737,upper],[-15.584,upper],[landing,upper]];
  for(let j=1;j<=4;j++)pts.push([landing+(foot-landing)*j/4,upper+(street-upper)*j/4]);
  for(const [i,[s,z]] of pts.entries()){
    line([depth,s,z],[depth,s,z+1.065],.033,chrome);
    if(!i)continue;
    const [v,h]=pts[i-1];
    line([depth,v,h+1.064],[depth,s,z+1.064],.038,chrome);
    const pane=(a,b,d,c)=>mesh.quad([pt(d,v,h+a),pt(d,s,z+a),pt(d,s,z+b),pt(d,v,h+b)],null,c);
    pane(.113,.918,depth,S.color(0x373635));
    for(const a of [.107,.918]){
      line([depth,v,h+a],[depth,s,z+a],.013,S.trim,6);
      for(const t of [.093,.907]){
        const y=v+(s-v)*t,r=h+(z-h)*t+a+(a>.4?-.071:.066);
        line([depth-.003,y,r],[depth+.016,y,r],.013,chrome,6);
      }
    }
    pane(-.297,.089,depth+.054,S.concrete);
    pane(.082,.114,depth+.023,S.trim);
    for(let k=1;k<=6;k++){
      const t=k/7,y=v+t*(s-v),q=h+t*(z-h);
      line([depth,y,q+.916],[depth,y,q+1.073],.011,chrome,6);
    }
  }
  const side=wallFrame(mesh,at(depth,-16),at(depth,-12),1,z0);
  side.brace(1.553,upper-.149,5.61,street-.216,.059,.36,.141,S.concrete);
  side.brace(1.573,upper-.196,5.619,street-.269,.094,.083,.074,S.rim);
  side.band(4.587,4.849,2.886,3.192,.018,.042,S.concrete);
  side.brace(4.612,2.964,4.776,3.064,.049,.052,.007,S.color(0x3d6e98));
  side.face(4.623,4.823,3.107,3.136,.049,S.dark);
  side.band(4.982,5.309,2.633,2.955,.019,.042,S.concrete);
  side.face(5.049,5.243,2.731,2.752,.054,S.frame);
  for(const s of [-1,1])side.brace(5.031,2.741,5.104,2.741+s*.041,.055,.019,.013,S.dark);
  side.face(5.033,5.264,2.863,2.899,.055,S.frame);
  side.face(5.052,5.237,2.823,2.841,.056,S.dark);
  for(let i=0;i<3;i++){
    const h=upper+.35+.22*i;
    band(22.419,25.071,h,h+.043,-16.817,-16.751,S.bronze);
  }
  for(let i=0;i<9;i++){
    const x=22.485+i*.312;
    band(x,x+.041,upper+.057,upper+.984,-16.849,-16.788,S.bronze);
  }
}

// Each bank is set into a deep reveal with dark metal jambs and a
// ventilating leaf. The back wall stays in shadow behind the glass.
function windows(F,S,a,b,d,z,h,n,seed,lit=false){
  const {band,face}=F;
  band(a-.035,b+.035,z-.024,z+h+.035,d-.022,d+.038,S.frame);
  for(let j=0;j<n;j++){
    const x=a+(b-a)*j/n,y=a+(b-a)*(j+1)/n;
    const bright=lit&&S.night>.35;
    const pane=bright?tintBy(S.warm,.815):tintBy(S.glass,.64+.135*((seed+2*j)%4));
    face(x+.032,y-.032,z+.025,z+h-.038,d+.046,tintBy(pane,.672),pane);
    if((seed+j)%5<2){
      const low=z+h*(.51+.09*((seed+3*j)%4));
      face(x+.034,y-.034,low,z+h-.039,d+.051,bright?S.warm:tintBy(S.trim,.85));
      face(x+.032,y-.032,low,low+.022,d+.059,S.dark);
    }
    band(x-.027,x+.026,z,z+h,d+.042,d+.14,S.bronze);
  }
  band(b-.027,b+.033,z,z+h,d+.042,d+.14,S.bronze);
  band(a-.08,b+.08,z-.076,z-.014,d,d+.188,S.trim);
}

export function internationalHouse(mesh,f,ring,night,api){
  const F=houseFrame(f,ring,mesh);
  if(!F)return false;
  const {at}=F;
  const south=wallFrame(mesh,at(0,-porch),at(25,-porch),1,z0);
  const S=exteriorPalette(night);
  S.ivory=S.color(0xe9d9c1,SOUTH_BOND);
  S.bronze=S.color(0x42352f);
  S.green=S.color(0x576d38);
  const {box,block}=approach(mesh,F,S,api);
  block(.424,23.42,-22.27,-1.978,-.65,3.701);
  block(.424,14.265,-porch,-22.2,-.65,3.701);
  block(16.981,23.42,-porch,-22.2,-.65,3.701);
  block(.422,21.539,-23.66,-1.978,3.681,7.668);
  block(21.532,22.311,-23.66,-16.443,3.681,7.668);
  block(21.532,22.311,-14.25,-1.978,3.681,7.668);
  block(22.31,23.424,-8.33,-1.978,3.688,7.668);
  block(-1.006,26.766,-27.12,.644,7.523,7.691);
  houseLane(mesh,F,S,api);
  houseForecourt(mesh,F,S,api);
  box(23.19,23.413,-2.076,2.412,-.17,2.739,S.joint);
  box(.424,23.42,-2.034,-1.891,-.69,7.635,S.ivory);
  box(23.275,23.477,-porch,-1.927,-.465,3.671,S.ivory);
  box(.323,.488,-porch,-1.909,-.69,7.639,S.ivory);
  box(23.258,23.476,-8.42,-1.921,3.625,7.626,S.ivory);
  // The cantilever at the north-east corner and the east rain pipe
  // are visible in iih-v1-33. Depth below the eaves is estimated.
  box(23.395,24.66,-5.979,-1.893,3.073,7.56,S.ivory);
  // Recess the doorway, keeping the return at the inner stair stringer.
  for(const [a,b] of [[-22.508,-16.624],[-14.323,-8.381]])
    box(22.214,22.332,a,b,3.646,7.621,S.ivory);
  box(21.473,21.55,-16.721,-14.286,3.646,7.621,S.ivory);
  box(21.503,21.927,-16.246,-16.104,3.921,7.621,S.ivory);
  box(21.514,22.226,-16.717,-16.235,3.921,4.842,S.ivory);
  box(21.514,22.246,-16.717,-16.235,6.829,7.621,S.ivory);
  for(const x of [.391,5.669,11.366,17.29,23.25])
    box(x,x+(x===17.29?.575:x===23.25?.226:.432),-24.754,-24.02,-.511,3.611,tintBy(S.ivory,.89));
  box(.343,25.017,-25.149,-21.834,3.658,upper,S.concrete);
  southApproach(mesh,south,S,api);
  eastApproach(mesh,F,S,api);
  if(!mesh)return true;
  southFront(mesh,south,S,api);
  sideWalls(mesh,F,S,api);
  hippedRoof(mesh,F,S);
  return true;
}

function hippedRoof(mesh,F,S){
  const {pt,band}=F;
  // Four equal-pitch planes fitted to 28,418 LiDAR samples.
  const corners=[[-1.038,.65],[26.78,.65],[26.78,-27.139],[-1.038,-27.139]];
  const peak=[12.877,-13.291,9.993];
  const roof=S.color(0x72665e,ROOF),fascia=S.color(0x413936);
  band(-1.016,26.763,7.523,7.624,-27.121,.632,S.color(0xe9d6bb));
  for(const [i,[x,y]] of corners.entries()){
    const [u,v]=corners[(i+1)%4],P=pt(x,y,7.688),Q=pt(u,v,7.688),R=pt(...peak);
    mesh.quad([pt(x,y,7.616),pt(u,v,7.616),Q,P],null,fascia);
    const dx=v-y,dy=x-u,len=Math.hypot(dx,dy);
    mesh.quad([P,Q,R,R],[-.1633*dx/len,-.1633*dy/len,.98658],tintBy(roof,1-.038*i));
    const towards=(k,t,h)=>pt(x+(u-x)*k+(peak[0]-x-(u-x)*k)*t,y+(v-y)*k+(peak[1]-y-(v-y)*k)*t,7.688+2.305*t+h);
    for(let j=0;j<45;j++){
      const t=(j+.5)/45;
      mesh.quad([towards(t,0,.01),towards(t+.0017,0,.01),towards(t+.0017,.99,.009),towards(t,.99,.009)],up,tintBy(roof,1.127));
    }
    mesh.quad([P,towards(.004,0,.031),pt(peak[0],peak[1],peak[2]+.054),R],null,fascia);
  }
}
function southFront(mesh,F,S,api){
  const {pt,band,face,brace}=F;
  const {line}=approach(mesh,F,S,api);
  const glass=(a,b,z,h,d,c)=>api.glass.quad([pt(a,d,z),pt(b,d,z),pt(b,d,h),pt(a,d,h)],F.n,c);
  const bronze=S.bronze;
  const ceiling=S.color(0xede1cb);
  const sky=[.311,.412,.473,HOUSE_SOUTH];
  // Narrow piers stand proud of the glass, which can be viewed across
  // the stair from the side. The rear screen closes the unmeasured hall.
  band(.464,23.415,-.74,sill,-.335,.028,S.ivory);
  band(.464,23.415,sill-.03,sill,-2.441,-.029,S.trim);
  band(.411,23.46,3.421,3.646,-2.431,.162,S.ivory);
  band(.34,25.09,3.576,3.713,-4.323,1.05,ceiling);
  band(.39,24.987,3.546,3.594,.059,1.026,S.night>.465?tintBy(S.lamp,.657):[.879,.819,.722,.5]);
  band(.38,23.423,3.126,3.23,-2.355,-1.07,tintBy(S.ivory,.71));
  face(.479,23.375,sill,3.443,-2.365,S.shadow);
  // The left light is a view across the hall. Model the dropped
  // ceiling, recessed lights, inner screen and floor in separate planes.
  const inside=S.night>.42;
  const pearl=inside?tintBy(S.lamp,.796):[.768,.725,.611,.5];
  const grey=inside?tintBy(S.warm,.436):[.392,.333,.242,.5];
  const lit=inside?S.lamp:[.867,.907,.871,.5];
  band(11.77,17.268,2.967,3.115,-2.331,-.372,pearl);
  face(11.762,14.287,.633,2.714,-2.019,tintBy(grey,.289),grey);
  face(11.762,14.287,2.632,2.994,-1.966,pearl);
  band(11.762,14.245,sill,sill+.025,-2.328,-.12,tintBy(grey,1.196));
  for(const s of [11.96,13.13,14.287]){
    band(s-.025,s+.014,.608,2.674,-2.04,-1.95,S.frame);
    band(s-.047,s+.051,2.914,2.978,-1.948,-.691,tintBy(grey,1.45));
    band(s-.027,s+.027,2.902,2.935,-1.861,-.783,lit);
  }
  for(const s of [12.533,13.611,14.221]){
    band(s-.131,s+.13,2.923,2.975,-1.144,-.982,tintBy(grey,.719));
    band(s-.103,s+.103,2.913,2.932,-1.113,-1.013,pearl);
  }
  for(const s of [12.512,12.966,13.42]){
    face(s,s+.374,1.483,1.861,-1.931,lit);
    face(s+.039,s+.273,1.769,1.802,-1.923,tintBy(grey,.629));
  }
  for(const s of [14.457,15.165,16.012,16.814]){
    band(s-.04,s+.014,sill,3.032,-2.151,-2.068,tintBy(bronze,.759));
    face(s+.017,s+.661,.665,2.624,-2.177,tintBy(grey,.246),tintBy(grey,.784));
    face(s+.019,s+.661,1.746,1.791,-2.159,S.trim);
  }
  band(14.337,17.013,2.601,2.819,-2.213,-2.08,S.dark);
  for(const s of [11.781,12.951,13.725])band(s,s+.134,sill+.023,sill+.034,-1.584,-.116,pearl);
  for(let i=0;i<11;i++){
    const x=.669+i*2.033;
    const c=S.night>.34&&i%3===1?S.warm:tintBy(S.glass,i%2?.53:.801);
    face(x,x+1.935,sill+.354,2.973,-2.312,tintBy(c,.33),c);
    if(i>4){
      face(x+.041,x+1.764,1.24,1.348,-2.293,S.frame);
      face(x+1.035,x+1.122,sill,3.035,-2.295,S.frame);
      face(x+.081,x+1.815,2.786,3.074,-2.293,tintBy(ceiling,.616));
    }
    band(x-.068,x+.052,sill,3.431,-2.252,-2.157,S.frame);
    if(i%2===0)band(x,x+1.514,3.339,3.413,-1.876,-1.667,S.night>.21?S.lamp:S.concrete);
  }
  for(const x of [5.742,11.499,17.393,23.176])
    band(x,x+.296,sill,3.528,-2.357,-.019,tintBy(S.ivory,.615));
  // The stair behind the east lights is visible in iih-ent1-2.jpg.
  face(18.393,22.969,.69,3.38,-2.087,tintBy(grey,.369),pearl);
  for(const x of [18.444,19.764,21.073,22.369]){
    face(x+.036,x+1.249,2.147,3.323,-2.069,tintBy(lit,.72),lit);
    face(x,x+.05,1.653,3.345,-2.056,S.dark);
  }
  brace(19.082,.631,21.925,3.431,-1.364,.319,1.611,S.concrete);
  brace(19.031,.576,21.907,3.399,-.53,.359,.058,pearl);
  band(21.679,23.038,2.901,3.159,-2.24,-.482,pearl);
  for(let j=0;j<14;j++){
    const x=19.13+j*.201,z=.822+j*.196;
    band(x,x+.224,z-.123,z,-2.176,-.549,S.trim);
  }
  brace(19.078,1.531,21.19,3.527,-.464,.047,.051,S.frame);
  for(let i=0;i<5;i++){
    const x=19.19+.478*i,z=.96+.466*i;
    band(x,x+.028,z,z+.693,-.517,-.483,S.frame);
  }
  const bays=[
    [.806,1.999,3.18,4.36,5.644],
    [6.096,7.39,8.706,10.019,11.333],
    [11.785,13.058,14.269,14.811,16.422,17.24],
    [17.879,18.9,19.95,21.045,22.15,23.242],
  ];
  for(const [i,posts] of bays.entries()){
    const left=posts[0],right=posts.at(-1);
    band(left,right,sill,sill+.096,-.103,.056,bronze);
    band(left,right,3.37,3.448,-.102,.051,bronze);
    band(left,right,3.412,3.546,.032,.19,tintBy(S.ivory,.741));
    if(i===2)band(15.621,15.651,2.912,3.395,-.073,.026,bronze);
    for(const [j,x] of posts.entries()){
      if(i===2&&j===1)face(x-.006,x+.006,sill,3.391,-.023,tintBy(bronze,1.72));
      else if(i!==2 || j!==3 && j!==4)band(x-.031,x+.031,sill,3.414,-.113,.049,bronze);
      else band(x-.018,x+.018,sill,2.758,-.122,-.038,bronze);
      if(j===0)continue;
      const a=posts[j-1];
      if(i===2&&j>=3){
        glass(a,x,2.917,3.383,-.033,sky);
        if(j===4)continue;
      }
      const h=i===2&&j>=3?2.739:3.378;
      glass(a,x,sill+.088,h,-.019,sky);
      if((j===1||j===3)&&i!==2)
        face(a+.034,x-.034,3.133,3.372,-.061,tintBy(S.dark,.773));
    }
  }
  for(const x of [11.43,17.643]){
    band(x-.032,x+.024,3.509,3.588,-.127,.488,S.trim);
    band(x-.019,x+.012,3.496,3.509,.012,.432,S.lamp);
  }
  // Upper south wing steps back behind a tiled parapet after bay two.
  band(.323,25.107,3.578,upper+.081,.358,1.075,S.ivory);
  band(.344,11.759,upper,7.564,.102,1.052,S.ivory);
  band(11.739,25.077,upper,5.045,.392,1.083,S.ivory);
  band(11.691,25.111,5.035,5.112,.348,1.104,S.trim);
  band(11.673,22.334,upper,7.56,-2.393,-2.021,tintBy(S.ivory,.474));
  band(11.452,11.76,upper,7.563,-2.16,1.053,tintBy(S.ivory,.638));
  for(const [i,x] of [3.085,8.717].entries())windows(F,S,x-1.827,x+1.827,1.053,4.947,1.946,4,i,i===1);
  for(const [i,x] of [14.399,20.057].entries()){
    windows(F,S,x-2.101,x+2.105,-2.01,4.101,2.797,4,i+1,i===0);
    band(x+2.417,x+2.805,upper,7.564,-2.021,.492,tintBy(S.ivory,.732));
  }
  const seed=api.seeded(2773);
  for(const [x,y,z] of [[12.908,-.389,4.692],[18.677,.023,4.926],[19.238,.014,4.926],
      [19.798,.014,4.926],[20.358,-.017,4.926],[10.794,.574,1.111],[22.412,.401,1.148]]){
    const upperBed=z>4.;
    const pot=upperBed?S.bronze:S.color(0x855e43);
    band(x-.225,x+.225,upperBed?3.976:sill,z,y-.188,y+.193,pot);
    band(x-.244,x+.244,z-.055,z+.017,y-.202,y+.21,tintBy(pot,1.245));
    band(x-.208,x+.208,z+.009,z+.021,y-.175,y+.165,S.shadow);
    pottedLeaves(mesh,F,S,line,seed,x,y,z+.019,upperBed);
  }
}
function sideWalls(mesh,F,S,api){
  const {at,band}=F;
  const east=(x,y0=-porch)=>wallFrame(mesh,at(x,y0),at(x,0),1,z0);
  const E=east(23.478),B=east(22.334,-22.505);
  const west=wallFrame(mesh,at(.321,0),at(.321,-porch),1,z0);
  const north=wallFrame(mesh,at(23.42,-1.889),at(.425,-1.889),1,z0);
  const ivory=S.ivory;
  band(22.241,23.471,upper,7.589,-8.585,-8.328,ivory);
  band(11.396,22.381,upper,7.594,-22.568,-22.355,tintBy(ivory,.787));
  E.band(.149,22.535,-.43,.354,0,.104,S.joint);
  const projected=east(24.661);
  const kit=approach(mesh,projected,S,api);
  projected.band(18.478,22.566,3.054,3.087,-1.245,.028,S.trim);
  for(const x of [18.999,21.36]){
    kit.line([x,.083,2.507],[x,.083,7.557],.061,S.trim,9);
    for(let k=0;k<4;k++)kit.line([x,.083,2.701+1.391*k],[x,.083,2.772+1.391*k],.072,S.joint,8);
  }
  projected.band(20.235,21.107,3.246,3.958,.014,.047,S.concrete);
  for(let i=0;i<5;i++)
    projected.face(20.302,20.98-.092*(i%2),3.418+i*.086,3.432+i*.086,.057,S.joint);
  const aside=wallFrame(mesh,at(24.66,-1.89),at(23.42,-1.89),1,z0);
  const pipe=approach(mesh,aside,S,api);
  pipe.line([1.035,.08,2.132],[1.035,.08,7.555],.063,S.trim,9);
  E.band(9.185,13.997,3.798,4.051,-.33,.019,S.ivory);
  E.band(10.198,16.104,4.067,4.241,-.377,.059,ivory);
  // Half-height protective panels over the end of the stair wall.
  for(let i=0;i<4;i++){
    const x=10.268+1.452*i;
    E.band(x,x+1.428,4.269,4.943,-.156,-.062,S.dark);
    E.band(x,x+.042,4.174,5.017,-.153,-.019,S.trim);
  }
  E.band(10.188,16.133,4.985,5.053,-.163,-.011,S.trim);
  for(const x of [16.321]){
    const {line}=approach(mesh,E,S,api);
    line([x,.115,2.337],[x,.115,7.586],.061,S.trim);
    for(let k=0;k<4;k++)line([x,.115,2.591+1.486*k],[x,.115,2.676+1.486*k],.071,S.dark);
  }
  windows(E,S,.49,2.741,.012,.621,2.668,3,3);
  windows(B,S,.574,4.395,.014,4.897,1.953,4,1,true);
  windows(B,S,10.11,13.284,.014,4.883,1.974,3,2);
  const doorway=east(21.552,-22.505);
  houseUpperDoor(mesh,F,doorway,S,api);
  // The lower floor behind the north wall lies below the road.
  for(const [i,x] of [2.5675,6.2145,11.835,16.171,20.913].entries()){
    const a=i<2?.9785:i===2?1.352:1.094;
    windows(north,S,x-a,x+a,.016,4.969,1.771,3,i,i===4);
    if(i>=2)windows(north,S,x-a,x+a,.016,1.062,1.94,3,3-i);
    else for(const d of [-.366,.366]){
      north.band(x+d-.111,x+d+.117,7.033,7.153,0,.22,S.trim);
      north.band(x+d-.119,x+d+.125,6.995,7.035,.044,.229,S.frame);
    }
  }
  for(let j=0;j<4;j++){
    for(const level of [0,1]){
      const x=4.057+j*5.499;
      windows(west,S,x-1.807,x+1.807,.016,1.318+level*3.633,1.889,4,j+level,j===level);
    }
  }
}
