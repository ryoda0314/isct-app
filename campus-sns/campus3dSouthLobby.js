// South 2 entrance at the upper landing. All heights here are above
// the second-floor datum, not the workshop pavement.
import { objectFrame } from "./campus3dJoinery.js";
import { storeAngle } from "./campus3dSouthStorePlan.js";
import { storeColor,SHOP_PANE } from "./campus3dSouthStoreMaterials.js";
import { landingDoor } from "./campus3dSouthApproachPlan.js";

const paint=v=>storeColor(v,126),metal=v=>storeColor(v,125);
const tile=storeColor(0xd8d1ba,124),alloy=metal(0xa5a299),satin=metal(0xc7c6bc),grey=metal(0x78756d);
const rubber=paint(0x3d3b39),flax=paint(0xc9c4ad),cream=paint(0xede8d6),paper=paint(0xf5f2e7);
const lamp=paint(0xfffffc),pane=storeColor(0xaec1c5,SHOP_PANE);
const frame=(mesh,z)=>objectFrame(mesh,z,[0,0],storeAngle);

// Original upper transom and five lights remain in the host. The
// narrow running tiles below them stand proud of the coarser backing.
export function landingTile(m,z){
  const G=frame(m,z);
  G.box(88.825,93.785,-170.129,-170.118,4.662,8.712,tile);
}

// s2ent2-3.jpg. The two fixed lights are each divided at door-head
// height. A sign on the right-hand pane stays in place when the doors open.
export function landingScreen(m,glassy,g0,addDoor){
  const G=frame(m,g0+5.05),V=frame(glassy,g0+5.05);
  const {mid,half,face:y,left:l,right:r,head:h}=landingDoor;
  const a=mid-half,b=mid+half;
  G.box(l-.198,l,-170.22,-168.993,.004,2.566,tile);
  G.box(l-.01,l+.009,-169.012,-168.987,.008,2.563,satin);
  G.box(l+.002,l+.022,-169.497,-169.42,1.104,1.267,grey);
  for(const [u,v] of [[l,l+.054],[a-.064,a],[b,b+.064],[r-.05,r]]){
    G.box(u,v,y-.069,y+.038,.007,2.556,alloy);
    G.box(u,v,y+.038,y+.041,.017,2.54,satin);
    G.box(u-.005,u+.004,y-.012,y+.014,.036,2.518,rubber);
  }
  G.box(l,r,y-.069,y+.038,2.52,2.56,satin);
  G.box(l,r,y-.067,y+.042,h,h+.083,alloy);
  G.box(a,b,y-.053,y+.033,h-.004,h+.003,rubber);
  G.box(a,b,y-.142,y+.16,.004,.016,satin);
  for(const [u,v] of [[l+.054,a-.064],[b+.064,r-.05]]){
    G.box(u,v,y-.064,y+.032,.004,.087,satin);
    G.box(u,v,y-.014,y+.015,.087,.094,rubber);
    V.plane(u,v,y,.094,h,pane);
  }
  for(const [u,v] of [[l+.054,a-.064],[a,b],[b+.064,r-.05]])V.plane(u,v,y,h+.083,2.524,pane);
  // The working pair share the same axis and throat as the collision wall.
  addDoor({kind:"swing",motif:"s2Entrance",a:G.xy(a,y),b:G.xy(b,y),
    n:G.world([0,-1,0]).slice(0,2),off:0,z0:G.z0+.023,z1:G.z0+h-.004});
  const x=a-.205;
  G.box(x-.083,x+.083,y+.009,y+.014,1.279,1.464,paper);
  G.box(x-.078,x+.078,y+.014,y+.017,1.312,1.459,paint(0xbc2e26));
  for(const k of [-1,1])G.tube([x+.037*k,y+.02,1.403],[x,y+.02,1.354],.022,paper,null,7);
  G.box(mid-.071,mid+.072,y-.014,y+.009,2.366,2.52,cream);

  // Full-width drain at the change from the landing to the threshold.
  G.box(85.49,88.585,-169.149,-169.013,.004,.008,grey);
  G.box(85.51,88.574,-169.138,-169.022,.008,.009,paint(0x474540));
  for(let i=0;i<123;i++){
    const x=85.516+i*.025;
    G.box(x,x+.009,-169.138,-169.022,.009,.012,satin);
  }
  G.box(85.393,88.497,-169.082,-169.076,.011,.013,alloy);
}

export function landingHall(m,z){
  const G=frame(m,z);
  // Keep the existing corridor, room doors, stair well and ceiling
  // fixtures. This lining only extends to the first corridor junction.
  G.box(83.321,92.294,-177.875,-170.403,.002,.005,storeColor(0xc8c2ab,124));
  for(const [x,y] of [[86.224,-171.456],[87.997,-171.456],[86.224,-173.481],[87.997,-173.481]]){
    G.turn(x,y,[[2.589,.117],[2.611,.122,grey],[2.665,.122,cream]],14);
    G.tube([x,y,2.591],[x,y,2.582],.097,lamp,lamp,14);
  }
  G.box(85.384,88.55,-174.303,-170.296,2.608,2.702,paint(0xe1dfce));
  G.box(85.389,88.55,-170.32,-170.282,2.509,2.706,cream);
  G.box(85.369,85.501,-174.332,-170.275,0,2.612,tile);
  G.box(85.5,85.514,-174.323,-170.288,.008,.084,grey);
  for(const [x,n] of [[83.37,87.924],[90.487,92.312]])
    G.box(x,n,-177.901,-177.868,.008,.085,grey);
}

export function landingItem(m,it,z){
  const [l,r,a,b]=it.landingPose,G=frame(m,z);
  if(it.landingPart==="mat"){
    G.box(l,r,a,b,.004,.009,paint(0x343233));
  }else if(it.landingPart==="rack"){
    G.box(l,r,a,b,.036,.932,flax);
    for(let i=0;i<4;i++)G.box(l+.028,r-.028,b,b+.006,.127+i*.21,.296+i*.21,paint(0x686358));
    G.box(l-.012,r+.012,a,b+.021,.928,.949,cream);
  }else{
    // Cabinet faces and openings visible through the right leaf.
    for(let i=0;i<4;i++){
      const y=b-i*(b-a)/4,t=y-(b-a)/4+.008;
      G.box(l,r-.021,t+.013,y-.013,.025,.082,grey);
      G.box(l,r,t,y,.079,1.08,i<2?cream:flax);
      G.box(l-.008,r+.019,t,y,1.069,1.109,cream);
      G.tube([r,(t+y)/2,.809],[r+.012,(t+y)/2,.809],.083,grey,grey,14);
      G.tube([r+.012,(t+y)/2,.809],[r+.018,(t+y)/2,.809],.07,rubber,rubber,14);
      G.box(r+.001,r+.004,y-.184,y-.082,.934,1.033,paint([0xa73832,0x276365,0x407094,0x74786f][i]));
    }
  }
}
