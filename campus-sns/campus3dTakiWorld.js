// The shallow, Pacific-centred relief and the adjoining lettering.
// Sheet colours, relative elevations and overall proportions follow
// IMG_1462, 209.89–213.4. Only the outline comes from Natural Earth.
import earcut from "earcut";
import { veneers } from "./campus3dTakiInlay.js";
import { BOARD, LCD, paint } from "./campus3dTakiSpace.js";
import { steel, black, rubber, white } from "./campus3dTakiJoinery.js";
import { lettering } from "./campus3dTakiLetters.js";
import { printPanel } from "./campus3dTakiPrints.js";
import { leaflets } from "./campus3dTakiBooks.js";

const pi=Math.PI;
const fascia=paint(0xe8cd95,BOARD),rim=paint(0xceac76,BOARD),edge=paint(0x98703e,BOARD);
const scan=paint(0x18171b,LCD),casing=paint(0x1c1c1e),shadow=paint(0x5b4b3e);
const carving=[0x493930,0x594431,0x735439,0x93744d,0xb49262,0xd0ad78,0xe2cb98].map(v=>paint(v,BOARD));
const letter=paint(0x726963),laser=paint(0x493728,BOARD),grain=paint(0x4f3828,BOARD);
const ticks=paint(0x68564a),steelBack=paint(0xafaca7),red=paint(0xcd4a39);

// Cache the triangulations across walkthroughs and the basement cutaway.
let cut;
function panels(){
  if(cut)return cut;
  cut=veneers.map(([tone,...loop],i)=>{
    const p=[];
    // Leave the narrow water gap between Alaska and eastern Siberia.
    const east=loop[0]>=720 && loop.every((v,j)=>j%2 || v>=720);
    const shift=east?.017:0;
    for(let j=0;j<loop.length;j+=2)p.push([(loop[j]-646)*.001481+shift,(loop[j+1]-53)*.002086]);
    return {p,tri:earcut(p.flat(),null,2),tone,d:.0135+.003*((i*17+tone*13)%5)};
  });
  return cut;
}
function inlay(g){
  const n=g.world([0,-1,0]);
  for(const {p,tri,tone,d} of panels()){
    const top=p.map(([x,y])=>g.pt([x,-d,y]));
    for(const k of tri)g.m.vert(...top[k],n,carving[tone]);
    for(let j=0;j<p.length;j++){
      const [x,z]=p[j],[a,b]=p[(j+1)%p.length];
      const r=Math.hypot(a-x,b-z);
      if(r<.0001)continue;
      g.face([x,-d,z],[a,-d,b],[a,.001,b],[x,.001,z],
        [(b-z)/r,0,(x-a)/r],carving[Math.max(0,tone-2)]);
    }
  }
  for(const [text,lon,lat,w] of [
    ["CHINA",104,35,.061],["MONGOLIA",104,46.6,.071],["AUSTRALIA",134,-25,.064],
    ["BRAZIL",307,-10,.061],["CANADA",251,58,.074],["GREENLAND",318,72,.061],
    ["RUSSIA",114,63,.09]
  ]){
    lettering(g.at((lon*4-646)*.001481+(lon>=180?.017:0),-.0264,(lat*4-53)*.002086),text,w,.011,laser,.00136);
  }
}

function sunburst(g,clocks){
  const r=.164;
  for(let j=0;j<12;j++){
    const a=j*pi/6,x=Math.sin(a),z=Math.cos(a);
    g.tube([x*.018,-.023,z*.018],[x*r,-.023,z*r],.0048,ticks,grain,5);
    g.tube([x*.054,-.024,z*.054],[x*.127,-.024,z*.127],.007,ticks,ticks,5);
  }
  g.tube([0,-.001,0],[0,-.04,0],.039,rim,ticks,14);
  g.tube([0,-.039,0],[0,-.062,0],.009,steel,grain,9);
  // A minute tick already drives the numerical clock upstairs.
  if(clocks)clocks.push({analog:true,o:g.xy(0,0),u:g.world([1,0,0]).slice(0,2),
    n:g.world([0,-1,0]).slice(0,2),z0:g.z0,w:2*r,h:2*r,d:.042});
}

export function globalWall(M,base,clocks){
  const g=base.at(26.845,47.467,0,-pi/2);
  g.box(-4.248,7.139,-.009,.005,0,.057,steelBack);
  inlay(g.at(2.589,0,1.784));
  sunburst(g.at(.024,0,2.664),clocks);
  for(const [name,x,z,w] of [
    ["< GLOBAL LOUNGE",4.647,1.668,1.031],
    ["CAREER INFORMATION ROOM >",5.212,1.559,1.512],
    ["CAREER ADVISER ROOM >",5.359,1.449,1.225]
  ])lettering(g.at(x,-.004,z),name,w,.079,letter,.0053);
  g.box(6.477,6.881,-.027,.004,1.297,2.016,steel);
  g.plane(6.489,6.869,-.029,1.31,2.004,white);
  printPanel(M,g,"floors",6.51,6.846,-.031,1.337,1.983);
  // Plain aluminium notices fixed to the plaster. 1462, 211.20 s.
  for(const [x,z] of [[-.244,1.013],[.961,1.37]]){
    g.plane(x,x+.232,-.004,z-.033,z+.036,white);
    for(let i=0;i<4;i++)g.plane(x+.058,x+.218-(i%3)*.019,-.006,z+.02-.012*i,z+.0225-.012*i,steel);
    g.tube([x+.032,-.006,z],[x+.032,-.009,z],.022,black,red,9);
  }
}

function loungeTV(g,h){
  g.box(-.226,.226,.013,.068,.251,h-.251,black);
  g.box(-.712,.712,-.043,.017,.051,h-.051,casing);
  g.box(-.865,.865,-.062,-.035,0,h,casing);
  g.plane(-.858,.858,-.064,.009,h-.007,scan);
  g.box(-.032,.032,-.062,-.036,-.006,.007,rubber);
  g.plane(.015,.018,-.063,-.004,-.001,red);
}

function leafletShelf(g,h,it,M){
  const w=.693;
  g.box(-w+.032,w-.032,-.149,.154,0,.055,edge);
  g.box(-w,w,-.193,.193,.051,.287,rim);
  for(const x of [-w,.003])g.box(x,x+w-.004,-.197,-.19,.058,.284,fascia);
  g.box(-w,w,-.198,.19,.287,.309,fascia);
  g.box(-w,w,.171,.19,.29,h,fascia);
  for(const x of [-w,w-.021]){
    g.face([x,-.192,.292],[x,.191,.292],[x,.191,h],[x,-.192,.358],[-1,0,0],rim);
    g.face([x+.021,-.192,.292],[x+.021,.191,.292],[x+.021,.191,h],[x+.021,-.192,.358],[1,0,0],rim);
    g.face([x,-.192,.358],[x+.021,-.192,.358],[x+.021,.191,h],[x,.191,h],[0,-.806,.591],fascia);
  }
  const papers=[...leaflets,"design","botany","code","frontend","science","listing"];
  for(let k=0;k<2;k++){
    const z=.309+k*.19,y=-.121+k*.151;
    g.box(-w+.017,w-.017,y+.086,y+.114,z-.028,z+.273,rim);
    g.box(-w+.017,w-.017,y-.024,y+.105,z-.008,z+.011,fascia);
    for(let j=0;j<7;j++){
      const x=-.564+j*.187,t=.27+.017*((k+3*j)%5),p=g.at(x,y,z);
      p.box(-.09,.089,.024,.094,.011,t,white);
      printPanel(M,p,papers[(j+7*k)%papers.length],-.09,.089,.021,.012,t-.001);
    }
    g.box(-w+.019,w-.019,y-.013,y+.003,z+.061,z+.083,fascia);
  }
}

export const worldFittings={loungeTV,leafletShelf};
