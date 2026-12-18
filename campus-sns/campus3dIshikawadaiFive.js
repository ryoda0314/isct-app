// Stoneware, openings, approach and plant at Ishikawadai 5. Shared
// measurements and uncertainties are recorded in ishikawadai-5.md.
import { wallFrame, up, down, tintBy, serviceBox } from "./campus3dEnvelope.js";
import { IVORY, ROOF, SOLAR, GLAZING } from "./campus3dSunMaterials.js";
import { exteriorPalette, approach } from "./campus3dEntrance.js";
import { fiveXY, fiveHall } from "./campus3dIshikawadaiFivePlan.js";
import { toXY } from "./campusCoordinates.js";

const xy=(p)=>fiveXY(...p);
const frame=(mesh,g,P,Q)=>wallFrame(mesh,xy(P),xy(Q),1,g);
const east=(mesh,g,x,y)=>frame(mesh,g,[x,y],[x,y+1]);

// Leave real reveals. In the south and curved west returns, keep the
// independently surveyed openings in features.json and their spacing.
function wall(F,S,h,holes=[],base=-1.1){
  const {face,length:L}=F;
  const edges=[0,...new Set(holes.flatMap(a=>a.slice(0,2)).filter(x=>x>0 && x<L).sort((a,b)=>a-b)),L];
  for(let i=1;i<edges.length;i++){
    const l=edges[i-1],r=edges[i],middle=(l+r)/2;
    let floor=base;
    const panel=(a,b)=>{
      const shade=z=>tintBy(S.tile,.797+.203*Math.min(1,Math.max(0,z)/3.5));
      if(a<3.5 && b>3.5){
        face(l,r,a,3.5,0,shade(a),S.tile);
        face(l,r,3.5,b,0,S.tile);
      }else face(l,r,a,b,0,shade(a),shade(b));
    };
    for(const [,,z,top] of holes.filter(([u,v])=>u<middle && v>middle).sort((a,b)=>a[2]-b[2])){
      if(z>floor)panel(floor,z);
      floor=top;
    }
    if(h>floor)panel(floor,h);
  }
  if(base<0)for(let j=1;j<edges.length;j++){
    const a=edges[j-1],b=edges[j];
    if(!holes.some(([x,y,z])=>z<.25 && x<b && y>a)){
      face(a,b,-.12,.179,.004,S.foot);
      face(a,b,.176,.198,.011,S.joint);
    }
  }
}

function sash(F,S,[a,b,z,h,n=2,transom=false,blind=false,open=false],seed){
  const {band,face}=F;
  const bronze=S.bronze;
  for(const x of [a,b-.042])band(x,x+.042,z,h,-.167,.017,bronze);
  band(a,b,z-.023,z+.053,-.177,.05,S.frame);
  band(a,b,h-.049,h,-.17,.021,S.frame);
  face(a,b,z-.014,z+.009,.056,bronze);
  const lit=S.night>.21 && seed%7===3;
  for(let i=0;i<n;i++){
    const l=a+(b-a)*i/n,r=a+(b-a)*(i+1)/n;
    const glass=lit?S.warm:tintBy(S.blue,(z>7?.917:.681)+.071*((i+seed)%4));
    face(l,r,z+.028,h-.023,-.15,tintBy(glass,.57),glass);
    if(i)band(l-.024,l+.024,z+.023,h-.022,-.157,-.063,S.frame);
    if(blind){
      const top=h-.391;
      const tone=lit?S.warm:S.color(i?0x999d91:0x818986,GLAZING);
      face(l+.029,r-.029,z+.076,top,-.117,tintBy(tone,.596),tone);
      for(let j=1;j<20;j++){
        const y=z+.07+(top-z-.064)*j/20;
        face(l+.029,r-.029,y,y+.009,-.112,tintBy(tone,.665));
      }
    }
    if(open){
      face(a,b,z,h,-.129,S.shadow);
      F.lip(l+.019,r-.019,z+.188,h-.021,.329,-.041,glass);
      for(const x of [l+.031,r-.031])F.lip(x-.022,x+.022,z+.174,h,.345,-.024,S.frame);
      band(l,r,z+.16,z+.194,.316,.359,S.frame);
    }
  }
  if(transom){
    band(a,b,h-.458,h-.389,-.158,-.016,S.frame);
    face(a,b,h-.419,h-.412,-.009,S.joint);
  }
}

function louvre(F,S,a,b,z,h){
  F.face(a,b,z,h,.022,S.shadow);
  for(const x of [a,b-.026])F.band(x,x+.026,z,h,.016,.048,S.frame);
  const n=Math.round((h-z)/.055);
  for(let i=0;i<n;i++){
    const y=z+(h-z)*i/n;
    F.lip(a+.026,b-.026,y,y+.031,.079,.022,S.bronze);
  }
}
function facade(F,S,h,windows= [],holes=[],k=0){
  wall(F,S,h,windows.concat(holes));
  for(const w of windows)sash(F,S,w,k++);
}
function rainPipe(F,S,kit,s,h,d=.103){
  const finish=tintBy(S.concrete,1.02);
  kit.line([s,d,.009],[s,d,h],.064,finish,9);
  for(let z=.551;z<h;z+=2.285){
    kit.line([s,d,z],[s,d,z+.033],.073,S.joint,9);
    F.band(s-.038,s+.038,z-.003,z+.041,-.001,d,S.trim);
  }
}
function lamp(F,S,x,z){
  F.band(x-.068,x+.068,z-.06,z+.081,.005,.158,S.dark);
  F.band(x-.079,x+.079,z-.01,z+.142,.08,.20,S.night>.168?S.lamp:S.concrete);
}
function schedule(F,windows){
  const dx=(F.b[0]-F.a[0])/F.length,dy=(F.b[1]-F.a[1])/F.length;
  const measure=ll=>{
    const [x,y]=toXY(ll);
    return [(x-F.a[0])*dx+(y-F.a[1])*dy,(x-F.a[0])*dy-(y-F.a[1])*dx];
  };
  const out=[];
  for(const w of windows){
    const [[a,d],[b,f]]=w.coords.map(measure);
    if(Math.abs(d)>.036 || Math.abs(f)>.036 || b<.3 || a>F.length-.3 || b<=a)continue;
    out.push([Math.max(.023,a),Math.min(F.length-.023,b),w.bottom,w.top,w.panes,!!w.rows]);
  }
  return out;
}
const upper=(a,b,panes=2)=>[[a,b,8.136,9.983,panes],[a,b,11.796,13.643,panes]];
function eastFace(mesh,g,S,ring,f,api){
  const F=wallFrame(mesh,ring[1],ring[2],1,g);
  // The second storey is blind. Two pairs of sills, not three, above it.
  const scheduleEast=[...[-4.604,4.353].flatMap(s=>{
    const a=7.85+s-.952,b=a+1.904;
    return [[a,b,1.054,3.091,2,true,true],...upper(a,b)];
  })];
  facade(F,S,14.65,scheduleEast,[[6.905,8.795,.112,2.711]]);
  const P=east(mesh,g,29.95,-38.5),kit=approach(mesh,P,S,api);
  rainPipe(P,S,kit,-1.364,2.694);
  P.band(-.49,-.154,3.35,4.037,.02,.459,S.trim);
  P.band(-.157,.005,3.353,4.047,.145,.617,S.joint);
  P.band(.094,1.142,3.438,3.961,.016,.069,S.trim);
  for(let k=0;k<6;k++)P.face(.112,1.121,3.5+k*.071,3.513+k*.071,.071,S.dark);
  lamp(P,S,-.33,4.56);
  lamp(P,S,.812,10.117);
  const N=frame(mesh,g,[29.95,-30.75],[21.81,-30.75]);
  const small=[0,1,2].map(i=>[6.59,7.292,3.717+i*3.65,4.463+i*3.65,1]);
  facade(N,S,14.65,[[1.807,3.745,1.059,3.083,2,true,true],...upper(1.807,3.745),...small],[],3);
  lamp(N,S,2.916,4.619);
  rainPipe(N,S,approach(mesh,N,S,api),8.032,15.741);
  louvre(N,S,6.609,7.399,.164,1.335);
  const R=frame(mesh,g,[22.50,-46.35],[29.95,-46.35]);
  facade(R,S,14.65,schedule(R,f.windows),[],7);
}

function rearWalls(mesh,g,S,ring,f){
  if(f.id==="i5-drum"){
    // Preserve the irregular survey arc. The first and last two edges
    // meet the north/east wings and do not run across their interiors.
    for(let i=7;i<ring.length-1;i++){
      const F=wallFrame(mesh,ring[i],ring[i+1],1,g);
      facade(F,S,14.65,schedule(F,f.windows),[],i);
    }
    for(let i=2;i<7;i++){
      wall(wallFrame(mesh,ring[i],ring[i+1],1,g),S,14.65,[],11.234);
    }
    return;
  }
  const F=frame(mesh,g,[-.95,-5.795],[-.95,-23.10]);
  facade(F,S,11.25,schedule(F,f.windows));
  const N=wallFrame(mesh,ring[2],ring[3],1,g);
  wall(N,S,11.25);
}

function loading(mesh,F,S,api,l,r,h){
  const {face,band}=F;
  const m=(l+r)/2;
  const paint=S.color(0xf5eee2);
  face(l,r,.07,h,.061,S.frame);
  for(let i=0;i<2;i++){
    const a=i?m:l,b=i?r:m;
    band(a+.012,b-.012,.083,h-.014,.065,.091,tintBy(paint,1-.021*i));
    face(a+.012,b-.012,h-.698,h-.014,.095,paint,tintBy(paint,.738));
    face(a+.012,b-.012,.083,.478,.095,tintBy(paint,.738),paint);
    const latch=m+(i?.071:-.071);
    band(latch-.026,latch+.026,1.04,1.203,.087,.14,S.dark);
    band(latch-.026,latch+.026,1.092,1.128,.138,.202,S.trim);
    const hinge=i?r:l;
    for(const z of [.31,2.032,h-.314]){
      band(hinge-.044,hinge+.044,z-.128,z+.119,.083,.128,S.joint);
      band(hinge-(i?.137:.027),hinge+(i?.027:.137),z-.066,z+.066,.093,.114,S.trim);
    }
  }
  band(l-.338,r+.336,h,h+.222,-.025,.961,S.joint);
  band(l-.346,r+.344,h+.211,h+.241,-.031,.972,S.dark);
  band(l-.283,r+.285,h-.011,h+.022,.023,.912,S.concrete);
  band(r+.717,r+1.059,1.91,2.268,.021,.095,S.joint);
  face(r+.718,r+.844,2.132,2.266,.102,S.color(0x3e788c));
  approach(mesh,F,S,api).slab(l-.114,r+.112,0,1.565,.078,.011,S.dark,{step:0});
}
function serviceCourt(mesh,g,S,api){
  const D=frame(mesh,g,[21.81,-30.75],[14.65,-22.94]);
  const E=east(mesh,g,14.65,-22.939);
  const F=frame(mesh,g,[14.65,-22.94],[14.65,-5.795]);
  const Dk=approach(mesh,D,S,api),Ek=approach(mesh,E,S,api);
  // The concrete hoods sit at 4.15 m, and hide the interrupted stripe.
  if(mesh){
    facade(D,S,14.65,[[1.521,2.28,8.629,9.393,1],[1.521,2.28,12.279,13.043,1],
      ...upper(6.096,9.285,4)]);
    lamp(D,S,1.945,10.803);
    lamp(D,S,4.28,10.341);
    rainPipe(D,S,Dk,D.length-.165,15.65);
    const windows=[[.64,1.46,3.695,4.548,1,false,false,true],[.628,1.809,8.15,9.789],
      ...[9.42,13.563].map(x=>[x,x+2.031,1.038,2.902,2,true]),
      ...[8.722,12.53,14.347].map(x=>[x,x+1.778,8.159,10.03])];
    facade(F,S,11.25,windows,[[.228,1.186,.112,2.25]],4);
    wall(frame(mesh,g,[14.65,-22.94],[14.65,-20.443]),S,14.65,[[.628,1.809,11.78,13.48]],11.25);
    sash(E,S,[.628,1.809,11.78,13.48],4);
    louvre(E,S,1.99,2.726,.283,1.644);
    louvre(E,S,3.316,4.048,2.242,3.184);
    E.band(1.94,2.777,1.682,1.742,.002,.27,S.trim);
    E.lip(1.94,2.777,1.742,1.87,.273,.01,S.trim);
    rainPipe(E,S,Ek,2.905,11.446);
    loading(mesh,D,S,api,1.522,4.76,3.966);
    loading(mesh,E,S,api,5.31,8.695,4.022);
  }else{
    Dk.slab(1.408,4.872,0,1.565,.078,.011,S.dark,{step:0});
    Ek.slab(5.196,8.807,0,1.565,.078,.011,S.dark,{step:0});
  }
  Ek.slab(.16,1.244,-.031,1.581,.12,.047,S.joint,{step:0});
  for(const [K,l,r,h] of [[Ek,.089,1.37,2.267],[Ek,4.972,9.031,4.022],[Dk,1.184,5.096,3.966]])
    K.block(l,r,.007,.951,h,h+.251);
  if(!mesh)return;
  E.band(.088,1.379,2.267,2.479,-.017,.951,S.joint);
  E.band(.083,1.384,2.463,2.506,-.02,.96,S.dark);
  for(const x of [.206,1.154])E.band(x,x+.041,.115,2.272,-.127,.029,S.dark);
  E.band(.209,1.198,2.203,2.27,-.121,.027,S.bronze);
  E.face(1.263,1.898,1.44,1.712,.022,S.color(0xd96457));
  Ek.label(1.583,.026,1.538,"NO SMOKING",.079,S.concrete,{kx:.828});
  E.face(1.271,1.544,1,1.413,.03,S.concrete);
  E.face(1.273,1.542,1.01,1.085,.041,S.color(0x96bfce));
  Ek.line([1.404,.049,1.14],[1.404,.049,1.292],.023,S.dark);
  api.addDoor({a:E.at(.245,-.068),b:E.at(1.154,-.068),n:E.n.slice(0,2).map(v=>-v),
    z0:g+.124,z1:g+2.211,width:.909,kind:"room",motif:"i5Service",off:0});
}

// Semicircular ceramic fascia with a return, a shadow gap and a recessed
// eave. The soffit is separate from the canopy lid in the survey.
function hood(mesh,F,S){
  const {pt}=F;
  const polar=(phi,r,z)=>pt(-.057-r*Math.cos(phi),r*Math.sin(phi),z);
  const rim=S.color(0xc3beb4);
  for(let i=0;i<36;i++){
    const a=i*Math.PI/36,b=(i+1)*Math.PI/36;
    const strip=(r,z,t,h,paint,N)=>mesh.quad(
      [polar(a,r,z),polar(b,r,z),polar(b,t,h),polar(a,t,h)],N||null,paint);
    strip(1.787,2.692,1.787,3.396,S.tile);
    strip(1.792,3.396,1.792,3.433,rim);
    strip(1.739,2.673,1.785,2.693,S.dark);
    strip(1.697,2.675,1.739,2.674,S.foot,down);
    strip(1.65,2.701,1.697,2.676,S.joint,down);
    strip(1.486,2.724,1.65,2.704,rim,down);
    strip(1.403,2.739,1.486,2.725,S.foot,down);
    strip(.001,2.739,1.405,2.739,tintBy(S.concrete,.726),down);
    strip(1.792,3.434,.001,3.436,S.concrete,up);
  }
}
function entrance(mesh,F,g,S,api){
  const {box,block,slab,line,label}=approach(mesh,F,S,api);
  const {band,at,face,pt}=F;
  const terracotta=S.color(0xd09d83),metal=S.color(0x777167),paper=S.color(0xfff6de);
  slab(-1.257,1.235,-.074,1.576,.113,.077,terracotta,{step:.214,grout:S.joint});
  box(2.797,3.795,.759,1.008,-.04,1.421,S.joint);
  block(.677,.94,-1.312,-.863,.09,.624);
  box(-.939,.94,-2.08,.033,2.69,2.787,tintBy(S.concrete,.715));
  if(api.solid){
    const arc=Array.from({length:18},(_,i)=>at(-.057-1.788*Math.cos(i*Math.PI/17),1.788*Math.sin(i*Math.PI/17)));
    api.solid(arc,g+2.677,g+3.428);
    return;
  }
  hood(mesh,F,S);
  // Tiled reveal, indoor return, track and dark bronze kickplate.
  band(-.948,.949,.109,.126,-1.936,.004,tintBy(terracotta,.767));
  for(const x of [-.951,.931]){
    for(let j=0;j<7;j++){
      const d=-1.932+.277*j;
      band(x,x+.019,.127,2.714,d,d+.278,tintBy(S.tile,.412+.059*j));
    }
  }
  for(const x of [-.948,.88])band(x,x+.065,.116,2.494,-1.894,-1.806,metal);
  band(-.936,.926,2.287,2.715,-1.944,-1.787,tintBy(S.concrete,.439));
  band(-.928,.936,2.222,2.394,-1.945,-1.729,metal);
  band(-.142,.142,2.326,2.38,-1.731,-1.682,S.frame);
  band(-.943,.94,.122,.146,-1.921,-1.687,S.trim);
  band(-.895,.894,.126,.135,-3.053,-1.93,S.shadow);
  for(let i=0;i<15;i++){
    const d=-3.011+.072*i;
    band(-.893,.892,.135,.138,d,d+.014,S.dark,false);
  }
  api.addDoor({a:at(-.896,-1.857),b:at(.891,-1.857),n:F.n.slice(0,2),
    z0:g+.145,z1:g+2.245,kind:"bi",off:0,motif:"i5Entry"});
  band(-.115,.115,2.657,2.69,-.669,-.454,S.night>.163?S.lamp:S.rim);
  // Intercom on the right jamb, short metal rack and wall plaque.
  band(.796,.924,1.38,1.595,-1.625,-1.349,S.frame);
  band(.785,.801,1.403,1.544,-1.584,-1.437,S.trim);
  band(.669,.924,.139,.218,-1.323,-.841,S.color(0x284344));
  for(const x of [.683,.91]){
    for(const d of [-1.302,-.873])line([x,d,.191],[x,d,.614],.011,S.frame);
    line([x,-1.306,.615],[x,-.867,.615],.014,S.frame);
  }
  for(let j=0;j<4;j++)line([.68,-1.299+.141*j,.617],[.914,-1.299+.141*j,.617],.013,S.frame);
  band(1.046,1.733,1.604,2.017,.004,.046,paper);
  label(1.39,.05,1.835,"石川台5号館",.076,S.frame,{gap:.016,stroke:.067});
  label(1.39,.051,1.729,"ISHIKAWADAI  5",.05,S.bronze);
  // Freestanding two-tone directory. Keep the walking footprint aligned.
  const cyan=S.color(0x4299b0);
  face(2.797,3.796,.451,1.423,1.016,S.color(0xb2aca1));
  face(2.797,2.986,.012,1.427,1.026,S.color(0x6789a7));
  face(2.797,2.986,1.26,1.427,1.041,cyan);
  face(2.978,3.784,1.263,1.425,1.029,S.dark);
  label(3.379,1.032,1.347,"石川台5号館",.054,paper,{stroke:.083});
  label(3.379,1.032,1.285,"ISHIKAWADAI  5",.036,paper);
  for(const x of [3.028,3.713]){
    line([x,1.01,.297],[x,1.03,.297],.021,metal);
    line([x,1.014,.129],[x,1.037,.129],.018,S.trim);
  }
}
function borders(mesh,g,S,api){
  const F=east(mesh,g,29.95,-38.5);
  const N=frame(mesh,g,[29.95,-30.75],[21.81,-30.75]);
  const E=east(mesh,g,14.65,-22.94),D=frame(mesh,g,[21.81,-30.75],[14.65,-22.94]);
  const {seeded,addBlob,ICO0}=api, planting=mesh && api.plantings!==false;
  const random=planting && seeded(514084);
  const hedge=S.color(0x697331),low=S.color(0x6b7c40),soil=S.color(0x6a5c49);
  const leaf=(W,x,d,z,w,v,h,c)=>{
    const [p,t]=W.pt(x,d,z);
    addBlob(mesh,[...p,t],[v,w,h],c,random,{sphere:ICO0,lump:.154,
      shade:y=>.625+.423*Math.min(1,Math.max(0,(y-t+h)/(2*h)))});
  };
  function bed(W,a,b,w,r=0,positions=[]){
    const kit=approach(mesh,W,S,api);
    kit.box(a,b,.013,w-.081,-.147,.066,soil);
    kit.box(a,b,w-.08,w+.045,-.154,.098,S.joint);
    if(planting)for(const [x,d,u,t] of positions)kit.block(x-u,x+u,d-.379,d+.371,.055,t);
    if(!mesh)return;
    const segments=Math.max(1,Math.floor((b-a)/.884));
    for(let i=0;i<segments;i++){
      const x=a+(b-a)*i/segments;
      W.band(x+.004,x+(b-a)/segments-.004,.065,.108,w-.077,w+.051,tintBy(S.joint,.98+.043*(i%4)),false);
    }
    if(!planting)return;
    for(let j=0;j<Math.ceil((b-a)*11);j++){
      const k=a+random()*(b-a);
      const x=.204+random()*(w-.375);
      const z=r?.029+r*random():.026;
      const color=tintBy(low,.732+random()*.524);
      leaf(W,k,x,.067,.082+random()*.172,.061+.132*random(),z,color);
      for(let i=0;i<3;i++){
        const d=x+.194*(random()-.5),s=k+.24*(random()-.5);
        const ht=.066+z*(.87+.244*random()),p=W.pt(s,d,ht);
        const tip=W.pt(s+.181*(random()-.5),d+.123*(random()-.5),ht+.041+z*random()*.54);
        mesh.quad([p,W.pt(s+.032,d+.017,ht),tip,tip],up,tintBy(color,1+.295*random()));
      }
    }
    for(const [x,d,u,t] of positions){
      for(let i=0;i<6;i++){
        const s=x+u*((i+.5)/3-1);
        kit.line([s,d,.087],[s,d,t-.168],.026,S.bronze);
        for(const offset of [-.184,.104])
          leaf(W,s,d+offset,t-.125,.211,.277,.194,tintBy(hedge,.854+random()*.227));
        for(let j=0;j<12;j++)leaf(W,s+.181*(random()-.5),d+.883*(random()-.5),.163+random()*(t-.14),
          .078,.093,.068,tintBy(hedge,.686+.792*random()));
      }
    }
  }
  bed(F,-7.84,-1.261,1.46,.062,[[-6.942,.687,.662,.485],[-5.166,.762,.833,.437]]);
  bed(F,1.237,7.742,1.461,.074,[[4.617,.673,.792,.463],[6.497,.715,.851,.524]]);
  bed(N,-1.505,1.281,1.296,.076);
  bed(N,1.285,8.123,1.079,.091);
  bed(D,.007,1.384,1.011,.364);
  bed(D,4.893,10.562,1.427,.315);
  bed(E,1.263,5.124,1.476,.132);
  if(mesh){
    // Drainage channel past the shallow kerb and two utility covers.
    F.band(-7.76,7.762,-.025,.009,1.517,1.824,S.joint,false);
    F.band(-7.76,7.762,.01,.016,1.601,1.686,S.dark,false);
    for(const [W,s,d,z] of [[F,-1.175,4.813,.017],[D,9.449,.804,.087]]){
      const circle=radius=>Array.from({length:24},(_,i)=>W.at(s+Math.cos(i*Math.PI/12)*radius,d+Math.sin(i*Math.PI/12)*radius));
      for(const [r,v,c] of [[.332,0,S.dark],[.315,.005,S.joint],[.303,.009,S.dark],[.265,.013,S.frame]])
        mesh.polygon([circle(r)],g+z+v,up,c);
      for(let j=-3;j<=3;j++){
        const t=.061*j,w=Math.sqrt(.244**2-t*t);
        W.band(s-w,s+w,z+.014,z+.019,d+t,d+t+.017,S.dark,false);
      }
    }
    for(const x of [-6.76,2.321,5.95]){
      const w=x>3?.697:.439;
      F.band(x,x+w,.069,.077,.472,.823,S.dark,false);
      for(let k=0;k<10;k++)F.band(x+k*w/10,x+.022+k*w/10,.077,.092,.477,.82,S.trim,false);
    }
  }
}

// The rounded lift core is visible in i5ev1. Keep the stairs behind
// their ground-floor screen. Neither elevator travel nor upper floors
// are inferred from the access diagram.
function lift(mesh,g,S,api){
  const C=east(mesh,g,11.33,-34.954);
  const N=32;
  const circle=Array.from({length:N+1},(_,j)=>{
    const angle=(.205+1.59*j/N)*Math.PI;
    return C.at(1.698*Math.sin(angle),1.698*Math.cos(angle));
  });
  if(api.solid){
    api.solid(circle,g+.11,g+2.787);
    return;
  }
  const plaster=S.color(0xefebe3);
  for(let i=0;i<N;i++){
    const F=wallFrame(mesh,circle[i],circle[i+1],1,g);
    F.face(0,F.length,.11,.247,0,S.frame);
    F.face(0,F.length,.247,2.782,0,plaster);
  }
  const {band,face}=C;
  for(const x of [-1.026,.608]){
    band(x,x+.415,.115,2.778,.91,1.361,plaster);
    face(x,x+.415,.11,.239,1.366,S.frame);
  }
  band(-.613,.613,.118,2.316,.912,1.059,S.shadow);
  for(const s of [-.563,.005])face(s,s+.559,.156,2.281,1.064,S.color(0x282b33),S.color(0x3e4245));
  band(-.626,.621,2.299,2.78,.914,1.362,plaster);
  band(-.643,.621,.134,.145,1.053,1.341,S.trim);
  band(.661,.751,1.094,1.473,1.361,1.372,S.frame);
  for(const z of [1.16,1.241])face(.689,.728,z,z+.038,1.376,S.trim);
  face(.801,.987,1.384,1.723,1.367,S.rim);
  face(.81,.975,1.678,1.716,1.372,S.color(0x658b8a));
  for(let i=0;i<7;i++)face(.817,.969,1.434+i*.029,1.441+i*.029,1.375,S.joint);
}

function hall(mesh,g,S,api){
  const glass=api.glass;
  const A=frame(mesh,g,[22.106,-37.103],[26.7,-37.103]);
  const B=frame(mesh,g,[13.204,-26.713],[13.204,-30.162]);
  for(const F of [A,B]){
    const {pt,face,band,length:L}=F;
    const {line,block}=approach(mesh,F,S,api);
    block(-.006,L+.006,-.054,.04,.102,2.789);
    if(!mesh)continue;
    const gray=S.color(0x9c9690);
    for(let i=0;i<9;i++){
      const x=.075+.274*i,h=.13+.171*i;
      band(x,x+.286,.112,h,-1.346,-.376,S.joint);
      band(x-.008,x+.293,h,h+.024,-1.354,-.364,S.concrete);
      band(x-.002,x+.023,h+.009,h+.027,-1.35,-.365,S.dark);
      if(i%3===0)line([x+.049,-.418,h],[x+.049,-.418,h+.862],.019,S.bronze);
    }
    band(2.517,L,.111,1.687,-1.368,-.353,S.joint);
    line([.098,-.418,.981],[2.528,-.418,2.501],.038,S.bronze);
    line([2.528,-.418,2.501],[L-.07,-.418,2.501],.038,S.bronze);
    for(const x of [0,L*.337,L*.663,L-.061])band(x,x+.061,.102,2.784,-.081,.031,gray);
    band(0,L,.11,.374,-.084,.032,gray);
    band(0,L,2.332,2.778,-.08,.031,S.concrete);
    face(0,L,2.291,2.342,.034,gray);
    glass.quad([pt(0,-.013,.376),pt(L,-.013,.376),pt(L,-.013,2.339),pt(0,-.013,2.339)],F.n,[.416,.532,.533,.263]);
  }
  const W=east(mesh,g,10.728,-26.594),K=approach(mesh,W,S,api);
  K.box(-.232,.232,-.018,.152,.112,1.402,S.concrete);
  lift(mesh,g,S,api);
  if(!mesh)return;
  W.face(-.212,.212,1.043,1.395,.157,S.color(0xb32b21));
  K.label(0,.164,1.19,"AED",.092,S.rim);
  const floor=S.color(0xc5bfb1),plaster=S.color(0xc9c6be);
  const path=fiveHall.map(xy);
  mesh.polygon([path],g+.113,up,floor);
  mesh.polygon([path],g+2.784,down,tintBy(S.concrete,.85));
  for(let j=0;j<path.length;j++){
    if(j===11 || j===23)continue;
    const F=wallFrame(mesh,path[j],path[(j+1)%path.length],1,g);
    F.face(0,F.length,.109,.227,0,S.dark);
    F.face(0,F.length,.225,2.79,0,j===0||j===22?tintBy(S.tile,.729):plaster);
  }
  const L=east(mesh,g,29.95,-38.5);
  for(const [s,d] of [[0,-3.26],[0,-6.801],[0,-10.322],[0,-13.443],[0,-16.981],
      [4.81,-15.981],[7.98,-17.92],[11.603,-17.92],[15.82,-17.92]]){
    L.band(s-.211,s+.211,2.715,2.787,d-.639,d+.646,S.trim);
    for(const x of [s-.158,s+.046])L.band(x,x+.109,2.701,2.717,d-.584,d+.588,S.lamp);
  }
  for(let i=0;i<4;i++){
    const P=frame(mesh,g,[17.791+2.772*i,-39.82],[16.791+2.772*i,-39.82]);
    P.band(.153,1.25,.134,2.289,-.065,.008,S.dark);
    P.face(.197,1.21,.15,2.224,.021,S.color(0xc0b3a3));
    P.face(.316,1.089,1.563,2.049,.031,S.glass);
    P.band(.972,1.147,1.11,1.142,.036,.122,S.trim);
  }
  L.band(-1.306,1.308,.115,.133,-9.192,-8.971,S.joint);
}

// Two fields visible from above, split into modules for parallax.
function solar(mesh,g,S){
  const X=frame(mesh,g,[1.16,-7.662],[2.16,-7.662]);
  const W=frame(mesh,g,[-4.51,-31.576],[-3.791,-30.881]);
  for(const [F,w,d,n,m,h] of [[X,9.58,6.546,7,5,11.25],[W,8.907,6.057,7,5,14.664]]){
    const {pt,band}=F;
    for(const k of [.081,d-.14])band(.047,w-.047,h,h+.346,k,k+.067,S.trim);
    band(-.019,w+.017,h+.346,h+.422,-.026,d+.019,S.dark);
    for(let i=0;i<n;i++)for(let j=0;j<m;j++){
      const x=i*w/n+.017,y=j*d/m+.024,a=(i+1)*w/n-.018,b=(j+1)*d/m-.022;
      mesh.quad([pt(x,y,h+.545),pt(a,y,h+.545),pt(a,b,h+.435),pt(x,b,h+.435)],up,
        S.color((i+j)%2?0x414e60:0x39485d,SOLAR));
      band(x,a,h+.421,h+.545,y,y+.022,S.trim,false);
    }
  }
}

export function fiveExterior(mesh,f,ring,g,night,api){
  const S=exteriorPalette(night);
  S.tile=S.color(0xefe5db,IVORY);
  S.foot=S.color(0xbdb5a9,IVORY);
  S.blue=S.color(0x87afcf,GLAZING);
  if(f.five==="tile")return S.tile;
  if(f.five==="stripe")return S.color(0xb59b97,IVORY);
  if(f.five==="plant"){
    const F=wallFrame(mesh,ring[0],ring[1],-1,g+f.base);
    const depth=Math.hypot(ring[2][0]-ring[1][0],ring[2][1]-ring[1][1]);
    serviceBox(mesh,F,F.length,depth,f.height-f.base-.127,S.concrete,S.dark,S.trim);
    return null;
  }
  if(f.id==="i5-e"){
    entrance(mesh,east(mesh,g,29.95,-38.5),g,S,api);
    serviceCourt(mesh,g,S,api);
    hall(mesh,g,S,api);
    borders(mesh,g,S,api);
    if(!mesh)return null;
    eastFace(mesh,g,S,ring,f,api);
    solar(mesh,g,S);
  }else rearWalls(mesh,g,S,ring,f);
  // The existing three solids overlap. Trim the duplicate part of each
  // roof at the common boundary and keep the surveyed parapets and plant.
  const path=f.id==="i5-e" ? [[22.5,-46.35],[29.95,-46.35],[29.95,-30.75],[21.81,-30.75]].map(xy) : ring;
  mesh.polygon([path],g+f.height,up,S.color(0xbcbab4,ROOF));
  return null;
}
