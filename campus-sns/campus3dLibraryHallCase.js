// Two ends of the long cabinet opposite the lift. At 642.13 s eight
// sloping white piles are visible on top. The transverse view at 607.42
// resolves four tiers and an open plinth. Subdivisions hidden behind
// the lift core repeat the rhythm of the exposed end.
import { paint, SATIN } from "./campus3dLibraryFinish.js";
import { nickel, glint, shade, white, dark } from "./campus3dLibraryDesks.js";

const grey=paint(0x958e81,SATIN),brass=paint(0xb79758);
const inside=paint(0x524535),under=paint(0x352f27);
const pale=paint(0xd3cab3),leaf=paint(0xf4eeda),lit=paint(0xfcfaf1);

function tray(g,w,d,i) {
  const x=w/2,y=d/2;
  const z=(b,t)=>.04+(b+y)*.195+t;
  function layer(x0,x1,y0,y1,h,t,c) {
    const a=[x0,y0,z(y0,h)],b=[x1,y0,z(y0,h)],f=[x0,y1,z(y1,h)],k=[x1,y1,z(y1,h)];
    const up=([p,q,z])=>[p,q,z+t];
    g.face(up(a),up(b),up(k),up(f),[0,-.1914,.9815],c);
    g.face(a,b,up(b),up(a),[0,-1,0],c);
    g.face(a,up(a),up(f),f,[-1,0,0],c);
    g.face(k,up(k),up(b),b,[1,0,0],c);
    g.face(k,f,up(f),up(k),[0,1,0],c);
  }
  g.box(-x,x,y-.045,y-.023,.008,.141,grey);
  g.box(-x,x,-y,-y+.031,.011,.059,shade);
  layer(-x,x,-y,y,0,.018,glint);
  const pile=.023+.012*(i%3);
  layer(-x+.01,x-.012,-y+.036,y-.012,.017,pile,leaf);
  layer(-x+.018,x-.006,-y+.044,y-.019,.018+pile,.002,lit);
  g.box(-x-.003,x+.003,-y-.01,-y+.008,.005,.068,nickel);
  g.plane(-x+.012,x-.012,-y-.012,.022,.053,pale);
  if(i%3!==0)return;
  g.box(-.071,.071,y+.015,y+.039,.041,.217,i===0?brass:white);
  g.plane(-.069,.069,y+.013,.183,.19,dark);
  g.plane(-.049,-.042,y+.012,.138,.17,dark);
}

export function cabinet(g,w,d,h){
  const x=w/2,y=d/2;
  g.box(-x,x,y-.061,y,.019,h,under);
  g.box(-x+.017,x-.017,-y+.087,y-.061,.025,.044,inside);
  g.box(-x,x,-y,y,h-.033,h,nickel);
  const step=(h-.211)/4;
  for(let row=0;row<4;row++){
    const z=.178+step*row;
    g.box(-x,x,-y+.016,y-.036,z,z+.016,inside);
    g.plane(-x,x,-y+.014,z,z+.015,grey);
  }
  const span=(w-.038)/16;
  for(let k=0;k<=16;k++){
    const u=-x+.019+span*k;
    const outer=k===0 || k===16;
    const edge=outer?.019:k%2?.005:.01;
    const z=outer?.002:k%4===0?.044:k%2?.178+step:.178;
    g.box(u-edge,u+edge,-y+.006,y,z,h-.032,outer?shade:inside);
    g.plane(u-edge,u+edge,-y+.004,z,h-.032,outer?glint:grey);
    if(k===16)continue;
    for(let row=1;row<=3;row++){
      if((k*13+9*row)%7===3 || row===3 && k%2)continue;
      const z=.194+step*row,thickness=.021+.008*((k+row*5)%5);
      g.box(u+.024,u+span-.028,-y+.044,y-.127,z,z+thickness,pale);
      g.plane(u+.038,u+span-.036,-y+.043,z+thickness*.54,z+thickness*.59,inside);
    }
  }
  g.box(-x,x,y-.035,y-.003,h,h+.184,shade);
  g.box(-x,x,y-.039,y,h+.177,h+.191,glint);
  for(let i=0;i<8;i++)tray(g.at((i-3.5)*span*2,-.015,h),.349,d-.093,i);
  for(const s of [-1,1]){
    g.tube([s*(x-.005),-.086,h-.217],[s*(x+.007),-.086,h-.217],.01,dark,nickel,9);
  }
}
