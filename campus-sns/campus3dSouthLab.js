// 南実験棟2。個別の庇の幅・位置と植栽帯の形は 09LD4666 の点群、
// 扉の色・窓割り・換気扇は大学のアクセシビリティマップの玄関写真を参照。
// The s axis starts at the south end. d is positive towards the road.
// Keep the source shells and original editing coordinates intact.
import { wallFrame, tintBy } from "./campus3dEnvelope.js";

const plantSetbacks = [
  // tree number, distance along west wall, old offset, revised offset
  [23,55.2,1.8,1.3], [24,39.4,.8,1.18], [25,23,.4,1.23],
  [26,4,.8,1.16], [32,31.4,-.6,1.29], [33,11.2,0,1.24]
];

export function southLabPlanting(features, xy, ll) {
  const host=features.find(f=>f.id==="se2-main");
  if(host?.coords?.length!==4)return features;
  const [a,,,b]=host.coords.map(xy);
  const west=wallFrame(null,a,b,-1,0);
  if(Math.abs(west.length-57.65)>.1)return features;
  const patches=new Map();
  for(const [i,s,prev,d] of plantSetbacks) {
    const tree=features.find(f=>f.id==="s4av-ginkgo-"+i);
    if(!tree || tree.type!=="tree")continue;
    const delta=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1]);
    const foot=xy(tree.coords[0]);
    if(delta(foot,west.at(s,prev))>.08)continue; // respect manual moves
    const base=west.at(s,d);
    patches.set(tree,{...tree,coords:[ll(base)]});
    const bed=features.find(f=>f.id==="ginkgo-bed-"+i);
    if(bed?.coords?.length!==4)continue;
    const ring=bed.coords.map(xy);
    const centre=ring.reduce((c,p)=>[c[0]+p[0]/4,c[1]+p[1]/4],[0,0]);
    if(delta(centre,foot)<.08)patches.set(bed,{...bed,coords:ring.map(([x,y])=>ll([x+base[0]-foot[0],y+base[1]-foot[1]]))});
  }
  return patches.size ? features.map(f=>patches.get(f)||f) : features;
}

// The two end doors in the first sketch were behind mature tree trunks.
// Five lintels at T.P. 35.1, with the broader second and fourth bays.
// Reference photos show the apertures closed. No fictitious indoor route.
export const labEntries=[
  // centre, width, leaves, paint RGB, shade width
  [6.28,1.61,2,[.833,.395,.427],2.38],
  [16.42,1.69,2,[.18,.622,.434],2.61],
  [19.92,1.32,2,[.508,.557,.574],2.13],
  [27.02,2.69,4,[.044,.492,.815],3.48],
  [47.25,2.82,4,[.815,.755,.66],3.27]
];

function isLab(f,ring) {
  return f.id==="se2-main" && ring.length===4 && Math.abs(f.height-5.4)<.01 &&
    Math.abs(Math.hypot(ring[0][0]-ring[3][0],ring[0][1]-ring[3][1])-57.65)<.1 &&
    f.windows?.filter(w=>w.kind==="door" && w.bottom===.18 && w.top===2.48).length===5;
}

// Outside cabinets are drawn and collided against from the same outlines.
export function labCabinets(m,f,ring,g,night,obstacle) {
  if(!isLab(f,ring))return;
  const w=wallFrame(m,ring[0],ring[3],-1,g);
  const c=rgb=>tintBy(rgb,1-.71*night);
  const body=c([.7,.679,.605,1]), foot=c([.44,.429,.383,1]);
  const inside=c([.198,.209,.209,1]), grille=c([.55,.554,.548,1]);
  for(const [s,h] of [[10.16,.72],[13.31,.62],[18.2,.59],[21.4,1.54],[24.5,.71],[29.99,.83],[32.46,.76]]) {
    const a=s-.436,b=s+.436,d=.539;
    if(obstacle)obstacle([w.at(a,.09),w.at(b,.09),w.at(b,d),w.at(a,d)],g+.172,g+h+.269);
    if(!m)continue;
    for(const x of [a+.08,b-.17])w.band(x,x+.09,.172,.273,.104,d,foot);
    w.band(a,b,.27,.27+h,.1,d,body);
    for(let j=0;j<(h>1?2:1);j++) {
      const low=.347+j*.73,height=Math.min(h-.153,.62);
      w.face(a+.063,b-.174,low,low+height,.55,inside);
      for(let k=0;k<12;k++)w.face(a+.069,b-.179,low+k*height/12,low+(k+.42)*height/12,.557,grille);
    }
    w.face(b-.152,b-.042,h+.096,h+.157,.55,grille);
    w.face(b-.152,b-.052,h+.169,h+.19,.55,inside);
  }
}

// Only regenerate the legacy west wall. Keep the doors as actual closed
// leaves with a transom, a kick plate, painted stiles and small glazed lites.
export function southLabFront(m,f,ring,g,night,xy,ll) {
  if(!isLab(f,ring))return f;
  const west=wallFrame(m,ring[0],ring[3],-1,g);
  const locate=p=> {
    const [x,y]=xy(p);
    return (x-ring[0][0])*west.n[1]-(y-ring[0][1])*west.n[0];
  };
  const entries=f.windows.filter(w=>w.kind==="door");
  if(!entries.every((w,i)=>Math.abs(locate(w.coords[0])-.8-[4.35,15.2,20.1,27,38.8][i])<.045))return f;
  const paint=(r,g,b)=>tintBy([r,g,b,1],1-.71*night);
  const trim=paint(.74,.736,.696), cement=paint(.597,.565,.513), iron=paint(.244,.222,.209);
  const base=paint(.491,.469,.436), white=paint(.859,.854,.801), worn=paint(.609,.566,.495);
  const dark=paint(.095,.118,.122), glass=paint(.251,.312,.341);
  const {band,face}=west;
  const length=west.length;
  // Drip grooves, joints and narrow surface-mounted cable trays.
  band(-.02,length+.02,5.809,5.88,-.282,.042,cement);
  band(.03,length-.03,5.763,5.789,.012,.034,base,false);
  face(.015,length-.015,.18,.74,.015,base,white);
  band(0,length,.138,.213,.01,.05,cement);
  for(const [z,a,c] of [[2.851,.067,iron],[2.936,.036,worn],[3.013,.046,iron]]) {
    band(.14,length-.14,z,z+a,.081,.127,c);
  }
  for(let i=0;i<21;i++) {
    const x=.255+i*2.851;
    band(x,x+.041,2.818,3.089,.02,.154,base,false);
  }
  for(const x of [3,11.51,17.82,23.51,28.84,38.2,45.37,55.76]) {
    band(x,x+.067,.21,2.8,.022,.13,cement);
    for(let j=0;j<3;j++)band(x-.017,x+.084,.43+j*1.07,.464+j*1.07,.074,.141,iron,false);
  }
  const windows=f.windows.filter(w=>{
    if(w.kind==="door")return false;
    if(w.kind!=="dark" || w.bottom!==1.08 || w.top!==2.48)return true;
    const p=xy(w.coords[0]);
    return Math.abs((p[0]-ring[0][0])*west.n[0]+(p[1]-ring[0][1])*west.n[1])>.03;
  }).map(w=>w.kind==="dark" && !w.recess ? {...w,recess:.164,sill:.124,rows:w.rows||[w.bottom+.62],frame:"bronzeSash"} : w);
  for(const [s,width] of [[1.35,1.94],[4.11,1.82],[9.29,2.07],[12.96,1.93],[22.41,1.95],
    [24.61,1.88],[30.14,2],[33.43,2],[36.74,2],[40.06,2.01],[43.46,2],[51.38,2],[54.62,2],[56.64,1.41]]) {
    windows.push({kind:"dark",panes:2,bottom:1.036,top:2.649,coords:[ll(west.at(s+width/2,0)),ll(west.at(s-width/2,0))],
      rows:[1.761,2.27],frame:"bronzeSash",recess:.138,sill:.097});
    band(s-width/2-.021,s+width/2+.021,1.01,1.049,.002,.089,iron,false);
  }
  for(const [i,[s,w,count,hue,size]] of labEntries.entries()) {
    const panel=paint(...hue), off=tintBy(panel,.725);
    const a=s-w/2,b=s+w/2,d=size*.5;
    face(a-.102,b+.102,.167,2.887,.027,dark);
    for(const x of [a-.096,b+.009])band(x,x+.084,.177,2.878,.009,.131,off);
    band(a-.087,b+.087,2.802,2.875,.01,.14,off);
    face(a,b,.198,2.788,.062,off,panel);
    for(let j=0;j<count;j++) {
      const x=a+j*w/count, y=x+w/count;
      face(x+.009,y-.009,.193,2.797,.083,tintBy(panel,.91),panel);
      const l=x+.106,r=y-.106;
      for(const [lo,hi] of i===2?[[1.134,1.908]]:[[1.121,1.607],[1.672,2.017],[2.084,2.581]]) {
        face(l-.018,r+.018,lo-.018,hi+.018,.094,off);
        face(l,r,lo,hi,.103,glass,dark);
        face(l,r,hi-.021,hi,.114,base);
      }
      band(x+.014,y-.014,.189,.24,.084,.117,off,false);
      if(j===count/2 || j===count/2-1) {
        const k=j===count/2 ? x+.039 : y-.084;
        band(k,k+.044,1.156,1.412,.093,.168,iron);
      }
      if((i+j)%3===1)face(l+.03,r-.064,1.223,1.379,.117,white);
      if(i===2)for(let k=0;k<11;k++)face(l,r,2.019+.052*k,2.052+.052*k,.127,iron);
    }
    // Concrete hoods project into the light, with a turned down front lip.
    band(s-d,s+d,3.024,3.19,0,.891,trim);
    band(s-d,s+d,3.012,3.087,.892,.935,cement,false);
    band(s-d,s+d,3.157,3.188,.892,.941,worn,false);
    band(s-.359,s+.359,2.966,3.025,.33,.452,white);
    band(b+.156,b+.393,1.661,1.736,.059,.116,iron);
    face(b+.17,b+.38,1.696,1.719,.129,white);
  }
  // A few small extraction grilles at upper floor level. No duplicate
  // geometry across the through passages or editor openings.
  for(const i of [1,6,10,14]){
    const p=1.8+3.35*i;
    band(p-.58,p-.067,3.943,4.582,-.05,.1,cement);
    face(p-.534,p-.11,3.99,4.526,.111,iron);
    for(let k=0;k<7;k++)face(p-.53,p-.113,4+.074*k,4.025+.074*k,.128,worn);
  }
  labCabinets(m,f,ring,g,night);
  return {...f,windows};
}
