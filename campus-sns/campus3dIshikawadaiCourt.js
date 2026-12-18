// The eastern approach to I2 and the northern facade of I6. Positions
// follow the authored shell in metres, independent of the map camera.
import { wallFrame, tintBy, up, down } from "./campus3dEnvelope.js";
import { approach, exteriorPalette } from "./campus3dEntrance.js";
import { toXY } from "./campusCoordinates.js";
import { IVORY, GLAZING } from "./campus3dSunMaterials.js";
import { labExterior, labConnector } from "./campus3dIshikawadaiLab.js";
import { twoRoofTrim, twoScreen, twoSash, twoFixtures, twoPartition, twoBins } from "./campus3dIshikawadaiTwoEntry.js";
import { twoLanding, twoGlass, twoStep, twoPlate } from "./campus3dIshikawadaiTwoPlan.js";
import { TWO_STONE, TWO_TERRACE } from "./campus3dIshikawadaiTwoMaterials.js";
import { landingRails, twoSwitchback } from "./campus3dIshikawadaiTwoRamp.js";
import { sixFlank } from "./campus3dIshikawadaiSixFlank.js";
import { sixBuilding } from "./campus3dIshikawadaiSix.js";

const close=(point,x,y)=>Math.hypot(point[0]-x,point[1]-y)<.035;
export function eastTwo(f,ring){
  return f.id==="i2-main" && f.material==="stone" && f.height===12.9 &&
    f.windows?.length===(f.labLink?1:0)+(f.twoCourt?84:94) && ring.length===12 && f.courtEntry==="i2Entry" &&
    close(ring[1],88.707,-376.997) && close(ring[2],92.196,-348.21);
}

// The two tile ramps sit just above the existing steps, away from the
// stair-free route. The body uses the inclined top up to the last riser.
export function upperPorch(mesh,ring,g,S,api,labLink=false,labCourt=false,fit=false){
  S??=exteriorPalette(0);
  const F=wallFrame(mesh,ring[1],ring[2],1,g);
  const {rail,slab,block}=approach(mesh,F,S,api);
  const buff=S.color(0x887c72),plate=fit?S.color(0xa28e76,TWO_TERRACE):buff;
  directory(mesh,F,g,S,api);
  equipment(mesh,F,S,api,fit);
  if(fit){
    twoPartition(mesh,F,S,api);
    // Behind the tree in i2ent3 a slim directory with a dark
    // header stands clear of both ramp entries. Its words are obscured.
    block(31.443,32.18,3.748,3.899,-.039,1.823);
    if(mesh){
      F.band(31.443,32.18,-.061,1.817,3.748,3.899,S.color(0xaaa699));
      F.band(31.438,32.185,-.061,.627,3.741,3.906,S.color(0x485450));
      F.band(31.438,32.185,1.624,1.834,3.741,3.906,S.color(0x32332e));
      F.face(31.77,31.904,1.697,1.725,3.91,S.trim);
      for(let i=0;i<3;i++)F.face(31.923+i*.036,31.941+i*.036,1.694,1.727,3.91,S.rim);
    }
  }
  else block(20.571,20.731,.071,5.812,0,1.883);
  if(mesh)courtGround(mesh,F,S,api,fit);
  if(labCourt)labConnector(mesh,F,S,api);
  else if(labLink){
    slab(24.54,26.44,-13.201,-11.894,.805,1.055,S.color(0xaa927e),{step:0,under:.668});
    if(mesh)for(let j=0;j<14;j++){
      const x=24.56+.137*j;
      const p=(s,d)=>F.pt(s,d,.811+(d+13.201)*.25/1.307);
      mesh.quad([p(x,-13.196),p(x+.005,-13.196),p(x+.005,-11.897),p(x,-11.897)],up,S.joint);
    }
  }
  const board=(x,y,top,bottom,high,low)=>{
    const n=high-low;
    // The walker samples the height on the incline. Taking BODY
    // metres off the head as a flat ledge makes the camera jump early.
    slab(x,y,top,bottom,high,low,plate,{under:low-.039,step:0,contact:fit?.009:undefined});
    if(mesh && fit){
      for(const u of [x,y-.027])slab(u,u+.026,top,bottom,high+.012,low+.012,
        tintBy(plate,1.46),{under:low-.027,step:0});
      for(let i=0;i<5;i++)for(const u of [x+.061,y-.061]){
        const t=.064+i*.219,d=top+t*(bottom-top),h=high-n*t+.009;
        F.band(u-.011,u+.011,h,h+.008,d-.012,d+.012,S.dark);
      }
    }
    if(mesh){
      for(let j=1;j<24;j++){
        const a=j/24,b=(j+.285)/24;
        const p=(s,t)=>F.pt(s,top+(bottom-top)*t,high-n*t+.006);
        mesh.quad([p(x,a),p(y,a),p(y,b),p(x,b)],up,tintBy(plate,fit?1.047:1.192));
      }
    }
  };
  if(fit)board(...twoLanding.board,twoLanding.head,twoLanding.end,.781,.016);
  else board(21.57,22.61,4.784,6.532,.781,.016);
  // Rest the head on the upper nosing. A plate starting further up the
  // tread disappears into the last riser before clearing its lip.
  if(fit){
    const {left,right,head,toe,high,low}=twoPlate;
    board(left,right,head,toe,high,low);
  }
  else board(24.168,25.245,1.861,2.793,1.071,.766);
  const {end:p,turn:q,high:r,lip:z}=fit?twoStep:{end:26.383,turn:27.724,high:1.508,lip:3.113};
  if(fit)landingRails(mesh,F,S,api);
  else {
    const bars=[.575,.788];
    rail([p,r+.405,.90],[p,r,1.05],{posts:2,bars:[.799]});
    rail([p,r,1.05],[q,r,1.05],{posts:3,bars});
    block(p-.042,p+.051,r-.002,r+.435,.713,1.822);
    rail([q,r,1.05],[q,z,1.05],{posts:3,bars});
  }
  if(mesh){
    F.band(q-.036,q+.038,.749,1.069,r-.017,z+.043,fit?S.color(0xe3cca5,TWO_TERRACE):S.concrete);
    F.band(p-.016,q,.75,1.052,r-.018,r+.035,fit?S.color(0xdbaf92,TWO_TERRACE):S.ivory);
  }
  if(fit)twoSwitchback(mesh,F,S,api);
  else for(const d of [.469,1.736])block(28.963,38.115,d-.03,d+.03,0,1.911);
}

function twoMain(mesh,ring,g,S,api,labLink,labCourt,fit,look){
  const F=wallFrame(mesh,ring[1],ring[2],1,g);
  const {band,face,pt}=F;
  const {line,slab,label}=approach(mesh,F,S,api);
  const cream=S.color(0xe5d6bc),tile=S.color(0xcbbda9),pillar=S.color(0x968875,IVORY);
  const shadow=tintBy(S.bronze,.86);
  upperPorch(mesh,ring,g,S,api,labLink,labCourt,fit);
  const {left:A,right:B,top:T,bottom:E}=fit?twoLanding:{left:20.602,right:31.08,top:4.505,bottom:5.8};
  band(A,B,-.216,.752,-.088,T+.015,tintBy(tile,.866));
  if(fit){
    const {turn:x,lip:y,high:z}=twoStep;
    band(twoStep.left,28.902,.745,1.052,twoGlass.depth-.076,z+.024,tintBy(tile,.827));
    band(x,28.902,.745,1.049,z+.015,y+.033,S.color(0xdbc5a0,TWO_TERRACE));
  }else band(23.905,28.895,.745,1.052,-.147,1.526,tintBy(tile,.827));
  if(!fit){
    // Coping and end wall to the left of the two waste containers.
    band(A-.031,A+.129,.008,1.797,.071,E+.012,S.concrete);
    band(A-.061,A+.161,1.792,1.889,.018,E+.05,S.dark);
    for(let d=1.7;d<E;d+=1.084)band(A+.127,A+.135,.691,1.81,d,d+.015,S.joint);
  }
  // Aggregate tread heights match the two flights in the DEM. The
  // exposed tile faces are split at the actual lip of each tread.
  const paintOf=c=>fit?[c[0],c[1],c[2],TWO_TERRACE]:c;
  const pad=(x,y,a,b,z,step=.288,c=tile)=>
    slab(x,y,a,b,z+.004,z+.004,paintOf(c),{step:fit?0:step,face:paintOf(tintBy(c,.812)),
      under:z-.066,grout:paintOf(tintBy(c,.622))});
  const {left:l,end:r,high,low,turn,lip}=fit?twoStep:
    {left:23.907,end:26.387,high:1.493,low:2.145,turn:28.896,lip:1.491};
  pad(A+.014,B-.009,low+.001,T+.024,.75);
  pad(A+.014,l,fit?high:.014,low,.75);
  pad(l,28.895,fit?twoGlass.depth-.084:-.119,high,1.05,.214);
  if(fit)pad(23.052,l,twoGlass.depth-.076,high,1.05,.214);
  pad(r,turn,high+.012,low,.75);
  if(fit){
    pad(turn,28.902,high-.01,lip+.037,1.05,.214);
    pad(28.913,B-.011,1.819,2.143,.75);
  }else pad(28.911,B-.011,1.819,2.144,.75);
  for(const [x,y,a,b,n,z] of [[A,B,T,E,5,0],[l,r,high,low,2,.75]]){
    for(let j=0;j<n;j++){
      const d0=b-(j+1)*(b-a)/n,d1=b-j*(b-a)/n,h=z+.15*(j+1);
      const paint=j%2?S.color(0xcaba9f):S.color(0xd1c1a6);
      pad(x,y,d0+.002,d1,h,.381,paint);
      const m=Math.round((y-x)/.74);
      for(let k=0;k<m;k++){
        const u=x+(y-x)*k/m;
        face(u+.004,u+(y-x)/m-.004,h-.147,h-.006,d1+.009,paintOf(tintBy(paint,.834)));
      }
      band(x,y,h-.016,h+.011,d1-.053,d1+.018,paintOf(tintBy(paint,.934)),false);
    }
  }
  // A steel grated drain immediately in front of the stair.
  band(A-.052,B+.056,.001,.023,E+.184,E+.393,S.dark);
  for(let i=0;i<110;i++){
    const x=A-.04+i*(B-A+.085)/110;
    band(x,x+.022,.022,.033,E+.193,E+.384,S.trim,false);
  }
  for(const d of [E+.202,E+.284,E+.369])band(A-.063,B+.074,.02,.041,d,d+.016,S.trim,false);
  if(!fit){
    // Main run behind the outer rail and narrow inner curb. The screen
    // is open below the continuous pair of steel handrails.
    slab(28.823,38.215,.447,1.752,1.055,.019,cream,{along:true,step:.289,grout:S.joint,under:-.163});
    for(const d of [.469,1.736]){
      slab(28.826,38.196,d-.035,d+.035,1.132,.088,cream,{along:true,step:0,under:.025});
      for(let i=0;i<=6;i++){
        const x=28.993+8.973*i/6,h=1.056-(x-28.8)*.11;
        line([x,d,h+.046],[x,d,h+.865],.023,S.trim);
        line([x,d,h+.048],[x,d,h+.117],.036,S.rim);
        for(const k of [.617,.855])line([x,d,h+k],[x+.067,d,h+k],.021,S.rim);
      }
      for(const k of [.628,.866])line([28.953,d,1.034+k],[38.094,d,.022+k],.023,S.rim);
    }
  }
  if(fit){
    twoRoofTrim(mesh,F,S,api);
    twoScreen(mesh,F,g,S,api,look);
    twoFixtures(mesh,F,S,api);
    return;
  }
  // Suspended canopy. Its underside has a low beam behind the 4 posts.
  band(20.591,31.107,3.665,3.733,.005,4.469,tintBy(cream,1.048));
  band(20.599,31.102,3.353,3.699,3.449,3.832,tintBy(tile,.827));
  band(20.596,31.108,3.699,4.306,4.401,4.494,cream);
  band(20.572,31.137,4.291,4.35,4.382,4.527,S.dark);
  for(let j=0;j<=112;j++){
    const x=20.61+j*.0936;
    face(x,x+.008,3.702,4.289,4.501,S.joint);
  }
  face(20.598,31.111,3.983,3.997,4.505,S.joint);
  for(const [i,x] of [21.294,23.445,25.597,28.799].entries()){
    band(x-.261,x+.261,.746,3.679,3.585,4.119,pillar);
    band(x-.277,x+.277,.746,.811,3.574,4.125,S.joint);
    if(i===0||i===3){
      band(x-.113,x+.119,2.881,3.109,4.121,4.258,S.frame);
      band(x-.082,x+.088,2.904,3.078,4.266,4.285,S.night>.19?S.lamp:S.concrete);
    }
    if(i===0){
      band(x-.105,x+.105,1.734,2.477,4.119,4.163,S.bronze);
      for(const [j,ch] of [..."石川台2号館"].entries())
        label(x,4.167,2.346-j*.099,ch,.073,S.gold,{stroke:.073});
    }
    if(i>1){
      band(x-.116,x+.113,2.065,2.141,4.118,4.125,cream);
      label(x,4.138,2.083,i===2?"I2":"2",.043,S.dark);
    }
  }
  // Three recessed downlights in front of the glass pair.
  for(const x of [24.855,26.472,28.088]){
    const d=1.556;
    line([x,d,3.633],[x,d,3.681],.156,S.trim,16);
    line([x,d,3.627],[x,d,3.633],.126,S.night>.16?S.lamp:tintBy(cream,.784),16);
  }
  // Matching secondary screen to the left. Its operation is unconfirmed.
  const frame=S.color(0x95877f);
  band(23.914,25.789,1.05,3.651,.011,.068,shadow);
  for(let j=0;j<2;j++){
    const x=23.992+j*.868;
    face(x,x+.792,1.198,3.102,.083,tintBy(S.glass,.354),tintBy(S.pale,.735));
    face(x,x+.792,3.206,3.568,.083,tintBy(S.glass,.786));
    band(x,x+.798,2.006,2.086,.084,.153,frame);
    band(x,x+.798,1.067,1.216,.079,.146,frame);
  }
  for(const x of [23.96,24.833,25.741])band(x-.043,x+.043,1.068,3.626,.074,.159,frame);
  band(23.911,25.797,3.099,3.206,.073,.161,frame);
  band(23.932,28.844,3.565,3.651,.005,.122,frame);
  band(24.989,25.308,3.014,3.086,.159,.221,S.bronze);
  face(24.079,24.53,2.196,2.721,.096,S.concrete);
  for(let j=0;j<5;j++)face(24.162,24.464-.057*(j%2),2.286+.066*j,2.318+.066*j,.107,S.dark);
  band(25.81,28.79,3.182,3.319,-.059,.058,frame);
  band(27.273,27.499,3.207,3.249,.059,.098,S.shadow);
  // AC grilles, wall-mounted exhausts and pipe clips in i2ent3.
  for(const [x,h] of [[33.95,2.275],[33.95,4.902],[33.95,7.994],[29.982,3.032]]){
    band(x-.149,x+.148,h,h+.128,.231,.459,S.trim);
    band(x-.121,x+.12,h-.066,h+.007,.246,.452,S.frame);
    band(x-.144,x+.144,h+.098,h+.156,.229,.461,S.rim);
  }
  for(const x of [29.18,35.232]){
    line([x,.323,.172],[x,.323,12.283],.042,S.trim);
    for(let h=.62;h<12;h+=1.74)line([x,.323,h],[x,.323,h+.049],.055,S.joint);
  }
  for(let j=0;j<2;j++){
    const x=33.601,h=1.085+j*.588;
    band(x,x+1.035,h,h+.577,.214,.336,S.trim);
    face(x+.041,x+.992,h+.037,h+.54,.346,S.dark);
    for(let i=0;i<10;i++){
      for(const u of [-1,1]){
        const l=x+.055+.083*i;
        line([l,.364,u<0?h+.512:h+.053],[l+.182,.364,u<0?h+.053:h+.512],.009,S.rim,4);
      }
    }
  }
  // Low horizontal light in the stair tower.
  band(30.166,31.974,1.256,1.813,.215,.299,S.frame);
  for(let j=0;j<3;j++)face(30.218+.57*j,30.751+.57*j,1.313,1.746,.303,tintBy(S.glass,.76),S.trim);
  band(30.133,31.991,1.219,1.266,.211,.395,cream);
}

// The standard sash is split horizontally above the meeting rail.
// No overlay across a measured opening or a screen that moves.
export function courtSash(mesh,w,host,g,look){
  const {a,u,n,L}=host;
  const right=u[1]*n[0]-u[0]*n[1]>0?1:-1;
  const end=[a[0]+L*u[0],a[1]+L*u[1]];
  const F=wallFrame(mesh,a,end,right,g);
  const S=exteriorPalette(look.districtNight||0);
  if(w.twoSash)return twoSash(mesh,w,F,g,S,look);
  if(w.sixSide)return sixFlank(mesh,w,F,g,S,look);
  const {face,band}=F;
  const seed=Math.round(Math.abs(a[0]*3.01+a[1]*2.734+w.bottom*19.4));
  const b=w.bottom,t=w.top,h=t-b,rc=w.recess||0;
  const finish=S.color(0xeeeeea);
  const rim=tintBy(finish,.912),shade=tintBy(rim,.734);
  const count=w.panes||2;
  const m=w.rows?.[0]??t;
  const glowing=S.night>.24&&seed%5===1;
  const d=.023-rc;
  for(let i=0;i<count;i++){
    const x=i*L/count,y=x+L/count;
    const light=glowing ? tintBy(S.warm,.847) : S.color([0x63737c,0x75878a,0x778384,0x5f7477][(seed+i)%4],GLAZING);
    face(x,y,b,t,d,tintBy(light,.732),light);
    if(m<t)face(x,y,m,t,d+.009,tintBy(light,.965),glowing?S.warm:S.pale);
    if((seed+i)%5<2){
      const col=glowing?S.warm:tintBy(S.trim,seed%3?.939:.786);
      const height=m-(m-b)*(.382+.237*(seed%3));
      face(x+.025,y-.021,height,m-.014,d+.022,tintBy(col,.847),col);
      for(let j=0;j<5;j++){
        const z=height+.042*j;
        face(x+.031,y-.027,z,z+.014,d+.027,tintBy(col,.771));
      }
    }
    if(i>0)band(x-.022,x+.022,b,t,d+.026,d+.087,rim);
  }
  for(const x of [0,L-.04])band(x,x+.04,b,t,d+.026,d+.079,rim);
  band(0,L,b,b+.047,d+.029,d+.082,shade);
  band(0,L,t-.054,t,d+.031,d+.082,rim);
  if(m<t)band(0,L,m-.03,m+.019,d+.033,d+.089,finish);
  band(-.036,L+.036,b-.066,b+.016,d,.154,shade);
  band(-.04,L+.04,b-.028,b+.018,.124,.169,finish);
  band(0,L,t-.013,t+.022,d,.049,tintBy(S.joint,.877));
}

function bins(mesh,ring,g,S,api){
  const F=wallFrame(mesh,ring[1],ring[2],1,g);
  const {band,face,pt}=F;
  const {line}=approach(mesh,F,S,api);
  const length=F.length;
  const steel=S.color(0x808687);
  const p=(x,t)=>pt(x,-.369+.427*Math.cos(t),1.633+.306*Math.sin(t));
  band(0,length,.758,1.612,-.834,.026,steel);
  for(let j=0;j<11;j++){
    const u=j*Math.PI/11,v=(j+1)*Math.PI/11;
    mesh.quad([p(.013,u),p(length-.01,u),p(length-.01,v),p(.013,v)],null,tintBy(steel,1.058+.22*Math.sin(u)));
  }
  for(let k=0;k<2;k++){
    const x=.055+k*length/2,w=length/2-.094;
    band(x,x+w,1.615,1.734,.012,.069,S.frame);
    band(x+.033,x+w-.033,1.505,1.623,.038,.069,S.trim);
    for(let j=0;j<9;j++)face(x+.114,x+w-.114,.991+.039*j,1.01+.039*j,.038,S.dark);
    line([x,.053,1.63],[x+w,.053,1.63],.019,S.concrete);
  }
  band(.024,length-.025,.786,.821,.029,.067,S.shadow);
}

// Keep the wings, interiors and rooftop features from the survey.
// Return an edited draw descriptor only for a recognised original facade.
export function courtBuilding(mesh,f,ring,g,c,look,api){
  const S=exteriorPalette(look.districtNight||0);
  if(f.sixCourt)return sixBuilding(mesh,f,ring,g,S,c,look,api);
  if(f.id==="i2-lab1" && f.labCourt){
    const paint=labExterior(mesh,f,ring,g,S,api);
    const windows=f.windows.map(w=>w.kind==="dark"?{...w,recess:.161,courtSash:true}:w);
    return {f:{...f,windows},c:paint,look};
  }
  if(f.twoCourt){
    if(f.id.startsWith("i2-canopy-col-"))
      return {f,c:S.color(0xa99885,TWO_STONE),look};
    if(f.id==="i2-canopy")return {f,c:S.color(0xdccbaf,IVORY),
      look:{...look,soffitWhite:S.color(0xcbbda8,TWO_STONE)}};
    if(f.id==="i2-roof-ph-e")return {f,c:S.color(0xe0d2bd,TWO_STONE),look};
  }
  const two=eastTwo(f,ring);
  if(two || (f.id==="i2-sw"||f.id==="i2-nw") && f.material==="stone" && f.height===12.9){
    if(two)twoMain(mesh,ring,g,S,api,f.labLink,f.labCourt,f.twoCourt,look);
    const windows=f.windows?.map(w=>w.kind==="dark" && w.panes===2 && w.frame==="light" && !w.recess &&
      !w.sash && !w.top2 ? {...w,recess:.094,courtSash:true} : w);
    return {f:{...f,windows},c:S.color(0xe2d4bf,f.twoCourt?TWO_STONE:1),look};
  }
  if(f.id==="i2-porch-bins" && f.material==="steel" && f.height===1.90 &&
    (f.twoCourt||close(ring[0],91.38,-356.17))){
    if(f.twoCourt)twoBins(mesh,ring,g,S,api);
    else bins(mesh,ring,g,S,api);
    return null;
  }
  if(f.id==="i2-canopy" && f.height===4.30 && f.base===3.7 &&
    f.soffit==="white" && close(ring[0],91.18,-356.55))
    return {f:{...f,soffit:null},c:S.color(0xe5d6bc,IVORY),look};
  return {f,c,look};
}


// Read from both directions in IMG_0729 (122.36/134.78). Each arrow
// points along its own blade. The blue square cap has four exposed faces.
function directory(mesh,F,g,S,api){
  const s=51.32,d=1.944;
  const {line,block}=approach(mesh,F,S,api);
  block(s-.048,s+.048,d-.048,d+.048,.108,2.835);
  if(!mesh)return;
  const steel=S.color(0x737975),navy=S.color(0x385887);
  line([s,d,.112],[s,d,2.733],.041,steel,10);
  line([s,d,.124],[s,d,.286],.046,S.dark,10);
  line([s,d,2.654],[s,d,2.737],.077,S.frame,9);
  const axis=t=>F.at(s+Math.sin(t),d-Math.cos(t));
  const frame=t=>wallFrame(mesh,F.at(s,d),axis(t),1,g);
  for(let i=0;i<4;i++){
    const f=frame(i*Math.PI/2+.098);
    if(!i)f.band(-.157,.157,2.721,2.909,-.157,.157,navy);
    const {label}=approach(mesh,f,S,api);
    label(0,.159,2.83,"ISHIKAWADAI",.03,S.concrete,{kx:.868});
    label(0,.159,2.754,"石川台",.041,S.rim,{stroke:.069});
  }
  const plates=[
    [Math.PI+.116,2.654,["1 - 8","LAB 1","I 9","ELSI","HOUSE"]],
    [.116,2.025,["MIDORI","NORTH","WEST","EAST","SOUTH"]],
  ];
  for(const [j,[az,top,items]] of plates.entries()){
    const f=frame(az),dark=S.color(0x474844);
    const tones=[0x799055,0xad4745,0xc4ad42,0x9d447a,0x38548b];
    for(const [i,word] of items.entries()){
      const z=top-.121*i,fill=j===1?S.color(0xd3d1cb):dark;
      const ink=j===1?dark:S.concrete;
      f.band(.029,.534,z-.117,z,-.022,.022,fill);
      for(const swap of [0,1]){
        const front=swap?frame(az+Math.PI):f,sign=swap?-1:1;
        if(j===1)front.face(.42*sign,.535*sign,z-.117,z,.025,S.color(tones[i]));
        for(const tilt of [-1,1])front.brace(.461*sign,z-.059+tilt*.029,.497*sign,z-.059,.031,.011,.006,S.rim);
        front.band(.437*sign,.491*sign,z-.064,z-.054,.027,.034,S.rim,false);
        // Stroke text on the face visible from the parking court.
        if(swap===(j===0?1:0))approach(mesh,front,S,api).label(sign*.226,.026,z-.068,word,.041,ink);
        front.face(.123*sign,.318*sign,z-.094,z-.085,.027,tintBy(ink,.802));
      }
    }
  }
}

// Four independent bases. Two cabinets stacked on the tall centre base.
// Clear space remains along the curb for walking.
const compressors=[[40.88,.906,.657,1],[43.91,.984,.789,2],[46.76,.886,.686,1],[49.953,.854,.659,1]];
const apronZ=s=>.026+.0046*(s-38)+Math.max(0,s-45)*.009;
function equipment(mesh,F,S,api,fit){
  const {band,face}=F,{block,line}=approach(mesh,F,S,api);
  for(const [s,w,h,n] of compressors){
    const x=s-w/2,y=s+w/2,z=apronZ(s)+.032;
    block(x,y,.098,.598,z-.065,z+h*n+.13);
    if(!mesh)continue;
    const light=S.color(0xe0ded7),grey=S.color(0xbfbfb8);
    for(const j of [x+.17,y-.17])band(j-.075,j+.075,z-.093,z+.105,.081,.637,S.joint);
    for(let i=0;i<n;i++){
      const b=z+.106+i*(h+.02);
      band(x,y,b,b+h,.142,.548,light);
      band(x+.062,y-.228,b+.053,b+h-.068,.533,.571,grey);
      const u=s-.081,v=b+h*.507;
      line([u,.567,v],[u,.581,v],.349*h,tintBy(S.trim,.862),16);
      for(let k=0;k<13;k++){
        const a=b+.087+k*(h-.16)/12;
        band(x+.046,y-.208,a,a+.015,.58,.594,light,false);
      }
      for(const u of [x+.035,x+.197,y-.35,y-.224])band(u,u+.01,b+.046,b+h-.054,.575,.597,light,false);
      face(y-.157,y-.046,b+h-.107,b+h-.059,.556,S.trim);
      band(y-.219,y-.212,b,b+h,.542,.56,S.trim);
      line([y-.004,.256,b+.17],[y+.106,.256,b+.17],.022,S.trim);
      line([y+.106,.256,b+.17],[y+.106,.256,b+.418],.019,light);
      line([y+.106,.256,b+.418],[y+.106,.009,b+.418],.026,light);
    }
  }
  if(!mesh)return;
  for(const [s,z] of [[fit?41.152:42.669,3.956],[47.412,1.065],[50.78,5.67]]){
    line([s,.068,.238],[s,.068,z],.029,S.concrete);
    for(let j=.43;j<z;j+=.971)line([s,.068,j],[s,.068,j+.039],.038,S.trim);
  }
  for(const [s,h] of (fit?[[41.693,1.952],[45.783,2.861]]:[[40.195,1.952],[43.974,2.861]])){
    band(s-.38,s+.38,h-.575,h+.62,.009,.079,S.concrete);
    for(let j=0;j<23;j++)face(s-.342,s+.335,h-.542+j*.048,h-.528+j*.048,.084,S.trim);
  }
}


// Bed edge, grates and stall lines follow the fall from ELSI to the
// foot of the ramp. Thin paint at ground level must not block walking.
function courtGround(mesh,F,S,api,fit){
  const {pt}=F,{slab}=approach(mesh,F,S,api);
  const rnd=api.seeded(421146),soil=S.color(0x786847);
  const leaves=[0x72763d,0x87814a,0x525932,0x928455,0x525027,0x726344].map(h=>S.color(h));
  const grate=S.color(0x676965),metal=tintBy(S.trim,1.2);
  const s0=fit?38.902:38.496,s1=52.126;
  const grade=(s,d)=>apronZ(s)+.0085*d;
  const point=(x,y,h=0)=>pt(x,y,grade(x,y)+h);
  const strip=(x,y,u,v,paint,lift=0)=>mesh.quad(
    [point(x,u,lift),point(y,u,lift),point(y,v,lift),point(x,v,lift)],up,paint);
  for(const [a,b] of [[s0,45],[45,s1]]){
    slab(a,b,.016,2.119,apronZ(a)+.047,apronZ(b)+.047,soil,{along:true,step:0,under:-.086});
    strip(a,b,2.106,2.313,grate,.016);
    for(let j=0;j<4;j++)strip(a,b,2.11+j*.062,2.129+j*.062,metal,.024);
    for(let i=0;i<62;i++){
      const u=a+(b-a)*i/62;
      strip(u,u+.014,2.101,2.321,S.trim,.026);
    }
  }
  // Small tufts, individual leaves and ochre ground under the four fans.
  for(let j=0;j<332;j++){
    const s=s0+.19+rnd()*(s1-s0-.37),d=.137+1.897*rnd(),z=apronZ(s)+.051;
    const k=leaves[j%6],size=.061+.075*rnd();
    const a=pt(s-size,d,z),b=pt(s+.036,d-size,z+.004),t=pt(s+size,d,z+.012*rnd());
    mesh.quad([a,b,t,pt(s+.047,d+size,z+.005)],up,k);
    if(j%3===1)continue;
    for(let i=0;i<3;i++){
      const ang=rnd()*Math.PI*2,u=Math.sin(ang),v=Math.cos(ang);
      const tip=pt(s+.094*u,d+.094*v,z+size*.947);
      mesh.quad([pt(s-.018*v,d+.018*u,z),pt(s+.018*v,d-.018*u,z),
        tip,pt(s+u*.044-v*.014,d+v*.044+u*.014,z+size*.676)],null,tintBy(k,i===0?.895:1.18));
    }
  }
  // Cover over the lateral drain and the slotted grate at its T joint.
  for(const [s,d,w,h] of [[51.874,1.239,.663,.966],[52.52,2.148,.498,.516],[52.947,2.444,.768,.819]]){
    const x=s-w/2,y=s+w/2;
    strip(x-.049,y+.049,d-h/2-.045,d+h/2+.045,S.trim,.061);
    strip(x,y,d-h/2,d+h/2,grate,.066);
    for(let j=0;j<=9;j++)strip(x,y,d-h/2+j*h/9-.008,d-h/2+j*h/9+.008,metal,.071);
  }
  strip(52.11,52.305,.029,2.15,grate,.03);
  for(const q of [52.114,52.172,52.232,52.292])strip(q,q+.012,.026,2.146,S.trim,.036);
  const white=tintBy(S.concrete,.946);
  for(const q of [39.861,42.475,45.085,47.693,50.298])
    strip(q-.04,q+.04,2.276,7.21,white,.018);
  if(fit){
    // The ochre marking begins beyond the opening in the front rail.
    // Keep the strip in line with the apron of i2ent3, clear of the gate.
    const ochre=tintBy(S.color(0xdf9144),1.17);
    strip(35.235,35.333,3.667,7.746,ochre,.026);
    strip(35.325,38.244,7.645,7.746,ochre,.026);
    strip(38.159,38.255,3.667,7.657,ochre,.027);
    for(const [x,w] of [[35.693,.246],[36.004,.174],[36.259,.282],[36.582,.211]]){
      strip(x,x+w,5.423,5.495,ochre,.027);
      strip(x,x+.048,5.209,5.42,ochre,.028);
      strip(x+.057,x+w,5.271,5.32,ochre,.026);
    }
  }else{
    strip(32.491,32.593,1.99,6.815,S.gold,.03);
    strip(32.588,35.972,6.713,6.815,S.gold,.032);
    strip(35.874,35.979,1.966,6.805,S.gold,.03);
  }
  // The eastern tree carries its own raised curb (porchBed).
}
