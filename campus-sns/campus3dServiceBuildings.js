// 棟高・軒高・棟の偏心は地盤と屋根上面の横断から決める。
// 日陰になる壁の目地、建具と室外設備は近隣の似た外装も参考にした推定。
import {frontage,glazing} from "./campus3dDistrictFront.js";
import {tintBy,up} from "./campus3dEnvelope.js";
import {ROOF,finish} from "./campus3dSunMaterials.js";

function downpipe({band,face},S,x,high) {
  band(x-.047,x+.047,-.143,high,.085,.179,S.trim);
  face(x-.028,x+.013,.242,high-.212,.183,S.metal);
  for(let z=.375;z<high;z+=1.624)band(x-.071,x+.071,z,z+.041,.024,.189,S.shade);
}
function shutter({band,face},S,a,b,z,h) {
  const head=h+.213;
  face(a-.082,b+.082,z,head,.047,S.ink);
  face(a,b,z+.056,h,.084,S.trim,S.sill);
  const n=Math.ceil((h-z)/.107);
  for(let j=1;j<n;j++){
    const y=z+j*(h-z)/n;
    face(a,b,y-.011,y+.011,.089,S.shade);
  }
  band(a-.17,b+.17,h,head,-.013,.334,S.metal);
  for(const x of [a,b])band(x-.067,x+.067,z,head,.013,.19,S.metal);
  band(a,b,z+.067,z+.114,.084,.14,S.joint);
}

function postOffice({make,S}){
  const w=make(2);
  const trim=tintBy(S.stone,.832),sash=tintBy(S.canopy,.762);
  // Existing apertures including their panes are left intact.
  for(let i=0;i<4;i++){
    const e=make(i);
    e.band(-.049,e.L+.049,2.994,3.259,-.082,.144,trim);
    e.band(-.076,e.L+.076,3.228,3.293,-.218,.192,S.shade);
    e.face(.01,e.L-.01,-.35,.085,.016,S.dark);
  }
  for(const x of [.312,10.802])downpipe(w,S,x,3.017);
  for(const [a,b] of [[.696,2.395],[3.745,6.535],[6.945,9.175]]) {
    w.band(a-.057,b+.05,1.008,1.067,-.007,.098,trim);
    w.band(a-.026,b+.026,1.883,1.932,-.03,.043,sash);
    for(const x of [a,b])w.band(x-.024,x+.024,1.038,2.207,-.042,.038,sash);
    w.band(a-.109,b+.107,2.242,2.311,.004,.257,S.metal);
  }
  for(const [x,width] of [[3.05,1.614],[9.843,1.368]]){
    const a=x-width*.5,b=x+width*.5;
    w.band(a,b,2.317,2.382,.038,.926,trim);
    w.band(a,b,2.316,2.412,.916,.975,S.shade);
    w.band(x-.314,x+.316,2.286,2.315,.229,.362,S.lamp);
    for(const t of [a+.094,b-.094]){
      w.band(t-.03,t+.03,2.258,2.319,.015,.886,S.shade);
      w.band(t-.033,t+.033,2.083,2.287,.009,.183,S.shade);
    }
    w.band(x-.566,x+.564,.019,.109,0,.392,S.stone);
  }
  // The manual door has a dark transom, a short pull and a light label.
  w.face(2.675,3.426,.147,2.153,.009,S.trim,S.shade);
  w.face(2.692,3.412,1.036,2.111,.017,S.ink,S.glass);
  w.face(2.742,3.121,1.48,1.611,.023,S.light);
  for(let j=0;j<3;j++)w.face(2.784,3.093,1.505+j*.031,1.517+j*.031,.026,S.shade);
  w.band(3.276,3.312,.83,1.235,.018,.111,S.metal);
  w.band(2.681,3.416,.171,.291,.014,.029,S.sill);
  w.band(6.636,6.691,.118,2.896,.014,.074,S.trim);
  for(let i=0;i<6;i++)w.face(6.53,6.896,.487+i*.265,.517+i*.265,.047,S.trim);
}

function roof({make,S},f) {
  const e=make(f.serviceEdge),{L,lip,band}=e;
  const {low,ridge:r,depth:d}=f.serviceRoof;
  const wide=f.serviceBlock==="aux-17";
  const h=f.height,far=wide?low:low-.131;
  const over=wide?.237:.394;
  const a=-over,b=L+over;
  const q=f.serviceBlock==="mono";
  const c=finish(wide?S.light:q?S.trim:S.joint,ROOF);
  const nearH=low-over*(h-low)/r+.034,farH=far-over*(h-far)/(d-r)+.034;
  lip(a,b,nearH,h+.034,over,-r,c);
  lip(a,b,h+.034,farH,-r,-d-over,c);
  // The raised standing seams follow the fall on the two sides.
  const N=Math.round((b-a)/(wide?.946:q?.619:.77));
  const seam=tintBy(c,wide?.853:1.24);
  for(let i=0;i<=N;i++){
    const s=a+(b-a)*i/N,w=(i===0||i===N)?.081:.022;
    lip(s-w,s+w,nearH+.027,h+.061,over,-r,seam);
    lip(s-w,s+w,h+.061,farH+.027,-r,-d-over,seam);
  }
  band(a-.024,b+.024,h+.014,h+.121,-r-.167,-r+.167,S.metal);
  band(a,b,nearH-.123,nearH+.035,over-.112,over+.04,S.metal);
  band(a,b,farH-.123,farH+.035,-d-over-.04,-d-over+.112,S.metal);
  if(wide){
    // 09LD4655. A broad plain strip separates the ribbed slopes.
    const z1=h+.117;
    lip(a,b,z1-.103,z1,-r+3.016,-r,S.sill);
    lip(a,b,z1,z1-.103,-r,-r-3.016,S.sill);
    for(let i=0;i<8;i++){
      const s=.87+i*(L-1.81)/7;
      for(const j of [-1,1]){
        const k=j===1?over-.416:-d-over+.413;
        lip(s-.169,s+.179,j===1?low+.058:h+.085,j===1?h+.085:low+.058,
          j===1?k:-r-3.035,j===1?-r+3.035:k,S.stone);
      }
    }
  }
}

function printRow(ctx,f) {
  const {make,S}=ctx,warehouse=f.serviceBlock==="aux-98";
  const h=f.serviceRoof.low;
  for(let i=0;i<4;i++){
    const e=make(i),{L,face,band}=e;
    face(0,L,-.531,.436,.014,S.dark);
    band(-.027,L+.027,.414,.502,.012,.061,S.stone);
    if(i%2!==f.serviceEdge%2){
      // Vertical gable bargeboards over the end wall.
      const a=i===((f.serviceEdge+1)%4)?f.serviceRoof.ridge:L-f.serviceRoof.ridge;
      const near=i===((f.serviceEdge+1)%4);
      e.brace(-.152,h-(near?.012:.143),a,f.height+.061,.058,.146,.135,S.trim);
      e.brace(a,f.height+.061,L+.152,h-(near?.143:.012),.058,.146,.135,S.trim);
      for(let j=0;j<7;j++)face(a-.47,a+.47,h-.556+j*.071,h-.509+j*.071,.043,S.shade);
      continue;
    }
    for(const x of [.271,L-.284])downpipe(e,S,x,h-.094);
    const front=i===f.serviceEdge;
    const n=warehouse?3:8;
    for(let j=0;j<n;j++) {
      const w=(L-1.01)/n,x=.505+j*w;
      if(front&&j===(warehouse?1:0)){
        shutter(e,S,x+.168,x+w-.167,.027,h-.763);
      }else if(front&&!warehouse&&j===6){
        glazing(e,S,x+.233,x+2.254,.169,2.742,2);
        band(x+.022,x+2.515,2.936,3.059,-.056,1.037,S.trim);
      }else{
        glazing(e,S,x+.287,x+w-.241,warehouse?1.891:1.211,h-.616,3,.091,0,warehouse?0:.537);
      }
      if(j)band(x-.044,x+.044,.044,h-.214,.012,.084,S.stone);
    }
  }
  roof(ctx,f);
}

// Large structure alongside the ground. Keep the high openings out of
// the road and the field. Upper panes and bracing are approximate.
function fieldHall(ctx,f){
  const {S,make}=ctx;
  const h=f.serviceRoof.low;
  for(let i=0;i<4;i++){
    const e=make(i),{face,band,L}=e;
    const n=i%2?10:3,dx=L/n;
    face(0,L,-.266,1.645,.014,S.stone,S.sill);
    face(0,L,1.645,h-.069,.018,S.sill,S.light);
    for(const z of [1.427,4.955,9.516,12.783])band(0,L,z,z+.143,.01,.177,S.metal);
    for(let j=0;j<n;j++){
      const x=j*dx,y=x+dx;
      if(i%2){
        glazing(e,S,x+.283,y-.282,9.915,11.826,5,.088,0,.597);
        if(i===3)for(const m of [.397,.833])band(x+m,x+m+.096,1.472,9.274,.042,.136,S.trim);
        if(i===1){
          for(let k=1;k<=9;k++){
            const a=x+.233+(dx-.466)*k*.1;
            face(a-.013,a+.013,1.683,9.151,.049,S.frame);
          }
          band(x,y,9.362,9.543,.07,.628,S.trim);
        }
      }else{
        for(let k=0;k<10;k++)face(x+.977,y-.968,9.932+k*.112,10.016+k*.112,.038,S.shade);
      }
      if((i===0&&j===1)||(i===1&&j===0)||(i===2&&j===0)){
        shutter(e,S,x+.589,y-.595,.037,4.339);
        band(x+.292,y-.285,4.648,4.761,.034,.745,S.sill);
      }
      band(x-.124,x+.142,.014,h-.026,.008,.218,S.metal);
      if(j%3===1)downpipe(e,S,x+.257,h-.134);
    }
  }
  roof(ctx,f);
}

// West side faces the service lane between Administration 3 and 5.
function officeYard(ctx,f,ring) {
  const {S,make,mesh,ground}=ctx;
  const h=f.height;
  mesh.polygon([ring],ground+h+.024,up,finish(S.sill,ROOF));
  for(let i=0;i<ring.length;i++){
    const e=make(i),{L,band,face}=e;
    face(0,L,-.574,.221,.017,S.stone);
    face(0,L,.221,h-.12,.018,S.sill,S.light);
    band(-.034,L+.034,h-.161,h+.064,-.162,.211,S.trim);
    if(L<3.19)continue;
    const n=Math.round(L/3.742);
    for(let j=0;j<n;j++){
      const a=j*L/n,b=(j+1)*L/n;
      band(a-.073,a+.073,.132,h-.102,.009,.134,S.metal);
      if(i===0||i===2){
        if((i===0&&j===1)||(i===2&&j===0)){
          shutter(e,S,a+.293,b-.271,.014,2.746);
        }else glazing(e,S,a+.238,b-.193,1.21,2.763,3,.082,0);
      }else{
        glazing(e,S,a+.476,b-.428,2.337,3.138,3,.081,0,0);
        for(let k=1;k<10;k++){
          const s=a+k*(b-a)*.1;
          face(s-.021,s+.021,.417,2.291,.05,S.frame);
        }
      }
    }
    if(i===0||i===2) {
      band(0,L,3.031,3.11,0,1.018,S.trim);
      band(0,L,3.061,3.171,.997,1.054,S.frame);
    }
    downpipe(e,S,L-.232,h-.051);
  }
  const t=make(0);
  for(const [a,b] of [[-.12,5.975],[5.975,12.674]]) {
    const z=a<0?h+.099:h+.342,w=a<0?h+.342:h+.099;
    t.lip(-.17,18.2,z,w,-a,-b,S.sill);
    for(let j=1;j<32;j++)t.lip(j*.572-.017,j*.572+.017,z+.024,w+.024,-a,-b,S.metal);
  }
  t.band(-.191,18.237,h+.306,h+.437,-6.174,-5.851,S.metal);
  for(let j=0;j<4;j++){
    const r=2.365+j*4.603;
    t.lip(r-1.47,r+1.46,h+.072,h+.176,.154,-2.845,j%2?S.frame:S.light);
  }
}

function serviceRows({mesh,make,S,ground},f,ring) {
  const k=f.serviceBlock,h=f.height,edge=f.serviceEdge;
  const big=k==="intl", long=k==="aux-89";
  const mech=k==="aux-109", narrow=k==="aux-110";
  const tone=finish(k==="aux-107"?S.dark:long?S.stone:mech?S.metal:S.sill,ROOF);
  mesh.polygon([ring],ground+h+.021,up,tone);
  for(let i=0;i<4;i++){
    const e=make(i),{L,face,band}=e;
    face(.002,L-.002,-.361,.274,.014,S.shade);
    face(.002,L-.002,.275,h-.062,.014,big?S.stone:S.frame,S.sill);
    band(-.071,L+.071,h-.112,h+.065,-.142,.164,S.metal);
    if(mech) {
      const n=Math.round(L);
      for(let j=0;j<n;j++)for(let r=0;r<3;r++){
        const a=L*j/n,b=L*(j+1)/n,y=.192+r*.975;
        band(a+.022,b-.022,y,y+.929,.048,.089,S.trim,false);
        face(a+.113,b-.113,y+.11,y+.826,.098,S.sill,S.frame);
      }
      continue;
    }
    if((i+edge)%2===0){
      const n=big?6:long?5:Math.max(2,Math.round(L/3.4));
      for(let j=0;j<n;j++){
        const a=j*L/n,b=(j+1)*L/n;
        band(a-.054,a+.054,.101,h-.071,.015,.121,S.trim);
        if(i===edge&&(j===0||narrow||long&&j===3)){
          shutter(e,S,a+.197,b-.224,.017,Math.min(3.15,h-.393));
        }else{
          const high=h-(big?.65:.535);
          glazing(e,S,a+.211,b-.222,Math.max(.941,high-(narrow?.49:big?1.292:.922)),high,3,.064,0,0);
        }
        if(big&&j>0)glazing(e,S,a+.303,b-.296,.959,2.084,3,.087,0);
      }
      if(big)band(0,L,2.636,2.774,-.039,.38,S.trim);
    }
    if(i===edge||i===(edge+2)%4)downpipe(e,S,L-.224,h-.036);
  }
  const e=make(edge);
  const d={intl:4.877,"aux-89":8.017,"aux-104":6.281,"aux-107":4.344,"aux-109":4.008,"aux-110":3.14,"aux-114":3.825}[k];
  const N=Math.round(e.L/(mech?1:.613));
  const seam=tintBy(tone,.834);
  for(let i=0;i<N;i++){
    const a=e.L*i/N;
    e.band(a-.017,a+.017,h+.018,h+.067,-d,.012,seam,false);
    if(mech)for(let j=0;j<4;j++)
      e.band(a+.172,a+.863,h+.028,h+.089,-j-.831,-j-.141,S.light);
    if(long&&i%4===1)e.lip(a+.037,a+.337,h+.031,h+.031,-4.025,-7.935,tintBy(S.brick,.946));
  }
  if(k==="aux-104"){
    e.band(4.259,5.262,h+.017,h+.266,-3.885,-2.925,S.trim);
    e.band(4.429,5.09,h+.246,h+.639,-3.697,-3.093,S.joint);
    e.band(4.32,5.182,h+.636,h+.707,-3.801,-3.019,S.metal);
  }
}

export function serviceBuildings(mesh,f,ring,g0,S,api) {
  const ctx=frontage(mesh,ring,g0,S,api);
  if(f.serviceBlock==="post")return postOffice(ctx);
  if(f.serviceBlock==="aux-17")return fieldHall(ctx,f);
  if(f.serviceBlock==="aux-70")return officeYard(ctx,f,ring);
  if(f.serviceRoof)return printRow(ctx,f);
  return serviceRows(ctx,f,ring);
}
