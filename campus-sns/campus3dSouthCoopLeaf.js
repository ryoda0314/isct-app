// IMG_0728 9.605 and 12.840 s. Three hinges are visible on the
// southern leaf and the levers meet in the middle. The paper is
// attached to the moving glazing, so it rotates with the handle.
import {CIRCLE_PANE} from "./campus3dSouthCircleGlass.js";
import {textCells} from "./campus3dSignText.js";

const paint=v=>[(v>>16)/255,((v>>8)&255)/255,(v&255)/255,.5];
const aluminium=paint(0xc1bdb9),edge=paint(0xdddbd4),liner=paint(0x5b5654);
const nickel=paint(0x817a74),shadow=paint(0x393532),shine=paint(0xe0dacf);
const paper=paint(0xd5cdb8),annex=paint(0xb3aba0),red=paint(0x874237);
const ink=paint(0x252521),dark=paint(0x151922),pale=paint(0xe5daa7),rim=paint(0xa3b9c5);

function notices(face,x){
  const mark=(u,v,w,h,d,c)=>face(x+u,x+u+w,v,v+h,-d,c);
  const lines=(a,z,w,k,h,d,c)=>{
    for(let i=0;i<k;i++){
      const v=z-i*h,r=w*(i===k-1?.61:1);
      mark(a,v,r*.36,.34*h,d,c);
      mark(a+r*.41,v,r*(i%3===1?.34:.53),.34*h,d,c);
    }
  };
  // Paired calendars, a second red-topped sheet and a dark notice in
  // front of it. Retain their paper sizes, not old opening times.
  mark(.015,1.423,.604,.431,-.003,paper);
  mark(.072,.711,.536,.677,-.003,annex);
  mark(.035,1.782,.566,.033,-.005,annex);
  mark(.111,1.269,.466,.04,-.005,paper);
  mark(.015,1.423,.604,.431,.005,red);
  for(let i=0;i<2;i++){
    const a=.036+i*.289;
    mark(a,1.475,.271,.354,.007,paper);
    mark(a,1.716,.271,.113,.009,ink);
    lines(a+.013,1.8,.246,3,.033,.011,pale);
    for(let row=0;row<4;row++){
      mark(a+.008,1.482+row*.055,.254,.008,.01,annex);
      for(let j=0;j<3;j++)mark(a+.017+.081*j,1.499+row*.055,
        .038+.011*((j+2*row)%3),.021,.012,j===0?red:ink);
    }
  }
  mark(.072,.711,.536,.677,.006,liner);
  mark(.081,.723,.517,.65,.008,paper);
  mark(.084,1.268,.512,.103,.009,red);
  const glyph=textCells("共済ボード",.042,{b:600});
  if(glyph?.w)for(const [a,b,w,h] of glyph.rects)
    mark(.11+a*.27/glyph.w,1.295+b,w*.27/glyph.w,h,.011,paper);
  mark(.424,1.306,.13,.039,.011,annex);
  lines(.109,1.205,.468,10,.042,.011,nickel);
  mark(-.065,.903,.396,.269,.034,rim);
  mark(-.057,.91,.38,.255,.036,dark);
  lines(-.046,1.126,.357,2,.039,.037,paper);
  lines(-.039,1.04,.341,3,.038,.038,pale);
}

export function coopLeaf(solid,glass,point,beam,normal,a,b,z,h,L){
  const left=(a+b)<L,l=a+.073,r=b-.073;
  const pane=(u,v,p,q,d,c)=>solid.quad([[point(u,d),z+p],[point(v,d),z+p],
    [point(v,d),z+q],[point(u,d),z+q]],normal.map(n=>n*Math.sign(d)).concat(0),c);
  const band=(s,t,p,q)=>beam(s,t,p,q,0,.046,aluminium);
  band(a,l,z,h);
  band(r,b,z,h);
  band(l,r,z,z+.1);
  band(l,r,h-.118,h);
  for(const t of [l,r])beam(t-.005,t+.005,z+.095,h-.114,0,.026,liner);
  for(const t of [z+.098,h-.117])beam(l,r,t-.004,t+.004,0,.026,nickel);
  pane(a+.004,a+.011,.005,h-z-.005,-.024,edge);
  pane(b-.013,b-.005,.005,h-z-.005,-.024,edge);
  glass.quad([[point(l,0),z+.101],[point(r,0),z+.101],
    [point(r,0),h-.115],[point(l,0),h-.115]],[...normal,0],[.232,.223,.181,.5]);
  const u=left?b-.042:a+.04;
  const hinge=left?a:b;
  for(const v of [.174,1.038,1.772]){
    beam(hinge-.012,hinge+.012,z+v,z+v+.101,-.029,.03,nickel);
    beam(hinge-.005,hinge+.005,z+v+.006,z+v+.091,-.045,.003,shine);
  }
  for(const sign of [-1,1]){
    beam(u-.019,u+.019,z+.933,z+.973,.035*sign,.036,nickel);
    beam(u-.012,u+.012,z+.938,z+.965,.062*sign,.034,shadow);
    const p=left?u-.137:u-.012;
    beam(p,p+.149,z+.941,z+.96,.078*sign,.019,nickel);
    beam(p,p+.149,z+.956,z+.963,.087*sign,.008,shine);
  }
  if(left){
    beam(u-.019,u+.019,z+1.012,z+1.056,-.026,.012,nickel);
    pane(u-.008,u+.007,1.031,1.037,-.034,shadow);
    pane(u-.033,u+.032,1.071,1.221,-.024,red);
    for(let i=0;i<4;i++)pane(u-.021,u+.024,1.092+i*.03,1.104+i*.03,-.026,edge);
    notices(pane,l);
  }
}

// Rear store room. The tall vision slits are clear glass right through
// the door. The right leaf carries the lever and the vertical lock.
export function serviceLeaf(glass,point,beam,normal,a,b,z,h,L){
  const under=z+.19,top=z+1.772,x=(a+b)/2;
  const l=x-.097,r=x+.097;
  const skin=paint(0xcbd0d6),trim=paint(0xe1e2e4);
  const slab=(p,q,u,v)=>beam(p,q,u,v,0,.046,skin);
  slab(a,l-.005,z,h);
  slab(r+.005,b,z,h);
  slab(l-.005,r+.005,z,under-.006);
  slab(l-.005,r+.005,top+.006,h);
  for(const t of [l-.005,r])beam(t,t+.005,under-.006,top+.006,0,.041,nickel);
  for(const v of [under-.006,top])beam(l,r,v,v+.006,0,.041,liner);
  for(const t of [l-.013,r+.005])beam(t,t+.008,under-.011,top+.011,0,.052,trim);
  glass.quad([[point(l,0),under],[point(r,0),under],[point(r,0),top],
    [point(l,0),top]],[...normal,0],CIRCLE_PANE);
  const hinge=x<L/2?a:b;
  for(const t of [.109,.96,1.749]){
    beam(hinge-.014,hinge+.014,z+t,z+t+.119,-.034,.03,nickel);
    beam(hinge-.011,hinge-.003,z+t+.006,z+t+.113,-.05,.004,shine);
  }
  if(x<L/2)return;
  beam(a+.017,a+.047,z+1.056,z+1.173,-.029,.021,ink);
  for(const s of [-1,1]){
    beam(a+.026,a+.063,z+.942,z+.986,.034*s,.038,shine);
    beam(a+.032,a+.056,z+.954,z+.972,.059*s,.035,shadow);
    beam(a+.032,a+.183,z+.952,z+.973,.079*s,.019,nickel);
    beam(a+.039,a+.181,z+.967,z+.976,.085*s,.008,edge);
    beam(a+.022,a+.045,z+1.009,z+1.035,.033*s,.017,nickel);
  }
}
