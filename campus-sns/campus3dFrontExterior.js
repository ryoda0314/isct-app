// 蔵前会館の外部通路、カーテンウォール、ブレースとルーバー。
// 羽根やガラス戸を描く既存のメッシュには重ねず、見付けの小さい部材を補う。
import {frontPoint,frontRails,walkU} from "./campus3dFrontPlan.js";
import {wallFrame} from "./campus3dEnvelope.js";

const steel=[.583,.607,.615,.625],silver=[.732,.757,.75,.625],shadow=[.27,.295,.311,.625],
  pearl=[.852,.857,.838,.625],glow=[1,.956,.816,.5];
const edge=(m,z,a,b,dir=-1)=>wallFrame(m,frontPoint(...a),frontPoint(...b),dir,z);

export function frontDeck(m,bridge,tint,tube){
  const z=bridge.elev[0],trim=tint(steel),light=tint(silver),dark=tint(shadow);
  for(const [a,b] of frontRails()){
    const {length:L,band,pt}=wallFrame(m,a,b,1,z);
    const n=Math.round(L/1.315);
    band(0,L,-.124,.107,-.061,.061,trim);
    for(let i=0;i<=n;i++){
      const x=i*L/n;
      band(x-.027,x+.027,.089,1.168,-.044,.044,trim);
      band(x-.079,x+.079,.101,.139,-.063,.063,light);
    }
    band(-.04,L+.04,1.146,1.212,-.047,.047,dark);
    band(-.04,L+.04,1.197,1.216,-.052,.052,light);
    for(let i=0;i<12;i++){
      const h=.174+.083*i;
      tube(m,pt(0,0,h),pt(L,0,h),.0093,light,4);
    }
    tube(m,pt(0,0,.866),pt(L,0,.866),.0245,light,8);
  }
  // A darker expansion joint at each end, flush with the thresholds.
  // The top slab already has the exact mitre used for walking.
  const e=edge(m,z,[walkU(-17.55),-17.55],[9.8,15.35]);
  for(let i=0;i<11;i++){
    const x=i*1.031+.467;
    e.band(x,x+.016,.001,.005,-1.674,1.674,dark,false);
  }
  for(const side of [-1,1]){
    const d=side*1.637;
    e.band(.936,12.31,-.566,-.291,d-.078,d+.078,trim);
    e.band(.947,11.624,.002,.007,d-.036,d+.036,dark);
  }
  // Unroofed section beyond the art room. The low hall ends in a
  // white, metal-lined face with a narrow continuous window.
  const k=v=>walkU(v)-1.75*Math.hypot(1,.528);
  const w=edge(m,z,[k(5.7),5.7],[k(17.1),17.1]);
  w.band(.014,w.length-.173,0,1.045,-.081,.031,pearl);
  w.band(.014,w.length-.173,2.31,3.435,-.086,.028,silver);
  for(let i=0;i<=9;i++){
    const t=.032+i*(w.length-.23)/9;
    w.band(t-.024,t+.024,.021,3.456,-.111,.061,trim);
  }
}

function capping(e,z){
  const {band,length:L}=e;
  band(0,L,z-.065,z,-.035,.409,steel);
  band(0,L,z-.163,z-.111,.366,.414,shadow);
  band(0,L,z-.112,z-.041,.356,.424,silver);
}

function curtain(e,levels,n,white0=false){
  const {length:L,band}=e;
  for(let i=0;i<=n;i++){
    const t=i*L/n;
    band(t-.024,t+.024,levels[0]+.043,levels.at(-1),-.008,.128,steel);
    band(t-.021,t+.021,levels[0]+.043,levels.at(-1),.122,.151,silver);
  }
  for(let i=1;i<levels.length;i++){
    const h=levels[i];
    band(0,L,h-.282,h-.223,.043,.184,shadow);
    band(0,L,h-.229,h-.139,.046,.198,silver);
    band(0,L,h-.136,h-.005,.05,.122,white0?pearl:steel);
    if(i===1&&!white0)continue;
    // The steel tie at about a metre above each sill stands proud
    // of the vertical glazing bars.
    band(0,L,levels[i-1]+.903,levels[i-1]+.955,.206,.256,steel);
    for(let j=0;j<=n;j++){
      const x=j*L/n;
      band(x-.018,x+.018,levels[i-1]+.901,levels[i-1]+.951,.14,.219,silver);
    }
  }
}

function plazaLights(e,gap){
  const {band,length:L}=e;
  const n=Math.round(L/gap);
  for(let i=0;i<n;i++){
    const t=(i+.5)*L/n;
    band(t-.267,t+.267,0,.037,-.08,.084,steel);
    band(t-.233,t+.233,-.021,.002,-.06,.06,glow);
  }
}

export function frontFacade(m,f,z,tube){
  const id=f.frontSite;
  if(id==="a-main"){
    // A continuous ground storey on the west and two overhanging sills.
    const rows=[.09,4.19,7.49,10.64,13.59];
    const south=edge(m,z,[-19.5,-6.2],[18.5,-6.2],1);
    const end=edge(m,z,[-19.5,-6.2],[-19.5,5.7]);
    curtain(end,rows,7);
    curtain(south,rows.slice(2),21,true);
    capping(south,13.666);
    capping(end,13.666);
    for(const [u,v] of [[-19.5,-3.66],[.571,13.4],[15.9,18.5]]){
      const wall=edge(m,z,[u,-6.2],[v,-6.2],1);
      curtain(wall,[4.19,7.49],Math.max(2,Math.round((v-u)/1.79)),true);
    }
    // Clad soffit and fascia across the 2F passage. Keep the full
    // 3.5 m clear width below. Small recessed lights beside the seams.
    south.band(15.82,20.31,6.956,7.438,-.056,.131,steel);
    const top=edge(m,z+7.11,[walkU(-6.19),-6.19],[walkU(5.78),5.78]);
    top.band(.97,top.length-.98,-.085,.033,-1.728,1.728,pearl);
    for(let i=1;i<11;i++)top.band(i*1.146,i*1.146+.011,-.097,-.084,-1.731,1.731,steel,false);
    plazaLights(edge(m,z+7.014,[walkU(-5.1),-5.1],[walkU(4.64),4.64]),2.57);
    // Entrance 1 canopy and steel fin at the hinge with the east foyer.
    const p=edge(m,z,[18.5,-6.2],[18.5,-.5],1);
    p.band(1.98,5.593,2.514,2.615,-.049,1.387,steel);
    p.band(1.946,5.601,2.606,2.653,-.05,1.424,silver);
    for(const u of [2.485,5.162])tube(m,p.pt(u,1.331,2.64),p.pt(u,.048,3.316),.017,shadow);
    p.band(2.48,5.152,2.252,2.329,.013,.211,shadow);
    p.band(2.721,4.937,2.267,2.313,.213,.242,glow);
  }else if(id==="b-main"){
    const p=edge(m,z,[6.02,-20.48],[31.91,-20.93],1);
    curtain(p,[.09,4.19,7.49,10.633],14);
    capping(p,10.722);
    for(const s of [-1,1]){
      const e=s===1?edge(m,z,[31.91,-20.93],[32.08,-11.73],1):edge(m,z,[6.02,-20.48],[6.18,-11.28]);
      curtain(e,[4.19,7.49,10.658],5,true);
      capping(e,10.711);
      const {length:L,pt}=e;
      // Braces behind the glass do not obscure the café entrance.
      for(const h of [4.19,7.49])for(const x of [.192,L-.19])
        tube(m,pt(x,-.205,h+.07),pt(L*.5,-.205,h+3.05),.132,pearl,10);
    }
  }else if(id==="a-low"){
    const end=edge(m,z,[42.6,-.51],[42.6,13.6],1);
    curtain(end,[.09,4.19,7.18],8);
    capping(end,7.208);
    // Opaque low wall beside the flight, transparent return above.
    end.band(9.944,14.111,.019,3.922,-.119,.077,[.652,.638,.593,1]);
    for(let i=0;i<=4;i++)end.band(9.948+i*1.036,9.962+i*1.036,.019,3.93,.077,.078,steel);
    const lw=edge(m,z,[18.5,-.51],[42.6,-.51],1);
    curtain(lw,[4.19,7.17],14,true);
    lw.band(.11,24,3.844,4.222,.018,.161,pearl);
    // Entrance 2, small projecting canopy beside the steps.
    const rear=edge(m,z,[-19.5,19.1],[-11.6,19.1]);
    rear.band(1.184,4.032,2.537,2.637,-.03,.91,steel);
  }else if(id==="ab-2f"||id==="ab-3f"){
    const h=id==="ab-2f"?4.19:7.49;
    for(const d of [-1,1]){
      const x=d<0?13.4:15.9;
      const e=edge(m,z,[x,-11.6],[x,-6.2],d);
      e.band(0,5.39,h-.212,h+.031,-.045,.096,silver);
      for(let i=0;i<=3;i++)e.band(i*1.79,i*1.79+.043,h,h+3.204,-.026,.072,steel);
    }
  }else if(id==="canopy-1"||id==="canopy-2"){
    const u=id==="canopy-1"?18.83:28.51,w=id==="canopy-1"?9.66:9.97;
    for(const v of [-10.85,-5.806,-.806]){
      const e=edge(m,z,[u,v],[u+w,v]);
      e.band(0,w,6.899,6.981,-.147,.147,steel);
      e.band(0,w,7.147,7.195,-.199,.199,silver);
      for(let i=0;i<8;i++)e.band(i*w/8,i*w/8+.027,6.961,7.161,-.115,.116,silver);
    }
  }
}
