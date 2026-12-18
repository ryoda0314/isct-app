// Exposed planting shelves. Keep the middles open. In a low-angle
// view the underside of the next shelf is visible through each gap.
const wet="#554e41";
const lime=["stucco:#a4a295","stucco:#929488","stucco:#969888"];
function shelf(m,pipes,rows=7){
  const w=2.45;
  for(let row=0;row<rows;row++){
    const depth=rows===7 ? .958-row*.238 : 1.425-row*2.364/(rows-1);
    const z=.037+.566*row;
    const color=lime[row%3];
    m.box(0,depth-.301,z,w,.602,.086,color);
    m.box(0,depth-.22,z+.086,w,.331,.046,wet);
    m.box(0,depth-.018,z+.049,w,.038,.056,"#9b9b8f");
    m.box(0,depth-.49,z+.086,w,.096,.49,rows===7?"#403b32":"stucco:#797870");
    // Side cheeks of the precast concrete blocks. Their flanges
    // widen at the bottom, leaving a shaded opening over the soil.
    for(let i=0;i<2;i++){
      const x=(i-.5)*w*.5;
      const back=depth-.46;
      const cross=(u,b)=>[[u,back,z+.084],[u,depth-.032-b,z+.084],
        [u,depth-.202,z+.56],[u,back,z+.56]];
      const a=cross(x-.108,0),b=cross(x+.108,0);
      const pale=lime[(row+1+i)%3];
      m.face(a,pale,[-1,0,0]);
      m.face(b.slice().reverse(),pale,[1,0,0]);
      for(let k=0;k<3;k++)m.face([a[k],b[k],b[k+1],a[k+1]],pale);
      m.box(x,depth-.24,z+.085,.307,.412,.071,pale);
      if(m.detail){
        m.box(x,depth-.392,z+.423,.271,.264,.116,pale);
        if(row<4){
          const n=rows===7 ? 1 : 2;
          for(let k=0;k<n;k++)m.box(x-.341-k*.191,depth-.39,z+.148,.129,.092,.062,"#292723");
        }
      }
      if(row===0 && i<pipes){
        const pipe=x-.349;
        m.tube([[pipe,depth-.449,z+.256],[pipe,depth+.085,z+.168]],.064,"#d1d0c1",9);
        m.tube([[pipe,depth+.084,z+.168],[pipe,depth+.095,z+.166]],.047,"#2b2a26",9);
      }
    }
    if(row===rows-1)m.box(0,depth-.521,z+.538,w,.608,.118,"stucco:#a9a99d");
  }
}

function flank(m){
  // Slightly battered end wall, with the narrow exposed stone strips.
  const front=z=>1.366-.373*z;
  const p=(x,z)=>[x,front(z),z];
  const sides=[-.123,.123].map(x=>[[x,-1.366,-.03],p(x,-.03),p(x,4.09),[x,-1.366,4.09]]);
  m.face(sides[0],"stucco:#877f72",[-1,0,0]);
  m.face(sides[1].slice().reverse(),"stucco:#918a7b",[1,0,0]);
  m.face([sides[0][3],sides[0][2],sides[1][2],sides[1][3]],"#b2a997",[0,0,1]);
  m.face([p(-.123,-.03),p(.123,-.03),p(.123,4.09),p(-.123,4.09)],"#5f5648",[0,1,.367]);
  for(let k=0;k<41;k++) {
    const z=.0995*k;
    m.box(0,front(z)-.03,z,.253,.071,.093,
      ["#ab9c83","#a69b88","#998e77","#c0b39e","#a59f91"][k%5]);
  }
}
function pole(m){
  const n=m.detail?18:9;
  m.turned(0,0,[[-.092,.157],[.059,.157],[.081,.146]],"#969183",n);
  m.turned(0,0,[[.076,.064],[.114,.064],[.179,.052],[3.976,.043]],"#595954",n);
  m.turned(0,0,[[3.959,.064],[3.986,.064],[4.057,.131]],"#3c3d38",n);
  m.turned(0,0,[[4.057,.134],[4.085,.19],[4.171,.282],[4.192,.334]],"#adab9d",n);
  m.turned(0,0,[[4.181,.348],[4.219,.35],[4.254,.23],[4.27,.019]],"#4d4d49",n);
}

export const cribFixtures={
  laneBowl:[[.128,.128,4.27],pole],
  laneShelf:[[2.45,1.916,4.104],m=>shelf(m,2)],
  laneShelfEnd:[[2.45,1.916,4.104],m=>shelf(m,1)],
  laneShelfBack:[[2.45,1.916,4.104],m=>shelf(m,0)],
  laneTallBay:[[2.45,2.85,5.236],m=>shelf(m,2,9)],
  laneMiddleBay:[[2.45,2.85,4.67],m=>shelf(m,2,8)],
  laneWing:[[.246,2.732,4.096],flank],
};
