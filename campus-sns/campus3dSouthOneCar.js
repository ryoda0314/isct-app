// Images s1ev1-2 and s1ev2-2. The rectangular mirror, kick plate,
// side rail and low control travel with the cabin. The mirror uses a
// tinted glass finish without an extra render pass. Control spacing is
// approximate, and the floor numbers follow the editor's level list.
const steel=[.599,.591,.578,1],trim=[.312,.314,.322,1],base=[.237,.234,.222,1];
const silver=[.698,.687,.663,1],panel=[.42,.425,.414,1];
const x0=W=>W*.5-.08;
const mid=(d0,d1)=>(d0+d1)*.5;

export function lowCarKeys(L,S,P,{W,d0,d1}){
  const [a,b]=L.frame.u,N=[-a,-b,0],U=[b,-a,0];
  const side=x0(W)-.012,m=mid(d0,d1);
  return L.levels.map((lv,k)=>{
    const p=P(side,m-(k-(L.levels.length-1)/2)*.093);
    return {kind:"car",k,dir:0,wc:true,c:[...p,S.carZ+.992],
      N,U,hu:.027,hv:.027,lit:S.car.includes(k),dark:true};
  });
}

export function oneCar(box,z,W,d0,d1,accessible){
  const x=x0(W),m=mid(d0,d1);
  // Set back all the side fittings from the door return and rear wall.
  for(const side of [-1,1]){
    const X=side*x;
    box(X-.04,X+.04,d0+.084,d1-.047,z+.015,z+.104,trim);
    for(const d of [d0+.434,d1-.297])
      box(X-.055,X+.052,d-.036,d+.036,z+.742,z+.799,trim);
    box(X-.073,X+.061,d0+.341,d1-.192,z+.776,z+.807,steel);
    box(X-.07,X+.059,d0+.347,d1-.199,z+.806,z+.817,silver);
  }
  box(-x,x,d1-.081,d1-.038,z+.016,z+.108,base);
  if(!accessible){
    box(-x+.12,x-.12,d1-.102,d1-.05,z+.85,z+.897,steel);
    return;
  }
  box(-.516,.515,d1-.071,d1-.033,z+.295,z+2.146,trim);
  box(-.503,.503,d1-.078,d1-.069,z+.307,z+2.135,silver);
  box(-.483,.483,d1-.084,d1-.076,z+.331,z+2.113,[.395,.454,.441,.5]);
  box(-.474,-.398,d1-.087,d1-.081,z+.34,z+2.104,[.513,.553,.541,.5]);
  box(x-.006,x+.067,m-.418,m+.418,z+.843,z+1.174,panel);
  box(x-.009,x-.005,m-.398,m+.398,z+.899,z+1.072,base);
  box(x-.008,x+.032,m-.309,m+.278,z+1.138,z+1.156,silver);
}
