import { wallFrame, tintBy, up, down } from "./campus3dEnvelope.js";
import { GLAZING, COURT_TILE, PORCH_GRANITE, PORCH_TILE } from "./campus3dSunMaterials.js";
import { approach, exteriorPalette } from "./campus3dEntrance.js";
import { elsiXY, northBays, eightSign, paneLevels, eightHoodX, eightLamp } from "./campus3dIshikawadaiEightPlan.js";
import { eightEntrance } from "./campus3dIshikawadaiEightEntrance.js";
import { EIGHT_STRIP } from "./campus3dIshikawadaiGlazing.js";

function streetPalette(night){
  const S=exteriorPalette(night);
  const tone=(hex,factor,tag=.5)=>exteriorPalette(night*factor).color(hex,tag);
  S.tile=tone(0xf0e7d6,.50,COURT_TILE);
  S.stone=tone(0xb2a695,.55,PORCH_GRANITE);
  S.gray=tone(0xb8b5ae,.31);
  S.sash=tone(0x302a28,.245);
  S.black=tone(0x17151a,.391);
  S.metal=tone(0xb4b6b4,.307);
  S.ochre=tone(0xd59f78,.235);
  S.floor=tone(0xcfb394,.226,PORCH_TILE);
  S.floorJoint=tone(0xa48d7b,.227,PORCH_TILE);
  S.white=tone(0xe1dfd6,.159);
  S.mortar=tone(0x928276,.257);
  S.banner=tone(0xae9383,.492,COURT_TILE);
  S.paint=tone;
  return S;
}

// Four fixed modules, operable end lights. Their shadow lines, seals and
// rails sit in the opening, between the outer tile plane and the lining.
function sash(mesh,F,S,api,level,bay){
  const [a,b]=northBays[bay], [bottom,top]=paneLevels(level);
  const {pt,face,band}=F,seed=level*5+bay;
  const lit=level===0 || (level===1 && bay===1) || seed===13;
  const warm=S.night>.27 && lit;
  const blind=level===0 || seed%4===0 || seed===6;
  const w=(b-a)/4;
  for(const x of [a,b-.037])band(x,x+.037,bottom,top,-.183,.004,S.sash);
  band(a,b,bottom,bottom+.047,-.203,.017,S.sash);
  band(a,b,bottom-.031,bottom+.008,-.072,.047,S.black);
  band(a,b,top-.061,top,-.179,.016,S.black);
  face(a,b,top-.049,top-.04,.021,S.bronze);
  for(let i=0;i<4;i++){
    const l=a+i*w,r=l+w;
    if(i>0){
      band(l-.031,l+.031,bottom+.024,top-.042,-.171,-.035,S.sash);
      band(l-.009,l+.012,bottom+.033,top-.062,-.037,-.024,S.black);
    }
    if(i===0 || i===3){
      const z=bottom+(top-bottom)*.501;
      band(l+.019,r-.019,z-.019,z+.019,-.167,-.063,S.sash);
    }
    const curtained=blind && !(bay===2 && i===1);
    const low=warm?[.327,.272,.206,EIGHT_STRIP]:[.111,.155,.186,EIGHT_STRIP];
    const high=warm?[.881,.748,.577,EIGHT_STRIP]:[.398,.497,.588,EIGHT_STRIP];
    const c=tintBy(high,.75+.068*((seed+i)%4));
    api.glass.quadColors([pt(l,-.097,bottom+.031),pt(r,-.097,bottom+.031),
      pt(r,-.097,top-.052),pt(l,-.097,top-.052)],F.n,[low,low,c,c]);
    if(curtained){
      const yellow=warm ? [.881,.78,.667,.5] : S.night>.36 ? [.362,.364,.331,.5] :
        S.color(i===1?0x424854:0x768186,GLAZING);
      const curtain=tintBy(yellow,.889+.039*((i+3*bay)%4));
      // Pleats turn inwards. Never put a solid wall behind a clear panel.
      const stop=(bay===1 && level===0 && i===1)?.035:.003;
      const count=level===0?16:5;
      for(let j=0;j<count;j++){
        const x=l+w*(stop+(1-stop)*j/count),y=l+w*(stop+(1-stop)*(j+1)/count);
        const A=pt(x,-.193,bottom+.064),B=pt(y,-.219,bottom+.081);
        const C=pt(y,-.219,top-.061),D=pt(x,-.193,top-.061);
        const shade=tintBy(curtain,.901+.025*((j+i)%3));
        mesh.quadColors([A,B,C,D],F.n,[shade,tintBy(shade,.979),curtain,tintBy(curtain,1.037)]);
        if(level===0)mesh.quad([B,pt(y,-.193,bottom+.064),pt(y,-.193,top-.061),C],F.n,tintBy(shade,.825));
      }
      face(l,r,top-.086,top-.066,-.171,S.gray);
    }else if(i&1){
      face(l+.036,r-.036,top-.129,top-.067,-.192,warm?S.warm:S.sash);
    }
  }
}

// A small curved cowl has a dark perforated underside. The two longer
// exhaust covers above the lounge have a quarter-ellipse side profile.
function hood(mesh,F,S,x,z,large){
  const {pt,face}=F;
  const col=S.sash;
  if(!large){
    const p=(t,h,w)=>pt(x+w*Math.cos(t),.019+w*Math.sin(t),z+h);
    face(x-.122,x+.122,z-.092,z+.124,.021,S.black);
    for(let i=0;i<8;i++){
      const a=i*Math.PI/8,b=(i+1)*Math.PI/8;
      const A=p(a,-.09,.144),B=p(b,-.09,.144),C=p(b,.1,.123),D=p(a,.1,.123);
      mesh.quad([A,B,C,D],null,col);
      mesh.quad([C,D,pt(x,.014,z+.136),pt(x,.014,z+.136)],up,S.sash);
      mesh.quad([A,B,pt(x,.018,z-.09),pt(x,.018,z-.09)],down,S.black);
    }
    return;
  }
  const u=x-.38,v=x+.38;
  const p=(a,t)=>pt(a,.008+.535*Math.cos(t),z-.129+.381*Math.sin(t));
  for(let j=0;j<9;j++){
    const a=j*Math.PI/18,b=(j+1)*Math.PI/18;
    const c=S.night>.35?tintBy(S.sash,1.032+.021*j):S.color(0x8d7166);
    mesh.quad([p(u,a),p(v,a),p(v,b),p(u,b)],null,c);
    for(const i of [u,v]){
      const o=pt(i,.01,z-.13);
      mesh.quad([o,p(i,b),p(i,a),o],null,tintBy(c,.716));
    }
  }
  F.band(u,v,z-.139,z-.112,.007,.538,S.black);
  for(let i=0;i<6;i++){
    const d=.026+.081*i;
    F.band(u,v,z-.146,z-.139,d,d+.024,S.sash,false);
  }
}

function curtain(mesh,F,S,api){
  const a=28.452,b=36.064;
  const {pt,band,face}=F;
  const mullion=S.paint(0x394454,.644,GLAZING);
  const rows=[4.006,5.211,6.014,8.186,9.232,10.064,12.263,13.233,14.095,16.213,17.688];
  for(let i=0;i<6;i++){
    const x=a+i*(b-a)/6,y=x+(b-a)/6;
    for(let j=0;j<rows.length-1;j++){
      const z=rows[j],h=rows[j+1];
      if(j%3===0){
        face(x,y,z,h,.566,S.paint(j===0?0x253041:0x496480,.869,GLAZING));
      }else{
        const c=S.color(0x537494,EIGHT_STRIP);
        api.glass.quadColors([pt(x,.547,z),pt(y,.547,z),pt(y,.547,h),pt(x,.547,h)],
          F.n,[tintBy(c,.656),tintBy(c,.817),tintBy(c,1.091),c]);
        if(j%3===1)band(x,y,z+.012,z+.083,-.08,.559,mullion);
      }
      if(i===0||i===5){
        const s=i===0?x:y;
        const side=[i===0?-.99357:.99357,i===0?.1132:-.1132,0];
        mesh.quad([pt(s,0,z),pt(s,.566,z),pt(s,.566,h),pt(s,0,h)],side,S.color(0x394e66,GLAZING));
      }
    }
  }
  for(let j=0;j<rows.length;j++)band(a,b,rows[j]-.048,rows[j]+.048,.516,.639,mullion);
  for(let i=0;i<=6;i++){
    const x=a+i*(b-a)/6;
    band(x-.045,x+.045,3.97,17.711,.438,.665,mullion);
    face(x-.038,x-.017,4.042,17.683,.669,S.trim);
  }
  band(a-.088,b+.088,17.672,17.788,-.03,.706,S.trim);
  band(a-.088,b+.088,3.914,4.039,-.063,.831,S.sash);
  band(a-.096,b+.096,3.959,4.021,.716,.843,S.trim);
  for(const h of [8.36,12.361]){
    band(a+.102,b-.11,h-.86,h-.815,.666,.794,mullion);
    for(let k=1;k<6;k++){
      const x=a+(b-a)*k/6;
      band(x-.016,x+.016,h-.87,h,.677,.73,mullion);
    }
  }
}

// A surveyed terrace behind the N-E corner of the lane. Point samples
// rise sharply at s=62.0. Retain a shallower south end under the canopy.
function bank(mesh,g,S,api){
  const F=wallFrame(mesh,elsiXY(61.939,0),elsiXY(61.939,1),-1,g);
  const {slab}=approach(mesh,F,S,api);
  const {pt,face}=F;
  const rows=[[-2.63,.65],[.16,.82],[4.38,1.624],[6.61,1.852],[11.59,1.911]];
  const edge=S.paint(0x968e82,.78),wall=S.paint(0x776e60,.77);
  for(let i=1;i<rows.length;i++){
    const [l,z]=rows[i-1],[r,h]=rows[i];
    slab(l,r,-6.445,-.014,z,h,S.color(0x486339),{along:true,step:0,under:-.47,face:wall});
    if(!mesh)continue;
    const height=x=>z+(h-z)*(x-l)/(r-l);
    const sections=Math.round((r-l)/.53);
    for(let j=0;j<sections;j++){
      const a=l+(r-l)*j/sections,b=l+(r-l)*(j+1)/sections;
      const group=tintBy(edge,.936+.065*Math.sin(j*41.22));
      for(let k=0;k<8;k++){
        const u=.046+.233*k,w=height(a)-.061,v=height(b)-.061;
        if(u<Math.min(w,v))face(a+.006,b-.006,u,u+Math.min(.221,w-u,v-u),.004,group);
      }
    }
    for(const t of [-.072,0]){
      mesh.quad([pt(l,.011,z+t),pt(r,.011,h+t),pt(r,.011,h+t+.068),pt(l,.011,z+t+.068)],F.n,edge);
    }
    mesh.quad([pt(l,.017,z+.068),pt(r,.017,h+.068),pt(r,-.17,h+.068),pt(l,-.17,z+.068)],up,edge);
  }
}

function marker(mesh,F,S,api){
  const {band,face}=F;
  const [x,y,l,r]=eightSign;
  const {label}=approach(mesh,F,S,api);
  band(x,y,.007,1.595,l,r,S.paint(0x54534f,.54));
  face(x+.013,y-.015,.314,1.384,r+.007,S.paint(0x988f83,.559));
  face(x+.007,y-.01,1.386,1.591,r+.008,S.black);
  face(y-.153,y-.007,1.388,1.592,r+.012,S.paint(0x6999be,.561));
  label(x+.352,r+.017,1.502,"ISHIKAWADAI 8 (ELSI-2)",.041,S.white,{gap:.006,kx:.91});
  label(x+.36,r+.017,1.419,"石川台8号館  (ELSI-2)",.044,S.white,{stroke:.066});
  for(const h of [.092,.246])for(const u of [x+.061,y-.063])
    band(u-.013,u+.013,h,h+.016,r,r+.014,S.metal,false);
  // The back of the directory is dark, with the low wall grille beside
  // it just visible when turning east past the umbrella racks (74.27).
  band(x-.012,x+.002,.251,1.594,l-.005,r+.006,S.sash);
  band(36.535,36.992,.187,1.418,.447,.53,S.dark);
  for(let i=0;i<26;i++){
    const z=.233+.044*i;
    band(36.558,36.972,z,z+.014,.528,.568,tintBy(S.gray,.718),false);
  }
}

function street(mesh,F,S,api){
  const {band,pt}=F;
  const {seeded,addBlob,ICO0}=api;
  band(36.977,57.19,-.11,.098,.457,1.101,S.paint(0x625441,.681));
  band(36.974,57.216,-.11,.119,1.102,1.186,S.paint(0xa6a197,.58));
  for(let i=0;i<21;i++){
    const x=36.974+.961*i;
    band(x,x+.949,.075,.126,1.092,1.194,tintBy(S.gray,.754+.054*(i%3)),false);
  }
  for(const x of [37.821,38.597]){
    for(let i=0;i<8;i++){
      const s=x+.049*i;
      band(s,s+.028,.096,.307,.814,.83,S.white);
    }
    for(const h of [.129,.241])band(x,x+.378,h,h+.019,.79,.813,S.white);
  }
  for(const x of [38.63,44.28,51.011]){
    band(x,x+.62,-.019,.034,1.21,1.501,S.black,false);
    for(let i=0;i<18;i++){
      const a=x+i*.034;
      band(a,a+.016,.031,.044,1.21,1.50,tintBy(S.gray,.728),false);
    }
  }
  const kit=approach(mesh,F,S,api);
  for(let i=0;i<12;i++){
    const s=37.301+i*1.729;
    kit.line([s,1.08,.105],[s,1.08,.392],.011,tintBy(S.metal,.52));
  }
  for(const z of [.179,.316])kit.line([37.284,1.08,z],[56.323,1.08,z],.006,S.gray,4);
  if(api.plantings===false)return;
  const green=S.paint(0x5a7735,.727);
  const rng=seeded(139176);
  for(let j=0;j<153;j++){
    const s=37.045+rng()*20.03,t=.548+rng()*.46;
    const h=(j%25===0?.328:.133)*rng()+.031;
    const [p,z]=pt(s,t,.099+h*.363);
    addBlob(mesh,[...p,z],[.131,.13,h*.589],tintBy(green,.485+.538*rng()),rng,{sphere:ICO0,lump:.156});
    for(let i=0;i<5;i++){
      const top=pt(s+.257*(rng()-.5),t+.21*(rng()-.5),h+.123+rng()*.132);
      mesh.quad([pt(s-.013,t,.111),pt(s+.032,t,.111),top,top],up,tintBy(green,.878+.638*rng()));
    }
  }
}
function passage(mesh,g,S,api){
  // Through view i5v44. Thin metal drip, seams, light panels, planting
  // edge and two raised pavements on either side of the asphalt.
  const F=wallFrame(mesh,elsiXY(0,0),elsiXY(1,0),-1,g);
  const {slab,line}=approach(mesh,F,S,api);
  const paving=S.paint(0x8d8a7f,.54);
  for(const [s,u] of [[15.021,16.341],[21.298,22.695]]){
    slab(s,u,-13.734,.49,.117,.117,paving,{step:0});
    if(!mesh)continue;
    const x=s<20?u-.15:s;
    F.band(x,x+.144,-.149,.132,-13.692,.525,S.gray);
    for(let i=0;i<20;i++)F.face(s,u,.074,.129,-13.49+.707*i,S.joint);
  }
  approach(mesh,F,S,api).block(21.435,21.759,-7.691,-5.95,.117,2.351);
  if(!mesh)return;
  F.lip(14.746,22.742,3.526,3.867,1.166,.418,S.metal);
  F.band(14.723,22.75,3.453,3.536,1.077,1.179,S.gray);
  F.band(14.756,22.73,3.439,3.486,.434,1.153,S.joint);
  F.band(15.001,22.7,3.784,3.89,-13.74,.504,tintBy(S.gray,.675));
  for(let j=0;j<9;j++){
    const s=15.01+j*.957;
    F.band(s,s+.027,3.754,3.789,-13.699,.437,S.mortar);
  }
  for(let i=0;i<7;i++){
    const d=.446-2.338*i;
    F.band(15.016,22.684,3.752,3.787,d-.024,d,S.mortar);
    if(i%2)for(const x of [16.915,20.345]){
      F.band(x,x+.159,3.709,3.756,d-.613,d+.663,S.sash);
      F.band(x+.018,x+.141,3.691,3.712,d-.569,d+.619,S.lamp);
    }
  }
  for(const s of [15.138,22.565]){
    line([s,-12.93,.079],[s,-12.93,3.791],.07,S.gray,8);
  }
  F.band(21.451,21.759,.139,2.351,-7.691,-5.95,S.metal);
  F.band(21.435,21.456,.478,.611,-7.65,-6.001,S.sash);
}

// 1391, 74.27 and 76.72, and the globe in ishikawadai_bldg8-0.jpeg.
// The existing fixture atlas supplies a halo and spill onto the street.
function lampPost(mesh,g,S,api){
  const F=wallFrame(mesh,elsiXY(0,0),elsiXY(1,0),-1,g);
  const {pt}=F,{line}=approach(mesh,F,S,api);
  const [s,t,h]=eightLamp;
  const metal=S.color(0x454c4e),seam=S.paint(0x576269,.73);
  line([s,t,-.124],[s,t,.17],.232,S.gray,12);
  line([s,t,.11],[s,t,1.735],.104,metal,12);
  line([s,t,1.735],[s,t,h-.213],.061,metal,12);
  for(const [r,z] of [[.149,.168],[.114,.306],[.108,1.734],[.106,h-.249]])
    line([s,t,z],[s,t,z+.043],r,seam,12);
  const lens=S.night>.4?[.908,.932,1,.5]:S.color(0x9ebece,GLAZING);
  const rings=[[.088,-.242],[.143,-.223],[.259,-.148],[.285,-.044],
    [.286,.023],[.271,.093],[.236,.158],[.138,.232],[.042,.249],[0,.255]];
  for(let i=1;i<rings.length;i++){
    const c=i<=2?metal:i===3?seam:i>=7?metal:lens;
    const p=(k,j)=>{
      const [r,z]=rings[k],a=j*Math.PI/10;
      return pt(s+Math.cos(a)*r,t+Math.sin(a)*r,h+z);
    };
    for(let j=0;j<20;j++)mesh.quad([p(i-1,j),p(i-1,j+1),p(i,j+1),p(i,j)],null,c);
  }
}

function eightCourt(mesh,g,S,api,bankVisible){
  const F=wallFrame(mesh,elsiXY(0,0),elsiXY(1,0),-1,g);
  eightEntrance(mesh,F,g,S,api);
  passage(mesh,g,S,api);
  if(bankVisible)bank(mesh,g,S,api);
  if(!mesh)return;
  marker(mesh,F,S,api);
  street(mesh,F,S,api);
}
export function eightWalk(g,solid,bankVisible){
  eightCourt(null,g,streetPalette(0),{solid},bankVisible);
}

// Window behind the ramp in i9ent3. Four vertical lights, split
// horizontally near the centre on the two outer casements only.
function southLight(mesh,g,S,api){
  const {pt,face,n,band}=wallFrame(mesh,elsiXY(0,-17.6),elsiXY(1,-17.6),1,g);
  const X=[37.456,38.364,39.274,40.182,41.091],a=X[0],b=X[4];
  const low=1.173,top=2.678;
  for(const x of X)band(x-.026,x+.026,low,top,-.156,.021,S.sash);
  for(const z of [low,top])band(a-.041,b+.041,z-.028,z+.028,-.168,.043,S.sash);
  band(a-.051,b+.053,low-.055,low-.03,-.033,.103,S.stone);
  for(let i=0;i<4;i++){
    const l=X[i]+.019,r=X[i+1]-.017;
    api.glass.quad([pt(l,-.054,low),pt(r,-.054,low),pt(r,-.054,top),pt(l,-.054,top)],n,[.542,.589,.611,.179]);
    if(i===0 || i===3)band(l,r,1.84,1.877,-.089,-.02,S.sash);
    const blind=i<2?S.paint(0xcbcbc6,.88):S.paint(i===2?0x493e38:0x837571,.873);
    face(l,r,low,top,-.209,tintBy(blind,.838),blind);
  }
}

export function eightFront(mesh,f,g,night,api){
  const S=streetPalette(night);
  if(f.id==="i8-street-lamp"){
    lampPost(mesh,g,S,api);
    return null;
  }
  if(f.id==="i8-main"){
    eightCourt(mesh,g,S,api,f.eastBank);
    if(f.southLight)southLight(mesh,g,S,api);
    const F=wallFrame(mesh,elsiXY(0,.45),elsiXY(1,.45),-1,g);
    curtain(mesh,F,S,api);
    for(let j=0;j<4;j++){
      for(let i=0;i<4;i++)sash(mesh,F,S,api,j,i);
      for(const x of [23.721,26.986,...eightHoodX]){
        const large=!j && (x===44.841 || x===51.644);
        hood(mesh,F,S,x,3.494+4.022*j,large);
      }
    }
  }else if(f.id==="i8-m")return S.tile;
  else if(f.id!=="i8-nw" && f.id!=="i8-w")return null;
  const F=wallFrame(mesh,elsiXY(0,.45),elsiXY(1,.45),-1,g);
  const [a,b]=f.id==="i8-main"?[22.71,57.193]:f.id==="i8-nw"?[9.503,22.696]:[.01,9.491];
  for(let i=1;i<(f.id==="i8-w"?3:4);i++){
    const z=.109+i*4.037;
    F.face(a,b,z,z+.157,.016,S.banner);
    F.face(a,b,z+.071,z+.079,.02,S.mortar);
  }
  return S.tile;
}
