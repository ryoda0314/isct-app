// Circle Building 1. East elevation above the office and three
// gallery openings. Coordinates use the same floor as the stairs.
import {objectFrame} from "./campus3dJoinery.js";
import {storeAngle} from "./campus3dSouthStorePlan.js";
import {storeColor} from "./campus3dSouthStoreMaterials.js";
import {upperBay,railEdge} from "./campus3dSouthCoopPlan.js";

const paint=v=>storeColor(v,124),trim=v=>storeColor(v,125);
const skin=paint(0xe4e6e7),plaster=paint(0xd4d6d2),inside=paint(0x878a86);
const light=trim(0xc2c1bb),silver=trim(0x9b9c9e),rubber=trim(0x41423e);
const rail=trim(0x484948),steel=trim(0x707375),pipe=trim(0xb1b8ae);
const frame=(m,g)=>objectFrame(m,g+.09,[0,0],storeAngle);
const face=(m,g)=>frame(m,g).at(98.464,0,0,Math.PI/2);

export function circleUpper(m,look,g){
  const G=face(m,g),V=look.pane?face(look.glassy,g):G;
  const {l,r,b,t}=upperBay,mid=.5*(l+r);
  const south=-130.812,north=-118.539;
  G.box(south,l,0,.032,3.721,17.495,skin);
  G.box(r,north,0,.032,3.721,17.495,skin);
  G.box(south,north,.032,.181,16.406,17.49,plaster);
  let h=3.721;
  for(const z of [4,8,12]){
    const low=z+b,top=z+t;
    G.box(l,r,0,.032,h,low,skin);
    h=top;
    G.box(l-.052,r+.03,-.051,.184,low-.036,low+.007,silver);
    G.box(l,r,-.004,.146,top-.014,top+.007,rubber);
    for(const u of [l,r-.034])G.box(u,u+.034,.063,.191,low,top,silver);
    for(const v of [low+.007,top-.042])G.box(l,r,.055,.184,v,v+.029,light);
    for(const [a,e,d] of [[l+.029,mid+.017,.096],[mid-.017,r-.029,.056]]){
      for(const u of [a,e-.032])G.box(u,u+.032,d,d+.032,low+.026,top-.032,light);
      G.box(a,e,d,d+.033,low+.029,low+.086,light);
      G.box(a,e,d,d+.033,top-.064,top-.032,light);
      G.box(a,e,d+.009,d+.024,top-.074,top-.064,rubber);
      const glass=storeColor(look.pane?0x444a50:0xe2dbbe,108);
      V.plane(a+.027,e-.027,d+.021,low+.083,top-.061,glass);
    }
    G.box(l-.021,l+.013,.031,.119,low+.549,low+.636,silver);
    if(look.pane&&z===4){
      // White tube in the right pane, visible in 12.27 and 12.55 s.
      G.box(mid+.29,mid+.345,.716,1.844,z+2.888,z+2.934,trim(0xfffee5));
    }
  }
  G.box(l,r,0,.032,h,17.496,skin);
  G.box(south-.01,north+.013,-.039,.225,17.469,17.52,silver);
}

export function circleHead(m,level,g){
  const G=frame(m,g),z=level*4;
  const {start:a,end:b,pitch,first}=railEdge;
  const beam=level===4?15.194:z-1.016,top=level===4?17.495:z+.164;
  // Deep white return above the walkway by the booth. The drop at
  // the outside edge is greater than the thickness of the floor.
  G.box(97.555,98.464,a,b+.01,beam,top,skin);
  G.box(94.276,98.474,a,b,beam-.012,beam+.014,inside);
  // The suspended underside of the gallery extends back to the next
  // support. Carry the interior shade past the outside beam.
  G.box(94.276,97.627,-134.574,b+.036,beam+.009,z-.36,inside);
  G.box(94.276,97.543,-134.552,a,beam-.01,beam+.015,inside);
  G.box(98.45,98.464,-134.599,a,level===1?-.2:z-3.836,top,skin);
  if(level===4){
    G.box(97.545,98.453,-134.599,a,15.98,top,skin);
    G.box(98.22,98.502,-134.61,b,17.468,17.52,silver);
    return;
  }
  const ceiling=level===3?15.194:z+2.984;
  G.box(97.544,98.45,-134.599,a,z+.153,ceiling,plaster);
  G.box(97.552,98.452,a-.008,a+.012,z+.163,ceiling,plaster);
  G.box(98.247,98.501,a-.038,b,top-.019,top+.013,light);
  G.tube([97.684,a+.104,z+.113],[97.684,a+.104,ceiling],.058,pipe,null,10);
  for(const h of [z+.485,ceiling-.213]){
    G.tube([97.684,a+.104,h],[97.684,a+.104,h+.024],.066,silver,null,9);
    G.box(97.67,97.701,a-.011,a+.096,h,h+.023,silver);
  }
  const x=98.382,low=z+.238,high=z+1.439;
  // Returns on the south side at s=94.24..97.32 peak 1.25–1.5 m
  // above each slab. Spacing of this less visible side is inferred.
  const y=-134.447;
  G.box(94.184,97.576,y-.148,y+.14,z+.01,top,plaster);
  for(const h of [low,high]){
    const s=h===low?.014:.021;
    G.box(94.178,97.555,y-s,y+s,h-s,h+s,rail);
  }
  for(let i=0;i<=26;i++){
    const u=94.31+.121*i,post=i===0||i===8||i===18||i===26;
    const w=post?.023:.0085;
    G.box(u-w,u+w,y-w,y+w,post?top:low,high,post?rail:steel);
  }
  // In the front projection of 11.76 s the heavy uprights divide the
  // 23 equal intervals into 7 + 9 + 7. The returns at each end are shorter.
  for(const h of [low,high]){
    const w=h===low?.014:.021;
    G.box(x-w,x+w,a,b,h-w,h+w,rail);
  }
  for(let j=-1;j<=24;j++){
    const u=j<0?a+.036:j===24?b-.03:first+pitch*j;
    const post=j===0||j===7||j===16||j===23;
    const size=post?.023:.0085;
    G.box(x-size,x+size,u-size,u+size,post?top:low,high,post?rail:steel);
    if(post)G.box(x-.044,x+.044,u-.043,u+.043,top+.003,top+.024,rail);
  }
}
