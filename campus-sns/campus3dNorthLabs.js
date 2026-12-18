// 北実験棟の玄関・荷解き場。番号が同じ複数の棟にも異なる高さと採光面がある。
// 3A・3Bは大学案内の玄関1か所を共有。裏通りから見えない開口は概略。
import {finish,IVORY,SMALL_BOND,BLOCK,ROOF} from "./campus3dSunMaterials.js";
import {tintBy,up} from "./campus3dEnvelope.js";
import {glazing,portal,panelSign} from "./campus3dDistrictFront.js";

const labs={
  // stage height, roof wing edge/offset/width/length/height, window elevations
  ne1:[2,[0,.779,12.173,11.543,3.86],"lrh-t-t--c","1"],
  ne2:[2,[2,.303,10.935,9.564,.48],"r-tl","2A"],
  ne2b:[3,null,"prr-","2B"],
  ne3a:[2,[0,18.585,17.223,9.92,2.02],"lrt-r--p","3A"],
  ne3b:[2,null,"p-pr","3B"],
  ne4:[2,[0,10.647,5.81,10.12,1.35],"ds-h--tt","4"],
  ne5:[1,null,"-rlp","5"],
  ne6:[2,[3,.744,14.76,13.436,5.15],"--p-p-ss","6"],
  ne7:[1,[0,.755,16.717,10.219,2.22],"t-lp","7"],
  ne8:[2,null,"tptp","8"],
  circle5:[1,null,"-l-p","5"],
  circle6:[1,null,"-cst","6"],
};

function ventilator(e,S,s,z,at=.075,w=.87) {
  e.band(s,s+w,z,z+.671,at,at+.414,S.sill);
  e.face(s+.092,s+w-.16,z+.102,z+.584,at+.425,S.shade);
  for(let j=0;j<6;j++){
    const y=z+.133+.072*j;
    e.face(s+.087,s+w-.162,y,y+.023,at+.43,S.metal);
  }
  for(const t of [s+.112,s+w-.126])e.band(t-.037,t+.04,z-.144,z,at-.031,at+.448,S.trim);
}
function shutter(e,S,a,b,z,h,d=.092) {
  e.face(a-.141,b+.141,z-.14,h+.116,d-.036,S.joint);
  e.face(a,b,z-.101,h,d,S.stone,S.sill);
  for(let k=z+.138;k<h;k+=.131)e.face(a,b,k,k+.015,d+.014,S.trim);
  for(const s of [a,b])e.band(s-.049,s+.048,z-.098,h+.142,.021,d+.12,S.metal);
  e.band(a-.134,b+.14,h-.036,h+.239,-.008,d+.232,S.metal);
}
function fourth(e,S) {
  // Paired workshops and two rows of small hoods facing the access lane.
  const L=e.L;
  for(const a of [L-16.586,L-10.969]){
    shutter(e,S,a,a+5.136,-.052,3.339);
    glazing(e,S,a+.121,a+4.995,3.666,4.263,6,.077,0);
    e.band(a-.09,a+5.219,4.371,4.543,.037,.568,S.cast);
  }
  for(const z of [5.488,6.531]){
    glazing(e,S,L-16.694,L-5.741,z,z+.628,11,.084,0,.161);
    e.band(L-16.976,L-5.433,z+.68,z+.761,.037,.458,S.sill);
  }
  for(let j=0;j<4;j++){
    const s=L-4.78+j*1.105;
    for(const lo of [2.27,5.65]){
      glazing(e,S,s,s+.622,lo,lo+.578,1,.079,0,0);
      e.band(s-.017,s+.658,lo+.65,lo+.738,.033,.527,S.cast);
    }
  }
  e.band(.077,L-.056,2.079,2.184,.065,.213,S.trim);
}
function facade(c,key,i,levels,kind) {
  const {make,S,door,top:h}=c;
  const e=make(i),{L,face,band}=e;
  const raw=key==="ne8",clubs=key.startsWith("circle");
  const col=raw?finish(tintBy(S.stone,.826),BLOCK):finish(S.sill,IVORY);
  const spot=door?.edge===i?door.x:null;
  const span=(h-.212)/levels;
  if(i===9&&key==="ne1"){
    face(7.278,L-.01,.383,h-.117,.025,finish(tintBy(S.joint,1.126),SMALL_BOND));
    face(.001,7.276,.107,h-.117,.021,col);
  }else face(.001,L-.001,-.469,h-.107,.024,col);
  face(.007,L-.007,-.673,.236,.034,S.stone);
  if(key==="ne4"&&i===0){fourth(e,S);return}
  if(kind==="-"||L<2.429)return;
  for(let j=1;j<levels;j++)face(.051,L-.058,span*j,span*j+.054,.036,S.trim);
  const n=Math.max(1,Math.round((L-.368)/(raw?3.795:clubs?3.32:4.225))),w=(L-.38)/n;
  for(let k=0;k<n;k++){
    const a=.19+w*k,b=a+w;
    if(kind==="c"&&key==="circle6"){
      if(b<spot-1.095)shutter(e,S,a+.108,b-.106,.034,3.167);
      continue;
    }
    if(raw){
      band(a-.199,a+.21,.107,h+.317,-.087,.377,tintBy(col,.946));
      band(a-.239,a+.255,h+.311,h+.363,-.119,.404,S.frame);
    }
    if(clubs)band(a-.059,a+.06,-.195,h-.143,-.012,.708,S.sill);
    for(let j=0;j<levels;j++){
      const z=j*span;
      if(!j&&spot!=null&&a<spot+1.126&&b>spot-1.146)continue;
      if(kind==="s"&&(j===0||k%3))continue;
      if(key==="ne1"&&i===9&&a<6.66)continue;
      if(key==="ne1"&&i===9&&!j&&k>=3){
        const f=tintBy(S.cast,.91);
        band(a-.005,b+.005,-.164,3.08,.056,.778,f);
        for(let m=0;m<17;m++){
          const p=a+.026+w*m/17;
          face(p,p+.023,.035,3.041,.785,S.trim);
        }
        band(a+1.363,a+2.421,-.171,2.422,.765,.836,S.light);
        band(a-.04,b+.039,3.043,3.174,.011,1.006,S.trim);
        continue;
      }
      const tall=clubs&&key==="circle5"||kind==="l"&&!j;
      const strip=kind==="t"&&j>0;
      const low=z+(tall?.261:strip?span*.586:span*.285);
      const top=z+Math.min(span-.34,strip?span*.757:span*.831);
      const m=kind==="p"?.234:kind==="s"?.312:raw?.088:.071;
      glazing(e,S,a+w*m,b-w*m,low,top,kind==="s"?2:raw?3:4,.088,j+1,strip?.13:.452);
      if(kind==="l")band(a+.099,b-.094,top+.126,top+.213,.013,.409,S.cast);
      if(kind==="c"&&j===1)ventilator(e,S,a+.383,low-.318,.152);
    }
  }
  if(L>6.13){
    band(.219,.328,-.255,h-.089,.092,.207,S.trim);
    for(let y=.631;y<h-.241;y+=2.534)band(.168,.38,y,y+.052,.029,.237,S.shade);
    band(-.124,L+.126,h-.207,h+.031,-.032,clubs?1.121:.485,S.sill);
  }
  if(raw&&i===2){
    for(const k of [1.08,8.651,16.9])ventilator(e,S,k,.147);
    band(.383,3.703,3.051,3.119,.082,.163,S.ink);
    band(2.96,3.03,.024,3.117,.073,.181,S.ink);
  }
}
function entrance(c,key,number) {
  const {make,S,door}=c;
  if(!door)return;
  const {x,edge,z}=door,e=make(edge);
  const canopy=key==="ne4"?2.046:key==="ne8"?1.791:key==="circle5"?.871:1.265;
  const closed=key==="ne6"||key==="circle6";
  const height=key==="ne4"?2.398:key==="circle5"?2.227:2.53;
  const width=key==="ne1"||key==="circle6"?1.555:key==="ne4"?2.154:1.981;
  if(key==="ne3a")e.band(x-1.794,x+1.793,.075,z+height+.399,.033,.129,S.brick);
  portal(e,S,x,z,{height,width,at:key==="ne3a"?.177:.123,leaf:true,frame:closed?S.light:S.frame});
  if(closed){
    for(const t of [x-width/2,x]){
      e.face(t+.028,t+width/2-.028,z+.042,z+2.079,.198,S.sill);
      e.face(t+.086,t+width/2-.096,z+1.082,z+1.731,.209,S.pane);
    }
  }
  const top=z+height+.262;
  e.band(x-1.636,x+1.617,top,top+(key==="ne8"?.391:.205),0,canopy,key==="ne8"?S.stone:S.cast);
  e.band(x-.552,x+.555,top-.024,top,.471,.692,S.lamp);
  e.band(x-1.547,x-1.268,z+.869,z+1.616,.057,.231,S.trim);
  panelSign(e,S,x+1.566,z+1.313,.274,number,.669);
  if(key==="ne4"){
    for(const a of [x-1.179,x+1.166]){
      e.band(a-.024,a+.024,z,z+.905,1.325,1.367,S.trim);
      e.band(a-.027,a+.027,z+.902,z+.944,.017,1.411,S.trim);
    }
    shutter(e,S,x+3.121,e.L-1.115,-.043,5.873);
  }
  if(["ne1","ne5","ne7"].includes(key)){
    const a=x-3.036;
    e.band(a,a+.586,z-.064,z+1.399,.027,.541,S.cast);
    e.band(a+.116,a+.171,z+1.396,z+2.307,.091,.189,S.trim);
    e.band(a+.103,x-.949,z+2.269,z+2.33,.133,.213,S.trim);
  }
}
export function northLab(c,key){
  const [levels,roof,styles,number]=labs[key];
  const {mesh,make,S,ground,top:h}=c;
  const ring=Array.from(styles,(_,i)=>make(i).a);
  const green=key!=="ne2b"&&key!=="ne5"&&key!=="ne8"&&key!=="circle6";
  const coat=finish(green?S.sage:S.stone,ROOF);
  mesh.polygon([ring],ground+h+.047,up,coat);
  for(let i=0;i<styles.length;i++)facade(c,key,i,levels,styles[i]);
  if(roof){
    const [i,a,w,d,H]=roof,e=make(i);
    e.band(a,a+w,h+.028,h+H,-d,-.169,S.cast);
    e.band(a-.076,a+w+.076,h+H-.041,h+H+.062,-d-.078,-.092,coat);
    if(H>1.9){
      for(let k=0;k<Math.floor(w/3.5);k++){
        const p=a+.598+3.448*k;
        e.face(p,p+2.192,h+.366,h+H-.501,-.156,S.shade);
        for(let y=h+.478;y<h+H-.556;y+=.124)e.face(p,p+2.192,y,y+.04,-.134,S.frame);
      }
    }
  }
  entrance(c,key,number);
}
