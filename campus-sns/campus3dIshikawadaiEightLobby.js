// Ground-floor vestibule. Local coordinates and colliders in EightPlan.
// The label of each fitting is retained on the original interactive item.
import { wallFrame, up, down, tintBy } from "./campus3dEnvelope.js";
import { elsiXY, furnitureOffset, eightLockers, liftNotice } from "./campus3dIshikawadaiEightPlan.js";
import { approach } from "./campus3dEntrance.js";

const paint=hex=>[(hex>>16)/255,((hex>>8)&255)/255,(hex&255)/255,.5];
const ash=paint(0xc6bda9),white=paint(0xe4e0d5),paper=paint(0xf2ecdb);
const ink=paint(0x302c2d),black=paint(0x151416),slate=paint(0x615c57);
const bright=paint(0xfff9ec),silver=paint(0xb6b5b1),steel=paint(0x878782),blue=paint(0x3e6084);
const red=paint(0xae3726),wine=paint(0x702139),cool=paint(0xe3f1ff);
const palette={rim:silver,trim:steel};

function vending(mesh,W,api){
  // IMG_1391 66.9–68.33. The other row of bottles is reflected in
  // the sidelight. Three lit shelves on the west-facing front.
  const {face,band,pt}=W;
  const {line,label}=approach(mesh,W,palette,api);
  const left=-5.369,right=-4.124;
  const body=paint(0xe3ded4);
  band(left+.05,right-.036,.036,.161,.22,.918,ink);
  band(left,right,.105,1.831,.177,.894,body);
  band(left,right,.122,.853,.887,.98,white);
  band(left,left+.044,.856,1.807,.863,.977,bright);
  band(right-.044,right,.856,1.807,.864,.977,paper);
  band(left,right,1.797,1.833,.887,.976,white);
  face(left+.042,right-.041,.85,1.796,.902,cool);
  face(left+.074,right-.059,.223,.426,.987,slate);
  face(left+.089,right-.076,.24,.396,.994,ink,steel);
  band(left+.069,right-.052,.219,.253,.977,1.011,silver);
  for(const t of [left+.068,right-.073]){
    band(t-.012,t+.013,.012,.124,.847,.906,steel);
    band(t-.025,t+.025,.004,.026,.83,.921,black);
  }
  face(-4.654,-4.243,.523,.776,.988,blue);
  face(-4.636,-4.492,.54,.744,.991,paper);
  for(let i=0;i<6;i++)face(-4.468,-4.258,.549+i*.034,.556+i*.034,.995,bright);
  band(-5.292,-5.051,.449,.822,.983,1.019,slate);
  face(-5.277,-5.063,.468,.807,1.025,ink);
  face(-5.184,-5.088,.748,.78,1.032,paint(0xbefa4a));
  line([-5.149,1.027,.646],[-5.149,1.045,.646],.051,silver,10);
  face(-5.168,-5.156,.612,.682,1.081,ink);
  band(-5.247,-5.101,.49,.51,1.019,1.052,black);
  face(-5.003,-4.878,.572,.797,.989,steel);
  face(-4.989,-4.891,.603,.759,.995,cool);
  label(-4.94,1.001,.648,"IC",.039,blue);
  const colors=[0xe7804a,0xc1c83f,0x76ca70,0xa74a50,0x5caee1,0x52724c,0xe6b847,
    0x633724,0x73aac6,0xd2442a,0xc4d4a6,0x718638,0xe1a651,0x79437c].map(paint);
  for(let j=0;j<3;j++){
    const b=.861+.307*j;
    band(left+.035,right-.037,b,b+.041,.888,.981,blue);
    face(left+.044,right-.046,b+.003,b+.036,.984,paint(0x263256));
    band(left+.038,right-.038,b+.041,b+.053,.894,.987,bright);
    for(let i=0;i<13;i++){
      const t=-5.286+.09*i;
      const small=j===0 && (i<4 || i>8);
      const h=b+(small?.189:.256),r=small?.034:.031;
      const c=colors[(i*5+3*j)%colors.length].map((v,k)=>k<3?.42+.58*v:v);
      const cyl=(z,w,R,p)=>line([t,.939,z],[t,.939,w],R,p,7);
      cyl(b+.054,h,r,tintBy(c,1.16));
      if(!small){
        cyl(h,h+.021,.019,cool);
        cyl(h+.02,h+.046,.016,i%3===0?blue:white);
      }
      face(t-r*.861,t+r*.821,b+.094,b+.129,.974,paper);
      face(t-.019,t+.021,b+.108,b+.12,.975,c);
      face(t-.017,t-.009,b+.068,h-.008,.976,bright);
      line([t,.984,b+.018],[t,.999,b+.018],.016,i%3===0?white:cool,7);
    }
  }
  for(const t of [left+.05,right-.058])
    face(t,t+.009,.887,1.785,.983,bright);
  api.glass.quad([pt(left+.041,.982,.864),pt(right-.042,.982,.864),
    pt(right-.042,.982,1.785),pt(left+.041,.982,1.785)],W.n,cool);
}

function recycling(mesh,W,api){
  const {band,face,pt}=W;
  const {line}=approach(mesh,W,palette,api);
  const navy=paint(0x22224b),lid=paint(0x303166);
  band(-5.913,-5.491,.016,.668,.172,.658,navy);
  band(-5.925,-5.474,.604,.683,.155,.678,lid);
  mesh.quad([pt(-5.925,.67,.674),pt(-5.474,.67,.674),pt(-5.474,.34,.886),pt(-5.925,.34,.886)],up,lid);
  band(-5.918,-5.48,.663,.87,.173,.372,navy);
  for(const t of [-5.923,-5.477])
    mesh.quad([pt(t,.676,.67),pt(t,.343,.888),pt(t,.188,.675),pt(t,.188,.675)],null,lid);
  for(const t of [-5.789,-5.605])line([t,.467,.777],[t,.511,.807],.066,black,12);
  face(-5.846,-5.569,.34,.492,.665,white);
  for(let i=0;i<3;i++)face(-5.819,-5.597,.369+i*.033,.381+i*.033,.67,blue);
}

function notices(mesh,F,api,s,t,d,z,h,count){
  const {face,band}=F;
  band(s,t,z,h,d-.052,d,steel);
  face(s+.017,t-.017,z+.017,h-.017,d+.003,ash,white);
  for(let i=0;i<count;i++){
    const step=(t-s-.097)/count;
    const x=s+.045+i*step,y=x+step*.86;
    const b=z+(h-z)*(.072+.419*((i*3+count)%2));
    const w=b+.381*(h-z);
    face(x,y,b,w,d+.008,i%3===1?paper:white);
    face(x+.006,y-.007,w-.038,w-.013,d+.011,i%3===1?blue:wine);
    for(let j=0;j<6;j++){
      const v=b+.021+j*(w-b)*.12;
      face(x+.018,y-.013-(j%2)*.022,v,v+.006,d+.012,steel);
    }
    face((x+y)*.5-.008,(x+y)*.5+.008,w-.01,w+.006,d+.013,red);
  }
}

function display(mesh,W,api){
  // 64.11–64.92, looking past the easel at the two metal notice
  // frames. The case has four slim legs and three information cards.
  const {band,face,pt}=W;
  const {line}=approach(mesh,W,palette,api);
  const l=-8.964,r=-6.531;
  const a=.13,b=.803;
  for(const t of [l+.087,r-.089])for(const d of [a+.08,b-.08]){
    line([t,d,.009],[t,d,.699],.024,steel,9);
    line([t,d,.003],[t,d,.023],.033,ink,9);
    line([t,d,.608],[t,d,.671],.027,ash);
  }
  band(l,r,.63,.746,a,b,ink);
  band(l,r,.746,.757,a,b,silver);
  band(l+.016,r-.019,.754,.764,a+.015,b-.016,slate);
  for(let i=0;i<3;i++){
    const t=-8.489+i*.696;
    mesh.quad([pt(t-.255,.287,.873),pt(t+.255,.287,.873),
      pt(t+.255,.537,.787),pt(t-.255,.537,.787)],up,bright);
    for(let j=0;j<4;j++){
      const d=.325+.039*j,h=.876-.342*(d-.281);
      line([t-.231,d,h],[t+.194-j*.04,d,h],.0022,ash,4);
    }
    const d=.667;
    line([t,d,.765],[t,d,.777],.088,paper,12);
    line([t,d,.777],[t,d,.788],.063,white,12);
    if(i===2){
      band(t-.046,t+.05,.788,.864,d-.039,d+.038,paint(0x96744e));
      face(t-.046,t+.05,.853,.867,d+.039,white);
    }else{
      line([t,d,.788],[t,d,.811],.028,i?slate:paint(0x958247),7);
    }
  }
  for(const d of [a,b]){
    api.glass.quad([pt(l,d,.76),pt(r,d,.76),pt(r,d,1.126),pt(l,d,1.126)],W.n,[.437,.467,.478,.5]);
    band(l,r,1.118,1.127,d-.006,d+.006,silver);
    for(const t of [l,r])line([t,d,.74],[t,d,1.126],.007,silver,5);
  }
  api.glass.quad([pt(l,a,1.126),pt(r,a,1.126),pt(r,b,1.126),pt(l,b,1.126)],up,[.557,.548,.491,.5]);
  for(const e of [l,r]){
    api.glass.quad([pt(e,a,.758),pt(e,b,.758),pt(e,b,1.121),pt(e,a,1.121)],null,[.416,.441,.452,.5]);
    line([e,a,1.126],[e,b,1.126],.006,silver,5);
    for(const d of [a+.046,b-.046])line([e-.012,d,1.066],[e+.012,d,1.066],.023,steel,7);
  }
  notices(mesh,W,api,-8.936,-7.633,.134,1.149,2.163,4);
  notices(mesh,W,api,-7.598,-6.482,.131,1.151,2.163,3);
  band(-9.166,-8.724,1.16,1.619,.059,.202,white);
  face(-9.116,-8.767,1.211,1.507,.209,slate);
  face(-9.081,-8.794,1.23,1.472,.214,red);
  approach(mesh,W,palette,api).label(-8.94,.218,1.336,"AED",.064,paper);
  face(-9.092,-8.746,1.554,1.592,.21,red);
}

function wheelSign(mesh,F,api){
  const {face,band}=F;
  const {line}=approach(mesh,F,palette,api);
  for(const x of [34.606,35.191]){
    band(x-.014,x+.014,.079,1.366,-6.084,-6.045,silver);
    band(x-.014,x+.014,.067,.099,-6.471,-6.016,steel);
    for(const d of [-6.44,-6.047]){
      line([x-.021,d,.049],[x+.021,d,.049],.031,black,8);
      line([x-.023,d,.049],[x+.022,d,.049],.012,silver,6);
    }
    line([x,-6.463,.092],[x,-6.072,.308],.013,steel);
  }
  band(34.592,35.206,.36,1.367,-6.073,-6.024,steel);
  face(34.612,35.184,.378,1.348,-6.02,ash,white);
  for(const x of [34.642,34.912]){
    face(x,x+.244,.778,1.307,-6.011,paper);
    face(x,x+.244,1.237,1.306,-6.005,x>34.8?blue:paint(0xb4ae5c));
    for(let i=0;i<9;i++){
      const z=.804+i*.025;
      face(x+.021,x+.209-i%3*.024,z,z+.008,-6,slate);
    }
  }
  line([34.762,-6.012,1.126],[34.762,-5.998,1.126],.072,red,12);
  line([34.762,-5.993,1.126],[34.762,-5.982,1.126],.056,paper,12);
  line([34.719,-5.979,1.085],[34.812,-5.979,1.168],.009,red,5);
  face(34.968,35.106,1.071,1.195,-5.998,blue);
  face(34.976,35.098,1.082,1.184,-5.994,white);
}

function infoBoard(mesh,F,api){
  const {face,band}=F;
  const {label}=approach(mesh,F,palette,api);
  // The south bulletin recess as seen in 1391, 1.34 and 4.67.
  const l=33.849,r=35.851;
  band(l,r,.83,2.269,-10.495,-10.378,slate);
  face(l+.018,r-.021,.857,2.261,-10.369,paint(0x5b1b2a),wine);
  label(34.85,-10.357,2.187,"INFORMATION BOARD",.067,paper);
  band(l,r,.824,.861,-10.382,-10.33,silver);
  for(let j=0;j<2;j++)for(let i=0;i<6;i++){
    const x=33.887+.322*i,y=x+.303;
    const z=1.37+j*.382,h=z+.351;
    const card=tintBy(paper,.874+.051*Math.sin(i*4+j));
    face(x,y,z,h,-10.357,card);
    face(x+.023,y-.016,h-.068,h-.045,-10.353,tintBy(slate,1.45));
    for(let k=0;k<5;k++){
      const b=z+.043+k*.041;
      face(x+.018,y-.019-.024*(k%2),b,b+.005,-10.351,tintBy(ash,.781));
    }
    face(x+.146,x+.158,h-.023,h-.009,-10.348,red);
  }
  for(const [s,z,u,w,k] of [[34.108,1.034,.369,.213,.05],[34.604,.953,.208,.189,.117],
    [34.746,1.024,.428,.217,-.186],[35.139,.976,.284,.189,-.174]]){
    F.brace(s,z,s+u,z+k,-10.342+.016*(s-34),w,.009,paper);
  }
  const green=paint(0x6d886d);
  face(35.899,36.32,1.967,2.132,-10.402,white);
  label(36.103,-10.388,2.012,"WC",.072,green);
}

function stands(mesh,F,api){
  const {face,band}=F;
  const {line}=approach(mesh,F,palette,api);
  for(const s of [34.885,35.289,35.587]){
    line([s,-10.117,.006],[s,-10.117,.044],.142,steel,12);
    line([s,-10.117,.038],[s,-10.117,.071],.068,silver,10);
    line([s,-10.117,.059],[s,-10.117,.858],.02,steel,8);
    line([s,-10.117,.766],[s,-10.117,.901],.033,silver,8);
    line([s,-10.117,.882],[s,-10.117,.923],.034,ink,8);
  }
  band(34.724,35.081,.797,1.104,-10.149,-10.083,ash);
  face(34.732,35.062,.813,1.088,-10.078,paper);
  for(let j=0;j<4;j++)face(34.755,34.994,.895+j*.032,.903+j*.032,-10.071,slate);
}

function sorting(mesh,F){
  const {band,face}=F;
  band(33.922,34.558,.017,.862,-10.337,-9.975,steel);
  for(const x of [33.947,34.248]){
    face(x,x+.283,.096,.826,-9.971,ash,silver);
    face(x+.023,x+.268,.691,.777,-9.966,paper);
    face(x+.053,x+.23,.782,.805,-9.965,ink);
    face(x+.028,x+.264,.632,.689,-9.964,x>34?red:blue);
    face(x+.044,x+.238,.651,.664,-9.96,paper);
    face(x+.05,x+.066,.324,.536,-9.961,silver);
  }
  band(33.91,34.564,.008,.093,-10.341,-9.962,ash);
}

function cart(mesh,F,api){
  const {band}=F;
  const {line}=approach(mesh,F,palette,api);
  for(const x of [30.737,31.321])for(const t of [-4.652,-4.302]){
    line([x-.019,t,.052],[x+.019,t,.052],.034,ink,8);
    line([x,t,.066],[x,t,.658],.017,steel);
  }
  for(const z of [.123,.603]){
    band(30.692,31.366,z,z+.046,-4.711,-4.244,silver);
    band(30.711,31.347,z+.043,z+.055,-4.693,-4.259,ash);
  }
  line([31.318,-4.651,.675],[31.318,-4.303,.675],.017,steel);
  band(30.929,31.145,.656,.689,-4.483,-4.338,white);
}

function elevator(mesh,g,api){
  // The curved ornament belongs to the moving leaves in campus3dLift.
  // Keep this narrow return clear of the call button and the opening.
  const W=wallFrame(mesh,elsiXY(31.8,0),elsiXY(31.8,1),1,g);
  const {face,band}=W;
  const {line}=approach(mesh,W,palette,api);
  const side=wallFrame(mesh,elsiXY(0,-8.617),elsiXY(1,-8.617),-1,g);
  for(const sign of [-1,1]){
    const D=sign*.14;
    // The narrow end is seen nearly edge on from the display case.
    // A dark continuous bed prevents the stairwell shining through joints.
    side.face(31.804,32.39,.014,3.548,sign*.138,paint(0x39332f));
    for(let j=0;j<50;j++){
      const z=.024+j*.07;
      side.face(31.806,32.381,z,z+.063,D,tintBy(paint(0x877364),.76+.23*j/50),
        tintBy(paint(0xa7917f),.85+.1*j/50));
    }
    side.band(31.815,32.39,.015,.15,D-.009,D+.009,slate);
  }
  face(-8.757,-8.472,.013,3.55,.59,paint(0x3a3430));
  for(let j=0;j<50;j++){
    const z=.024+j*.07;
    face(-8.756,-8.474,z,z+.063,.593,paint(0x938574),paint(0xa69a83));
  }
  face(-8.756,-8.474,.015,.15,.602,slate);
  for(const [a,b] of [[-8.601,-8.058],[-7.143,-6.603],[-8.058,-7.143]]){
    const lo=a===-8.058?2.105:.009;
    face(a,b,lo,3.55,.015,paint(0x413732),paint(0x5c504a));
    for(let i=0;i<51;i++){
      const z=.016+i*.07;
      if(z<lo)continue;
      const v=.774+.231*z/3.55+.027*Math.cos(i*43.01);
      face(a,b,z,z+.063,.019,tintBy(paint(0x927a69),v),tintBy(paint(0xa58d81),v));
    }
    if(lo<.1)band(a,b,.019,.119,.02,.038,slate);
  }
  // Brushed surrounds flank the moving metal leaves. The call strip
  // sits beyond the right jamb. Keep its whole hit area unobstructed.
  for(const [a,b] of [[-8.177,-8.05],[-7.15,-7.035]]){
    band(a,b,.012,2.145,-.086,.044,steel);
    const stops=[[.016,0x6a5242],[.716,0x8d7767],[1.15,0x655852],
      [1.422,0xc3bfc1],[1.611,0xa59da0],[2.136,0x70625a]];
    for(let k=1;k<stops.length;k++){
      const [z,c]=stops[k-1],[t,d]=stops[k];
      face(a+.003,b-.003,z,t,.051,paint(c),paint(d));
    }
    face(a+.003,a+.007,.018,2.146,.053,steel,paper);
  }
  band(-8.179,-7.033,2.107,2.242,-.035,.049,steel);
  face(-8.176,-7.036,2.117,2.235,.052,paint(0x887668),silver);
  face(-8.176,-7.036,2.182,2.187,.055,ink);
  face(-7.602,-7.598,2.118,2.235,.055,slate);
  band(-7.914,-7.291,2.254,2.413,.021,.068,ink);
  face(-7.006,-6.86,.826,1.566,.023,steel,silver);
  for(const z of [.879,1.421])face(-6.982,-6.885,z,z+.062,.025,ink);
  face(-7.06,-6.94,1.755,1.825,.028,white);
  face(-7.039,-6.959,1.769,1.795,.03,blue);
  face(-7.074,-6.77,1.568,1.714,.031,blue,paper);
  face(-8.174,-8.054,1.881,2.035,.057,paper);
  face(-8.157,-8.081,1.973,2.011,.058,slate);
  face(-6.831,-6.615,.767,1.556,.026,ash,white);
  face(-6.825,-6.623,1.48,1.55,.028,blue);
  for(let i=0;i<12;i++)face(-6.813,-6.636,.84+i*.052,.846+i*.052,.029,steel);
  band(-8.043,-7.158,.001,.015,.013,.147,silver);
  line([-10.561,-3.041,.821],[-13.572,-3.041,2.82],.031,paint(0x884d4c));
  for(let k=0;k<4;k++){
    const t=-10.698-k*.91,h=.908+k*.604;
    line([t,-3.139,h-.092],[t,-3.041,h],.015,steel);
  }
}

function noticeStand(mesh,g,api){
  // One light stem with a small round base (57.99 and 62.09 s).
  const {s,t,r,top}=liftNotice;
  const N=wallFrame(mesh,elsiXY(s,t),elsiXY(s-.48,t+.877),1,g);
  const {line}=approach(mesh,N,palette,api);
  const stem=paint(0xd1bc93),frame=paint(0xc6b9a3);
  line([0,0,.011],[0,0,.024],r,frame,16);
  line([0,0,.024],[0,0,top-.203],.011,stem,8);
  N.band(-.145,.145,top-.338,top,-.014,.013,frame);
  N.face(-.137,.137,top-.331,top-.009,.016,white);
  N.face(-.135,.135,top-.041,top-.019,.018,wine);
  N.face(-.135,.135,top-.326,top-.299,.018,wine);
  line([0,.018,top-.171],[0,.02,top-.171],.112,paint(0xb88e8b),20);
  line([0,.02,top-.171],[0,.022,top-.171],.098,white,20);
  line([-.072,.024,top-.25],[.072,.024,top-.092],.012,paint(0xbb918e),5);
  for(let j=0;j<4;j++){
    const z=top-.109-j*.029;
    N.face(-.125,.103-(j%2)*.033,z-.008,z,.038,slate);
  }
}

function stairHall(mesh,F,g,api){
  // The wall cabinet clears the floor. The side of the cabinet,
  // including the joint between each pair, faces the lobby on exit.
  const N=wallFrame(mesh,elsiXY(0,-8.6),elsiXY(1,-8.6),1,g);
  const {face,band}=N;
  const {left:l,right:r,base,top,columns,tiers,front,back}=eightLockers;
  const depth=-8.6-front,b=-8.6-back,du=(r-l)/columns,dz=(top-base)/tiers;
  const {line}=approach(mesh,N,palette,api);
  band(l,r,base,top,b,depth,steel);
  for(let j=0;j<tiers;j++){
    const z=base+j*dz;
    if(j%2===0)band(r,r+.005,z+.002,z+2*dz-.002,b,depth,silver);
    for(let i=0;i<columns;i++){
      const x=l+i*du;
      face(x+.004,x+du-.004,z+.003,z+dz-.004,depth+.005,paint(0xbebdb6),paint(0xd7d7d2));
      face(x+.012,x+du-.015,z+dz-.042,z+dz-.031,depth+.007,steel);
      face(x+.031,x+.105,z+.042,z+.082,depth+.008,paint(0xa2a7a5));
      face(x+.039,x+.097,z+.046,z+.078,depth+.009,white);
      line([x+.173,depth+.006,z+.059],[x+.173,depth+.039,z+.059],.018,ink,8);
      if(i===columns-1)for(const d of [b+.14,depth-.063])
        line([r+.005,d,z+dz*.5],[r+.008,d,z+dz*.5],.0045,slate,5);
    }
  }
  face(29.854,31.469,.093,2.327,.026,ash,white);
  for(const x of [29.889,30.667]){
    face(x,x+.767,.117,2.307,.029,white,paper);
    band(x+.709,x+.726,.968,1.119,.03,.073,steel);
  }
  const E=wallFrame(mesh,elsiXY(28.6,0),elsiXY(28.6,1),1,g);
  E.face(-10.417,-9.013,.018,2.334,.095,ash);
  E.face(-10.369,-9.061,.11,2.306,.102,white,bright);
  E.face(-10.213,-10.184,.984,1.156,.113,steel);
  F.band(28.679,31.77,.013,.023,-10.564,-8.708,paper);
  F.band(28.847,31.69,2.876,2.904,-10.417,-8.721,white);
  F.band(29.576,30.59,2.849,2.876,-9.796,-9.466,bright);
}

function backPassage(mesh,F,g,api){
  const W=wallFrame(mesh,elsiXY(36.5,0),elsiXY(36.5,1),-1,g);
  const E=wallFrame(mesh,elsiXY(34.67,0),elsiXY(34.67,1),1,g);
  const {line}=approach(mesh,W,palette,api);
  const dim=paint(0x483c33),warm=paint(0x776550);
  for(const [a,b,w,d] of [[-14.933,-10.527,W,.08],[-11.49,-10.537,E,.09],[-13.389,-12.509,E,.09]]){
    w.face(a,b,.02,3.45,d,dim,slate);
    for(let i=0;i<48;i++){
      const z=.12+.069*i;
      const c=tintBy(warm,.64+.08*Math.cos(i*.16));
      w.face(a,b,z,z+.061,d+.005,c,tintBy(c,1.08));
    }
  }
  W.band(-13.819,-12.623,.007,2.279,.081,.101,dim);
  W.face(-13.766,-12.667,.01,2.227,.109,slate,warm);
  line([-12.506,.167,.793],[-10.629,.167,.793],.03,steel,9);
  for(const t of [-12.484,-10.678])line([t,.087,.748],[t,.179,.797],.017,silver,6);
  W.band(-10.745,-10.7,1.013,2.678,.091,.119,ash);
  W.band(-10.786,-10.654,.95,1.072,.09,.14,white);
  F.face(33.947,36.444,.01,3.011,-14.91,dim,warm);
  F.face(35.432,35.689,1.912,2.073,-14.899,paper);
  approach(mesh,F,palette,api).label(35.562,-14.887,1.947,"WC",.076,slate);
  F.band(34.692,36.461,2.581,3.546,-10.791,-10.557,ash);
  F.band(34.769,36.424,2.627,2.713,-14.93,-10.78,slate);
}

function roomFinish(mesh,F,api){
  const {pt,band}=F;
  const {line}=approach(mesh,F,palette,api);
  const point=(s,t,z)=>pt(s,t,z);
  const light=(s,t)=>{
    const lamp=(x,y,wx,wy)=>1/(1+wx*(s-x)**2+wy*(t-y)**2);
    const entry=lamp(34.19,-5.03,.34,.74), pool=lamp(34.31,-8.89,.437,.542);
    const drink=lamp(35.49,-4.736,1.115,2.1);
    const corner=lamp(35.572,-11.743,.628,.313);
    const shade=.74+.26*Math.min(1,Math.abs(s-35.98)*1.57+.14);
    const spill=lamp(32.284,-7.448,1.04,.704);
    const u=(.484+.313*entry+.521*pool-.379*corner+.183*spill)*shade;
    return [u+.154*drink,.904*u+.188*drink,.769*u+.274*drink,.5];
  };
  // 70.58 and 4.67 s show a wide border every four tiles. The light
  // pools are evaluated in metres and smoothly interpolated over each tile.
  const row=(a,b,c,d)=>{
    const pitch=.248;
    mesh.quad([pt(a,c,.006),pt(b,c,.006),pt(b,d,.006),pt(a,d,.006)],up,slate);
    const A=Math.floor((a-33.393)/pitch),B=Math.floor((c+4)/pitch);
    for(let j=B;j<0;j++){
      const t=-4+j*pitch;
      const v=Math.max(t,c),w=Math.min(t+pitch,d);
      if(v>=w-.008)continue;
      for(let i=A;;i++){
        const x=33.393+i*pitch;
        if(x>=b)break;
        const s=Math.max(x,a),u=Math.min(x+pitch,b);
        if(u<=s+.008)continue;
        const border=(i%4===0||j%4===0),tone=.964+.048*Math.cos(29*i+61*j);
        const pad=.002,dl=i%4===0?.062:pad,dv=j%4===0?.062:pad;
        const panel=(l,r,p,q,h,c)=>{
          if(r<=l||q<=p)return;
          const ps=[[l,p],[r,p],[r,q],[l,q]];
          mesh.quadColors(ps.map(k=>point(...k,h)),up,ps.map(k=>tintBy(light(...k),c)));
        };
        if(border)panel(s,u,v,w,.008,.798);
        panel(s+dl,u-pad,v+dv,w-pad,.011,tone);
      }
    }
  };
  row(28.684,36.416,-6.54,-4.043);
  row(31.878,36.416,-10.531,-6.54);
  row(34.748,36.436,-14.918,-10.531);
  row(31.889,34.748,-14.918,-13.49);
  band(36.39,36.435,.013,.124,-14.91,-10.47,ink);
  band(34.743,34.767,.016,.126,-11.435,-10.491,slate);
  band(31.848,34.736,.014,.136,-10.536,-10.519,slate);
  band(36.395,36.442,.01,.138,-9.173,-4,slate);
  // Keep the existing three light fittings, the elevator and the stair
  // well. In the ceiling add the small round fixtures visible in the glass.
  for(let k=0;k<3;k++){
    const s=32.095+k*1.378;
    for(let j=0;j<3;j++){
      const t=-5.399-2.251*j;
      line([s,t,3.544],[s,t,3.517],.099,slate,10);
      line([s,t,3.517],[s,t,3.51],.073,k===2||j===0?bright:silver,10);
    }
  }
  for(const t of [-4.96,-8.947]){
    const l=33.537,r=34.876;
    band(l,r,3.471,3.543,t-.126,t+.125,steel);
    mesh.quad([pt(l+.041,t-.091,3.46),pt(r-.041,t-.091,3.46),
      pt(r-.041,t+.091,3.46),pt(l+.041,t+.091,3.46)],down,bright);
  }
}

export function eightLobby(mesh,f,g,api){
  const F=wallFrame(mesh,elsiXY(0,0),elsiXY(1,0),-1,g);
  const W=wallFrame(mesh,elsiXY(36.5,0),elsiXY(36.5,1),-1,g);
  const labels=new Set(f.items.map(it=>it.eightFitting));
  if(labels.has("machine"))vending(mesh,W,api);
  if(labels.has("bin"))recycling(mesh,W,api);
  if(labels.has("case") && labels.has("cover"))display(mesh,W,api);
  const shift=d=>wallFrame(mesh,elsiXY(d,0),elsiXY(d+1,0),-1,g);
  if(labels.has("board"))infoBoard(mesh,shift(furnitureOffset.board),api);
  if(labels.has("station"))sorting(mesh,shift(furnitureOffset.station));
  if(labels.has("stands"))stands(mesh,shift(furnitureOffset.stands),api);
  if(labels.has("easel"))wheelSign(mesh,shift(furnitureOffset.easel),api);
  if(labels.has("cart"))cart(mesh,shift(furnitureOffset.cart),api);
  if(labels.has("lockers"))stairHall(mesh,F,g,api);
  if(labels.has("notice"))noticeStand(mesh,g,api);
  if(f.items[0]?.archedDoors)elevator(mesh,g,api);
  if(!f.cut)backPassage(mesh,F,g,api);
  roomFinish(mesh,F,api);
}
