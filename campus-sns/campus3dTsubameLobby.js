// East link, seen in opposite directions at 1078 124.17–132.40 and
// 1375 126.30–138.33. Keep the existing generated notice artwork.
import { centre, coord, plan, place } from "./campus3dTsubameGrid.js";
import { PAINT, BIRCH, STEEL, paint } from "./campus3dTsubameFinish.js";
import { textCells } from "./campus3dSignText.js";

export function lobbyWall(w) {
  const [x,t]=plan(w.coords[0]);
  if(w.kind!=="wall" || w.coords.length!==4 || Math.abs(x-27.18)>.03 || t<11)return null;
  // The shelf ends before the lift recess. The corner at t=.866 is
  // visible on the approach (129.800), and from 130.633 to 132.367
  // in the opposite direction. There is a short return by the doorway.
  return {...w,coords:[w.coords[0],coord(27.18,1.327),coord(34.868,1.327),
    coord(34.868,3.594),w.coords[3]]};
}

export function lobbyItem(it) {
  if(it.kind!=="box")return it;
  const [x,y]=centre(it);
  if(Math.abs(x-31.92)>.14 || y<1.5 || y>2.02)return it;
  if(it.z0>.5)return place("box",30.908,1.233,7.107,.046,.855,2.22,{color:"#d9d7cc"});
  if(it.z0>.3)return place("box",31.032,1.063,7.423,.385,.651,.704,{dining:"noticeCap"});
  return place("box",31.032,1.079,7.405,.344,0,.651,{dining:"noticeCase"});
}

export function lobbyFittings(items) {
  items.push(place("white",34.855,1.079,.218,.425,0,3.207));
  items.push(place("box",31.005,-.847,.65,.567,0,1.22,{dining:"sandwich"},-Math.PI/2));
  items.push(place("box",33.935,-1.612,.53,1.60,0,.948,{dining:"stanchions"}));
}

// The two faces of the A-board are different. Only set the large type
// which can be distinguished in both views, no reconstructed small print.
const aluminium=paint(0xbcbcb8,STEEL), paper=paint(0xf6f2ea,PAINT);
const burgundy=paint(0xa54437),indigo=paint(0x2f4f80);
const brown=paint(0xc5956b),steel=paint(0x9a9b96,STEEL),black=paint(0x252326);
const oak=paint(0xdcc4a4,BIRCH), cream=paint(0xf3eee4,PAINT);
function board(F,front) {
  const {tube,face}=F;
  const dy=z=>-.242+z*.192;
  function rect(l,r,z,h,col,d=0) {
    const point=(x,a)=>[x,dy(a)-d,a];
    face(point(l,z),point(r,z),point(r,h),point(l,h),[0,-.982,.189],col);
  }
  function label(q,z,h,col) {
    const a=textCells(q,h,{b:700});
    if(!a)return;
    for(const [x,y,w,t] of a.rects){
      const left=x-a.w/2;
      rect(left,left+w,z+y,z+y+t,col,.007);
    }
  }
  rect(-.303,.303,.302,1.20,paper);
  if(front){
    rect(-.264,.264,.39,1.08,burgundy,.002);
    rect(-.195,.195,.643,.879,paper,.004);
    label("提供",.781,.056,burgundy);
    label("メニュー",.722,.058,burgundy);
    label("決定！",.659,.064,burgundy);
    for(const x of [-.136,.136])for(const z of [.495,.972]){
      for(let j=-3;j<=3;j++) {
        const b=.099*Math.sqrt(1-(j/3.45)**2);
        rect(x-b,x+b,z+(j-.5)*.022,z+(j+.5)*.022,paper,.004);
        rect(x-b*.8,x+b*.8,z+(j-.5)*.017,z+(j+.5)*.017,brown,.005);
      }
    }
  }else{
    rect(-.27,.27,.902,1.065,burgundy,.003);
    rect(-.27,.27,.386,.595,indigo,.003);
    label("12:00〜13:00",.75,.068,burgundy);
  }
  for(const x of [-.313,.313])tube([x,dy(.008),.008],[x,dy(1.21),1.21],.015,aluminium,steel,6);
  for(const z of [.018,.3,1.204])tube([-.31,dy(z),z],[.31,dy(z),z],.013,aluminium,steel,6);
}

export function lobbyModel(F,kind,w,d,h) {
  const {box,tube,turn}=F;
  switch(kind) {
    case "noticeCase":
      box(-w/2,w/2,-d/2+.035,d/2,0,h,aluminium);
      for(let i=0;i<12;i++){
        const a=-w/2+w*i/12;
        box(a+.001,a+w/12-.001,-d/2,-d/2+.044,.043,h,cream);
      }
      break;
    case "noticeCap":box(-w/2,w/2,-d/2,d/2,0,h,oak);break;
    case "sandwich":
      board(F,true);
      board(F.at(0,0,0,Math.PI),false);
      for(const u of [-.16,.16])box(u-.01,u+.01,-.23,.23,.012,.025,steel);
      break;
    case "stanchions":
      // Folded queue equipment beside X10, with the lane left open.
      for(const i of [-1,0,1]) {
        const x=i*.052;
        box(x-.027,x+.027,-.618,.656,.07,.854,black);
        box(x-.029,x+.029,-.605,.641,.851,.872,steel);
      }
      for(const y of [-.62,.62]){
        turn(-.132,y,[[0,.137],[.009,.137,steel],[.02,.11,steel],[.024,.018,steel],
          [.796,.018,aluminium],[.8,.043,black],[.893,.043,black]],10,black);
        tube([-.132,y,.9],[-.132,y,.95],.009,aluminium,null,5);
      }
      break;
    default:return false;
  }
  return true;
}
