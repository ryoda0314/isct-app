// The 2F and 3F sash is carried past the columns. The lower row has
// six equal vents for every eight full lights on the north elevation.
// Use shallow physical returns at the jambs, not a line texture.
import { wallFrame,up,down,tintBy } from "./campus3dEnvelope.js";
import { SOLAR,GLAZING } from "./campus3dSunMaterials.js";
import { SEVEN_PANE,SEVEN_CAST } from "./campus3dIshikawadaiSevenMaterials.js";
import { sevenGrid } from "./campus3dIshikawadaiSevenPlan.js";

const joints=[0,...sevenGrid,85];
const split=(n,a,b)=>Array.from({length:n+1},(_,k)=>a+(b-a)*k/n);
const washed=[.88,.836,.864,.876,.86,.895,.868,.854];
const shades=[.15,.78,.91,.06,.957,.921,.043,.23,.86,.53,.08,.923,.55,.93,.11,.12];

function labs(mesh,F,S,side){
  const {face,band,pt,n}=F;
  const color=S.color;
  const north=side===0,long=side<2,short=!long;
  const bays=long?joints:[0,2.6,11.96,14.56];
  const frame=color(0xd7d4cc,.5),shadow=color(0x504f50,.5),steel=color(0xafa99e,.5);
  const light=color(0xf2f1ed,.5),dark=color(0x333238,.5);
  const base=color(0xf7f5f1,.5);
  // Backs set inboard of the reveals. Four main rails and the thin
  // weathering strip across the sill are continuous past each bay.
  const L=bays.at(-1);
  const high=north?11.39:11.6;
  face(0,L,5.976,high+.1,-.127,shadow);
  for(const [lo,hi] of [[4.445,6.068],[8.421,9.603],[high+.024,north?11.901:12.925]]){
    const stops=short?bays:joints;
    for(let i=1;i<stops.length;i++){
      const a=stops[i-1],b=stops[i];
      let h=hi;
      if(short&&lo>11 && i===stops.length-1)h=11.889;
      const c=tintBy(base,washed[(i+side)%8]+.039);
      face(a,b,lo,h,.003,tintBy(c,.96),c);
      face(a,a+.014,lo,h,.007,tintBy(c,.83));
      // Panel joint under the projecting sill and restrained lime streaks.
      if(lo<10){
        face(a,b,h-.113,h,.006,c,tintBy(c,.68));
        for(let j=0;j<(b-a)*.76;j++){
          const x=a+.07+(b-a-.18)*((j*.6583+i*.871)%1);
          face(x,x+.029,h-.06-.182*((i*.733+j*.68)%1),h,.012,c,tintBy(c,.783));
        }
      }
    }
    band(0,L,lo-.023,lo+.025,-.192,.031,lo>7?steel:shadow);
    band(0,L,hi-.054,hi+.018,-.137,.053,steel);
  }
  if(short){
    mesh.quad([pt(11.96,.003,11.88),pt(14.56,.003,11.88),pt(14.56,.003,11.93),pt(11.96,.003,12.434)],n,base);
  }
  // Main lights slide in pairs. Preserve the odd open sashes at X05
  // and just west of X06 seen in IMG_0729 105.33–106.11.
  for(let j=1;j<bays.length;j++){
    const a=bays[j-1],b=bays[j];
    const count=b-a<3?2:short?6:8;
    for(const [row,lo,hi,N] of [[0,6.087,6.688,count===8?6:count],[1,6.744,8.393,count],[2,9.625,high,count]]){
      const panes=split(N,a+.028,b-.028);
      for(let k=0;k<N;k++){
        const x=panes[k],y=panes[k+1],mid=(x+y)/2,w=y-x;
        const idx=(row*5+k+8*j+3*side+(j>>1))%16;
        const open=north && ((j===5 && k===5 && row>0)||(j===5 && k===2 && row===0)||
          (j===7 && k===0 && row===2)||(j===8 && k===7 && row===2));
        const lit=(row+2*j+side*5)%7<2;
        const bright=S.night*(lit?.81:.073);
        const blind=shades[idx]*(row===0?.76:1);
        const surface=(hex,night)=>tintBy(color(hex,SEVEN_PANE),1-.52*S.night)
          .map((v,i)=>i===3?v:v+bright*night[i]);
        const cold=surface(row===2?0x596686:0x647794,[.635,.603,.524]);
        const cloth=surface(row===2?0xc5c6d1:0xc9ccd4,[.914,.832,.668]);
        const d=k%2?-.052:-.017;
        const aperture=open?x+w*.418:x;
        if(open){
          face(x,aperture+.06,lo,hi,-.097,dark);
          face(x+.016,aperture,lo+.024,hi-.044,-.092,color(0x18191e,.5),dark);
        }
        let splitAt=aperture+(y-aperture)*blind;
        if(blind<.19 || open)splitAt=aperture;
        else if(blind>.82)splitAt=y;
        if(splitAt>aperture){
          face(aperture,splitAt,lo,hi,d,tintBy(cloth,.91),cloth);
          if(row && (j+k)%2===0)face(aperture+.079,aperture+.099,lo+.061,hi-.056,d+.005,tintBy(cloth,.89));
        }
        if(splitAt<y){
          face(splitAt,y,lo,hi,d,tintBy(cold,row?.83:1.13),cold);
          if(row && splitAt>aperture)face(splitAt-.018,splitAt,lo,hi,d+.006,tintBy(cloth,.686));
          if(row && splitAt===aperture && ((j+side+row+k)%3===1 || lit)){
            const tube=[.981,.91,.745,.5];
            F.brace(mid-.037,lo+.193,mid+.111,lo+.586,d+.013,.025,.01,tube);
          }
        }
        const h=row && !(k%2)?.037:.022;
        const edge=open?aperture:x;
        face(edge-h,edge+h,lo,hi,d+.043,frame,light);
        face(edge+h,edge+h+.017,lo,hi,d+.025,steel);
        if(!(k%2)||open){
          mesh.quad([pt(edge-h,-.112,lo),pt(edge-h,.048,lo),pt(edge-h,.048,hi),pt(edge-h,-.112,hi)],null,steel);
          face(edge-h,edge+h,lo,hi,.048,frame);
        }
        if(row && k%2===1){
          face(x+.023,x+.041,lo+.39,lo+.59,.043,shadow);
          face(x+.029,x+.055,lo+.438,lo+.57,.048,steel);
        }
        if(north && row===2 && ((j===5 && k===7)||(j===4 && k===5))){
          mesh.quad([pt(mid-.093,.024,hi-.41),pt(mid+.091,.024,hi-.41),
            pt(mid+.006,.024,hi-.567),pt(mid-.005,.024,hi-.567)],n,color(0xa85060,.5));
        }
      }
    }
    band(a-.032,a+.032,6.074,8.413,-.131,.056,frame);
    band(a-.032,a+.032,9.59,high+.01,-.131,.056,frame);
    if(j===bays.length-1)band(b-.041,b,6.057,high+.01,-.172,.055,frame);
  }
  for(const [z,w] of [[6.11,.057],[6.658,.053],[6.725,.095],[8.372,.069],[9.653,.091],[high-.031,.072]]){
    band(0,L,z-w*.5,z+w*.5,-.111,.06,frame);
    face(0,L,z-.5*w-.021,z-.5*w,.034,steel);
  }
  for(const z of [6.048,9.58]){
    band(-.043,L+.052,z-.099,z,-.09,.116,steel);
    face(0,L,z-.042,z,.12,light);
  }
}

function plates(mesh,F,S,g){
  const {at,band,pt}=F;
  const paint=S.color(0xc0bab2,.5);
  labs(mesh,wallFrame(mesh,at(0,14.56),at(1,14.56),-1,g),S,0);
  labs(mesh,wallFrame(mesh,at(0,0),at(1,0),1,g),S,1);
  for(let k=0;k<2;k++){
    const x=k*85;
    labs(mesh,wallFrame(mesh,at(x,0),at(x,1),k?1:-1,g),S,2+k);
  }
  // 09LD4676 section. The north lip is lower than the roof deck.
  // Fill the triangular haunches separately to avoid a rectangular
  // end wall showing through the pitched eaves.
  mesh.quad([pt(0,0,4.849),pt(85,0,4.849),pt(85,14.56,4.849),pt(0,14.56,4.849)],down,S.color(0x716c63,.5));
  mesh.quad([pt(0,0,13),pt(85,0,13),pt(85,12.15,13),pt(0,12.15,13)],up,S.color(0xbcbab6));
  for(const x of [0,85]){
    const y=x+(x?.016:-.016);
    mesh.quad([pt(y,11.959,11.876),pt(y,14.56,11.876),pt(y,14.56,11.91),pt(y,11.959,12.466)],null,paint);
    band(x-.069,x+.069,12.9,13.26,-.06,12.105,paint);
    band(x-.071,x+.071,13.26,13.318,-.069,12.19,S.rim);
  }
  for(const t of [0,12.126]){
    band(0,85,t?12.433:12.89,13.26,t-.091,t+.094,paint);
    band(0,85,13.26,13.32,t-.112,t+.111,S.rim);
  }
  for(let i=0;i<34;i++){
    const a=2.5*i,b=a+2.5;
    const edge=S.color(i%3===0?0xaca9a3:0xb6b4b1,.5);
    F.lip(a,b,11.798,12.493,15.244,12.112,S.color(0xd8d6cf));
    mesh.quad([pt(a,12.104,12.34),pt(b,12.104,12.34),pt(b,15.244,11.654),pt(a,15.244,11.654)],
      down,S.color(0x928d84,.5));
    F.face(a,b,11.654,11.798,15.244,edge);
    F.face(a,a+.013,11.654,11.798,15.251,S.dark);
    F.lip(a,a+.021,11.811,12.513,15.244,12.112,S.trim);
  }
  band(-.045,85.048,11.639,11.663,15.212,15.26,S.dark);
  for(const x of [0,85])
    mesh.quad([pt(x,12.1,12.338),pt(x,15.244,11.651),pt(x,15.244,11.798),pt(x,12.1,12.495)],null,paint);
}

function roof(mesh,F,S,k){
  const {band,face}=F;
  const rim=S.color(0xd4d6d1),dark=S.color(0x44484a);
  if(k==="solar"){
    band(1.2,9.61,13,13.12,1.25,11.87,dark);
    for(let i=0;i<5;i++)for(let j=0;j<7;j++){
      const t=1.31+2.103*i,x=1.237+1.194*j;
      F.lip(x,x+1.17,13.19,13.395,t,t+2.061,S.color(0x162942,SOLAR));
      F.lip(x+.556,x+.57,13.199,13.404,t,t+2.061,S.trim);
    }
    return;
  }
  if(k==="agora-roof"){
    band(35.41,48.72,13,13.119,1.87,12.12,S.color(0x829297,GLAZING));
    for(let i=0;i<=11;i++)band(35.379+i*1.21,35.441+i*1.21,13.116,13.196,1.86,12.12,rim);
    for(let i=0;i<=6;i++)band(35.399,48.739,13.118,13.184,1.836+i*1.699,1.92+i*1.699,rim);
    return;
  }
  if(k.startsWith("roofyard-")){
    const w=k.endsWith("w"),a=w?15.61:63.41,b=w?34.02:82.22;
    // Two equipment rows are seen as ridges in the scan. Cabinet
    // divisions within the screened yards are indicative.
    band(a,b,13.01,13.14,1.87,10.6,dark);
    for(const t of [1.87,10.54]){
      band(a,b,13.12,14.576,t,t+.065,S.trim);
      for(let i=0;i<11;i++){
        const h=13.13+i*.134;
        face(a,b,h,h+.047,t+.072,dark);
        face(a,b,h,h+.047,t-.007,dark);
      }
      for(let i=0;i<10;i++)band(a+1.994*i,a+.066+1.994*i,13.138,14.62,t-.04,t+.095,rim);
    }
    for(const x of [a,b])band(x-.035,x+.032,13,14.61,1.87,10.63,S.trim);
    for(const t of [3.46,7.64])for(let x=a+.41;x<b-1.87;x+=2.08){
      band(x,x+1.84,13.14,14.19,t,t+1.87,S.concrete);
      band(x+.13,x+1.72,14.19,14.245,t+.125,t+1.744,dark);
      for(let h=0;h<6;h++)band(x+.14,x+1.71,14.243,14.27,t+.179+h*.286,t+.284+h*.286,rim,false);
    }
    return;
  }
  const [a,b,c,d,h]=k.endsWith("w")?[10.6,15,.84,7.7,15.73]:
    k.endsWith("e")?[58.81,63.02,1.87,8.32,15.77]:[50.01,57.81,1.46,9.16,15.78];
  band(a,b,13,h,c,d,S.concrete);
  band(a-.067,b+.067,h-.094,h+.04,c-.086,d+.086,rim);
  for(let x=a+.89;x<b-.74;x+=1.049){
    face(x-.34,x+.34,13.4,h-.49,d+.015,S.trim);
    for(let z=13.42;z<h-.52;z+=.127)face(x-.34,x+.34,z,z+.037,d+.019,dark);
  }
}

export function sevenUpper(mesh,F,S,g,k){
  if(k==="up")return plates(mesh,F,S,g);
  if(k.startsWith("roof")||k==="solar"||k==="agora-roof")return roof(mesh,F,S,k);
  const {band,face,pt}=F;
  const paint=S.color;
  const concrete=paint(0xb2aea4,SEVEN_CAST);
  if(k.startsWith("edge-")){
    // The projecting outer skin is included in plates(), above.
    if(k.endsWith("n")||k.endsWith("s")){
      const y=k.endsWith("n")?14.265:.015;
      band(.005,84.995,4.45,4.847,y,y+.278,paint(0x68645e,.5));
    }else{
      const x=k.endsWith("e")?84.69:.016;
      band(x,x+.29,4.45,4.847,.281,14.269,paint(0x807b71,.5));
    }
    return;
  }
  if(k.startsWith("gird-")){
    const t=k.endsWith("s")?2.6:11.96;
    band(.31,84.69,4.016,4.844,t-.36,t+.36,paint(0xada99f,SEVEN_CAST));
    for(const d of [t-.367,t+.367]){
      face(.311,84.689,4.016,4.043,d,paint(0x968f80,SEVEN_CAST),concrete);
      for(const x of sevenGrid)face(x+.351,x+.366,4.021,4.813,d,S.joint);
    }
    return;
  }
  const ix=Number(k.slice(-2))-2,x=sevenGrid[ix];
  band(x-.35,x+.35,4.345,4.84,.307,14.264,paint(0x918b7e,SEVEN_CAST));
  const r=ix===10?2:10;
  for(let j=0;j<r;j++){
    const q=x+(ix===10?.84+j*.702:.776+j*.716);
    // Tapered precast ribs. The ten ends at X06/X07 are visible in
    // both directions. Carry the pitch to the less visible spans.
    const base=paint(0xc6bdac,SEVEN_CAST),top=paint(0x776d64,SEVEN_CAST);
    const p=(a,z,t)=>pt(q+a,t,z);
    mesh.quad([p(-.066,4.423,.309),p(.066,4.423,.309),p(.066,4.423,14.255),p(-.066,4.423,14.255)],down,base);
    for(const h of [-1,1]){
      const N=[F.n[1]*h,-F.n[0]*h,-.103];
      mesh.quadColors([p(.066*h,4.422,.309),p(.066*h,4.422,14.255),p(.113*h,4.849,14.255),p(.113*h,4.849,.309)],
        N,[base,base,top,top]);
    }
  }
  if(ix===0)for(const v of [.816,1.513])band(v-.071,v+.07,4.428,4.845,.321,14.258,concrete);
}
