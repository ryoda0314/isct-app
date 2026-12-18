// Low service buildings between I9 and the gate. The two wall polygons
// retain their editor coordinates and collision. Roof levels and fascia
// offsets are from 09LD4676-lp, west wall from iih-v1-11. No field
// reference for a window count on the other faces.
import { RESIDENCE_COAT } from "./campus3dIshikawadaiResidenceMaterials.js";
import { originalShell } from "./campus3dEntrancePlan.js";
import { exteriorPalette, approach } from "./campus3dEntrance.js";
import { wallFrame, tintBy, up } from "./campus3dEnvelope.js";
import { residenceFrame, residenceDatum } from "./campus3dIshikawadaiResidencePlan.js";

const end=[[145.36,-477.64],[144.90,-481.52],[150.88,-482.30],[151.33,-478.31]];
const wing=[[146.81,-464.99],[145,-475.86],[150.79,-476.86],[152.60,-466.1]];

export function houseServices(mesh,f,ring,night,api){
  const short=f.id==="oky-b-aux-115";
  if(!short && f.id!=="oky-b-aux-101")return false;
  if(f.material!=="tile" || !originalShell(f,ring,short?end:wing,short?2.8:3.48))return false;
  const ref=short?[139.685131,35.600475]:[139.685143,35.600551];
  if(!f.groundRef || f.groundRef.some((x,i)=>Math.abs(x-ref[i])>1e-7))return false;
  const F=residenceFrame(mesh),S=exteriorPalette(night);
  const {band}=F;
  const low=2.625;
  const render=S.color(0xbdbab5,RESIDENCE_COAT),plinth=S.color(0x746d65);
  const height=short?5.719:5.254;
  for(let i=0;i<4;i++){
    const W=wallFrame(mesh,ring[i],ring[(i+1)%4],1,residenceDatum);
    const w=W.length,paint=i===0?tintBy(render,.866):render;
    W.face(0,w,1.914,height,0,tintBy(paint,.776),paint);
    W.face(0,w,low-.529,low+.172,.004,plinth);
    W.band(-.027,w+.053,height-.141,height-.049,-.03,.119,S.joint);
    if(i===0){
      const {line}=approach(mesh,W,S,api);
      const x=w-(short?1.063:1.729);
      const top=short?4.706:4.917;
      W.band(x-.177,x+.185,top-.361,top,.014,.189,S.joint);
      W.face(x-.136,x+.147,top-.31,top-.04,.197,S.trim);
      line([x,.066,low-.134],[x,.066,top-.297],.031,S.joint);
      // An ochre conduit and the clamps down the short return.
      const pipe=x-.076;
      line([pipe,.093,low+.128],[pipe,.093,top-.352],.015,S.color(0x74624f));
      for(const h of [3.013,3.582,4.174])W.band(x-.127,x+.072,h,h+.033,.045,.113,S.trim);
      if(!short){
        W.band(1.391,4.176,2.77,4.729,.008,.088,S.dark);
        for(let k=0;k<21;k++)
          W.face(1.437,4.119,2.88+.084*k,2.947+.084*k,.091,S.joint);
        W.band(1.139,4.405,4.77,4.862,.006,.478,tintBy(S.rim,.941));
      }
    }
  }
  mesh.polygon([ring],residenceDatum+height,up,S.concrete);
  // The outboard roof sheet is lower than the back enclosure.
  if(short){
    band(81.723,88.462,5.512,5.726,13.601,17.632,S.joint);
    for(const y of [13.589,17.58])band(81.719,88.475,5.697,5.997,y,y+.095,S.concrete);
    band(81.677,81.787,5.687,5.975,13.567,17.679,S.concrete);
  } else{
    band(81.289,82.483,5.085,5.244,18.658,30.959,tintBy(S.concrete,.911));
    band(82.505,87.644,5.249,6.443,19.008,23.299,render);
    band(82.327,87.89,6.434,6.568,18.747,23.331,S.concrete);
    for(const y of [19.269,23.321,28.976])band(81.881,82.012,4.573,5.162,y,y+.082,S.joint);
  }
  return true;
}
