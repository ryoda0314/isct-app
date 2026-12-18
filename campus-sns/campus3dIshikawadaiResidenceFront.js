// Exterior from the guesthouse approach, iih-v1-11, -22, -33, -4.
// Only street-facing details. All leaves close against opaque reveals.
import { RESIDENCE_COAT } from "./campus3dIshikawadaiResidenceMaterials.js";
import { tintBy } from "./campus3dEnvelope.js";

export function residenceFinish(S) {
  const tile=tintBy(S.ivory,.842);
  const night=S.night,coat=hex=>S.color(hex,RESIDENCE_COAT),ceramic=coat(0xe9e7e2);
  return {
    ...S,tile,ceramic,light:coat(0xe4e5e6),inset:S.color(0x5b5148),
    shade:S.color(0x948879),sill:S.color(0x635e53),rail:S.color(0x484744),
    panel:coat(0xe1e3e6),maroon:coat(0x713428),alum:S.color(0xbfbeb7),
    tube:night>.25?[.978,.854,.667,.5]:S.color(0xe7e4d4),
    wall:night>.25?[.443,.378,.276,1]:coat(0xbdb6a9)
  };
}

// Narrow metal pickets in front of a white corrugated panel. The
// rectangular openings between the cap and the screen remain open.
export function galleryRail(F,S,a,b,z,{height=1.136,full=true,offset=-.038}={}) {
  if(b-a<.05)return;
  const {band,face}=F;
  const d=offset,tip=z+height;
  band(a,b,z+.018,z+.096,d-.046,d+.031,S.joint);
  band(a-.009,b+.009,tip-.056,tip,d-.053,d+.036,S.rail);
  const count=Math.max(1,Math.round((b-a)/1.697));
  for(let i=0;i<=count;i++){
    const x=a+(b-a)*i/count;
    band(x-.024,x+.024,z+.061,tip-.028,d-.037,d+.042,S.alum);
    if(i===count)continue;
    const end=x+(b-a)/count;
    if(full){
      band(x+.025,end-.024,z+.154,tip-.14,d-.051,d-.004,S.panel);
      face(x+.028,end-.027,z+.159,tip-.149,d+.001,
        tintBy(S.panel,.92),tintBy(S.panel,.744));
      const bars=Math.round((end-x)/.118);
      for(let j=1;j<bars;j++){
        const q=x+(end-x)*j/bars;
        face(q-.007,q+.006,z+.163,tip-.145,d+.006,tintBy(S.panel,.737));
      }
    } else{
      for(let j=1;j<9;j++){
        const u=x+(end-x)*j/9;
        face(u-.017,u+.017,z+.043,tip-.046,d-.003,S.rail);
      }
    }
  }
}

// A shallow pocket for the window, paired sliding leaves and a small
// breaker rail. The panes stay behind the back of the balustrade.
function lights(F,S,x,w,z,h,d,n,lit,guard=false){
  const {band,face}=F;
  const a=x-w*.5,b=x+w*.5,l=z+h;
  band(a-.045,b+.045,z-.054,l+.038,d-.026,d+.033,S.inset);
  face(a,b,z,l,d+.036,S.frame);
  for(let i=0;i<n;i++){
    const u=a+i*w/n,v=u+w/n;
    const glaze=lit ? [.664,.519,.327,1] : tintBy(S.glass,.691+.11*(i%3));
    face(u+.034,v-.028,z+.051,l-.044,d+.042,glaze);
    face(u+.007,u+.029,z+.044,l-.029,d+.053,S.alum);
    if(lit)face(u+.048,u+.104,z+.058,l-.048,d+.048,[.522,.391,.209,1]);
  }
  band(a-.066,b+.066,z-.056,z+.004,d+.024,d+.126,S.joint);
  if(guard){
    for(let k=0;k<10;k++){
      const u=a+(b-a)*k/9;
      face(u-.008,u+.009,z-.014,l+.011,d+.114,S.rail);
    }
    band(a-.023,b+.023,z+.208,z+.236,d+.082,d+.124,S.rail,false);
  }
}

function condenser(F,S,c,z,d){
  const {face,band}=F;
  band(c-.359,c+.359,z,z+.463,d,d+.307,S.joint);
  face(c-.318,c+.318,z+.055,z+.423,d+.309,S.sill);
  for(let i=0;i<6;i++){
    const y=z+.075+i*.059;
    face(c-.311,c+.309,y,y+.024,d+.313,S.alum);
  }
  band(c+.294,c+.359,z-.114,z+.82,d,d+.059,S.shade,false);
}

// Plan with a deep covered external gallery. Keep plumbing doors, unit
// doors, vents, windows, screens, bulkheads and fittings independent.
export function gallery(F,S,w,z,d,count,level,seed,single=false) {
  const {face,band}=F;
  band(.007,w-.009,z+2.315,z+2.576,-.237,-.086,S.ceramic);
  face(.018,w-.018,z+.013,z+2.497,d,tintBy(S.wall,.893),tintBy(S.wall,.571));
  galleryRail(F,S,.034,w-.034,z);
  if(!count)return;
  const n=w/count;
  for(let i=0;i<count;i++){
    const a=i*n,V=seed+i+level*count,c=a+n*.342;
    const colour=tintBy(S.maroon,.693+(V%3)*.095);
    band(c-.46,c+.46,z+.018,z+2.064,d-.016,d+.054,S.frame);
    face(c-.419,c+.421,z+.058,z+2.008,d+.059,colour);
    face(c-.362,c-.279,z+.85,z+1.21,d+.074,S.alum);
    face(c+.236,c+.369,z+1.821,z+1.876,d+.064,S.shade);
    if(n>3.38) {
      const m=c+.72;
      band(m-.092,m+.679,z+.022,z+2.044,d-.011,d+.114,S.shade);
      face(m-.069,m+.649,z+.055,z+2.005,d+.119,tintBy(S.ceramic,.664));
      face(m+.022,m+.468,z+1.737,z+1.879,d+.124,S.sill);
    }
    lights(F,S,a+n*.815,Math.min(1.273,n*.267),z+.974,1.014,d+.021,2,false,true);
    if(!single && n>4.28)condenser(F,S,a+n*.711,z+2.002,d);
    band(c-.308,c+.236,z+2.499,z+2.537,d+.273,-.648,tintBy(S.shadow,.814),false);
    band(c-.291,c+.215,z+2.461,z+2.511,d+.288,d+.457,S.tube);
  }
}

// The divisions of the glass behind each return are inferred.
export function balcony(F,S,w,z,level,seed,single=false,blank=false) {
  const {band,face}=F;
  const d=single?-1.077:-1.263;
  band(.006,w-.006,z+2.39,z+2.593,-.163,-.044,tintBy(S.ceramic,.867));
  face(.003,w-.003,z+.013,z+2.588,d,tintBy(S.tile,.917),tintBy(S.tile,.59));
  band(.002,.119,z+.003,z+2.603,d,.013,tintBy(S.ivory,.926));
  if(!blank){
    const glow=S.night>.33 && (seed*13+level*7)%5<2;
    lights(F,S,w*(single?.532:.371),Math.min(w*.667,2.782),z+.124,1.975,d+.01,single?2:3,glow);
    if(!single)lights(F,S,w*.779,w*.291,z+.484,1.636,d+.01,2,glow);
    if(!single || seed%3===0)condenser(F,S,w*.815,z+.093,d+.649);
  }
  galleryRail(F,S,.012,w-.026,z,{height:1.156,full:!single || seed%4!==1});
  band(w-.084,w-.049,z+.021,z+2.624,-.385,-.337,S.alum);
}
