// Covered gallery below Tsubame Terrace. IMG_1375 302.767–337.267 and
// the walk back from 342 s. IMG_1078 29.567–38.167 for the other side
// of the stair, the position of the light fittings and the closed blinds.
import { coord, plan } from "./campus3dTsubameGrid.js";
import { GALVANIZED, GLASS, LAMP, MATTE, MELAMINE, PAINT, PANEL, STEEL, paint } from "./campus3dTsubameFinish.js";

// The 104 plate and the stair foot tie IMG_1375 291.467–308.567
// to the reverse view in 1078 24.567–37.300. The first-floor
// glazing lies slightly behind the outer face of the blockwork.
export const face=-9.469,shell=-9.248,returnAt=19.191,westAt=-22.169;
export const cap=4.472, head=3.006, sill=1.041, doorTop=2.182;
const tile=paint(0xded7ca,PANEL),shadow=paint(0x474544),metal=paint(0xb1b1ae,STEEL);
const cover=paint(0x928e88),frame=paint(0xc8c6bf,STEEL),hinge=paint(0x777570,STEEL);
const door=paint(0xcac8c7,PAINT),lamp=paint(0xfffcf4,LAMP),white=paint(0xeae7e3);
const duct=paint(0x343133,GALVANIZED),sillTrim=paint(0xe3ded4,STEEL);
const glass=paint(0x71808a,GLASS);
const blind=paint(0xdcdad0,MELAMINE);

// Door centres are separate observations. The badges on the doors do
// not all sit at one height. No room number was legible on the last one.
export const leaves=[
  [-19.854,0,0],[-17.853,107,1.542,.057],[-11.78,107,1.610],
  [-6.776,106,1.655],[1.285,106,1.559],[4.273,105,1.625,.012],
  [9.274,105,1.605,.040],[12.287,104,1.571,.032],[17.324,104,1.594],
];
export const classroomWindows=[
  [-17.352,-14.348,3],[-11.279,-7.277,4],[-4.226,0.784,5],
  [4.773,8.774,4],[12.787,16.824,4],
];
export const drains=[-13.48,-5.426,2.594,10.616,18.799];

// Leave the inside of the corridor wall solid for walking. Cut only the
// exterior skin. The lecture rooms themselves are not walk destinations.
export function classroomShell(windows) {
  const keep=windows.filter(w=>{
    const [x,y]=plan(w.coords[0]);
    return !(x> -21.6 && x<25.6 && Math.abs(y+6.5)<.05);
  });
  const opening=(a,b,z)=>({kind:"opening",coords:[coord(a,shell),coord(b,shell)],
    bottom:z,top:head,recess:.06});
  return [...keep,...classroomWindows.map(([a,b])=>opening(a,b,sill)),
    ...leaves.map(([x])=>opening(x-.493,x+.493,doorTop))];
}

// Small raised white strokes on the blue lecture-room plate. Avoid
// loading a glyph atlas for these six-character inscriptions.
const strokes={
  W:["10001","10001","10001","10101","10101","10101","01010"],
  5:["11111","10000","10000","11110","00001","00001","11110"],
  "-":["000","000","000","111","000","000","000"],
  1:["010","110","010","010","010","010","111"],
  0:["01110","10001","10001","10001","10001","10001","01110"],
  4:["00010","00110","01010","10010","11111","00010","00010"],
  6:["01111","10000","10000","11110","10001","10001","01110"],
  7:["11111","00001","00010","00010","00100","00100","00100"],
};
export const plateFace=face+.057;
function badge(F,x,z,number){
  const y=plateFace,blue=paint(0x395b88),cream=paint(0xf6f6f1);
  F.box(x-.099,x+.099,y,y+.004,z-.085,z+.085,cream);
  F.plane(x-.094,x+.094,y-.0009,z-.054,z+.06,blue);
  let left=x-.084;
  for(const ch of "W5-"+number){
    const rows=strokes[ch];
    for(let j=0;j<rows.length;j++){
      for(const m of rows[j].matchAll(/1+/g)){
        const u=left+.005*m.index,v=z+.039-j*.007;
        F.plane(u,u+.005*m[0].length,y-.0016,v-.007,v,cream);
      }
    }
    left+=.005*(rows[0].length+1);
  }
  F.plane(x-.043,x+.046,y-.0015,z-.041,z-.036,cream);
}

function leaf(F,G,[x,number,sign,shift=0]){
  const y=plateFace+.005;
  const a=x-.501,b=x+.501;
  F.box(a,b,face-.009,shell,.013,.036,hinge);
  F.box(a+.017,b-.017,y,face+.12,.031,doorTop,door);
  F.box(a,b,face+.022,face+.109,doorTop-.038,doorTop+.008,hinge);
  F.box(a,b,face+.009,face+.101,doorTop+.008,doorTop+.042,frame);
  for(const u of [a,b]){
    F.box(u-.017,u+.017,face+.018,shell,.029,head,frame);
    F.box(u-.012,u+.012,face+.012,y,.036,doorTop-.031,metal);
  }
  for(const h of [.276,1.759])F.tube([a+.007,y-.036,h],[a+.007,y-.036,h+.137],.013,metal,hinge,7);
  F.tube([b-.102,y,.917],[b-.102,y-.052,.917],.031,hinge,frame,10);
  F.tube([b-.102,y-.056,.917],[b-.238,y-.056,.917],.012,metal,hinge,7);
  F.tube([b-.102,y,1.049],[b-.102,y-.014,1.049],.02,metal,hinge,10);
  F.box(a+.009,b-.009,face+.119,face+.135,doorTop+.029,head-.029,blind);
  G.plane(a+.012,b-.012,face+.06,doorTop+.038,head-.02,glass);
  if(number)badge(F,x+shift,sign,number);
  if(number && !leaves.some(q=>q[1]===number && q[0]>x)){
    F.box(b+.086,b+.375,face-.028,face+.003,1.54,1.667,hinge);
    F.box(b+.092,b+.369,face-.036,face-.026,1.56,1.661,white);
    F.plane(b+.125,b+.285,face-.038,1.592,1.597,cover);
  }
}

// Above the sill the folding slats sit inside a real reveal. At 322.800
// and 323.933 the middle of the blind is drawn up. The visible gap
// looks into a shallow model of the lecture room, lit from above.
function sash(F,G,[a,b,count]){
  const d=(b-a)/count;
  F.box(a,b,face,shell+.03,0,sill,tile);
  F.box(a-.041,b+.041,face-.072,face+.124,sill-.032,sill+.017,sillTrim);
  F.box(a-.024,b+.024,face-.065,face+.08,sill-.055,sill-.032,metal);
  for(const z of [sill+.017,head-.05])F.box(a,b,face+.01,shell,z,z+.05,metal);
  const exposed=count===5;
  for(let j=0;j<count;j++){
    const x=a+d*j,l=x+.024,r=x+d-.024;
    const y=face+(j%2?.085:.056);
    F.box(x-.022,l,y-.047,y+.046,sill+.032,head,frame);
    F.box(x-.028,x-.019,y-.033,y+.041,sill+.05,head-.029,shadow);
    for(const z of [sill+.054,head-.069])F.box(l,r,y-.029,y+.025,z,z+.021,frame);
    G.plane(l,r,y,sill+.074,head-.044,glass);
    if(j%2===0){
      const u=x+.073;
      F.box(u-.009,u+.01,y-.05,y-.029,1.29,1.417,hinge);
      for(const z of [1.276,1.402])F.box(u-.009,u+.01,y-.032,y,z,z+.016,metal);
    }
    const lower=exposed?1.977:1.091;
    const stop=(a>12 && j===0 || a>4 && a<5 && j===2)?2.712:2.881;
    F.box(l,r,face+.208,face+.246,lower-.015,lower+.016,frame);
    F.box(l,r,face+.204,face+.269,stop,stop+.045,metal);
    // A close view resolves the downturned lip of each blade. The backing
    // picks up bounced light without leaving pinholes at long distances.
    const n=Math.round((stop-lower)/.0285);
    if(!exposed)F.plane(l,r,face+.281,lower,head-.014,blind);
    for(let i=0;i<n;i++){
      const z=lower+(stop-lower)*i/n;
      F.face([l,face+.219,z],[r,face+.219,z],[r,face+.233,z+.027],[l,face+.233,z+.027],
        [0,-.888,.461],blind);
    }
    for(const u of [l+.144,r-.144])F.plane(u-.002,u+.002,face+.213,lower,stop,metal);
    if(!exposed)F.plane(l,r,face+.185,stop,head-.021,blind);
  }
  F.box(b-.025,b+.011,face+.008,shell+.026,sill,head,frame);
  F.box(a-.026,a+.025,face+.008,shell+.026,sill,head,frame);
}

// The south teaching wall and speaker use parallax across 323.233,
// 323.567, 323.933 and 324.133. The mount clears the raised blind
// in 322.767, 322.800 and 323.000. Only part of the desks is visible.
export const teachingWall={x:-8.138,edge:-3.073,top:2.501,bottom:1.067};
export const speaker=[-8.195,-3.34,2.976];
export const projector=[-3.607,-5.527,2.612];

function roomBeyond(F){
  const [a,b]=[-8.433,1.745];
  const [uw,ue]=[-9.213,-1.254];
  const plaster=paint(0xe5dbbf),rail=paint(0x8d7f61),lining=paint(0xbeb18b);
  const equipment=paint(0x383330),black=paint(0x221e1d),maple=paint(0xc3b897);
  const light=paint(0xf1e9d6),metal=paint(0x807662);
  F.box(a,b,ue,ue+.067,0,3.624,plaster);
  for(const x of [a,b]){
    F.box(x-.031,x+.031,shell,ue,0,3.624,plaster);
    F.box(x-.037,x+.037,shell,ue,.032,1.533,lining);
  }
  F.box(a,b,shell,ue,3.524,3.609,light);
  F.box(a,b,uw,ue,.015,.04,cover);
  const {x,edge,top,bottom}=teachingWall;
  const u=-8.272;
  F.box(a,x-.026,u-.026,edge+.026,bottom-.053,top+.04,equipment);
  F.box(x-.018,x+.074,u-.12,edge+.082,bottom-.049,bottom+.017,rail);
  for(let j=0;j<3;j++){
    const d=(edge-u)/3,y=u+j*d+.006;
    F.box(x-.035,x,y,y+d-.012,bottom+.021,top,paint(j===1?0x333735:0x353834));
  }
  // Rolled projection screen above the board, speaker and cable.
  F.tube([x-.118,u-.134,2.883],[x-.118,edge-.453,2.883],.066,light,cover,12);
  const [l,r,k]=speaker;
  F.box(l-.121,l+.121,r-.118,r+.118,k-.165,k+.165,black);
  F.box(l+.119,l+.134,r-.116,r+.116,k-.145,k+.144,equipment);
  F.tube([x-.137,u,2.938],[x-.137,r,2.938],.011,cover,null,5);
  F.box(x+.023,x+.117,-5.008,-4.259,.029,.77,equipment);
  const rack=F.at(-6.96,-3.651);
  rack.box(-.35,.35,-.338,.338,.025,1.023,equipment);
  rack.box(-.394,.394,-.369,.369,1.023,1.106,black);
  for(let i=0;i<4;i++)rack.box(-.268,.268,-.348,-.338,.27+.17*i,.39+.17*i,black);

  // Inferred depth and back rows. No extra sit targets on the far
  // side of an opaque collision wall.
  for(let i=0;i<6;i++){
    const x=-6.039+i*1.178;
    for(let j=0;j<2;j++){
      const y=-8.611+j*3.237;
      F.box(x,x+.456,y,y+2.236,.694,.75,maple);
      F.box(x+.116,x+.159,y+.026,y+2.217,.344,.661,metal);
      for(let k=0;k<3;k++){
        const u=y+.122+k*.74;
        F.box(x+.84,x+.896,u,u+.51,.40,.762,lining);
        F.box(x+.853,x+.914,u-.006,u+.519,.701,.806,maple);
        F.box(x+.443,x+.878,u,u+.51,.403,.454,equipment);
        for(const s of [u+.042,u+.416]){
          F.box(x+.766,x+.816,s,s+.041,.038,.618,metal);
          F.box(x+.863,x+.899,s,s+.042,.622,.721,equipment);
        }
      }
      for(const u of [y+.134,y+1.983])F.box(x+.167,x+.216,u,u+.059,.025,.703,metal);
    }
  }
  const P=F.at(...projector);
  P.box(-.158,.158,-.182,.182,-.079,.067,light);
  P.box(-.166,.166,-.185,.185,.067,.094,equipment);
  P.box(-.083,.083,-.112,.109,.094,.124,white);
  P.tube([0,0,.1],[0,0,.926],.027,white,null,8);
  P.tube([-.133,-.096,0],[-.182,-.096,0],.036,equipment,black,9);
  for(let j=0;j<9;j++)P.box(-.123+j*.022,-.111+j*.022,-.185,-.182,-.048,.034,equipment);
  P.tube([0,.173,.074],[.028,.023,.186],.009,equipment,null,5);
  for(const x of [-6.722,-4.041,-1.41,0.871])for(const y of [-8.514,-6.185,-3.798]){
    F.box(x,x+.16,y,y+1.443,3.385,3.527,light);
    F.box(x+.018,x+.142,y+.022,y+1.416,3.364,3.386,lamp);
  }
}

function returnWall(F){
  // The service leaf is around the corner rather than in the fifth bay
  // of a classroom. Its location is independently visible at 305.400.
  const y=-7.193;
  F.box(returnAt-.162,returnAt,face,y+.184,0,cap,tile);
  F.box(returnAt+.004,returnAt+.046,-8.291,-7.536,.053,1.639,frame);
  F.box(returnAt+.047,returnAt+.057,-8.271,-7.555,.075,1.619,white);
  F.tube([returnAt+.053,-7.922,1.475],[returnAt+.081,-7.922,1.475],.054,hinge,paint(0xf24c39),10);
  F.tube([returnAt+.081,-7.922,1.475],[returnAt+.082,-7.922,1.475],.017,hinge,lamp,8);
  F.box(returnAt-.073,19.88,y,y+.208,0,cap,tile);
  F.box(19.88,21.147,y,y+.209,2.281,cap,tile);
  F.box(21.147,26.104,y,y+.209,0,cap,tile);
  F.box(19.871,21.154,y-.005,y+.115,.017,2.282,shadow);
  F.box(19.923,20.811,y-.013,y+.004,.025,2.066,paint(0xc6c1b9));
  F.box(20.824,21.108,y-.013,y+.004,.025,2.066,paint(0xc5c1b9));
  F.box(19.923,21.108,y-.009,y+.014,2.074,2.269,hinge);
  F.tube([20.701,y-.012,.896],[20.701,y-.071,.896],.032,shadow,frame,8);
  F.tube([20.701,y-.07,.896],[20.576,y-.07,.896],.014,metal,hinge,7);
  F.box(25.9,26.024,y-.121,y+.119,0,cap,tile);
}

function ceiling(F){
  F.box(westAt-.071,returnAt,-11.821,face+.148,cap,cap+.13,white);
  F.box(westAt-.045,returnAt,-11.861,-11.803,cap-.024,4.949,metal);
  F.box(westAt-.052,returnAt,-11.751,-11.721,cap-.005,cap+.013,shadow);
  F.box(westAt-.077,westAt,-11.821,face+.029,cap-.012,4.914,frame);
  // Linear slots are separate from the row of small recessed lamps.
  // The last few fittings towards the bend are inferred from the spacing.
  for(let j=0;j<15;j++){
    const x=-19.947+j*2.671;
    F.box(x-.689,x+.689,-10.09,-9.951,cap-.007,cap+.008,metal);
    F.box(x-.662,x+.662,-10.07,-9.972,cap-.016,cap-.006,duct);
    for(const y of [-10.056,-10.016,-9.991])F.box(x-.664,x+.664,y,y+.006,cap-.018,cap-.015,hinge);
  }
  for(let j=0;j<5;j++)for(const x of [17.53-j*8.029,12.522-j*8.029]){
    F.tube([x,-10.688,cap+.008],[x,-10.688,cap-.014],.076,frame,duct,10);
    F.tube([x,-10.688,cap-.015],[x,-10.688,cap-.019],.055,metal,lamp,10);
  }
}

// Just beyond the last door, the wall turns at about 23.5 degrees
// (IMG_1375 337.900, 338.267, 338.833). The narrow ledge beyond the
// end railing is not part of the pedestrian route.
function westReturn(F) {
  const A=F.at(-22.119,-9.337,0,-23.5*Math.PI/180);
  const grey=paint(0xb6b4b1,PAINT);
  A.box(-16.69,.042,-.025,.145,-4.76,4.746,grey);
  A.box(-16.69,.316,-1.33,.097,-.194,-.022,white);
  A.box(-16.69,.31,-1.366,-1.299,-.206,.013,metal);
  A.box(-16.69,.05,-.14,-.005,-.027,.095,frame);
  for(let i=0;i<11;i++){
    const x=-i*1.544;
    A.plane(x-.003,x+.003,-.027,.096,4.739,cover);
    if(i%2===1){
      A.box(x-.076,x+.074,-.624,-.449,-.024,-.018,hinge);
      for(let j=0;j<6;j++)A.box(x-.073,x+.071,-.616+j*.028,-.603+j*.028,-.018,-.016,frame);
    }
  }
  for(const h of [1.944,3.86])A.plane(-16.69,0,-.027,h-.004,h+.004,cover);
}

export function classroomGallery(F,G,cut) {
  const block=(a,b)=>{
    if(b-a<.01)return;
    F.box(a,b,face,shell+.032,0,sill,tile);
    F.box(a,b,face+.011,shell+.022,sill,head,cover);
    F.box(a,b,face,shell+.035,sill-.023,sill+.009,frame);
  };
  const spans=[...leaves.map(([x])=>[x-.501,x+.501]),...classroomWindows].sort((a,b)=>a[0]-b[0]);
  let last=westAt;
  for(const [a,b] of spans){
    block(last,a);
    last=b;
  }
  // Only the reveal as far as the rainwater pipe is sheet metal.
  // Wrap the tiled corner in one course, without coplanar end faces.
  block(last,18.722);
  F.box(18.722,returnAt-.162,face,shell+.032,0,head,tile);
  F.box(westAt,returnAt,face,shell+.12,head,cap+.04,tile);
  F.box(westAt,westAt+.116,face,-9.066,.005,cap+.023,tile);
  F.box(westAt+.087,returnAt-.094,face+.006,shell,head-.055,head+.009,metal);
  for(const row of leaves)leaf(F,G,row);
  for(const row of classroomWindows)sash(F,G,row);
  roomBeyond(F);
  westReturn(F);
  for(const x of drains){
    const y=face-.145;
    F.tube([x,y,.01],[x,y,cap],.073,frame,null,14);
    for(const h of [.224,2.983,4.134]){
      F.tube([x,y,h],[x,y,h+.026],.08,metal,null,12);
      F.box(x-.023,x+.023,y,face+.018,h,h+.026,hinge);
    }
    F.tube([x,y,.014],[x,y,.058],.093,metal,hinge,10);
  }
  returnWall(F);
  if(!cut)ceiling(F);
}
