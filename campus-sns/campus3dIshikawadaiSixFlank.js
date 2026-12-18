// East and west walls. Window and door positions, counts and louvre bays
// come from the original survey. i6.jpg supplies the finish at the NW end.
import { toXY } from "./campusCoordinates.js";
import { tintBy } from "./campus3dEnvelope.js";
import { SIX_FLANK } from "./campus3dIshikawadaiGlazing.js";
import { WHITE_METAL } from "./campus3dSunMaterials.js";

export function sixSide(w){
  if(!w.coords || w.coords.length!==2 || w.glazing || w.frame || w.pull || w.grille || w.shutter ||
    w.arch || w.pocket || w.rows || w.top2 || w.sash)return false;
  // Keep the light court at the centre and the gable on the standard path.
  if(!w.coords.every(ll=>{
    const [x,y]=toXY(ll);
    const s=.993964*(x-41.1092)-.109706*(y+422.4421);
    return Math.abs(s)<.024 || Math.abs(36.1-s)<.024;
  }))return false;
  if(w.kind==="glass" && w.panes===2 && w.recess===.15 && w.sill===.04 &&
    [7.2,11.2,15.2].includes(w.bottom))return true;
  if(w.kind==="glassdoor" && w.panes===4 && [6.32,10.32,14.32].includes(w.bottom))return true;
  if(w.kind==="grille" && w.bottom===2.9 && w.top===4.9 && w.louver===.12)return true;
  return w.kind==="door" && w.bottom===.4 && w.top===2.8 && !w.panes;
}

export function sixFlank(mesh,w,F,g,S,look){
  const {band,face,length:L}=F;
  const b=w.bottom,t=w.top;
  const sash=S.color(0x797573,WHITE_METAL),edge=S.color(0xa89f93,WHITE_METAL);
  if(w.kind==="grille"){
    // Pale louvres over the inset service openings. Counts of individual
    // blades and of the four hinge plates on each pair below are estimates.
    face(0,L,b,t,.009,S.shadow);
    const fin=S.color(0x999a92,WHITE_METAL);
    for(let i=0;i<18;i++){
      const h=b+.058+i*.105;
      F.lip(.021,L-.021,h,h+.093,.104,.016,fin);
    }
    for(let j=0;j<=4;j++){
      const x=.037+j*(L-.074)*.25;
      band(x-.033,x+.033,b,t,.018,.132,j%2?edge:S.rim,false);
    }
    band(0,L,b,b+.078,.018,.165,tintBy(edge,.872),false);
    band(0,L,t-.068,t,.018,.14,edge,false);
    return;
  }
  if(w.kind==="door"){
    face(0,L,b,t,.009,S.dark);
    for(const side of [-1,1]){
      const x=L*.5+side*.104;
      const low=side<0?.054:L*.5+.014,high=side<0?L*.5-.014:L-.054;
      face(low,high,b+.018,t-.041,.026,tintBy(S.concrete,.738),S.concrete);
      band(low,high,b+.025,b+.158,.025,.032,S.trim,false);
      band(x-.019,x+.019,b+.826,b+1.154,.033,.108,sash);
      for(const h of [b+.281,t-.371]){
        const y=side<0?.067:L-.067;
        band(y-.023,y+.023,h,h+.104,.024,.057,sash,false);
      }
    }
    return;
  }
  const depth=.019-(w.recess||0);
  const {pt}=F;
  const pane=S.color(0x58636b,SIX_FLANK);
  if(look.veil)look.veil.quad([pt(0,depth,b),pt(L,depth,b),pt(L,depth,t),pt(0,depth,t)],F.n,pane);
  else face(0,L,b,t,depth,S.glass,S.pale);
  for(let i=0;i<=w.panes;i++){
    const x=.027+(L-.054)*i/w.panes;
    band(x-.028,x+.028,b,t,depth-.01,depth+.069,sash,false);
    face(x+.004,x+.019,b,t,depth+.074,edge);
  }
  band(0,L,b,b+.051,depth-.012,depth+.12,sash,false);
  band(0,L,t-.063,t,depth-.012,depth+.069,sash,false);
  if(w.kind==="glassdoor")band(.019,L-.019,b+.956,b+1.004,depth+.045,depth+.079,sash,false);
  else band(-.04,L+.047,b-.041,b,depth+.01,.102,edge,false);
}
