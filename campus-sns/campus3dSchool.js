// 緑が丘の新校舎。石本建築事務所の配置図・立面の構成、附属高校の
// 工事写真（2026年10月）に基づく。図面にない裏面と部材寸法は概略。
// 2階で芝生と接し、専門教室棟では1階側まで斜面に沿って下がる。
import {tintBy,roofFrame,serviceBox} from "./campus3dEnvelope.js";
import {frontage,glazing,portal,cap,array} from "./campus3dDistrictFront.js";
import {finish,IVORY,BLOCK,GLAZING,ROOF,WHITE_METAL} from "./campus3dSunMaterials.js";
import {courtLevel as court} from "./campus3dSchoolPlan.js";

const floor=3.8;
function palette(S) {
  const k=1-S.night*.67;
  const c=(r,g,b,code)=>finish([r*k,g*k,b*k],code);
  return {...S,
    pale:c(.847,.846,.811,IVORY), slab:c(.666,.656,.627,BLOCK),
    roof:c(.719,.747,.781,WHITE_METAL), rib:c(.566,.583,.604,ROOF),
    alloy:c(.605,.621,.641,WHITE_METAL), gable:c(.396,.409,.428,WHITE_METAL),
    bronze:c(.406,.366,.317,WHITE_METAL), mullion:c(.262,.282,.302,WHITE_METAL),
    glass:c(.307,.389,.448,GLAZING), sky:c(.612,.683,.709,GLAZING)
  };
}

function ribbon(e,S,a,b,lo,hi,n,d=.102,tall=false) {
  if(b-a<.13)return;
  const {band,face}=e;
  const w=(b-a)/n;
  face(a,b,lo-.006,hi+.006,d-.018,S.reveal);
  for(let j=0;j<n;j++){
    const s=a+w*j,end=s+w;
    const k=.824+.137*Math.sin(s*7.09+lo*1.37);
    const lit=S.night>.43&&Math.cos((j+1)*13.81+lo)>.52;
    face(s+.028,end-.028,lo+.028,hi-.027,d,lit?tintBy(S.amber,.65):tintBy(S.glass,k),lit?S.amber:tintBy(S.sky,k));
    face(s-.024,s+.028,lo,hi,d+.019,S.mullion);
    if(tall&&j%3===1){
      band(s-.039,s+.039,lo,hi,d+.014,d+.115,S.frame);
    }
  }
  if(tall)face(a,b,hi-.696,hi-.618,d+.027,S.mullion);
  band(a-.011,b+.014,lo-.048,lo+.073,d-.038,d+.123,S.trim);
  band(a-.011,b+.014,hi-.074,hi+.057,d-.044,d+.136,S.trim);
}

function classroom(c,i) {
  const {make,S,top:h}=c,e=make(i),{L,face,band,brace}=e;
  const ground=court-floor,upper=court+floor;
  face(.002,L-.002,ground-1.626,h-.081,.022,S.pale);
  if(i===0||i===1||i===7){
    const count=Math.max(1,Math.round((L-1.3)/5.31));
    for(let k=0;k<count;k++){
      const a=.621+k*(L-1.242)/count,b=a+(L-1.242)/count;
      if(k%4===2)continue;
      glazing(e,S,a+.122,b-.123,ground+.938,court-.557,4);
    }
  }
  if(i===4||i===6){
    for(let j=0;j<4;j++){
      const s=court+j*floor;
      ribbon(e,S,.261,L-.268,s+.931,s+3.137,Math.round(L/1.436));
      band(.026,L-.021,s-.043,s+.137,.046,.412,S.sill);
    }
    return;
  }
  const entries=i===3||i===2;
  if(entries){
    const x=i===2?L*.503:3.46;
    ribbon(e,S,.068,x-1.929,court+.129,upper-.376,Math.max(1,Math.round((x-2)/1.32)),.09,true);
    portal(e,S,x,court+.023,{width:3.473,height:3.286,frame:S.mullion});
    ribbon(e,S,x+1.918,L-.093,court+.089,upper-.376,Math.max(1,Math.round((L-x-2)/1.38)),.092,true);
  }else ribbon(e,S,.056,L-.055,court+.086,upper-.376,Math.max(3,Math.round(L/1.362)),.093,true);
  band(-.07,L+.074,upper-.407,upper-.132,-.048,1.286,S.slab);
  band(-.062,L+.066,upper-.149,upper-.055,.019,1.322,S.chalk);
  // Projecting white blades, dark recessed spandrels and braces run on
  // the lawn elevations. The long north facade has workshop strips.
  if(i===0||i===7){
    const n=Math.round(L/7.921);
    for(let j=0;j<3;j++){
      const z=upper+j*floor;
      for(let k=0;k<n;k++){
        const a=.526+(L-1.052)*k/n;
        ribbon(e,S,a+.246,a+(L-1.052)/n-.246,z+1.038,z+3.113,5);
      }
      band(.027,L-.027,z+3.134,z+3.259,-.058,.687,S.cast);
    }
    return;
  }
  if(i===1||i===2){
    const end=i===2?L-1.684:L-2.827;
    for(let j=0;j<3;j++){
      const z=upper+j*floor;
      ribbon(e,S,.521,end,z+.89,z+3.296,Math.max(3,Math.round(end/1.75)));
      band(.365,end+.222,z+.104,z+.257,.073,.832,S.sill);
    }
    return;
  }
  const isWest=i===5;
  const blank=isWest?.38:5.407,end=isWest?L-7.93:L-.214;
  const count=isWest?4:2,bay=(end-blank)/count;
  face(blank,end,upper-.039,h-.238,.064,S.slab);
  for(let j=0;j<3;j++){
    const z=upper+j*floor;
    for(let k=0;k<count;k++){
      const a=blank+k*bay,b=a+bay,m=(a+b)/2;
      for(const [l,r] of [[a+.317,m-.245],[m+.245,b-.317]]){
        ribbon(e,S,l,r,z+.994,z+3.141,3,.114);
        band(l-.076,r+.083,z+.868,z+1.008,.06,.393,S.trim);
        band(l-.116,r+.113,z+3.151,z+3.321,.011,.83,S.sill);
      }
      if(k%2===0||k===count-1){
        const t=(j+k)%2===0;
        brace(a+.272,t?z+.867:z+3.382,m-.087,t?z+3.382:z+.867,.331,.133,.178,S.mullion);
      }
    }
    band(blank-.174,end+.157,z-.096,z+.157,-.018,.483,S.cast);
  }
  for(let k=0;k<=count;k++){
    const a=blank+k*bay;
    band(a-.138,a+.137,upper-.21,h+.081,-.037,1.217,S.chalk);
    band(a-.177,a+.17,h+.073,h+.145,-.057,1.237,S.pale);
  }
  const a=isWest?end:0,b=isWest?L:blank;
  band(a,b,upper-.103,h-.064,.012,.336,isWest?S.bronze:S.cast);
  for(let j=0;j<3;j++)face(a,b,upper+floor*j+.042,upper+floor*j+.195,.363,S.mullion);
  for(let j=0;j<10;j++){
    const s=a+(b-a)*(j+.5)/10;
    face(s,s+.023,upper+.183,h-.165,.359,isWest?S.joint:S.stone);
  }
  band(-.066,L+.039,h-.452,h-.217,-.04,.613,S.pale);
}

function atriumRoof(c) {
  const {mesh,S,make,ground,top:h}=c,n=make(0);
  // Rows of tilted northlights above the high central space.
  for(let i=0;i<5;i++){
    const reach=31.05-2.72*i,a=9.424+.905*i,b=a+reach,y=-11.716-(i*2.591);
    n.band(a,b,h+.049,h+.481,y-2.153,y,S.frame);
    n.lip(a,b,h+.496,h+1.373,y,y-1.684,S.roof);
    n.band(a,b,h+.456,h+1.402,y-1.758,y-1.629,S.cast,false);
    n.face(a+.013,b-.012,h+.538,h+1.305,y-1.611,S.glass,S.sky);
    for(let k=0;k<reach;k+=2.015)n.band(a+k,a+k+.057,h+.518,h+1.403,y-1.668,y-1.529,S.chalk);
  }
  const w=make(7),base=ground+h;
  const p=make(5),q=make(3);
  array(p,S,2.654,-6.837,29.329,3,17,h,{pitch:2.037,depth:1.758});
  array(q,S,2.723,-5.957,17.146,2,10,h,{pitch:2.147,depth:1.74});
  for(let j=0;j<6;j++){
    const f=roofFrame(mesh,n.at(5.965+6.064*j,-4.118),0,3.164,2.547,base);
    serviceBox(mesh,f,3.164,2.547,1.208,S.sill,S.trim,S.frame);
  }
  w.band(2.414,7.249,h+.042,h+.413,-6.286,-.761,S.cast);
  w.band(2.454,7.205,h+.418,h+.439,-6.033,-.798,tintBy([.398,.489,.244,1],1-.62*S.night));
}

// The gym has four short barrel vaults. Run each curved sheet across
// the span and close the two ends with clerestory panels and folded rims.
function vaults({make,mesh,S,top:h}) {
  const e=make(3),{L,n,pt}=e,wide=make(2).L;
  const along=[(e.b[0]-e.a[0])/L,(e.b[1]-e.a[1])/L,0];
  const pitch=(L+.99)/4,rise=2.248;
  const hi=t=>h+.289+4*rise*t*(1-t);
  const count=14;
  for(let j=0;j<4;j++){
    const off=j*pitch-.622;
    for(let k=0;k<count;k++){
      const x=off+pitch*k/count,y=off+pitch*(k+1)/count;
      const a=hi(k/count),b=hi((k+1)/count),slope=(b-a)/(y-x);
      const normal=[-along[0]*slope,-along[1]*slope,1].map(q=>q/Math.hypot(slope,1));
      const surface=(s,t,dh,col)=>mesh.quad([pt(x,s,a+dh),pt(y,s,b+dh),pt(y,t,b+dh),pt(x,t,a+dh)],normal,col);
      surface(-wide-.784,.784,0,S.roof);
      for(let u=.461;u<wide;u+=.941)surface(-u,-u+.055,.017,S.rib);
      for(const sign of [1,-1]){
        const base=sign===1?0:-wide;
        const d=base+sign*.117,edge=base+sign*.784,upstand=base+sign*.201;
        const N=[sign*n[0],sign*n[1],0];
        const fascia=(r,A,B,C,D,color)=>mesh.quad([pt(x,r,A),pt(y,r,B),pt(y,r,C),pt(x,r,D)],N,color);
        fascia(d,h-.046,h-.046,b-.074,a-.074,S.gable);
        if(Math.min(a,b)>h+.86){
          fascia(upstand,h+.081,h+.081,b-.411,a-.411,tintBy(S.glass,.63+.09*(k%2)));
          if(k%2===0)e.face(x-.038,x+.038,h+.061,a-.362,upstand+sign*.026,S.mullion);
        }
        fascia(edge,a-.27,b-.27,b,a,S.alloy);
        fascia(edge+sign*.021,a-.096,b-.096,b-.039,a-.039,S.pale);
        mesh.quad([pt(x,edge,a-.269),pt(y,edge,b-.269),pt(y,base,b-.269),pt(x,base,a-.269)],normal.map(v=>-v),S.gable);
      }
    }
    e.band(off-.13,off+.124,h+.081,h+.282,-wide-.87,.881,S.gable);
  }
}
// The aperture at the western end of the guard matches the stair width.
// Keep this rail out of the low-level drop-off and its walking surface.
export function arenaGuard(mesh,ring,g,api,colors) {
  const {make,S}=frontage(mesh,ring,g,colors,api),e=make(2);
  const {band,solid}=e,z=court;
  for(const [a,b] of [[.015,20.074],[23.558,27.673]]){
    solid(a,b,1.953,2.052,z-.098,z+1.113,S?.metal);
    if(!mesh)continue;
    band(a,b,z+.084,z+1.079,1.901,2.077,S.trim);
    band(a-.04,b+.04,z+1.078,z+1.137,1.862,2.121,S.chalk);
    const n=Math.ceil((b-a)/.182);
    for(let i=0;i<n;i++){
      const s=a+(b-a)*i/n;
      e.face(s,s+.071,z+.116,z+1.046,2.084,S.metal);
    }
  }
  solid(.009,.141,.043,2.04,z-.172,z+1.072,S?.metal);
  if(mesh){
    band(10.171,19.976,.021,z-.218,.046,1.981,S.stone);
    band(-.081,27.681,z-.253,z-.011,1.881,2.131,S.cast);
    for(const a of [.14,4.423,8.802,20.281,25.117]){
      band(a,a+.324,-.576,z-.207,1.311,1.651,S.cast);
    }
  }
}

function arena(c) {
  const {make,S,top:h}=c;
  for(const i of [1,2,3]){
    const e=make(i),{L,face,band}=e;
    face(0,L,-2.18,court,.028,S.slab);
    face(0,L,court-.031,h+.024,.048,S.alloy);
    const grooves=Math.round(L/.276);
    for(let k=0;k<grooves;k++){
      const a=(k+.205)*L/grooves;
      face(a,a+.027,court+.307,h-.023,.057,S.rib);
    }
    band(-.022,L+.022,court-.171,court+.245,-.074,.195,S.trim);
    band(-.051,L+.051,h-.082,h+.171,-.075,.245,S.rib);
    if(i===2){
      const a=L*.344,b=L*.679;
      band(a-.324,b+.329,court+.068,h-2.346,.058,.087,S.gable);
      ribbon(e,S,a,b,h-3.63,h-2.482,9,.136);
      band(a,b,court+.038,h-4.428,.09,.207,S.pale);
      face(a,b,h-5.233,h-4.441,.235,S.trim);
      band(a-.098,b+.125,h-4.38,h-4.192,.101,.527,S.slab);
      portal(e,S,L-2.34,court+.034,{width:2.71,height:2.515,frame:S.frame,leaf:true});
      band(2.76,3.96,court+.015,court+2.311,.058,.124,S.rib);
      band(.081,L-.057,h-.876,h-.674,.02,1.237,S.trim);
      band(.068,L-.044,h-.68,h-.57,.016,1.285,S.chalk);
      portal(e,S,6.743,.239,{height:2.024,width:2.857,leaf:true});
      ribbon(e,S,.79,4.293,.913,2.122,3);
    }else {
      const west=i===3;
      for(let j=0;j<4;j++) {
        const x=L*(j+.5)/4;
        if(!west){
          ribbon(e,S,x-.49,x+.49,court+2.191,court+5.022,1,.099,true);
          band(x-.58,x-.43,court+2.081,court+5.119,.071,.246,S.chalk);
        }else{
          band(x-.085,x+.128,court+.038,h-.113,.053,.281,S.rib);
        }
        if(j!==0){
          const s=x-L/8;
          band(s-.036,s+.058,court+.141,h+.054,.021,.106,S.mullion);
        }
      }
      for(let j=0;j<9;j++){
        const a=(j+.107)*L/9;
        ribbon(e,S,a,a+2.614,court-1.242,court-.257,2);
        ribbon(e,S,a,a+.839,court-3.155,court-1.383,1);
      }
      if(west)band(.019,L-.022,court+2.689,court+2.88,.073,1.891,S.trim);
    }
  }
  vaults(c);
}

function specialist(c,shop,ring) {
  const {make,mesh,ground,top:h,S}=c;
  const low=court-floor;
  const frame=make(0);
  for(let i=0;i<ring.length;i++){
    const e=make(i),{L,band,face}=e;
    face(.006,L-.006,low-1.044,h-.046,.027,S.pale);
    if(!shop&&(i===3||i===0))continue;
    const n=Math.max(1,Math.round((L-1.258)/6.133)),w=(L-1.218)/n;
    for(let k=0;k<n;k++){
      const a=.609+k*w,b=a+w,x=(a+b)*.5;
      if((shop&&k%4===2||!shop&&i===1&&k===1)&&L>7.21){
        const top=shop?court-.568:court+3.259;
        face(a+.302,b-.28,low,top,.039,S.reveal);
        portal(e,S,x,low+.014,{width:3.287,height:3.055,at:.107,frame:S.metal,leaf:true});
        if(!shop)ribbon(e,S,a+.415,b-.431,court+.192,court+3.062,3,.126,true);
        band(a+.157,b-.157,top+.021,top+.166,.045,.935,S.cast);
      }else {
        for(let j=0;j<2;j++){
          const z=low+floor*j,main=(j===1&&shop);
          const top=main?z+3.672:z+3.073;
          if(k%3===0||!shop&&i===2){
            for(let r=0;r<3;r++){
              const s=a+.357+r*(w-.479)/3;
              ribbon(e,S,s,s+(w-.479)/4.85,z+.951,top,1);
            }
          }else glazing(e,S,a+.257,b-.26,main?z+.286:z+.865,top,4);
        }
      }
      if(!shop)for(let j=2;j<4;j++){
        const z=low+j*floor;
        ribbon(e,S,a+.259,b-.262,z+1.031,z+3.039,4);
        band(a+.227,b-.227,z+3.041,z+3.216,.031,.284,S.sill);
      }
      face(a-.093,a-.062,low,h-.052,.056,S.stone);
    }
    for(let z=court;z<h-.22;z+=floor)face(.009,L-.01,z-.048,z-.018,.059,S.stone);
  }
  const units=shop?10:3;
  for(let j=0;j<units;j++){
    const x=shop?8.31+j*8.533:5.71+6.06*j;
    const a=shop?3.41:4.229,d=shop?2.076:5.244;
    const u=roofFrame(mesh,frame.at(x,shop?-5.291:-10.045),0,a,d,h+ground);
    serviceBox(mesh,u,a,d,shop?.896:2.351,S.slab,S.trim,S.chalk);
    if(shop)u.lip(-.141,a+.14,.906,1.126,d+.136,-.082,S.sky);
  }
  if(!shop){
    const roof=make(5);
    array(roof,S,1.454,-13.528,14.63,2,9,h+1.705);
    for(let i=0;i<=4;i++){
      const x=1.583+3.596*i;
      for(const y of [-13.03,-9.94])roof.band(x,x+.111,h+.022,h+1.968,y,y+.15,S.frame);
      roof.band(x-.038,x+.152,h+1.713,h+1.868,-13.58,-9.288,S.frame);
    }
  }
}
function bridge({make,top:h,S},over){
  const s=court+.029;
  for(const i of over?[1,3]:[0,2]){
    const e=make(i),{band,L}=e;
    band(-.022,L+.026,s-.338,s+.076,-.028,.234,S.cast);
    ribbon(e,S,.073,L-.071,s+.08,h-.433,Math.ceil(L/1.413),.093,true);
    band(-.015,L+.018,h-.414,h-.129,.026,.677,S.pale);
    for(let j=0;j<=3;j++){
      const x=L*j/3;
      band(x-.107,x+.107,s-.151,h-.044,.019,.193,S.cast);
    }
    if(!over)band(.024,L-.017,s-4.891,s-.331,-.075,.037,S.slab);
  }
}

export function schoolBuildings(mesh,f,ring,g,colors,api){
  const c=frontage(mesh,ring,g,colors,api),part=f.schoolSite;
  c.S=palette(c.S);
  c.top=f.height;
  if(part==="arena"){
    arenaGuard(mesh,ring,g,api,colors);
    return arena(c);
  }
  cap(mesh,ring,g,c.top,c.S,c.make);
  if(part==="a"){
    for(let i=0;i<ring.length;i++)classroom(c,i);
    atriumRoof(c);
  }else if(part==="workshop"||part==="b")specialist(c,part==="workshop",ring);
  else bridge(c,part==="over");
}
