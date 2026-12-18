// East end of Circle Building 1. Dimensions from IMG_0728 (8.43 to
// 13.96 s), using the upper wall and the canopy in 09LD4666 as control.
// The metal sash sits behind the return of the brick. Windows and the
// working pair of doors must cut both the outer strip and its host.
import {toXY} from "./campusCoordinates.js";

export const coop={
  edge:98.544,inner:98.318,south:-130.953,north:-118.483,
  mid:-124.705,half:.86,pitch:3.26,window:.901,
  sill:.956,top:2.528,brick:2.783,
  x:98.471,board:[99.173,-123.403]
};
const {edge,inner,south,north,mid,half,pitch,window:w,sill,top}=coop;
export const coopBays=[[mid-pitch-w,mid-pitch+w,sill],[mid-half,mid+half,0],
  [mid+pitch-w,mid+pitch+w,sill]];

function coopFloor(f,ll,st){
  const east=point=>{
    const [x,y]=st(toXY(point));
    return x>97.1?ll(inner+.014,y):point;
  };
  const walls=f.walls.map((v,i)=>{
    const span=(a,b)=>[north-b,north-a];
    if(i===1)return {...v,coords:[ll(edge,north),ll(edge,south)],
      t:.234,wins:coopBays.filter(b=>b[2]).map(([a,b])=>[...span(a,b),sill,top]),
      doors:[span(mid-half,mid+half)],transomTop:top,coopScreen:true};
    if(i===0||i===2)return {...v,coords:v.coords.map(pt=>{
      const [x,y]=st(toXY(pt));
      return x>97.1?ll(edge,y):pt;
    })};
    return v;
  });
  const rooms=f.rooms.map(r=>({...r,coords:r.coords.map(east)}));
  // Four suspended fittings are triangulated through the north window.
  // The other strips and the furnishing behind the counter are estimates.
  const lamps=[[-129.599,-127.399,-124.788,-123.2,-120.799],
    [-129.599,-127.399,-125.199,-122.999,-120.799],
    [-129.599,-127.399,-125.199,-123.084,-121.496]];
  const items=f.items.map((it,i)=>{
    if(i===53)return {...it,kind:"box",color:"#b6ab97"};
    if(i<54||i>68)return it;
    const row=Math.floor((i-54)/5),j=(i-54)%5;
    const x=[91.875,93.798,96.29][row],y=lamps[row][j];
    const hung=row===0?j===2||j===3:row===2&&j>2;
    const z=hung?2.542:2.804;
    return {...it,z0:z-.023,z1:2.899,coopLight:[x,y,z],
      coords:[ll(x-.639,y-.084),ll(x+.639,y-.084),ll(x+.639,y+.084),ll(x-.639,y+.084)]};
  });
  items.push({kind:"box",z0:0,z1:2.268,color:"#c9c4ad",coords:[
    ll(95.694,-128.244),ll(95.866,-128.244),ll(95.866,-125.824),ll(95.694,-125.824)]});
  return {...f,coords:f.coords.map(east),walls,items,rooms,coopRoom:true};
}

function eastPaving(f,plate,st,ref,west,added,groups,treeWalk){
  const [x,y]=st(toXY(ref));
  const east=101.603;
  // Ground datum for the other three sides and the working lift. Keep
  // it on this cross-section while raising the threshold, not the road.
  const anchor=32.158312149591754;
  const outside=anchor-(32.248-anchor)*(east-x)/(x-west);
  const rows=[[-137.503,32.056,32.046],[-135.54,32.065,32.083],
    [-134.891,32.111,32.097],[-134.601,32.169,32.104],
    [-134.384,32.208,32.105],[-133.889,32.223,32.108],
    [-132.903,32.233,32.112],[-130.797,32.228,32.121],
    [-129.616,32.196,32.127],[-128.051,32.203,32.142],
    [-126.051,32.237,32.154],[y,32.248,outside],
    [-124.423,32.248,32.168],[-123.031,32.244,32.188],
    [-120.897,32.248,32.194],[-118.546,32.224,32.166]];
  const colors={light:"#c9a9a1",dark:"#917470"};
  // The edge of the red pavers runs down the footway, farther out
  // than the old terrain mask. Two separate spans preserve the office
  // datum and the crown measured in 09LD4666. The paving at the tree
  // matches the inner edge of the kerb in the long views.
  const join="c1-pave-border",walk="c1-pave-walk";
  if(!groups.has(join)&&!groups.has(walk)){
    const crest=[.045,.082,.091,.099,.102,.109,.119,.136,.145,.162,.191,.21,.219,.245,.292,.355];
    const kerb=[.038,.062,.066,.068,.072,.074,.084,.099,.114,.133,.167,.178,.186,.205,.246,.294];
    const fill=(id,name)=>({id,name,type:"surface",kind:"walk",paving:f.paving,pavingBearing:97.7});
    added.push(plate(fill(join,"生協前のれんが舗装と縁取り"),
      rows.map(([t,,e],i)=>[t,e,32+crest[i]]),east,104.059,colors,7));
    added.push(plate(fill(walk,"並木道の灰色の敷石"),
      rows.map(([t],i)=>[t,32+crest[i],32+kerb[i]]),104.059,105.675,
      {light:"#a69fa0",dark:"#65656a"},7));
    if(treeWalk){
      const street=[.016,.024,.03,.032,.034,.037,.043,.063,.079,.096,.114,.127,.134,.167,.224,.277];
      added.push(plate(fill("c1-pave-tree","生協前の植え枡から縁石まで"),
        rows.map(([t],i)=>[t,32+kerb[i],32+street[i]]),105.675,107.711,
        {light:"#9c999e",dark:"#636369"},7));
    }
  }
  return plate(f,rows,west,east,colors,7);
}

export function coopPlan(groups,changes,added,key,ll,bounds,st,plate,rect){
  const get=n=>groups.get("c1-"+n);
  const wall=get("1f-e"),floor=get("1f-floor"),back=get("1f");
  const booth=groups.get("ave-c1-photo-booth"),stand=groups.get("ave-circle-door-stand");
  // A long view gives the centre, the five close cuts give the west
  // tangent. The grate moves with the trunk, outside the graded walk.
  const ginkgo=groups.get("s4av-ginkgo-14"),bed=groups.get("ginkgo-bed-14");
  const avenue=groups.get("rd-s-av-walk");
  const treeWalk=avenue&&!changes.has(avenue)&&key(avenue)===225004131&&
    !groups.has("c1-pave-tree");
  if(ginkgo&&bed&&!changes.has(ginkgo)&&!changes.has(bed)&&
    key(ginkgo)===1812972183&&key(bed)===2927497126){
    const s=106.642,t=-128.898;
    changes.set(ginkgo,{...ginkgo,coords:[ll(s,t)],trunkDiameter:.86,
      coopGinkgo:true,coopGrate:!!treeWalk});
    changes.set(bed,{...bed,coords:treeWalk?bounds(105.487,107.583,-129.952,-128.212):
      bounds(s-.875,s+.875,t-.875,t+.875)});
  }
  if(!wall||key(wall)!==1493414091||changes.has(wall)||!floor||changes.has(floor)||
    key(floor)!==3421624529||!changes.get(back)?.circlePiloti)return;
  // Never leave an edited street fixture hidden behind a new wall.
  if((booth&&key(booth)!==1495004451)||(stand&&key(stand)!==3839064036))return;
  const cuts=x=>coopBays.map(([a,b,h])=>({
    coords:[ll(x,a),ll(x,b)],bottom:h+.09,top:top+.09,kind:"opening"}));
  const host=changes.get(back);
  changes.set(back,{...host,coords:host.coords.map(pt=>{
    const [x,y]=st(toXY(pt));
    return x>97.1?ll(inner,y):pt;
  }),windows:[...host.windows,...cuts(inner)]});
  changes.set(wall,{...wall,coords:bounds(inner,edge,south,north),height:4.09,
    windows:cuts(edge),panels:[],coopFacade:true});
  changes.set(floor,coopFloor(floor,ll,st));
  const paving=get("pave-e");
  if(paving&&key(paving)===2420046301){
    const lane=get("pave-pil"),grade=changes.get(lane);
    if(grade)changes.set(lane,{...grade,coords:grade.coords.map(pt=>{
      const [x,y]=st(toXY(pt));
      return x>97.41?ll(98.332,y):pt;
    })});
    changes.set(paving,eastPaving(paving,plate,st,wall.groundRef,grade?98.332:97.438,
      added,groups,treeWalk));
  }
  const canopy=get("canopy-e");
  if(canopy&&key(canopy)===600679900)
    changes.set(canopy,{...canopy,coords:bounds(98.425,100.408,-130.807,-118.591),
      base:3.79,height:3.948,coopCanopy:true});
  const corner=get("pier-c");
  if(corner&&key(corner)===2831937169)
    changes.set(corner,{...corner,coords:bounds(97.536,98.44,-134.59,-133.943),coopPier:true});
  // The approach from the shop is open at the stair but ends against
  // a solid wall in the next bay. The back of this single-storey wall
  // is continuous in 09LD4666. The four inspection windows face north.
  if(changes.get(corner)?.coopPier && changes.get(get("pier-m"))?.circlePier &&
      !get("piloti-back")&&!get("meter")){
    const part={type:"building",groundRef:wall.groundRef};
    added.push({...part,id:"c1-piloti-back",name:"外廊下東端の設備壁",height:3.648,
      coords:[[94.211,-134.578],[97.55,-134.578],[97.55,-133.943],
        [95.194,-133.943],[95.194,-134.386],[94.211,-134.386]].map(([x,y])=>ll(x,y)),
      coopService:true});
    added.push({...part,id:"c1-meter",name:"設備盤の張り出し",height:2.31,base:.485,
      coords:bounds(95.649,97.132,-133.947,-133.71),coopMeter:true});
  }
  if(booth)changes.set(booth,{...booth,coords:rect(99.065,-130.171,1.417,.97,Math.PI/2),
    height:2.206,groundRef:ll(99.065,-130.171),coopBooth:true});
  if(stand){
    const [x,y]=coop.board;
    changes.set(stand,{...stand,coords:[ll(x,y)],width:.655,height:.746,
      z:.398,thickness:.019,tilt:23,coopStand:true});
    if(!get("stand-feet"))added.push({id:"c1-stand-feet",name:"生協窓口の立て看板の脚",
      type:"building",coords:bounds(x-.216,x+.272,y-.283,y+.283),
      height:1.092,coopFeet:true});
  }
}

// The verticals of three sliding windows line up in 11.31, 11.76,
// 12.27 s of IMG_0728. Their centre is over the door. Fit the return of
// the existing corridor to the north jamb without moving room doors.
export const upperBay={l:-125.598,r:-123.792,b:1.141,t:2.654};
export const railEdge={start:-133.941,end:-130.812,pitch:.121,first:-133.771};
export function upperPlan(get,changes,key,ll,st){
  const up=get("up");
  if(!up||key(up)!==2520745313||changes.has(up))return;
  const levels=["2f","3f","4f"].map(get);
  if(!levels.every(f=>changes.has(f)))return;
  const {l,r,b,t}=upperBay;
  const windows=up.windows.map(w=>{
    if(st(toXY(w.coords[0]))[0]<98.3)return w;
    const offset=Math.floor(w.bottom/4)*4+.09;
    return {kind:"opening",coords:[ll(98.44,l),ll(98.44,r)],
      bottom:offset+b,top:offset+t,recess:.139};
  });
  changes.set(up,{...up,windows,joints:[1.8,4,4.337],circleUpper:true,
    panels:up.panels.filter((p,i)=>i!==1)});
  for(const f of levels){
    const floor=changes.get(f);
    const walls=floor.walls.map((w,j)=>{
      if(j===1){
        const y=st(toXY(w.coords[0]))[1];
        return {...w,wins:[[y-r,y-l,b,t]],coopScreen:true};
      }
      if(j===5)return {...w,coords:[w.coords[0],ll(97.743,-124.199)]};
      if(j===6)return {...w,coords:[w.coords[0],ll(98.338,-126.103)]};
      return w;
    });
    walls.push({kind:"wall",t:.12,coords:[ll(97.71,-124.199),ll(98.349,-123.688)]});
    changes.set(f,{...floor,walls});
  }
  // Keep edited panels and custom handrails. Each gallery carries
  // its own header and railing, even in the building section view.
  const roof=get("corr-r"),pier=get("pier-c");
  if(!roof||key(roof)!==3407840474||!changes.get(pier)?.coopPier||
      !levels.every(f=>changes.get(get("corr-"+f.id.slice(3)))?.circleEdge))return;
  changes.set(roof,{...roof,panels:roof.panels.slice(0,1),circleHead:4});
  changes.set(pier,{...changes.get(pier),joints:null});
  for(const [i,f] of levels.entries()){
    const edge=get("corr-"+f.id.slice(3)),gallery=changes.get(edge);
    changes.set(edge,{...gallery,circleHead:i+1,members:edge.members.slice(0,-10)});
    const floor=changes.get(f);
    // The open gallery has its own deep beam. Dropping the edge of
    // its slab to the room ceiling produces a second bright fascia.
    const openGallery=floor.ceiling.holes[0].coords.map(toXY);
    const rail=floor.walls.find(w=>w.kind==="bars"&&st(toXY(w.coords[1]))[0]>97.51&&
      st(toXY(w.coords[0]))[0]<85.1);
    const walls=floor.walls.map(w=>{
      if(w===rail)return {...w,coords:[w.coords[0],ll(93.88,-134.447)]};
      if(w.kind!=="bars"||st(toXY(w.coords[0]))[0]<98.3)return w;
      return {...w,coords:[ll(98.39,railEdge.start),ll(98.39,railEdge.end)],
        h:1.46,coopScreen:true};
    });
    if(rail)walls.push({...rail,coords:[ll(93.88,-134.447),ll(97.552,-134.447)],
      h:1.46,coopScreen:true});
    changes.set(f,{...floor,openGallery,walls});
  }
}
