// 大学の玄関図・外観写真、東京都の航空点群の投影と照合した北地区の外装。
// 既存の北3号館の太陽電池面は維持し、ピロティの内側だけを補う。
import {finish,IVORY,SMALL_BOND,BRICK,ROOF} from "./campus3dSunMaterials.js";
import {tintBy,wallFrame,down,roofFrame,serviceBox} from "./campus3dEnvelope.js";
import {frontage,glazing,portal,panelSign,cap,array} from "./campus3dDistrictFront.js";
import {northLab} from "./campus3dNorthLabs.js";

function post(e,S,s,d,z,h,w=.045) {
  e.band(s-w/2,s+w/2,z,h,d-w/2,d+w/2,S.metal);
  e.band(s-w,s+w,z-.01,z+.036,d-w,d+w,S.trim);
}
function along(c,e,a,b,d,z,u) {
  const {S,mesh}=c;
  if(!mesh)return;
  const steps=Math.ceil((b-a)/1.53);
  for(let k=0;k<=steps;k++){
    const t=k/steps,h=z+(u-z)*t;
    post(e,S,a+t*(b-a),d,h,h+.852);
  }
  e.brace(a,z+.851,b,u+.851,d,.047,.053,S.chalk);
  e.brace(a,z+.045,b,u+.045,d,.081,.089,S.stone);
}
function casing(e,S,s,z,w=1.306) {
  const {face,band}=e;
  const a=s-w/2,b=s+w/2;
  face(a-.087,b+.087,z-.1,z+2.195,.055,S.ink);
  band(a,b,z+.015,z+2.09,.058,.105,S.light);
  for(const t of [s-w*.24,s+w*.24]){
    face(t-.167,t+.167,z+1.137,z+1.788,.115,S.ink);
    face(t-.139,t+.139,z+1.161,z+1.771,.121,S.pane);
  }
  face(s-.009,s+.009,z+.024,z+2.096,.125,S.trim);
  band(s-.18,s-.042,z+.883,z+.916,.112,.189,S.trim);
  band(a-.05,b+.05,z-.042,z+.029,.01,.33,S.stone);
  band(a-.28,b+.28,z+2.19,z+2.27,.024,.889,S.trim);
  band(a-.248,b+.248,z+2.27,z+2.306,.027,.912,S.metal);
}
function grille(e,S,a,b,lo,hi,d,shade) {
  e.band(a,b,lo,hi,d-.085,d,shade);
  const groups=Math.ceil((b-a)/1.81);
  for(let i=0;i<=groups;i++){
    const x=a+(b-a)*i/groups;
    e.face(x-.018,x+.018,lo,hi,d+.011,S.joint);
  }
  for(let z=lo+.104;z<hi;z+=.106)e.face(a,b,z-.013,z,d+.016,S.ink);
  e.band(a-.022,b+.024,hi-.049,hi+.024,d-.097,d+.137,S.metal);
}
function tower(c,x,y,rot,w,d,h) {
  const {mesh,S,ground,top}=c;
  const f=roofFrame(mesh,[x,y],rot,w,d,ground+top);
  serviceBox(mesh,f,w,d,h,S.cast,S.trim,S.light);
}
function one(c) {
  const {mesh,make,S,top:h,door:{x,z}}=c;
  const south=make(1),back=make(5),L=south.L;
  const {band,face,brace,solid}=south;
  for(const t of [x-1.53,x+1.54]){
    solid(t-.133,t+.133,0,.793,-.15,3.668,S?.cast);
  }
  // The westbound ramp runs beside the face, beneath the external bracing.
  for(const d of [1.15,2.642])along(c,south,x+2.7,x+10.3,d,z,.036);
  if(!mesh)return;
  along(c,south,x+1.211,x+2.7,2.642,z,z);
  const dark=finish(tintBy(S.joint,.809),SMALL_BOND);
  const skin=finish(S.sill,IVORY),span=(L-.876)/16;
  for(const i of [0,2,3,4,5]){
    const e=make(i);
    e.face(.002,e.L-.002,-.48,h-.166,.025,skin);
    e.face(.008,e.L-.008,-.44,.396,.033,S.stone);
    if(i===0){
      for(let j=0;j<4;j++){
        glazing(e,S,5.84,8.104,.986+j*3.54,2.552+j*3.54,2);
        e.band(5.587,8.36,2.789+j*3.54,2.876+j*3.54,0,.214,S.chalk);
      }
    }
    if(i===2||i===3){
      for(let j=1;j<4;j++){
        const k=3.542*j;
        e.band(.011,e.L-.011,k-.12,k+.085,.026,.967,S.cast);
        e.band(.047,e.L-.01,k+.951,k+1.007,.862,.942,S.frame);
        e.face(.055,e.L-.055,k+.061,k+.885,.872,S.stone);
      }
    }
  }
  face(.01,L-.01,-.37,h-.203,.022,skin);
  for(let j=0;j<4;j++){
    const base=j*3.518+.261;
    for(let k=0;k<16;k++){
      const a=.43+k*span,b=a+span;
      if(j||k!==1&&k!==15)glazing(south,S,a+.112,b-.083,base+.985,base+3.151,4,.103,k+1,.394);
      if(k<14&&(j||k!==12)){
        const u=.31+k*3.69;
        glazing(back,S,u+.173,u+3.549,base+.911,base+3.114,3);
      }
    }
    for(const [a,b] of (j?[[.286,7.899],[8.411,51.734],[52.12,L-.346]]:[[.286,3.49],[6.967,7.899],[8.411,51.734],[52.1,L-5.318]])){
      grille(south,S,a,b,base-.08,base+.994,.357,dark);
    }
    band(.195,L-.24,base+3.201,base+3.341,-.018,.675,S.sill);
    back.band(.114,back.L-.167,base+3.156,base+3.345,-.036,.786,S.sill);
    back.face(.109,back.L-.102,base+2.967,base+3.156,.066,S.shade);
  }
  for(const s of [8.087,22.689,37.343,51.91]){
    band(s-.239,s+.239,-.175,h-.243,-.022,.483,S.cast);
    band(s+.248,s+.339,-.203,h-.123,.399,.498,S.trim);
    for(let j=0;j<4;j++)band(s+.22,s+.377,1.9+3.511*j,1.971+3.511*j,.365,.541,S.light);
  }
  // Two levels of inclined steel, carried by a continuous beam in front
  // of the strip windows. Keep the return under the eaves clear.
  for(let row=0;row<2;row++){
    const base=3.58+row*3.516;
    for(let k=0;k<12;k++){
      const a=8.083+3.652*k,b=a+3.652;
      const low=base+.132,high=base+3.421,r=(row+k)%2===0;
      brace(a,r?low:high,b,r?high:low,.885,.221,.212,S.chalk);
      band(a-.171,a+.171,(r?low:high)-.125,(r?low:high)+.124,.697,1.037,S.sill);
    }
  }
  for(const y of [3.57,7.086,10.602]){
    band(7.712,52.273,y-.166,y+.159,.445,1.087,S.frame);
    band(7.691,52.294,y+.134,y+.212,.39,1.139,S.chalk);
  }
  band(-.12,L+.124,h-.516,h+.058,-.058,1.342,S.sill);
  face(-.068,L+.08,h-.492,h-.218,1.351,S.frame);
  grille(south,S,x-1.737,x+1.764,3.472,4.622,.483,dark);
  portal(south,S,x,z,{width:2.49,height:2.633,at:.129});
  band(x-1.73,x+1.74,z+2.975,z+3.328,.01,2.645,S.stone);
  band(x-1.708,x+1.717,z+2.919,z+2.983,.241,2.536,S.shade);
  for(const t of [-.807,.809])band(x+t-.261,x+t+.261,z+2.904,z+2.928,1.198,1.49,S.lamp);
  panelSign(south,S,x+1.546,z+1.289,.832,"N1",.666);
  portal(south,S,L-3.305,.112,{leaf:true,width:2.025,height:2.211});
  band(L-4.65,L-1.987,2.597,2.797,.02,1.226,S.stone);
  casing(back,S,back.L-4.848,.168);
  tower(c,-194.6,211,-1.3,7.3,9.5,3.36);
  array(south,S,10.288,-7.622,26.065,3,16,h,{pitch:2.372,depth:1.966,rise:.24});
  array(south,S,37.486,-6.697,15.148,3,9,h,{pitch:2.128,depth:1.869,rise:.24});
  array(south,S,19.596,-10.731,17.489,1,11,h);
}

function crossing(c) {
  const {mesh,make,S}=c;
  const e=make(0),L=e.L;
  if(!mesh)return;
  for(let k=0;k<3;k++){
    const z=4.004+k*3.535;
    if(k)e.band(-.087,L+.112,z-.382,z,-3.006,.005,S.cast);
    for(const i of [0,2]){
      const v=make(i);
      v.band(.018,v.L-.014,z-.391,z-.046,-.112,.062,S.sill);
      v.band(.026,v.L-.019,z+.957,z+1.036,-.148,.003,S.trim);
      for(let j=0;j<20;j++) {
        const s=.026+(v.L-.081)*j/19;
        v.band(s,s+.033,z-.046,z+.964,-.091,-.057,j%5?S.metal:S.trim);
      }
    }
  }
}
function inner(c,xx,a,b,dir) {
  const e=wallFrame(c.mesh,[xx,a],[xx,b],dir,c.ground);
  return {...e,L:e.length};
}
function two(c) {
  const {mesh,make,S,top:h,door:{x,z}}=c;
  if(!mesh)return;
  const dark=finish(tintBy(S.black,.89),SMALL_BOND);
  const skin=finish(S.light,IVORY);
  for(const side of [1,3]){
    const e=make(side),L=e.L;
    const {face,band}=e;
    const hole=side===1?[26.276,32.087]:[6.271,12.081];
    for(const [a,b] of [[.004,hole[0]],[hole[1],L-.004]]){
      face(a,b,-.283,3.431,.025,skin);
      face(a,b,-.161,.422,.043,S.stone);
      const n=Math.max(1,Math.round((b-a)/3.87)),w=(b-a)/n;
      for(let k=0;k<n;k++){
        const s=a+k*w;
        glazing(e,S,s+.269,s+w-.203,.321,3.127,4);
        band(s+.016,s+.193,-.124,3.29,-.012,.182,S.cast);
      }
    }
    face(.01,L-.01,3.431,h-.146,.022,skin);
    const span=(L-.751)/10;
    for(let j=1;j<6;j++){
      const low=3.431+(j-1)*3.51;
      for(let k=0;k<10;k++){
        const s=.375+span*k;
        glazing(e,S,s+.137,s+span-.089,low+1.191,low+3.282,4);
        if(side===1){
          if(k%2===1&&k<8) {
            // Pairs of projecting service balconies have short open ends.
            const a=s-1.146,b=s+1.147;
            band(a-.078,b+.078,low+.265,low+.398,.117,1.193,S.metal);
            band(a,b,low+.287,low+1.222,1.092,1.233,dark);
            band(a-.038,b+.038,low+1.207,low+1.256,1.041,1.287,S.trim);
            for(const t of [a,b]){
              band(t-.022,t+.022,low+.373,low+1.236,1.053,1.091,S.trim);
              for(const d of [.53,.766,1.184])band(t-.026,t+.026,low+d,low+d+.041,.27,1.098,S.metal);
            }
            if((j+k)%3===0){
              band(a+.085,a+.899,low+.399,low+1.064,.35,.798,S.light);
              face(a+.147,a+.794,low+.47,low+.981,.821,S.shade);
            }
          }
        }
      }
      grille(e,S,.352,L-.367,low,low+1.202,.293,dark);
      band(.295,L-.31,low+3.365,low+3.491,-.045,.364,S.cast);
    }
    for(const s of [.192,7.723,15.133,22.528,29.905,L-.281]){
      band(s-.117,s+.112,s>hole[0]&&s<hole[1]?3.456:-.143,h-.126,.021,.317,S.sill);
    }
    for(const s of [hole[0]-.235,hole[1]+.218])band(s-.051,s+.052,-.145,4.558,.263,.391,S.trim);
  }
  for(const k of [0,2]){
    const e=make(k),{band,face,L}=e;
    face(.009,L-.009,-.272,h-.106,.022,skin);
    face(.02,L-.016,-.224,.43,.033,S.stone);
    const left=k===2?4.957:3.855,right=L-(k===2?4.031:4.529);
    for(let j=0;j<6;j++){
      const low=.096+j*3.502;
      if(j){
        grille(e,S,left,right,low-.088,low+1.167,.307,dark);
        glazing(e,S,left+.019,right-.011,low+1.217,low+3.09,6);
        glazing(e,S,2.001,2.952,low+1.017,low+2.077,1);
      }else{
        glazing(e,S,2.038,3.156,low+.822,low+2.341,2);
      }
      band(.076,L-.071,low+3.238,low+3.342,-.071,.156,S.sill);
    }
    if(k===2){
      portal(e,S,x,z,{leaf:true,height:2.379,width:1.964});
      band(x-1.512,x+1.507,2.652,2.764,.012,.699,S.trim);
      panelSign(e,S,x+1.583,1.477,.188,"N2");
    }else casing(e,S,8.778,.295,1.48);
  }
  // Walls inside the drive-through are parallel to the cut, not the building.
  for(const east of [true,false]){
    const e=inner(c,east?-258.1:-263.9,192.007,209.265,east?-1:1);
    e.face(.03,e.L-.03,0,3.417,.017,S.cast);
    e.face(.03,e.L-.03,-.117,.227,.028,S.shade);
    e.band(.047,e.L-.05,-.123,.085,0,.723,S.stone);
    for(const u of [6.815,10.612])e.band(u,u+.394,-.145,3.417,0,.187,S.stone);
    if(east)portal(e,S,8.717,.103,{width:2.251,height:2.251,frame:S.trim});
    else casing(e,S,8.717,.087,1.916);
    for(let j=0;j<5;j++){
      const s=1.155+3.613*j;
      e.band(s,s+.064,2.983,3.41,.145,.213,S.shade);
      e.band(s-.079,s+.103,3.281,3.348,1.224,1.472,S.lamp);
    }
    e.band(.083,e.L-.147,2.99,3.071,.132,.22,S.metal);
  }
  const lid=inner(c,-263.86,192.153,209.28,1);
  mesh.quad([[lid.at(0,0),c.ground+3.4],[lid.at(0,5.713),c.ground+3.4],[lid.at(lid.L,5.713),c.ground+3.4],[lid.at(lid.L,0),c.ground+3.4]],down,S.joint);
  for(let j=0;j<20;j++)lid.band(.011,lid.L-.051,3.366,3.409,.221+j*.271,.267+j*.271,S.black,false);
  tower(c,-256,200,-1.3,6,14,3.47);
  array(make(1),S,.775,-4.651,8.416,2,5,h,{pitch:1.992,rise:.21});
  array(make(1),S,14.238,-4.498,9.748,2,6,h,{pitch:1.993,rise:.21});
}
function three(c) {
  const {mesh,make,S,door:{z}}=c;
  if(!mesh)return;
  const e=make(3);
  const a=20.69,b=30.447;
  const ceiling=finish(tintBy(S.brick,.605),ROOF);
  e.band(a,b,3.977,4.114,-7.084,.02,ceiling);
  for(let j=0;j<22;j++){
    const s=a+.068+j*.441;
    e.band(s,s+.037,3.946,3.98,-7.071,.022,S.reveal);
  }
  for(const d of [-6.652,-3.871,-1.09])for(const s of [22.854,28.334]){
    e.band(s-.673,s+.679,3.924,3.963,d,d+.113,S.lamp);
  }
  for(const u of [20.34,24.947,29.884,33.481]){
    e.band(u-.209,u+.209,-.089,4.328,-.032,.432,S.chalk);
  }
  e.band(24.661,30.236,2.786,4.154,-.417,.348,S.cast);
  e.band(24.661,30.236,2.662,2.802,-.46,.352,S.shade);
  for(const t of [26.167,28.478]){
    e.band(t-.066,t+.066,3.52,3.737,.31,.581,S.trim);
    e.band(t-.091,t+.091,3.468,3.554,.425,.615,S.lamp);
  }
  for(const [a,b] of [[30.539,33.158],[33.747,37.002]]){
    e.face(a,b,-.08,4.127,.185,S.cast);
    e.band(a+.249,b-.248,.033,2.14,.194,.231,S.trim);
    e.face((a+b)/2-.014,(a+b)/2+.014,.096,2.098,.239,S.ink);
    grille(e,S,a+.238,b-.238,2.14,3.104,.254,S.trim);
  }
  const east=inner(c,-218.90,170.581,178.983,-1);
  glazing(east,S,.246,2.831,.066,3.358,3);
  portal(east,S,4.552,.047,{width:2.894,height:3.299,frame:S.trim});
  glazing(east,S,6.188,8.144,.07,3.369,2);
  const west=inner(c,-228.70,167.273,179.421,1);
  west.band(.074,7.961,.05,3.979,0,.134,S.cast);
  for(const h of [.727,1.428,2.988])west.face(.056,7.951,h,h+.016,.148,S.trim);
  west.band(1.242,5.316,.384,.778,.133,.182,S.stone);
  portal(west,S,10.312,z,{width:2.534,height:2.734,frame:S.trim});
  panelSign(e,S,33.52,1.467,.449,"N3",.65);
}

function hall(c) {
  const {make,mesh,S,top:h,door:{x,z}}=c;
  const e=make(1),{band,face,solid}=e;
  const buff=mesh?finish([.853,.68,.462,1].map((v,i)=>i<3?v*(1-S.night*.669):v),BRICK):null;
  solid(x-3.862,x-1.233,0,2.522,-.83,h+.39,buff);
  solid(x+1.54,x+8.925,1.838,2.984,-.829,.248,S?.stone);
  if(!mesh)return;
  for(const i of [0,2,3]){
    const q=make(i);
    q.face(.001,q.L-.002,-1.266,h+.163,.038,buff);
    q.face(.001,q.L-.002,-1.326,-.396,.045,tintBy(buff,.656));
    q.band(-.027,q.L+.032,h+.158,h+.214,-.023,.057,tintBy(buff,.89));
  }
  for(const [a,b] of [[.001,x-1.223],[x+1.182,e.L-.001]]){
    face(a,b,-1.233,h+.175,.04,buff);
    face(a,b,-1.235,-.41,.051,tintBy(buff,.652));
    band(a,b,h+.166,h+.226,-.041,.066,tintBy(buff,.86));
  }
  // The taller square mass on the east side returns against the narrow slot.
  band(x+1.18,e.L-.004,h+.159,h+1.23,-9.102,.044,buff);
  band(x+1.167,e.L+.044,h+1.239,h+1.303,-9.106,.067,S.sill);
  band(x+1.275,e.L-.076,h+1.3,h+1.318,-8.991,-.107,S.cast);
  band(x-3.92,x-1.205,h+.383,h+.436,-2.621,2.551,S.stone);
  band(x-1.224,x+1.181,z-.273,h+.249,-.23,.071,S.black);
  const bronze=tintBy(S.reveal,.932);
  portal(e,S,x,z,{width:1.978,height:2.577,at:.119,frame:bronze,depth:.151});
  band(x-1.243,x+1.184,z+2.812,z+3.014,.072,1.671,bronze);
  for(const t of [x-.585,x+.595])band(t-.114,t+.113,z+2.794,z+2.816,.938,1.096,S.lamp);
  const m={...S,metal:bronze,sill:bronze};
  glazing(e,m,x-1.104,x+1.108,z+3.218,h+.137,2,.117,0,.163);
  for(const u of [x-1.053,x+1.065]){
    band(u-.031,u+.031,z+3.239,h+.204,.141,.223,bronze);
  }
  band(x+2.89,x+2.949,-.018,h+.226,.05,.139,S.trim);
  panelSign(e,S,x-2.681,z+1.017,2.579,"80",.774);
  for(const d of [.181,1.653])along(c,e,x+1.335,x+9.811,d,z,-.119);
  for(let j=0;j<38;j++)face(x+1.642+j*.19,x+1.662+j*.19,-.724,.247,2.998,S.trim);
  const green=tintBy([.401,.454,.189,1],1-S.night*.69);
  for(let k=0;k<17;k++){
    const a=x+1.546+k*.43;
    const u=.616+.225*Math.sin(7.32*k);
    band(a,a+.45,.247,u,1.867,2.946,tintBy(green,1+.109*Math.cos(k*4.13)));
    band(a+.051,a+.362,u,u+.109,1.983,2.786,tintBy(green,1.113));
  }
  tower(c,-16,246,18,3.837,3.116,3.05);
}
function clinic(c) {
  const {make,mesh,S,door:{x,z},top:h}=c;
  const e=make(1),{band,face}=e;
  if(!mesh)return;
  const tile=finish(S.sill,SMALL_BOND),w=(e.L-.016)/2;
  for(const i of [0,1,2,3,4]){
    const m=make(i),L=m.L;
    m.face(.007,L-.007,-.589,h-.14,.025,tile);
    m.face(.004,L-.004,-.589,.138,.043,S.stone);
    m.band(-.128,L+.123,h-.19,h+.073,-.076,1.143,S.cast);
    m.band(-.167,L+.162,h+.044,h+.129,-.132,1.236,S.trim);
    if(i===1||i===2||i===4) {
      const n=i===4?5:2,p=L/n;
      for(let k=0;k<n;k++){
        const a=k*p,b=a+p;
        m.band(a-.166,a+.166,-.31,h-.156,-.041,.282,S.cast);
        for(let j=0;j<2;j++){
          if(!j&&i===1&&k===1)continue;
          const y=.907+j*3.446;
          glazing(m,S,a+.36,b-.277,y,y+2.097,5,.095,1,.702);
          m.band(a+.16,b-.117,y+2.149,y+2.263,.018,.463,S.frame);
        }
        if(i===1||i===2){
          m.band(a+.303,b-.291,3.294,3.447,.023,.932,S.cast);
          m.face(a+.29,b-.288,3.143,3.305,.041,S.trim);
          if(k===0){
            m.band(a+.492,a+1.563,3.435,4.139,.27,.771,S.chalk);
            m.face(a+.602,a+1.441,3.516,4.046,.779,S.shade);
          }
        }
      }
    }
  }
  band(w+.223,e.L-.089,z+2.726,z+2.947,.037,1.914,S.stone);
  face(w+.228,e.L-.095,z+2.728,z+2.929,1.931,S.frame);
  glazing(e,S,w+.307,x-1.885,z+.116,z+2.526,2,.108);
  portal(e,S,x,z,{width:3.374,height:2.424,at:.142,frame:S.trim});
  panelSign(e,S,x+2.52,z+1.541,.343,"H",.672);
  // Sign next to, rather than across, the approach.
  band(x-2.211,x-1.249,z+.112,z+1.52,.858,1.021,S.frame);
  face(x-2.144,x-1.314,z+.183,z+1.462,1.044,S.sill);
  face(x-2.115,x-1.343,z+1.321,z+1.43,1.052,S.faint);
  for(const u of [.623,.808,.994,1.18])face(x-2.019,x-1.481,z+u,z+u+.041,1.056,S.trim);
  for(let j=0;j<6;j++){
    const t=j/5,d=1.838+5.914*t,lo=z-.328*t;
    post(e,S,x-2.273,d,lo,lo+.881);
  }
  for(const s of [.498,.865])e.rail(x-2.273,x-2.273,1.838,7.752,z+s,s-.029,S.metal);
  array(e,S,4.732,-10.264,18.741,4,11,h,{pitch:2.32,rise:.366,depth:1.814});
}

export function northBuildings(mesh,feature,ring,g,palette,api) {
  const key=feature.northSite;
  if(!key)return false;
  const c=frontage(mesh,ring,g,palette,api);
  c.top=feature.height;
  c.door=feature.northDoor;
  if(key==="n3"){three(c);return false}
  if(key==="n12-link"){crossing(c);return true}
  if(mesh)cap(mesh,ring,g,c.top,c.S,c.make);
  if(key==="n1")one(c);
  else if(key==="n2")two(c);
  else if(key==="80th")hall(c);
  else if(key==="hoken")clinic(c);
  else if(mesh)northLab(c,key);
  return true;
}
