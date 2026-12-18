// Pieces visible beyond the doors and in front of the office. The
// clock centre was triangulated in six frames (8.43 through 10.34 s).
import {objectFrame} from "./campus3dJoinery.js";
import {readingClock} from "./campus3dLibraryFittings.js";
import {storeColor} from "./campus3dSouthStoreMaterials.js";
import {storeAngle} from "./campus3dSouthStorePlan.js";
import {textCells} from "./campus3dSignText.js";
import {coop} from "./campus3dSouthCoopPlan.js";

const coat=v=>storeColor(v,126),metal=v=>storeColor(v,125);
const white=coat(0xe5dfcf),sheet=coat(0xe6e7e5),ink=coat(0x24231e),dark=coat(0x121816);
const slate=coat(0x172226),paper=coat(0xfff8df),ochre=coat(0xe8db89),red=coat(0xb35041);
const smoke=metal(0x575451),bright=metal(0xd6d1bb),metallic=metal(0x928d81);
const face=(m,h)=>objectFrame(m,h,[0,0],storeAngle);
const stamp=(put,x,z,w,h,s,col)=>{
  const line=textCells(s,h);
  if(!line?.w)return;
  const scale=w/line.w;
  for(const [l,v,d,b] of line.rects)put(x+l*scale,x+(l+d)*scale,z+v,z+v+b,col);
};

export function coopLetter(m,h){
  const [x,y]=coop.board;
  const F=face(m,h).at(x,y,0,Math.PI/2);
  // Continuous bends at the two feet. Tilt the sheet about its lower rail.
  for(const dx of [-.217,.217]){
    const path=[[.18,.024],[-.227,.024],[-.248,.036],[-.247,.071],
      [-.134,.425],[.138,1.073]];
    for(let i=1;i<path.length;i++)F.tube([dx,...path[i-1]],[dx,...path[i]],.011,ink,ink,7);
    F.box(dx-.012,dx+.012,.103,.171,.009,.024,ink);
  }
  F.tube([-.221,-.188,.211],[.222,-.188,.211],.012,ink,dark,7);
  const a=.414,c=Math.cos(a),s=Math.sin(a);
  const rect=(u,v,l,r,d,col)=>{
    const p=(t,k)=>[t,-.159+s*k-c*d,.403+c*k+s*d];
    F.face(p(u,l),p(v,l),p(v,r),p(u,r),[0,-c,s],col);
  };
  rect(-.327,.327,0,.747,-.004,metallic);
  rect(-.327,.327,0,.747,.003,sheet);
  rect(-.226,.217,.036,.721,.005,slate);
  const put=(a,b,z,w,k)=>rect(a,b,z,w,.011,k);
  stamp(put,-.188,.646,.359,.044,"生協本部",paper);
  stamp(put,-.181,.57,.341,.038,"組合員窓口",paper);
  for(const y0 of [.14,.253,.411,.497])
    for(let k=0;k<3;k++){
      const z=y0-k*.021,r=k===2?.076:.176;
      rect(-.193,-.067,z,z+.008,.008,k===0?ochre:sheet);
      rect(-.045,r,z,z+.011,.008,k===0?ochre:sheet);
    }
  for(const t of [-.214,.214]){
    rect(t-.017,t+.017,0,.033,.013,smoke);
    rect(t-.016,t+.016,.726,.747,.013,bright);
  }
}

function officeBoard(F){
  F.box(-.628,.154,.000,.014,.992,1.631,paper);
  F.plane(-.595,.136,-.002,1.547,1.606,red);
  for(const t of [-.563,-.282,-.034]){
    const c=t<-.3?coat(0x3d6580):t<-.08?ochre:coat(0xbaa24b);
    F.plane(t,t+.16,-.003,1.212,1.477,c);
    for(let i=0;i<4;i++)F.plane(t,t+.153-i%2*.042,-.004,1.149-.036*i,1.16-.036*i,smoke);
  }
}

export function coopOffice(m,z,clocks,items){
  const G=face(m,z);
  const F=G.at(95.866,-126.271,0,Math.PI/2);
  readingClock(F.at(0,-.008,1.934),clocks,.154);
  for(const t of [-.694,.385])F.box(t-.006,t+.006,-.008,.003,.003,2.277,bright);
  F.box(-.771,.436,-.031,.016,.009,.077,metallic);
  for(let i=0;i<3;i++){
    const a=-.755+.397*i;
    F.box(a,a+.393,-.004,.006,.082,.967,white);
    F.box(a+.084,a+.115,-.016,-.003,.912,.946,smoke);
  }
  F.box(.157,.364,-.009,-.002,1.104,1.568,ochre);
  for(let i=0;i<4;i++)F.box(.196,.318-i%2*.041,-.015,-.008,1.168+i*.101,1.179+i*.101,ink);
  for(const t of [-.678,.214])F.box(t-.009,t+.009,-.008,.003,.003,2.277,bright);
  F.box(-1.973,.443,-.011,.143,2.259,2.297,metallic);
  // Left of the service opening is the darker back of the partition.
  F.box(-1.969,-.784,-.012,.011,.065,2.25,coat(0x655d4d));
  F.box(-2.064,-.856,-.03,.013,1.933,1.976,metallic);
  for(const t of [-1.861,-1.574,-1.249]){
    F.box(t-.1,t+.104,-.029,-.017,.977,1.225,coat(0x514c49));
  }
  // A low entrance mat and a cream return on the near side of the
  // display. These pieces are flush with the floor or the casework.
  G.box(97.192,98.362,-125.508,-123.905,.004,.011,coat(0x574e41));
  G.box(95.669,95.878,-127.1,-125.816,2.226,2.26,coat(0xd1cbbf));
  const cabinet=G.at(97.104,-122.11,0,Math.PI/2);
  cabinet.box(-.479,.486,-.011,.074,.012,1.558,white);
  cabinet.box(-.495,.492,.074,.524,1.574,1.606,white);
  cabinet.box(-.474,.483,-.035,.076,1.557,1.595,metallic);
  for(const w of [-.435,.035])cabinet.box(w,w+.391,-.018,-.011,.066,1.524,sheet);
  for(const t of [-.044,.012])cabinet.box(t,t+.026,-.024,-.017,1.131,1.186,smoke);
  // An off-white ceiling with drop rods. Lights remain in the
  // building inventory, so a change of level never draws a second set.
  G.box(90.14,98.318,-130.646,-118.703,2.906,2.925,coat(0xd2cdbf));
  for(const it of items){
    if(!it.coopLight)continue;
    const [x,y,h]=it.coopLight;
    if(h<2.6)for(const d of [-.463,.463]){
      G.box(x+d-.007,x+d+.007,y-.006,y+.006,h+.04,2.908,metallic);
      G.box(x+d-.025,x+d+.025,y-.041,y+.041,2.886,2.907,bright);
    }
    G.box(x-.638,x+.638,y-.084,y+.084,h+.022,h+.078,bright);
    G.box(x-.64,x+.641,y-.069,y+.069,h-.004,h+.024,coat(0xffffeb));
    for(const d of [-.042,.042])G.tube([x-.626,y+d,h-.008],[x+.626,y+d,h-.008],.02,coat(0xfffff1),bright,6);
  }
  // Use the depth and edges of the original counter. Positions of
  // partitions and reference sheets behind the glazing are approximate.
  for(const y of [-129.595,-127.798,-125.996,-124.195,-122.394,-120.596]){
    G.box(93.193,93.21,y-.006,y+.006,.057,.977,metallic);
  }
  G.box(92.57,93.24,-129.613,-120.585,.974,1.014,coat(0xb6a787));
  G.box(93.19,93.209,-129.603,-120.596,0,.067,smoke);
  for(const y of [-128.392,-126.595,-122.81]){
    const H=G.at(92.458,y,1.02,Math.PI/2);
    H.box(-.263,.263,.019,.089,.109,.462,smoke);
    H.box(-.126,.126,.017,.271,0,.017,smoke);
    H.box(-.034,.034,.079,.136,.01,.171,metallic);
    for(let i=0;i<6;i++)H.plane(-.156,.156,.016,.301-.016*i,.305-.016*i,slate);
  }
}
