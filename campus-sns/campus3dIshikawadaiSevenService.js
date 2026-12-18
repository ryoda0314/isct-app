// Two small enclosures in the sightlines through ELSI-1. The side
// lights and canopy are separate from the cladding. Neither of the
// closed service doors is a through entrance to the public lobby.
import { approach } from "./campus3dEntrance.js";
import { wallFrame,tintBy } from "./campus3dEnvelope.js";
import { hutWest,hutEast,hutSouth,hutNorth,hutLight,hutPitch } from "./campus3dIshikawadaiSevenLanePlan.js";
import { SEVEN_CAST } from "./campus3dIshikawadaiSevenMaterials.js";

function westUtility(mesh,F,S,api){
  const {box,line}=approach(mesh,F,S,api);
  const {band,face}=F;
  const grey=S.color(0x77766a,.5),leaf=S.color(0x555552,.5),seal=S.color(0x333432,.5);
  // Pier to the right of the etched emblem. The small roof west of
  // the pier is visible in the LAS even outside the long upper deck.
  box(2.184,2.86,1.258,12.913,-.74,4.865,S.color(0xc8c4b5,SEVEN_CAST));
  box(-2.467,2.184,7.778,12.713,-.7,3.124,grey);
  box(-2.466,-.764,12.71,12.997,-.53,3.124,grey);
  box(1.287,2.187,12.71,12.997,-.53,3.124,grey);
  box(-.764,1.287,12.712,12.99,2.105,3.124,grey);
  box(-.764,1.287,12.71,12.794,-.41,2.105,seal);
  if(!mesh)return;
  band(-2.474,2.192,3.124,3.152,7.774,13,S.color(0x9b9a8d,.5));
  band(-2.678,2.243,2.586,2.78,12.946,13.633,tintBy(grey,.873));
  face(-2.678,2.243,2.753,2.785,13.636,tintBy(grey,1.337));
  face(-2.466,2.186,2.105,2.591,12.999,tintBy(grey,.965),tintBy(grey,.448));
  for(const a of [-.727,.273]){
    band(a,a+.98,.013,2.077,12.791,12.834,leaf);
    face(a+.004,a+.976,1.632,2.077,12.837,leaf,tintBy(leaf,.716));
    for(let i=0;i<4;i++){
      const h=.143+i*.049;
      face(a+.134,a+.854,h,h+.031,12.842,seal);
      F.lip(a+.134,a+.854,h-.002,h+.024,12.866,12.844,tintBy(leaf,1.34));
    }
  }
  band(-.759,1.281,-.031,.023,12.724,13.039,S.trim);
  face(-.365,-.202,1.277,1.382,12.845,S.rim);
  face(-.353,-.212,1.346,1.365,12.849,S.bronze);
  line([.318,12.835,.783],[.318,12.913,.783],.026,S.rim);
  line([.317,12.917,.784],[.456,12.917,.784],.017,S.trim);
}

function room(mesh,F,S,g,api){
  // The top of the room and the southern arcade are on different
  // datums. Register the western eave to the survey, the four panels
  // and pipe to the near views, and the corner to the long view.
  const {block,line}=approach(mesh,F,S,api);
  const {band,face}=F;
  const x=hutWest,r=hutEast,t=hutSouth,n=hutNorth;
  const a0=hutLight,a1=a0+4*hutPitch;
  block(x,r,t,n,-.312,3.137);
  block(48.31,x+.01,-3.851,-.153,2.704,2.891);
  if(!mesh)return;
  const side=wallFrame(mesh,F.at(0,0),F.at(0,1),-1,g);
  const umber=S.color(0x9e7151,SEVEN_CAST),brown=S.color(0x8a5841,SEVEN_CAST),seal=S.color(0x353131,.5);
  const stone=S.color(0xaba598,.5),bright=S.color(0xd4cabb,.5),trim=S.color(0xb9b0a0,.5);
  band(x-.013,r+.004,-.312,.109,t-.012,n+.014,stone);
  band(x,r,.109,3.137,t,n,umber);
  band(x-.015,r+.009,3.123,3.154,t-.01,n+.015,trim);
  band(48.314,x+.014,2.695,2.891,-3.851,-.153,brown);
  band(48.302,x+.025,2.881,2.901,-3.863,-.138,stone);
  for(let j=0;j<78;j++){
    const y=-3.84+j*.047;
    const v=.53+.46*Math.cos(6.48*y+Math.sin(y*31.4));
    side.face(y,y+.01+.014*v,2.814-.113*v,2.881,-48.311,umber,tintBy(brown,.37+.36*v));
  }
  side.face(t+.003,n,2.43,2.705,-x+.003,umber,tintBy(umber,.657));
  side.face(a0-.021,a1+.021,1.089,2.211,-x+.015,seal);
  for(let i=0;i<4;i++){
    const a=a0+i*hutPitch,b=a+hutPitch-.003,d=-x+(i===1||i===2?.078:.037);
    const glass=i===0||i===3?S.color(0xb8b8a5,.5):S.color(0x707368,.5);
    side.face(a,b,1.114,2.186,d,glass,tintBy(glass,.683));
    for(const z of [1.114,2.143])side.band(a,b,z,z+.043,d-.015,d+.029,trim);
    for(const u of [a,b-.028])side.band(u,u+.028,1.122,2.179,d-.014,d+.03,bright);
    side.face(a+.039,b-.036,2.093,2.138,d+.009,tintBy(glass,.745),tintBy(glass,.513));
  }
  side.band(a0-.036,a1+.031,1.072,1.105,-x-.001,-x+.11,bright);
  side.face(a0+.147,a0+.49,1.503,1.754,-x+.045,bright);
  for(let j=0;j<4;j++)side.face(a0+.209,a0+.435-.038*(j%2),1.543+j*.042,1.554+j*.042,-x+.051,S.dark);
  const pipe=[x-.064,t+.287];
  line([...pipe,-.026],[...pipe,3.106],.063,trim,9);
  for(const z of [.294,1.31,2.751])line([...pipe,z],[...pipe,z+.051],.068,stone,9);
  // Door and two round fittings facing the glass stair.
  face(50.315,51.193,.112,2.191,n+.003,seal);
  face(50.336,51.175,.127,2.169,n+.011,tintBy(brown,1.22));
  for(const u of [50.297,51.181])band(u,u+.036,.113,2.203,n-.016,n+.032,brown);
  face(50.414,50.575,1.39,1.469,n+.031,bright);
  line([50.483,n+.007,1.047],[50.483,n+.086,1.047],.029,trim);
  line([50.483,n+.09,1.047],[50.632,n+.09,1.047],.014,bright);
  for(const u of [50.561,52.311]){
    line([u,n-.007,2.604],[u,n+.054,2.604],.12,seal,12);
    line([u,n+.05,2.604],[u,n+.11,2.604],.096,S.night>.13?S.lamp:bright,12);
  }
}

function dispenser(mesh,F,S,g,api){
  const {block}=approach(mesh,F,S,api);
  const x=-.782;
  const frame=wallFrame(mesh,F.at(51.21,0),F.at(52.21,0),1,g);
  const {band,face}=frame,{line}=approach(mesh,frame,S,api);
  // IMG_0729 127.81 and 128.95 distinguish the display from the
  // plain west side of the machine. The bin is to the west as well.
  block(51.127,52.358,.782,1.552,-.176,1.948);
  block(50.665,51.105,.757,1.346,-.145,.826);
  if(!mesh)return;
  const white=S.color(0xd1d1cb,.5),shell=S.color(0xa8aaa8,.5),edge=S.color(0x343337,.5);
  const light=[.808,.831,.798,.5],blue=S.color(0x2c4c6c,.5);
  band(-.046,1.119,-.129,.165,x-.686,x-.043,edge);
  band(-.083,1.148,.15,1.948,x-.77,x,white);
  face(-.018,1.098,.903,1.808,x+.004,edge);
  face(.004,1.072,.944,1.789,x+.01,light);
  for(let i=0;i<3;i++){
    const v=.954+i*.279;
    for(let j=0;j<9;j++){
      const t=.067+j*.117;
      const tone=S.color([0x2e6473,0xe8e4d8,0x8d3733,0x8f9d63,0xd1aa61][(i+j*3)%5],.5);
      line([t,x+.026,v+.071],[t,x+.026,v+.196],.041,tone,5);
      line([t,x+.027,v+.196],[t,x+.027,v+.219],.024,white,5);
      face(t-.024,t+.024,v+.019,v+.033,x+.043,white);
    }
    band(.006,1.071,v,v+.056,x+.012,x+.038,blue);
  }
  face(.08,.341,.518,.855,x+.017,edge);
  face(.145,.318,.715,.813,x+.02,[.524,.776,.719,.5]);
  face(.263,.914,.237,.462,x+.014,shell);
  face(.304,.875,.271,.44,x+.021,edge);
  band(-.543,-.115,.011,.684,-1.331,-.796,shell);
  band(-.561,-.096,.672,.721,-1.356,-.768,white);
  band(-.54,-.123,.716,.845,-1.329,-1.101,shell);
  for(const t of [-.428,-.235])line([t,-1.106,.777],[t,-1.082,.777],.054,edge,9);
}

export function sevenService(mesh,F,S,g,api,k){
  if(k==="wall-w")westUtility(mesh,F,S,api);
  else if(k==="hut")room(mesh,F,S,g,api);
  else if(k==="vend")dispenser(mesh,F,S,g,api);
  else return false;
  return true;
}
