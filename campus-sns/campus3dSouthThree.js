// South 3 exterior. The photo from the southeast shows individual
// V-braces returning to each storey, with an unobstructed entrance.
// Only the first bay on each side is visible at close range. Upper
// bracing repeats that pattern, following the laser shelf elevations.
import { eastApron } from "./campus3dSouthThreeApproach.js";
import { objectFrame } from "./campus3dJoinery.js";
import { storeAngle } from "./campus3dSouthStorePlan.js";
import { storeColor } from "./campus3dSouthStoreMaterials.js";
import { threeEdges,threeDoor,threeLanding,threeShelves,threeFrames } from "./campus3dSouthThreePlan.js";

const frame=(m,z)=>objectFrame(m,z,[0,0],storeAngle);
const stone=c=>storeColor(c,123),clay=c=>storeColor(c,124),metal=c=>storeColor(c,125),
  paint=c=>storeColor(c,126);
const aggregate=stone(0xd1cfc4),curb=stone(0xaaa89f);
const zinc=metal(0x909da6),gun=metal(0x596975);
const silver=metal(0xc9c6bf),stainless=metal(0xa6a69e),white=paint(0xe2dfd4);
const tile=clay(0xd3c7c1),seal=metal(0x474544);
const light=paint(0xfffdf7);
const {east,west,south,north}=threeEdges;
const {mid}=threeDoor;

function support(G,y){
  // Steel flanges, recessed webs and external joining plates.
  G.box(71.577,72.403,y-.024,y+.024,-.034,30.411,zinc);
  for(const x of [71.57,72.365])G.box(x,x+.035,y-.192,y+.192,-.034,30.427,zinc);
  for(let i=0;i<9;i++){
    const h=threeShelves[i];
    G.box(71.562,72.425,y-.203,y+.203,h-.403,h-.032,gun);
    G.box(72.42,72.445,y-.211,y+.211,h-.379,h-.047,zinc);
  }
  for(const z of [.562,2.61]){
    G.box(72.37,72.436,y-.199,y+.199,z-.16,z+.168,zinc);
    for(let i=-1;i<=1;i++)for(const off of [-.133,-.063,.063,.133]){
      G.tube([72.435,y+off,z+.099*i],[72.461,y+off,z+.099*i],.019,gun,zinc,6);
    }
  }
}

function reinforcing(G){
  const [a,b,l,r,u]=threeFrames;
  for(const y of threeFrames)support(G,y);
  for(const [start,end] of [[a,l],[r,u]]){
    G.box(71.465,72.395,start-.192,end+.192,-.47,.493,curb);
  }
  for(let j=0;j<9;j++){
    const z=threeShelves[j];
    const bottom=j?threeShelves[j-1]:.503;
    // Preserve the narrow ledges even where there is no diagonal steel.
    for(const [x1,x2] of [[east-.011,72.479],[53.639,west+.011]]){
      G.box(x1,x2,south+.096,north-.093,z-.149,z,aggregate);
      if(j<2){
        const x=x2>70?x2:x1;
        G.box(x-.016,x+.016,south+.091,north-.089,z-.032,z+.036,silver);
      }
    }
    for(const [p,q] of [[a,b],[b,l],[l,r],[r,u]]){
      const center=(p+q)*.5;
      G.box(71.68,72.344,p,q,z-.058,z+.012,zinc);
      G.box(71.871,71.935,p,q,z-.409,z-.058,zinc);
      G.box(71.68,72.341,p,q,z-.422,z-.389,zinc);
      if(!j && p===l)continue;
      G.box(71.674,72.3,center-.44,center+.44,bottom,bottom+.39,zinc);
      if(!j){
        G.box(71.53,72.328,center-.565,center+.565,.842,.962,zinc);
        for(const s of [-1,1]){
          const y=center+s*.425;
          G.box(72.288,72.339,y-.073,y+.073,.497,.819,zinc);
          for(const d of [-.031,.031])for(const h of [.548,.626,.708,.79])
            G.tube([72.331,y+d,h],[72.355,y+d,h],.015,gun,zinc,7);
        }
      }
      if(!j){
        G.box(71.48,72.291,p,q,.486,.836,gun);
        G.box(71.48,72.332,p,q,.823,.871,zinc);
        for(let t=p+.12;t<q;t+=1.43)G.box(72.29,72.329,t,t+.027,.492,.831,zinc);
      }
      for(const d of [-1,1]){
        const y=center+d*.241,v=(d>0?q:p)-d*.327;
        const z0=bottom+(j ? .247 : .418);
        if(j)G.tube([72.038,y,z0],[72.038,v,z-.355],.145,zinc,gun,j===1?10:6);
        G.box(71.828,72.254,v-.161,v+.161,z-.548,z-.346,gun);
        if(!j){
          // The tubes finish on smaller necks on the V-shaped plate.
          const point=r=>[72.038,y+(v-y)*r,z0+(z-.355-z0)*r];
          G.tube(point(-.059),point(.087),.085,gun,zinc,10);
          G.tube(point(.032),point(.069),.159,zinc,gun,12);
          G.tube(point(.059),point(.94),.149,zinc,null,12);
          G.tube(point(.909),point(.953),.162,gun,zinc,11);
        }
      }
    }
  }
}

export function threeFacade(m,g0){
  const G=frame(m,g0);
  reinforcing(G);
  // The original parapet footprint projects beyond the windows.
  for(const [x0,x1] of [[53.1,west+.02],[east-.02,72.9]])
    G.box(x0,x1,-205.099,-152.1,33.59,33.851,aggregate);
  G.box(west,east,-205.1,south+.002,33.59,33.849,aggregate);
  G.box(west,east,north-.002,-152.096,33.59,33.849,aggregate);
  G.box(59.048,65.424,-207.404,-207.17,33.59,33.849,aggregate);
  G.box(58.97,65.27,-150.19,-149.801,33.59,33.849,aggregate);
  for(const [p,q] of [[south,south+.346],[north-.343,north]]){
    G.box(east-.033,72.612,p,q,-.44,33.82,aggregate);
    G.box(53.514,west+.033,p,q,-.44,33.82,aggregate);
  }
  for(const x of [east+.017,west-.017]){
    // Continuous reveal between sill and street.
    G.box(x-.023,x+.023,south,north,-.219,.174,curb);
    G.box(x-.034,x+.034,south,north,.171,.196,aggregate);
  }
  return aggregate;
}

// Eight study bays along each long face. A lower operable light and
// an upper sash sit behind each ledge. Blinds are at a different depth.
export function threeSash(m,w,z,glassy){
  const {a,b,level,bottom,top,side}=w.threeSash;
  const E=side===east;
  const G=frame(m,z).at(side,E?a:b,0,E?Math.PI/2:-Math.PI/2);
  const clear=!!(w.threeSash.closeBay && glassy);
  const panes=w.threeSash.entrySide?2:w.threeSash.closeBay?7:w.threeSash.entryNorth?3:4;
  const L=b-a,p=L/panes,bar=bottom+(clear ? .423 : .479);
  const V=clear?frame(glassy,z).at(side,b,0,-Math.PI/2):null;
  const sheet=(u,v,h,k,d,c)=>G.plane(u,v,d,h,k,c);
  const outside=metal(0xb7b6ae);
  const shape=(x,y,l,h,c)=>{
    if(level>1)sheet(x,y,l,h,.055,c);
    else G.box(x,y,.031,.135,l,h,c);
  };
  if(!clear)sheet(-.004,L+.004,bottom-.002,top+.002,.137,seal);
  for(let i=0;i<panes;i++){
    const x=p*i,y=x+p;
    const dusk=((Math.round(-a/6)+level*7+i)%5===2);
    const at=level===0&&i%2===1 ? .079 : .105;
    const pane=storeColor(dusk?0x576771:0x475a68,108);
    const upper=storeColor(w.threeSash.entrySide?0x696862:dusk?0x687476:0x4d606a,108);
    if(clear){
      const u=(x+y)*.5;
      // The lower pair slide on different planes, with an overlapping
      // meeting rail. The steps behind them remain visible from outside.
      V.plane(x+.028,u-.014,.081,bottom+.031,bar-.027,pane);
      V.plane(u+.014,y-.019,.105,bottom+.031,bar-.027,pane);
      V.plane(x+.022,y-.017,.089,bar+.019,top-.026,upper);
      G.box(u-.014,u+.017,.047,.126,bottom+.025,bar-.014,outside);
      G.box(x+.048,y-.022,.014,.107,bottom+.006,bottom+.032,gun);
    }else{
      if(w.threeSash.entrySide){
        const u=(x+y)/2;
        sheet(x+.022,u-.012,bottom+.025,bar-.018,.079,pane);
        sheet(u+.011,y-.021,bottom+.025,bar-.018,.101,pane);
        G.box(u-.014,u+.011,.046,.117,bottom+.018,bar-.011,outside);
        G.box(x+.041,y-.027,.001,.126,bottom+.012,bottom+.041,gun);
      }else sheet(x+.016,y-.016,bottom+.024,bar-.015,at,pane);
      sheet(x+.016,y-.016,bar+.018,top-.031,at,upper);
    }
    shape(x,x+.044,bottom,top,outside);
    if(!level){
      sheet(x+.046,y-.043,bar+.04,bar+.064,.074,gun);
      G.box(x+.017,x+.036,.04,.11,bar+.013,top,silver);
      G.box(y-.028,y-.009,.043,.114,bottom,top,stainless);
      G.box(x+.052,x+.086,.041,.09,bar+.431,bar+.598,gun);
    }
  }
  shape(L-.043,L,bottom,top,silver);
  shape(.028,L-.016,bottom,bottom+.047,stainless);
  shape(.025,L-.016,top-.043,top,silver);
  shape(.025,L-.017,bar-.029,bar+.029,outside);
  if(!level)G.box(-.021,L+.021,-.035,.105,bottom-.061,bottom,curb);
}


// Tiles and the riser noses use exactly the same two treads that
// stairsPath returns to the walker.
export function threeTreads(m,treads){
  const G=frame(m,0);
  const {left,right,foot}=threeLanding;
  for(const {s0,s1,top} of treads){
    const x=foot-s0;
    G.box(foot-s1-.002,x,left,right,31.591,top,clay(0xb19a8d));
    G.box(foot-s1-.002,x+.004,left,right,top-.019,top+.004,tile);
    G.box(x+.002,x+.006,left,right,top-.037,top-.02,clay(0x876f66));
  }
}


export function threeCanopy(m,z){
  const G=frame(m,z);
  const left=-182.736,right=-174.592,edge=73.653;
  G.box(71.389,edge,left,right,3.797,4.085,stone(0xb5b1a4));
  G.box(edge-.018,edge+.021,left,right,3.749,4.099,gun);
  for(const h of [3.744,4.092])G.box(edge-.031,edge+.086,left,right,h,h+.034,zinc);
  for(const y of [left,mid-1.346,mid+1.346,right]){
    G.box(71.398,edge+.009,y-.012,y+.012,3.788,3.819,seal);
    G.box(edge+.016,edge+.073,y-.015,y+.016,3.768,4.091,zinc);
  }
  for(let j=0;j<3;j++){
    const y=mid+(j-1)*2.64;
    G.turn(72.767,y,[[3.761,.097],[3.77,.132,silver],[3.813,.13,white]],14);
    G.tube([72.767,y,3.772],[72.767,y,3.756],.094,light,light,13);
  }
  for(const y of [-182.42,-174.934]){
    const x=72.063;
    G.tube([x,y,-.132],[x,y,3.596],.068,silver,null,10);
    G.tube([x,y,3.561],[73.344,y,3.762],.064,silver,null,10);
    for(const h of [.541,1.837,3.377])
      G.tube([x,y,h],[x,y,h+.048],.086,stainless,null,9);
  }

  eastApron(G.at(0,0,.3));
}
