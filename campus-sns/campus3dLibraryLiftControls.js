// Car details measured from IMG_1077, 670.62–678.12 s. The picture
// shows the lamps in the numbers, not a luminous rim. Dimensions here
// are shared with ray picking in campus3dLift.
export const carKeys={center:.165,x:-.022,h:.918,pitch:.062,side:.049,open:-.053,close:.029,doors:.815};

const metal=[.59,.574,.561,.5],side=[.306,.296,.278,.5];
const rim=[.278,.276,.264,.5],black=[.145,.155,.17,.5],cold=[.921,.94,.953,.5];
const cap=[.813,.796,.746,.5],ink=[.306,.301,.297,.5];
const amber=[1,.658,.164,.5],paper=[.988,.984,.957,.5];
const raised=[.925,.911,.88,.5],blue=[.204,.32,.621,.5];

// Five rows of the Braille plates to the left of the square controls.
// The embossed dots are relief highlights. No print is sampled from a photo.
function plate(g,x,z,columns) {
  g.plane(x-.023,x+.023,-.001,z-.02,z+.02,cap);
  for(let i=0;i<columns.length;i++){
    for(let j=0;j<3;j++)if(columns[i]&(1<<j)){
      const u=x+.0034*(i-(columns.length-1)*.5)+Math.floor(i/2)*.001;
      const y=z+.004*(1-j);
      g.plane(u-.00091,u+.00091,-.0017,y-.0013,y+.0003,side);
      g.plane(u-.00093,u+.00088,-.0018,y-.0005,y+.0011,raised);
    }
  }
}

function symbol(g,x,z,w,h,bg,dir){
  g.box(x-w,x+w,-.007,-.001,z-h,z+h,rim);
  g.plane(x-w+.001,x+w-.001,-.0076,z-h+.001,z+h-.001,bg);
  if(!dir)return;
  for(const s of [-1,1]){
    const dx=x+.012*s;
    const px=dx-s*dir*.0071;
    const p=(a,b)=>[a,-.0082,z+b];
    g.face(p(px,-.009),p(px,.009),p(dx+s*dir*.0066,0),p(dx+s*dir*.0066,0),[0,-1,0],paper);
  }
  g.plane(x-.0008,x+.0008,-.0083,z-.011,z+.011,paper);
}

export function carControls(g,L,S,write){
  const K=carKeys;
  const letters={B1:[3,0,4,7,1,0],B2:[3,0,4,7,3,0],1:[4,7,1,0],2:[4,7,3,0],3:[4,7,1,1]};
  L.levels.forEach((lv,k)=>{
    const z=K.h+k*K.pitch;
    const label=String(lv.label).replace(/F$/i,"");
    const lit=S.car.includes(k);
    plate(g,K.x-.049,z,letters[label]||[]);
    symbol(g,K.x,z,K.side/2,K.side/2,lv.closedToPublic?rim:black);
    g.plane(K.x-.019,K.x+.019,-.008,z+.021,z+.022,metal);
    write(g,label,K.x,z-.0135,label.length===1?.027:.023,.0088,lv.closedToPublic?cap:lit?amber:cold);
  });
  symbol(g,K.open,K.doors,.031,.02,[.213,.631,.486,.5],1);
  symbol(g,K.close,K.doors,.029,.02,black,-1);
  plate(g,.002,.723,[3,3,1,1]);
  g.plane(.017,.069,-.003,.702,.741,black);
  g.plane(.023,.062,-.0034,.719,.722,cap);
  g.plane(.023,.048,-.0034,.711,.714,cap);

  // Yellow intercom shield and a curved handset.
  const z=1.323,x=K.x;
  plate(g,x-.049,z,[1,3,5,1,2]);
  symbol(g,x,z,.029,.031,[.992,.884,.385,.5]);
  g.plane(x-.021,x+.021,-.008,z-.024,z+.024,ink);
  const a=[1,.914,.47,.5];
  for(const s of [-1,1]){
    g.plane(x-.006,x+.005,-.009,z+.013*s-.005,z+.013*s+.005,a);
    g.plane(x+.002,x+.005,-.01,z+.013*s-.005,z+.013*s+.005,amber);
  }
  g.plane(x-.01,x-.005,-.009,z-.013,z+.013,a);
  g.plane(-.077,.049,-.002,z+.032,z+.087,paper);
  for(let j=0;j<3;j++)g.plane(-.059,.031,-.0024,z+.046+j*.014,z+.049+j*.014,side);

  // Small use notices, speaker grilles, service lock and instruction plate.
  if(L.levels.some(lv=>lv.order>0)){
    g.plane(.008,.107,-.002,1.067,1.165,paper);
    for(let j=0;j<8;j++){
      const u=1.08+j*.0097;
      g.plane(.014,.094-(j%3)*.01,-.0025,u,u+.0022,j===7?[.735,.391,.295,.5]:metal);
    }
    g.plane(.006,.109,-.002,.895,.943,paper);
  }
  g.plane(-.076,.077,-.002,.367,.644,side);
  g.plane(-.073,.074,-.0026,.37,.642,[.494,.493,.48,.5]);
  for(let j=0;j<13;j++){
    const h=.407+j*.015;
    g.plane(-.05,.046-.009*(j%3),-.0031,h,h+.003,ink);
  }
  g.tube([0,0,.624],[0,-.006,.624],.009,rim,cap,8);
  g.plane(-.081,.081,-.002,1.797,2.121,ink);
  for(const base of [1.811,2.077])for(let j=0;j<4;j++){
    for(let i=0;i<3;i++){
      const t=-.065+i*.045,y=base+j*.007;
      g.plane(t,t+.041,-.0031,y,y+.0044,black);
    }
  }
  g.plane(-.072,.072,-.0026,1.858,2.06,[.197,.208,.214,.5]);
  const floor=L.levels.reduce((p,q)=>Math.abs(q.z-S.carZ)<Math.abs(p.z-S.carZ)?q:p);
  write(g,String(floor.label).replace(/F$/i,""),.004,1.935,.045,.004,cold);
}

const matrix={
  "3":[15,16,16,14,16,16,15],"2":[14,17,16,8,4,2,31],
  "1":[4,6,4,4,4,4,4],"B":[7,9,9,7,9,9,7],
};

// Red-orange dot matrix on the black strip. At rest a faint pair of
// unlit arrows remains above the number (656.4 s).
export function landingDisplay(g,label,dir){
  const lit=[1,.36,.041,.5],core=[1,.673,.114,.5],dim=[.16,.153,.148,.5];
  g.plane(-.047,.047,-.001,1.445,1.714,[.049,.044,.044,.5]);
  const dot=(x,z,on)=>{
    const a=on?.00356:.00294;
    g.plane(x-a,x+a,-.0017,z-a,z+a,on?lit:dim);
    if(on)g.plane(x-.0018,x+.0018,-.0022,z-.0018,z+.0018,core);
  };
  const two=label.length>1;
  for(let j=0;j<7;j++)for(let i=0;i<10;i++){
    const k=two&&i>4?1:0,p=two?i-k*5:i-3;
    const mask=matrix[label[k]]?.[j]||0;
    const on=p>=0 && p<5 && (mask&(1<<p));
    dot((i-4.5)*.00753,1.571-j*.00753,on);
  }
  for(const sign of [-1,1]){
    for(let j=0;j<=3;j++) {
      dot(0,1.632+sign*.0074*j,dir!==0);
      if(j)for(const s of [-1,1])dot(s*j*.0074,1.632+sign*(4-j)*.0074,sign===dir);
    }
    dot(0,1.632+sign*.0296,dir===sign);
  }
  for(const x of [-.029,-.019]){
    g.plane(x-.005,x+.004,-.0016,1.471,1.4728,dim);
    g.plane(x-.002,x-.0004,-.0016,1.464,1.478,dim);
  }
  g.plane(-.031,.031,-.001,.929,.988,blue);
  g.plane(-.035,.035,-.001,1.034,1.048,cap);
  g.plane(-.031,.031,-.001,.772,.788,metal);
  for(const z of [.815,.885,1.11,1.19])g.plane(-.042,-.023,-.001,z-.021,z+.021,cap);
}
