// S__47104037, 38, 41, 42. The older editable sheet still has a
// 6 m sign wall and the stand row several metres into the forecourt.
// Only adapt those records. In particular keep the store's own floor,
// room bounds, furniture, door controllers and approach unchanged.
import {toLngLat} from "./campusCoordinates.js";
import {objectFrame} from "./campus3dJoinery.js";

const ll=pts=>pts.map(toLngLat);
const stands=[
  [[138.587,264.427,138.442,264.871,138.071,264.749,138.225,264.305],135.57,262.42,105],
  [[137.501,264.061,137.347,264.505,136.985,264.383,137.13,263.939],134.26,262.01,109],
  [[136.406,263.695,136.261,264.15,135.89,264.017,136.044,263.573],133.17,261.695,113],
  [[135.32,263.329,135.166,263.784,134.804,263.65,134.949,263.207],132.13,261.422,117],
  [[134.225,262.974,134.08,263.417,133.709,263.295,133.854,262.841],131.14,261.142,121]
];
function footprint(x,y,b,width,depth){
  const a=Math.PI-b*Math.PI/180,c=Math.cos(a),s=Math.sin(a);
  return ll([[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>
    [x+(c*u*width-s*v*depth)*.5,y+(s*u*width+c*v*depth)*.5]));
}

export function storeApproach(add,byId,matches){
  const revised=new Map(),get=(id,ref,kind,high)=>{
    const f=byId.get(id);
    return f && f.type===kind && f.height===high && matches(f,ref)?f:null;
  };
  const change=(f,fields)=>{if(f)revised.set(f,{...f,...fields});};
  const shell=get("ts-store-e",[102.085,266.502,93.469,263.673,98.791,247.341,
    117.68,253.521,113.634,266.08],"building",6);
  const canopy=get("ts-entry-canopy",[119.191,253.987,117.644,253.476,113.525,266.047,
    115.073,266.557],"building",3.98);
  const floor=byId.get("ts-sales-1f");
  if(shell && shell.material==="stone" && canopy?.base===3.63 && canopy.material==="red" &&
    !shell.members?.length && !shell.carves?.length && shell.windows?.every(w=>w.top<=3.58) &&
    (!floor || (floor.z===.07 && floor.height===3.95))){
    // The long edge is local X. The canopy starts above the red
    // column, beside the photo booth, S__47104038 and S__47104040.
    const [a,b,c,d]=canopy.coords;
    const inset=(p,q)=>p.map((v,i)=>v+.038*(q[i]-v));
    const door=floor?.walls?.find(w=>w.kind==="glass" && w.h===3.38 && w.auto &&
      matches(w,[117.653,253.621,113.661,265.98]));
    const shade=door && !door.motif && door.doors?.length===1 && door.doors[0][0]===2.12 && door.doors[0][1]===4.53;
    if(shade)change(floor,{junctionCanopy:floor.walls.indexOf(door)});
    change(shell,{height:4.29,junctionStore:shade?"recess":"band"});
    change(canopy,{coords:[inset(a,d),d,c,inset(b,c)],base:3.012,height:3.614});
    for(const [side,coords] of [
      ["n",[113.906,265.359,114.376,265.514,114.222,265.992,113.743,265.836]],
      ["s",[117.743,253.565,118.223,253.72,118.069,254.198,117.589,254.042]]
    ]){
      const f=get("ts-col-"+side,coords,"building",4);
      if(f?.material!=="red")continue;
      if(side==="n")change(f,{height:3.026});
      else{
        change(f,{height:3.026,coords:footprint(117.84,254.565,71.9,.452,.452)});
        add({id:"ts-photo",name:"東急ストアの証明写真機",type:"building",material:"white",
          height:2.18,coords:footprint(118.485,253.842,161.9,1.493,1.071)});
        add({id:"ts-stand",name:"赤い柱脇の黄色い案内",type:"building",streetFixture:"cycleWarningStand",
          material:"red",height:.936,coords:footprint(117.867,255.042,84,.371,.29)});
      }
    }
    const sign=get("ts-sign",[117.164,260.278],"sign",.51);
    if(sign?.width===12 && sign.z===3.68 && sign.lines?.length===1 &&
       sign.lines[0].text==="WELCOME TO THE FOOD MARKET" && !sign.relief)
      change(sign,{z:3.072,width:12.167,height:.466,thickness:.019,lines:[],relief:"marketWelcome",
        coords:ll([[117.167,260.282]]),face:"#151418",assemblyRef:canopy.groundRef,elev:undefined});
    const logo=get("ts-logo",[115.734,259.778],"sign",1.1);
    if(logo?.relief==="facadeWordmark" && logo.width===7.3 && logo.z===4.56)
      change(logo,{z:3.889,width:5.163,height:.835,coords:ll([[115.873,260.265]])});
    const inner=get("ts-sign-small",[116.675,256.916],"sign",.65);
    if(inner?.relief==="entranceWordmark" && inner.width===5.48 && inner.z===2.79)
      change(inner,{z:2.259,width:4.43,height:.545,coords:ll([[116.672,257.167]]),
        face:"#a59b90",junctionShade:true});
  }
  const row=stands.map(([ref],i)=>get("tsf-stand-"+(i+1),ref,"building",1.04));
  const wire=get("walkfilm-store-front-fence",[138.805,265.148,133.655,263.429],"wall",.88);
  if(row.every(f=>f?.streetFixture==="cycleWarningStand") && wire?.kind==="mesh"){
    row.forEach((f,i)=>{
      const [,x,y,b]=stands[i];
      change(f,{height:1.112,coords:footprint(x,y,b,.489,.416)});
    });
    change(wire,{height:.817,coords:ll([[135.885,263.143],[130.684,261.572]])});
    const pylon=get("ts-pole-sign",[139.203,270.873],"sign",2.9);
    if(pylon?.bearing===120 && pylon.width===1.3)
      change(pylon,{coords:ll([[135.88,263.14]]),width:1.035,height:2.25,z:1.95,bearing:111});
    const banner=get("tsf-banner",[137.456,275.456],"sign",.85);
    if(banner?.bearing===71.5 && banner.width===5.2){
      change(banner,{coords:ll([[134.858,266.639]]),z:.642,width:5.24,height:.67});
      add({id:"x-forecourt-fence",type:"wall",name:"駐輪禁止スタンド角の白い柵",
        kind:"mesh",coating:"white",bay:1.56,height:1.038,thickness:.04,
        coords:ll([[135.885,263.143],[133.731,269.584]])});
    }
    add({id:"tsf-fore-lamp",type:"building",name:"駐輪場の案内と歩行灯",height:4.75,
      material:"steel",coords:footprint(125.04,258.609,72.25,.14,.14)});
  }
  // The machine carries both uprights. Scale it and the matching roof
  // together so that the ends meet under the two sloping edge beams.
  const pay=get("tsf-pay",[114.249,271.384,114.91,271.606,114.72,272.171,114.059,271.95],"building",1.55);
  const roof=get("tsf-pay-roof",[114.023,270.463,115.643,271.006,115.127,272.515,113.516,271.983],"building",2.45);
  if(pay && !pay.base && roof?.base===2.33){
    change(pay,{height:1.87,coords:footprint(114.473,271.818,99,.8,.69)});
    change(roof,{height:2.64,base:2.23,coords:footprint(114.592,271.799,99,1.41,1.7)});
  }
  return revised;
}

// The shallow parapet rises above the roof. The narrow overhang and
// dark upper glazing are visible from the pole, also when the sliding
// doors stand open. Leave the full moving opening clear of fixed panes.
export function storeHeader(m,ring,base,veil,mode){
  const [x,y]=ring[3], [x1,y1]=ring[4];
  const g=objectFrame(m,base,[x,y],Math.atan2(y1-y,x1-x));
  const taupe=[.822,.727,.652,.5],line=[.727,.645,.585,.5],cap=[.801,.784,.746,.625];
  const black=[.106,.091,.084,1],steel=[.314,.297,.25,.625],lit=[1,.857,.57,.5];
  const w=Math.hypot(x1-x,y1-y);
  g.box(-.055,w+.055,-.073,.108,3.48,4.516,taupe);
  for(let i=1;i<24;i++){
    const a=w*i/24;
    g.box(a-.006,a+.006,-.078,-.072,3.49,4.51,line);
  }
  g.box(-.085,w+.075,-.126,.129,4.504,4.583,cap);
  g.box(-.074,w+.069,-.106,.115,4.459,4.504,steel);
  g.box(-.075,.035,-.019,2.241,3.45,4.512,taupe);
  g.box(-.085,.073,-.101,2.259,4.511,4.583,cap);
  if(mode!=="recess" || !veil)return;
  g.box(.06,w-.086,-.121,.002,2.887,3.61,black);
  g.box(.053,w-.056,-.128,-.115,2.84,2.897,steel);
  for(const x of [1.69,5.671,7.83,9.92,11.975]){
    g.box(x-.431,x+.431,-.22,-.131,2.781,2.86,steel);
    g.box(x-.408,x+.408,-.225,-.158,2.786,2.814,lit);
  }
  // Outer solar-control glass under the soffit. Separate colour at
  // the top and bottom keeps the display fittings legible through it.
  const lower=[.085,.063,.052,.5],upper=[.036,.021,.019,.5];
  for(const [a,b,lo] of [[.114,2.201,.094],[2.201,4.651,2.285],[4.651,w-.117,.094]]){
    const at=(u,h)=>g.pt([u,-.044,h]);
    veil.quadColors([at(a,lo),at(b,lo),at(b,2.884),at(a,2.884)],g.world([0,-1,0]),[lower,lower,upper,upper]);
    if(lo<1)g.box(a,b,-.07,-.034,.063,.136,black);
  }
  for(const q of [5.42,7.94,9.35,11.16]){
    g.box(q-.019,q+.019,-.102,-.038,.127,2.867,black);
    g.box(q-.012,q+.014,-.106,-.102,.133,2.847,steel);
  }
  // Window heads in 38 and 41. Thin warm tubes read through the
  // under-canopy glass. Keep every fitting clear of the sliding leaves.
  for(const x of [1.41,5.817,7.947,10.573,12.104]){
    for(const d of [.24,.79,1.51]){
      const z=2.761-d*.039;
      g.box(x-.511,x+.511,d-.058,d+.047,z,z+.069,steel);
      g.box(x-.481,x+.481,d-.063,d+.051,z-.031,z+.012,lit);
    }
  }
  g.box(.78,5.326,-.117,.006,2.219,2.85,black);
  g.box(5.906,6.437,-.077,.081,.145,2.78,black);
  for(const [a,b] of [[.18,.674],[1.949,2.673]])
    g.box(5.996,6.371,-.093,-.074,a,b,[.27,.212,.17,1]);
}
