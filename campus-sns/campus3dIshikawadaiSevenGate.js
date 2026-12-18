// Service gate and the rock exhibits on the way to ELSI-1.
// The hardware, enamel lettering and plaques are model space faces.
import { wallFrame,tintBy,up } from "./campus3dEnvelope.js";
import { approach } from "./campus3dEntrance.js";
import { gateStreet } from "./campus3dIshikawadaiSevenStreet.js";
import { POLISHED_STEEL } from "./campus3dSunMaterials.js";
import { textCells } from "./campus3dSignText.js";
import { SEVEN_CAST } from "./campus3dIshikawadaiSevenMaterials.js";
import { gateWalls,gateSigns,gateST,exhibits,verge } from "./campus3dIshikawadaiSevenGatePlan.js";

const mFrame=(mesh,pos,x,t,g,degrees)=>{
  const a=degrees*Math.PI/180;
  return wallFrame(mesh,pos(x,t),pos(x+Math.cos(a),t-Math.sin(a)),-1,g);
};

export function gateSockets(mesh,addTube,coords,posts,night) {
  // Brushed cylinders. Alternating bright and dark vertical highlights
  // survive at a grazing angle while the top, tape and sockets stay matte.
  const scale=1-.682*night;
  const steel=[.927,.913,.872,.5].map((v,i)=>i<3?v*scale:v);
  const tape=tintBy(steel,1.102),foot=tintBy(steel,.588),cap=tintBy(steel,.936);
  const rim=Array.from({length:28},(_,i)=>{
    const a=i*Math.PI/14;
    const stripe=Math.pow(.5-.5*Math.cos(6*a+.71),3);
    const glint=Math.pow(.5+.5*Math.sin(10*a+.46),5);
    const light=.519+.263*stripe+.194*glint+.141*Math.cos(2*a-1.35);
    return {n:[Math.cos(a),Math.sin(a),0],c:tintBy(steel,light)};
  });
  for(const [i,p] of coords.entries()){
    const z=posts.gateZ[i],h=posts.height,r=posts.thickness/2;
    const tube=(a,b,d,c,n=14)=>addTube(mesh,[p,z+a],[p,z+b],d,c,n);
    const ledge=wallFrame(mesh,p,[p[0]+.972,p[1]-.235],-1,z);
    ledge.band(-.151,.151,-.037,.021,-.149,.149,tintBy(foot,1.264));
    tube(.009,.031,.104,foot,18);
    const wall=(a,dark)=>{
      const {n,c}=a;
      mesh.vert([p[0]+n[0]*r,p[1]+n[1]*r],dark?z+.027:z+h-.009,n,
        tintBy(c,dark?.776:1.213));
    };
    rim.forEach((a,j)=>{
      const b=rim[(j+1)%rim.length];
      wall(a,true);wall(b,true);wall(b,false);
      wall(a,true);wall(b,false);wall(a,false);
    });
    tube(h-.011,h,r+.001,cap,24);
    tube(h-.149,h-.117,r+.0017,tape,24);
    tube(h,h+.002,.023,tintBy(foot,.543),12);
    ledge.band(-.022,.022,h+.002,h+.0046,-.004,.004,cap);
    for(let j=0;j<4;j++){
      const a=Math.PI*(j+.5)*.5,q=[p[0]+.084*Math.cos(a),p[1]+.084*Math.sin(a)];
      addTube(mesh,[q,z+.028],[q,z+.038],.0075,steel,5);
    }
  }
}

function movingSigns(mesh,F,S,api,f,w,d,h) {
  const {block}=approach(mesh,F,S,api);
  // Include the upright panel. Collision with only the ballast lets
  // a walker climb the base and continue through the lettering.
  block(-w/2,w/2,-d/2,d/2,-.06,h);
  const {band,face,lip}=F;
  const pale=S.color(0xf5f3e9,.5),grey=S.color(0xcbcace,.5);
  if(f.id==="ig-standsign"){
    if(!mesh)return;
    band(-.198,.198,.006,.222,-.123,.123,grey);
    // The weighted foot has a moulded lip and a stained lower edge.
    face(-.191,.191,.018,.068,.133,tintBy(grey,.733),grey);
    for(let i=0;i<16;i++){
      const u=-.179+.023*i;
      face(u,u+.005,.018,.034+.006*Math.cos(i*1.273),.134,tintBy(grey,.764));
    }
    band(-.195,.195,.013,.16,-.131,.13,tintBy(grey,.958));
    band(-.205,.205,.161,.183,-.122,.126,tintBy(grey,.812));
    band(-.189,.189,-.037,.016,-.117,.119,tintBy(grey,.769));
    band(-.197,.197,.216,.249,-.091,.094,S.joint);
    band(-.209,.209,.237,h-.035,-.065,.072,pale);
    band(-.192,.192,h-.035,h-.009,-.065,.072,pale);
    band(-.177,.177,h-.009,h,-.062,.069,pale);
    face(-.184,.184,.268,h-.05,.073,S.color(0x8ba1b3,.5));
    face(-.026,.165,.295,h-.077,.074,pale);
    const red=S.color(0xb75938,.5),black=S.color(0x252320,.5);
    for(const [x,phrase] of [[-.104,"犬を遊ばせないでください"],[.021,"マナーを守らない場合は"],[.111,"立ち入りを禁止します"]]){
      const size=.079,step=.825/phrase.length;
      for(const [j,ch] of [...phrase].entries()){
        const ink=textCells(ch,size,{b:800});
        if(!ink)continue;
        const z=h-.084-(j+1)*step,col=x<0||x>.08&&j<7?red:black;
        for(const [a,b,dx,dy] of ink.rects){
          const u=x+ink.w*.5-a,y=z+b*(step/size);
          face(u-dx,u,y,y+dy*(step/size),.076,col);
        }
      }
    }
    for(const x of [-.191,.191])for(const z of [.341,.579,.809,1.054])
      face(x-.006,x+.006,z,z+.02,.075,S.trim);
    return;
  }
  // Two moulded yellow leaves on a dark blue weighted base, including
  // the real handle slot. The secondary body copy is too small to read.
  const blue=S.color(0x414f8b,.5),gold=S.color(0xf1d957,.5);
  if(!mesh)return;
  band(-w/2+.023,w/2-.023,-.03,.061,-d/2,d/2,blue);
  band(-w/2,w/2,.002,.055,-d/2+.024,d/2-.024,blue);
  const slope=.149/(h-.113);
  const v=z=>.157-(z-.065)*slope;
  for(const sign of [1,-1]){
    const panel=(a,b,l,r,c,k=.001)=>lip(a,b,l,r,sign*(v(l)+k),sign*(v(r)+k),c);
    const edge=(x,z)=>F.pt(x,sign*(v(z)+.001),z);
    mesh.quad([edge(-.318,.058),edge(.318,.058),edge(.253,.601),edge(-.253,.601)],
      [F.n[0]*sign*.967,F.n[1]*sign*.967,.254],gold);
    panel(-.256,-.081,.596,h-.026,gold);
    panel(.081,.256,.596,h-.026,gold);
    panel(-.249,.249,h-.026,h,gold);
    if(sign<0)continue;
    for(let i=0;i<4;i++)for(const x of [-.319,.211]){
      const a=.073+.021*i;
      panel(x,x+.106,a,a+.006,S.dark,.004);
    }
    const greyink=S.color(0x69665e,.5);
    panel(-.157,.158,.108,.568,S.color(0xe9e5d8,.5),.004);
    panel(-.137,.134,.49,.541,S.color(0xe3b634,.5),.006);
    const title=textCells("保護者の皆様へ",.032);
    if(title)for(const [a,b,dx,dy] of title.rects){
      const x=title.w*.5-a;
      panel(x-dx,x,.497+b,.497+b+dy,greyink,.008);
    }
    for(let i=0;i<13;i++){
      const z=.162+i*.024;
      panel(-.126+.009*(i%4),i<6?.13:.033,z,z+.004,i===5?S.color(0xab654d,.5):tintBy(greyink,1.38),.006);
    }
    for(const z of [.347,.431]){
      panel(.049,.124,z-.029,z+.029,S.color(0xa24b41,.5),.006);
      panel(.062,.111,z-.019,z+.019,pale,.008);
    }
  }
}

function gateSides(mesh,F,S,api,id){
  const {box,line}=approach(mesh,F,S,api);
  const {face,band}=F;
  const [x,w,a,b,h]=gateWalls[id];
  const stone=S.color(0xc3c1b6,SEVEN_CAST),base=S.color(0x787974,.5);
  box(x,w,a,b,-.351,h,id==="ig-mapwall"?S.frame:stone);
  if(id==="ig-mapwall"){
    box(-8.525,-7.579,.633,1.274,-.421,1.972,stone);
    if(!mesh)return;
    band(x-.04,w+.04,-.081,.152,a-.016,b+.067,stone);
    band(x-.021,w+.021,h-.018,h+.019,a-.017,b+.018,S.dark);
    face(x,w,.195,h-.018,b+.002,S.color(0x34383b,.5),S.color(0x535659,.5));
    const label=textCells("東京科学大学",.039,{b:600});
    if(label)for(const [a,b,dx,dy] of label.rects){
      const left=x+1.093-a;
      face(left-dx,left,2.124+b,2.124+b+dy,1.272,S.rim);
    }
    return;
  }
  if(mesh){
    const low=S.color(0x817f71,SEVEN_CAST);
    face(x+.002,w-.002,.033,.332,b+.002,low,stone);
    face(x+.002,w-.002,h-.292,h,b+.002,stone,tintBy(low,1.115));
    face(x,w,h-.51,h-.505,b+.004,S.joint);
    for(let j=x+.127;j<w;j+=.434)for(const z of [.267,.857,1.354,h-.187])
      line([j,b,z],[j,b+.009,z],.012,S.joint,6);
    band(x-.031,w+.031,h,h+.036,a-.029,b+.026,tintBy(stone,.836));
    if(id==="ig-wall-w"){
      face(x+.221,x+.488,1.004,1.369,b+.004,S.color(0xe2cf46,.5));
      for(const y of [1.105,1.182,1.243])face(x+.26,x+.452,y,y+.009,b+.006,base);
    }
  }
  if(id==="ig-wall-w"){
    const iron=S.color(0xbabbb4,.5);
    // The white steel leaves are folded back towards the trees.
    box(-2.847,-2.529,-.591,.617,-.072,.155,base);
    if(!mesh)return;
    for(const u of [-2.785,-2.564]){
      band(u-.028,u+.028,.118,.185,-.596,.612,iron);
      band(u-.028,u+.028,1.697,1.752,-.596,.612,S.rim);
      for(let j=0;j<=8;j++){
        const d=-.569+.144*j;
        band(u-.014,u+.014,.16,1.707,d-.016,d+.016,S.rim);
      }
    }

  }
}

// Irregular stones with uneven shoulders. Keep the fast collision
// volumes around the bases so the low boards can't be walked through.
function rock(mesh,F,S,api,x,t,r,h,n){
  const {block}=approach(mesh,F,S,api);
  block(x-r*.83,x+r*.83,t-r*.77,t+r*.77,-.074,h*.86);
  if(!mesh)return;
  const col=S.color([0x918679,0x6c675f,0xaaa291,0x817e72][n%4],1);
  const p=(i,k)=>{
    const a=i*2*Math.PI/7+n*.92;
    const m=[1,.847,.404][k]*r*(1+.197*Math.sin(i*3.18+k+n*2.361));
    return F.pt(x+m*Math.cos(a)-.119*r*k,t+.914*m*Math.sin(a),
      [-.047,h*(.52+.131*Math.sin(i*2.331+n)),h*(.907+.093*Math.sin(a))][k]);
  };
  const tri=(a,b,c)=>{
    const u=[b[0][0]-a[0][0],b[0][1]-a[0][1],b[1]-a[1]];
    const v=[c[0][0]-a[0][0],c[0][1]-a[0][1],c[1]-a[1]];
    const normal=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];
    const len=Math.hypot(...normal)||1;
    const light=.834+.146*normal[2]/len-.138*normal[0]/len+.061*Math.sin(a[1]*67.);
    for(const [q,z] of [a,b,c])mesh.vert(q,z,normal.map(u=>u/len),tintBy(col,light));
  };
  for(let i=0;i<7;i++){
    const j=(i+1)%7;
    for(let k=0;k<2;k++){
      tri(p(i,k),p(j,k),p(i,k+1));tri(p(j,k),p(j,k+1),p(i,k+1));
    }
    tri(p(i,2),p(j,2),F.pt(x-.183*r,t,h));
  }
}

function specimen(mesh,F,S,api,i){
  const w=exhibits[i][3]*.5,d=exhibits[i][4]*.5;
  const {block}=approach(mesh,F,S,api),{lip,band}=F;
  block(-w,w,-d,d,-.039,.912);
  if(i===0)rock(mesh,F,S,api,-.567,-.811,.191,.426,1);
  if(i===1){
    rock(mesh,F,S,api,-.621,-.718,.344,.507,2);
    rock(mesh,F,S,api,.339,-.827,.31,.618,0);
    rock(mesh,F,S,api,.529,-.604,.205,.258,3);
  }
  if(i===2){
    rock(mesh,F,S,api,-.644,-.322,.219,.354,1);
    rock(mesh,F,S,api,-.404,-.572,.302,.63,0);
    rock(mesh,F,S,api,.369,-.343,.267,.294,2);
  }
  if(!mesh)return;
  const steel=S.color(0xacaba3,POLISHED_STEEL);
  for(const x of [-w+.037,w-.037]){
    band(x-.017,x+.017,-.017,.696,-.02,.021,steel);
    lip(x-.017,x+.017,.547,.842,d,-d,steel);
  }
  const plate=(l,r,u,v,c,k)=>{
    const top=y=>.544+.284*y;
    lip(w*l,w*r,top(u),top(v),d*(1-2*u)+k,d*(1-2*v)+k,c);
  };
  plate(-1,1,0,1,S.rim,.007);
  plate(-.95,.95,.04,.967,S.color(0xe7e5db,.5),.011);
  plate(.353,.853,.556,.863,S.joint,.013);
  for(let j=0;j<6;j++){
    const y=.129+.122*j;
    plate(-.789+(j%3)*.065,j<3?.74:.288,y,y+.022,S.trim,.014);
  }
  if(i!==1)return;
  band(-.831,-.639,-.082,.097,.137,.393,steel);
  band(-.865,-.604,.096,.14,.114,.416,S.trim);
}

// The street falls away behind the path and the steel screen.
// Trunks and low evergreen foliage are visible through the uprights
// in IMG_1139 26.97 and on the right of IMG_0729 53.36.
function retainingBank(mesh,S,api,pos){
  if(!mesh)return;
  const shade=S.color(0x888477,SEVEN_CAST),edge=S.color(0xafac9f,SEVEN_CAST);
  for(let i=1;i<verge.length;i++){
    const [x0,t0,z0,b0]=verge[i-1],[x1,t1,z1,b1]=verge[i];
    const a=pos(x0,t0),b=pos(x1,t1);
    const F=wallFrame(mesh,a,b,-1,0);
    const {pt,n,length:l}=F;
    for(const d of [-.107,.107]){
      const normal=d>0?n:n.map(t=>-t);
      mesh.quad([pt(0,d,b0-.247),pt(l,d,b1-.247),pt(l,d,z1),pt(0,d,z0)],normal,shade);
      mesh.quad([pt(0,d,z0),pt(l,d,z1),pt(l,d,z1+.085),pt(0,d,z0+.085)],normal,edge);
    }
    mesh.quad([pt(0,-.107,z0+.085),pt(l,-.107,z1+.085),pt(l,.107,z1+.085),pt(0,.107,z0+.085)],up,edge);
  }
}

export function sevenGate(mesh,S,api,f,pos){
  if(f.id==="elsi-gate-utilities"){
    gateStreet(mesh,S,api,pos,f.edgeFit);
  }else if(f.id==="elsi-gate-bank"){
    retainingBank(mesh,S,api,pos);
  }else if(gateWalls[f.id]){
    const F=wallFrame(mesh,pos(...gateST(0,0)),pos(...gateST(1,0)),-1,30.33);
    gateSides(mesh,F,S,api,f.id);
  }else if(gateSigns[f.id]){
    const [x,t,g,w,d,h,a]=gateSigns[f.id];
    movingSigns(mesh,mFrame(mesh,pos,x,t,g,a),S,api,f,w,d,h);
  }else{
    const i=Number(f.id.slice(-1)),[x,t,g,,,a]=exhibits[i];
    specimen(mesh,mFrame(mesh,pos,x,t,g,a),S,api,i);
  }
  return true;
}
