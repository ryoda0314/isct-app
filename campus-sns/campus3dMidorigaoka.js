// 創造プロジェクト館（緑が丘5号館）と北側平屋。大学の入口写真と
// 09LD4644 の上面。明瞭でない東・南の開口部、柵・配管の寸法は推定。
// x points up the short southern edge to the east, y up the street to the north.
import { wallFrame, ringDirection, tintBy, up } from "./campus3dEnvelope.js";
import { finish, IVORY, ROOF, WHITE_METAL } from "./campus3dSunMaterials.js";

function frame(m,ring,ground,i) {
  return wallFrame(m,ring[i],ring[(i+1)%ring.length],ringDirection(ring),ground);
}

function strip(e,a,b,z,h,n,S,shade=1) {
  const channel=tintBy(S.reveal,.9), metal=tintBy(S.sill,.93);
  e.face(a-.085,b+.085,z-.096,z+h+.058,.024,channel);
  const d=(b-a)/n;
  for(let i=0;i<n;i++) {
    const x=a+i*d+.023, v=.86+.13*Math.sin(i*34.6+z*7.8);
    const light=shade*(v+.13);
    const lit=S.night>.53 && Math.sin(z*18+a*17+i*.2)>.67;
    const c=lit?S.amber:tintBy(S.glass,light);
    e.face(x,x+d-.046,z,z+h,.043,c,lit?tintBy(c,.86):tintBy(S.sky,light));
    if(!lit&&v<.795)e.face(x,x+d-.046,z+h*.64,z+h,.046,S.trim);
  }
  for(let i=0;i<=n;i++){
    const x=a+i*d;
    e.band(x-.026,x+.026,z-.02,z+h+.017,.04,.119,metal,false);
  }
  e.band(a-.066,b+.066,z-.095,z-.022,.035,.185,S.frame);
  e.face(a,b,z+h*.34-.03,z+h*.34+.022,.098,metal);
  e.band(a-.066,b+.066,z+h,z+h+.095,.027,.154,S.trim);
}

function workshop(m,ring,g,h,S) {
  const pale=finish(tintBy(S.light,.92),WHITE_METAL);
  const face=frame(m,ring,g,0),L=face.length;
  // North low hall. A high clerestory above a rolling door faces the street.
  face.face(0,L,-.5,h,.013,pale);
  strip(face,1.05,L-.72,h-2.25,1.24,14,S,.77);
  face.face(1.16,4.92,-.4,3.55,.031,S.joint);
  face.face(1.19,4.88,-.28,3.49,.037,S.stone);
  for(let j=0;j<31;j++)face.face(1.19,4.88,.08+.108*j,.094+.108*j,.042,S.trim);
  for(let j=1;j<26;j++) {
    const x=j*L/26;
    if(x<5.2)continue;
    face.face(x,x+.018,-.12,h-2.41,.026,S.trim);
  }
  const side=frame(m,ring,g,1);
  side.face(0,side.length,0,h,.016,pale);
  const roof=finish(S.frame,ROOF);
  m.polygon([ring],g+h+.028,up,roof);
  for(let j=0;j<4;j++) {
    const e=frame(m,ring,g,j);
    e.band(0,e.length,h-.19,h+.178,-.091,.08,pale);
  }
  // The bays narrow toward the south. Follow the surveyed quadrilateral.
  const across=(i,j,u)=>[ring[i][0]+u*(ring[j][0]-ring[i][0]),ring[i][1]+u*(ring[j][1]-ring[i][1])];
  for(let j=1;j<27;j++) {
    const u=j/27, v=u+.004;
    m.quad([across(0,1,u),across(3,2,u),across(3,2,v),across(0,1,v)].map(p=>[p,g+h+.063]),up,S.sill);
  }
}

// The roof and the street wall use the same set of solids for walking.
export function projectHall(m,f,ring,g,S,collide) {
  if (ring.length!==4) return false;
  const h=f.height;
  if(f.id==="oky-b-aux-86") {
    if(m)workshop(m,ring,g,h,S);
    return true;
  }
  if(f.id!=="oky-b-m5")return false;
  const south=wallFrame(m,ring[1],ring[0],-1,g);
  const west=frame(m,ring,g,1);
  if(Math.abs(south.length-15.58)>.5 || Math.abs(west.length-17.37)>.55)return false;
  const palette=S||{};
  const {dark,light,sill,joint,trim,frame:metal}=palette;
  const tile=S?finish(tintBy(light,.915),IVORY):null;
  const box=(x,y,w,d,lo,hi,c,solid=true)=>{
    if(m)south.band(x,x+w,lo,hi,y,y+d,c);
    if(collide&&solid) {
      const a=south.at;
      collide([a(x,y),a(x+w,y),a(x+w,y+d),a(x,y+d)],g+lo,g+hi);
    }
  };
  // Low, white-tiled wall. Public pedestrian gate at the north end and a
  // separate loading gate further up the pavement remain physically open.
  for(const [x,y,d] of [[-3.72,-.17,16.24],[-3.83,19.83,1.13],[-4.01,27.21,8.85]]) {
    const lip=.665;
    box(x,y,.233,d,-1.27,lip,tile);
    box(x-.018,y-.014,.269,d+.028,lip,lip+.061,sill,false);
    for(const a of [y,y+d-.31]) box(x-.047,a,.326,.31,-1.18,lip+.104,light);
  }
  // Leave the pedestrian opening clear. The white vertical bars are in
  // the wider service opening beside it, below the high ribbon of glass.
  if(collide)collide([south.at(-3.83,20.91),south.at(-3.717,20.91),south.at(-3.823,27.23),south.at(-3.947,27.23)],g-.97,g+.63);
  if(m) {
    const e=wallFrame(m,south.at(-3.77,20.91),south.at(-3.887,27.23),-1,g);
    for(const z of [-.932,.53])e.band(0,e.length,z,z+.09,-.061,.061,light);
    for(let i=0;i<=39;i++) {
      const x=i*e.length/39,w=i%13?.019:.039;
      e.band(x-w,x+w,-.91,.548,-.022,.028,light);
    }
  }
  // Entrance hood and side piers.
  box(-1.925,13.05,1.96,4.13,2.515,2.962,tile);
  for(const y of [12.74,17.05])box(-.29,y,.36,.27,-.39,h+.176,tile);
  // White upstand and the two roof levels. Top returns are about 37.5 and
  // 38.5 m T.P., above the 34.9 m flat roof. Plant rows run up the east edge.
  for(const x of [0,15.32])box(x,.03,.2,17.23,h,h+.38,tile);
  for(const y of [0,17.12])box(.16,y,15.24,.21,h,h+.38,tile);
  for(const [x,y,w,d,z] of [[3.23,11.92,2.68,4.52,2.57],[7.04,11.46,3.04,5.52,3.52]]) {
    box(x,y,w,d,h,h+z-.087,tile);
    box(x-.06,y-.06,w+.12,d+.12,h+z-.087,h+z+.06,sill);
    if(m) {
      for(const off of [0,d-.1])box(x,y+off,w,.1,h+z+.04,h+z+.16,metal,false);
      if(z>3)box(x+.16,y+.2,w-.32,d-.41,h+z+.06,h+z+.101,dark,false);
      box(x+.39,y-.049,1.02,.068,h+.068,h+2.15,trim,false);
    }
  }
  for(let j=0;j<9;j++) {
    const y=3.57+j*1.17;
    box(13.67,y,1.047,1.034,h+.02,h+1.81,light);
    if(m) {
      box(13.74,y+.074,.895,.887,h+1.81,h+1.826,joint,false);
      for(let i=0;i<4;i++)box(13.775+i*.239,y+.112,.113,.82,h+1.826,h+1.86,metal,false);
    }
  }
  box(12.28,3.36,.47,10.41,h+.045,h+.56,metal);
  box(10.67,13.42,2.05,.39,h+.045,h+.56,metal);
  box(12.44,14.98,1.69,1.52,h+.02,h+2.05,sill);
  // A covered connection between the two pale façades.
  box(3.92,17.28,10.47,3.12,5.711,5.928,metal);
  box(3.941,17.28,.106,3.12,-.19,5.91,metal);
  if(!m)return true;

  m.polygon([ring],g+h+.025,up,finish(tintBy(dark,1.145),ROOF));
  box(12.64,15.19,1.28,1.083,h+2.05,h+2.106,joint,false);
  for(const [x,y,nw,nd] of [[.43,.43,2,7],[3.44,.43,5,1]]) {
    for(let i=0;i<nw;i++)for(let j=0;j<nd;j++) {
      const a=x+i*1.475,b=y+j*1.49;
      box(a,b,1.43,1.446,h+.021,h+.191,trim,false);
      south.lip(a+.024,a+1.409,h+.387,h+.197,b+1.416,b+.032,(i+j)%4?S.pv:S.pv2);
      box(a,b+1.348,1.43,.059,h+.18,h+.38,metal,false);
    }
  }
  for(const [x,y]of [[6.61,5.51],[6.64,9.25],[8.02,5.51]]) {
    box(x,y,.926,1.07,h+.02,h+.42,metal,false);
    box(x+.082,y+.08,.772,.914,h+.425,h+.475,dark,false);
  }
  // The three-storey street façade. The northern window and door share the
  // recessed bay behind the column. The adjacent wall has continuous strips.
  for(let i=0;i<4;i++) {
    const e=frame(m,ring,g,i), L=e.length;
    e.face(0,L,-.72,h,.012,tile);
    e.band(0,L,h-.204,h+.031,-.009,.136,metal);
    if(i!==1) {
      for(let j=0;j<3;j++) {
        const lo=.83+3.36*j;
        for(let b=0;b<3;b++){
          const a=.57+b*(L-.68)/3;
          if(!j && !i && b===0) {
            e.face(a+.57,a+2,-.23,2.34,.032,S.reveal);
            e.face(a+.61,a+1.956,.019,2.305,.057,metal);
            e.face(a+.86,a+1.72,.99,2.075,.084,S.glass,S.sky);
          } else strip(e,a,a+(L-.68)/3-.484,lo,1.82,4,S,.94);
        }
      }
    }
  }
  west.face(12.93,17.129,-.59,2.641,.026,tintBy(S.reveal,.86),tintBy(S.reveal,.51));
  west.face(13.287,16.956,-.319,2.372,.06,tintBy(S.glass,.85),tintBy(S.sky,.42));
  for(const y of [13.29,13.995,15.122,16.249,16.956]) west.band(y-.032,y+.032,-.389,2.49,.051,.13,tintBy(metal,.73));
  for(const z of [.92,1.967,2.371])west.face(13.28,16.96,z,z+.067,.139,tintBy(metal,.77));
  for(const y of [14.58,15.68])west.face(y-.084,y+.084,1.08,1.26,.114,sill);
  west.face(13.29,16.96,2.21,2.278,.148,dark);
  west.band(13.014,17.2,2.947,3.026,-.015,1.98,sill);
  for(const z of [3.938,7.437]) {
    strip(west,13.27,16.934,z,2.02,3,S,.84);
    strip(west,.802,5.159,z,1.84,4,S);
    strip(west,5.56,10.973,z,1.84,5,S);
  }
  for(const y of [.75,6.122]) {
    west.face(y,y+4.87,.225,2.754,.031,S.reveal);
    strip(west,y+.102,y+4.77,.466,2.178,5,S,.65);
  }
  for(const y of [.32,11.535,12.16])west.band(y,y+.14,-.25,h+.076,-.012,.113,tile);
  return true;
}
