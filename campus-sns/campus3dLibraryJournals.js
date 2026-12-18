// Use families of printed bindings, not a random cover on each run.
// 07:03–07:20 red cloth, 07:30 the mustard SME series beside white
// proceedings, 07:40–08:02 mainly ivory folders on the other side.
// These are colour and fullness observations, not a library inventory.
import { compactPlan } from "./campus3dLibraryCompact.js";
import { stacks as S } from "./campus3dLibraryGrid.js";
import { fixtureAxes } from "./campus3dLibraryDesks.js";
import { paint,readingGlass,SATIN } from "./campus3dLibraryFinish.js";
import { cardFace } from "./campus3dLibraryCatalogue.js";

const west=["coal","brown","burgundy","brown","burgundy","claret","claret","indigo","coal"];
function cloth(x,y) {
  if(y<13.4) {
    if(x>.67 && x<.82 && y>12.58 && y<12.69)return "directory";
    if(x<4.52){
      if(x>1.8 && y< -12.98)return "cream";
      const j=Math.max(0,Math.min(8,Math.round((y+14.18)/3.156)));
      return west[j];
    }
    if(x>5 && y> -13.43 && y< -10.35)return "mustard";
    if(x>5)return y> -4.6?"ivory":"cream";
  }
  const b=.90255*y-.43056*x;
  if(b<15.86 && x>9.25)return "claret";
  if(x>15.94 && y<31.14)return "sage";
  if(x>11 && y<30)return "ivory";
  return x<2?"cream":"stone";
}

// The fanned runs are much lower than the six-row parallel stacks.
// Floor/top endpoint pairs at 481.50, 483.20, 486.13, 488.97, 490.30,
// 494.03 and the return at 502.03 s give 1.45–1.52 m at 4 openings.
// Keep the original measured footprints. Consecutive bays are one side
// of a run, so a sparse end can have bound volumes on the return.
const fan=[
  [6.112,21.06,"stone",.694],[8.308,19.965,"folders",.653],
  [10.536,21.071,"burgundy",.879],[12.4,22.361,"jis",.919],
  [13.739,24.275,"stone",.695],[15.237,25.858,"empty",0],
  [16.976,27.124,"green",.541],[18.313,28.575,"green",.968],
  [19.677,29.84,"binder",.841],[21.138,30.65,"binder",.887],
  [22.597,31.449,"binder",.768],[23.379,33.761,"empty",0],
];

export function journalRuns(items,original) {
  if(original(items.filter(it=>it.kind==="stack"))!==3240273104)return items;
  return compactPlan(items.map(it=>{
    if(it.kind!=="stack" || it.style!=="journals")return it;
    const [x,y]=S.center(it),swatch=cloth(x,y);
    if(y>18){
      const run=fan.findIndex(([a,b])=>Math.hypot(x-a,y-b)<.015);
      if(run>=0){
        const [,,swatch,books]=fan[run];
        return {...it,swatch,books,run,rows:4,z1:1.483,tab:run===3?"jis":null};
      }
    }
    const front=y<13.5 && x>6.3 && x<8.9 && y< -13.68;
    const fill=swatch==="mustard"?.98:swatch==="ivory"?.878:swatch==="stone"?.692:.897;
    return {...it,swatch,books:fill,tab:front?"sme":null};
  }));
}

const shade=paint(0x918f88),panel=paint(0xdeddd6),rail=paint(0xb8b7b2);

const frame=paint(0xb9bcb8,SATIN),edge=paint(0xe0e6df,SATIN);
export function directoryCase(M,r,z0,z1) {
  const {g,w,d}=fixtureAxes(M.m,r,z0);
  const h=z1-z0,x=w*.5-.01,y=-d*.5-.008;
  // The directory map stays on the print surface. Light follows the
  // actual ceiling fittings through the clear cover as the visitor turns.
  M.glassy?.quad([[-x,y,.012],[x,y,.012],[x,y,h-.012],[-x,y,h-.012]].map(g.pt),
    g.world([0,-1,0]),readingGlass.plain);
  for(const sign of [-1,1]){
    const u=sign*(x+.005);
    g.box(u-.005,u+.005,y-.003,d*.5+.004,0,h,frame);
    g.box(u-.003,u+.003,y-.004,y-.002,.003,h-.003,edge);
    for(const v of [.285,1.406]){
      const x=sign*.166;
      g.box(x-.093,x+.093,d*.5-.007,d*.5+.084,v-.021,v+.021,frame);
      g.box(x-.012,x+.011,d*.5+.03,d*.5+.073,v-.045,v+.048,edge);
    }
  }
}

const divider=paint(0xc5c6c5),wire=paint(0x929695),nose=paint(0xf2f2ef);
function openShelves(g,w,d,h,run){
  const count=Math.round(w/.9),span=w/count,rise=(h-.115)/4;
  const side=d*.5;
  for(let row=0;row<=4;row++){
    const z=.09+rise*row;
    for(const s of [-1,1]){
      const t=s*side;
      g.box(-w*.5+.018,w*.5-.018,t-.003,t+.003,z-.015,z+.008,nose);
    }
  }
  for(let j=0;j<count;j++){
    const a=w*.5-span*j;
    const end=run===11 || run===5 || run===1 || ((run>=8||run===6) && j<3);
    if(!end)continue;
    for(let row=0;row<4;row++) {
      const z=.098+rise*row;
      // Two-sided movable book stops and wire loop hangers. Retain a
      // completely open view through the vacant rows (490 and 494 s).
      for(const s of [-1,1]){
        const x=a-span*(run===1?.955:s===-1?.219:.674);
        const t=g.at(x,0,z,s<0?Math.PI:0);
        t.box(-.006,.006,.016,side-.027,0,run===1?.284:.244,divider);
        t.box(-.006,.067,.026,side-.042,0,.003,nose);
      }
      for(let i=0;i<3;i++){
        const u=a-(.234+i*.257)*span;
        for(const x of [u-.019,u+.019])
          g.plane(x-.0018,x+.0018,0,z+.169,z+rise-.015,wire);
        g.plane(u-.02,u+.02,0,z+.166,z+.17,wire);
      }
    }
  }
}

export function journalEnds(M,it,r,z0,z1) {
  if(!it.swatch || r.length!==4)return;
  const {g,w,d}=fixtureAxes(M.m,r,z0);
  const [,y]=S.center(it);
  const low=it.run!=null;
  if(low)openShelves(g,w,d,z1-z0,it.run);
  for(const k of [-1,1]) {
    const end=g.at(k*w*.5,0,0,k*Math.PI/2);
    const y0=-.0013,x0=d*.5;
    end.plane(-x0+.004,x0-.004,y0,.031,z1-z0-.011,panel);
    end.plane(-x0,x0,y0-.001,.002,.032,shade);
    const station=S.local(end.xy(0,0));
    if(low){
      const labeled=station[0]>S.center(it)[0];
      if(!labeled || it.run===11)continue;
      const top=z1-z0-.015;
      if(it.tab==="jis")cardFace(M,end,"jis",-x0+.009,x0-.009,-.0039,top-.405,top);
      else {
        if(it.run!==5 && it.run!==6 && it.run!==9) {
          cardFace(M,end,"index",-x0+.009,-.005,-.0042,top-.419,top-.102);
          cardFace(M,end,"single",.005,x0-.009,-.0042,top-.419,top-.102);
        }
        for(const a of [-.205,.036]){
          end.plane(a,a+.085,-.003,top-.071,top-.067,shade);
          end.plane(a,a+.053,-.003,top-.079,top-.076,rail);
        }
      }
      continue;
    }
    const sme=it.tab==="sme"&&station[0]<7.1;
    if(!sme && y<13.5 && station[0]>-3.09 && station[0]<13.21 &&
       (station[0]<3.71 || station[0]>6.56))continue;
    // The station number sits just above two removable white cards.
    const hi=1.446,lo=1.099;
    end.plane(-x0+.004,x0-.004,-.003,lo-.009,lo,rail);
    if(sme)cardFace(M,end,"sme",-x0+.006,x0-.006,-.0043,lo,hi);
    else {
      cardFace(M,end,"index",-x0+.006,-.007,-.0043,lo,hi);
      cardFace(M,end,"single",.007,x0-.006,-.0043,lo,hi);
    }
  }
}
