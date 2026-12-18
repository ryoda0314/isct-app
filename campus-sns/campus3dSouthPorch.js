// Shared details for the porches in the south block. Positional units are
// metres, +y goes into the building. Use the same diffuse response for
// the parapets, painted frames and leaves. A .5 alpha here would bake
// the noon colour into the night pass as if these surfaces emitted light.
import { storeColor } from "./campus3dSouthStoreMaterials.js";

export const color=v=>storeColor(v,126);
export const tiled=v=>storeColor(v,123),alloy=v=>storeColor(v,125);
export const enamel=v=>storeColor(v,126),glass=v=>storeColor(v,124);
export const snow=enamel(0xe9e7df),cream=enamel(0xd1cabe),steel=alloy(0xabaeae),
  nickel=alloy(0xcccbc4),gun=alloy(0x585857),rubber=enamel(0x322f2b),
  zinc=alloy(0x999a98),slate=enamel(0x474b52),navy=enamel(0x202e43),
  aqua=enamel(0x1761a9),scarlet=enamel(0xbc3926),lit=enamel(0xfff5d7);
export function label(G,s,x,y,h,c){
  const F=G.F,plane={P:(x,z,d)=>F.pt([x,-d,z]),N:F.world([0,-1,0]),U:F.world([1,0,0]),V:[0,0,1]};
  G.planeText(G.m,plane,s,x,y,h,{gap:h*.164,stroke:.131,d0:.005,d1:.005},c,c);
}
export function flat(F,a,b,c,d,z,col){
  F.face([a,c,z],[b,c,z],[b,d,z],[a,d,z],[0,0,1],col);
}
export function mat(F,a,b,c,d,z,col){
  F.box(a,b,c,d,z,z+.009,rubber);
  flat(F,a+.026,b-.026,c+.027,d-.027,z+.011,col);
}
export function ramp(F,x,u,y,h,k,rails=2){
  const n=Math.ceil(Math.abs(u-x)/1.724);
  for(let i=0;i<=n;i++){
    const p=x+(u-x)*i/n,z=h+(k-h)*i/n;
    F.tube([p,y,z-.064],[p,y,z+.842],.021,steel,null,6);
    F.tube([p,y,z+.015],[p,y,z+.036],.041,gun,zinc,6);
  }
  for(let i=0;i<rails;i++){
    const z=.836-i*.23;
    F.tube([x-.053,y,h+z],[u+.053,y,k+z],.023,nickel,steel,8);
  }
}
export function spots(F,a,b,y,z,n){
  for(let i=0;i<n;i++){
    const x=a+(b-a)*(i+.5)/n;
    F.tube([x,y,z+.012],[x,y,z-.012],.11,gun,rubber,10);
    F.tube([x,y,z-.011],[x,y,z-.015],.076,cream,lit,10);
  }
}
export function pylon(G,F,text,w=.358,h=1.55){
  const r=w/2;
  F.box(-r,r,-.12,.1,-.13,h,navy);
  F.box(-r,r,-.124,.1,.022,.11,gun);
  F.plane(-r,r,-.123,h-.16,h,slate);
  F.plane(-r,-r+.139,-.126,h-.16,h,aqua);
  label({...G,F:F.at(0,-.126)},text,-r+.059,h-.481,.114,snow);
  for(let i=0;i<3;i++)F.plane(-r+.049,r-.061,-.126,h-.579-i*.045,h-.569-i*.045,cream);
}
export function leaves(F,x,y,z,w,h,seed){
  // Crossed, upward-cupped leaves about a woody core, not camera facing.
  const count=19;
  for(let i=0;i<count;i++){
    const q=i*2.4+seed,a=Math.cos(q),b=Math.sin(q),dz=h*(.14+.68*(i%7)/7);
    const s=w*(.51+.44*Math.abs(a)),t=w*.233;
    const p=[x-b*t+a*s*.48,y+a*t+b*s*.48,z+dz+h*.117];
    const u=[x+b*t+a*s*.48,y-a*t+b*s*.48,z+dz+h*.14];
    F.face([x,y,z+dz-h*.175],u,[x+a*s,y+b*s,z+dz+h*.171],p,[a*.6,b*.6,.8],
      color([0x476736,0x304d22,0x768847,0x465729,0x355e3d][(i+seed)%5]));
  }
}
export function planter(F,x,y,h,i){
  F.turn(x,y,[[.013,.137,null],[h-.072,.185,enamel(i===1?0xc78659:0xb5734b)],
    [h-.063,.203,cream],[h,.205,enamel(0xc38860)]],10,rubber);
  leaves(F,x,y,h,.282,.418,i);
}
// Draw the reversible jamb one time. The pinch edge, lock and vision
// panel travel with the leaf through the app's ordinary room-door path.
export function sideDoor(G,F,w,h,hardware,split){
  const r=w/2;
  for(const x of [-r,r])F.box(x-.033,x+.033,-.066,.18,-.016,h,steel);
  F.box(-r,r,-.064,.178,h-.049,h+.029,steel);
  F.box(-r,r,-.067,.212,.005,.015,zinc);
  const width=w-.058;
  G.pushAutoDoor({kind:"room",hardware,split,n:F.world([0,-1,0]).slice(0,2),
    a:F.xy(width/2,.012),b:F.xy(-width/2,.012),width,off:0,z0:F.z0+.018,z1:F.z0+h-.051});
}

// The metal side doors at S1 and the laboratories have much smaller
// vision panels than a fully glazed airlock. Render the pane and both
// pull handles in door coordinates, including during the swing.
export function porchLeaf(glazing,point,beam,N,a,b,z,h,hardware,hinge){
  const slit=hardware==="s1North"||hardware==="s7Stair"||hardware==="s1Stair",right=hinge<=a;
  if(hardware==="s8Screen"){
    const x=right?b-.084:a+.084;
    beam(a,b,z+.083,h-.072,0,.046,glass(0x928f8b));
    for(const s of [a+.02,b-.02])beam(s-.02,s+.02,z,h,0,.057,steel);
    for(const u of [z+.082,h-.079])beam(a,b,u-.036,u+.036,0,.059,gun);
    beam(x-.023,x+.023,z+.952,z+1.172,.071,.072,nickel);
    return;
  }
  const col=slit?alloy(0xa1a4a5):enamel(0xdedfdc),gap=slit?.132:b-a-.184;
  const cx=slit?a+.233:(a+b)*.5,l=cx-gap*.5,r=cx+gap*.5;
  const high=h-(slit?.218:.158),low=z+(slit?1.07:1.14);
  const panel=(a,b,c,d)=>beam(a,b,c,d,0,.042,col);
  panel(a,l,z,h);panel(r,b,z,h);
  panel(l,r,z,low);panel(l,r,high,h);
  for(const x of [l,r])beam(x-.014,x+.014,low,high,0,.052,gun);
  for(const y of [low,high])beam(l-.014,r+.014,y-.014,y+.014,0,.052,gun);
  glazing.quad([[point(l,0),low],[point(r,0),low],[point(r,0),high],[point(l,0),high]],
    [...N,0],slit?[.056,.065,.082,.59]:[.118,.149,.156,.47]);
  const knob=right?b-.084:a+.084;
  for(const d of [-1,1]){
    beam(knob-.029,knob+.029,z+.876,z+1.012,.029*d,.019,zinc);
    beam(knob-.019,knob+.019,z+.898,z+.936,.049*d,.06,gun);
    beam(knob-.035,knob+.035,z+.88,z+.953,.082*d,.028,nickel);
  }
  beam(a,b,z+.006,z+.017,0,.045,slate);
}
export function track(F,a,b,lo,hi,height){
  const w=(lo+hi)/2,L=hi-lo;
  F.box(a,b,-.061,.038,height-.053,height+.013,steel);
  F.box(a,b,-.086,.079,2.214,2.396,zinc);
  F.box(a,b,-.087,.081,2.195,2.223,nickel);
  F.box(w-.154,w+.154,-.128,-.082,2.266,2.348,gun);
  F.plane(w-.111,w+.111,-.13,2.29,2.331,rubber);
  for(const [start,end] of [[a,lo],[hi,b]]){
    F.box(start,end,-.074,-.043,.009,.089,steel);
    F.box(start,end,-.059,-.048,1.005,1.022,nickel);
    for(const u of [start,end])F.box(u-.022,u+.022,-.066,.062,.002,2.22,nickel);
  }
  for(const x of [a,w-L*.5,w,w+L*.5,b])F.box(x-.017,x+.017,-.038,.034,2.395,height,zinc);
  F.box(lo-.062,hi+.062,-.122,.13,.012,.018,steel);
  for(const v of [-.078,-.05,.042])F.box(lo,hi,v,v+.012,.018,.021,gun);
}
export function aed(G,F){
  // Over the existing square collision item. Retain the original aisle.
  F.box(-.213,.213,-.207,.207,.001,1.165,snow);
  F.box(-.203,.203,-.215,-.204,.045,.092,gun);
  F.box(-.187,.187,-.229,-.2,.331,.878,rubber);
  F.box(-.122,.122,-.238,-.226,.36,.703,scarlet);
  F.box(-.209,.209,-.233,-.206,.965,1.158,scarlet);
  label({...G,F:F.at(0,-.233)},"AED",-.163,1.012,.098,snow);
}

