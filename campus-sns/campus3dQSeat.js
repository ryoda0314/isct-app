// 6020 series, Oimachi line. Reference disposition of the 45 seats:
// https://www.tokyu.co.jp/railway/ticket/q-seat/om/
// Exterior and partitions: https://railf.jp/news/2018/11/11/203000.html
// x toward Nagatsuta. Pairs face forward, three rows per window.
// The Oimachi end opposite seats 1E–3E is left clear.
const fabric={type:5,color:"#71928d"}, head={type:5,color:"#404343"};
const green={type:14,color:"#43844c"}, metal="#abafaf",oak={type:5,color:"#c6a289"};
export const wrap={type:2,color:"#ff8e29"},hatch={type:11,color:"#fb7617"};

function crossSeats(m,side,x){
  for(let j=-1;j<=1;j++){
    const s=x+j*.986;
    m.box(s,side*.717,1.133,.348,.197,.332,"#565958");
    m.box(s,side*.717,1.447,.476,.945,.065,"#9ca19d");
    for(const y of [.479,.951]){
      const v=side*y;
      m.box(s,v,1.504,.473,.453,.121,fabric);
      m.box(s-.213,v,1.589,.089,.456,.594,green);
      m.box(s-.237,v,2.158,.127,.338,.17,head);
      if(!m.detail)continue;
      m.box(s+.192,v,1.481,.1,.424,.071,fabric);
      m.box(s-.256,v,1.782,.032,.39,.23,"#6b7471");
      m.box(s-.278,v,1.825,.02,.18,.099,"#9da19d");
      m.box(s-.297,v,1.861,.018,.126,.041,"#444649");
    }
    if(!m.detail)continue;
    for(const y of [.236,.714,1.193]){
      m.box(s-.063,side*y,1.517,.04,.032,.286,"#6b6c69");
      m.box(s-.029,side*y,1.761,.389,.042,.054,"#535453");
    }
  }
}

function bench(m,side,x){
  m.box(x,side*1.027,1.142,1.467,.382,.337,"#64696b");
  for(const s of [x-.487,x,x+.487]){
    m.box(s,side*.995,1.468,.47,.461,.125,fabric);
    m.box(s,side*1.19,1.57,.477,.085,.446,green);
  }
}

export function reservedSeats(m,side){
  for(const x of [-4.82,0,4.82])crossSeats(m,side,x);
  bench(m,side,8.81);
  if(side===-1)bench(m,side,-8.81);
  else m.tube([[-9.55,1.18,1.784],[-9.47,1.103,1.785],[-8.093,1.103,1.785],[-7.977,1.18,1.784]],.021,metal,6);
  if(!m.detail)return;
  for(const x of [-6.433,-3.206,-1.614,1.614,3.206,6.433]){
    m.box(x,.992*side,1.134,.034,.516,.838,oak);
    m.tube([[x,.733*side,1.738],[x,.733*side,2.549],[x,.946*side,2.926],[x,1.166*side,2.948]],.019,metal,6);
  }
  for(const x of [-4.82,0,4.82]){
    m.box(x,.946*side,2.929,3.359,.385,.032,metal);
    for(let j=-3;j<=3;j++){
      const u=x+j*.456, v=side*.523, z=2.718;
      m.side(v,u-.021,u+.021,z,3.043,"#e6dcc9");
      m.tube([[u,v,z],[u-.078,v,z-.135],[u+.078,v,z-.135],[u,v,z]],.013,"#f8f6ef",4);
    }
  }
}

// The white ring, diagonal tail and letters are flat vector strokes on
// the orange enamel. Read left to right on both sides of the carriage.
const paths=[
  [[.8,.91],[.68,1],[.18,1],[.04,.86],[.04,.65],[.19,.51],[.64,.51],[.79,.38],[.79,.14],[.64,0],[.13,0],[0,.1]],
  [[.73,1],[.04,1],[.04,0],[.73,0]],[[.04,.5],[.67,.5]],
  [[.02,0],[.377,1],[.49,1],[.836,0]],[[.16,.34],[.68,.34]],
  [[0,1],[.804,1]],[[.402,1],[.402,0]],
];
export function reservedLettering(m,sg,width){
  const pen=(x,z,s)=>{
    const pt=(a,b)=>[x-sg*a*s,sg*(width+.012),z+b*s];
    const stroke=(p,q,t)=>{
      const dx=q[0]-p[0],dy=q[1]-p[1],l=Math.hypot(dx,dy),u=dy*t/(l*2),v=-dx*t/(l*2);
      m.face([pt(p[0]+u,p[1]+v),pt(q[0]+u,q[1]+v),pt(q[0]-u,q[1]-v),pt(p[0]-u,p[1]-v)],"#fffcf3",[0,sg,0]);
    };
    const letter=(a,b,k)=>{
      let i=0;
      for(const path of paths){
        const ox=[0,1.17,1.17,2.27,2.27,3.43,3.43][i++];
        const xy=([x,y])=>[a+(ox+x)*k,b+y*k];
        for(let n=1;n<path.length;n++)stroke(xy(path[n-1]),xy(path[n]),.126*k);
      }
    };
    const ring=(a,b,k)=>{
      const pos=t=>[a+Math.cos(t)*k,b+Math.sin(t)*k];
      for(let i=0;i<24;i++)stroke(pos(i*Math.PI/12-.024),pos((i+1)*Math.PI/12+.024),.337*k);
      stroke([a+.397*k,b-.457*k],[a+1.132*k,b-1.171*k],.367*k);
    };
    return {ring,letter};
  };
  const banner=pen(0,1.285,.424);
  banner.ring(-1.63,.54,.683);
  banner.letter(-.558,0,.682);
  if(!m.detail)return;
  for(const x of [-7.23,-2.41,2.41,7.23]){
    const label=pen(x+sg*.818,2.344,.097);
    label.ring(0,1.901,.94);
    label.letter(-1.109,0,.524);
  }
}
