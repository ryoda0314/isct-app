// Cladding, gratings and signs of the retaining walls beside ELSI.
// The actual structural walls are the original two collision edges,
// with the measured trace and crest applied in SevenCutPlan.
import { preparePaving } from "./campus3dFeatures.js";
import { toLngLat } from "./campusCoordinates.js";
import { approach } from "./campus3dEntrance.js";
import { wallFrame,up,tintBy } from "./campus3dEnvelope.js";
import { southLip,northLip,crest } from "./campus3dIshikawadaiSevenCutPlan.js";
import { SEVEN_CAST } from "./campus3dIshikawadaiSevenMaterials.js";

function cutWall(mesh,F,S,g,api,profile,north){
  const height=(north?31.542:crest)-g,light=S.night>.12?S.lamp:S.color(0xbbbcb9,.5);
  const paint=S.color(0x9d9c9b,SEVEN_CAST),cap=S.color(0x868584,SEVEN_CAST);
  const edge=S.color(0x777674,.5),caseColor=S.color(0x535356,.5);
  for(let j=1;j<profile.length;j++){
    const a=profile[j-1],b=profile[j],end=j===profile.length-1;
    const W=wallFrame(mesh,F.at(...a),F.at(...b),north?-1:1,g);
    const {face,band,length:l}=W;
    // Wash down from the two edges of the coping. Shorten the end
    // panel for the visible movement joint beside the last light.
    band(-.014,l+(end?.024:.017),height-.043,height+.037,-.224,.221,cap);
    const seams=Math.max(1,Math.ceil(l/1.095));
    for(const t of [-1,1]){
      const side=t>0?W:wallFrame(mesh,F.at(...a),F.at(...b),north?1:-1,g);
      const depth=t>0?-.573:-3.657;
      side.face(0,l,depth,height-.041,.197,paint);
      side.face(0,l,height-.141,height-.041,.201,paint,tintBy(paint,.534));
      for(let i=1;i<seams;i++){
        const x=l*i/seams;
        side.face(x-.004,x+.004,depth,height-.062,.204,edge);
      }
    }
    if(!end||north)continue;
    band(l-.006,l+.013,-.257,height-.043,-.193,.193,paint);
    const pale=S.color(0xaba99d,.5);
    const joint=l-3.574;
    face(joint-.012,joint+.012,-.262,height-.02,.216,pale,edge);
    band(joint-.021,joint+.022,height-.062,height+.039,-.227,.227,pale);
    for(const u of [l-1.303,l-5.152,l-9.017]){
      band(u-.163,u+.161,.288,.482,.198,.238,caseColor);
      face(u-.141,u+.139,.309,.448,.24,light);
      face(u-.14,u+.14,.39,.398,.244,caseColor);
    }
    // The low seep opening at the exposed end is visible above the grate.
    face(l-.611,l-.242,.011,.156,.207,caseColor,edge);
  }
}

function drains(mesh,F,S,api,plates){
  const iron=S.color(0x393d47,.5),zinc=S.color(0xacaeb6,.5),rim=S.color(0x989ba2,.5);
  const paving=plates.map(preparePaving).filter(Boolean);
  const zAt=(x,t)=>{
    const a=F.at(x,t);
    for(const plate of paving){
      const z=plate.heightAt(...a);
      if(z!=null)return z;
    }
    return api.groundAt(toLngLat(a));
  };
  // Follow the survey and the two inner tie-ins. Subdivide long
  // strips so none of the metal rises above a change of crossfall.
  function channel(x,t,X,T,w,step=.036){
    const len=Math.hypot(x-X,t-T),u=(X-x)/len,v=(T-t)/len;
    const at=(a,d,z)=>{
      const s=x+a*u-v*d,b=t+a*v+u*d;
      return [F.at(s,b),zAt(s,b)+z];
    };
    const rect=(a,b,d,D,z,c)=>mesh.quad([at(a,d,z),at(b,d,z),at(b,D,z),at(a,D,z)],up,c);
    const count=Math.max(1,Math.round(len/step)),L=len/count;
    // Steel bars are much narrower than the slots. Skin the rim and
    // recessed channels independently so the centre rail catches light
    // from either direction. Wider access covers have four lifting slots.
    const wide=w>.27;
    const pitch=wide?.728:.776;
    for(let j=0;j<count;j++){
      const a=L*j,b=a+L;
      rect(a,b,-w,w,.015,zinc);
      for(const side of [-1,1]){
        const lo=side>0?.0055:-w+.014,hi=side>0?w-.014:-.0055;
        rect(a,a+L*pitch,lo,hi,.017,iron);
        if(j%3===0)rect(a,a+L*pitch,lo*.5+hi*.5-.004,lo*.5+hi*.5+.004,.019,rim);
      }
      if(j%31===0)rect(a,a+.012,-w,w,.021,rim);
    }
    if(wide)for(const a of [.041,len-.095])for(const d of [-w+.071,w-.071]){
      rect(a-.007,a+.063,d-.049,d+.049,.022,rim);
      rect(a,a+.056,d-.041,d+.041,.024,S.dark);
      rect(a+.024,a+.036,d-.042,d+.042,.026,zinc);
    }
  }
  channel(23.03,18.795,33.647,18.778,.141,.051);
  channel(33.638,18.777,34.062,18.777,.173,.038);
  // IMG_0729 88.24. An end drain and a removable square panel sit
  // side by side. The east leg is behind the north pier in 103.98.
  // Projecting its centre from 96.96 gives t=20.21–20.26 at x=43–48.
  channel(34.13,19.286,34.612,19.27,.293,.016);
  channel(33.922,19.96,34.611,19.96,.327,.022);
  channel(34.267,20.286,34.315,25.834,.148,.026);
  channel(34.614,19.975,43.182,20.245,.14);
  channel(43.182,20.245,49.907,20.237,.14);
  const paint=S.color(0xdad9d1,.5);
  for(let i=0;i<24;i++){
    const x=34.981+i*.124;
    const v=(s,t)=>[F.at(s,t),zAt(s,t)+.018];
    mesh.quad([v(x,19.249),v(x+.106,19.249),v(x+.106,19.348),v(x,19.348)],up,paint);
  }
}

function tunnelSigns(mesh,F,S,g,api){
  // The signs stand on the *inside* of the curve. There is no
  // pedestrian wayfinding link through the vehicle underpass.
  const W=wallFrame(mesh,F.at(11.277,26.847),F.at(11.697,25.939),-1,g);
  const {line,label}=approach(mesh,W,S,api);
  const {pt,n}=W;
  const white=S.color(0xefede5,.5),red=S.color(0x932628,.5),black=S.color(0x29282b,.5);
  const zinc=S.color(0xbbbbbc,.5),yellow=S.color(0xdfc149,.5);
  const x=.908,h=.898;
  W.band(.492,1.348,-.316,1.116,-.446,.208,S.color(0x999791,SEVEN_CAST));
  const triangle=(r,d,color)=>{
    for(const [u,v] of [[-r,r*.54],[r,r*.54],[0,-r*1.11]]){
      const [a,z]=pt(x+u,d,h+v);
      mesh.vert(a,z,n,color);
    }
  };
  triangle(.379,.272,white);
  triangle(.341,.278,red);
  label(x,.282,h-.078,"止まれ",.108,white,{paint:true,stroke:.117,gap:.017});
  W.band(x-.288,x+.288,.272,.476,.241,.27,white);
  label(x+.099,.277,.329,"自転車",.095,black,{paint:true,kx:.996,stroke:.068,gap:.004});
  label(x-.156,.277,.327,"も止まれ",.061,black,{paint:true,kx:.866,stroke:.093,gap:.003});
  line([x,.262,-.014],[x,.283,-.014],.223,red,20);
  line([x,.283,-.014],[x,.306,-.014],.173,white,20);
  label(x,.311,-.068,"2.8",.116,black,{paint:true,stroke:.105});
  for(const u of [x-.19,x+.19])W.band(u-.014,u+.015,-.17,.958,.193,.247,zinc);
  // The second pair is farther round the bend, not on the stop sign's
  // mounting plane. Two isolated returns are visible in the survey
  // near (11.7,26.1) and (10.55,28.3). IMG_0729 77.26 and 88.24.
  const R=wallFrame(mesh,F.at(10.236,28.285),F.at(10.613,27.359),-1,g);
  const A=approach(mesh,R,S,api);
  const disk=(x,h,r,c,z=.263)=>A.line([x,z,h],[x,z+.019,h],r,c,16);
  R.band(-.205,.33,.006,1.124,-.495,.218,S.color(0x94928c,SEVEN_CAST));
  R.band(.012,.093,-.234,1.041,.173,.26,zinc);
  disk(.055,.827,.243,red);
  disk(.055,.827,.181,white,.286);
  // Bicycle and walker pictograms are independent tubes and discs.
  for(const u of [-.036,.144])disk(u,.784,.045,black,.311);
  R.brace(-.036,.792,.103,.905,.337,.014,.006,black);
  R.brace(.144,.791,.098,.897,.337,.015,.006,black);
  R.brace(-.077,.958,.188,.693,.352,.027,.011,red);
  R.band(-.137,.248,.214,.632,.246,.283,red);
  R.face(-.106,.217,.236,.609,.287,white);
  disk(.038,.543,.032,black,.293);
  for(const [a,b,c,d] of [[.045,.511,.069,.429],[.065,.426,-.023,.297],[.065,.424,.137,.305],[.041,.498,.157,.455]])
    R.brace(a,b,c,d,.32,.028,.009,black);
  R.brace(-.093,.591,.196,.26,.344,.026,.018,red);
  R.band(-.187,.288,.036,.217,.23,.274,white);
  A.label(.212,.283,.075,"6",.091,black,{paint:true});
  A.label(.133,.283,.076,"00",.055,black,{paint:true,gap:.007});
  A.label(-.02,.283,.075,"24",.091,black,{paint:true,gap:.006});
  A.label(-.116,.283,.076,"00",.055,black,{paint:true,gap:.007});
  for(const t of [.172,-.073])for(const h of [.087,.119])disk(t,h,.0055,black,.281);
  R.face(.061,.089,.099,.111,.289,black);
  const low=wallFrame(mesh,F.at(10.613,28.181),F.at(11.021,27.267),-1,g);
  const L=approach(mesh,low,S,api);
  low.band(.15,1.365,-1.729,-1.16,-.255,.307,S.color(0x666664,SEVEN_CAST));
  low.band(.15,1.365,-1.729,-1.16,.307,.332,white);
  L.label(.75,.34,-1.527,"危険  最徐行",.171,red,{paint:true,gap:.008,stroke:.084,kx:.933});
  low.face(.171,1.342,-1.72,-1.604,.341,yellow);
  for(let j=0;j<10;j++)low.brace(.187+j*.116,-1.706,.266+j*.116,-1.623,.351,.065,.012,black);
  const U=approach(mesh,F,S,api);
  const cable=[[12.27,25.68,.214],[12.051,25.887,-.172],[11.813,26.235,-.463],
    [11.473,26.665,-.511],[11.031,27.291,-.467],[10.642,28.267,-.381],[10.212,29.451,-.372]];
  for(let i=1;i<cable.length;i++)U.line(cable[i-1],cable[i],.032,black);
  // South-facing lintel and narrow guard above the underground lane.
  const bridge=wallFrame(mesh,F.at(0,0),F.at(1,0),1,g);
  const B=approach(mesh,bridge,S,api);
  bridge.band(9.823,15.637,-.866,-.153,-29.725,-29.589,zinc);
  for(let i=0;i<47;i++){
    const u=9.833+.1245*i;
    bridge.band(u,u+.017,-.172,1.041,-29.687,-29.659,zinc);
  }
  for(const h of [-.131,.511,1.028])bridge.band(9.807,15.628,h,h+.036,-29.71,-29.642,zinc);
  bridge.band(10.454,12.64,-.878,-.201,-29.562,-29.496,white);
  bridge.face(10.46,12.634,-.579,-.21,-29.48,yellow);
  B.label(11.54,-29.473,-.505,"左側通行",.206,black,{paint:true,gap:.102,stroke:.1});
  B.label(11.184,-29.472,-.823,"中央線はみ出し",.195,black,{paint:true,gap:.011,stroke:.072,kx:.873});
  B.label(12.162,-29.472,-.823,"走行厳禁",.195,red,{paint:true,gap:.011,stroke:.071,kx:.873});
}

export function sevenCutDetails(mesh,F,S,g,api,plates){
  cutWall(mesh,F,S,g,api,southLip,false);
  cutWall(mesh,F,S,g,api,northLip,true);
  drains(mesh,F,S,api,plates);
  tunnelSigns(mesh,F,S,g,api);
}
