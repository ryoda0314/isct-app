// White metal windows with offset sliding sashes, a pair of hinged
// leaves with a split transom, and an overhanging folded metal cap.
// Horizontal positions on the facade are t, increasing towards north.
import {objectFrame} from "./campus3dJoinery.js";
import {storeAngle} from "./campus3dSouthStorePlan.js";
import {storeColor} from "./campus3dSouthStoreMaterials.js";
import {coop,coopBays} from "./campus3dSouthCoopPlan.js";

const paint=v=>storeColor(v,126),alloy=v=>storeColor(v,125);
const brick=storeColor(0xa35035,123),soldier=storeColor(0xbb7051,123);
const edge=paint(0x47443e),white=paint(0xe8e6e1),cream=paint(0xdcd9d4);
const nickel=alloy(0xd4d3cf),frame=alloy(0xe5e4e2),seal=paint(0x544f4a);
const pewter=alloy(0x989693),alu=alloy(0xb3afad),rim=paint(0x7e7772);
const axis=(m,g)=>objectFrame(m,g+.09,[0,0],storeAngle);
const front=(m,g)=>axis(m,g).at(coop.edge,0,0,Math.PI/2);
const {mid,top,sill,edge:x,south,north}=coop;
const base=coop.brick;
const glass=(real,light)=>storeColor(real?(light?0x857567:0x211f1e):(light?0xfdb365:0xf01717),108);

function windowSash(G,V,l,r,n,real){
  const m=(l+r)*.5;
  G.box(l,r,-.034,.193,sill-.071,sill-.002,soldier);
  G.box(l+.006,r-.006,-.013,.174,sill-.009,sill+.013,alu);
  G.box(l,r,.016,.181,top-.017,top+.001,seal);
  for(const v of [l,r-.029])G.box(v,v+.029,.019,.158,sill,top,pewter);
  for(const q of [sill+.018,top-.039])G.box(l,r,.012,.145,q,q+.019,nickel);
  // South leaf slides past the outside of the northern one. The
  // strip in front of the two meeting stiles is the insect screen.
  for(const [a,b,d] of [[l+.032,m+.018,.036],[m-.019,r-.02,.092]]){
    const h=sill+.032,w=top-.026;
    for(const v of [a,b-.037])G.box(v,v+.037,d,d+.036,h,w,frame);
    G.box(a+.035,b-.036,d,d+.036,h,h+.064,frame);
    G.box(a+.035,b-.036,d,d+.036,w-.042,w,frame);
    G.box(a+.025,b-.023,d+.011,d+.025,h+.055,h+.067,edge);
    V.plane(a+.03,b-.032,d+.021,h+.059,w-.037,glass(real,n));
  }
  G.box(m-.008,m+.006,.027,.036,sill+.032,top-.034,pewter);
  G.box(m-.024,m+.029,.122,.144,1.341,1.417,alu);
  G.box(m-.082,m+.025,.14,.158,1.373,1.389,nickel);
  if(n)for(const t of [l+.245,m+.248]){
    G.box(t-.018,t+.019,.151,.179,sill+.134,top-.039,alu);
    G.box(t-.018,t-.012,.146,.152,sill+.134,top-.039,frame);
  }
}

function entrance(G,V,l,r,real,add){
  G.box(l,r,-.021,.287,-.018,.01,pewter);
  G.box(l,r,-.016,.154,.009,.016,frame);
  for(const v of [l,r-.047])G.box(v,v+.047,.026,.18,0,top,frame);
  G.box(l,r,.029,.18,top-.044,top,alu);
  G.box(l,r,.024,.156,2.079,2.162,nickel);
  G.box(l,r,.023,.04,2.141,2.154,edge);
  G.box(l,r,.033,.072,2.069,2.082,seal);
  G.box(mid-.031,mid+.029,.041,.149,2.159,top-.034,frame);
  for(const [a,b] of [[l+.046,mid-.025],[mid+.024,r-.046]])
    V.plane(a,b,.08,2.152,top-.037,glass(real,true));

  const a=l+.037,b=r-.037;
  add({a:G.xy(a,x-coop.x),b:G.xy(b,x-coop.x),
    n:G.world([0,1,0]).slice(0,2),off:0,width:b-a,split:.5,kind:"room",motif:"coopPair",
    z0:G.z0+.019,z1:G.z0+2.068,glazed:true});

  G.box(mid-.335,mid+.338,-.06,.014,2.613,2.745,pewter);
  G.box(mid-.323,mid+.322,-.069,-.06,2.629,2.733,white);
  for(const t of [mid-.316,mid+.317])
    G.tube([t,-.065,2.691],[t,-.073,2.691],.007,pewter,seal,6);
  // Two dark cylindrical covers on plates, above the white band.
  for(const t of [mid-.378,mid+.378]){
    G.box(t-.064,t+.064,.008,.115,2.883,3.072,rim);
    G.turn(t,-.015,[[2.897,.08],[3.021,.081,edge],[3.059,.069,seal],
      [3.085,.039,seal],[3.09,.006,rim]],12,rim);
    G.tube([t,-.015,2.912],[t,-.015,2.884],.069,seal,edge,12);
    G.tube([t,-.015,2.891],[t,-.015,2.879],.052,edge,paint(0xf3ebcd),10);
  }
}

export function coopFacade(m,g,look,add){
  const G=front(m,g),real=!!look.pane,V=real?front(look.glassy,g):G;
  const thickness=x-coop.inner+.002;
  let past=south;
  for(const [a,b,h] of coopBays){
    G.box(past,a,0,thickness,-.366,base,brick);
    if(h>0)G.box(a,b,0,thickness,-.366,h-.067,brick);
    G.box(a,b,0,thickness,top,top+.113,soldier);
    G.box(a,b,0,thickness,top+.113,base,brick);
    if(h>0)windowSash(G,V,a,b,a>mid,real);
    else entrance(G,V,a,b,real,add);
    past=b;
  }
  G.box(past,north,0,thickness,-.366,base,brick);
  // The return between the photo booth and the first piloti window.
  G.box(south,-130.796,thickness,1.37,-.364,base,brick);
  G.box(-118.554,north,thickness,1.368,-.29,base,brick);
  G.box(south-.023,north+.017,-.04,thickness+.05,base,base+.107,white);
  G.box(-130.811,-118.553,.108,thickness+.021,base+.106,3.701,white);
  for(const t of [-130.108,-126.584,-123.48,-119.605]){
    G.box(t-.005,t+.005,-.042,.003,base,base+.108,alu);
    G.box(t-.004,t+.004,.102,.112,base+.108,3.693,alu);
  }
  // Hooded outlet to the right of the north window.
  G.box(-119.944,-119.85,-.043,.016,.133,.241,alu);
  G.box(-119.936,-119.859,-.051,-.041,.161,.233,pewter);
  G.box(-119.941,-119.855,-.051,-.028,.124,.16,edge);
  if(!real)G.box(mid-.86,mid+.86,.207,.214,.014,top,paint(0x504a40));
}

export function coopCanopy(m,g){
  const F=axis(m,g),a=-130.807,b=-118.591;
  F.box(98.427,100.381,a,b,3.704,3.84,cream);
  F.box(100.374,100.411,a,b,3.704,3.843,white);
  F.box(100.401,100.42,a-.006,b+.005,3.835,3.857,pewter);
  F.box(100.37,100.413,a,b,3.701,3.715,alu);
  for(const t of [a+.065,b-.073])F.box(98.452,100.351,t,t+.013,3.695,3.705,rim);
  for(let i=1;i<8;i++){
    const s=a+i*(b-a)/8;
    F.box(100.411,100.416,s-.003,s+.003,3.705,3.836,pewter);
    if(i%2===0)F.box(98.44,100.413,s-.004,s+.004,3.701,3.707,alu);
  }
}

// IMG_0728.MOV 14.71, 15.24, 15.47, 15.76 s. One tall window
// and three smaller ones. The recessed components are approximate.
export function coopMeter(m,g){
  const G=axis(m,g).at(97.131,-133.716,0,Math.PI);
  const enamel=paint(0xd6d0be),shadow=paint(0x2d2b2c),black=paint(0x17191b);
  G.box(0,1.482,.044,.232,.426,2.208,enamel);
  G.box(.004,1.478,.021,.044,.411,2.197,shadow);
  for(const l of [.008,.746]){
    G.box(l,l+.73,.002,.022,1.803,2.202,enamel);
  }
  const cut=(l,a,b,holes)=>{
    G.box(l,a,.001,.022,.424,1.79,enamel);
    G.box(b,l+.73,.001,.022,.424,1.79,enamel);
    let start=.424;
    for(const [i,[low,high]] of holes.entries()){
      G.box(a,b,.001,.022,start,low,enamel);
      const h=high-low,w=b-a;
      const W=G.at(a,0,low);
      const arc=(i,inset)=>{
        const corner=Math.floor(i/4),r=.037;
        const angle=(corner+i%4/3)*Math.PI/2;
        return [(corner===0||corner===3?w-r:r)+(r-inset)*Math.cos(angle),-.003,
          (corner<2?h-r:r)+(r-inset)*Math.sin(angle)];
      };
      for(let k=0;k<16;k++){
        const j=(k+1)%16;
        W.face(arc(k,0),arc(j,0),arc(j,.018),arc(k,.018),[0,-1,0],black);
      }
      W.box(.026,w-.025,.012,.022,.029,h-.03,paint(0x434349));
      W.box(.053,w-.062,.006,.013,.063,h-.052,i===2?edge:pewter);
      for(let k=0;k<(i===2?2:3);k++){
        const z=h-.109-k*.026;
        W.plane(.084,w-.091,.005,z,z+.012,shadow);
      }
      W.plane(.061,.079,.002,.077,h-.041,alu);
      start=high;
    }
    G.box(a,b,.001,.022,start,1.79,enamel);
  };
  cut(.008,.194,.626,[[.949,1.585]]);
  cut(.746,.91,1.356,[[.478,.824],[.878,1.307],[1.354,1.72]]);
  for(const z of [1.111,1.933])for(const u of [.678,.806]){
    G.box(u-.017,u+.017,-.003,.004,z-.056,z+.059,rim);
    G.tube([u,-.017,z-.053],[u,-.017,z+.049],.01,nickel,alu,6);
  }
  G.tube([.408,.001,.888],[.408,-.023,.888],.032,alu,frame,8);
  G.plane(.288,.522,-.002,1.689,1.722,seal);
  G.box(-.398,1.903,.21,.233,.346,.36,rim);
}
