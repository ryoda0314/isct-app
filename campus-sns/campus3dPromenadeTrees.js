import { supports } from "./campus3dVergePits.js";
import { cherryBrace } from "./campus3dCherryBrace.js";

// Scaffold of a mature cherry. The code works in metres in the plane of
// the row, then reflects it across the path. The attachment of each split
// follows its *parent limb*, including the shadows cast by that limb.
const mix = (a,b,u) => a.map((x,i)=>x+(b[i]-x)*u);
const radial = (p,a,r,h) => [p[0]+Math.cos(a)*r,p[1]+Math.sin(a)*r,p[2]+h];
const S = Math.sin(7.9*Math.PI/180), C = Math.cos(7.9*Math.PI/180);

// S__47104050/54/57/59/60. The stakes meet at a crossbar below the first
// division. Mature cherries have a different structure, without this frame.
export function youngCherry(m,t,tree,{bough,foliage,twigFork,part}) {
  const replacement=tree.sapling==="replacement";
  const {p,base,h,w,tr,rnd}=t;
  const phase=rnd()*Math.PI*2;
  const at=(u,v,z)=>[p[0]+S*u+C*v,p[1]+C*u-S*v,base+z];
  const bark=t.bark=[.266+rnd()*.052,.172,.142,1];
  const timber=replacement ? [.55,.357,.183,1] : [.306,.266,.16,1];
  const tie=[.154,.132,.101,1];
  const pole=(start,end,r,col,sides=6)=>bough(m,[start,end],[r,r*.97],col,sides);
  const v=replacement ? 1.05 : .96+.1*rnd();
  m.part(part.trunk);
  const collar=at(.03,.014,v), fork=radial(collar,phase,.046,t.forkHeight-v);
  const fork2=radial(fork,phase+.43,.093,.53);
  const crown=radial(fork2,phase+1.16,.157,h*.662-t.forkHeight-.53);
  const top=radial(crown,phase+1.77,.13,h*.193);
  bough(m,[at(0,0,-.035),at(0,0,.164),collar,fork,fork2,crown,top],
    [tr*1.46,tr*1.08,tr,tr*.91,tr*.74,tr*.41,.012],bark,8);
  m.part(part.branch);
  const side=tree.stakeSide || 1;
  const radius=replacement ? .044 : .033;
  for(const [a,b] of supports(p,side)) pole([...a,base-.032],[...b,base+v+.079],radius,timber);
  for(const k of [-1,1]){
    pole(at(.228*k,.114*side,v-.048),at(.226*k,.114*side,v+.044),radius*1.23,tie);
  }
  pole(at(-.327,.092*side,v),at(.328,.092*side,v),radius,timber);
  pole(at(.03,.014,v-.052),at(.03,.014,v+.044),tr*1.121,tie,9);
  for(const k of [-1,1]) pole(at(.03+.10*k,.135*side,v+.009),
    at(-.046,-.062*side,v+.026*k),.014,tie,4);

  // Slender ascending shoots, with several side spurs and a continuous
  // winter silhouette even when leaf and petal coverage are both zero.
  const leaders=[fork,fork,fork2,mix(fork2,crown,.46),crown,crown,top];
  for(let j=0;j<leaders.length;j++){
    const start=leaders[j], angle=phase+j*2.39996+.61*rnd();
    const width=w*(j>5 ? .149 : j>3 ? .208 : .302)*(.78+.37*rnd());
    const dz=(base+h-start[2])*(j===6 ? .65 : .49+.22*rnd());
    const a=radial(start,angle-.23,width*.39,dz*.234);
    const b=radial(a,angle+.31,width*.403,dz*.404);
    const end=radial(b,angle-.25,width*.194,dz*.362);
    const r=tr*(.552-j*.051);
    bough(m,[start,a,b,end],[r,r*.745,r*.515,.008],bark,5);
    for(const k of [-1,1]){
      const origin=k<0 ? a : b, az=angle+k*(.6+.51*rnd());
      const tip=radial(origin,az,.42+.26*rnd(),.38+.46*rnd());
      twigFork(m,origin,tip,.015,az,t);
      foliage(m,tip,.41,.45,t,5,origin);
    }
    twigFork(m,end,radial(end,angle,.21,.284),.011,angle,t);
    foliage(m,end,.54,.66,t,7,b);
  }
}

// Stations relative to the bole: along the deck, inwards, above the deck.
// In particular, the two elbows above the road sight through one another
// in 0492 but are far apart in depth in 0494. The thinner extensions
// above and behind them are estimates, as is the back of the west crown.
const street=[
  [[.21,-.84,1.98],[1.23,-2.46,2.86],[1.93,-3.21,3.59],[2.56,-3.93,5.42],
    [2.8,-4.18,6.67],[3.16,-4,7.42],[3.85,-5.37,8.1],[4.12,-6.41,8.62]],
  [[-.36,-.09,2.66],[-.48,.43,3.22],[-.91,1.51,4.16],[-.19,1.42,4.77],
    [.08,1.18,5.85],[.41,1.72,7.81],[.36,1.41,9.62]],
  [[-.53,-.14,2.86],[-1.13,-.76,3.92],[-1.26,-.34,5.61],[-1.04,-1.26,6.38],
    [-1.72,-1.48,8.79],[-1.26,-2.16,10.6]],
  [[-.75,-.12,2.01],[-1.76,-1.52,2.53],[-2.95,-2.23,2.71],[-3.77,-3.57,3.64],
    [-4.68,-3.93,4.34]],
];
const lawn=[
  [[-.21,-.92,1.57],[-.53,-2.34,1.81],[-.31,-3.18,2.15],[-.82,-4.26,2.24],
    [-1.54,-4.93,2.83],[-2.06,-6.11,3.21]],
  [[-.37,.82,2.26],[.19,1.51,2.96],[.85,2.89,3.34],[1.62,3.52,4.06],[1.78,5.83,4.59]],
  [[-.39,.56,2.13],[-.19,1.38,3.49],[-1.31,2.06,5.74],[-1.37,2.47,6.97],
    [-2.73,3.81,8.06],[-3.93,4.08,9.20]],
  [[.47,-.14,1.83],[1.46,-.36,2.84],[2.52,-1.81,3.15],[3.22,-2.52,3.87],[4.21,-3.46,4.23]],
  [[.31,.21,2.36],[1.47,.37,4.98],[1.19,-.44,5.92],[2.44,-1.65,7.56],[2.68,-2.97,8.89]],
];

export function promenadeCherry(m,t,profile,{bough,foliage,twigFork,herbBlade,part}) {
  const {side,along,inward,phase,density,index,reach} = profile;
  const {p,base,h,tr,rnd,forkHeight:fork}=t;
  const at = (u,v,z) => [p[0]+S*u+C*v*side,p[1]+C*u-S*v*side,base+z];
  const a0 = Math.atan2(-S*side,C*side);
  const angle = phi => a0+phi*side;
  const root=at(0,0,0), knee=at(along*.31,inward*.24,fork*.4);
  const neck=at(along,inward,fork);
  const north=index===7, short=h<7;
  const r=tr*((north?1.18:.93)+.16*rnd());
  const bark=t.bark=[.192+.045*rnd(),.169+.035*rnd(),.146+.034*rnd(),1];
  const branch=(points,radii,sides=7,col=bark)=>bough(m,points,radii,col,sides);
  const cut=(base,a,size,rise)=>{
    const face=radial(base,a,size*1.72,rise);
    branch([base,face],[size,size*.79],9);
    const disk=radial(face,a,.008,rise*.024);
    branch([face,disk],[size*.646,size*.646],9,[.405,.302,.204,1]);
  };
  // Flared buttress roots disappear into the recess inside the seat.
  m.part(part.trunk,.96);
  branch([at(0,0,-.15),at(0,0,.14),knee,neck,at(along*1.13,inward*1.14,fork+.37)],
    [1.43*r,1.19*r,1.02*r,1.12*r,.72*r],15);
  for(let j=0;j<9;j++) {
    const a=angle(j*2.39996+phase), l=.743+.409*rnd();
    const heel=radial(knee,a,r*.67,.29*rnd());
    const toe=radial(root,a+.14,l*.79,.085);
    const tip=radial(root,a+.035,l,-.044);
    const moss=rnd()>.53?[.183,.193,.092,1]:bark;
    branch([heel,radial(root,a,r*1.12,.223),toe,tip],
      [.19,.14,.075,.026],6,moss);
    const knot=radial(mix(knee,neck,rnd()),a,r*.94,0);
    branch([mix(knee,neck,.46),knot,radial(knot,a,.073,.106)],
      [.07,.116,.06],6);
  }
  m.part(part.branch);
  // The two trees at the north entrance frame the walk with long, low
  // almost horizontal limbs. Left and right do not share a symmetrical Y.
  // IMG_0492, IMG_0494 and S__47104047 through 49.
  const poles = north ? (side<0 ? [-2.77,-.41,1.23,2.61,-1.34] :
    [2.73,.38,-1.35,-2.05,1.88]) :
    [phase, phase+2.26, phase-1.87, phase+.98, phase-3.06];
  const spray=(start,end,width,n)=>{
    const a=Math.atan2(end[1]-start[1],end[0]-start[0]);
    twigFork(m,start,end,.016+.016*rnd(),a,t);
    foliage(m,end,width,width*.72,t,n,start);
  };
  if(profile.braced) {
    const {limb,radii,timbers,cords,at:site}=cherryBrace(p,base);
    m.part(part.trunk,.81);
    branch(limb,radii,12);
    // A mossy ridge above the old, deeply furrowed wood.
    const moss=limb.map(([x,y,z],i)=>[x-.34*radii[i],y,z+radii[i]*.76+.018*Math.sin(i*1.81)]);
    branch(moss,radii.map((r,i)=>r*(.51+.17*Math.cos(i*1.2))),8,[.255,.298,.107,1]);
    for(const {points,r,cut:exposed} of timbers) {
      branch(points,[r,r],9,r>.04?[.354,.289,.217,1]:[.221,.19,.161,1]);
      if(exposed) branch([points[0],mix(points[0],points[1],-.016)],[r*.84,r*.84],9,[.668,.482,.289,1]);
    }
    const sag=mix(cords[0],cords[1],.5);
    sag[2]-=.047;
    branch([cords[0],sag,cords[1]],[.012,.012,.012],5,[.215,.189,.167,1]);
    const scar=site(47.13,4.71,1.626);
    branch([limb[5],scar],[.21,.17],12);
    branch([scar,site(47.12,4.689,1.632)],[.157,.152],12,[.118,.109,.092,1]);
    m.part(part.branch);
    // The last rising sprig and the upright at the crook are visible in
    // both photos. Keep the mass of leaves well above the supports.
    for (const [i,u,v,z,phi,r] of [
      [1,50.63,6.56,3.29,.4,.083], [5,48.04,4.16,2.57,.75,.051],
      [8,45.33,3.78,2.94,-.84,.081], [12,43.10,3.64,1.93,-1.05,.039],
    ]) {
      const tip=site(u,v,z), mid=radial(mix(limb[i],tip,.5),phi,.105,0);
      branch([limb[i],mid,tip],[r,r*.63,r*.34],7);
      for (const sign of [-1,1]){
        const shoot=radial(tip,phi+sign*.93,.47+.43*rnd(),.58+.62*rnd());
        const spur=radial(mid,phi-sign*1.47,.52,.65);
        branch([mid,spur],[r*.42,.013],5);
        spray(tip,shoot,.73,7);
        spray(spur,radial(spur,phi-.42,.37,.51),.46,4);
      }
    }
  }
  for(let k=0;k<poles.length;k++){
    if(profile.braced && k===0) continue;
    const low=k===0, leader=k===2 || k===4;
    const phi=poles[k], a=angle(phi);
    const start=mix(knee,neck,low?.72:.90+rnd()*.29);
    const length=leader?h*(.106+.16*rnd()):Math.max(2.05,reach*(.62+.29*rnd())*
      (.74+.26*Math.abs(Math.cos(phi))));
    const z=low ? Math.min(h*.51,3.02+rnd()*.72) :
      h*(leader?.76+.077*rnd():.49+.15*rnd());
    const rise=z+base-start[2];
    const turn=(rnd()-.5)*.85;
    const elbow=radial(start,a-turn,.33*length,low?Math.min(.93,rise*.68):.36*rise);
    const crook=radial(elbow,a+turn,length*.35,rise*(low?.09:.32));
    const end=radial(start,a+turn*.19,length,rise);
    const rad=r*(low?.674:leader?.54:.39+.12*rnd());
    const jog=(p,q,u,offset)=>radial(mix(p,q,u),a+Math.PI/2,offset,0);
    let pts=[start,elbow,jog(elbow,crook,.57,.41*rnd()-.20),crook,
      jog(crook,end,.38,.56*rnd()-.26),end];
    if(north){
      if(k===4 && side<0) {
        // Both tips share the first 4.2 m of the right fork.
        pts=[[-.91,1.51,4.16],[-.32,2.75,6.05],[.46,3.21,6.51],[1.59,3.95,7.05],
          [2.21,4.92,7.46],[2.5,5.56,7.64]].map(v=>at(...v));
      } else pts=[start,...(side<0?street:lawn)[k].map(v=>at(...v))];
    }
    const widths=pts.map((_,j)=>.034+(rad-.034)*(1-(j/(pts.length-1))**1.26));
    if(north && side<0 && k===4) for(let j=0;j<widths.length;j++) widths[j]*=.59;
    branch(pts,widths,low||leader?8:7);
    if(k<3) cut(mix(start,pts[1],.78),a+(k%2?.92:-1.44),rad*.49,.12);
    const onArm=u=>{
      const i=Math.min(pts.length-2,Math.floor(u*(pts.length-1)));
      return mix(pts[i],pts[i+1],u*(pts.length-1)-i);
    };
    // Irregular alternate forks. Smaller, widely spaced terminal sprays
    // leave patches of sky between the arms even when in full blossom.
    const count=short?3:north?9:5;
    for(let j=0;j<count;j++) {
      const far=j>=2, sign=j%2?1:-1;
      const u=.221+.779*(j+.33*rnd())/count;
      const from=onArm(u), next=onArm(u+.055);
      const tangent=Math.atan2(next[1]-from[1],next[0]-from[0]);
      const az=tangent+sign*(.46+.81*rnd());
      const len=short?.97+1.05*rnd():1.34+1.19*rnd();
      const gap=Math.max(.27,base+h-from[2]-.95);
      const lift=Math.min(gap,(leader?.81:.53)*len+.22*rnd());
      const middle=radial(from,az+(.18+.29*rnd())*sign,len*.52,lift*.69);
      const tip=radial(from,az,len,lift);
      const rr=Math.min(far?.064:.104,rad*(.27+.14*rnd()));
      const bend=radial(mix(middle,tip,.58),az+1.57,.31*rnd()-.15,.16*rnd()-.11);
      branch([from,middle,bend,tip],[rr,rr*.61,.031,.013],5);
      const size=(.85+.52*rnd())*density;
      foliage(m,tip,size,size*.69,t,6,middle);
      const spur=radial(middle,az-1.04*sign,.48+size*.53,.27+rnd()*.81);
      spray(middle,spur,size*.79,4);
      if(j%2===0 || north) {
        const out=radial(tip,az+sign*.317,.39+size*.54,.28+.54*rnd());
        spray(tip,out,size*.74,4);
      }
      if(north || j%2===1) {
        const free=radial(bend,az-1.23*sign,.45+.31*rnd(),rnd()*.61-.13);
        twigFork(m,bend,free,.019,az-1.23*sign,t);
        if(north){
          const lateral=az-1.82*sign;
          const shoot=radial(free,lateral,.61+.62*rnd(),.093+.34*rnd());
          const upper=radial(free,lateral+1.05*sign,.48+.53*rnd(),.38+.52*rnd());
          twigFork(m,free,shoot,.012,lateral,t);
          twigFork(m,free,upper,.011,lateral+1.05*sign,t);
          if(j%2===0)foliage(m,shoot,.687,.617,t,5,free);
        }
      }
    }
    const last=pts.at(-1);
    spray(last,radial(last,a,.41+.65*rnd(),.31+.52*rnd()),density*.76,4);
  }
  // Small side growth and pollarding scars on the old heartwood.
  for(let j=0;j<4;j++) {
    const az=angle(phase+j*1.72);
    const start=radial(neck,az,r*.68,j*.157-.22);
    if(j===1 || j===3) cut(start,az,.104+.073*rnd(),.15);
    else {
      const high=radial(start,az,.60,.47);
      branch([start,high],[.058,.023],5);
      spray(high,radial(high,az+.35,.49,.75),.48,4);
    }
  }
  // S__47104047–51 and 0727 at 44.27 s: unmown patches stop short of
  // the seat. Small closed blades share the existing seasonal herb pass.
  m.part(part.herb);
  for(let i=0;i<(north?42:23);i++) {
    const compact=side<0 && index===6;
    const u=(rnd()-.5)*(compact?1.84:2.54),v=(rnd()-.5)*(compact?2.12:2.54);
    if(Math.hypot(u,v)<.62 || Math.sin(4*u+phase)+Math.cos(3*v)<-.88) continue;
    const crown=at(u,v,.016);
    const height=.129+.154*rnd();
    for(let j=0;j<5;j++){
      const az=j*2.4+phase+.91*rnd(), l=height*(.54+.47*rnd());
      const top=radial(crown,az,l*.57,l*(.41+.55*rnd()));
      const hub=radial(mix(crown,top,.51),az,-.014,.032);
      const hue=rnd();
      herbBlade(m,[crown,radial(hub,az-1.57,.024,0),top,radial(hub,az+1.57,.019,0)],
        radial(hub,az,-.005,.012),radial(hub,az,.003,-.008),
        [.176+.145*hue,.283+.122*hue,.079+.032*hue,1]);
    }
  }
}

// Overlapping crowns behind the east notice boards, IMG_0494 and
// S__47104049/50. The canopy falls in front of the bottom windows.
// Low foliage sits at the tips of long branches, leaving the paving open.
export function noticeTree(m,t,{bough,foliage,part}){
  const {p,base,h,w,tr,rnd}=t;
  const root=[...p,base], phase=rnd()*6.283185;
  const pale=h<9;
  const bark=pale ? [.298,.256,.192,1] : [.269,.231,.193,1];
  const reach=w*.411, low=pale ? 1.77 : 2.36;
  const stem=radial(root,phase,.18,low);
  const top=radial(stem,phase+.47,.26,h*.93-low);
  m.part(part.trunk);
  bough(m,[[...p,base-.152],radial(root,phase,.043,.271),stem,
    mix(stem,top,.24),radial(mix(stem,top,.55),phase+2,.313,0),top],
    [1.52*tr,1.13*tr,tr,.68*tr,.39*tr,.026],bark,11);
  m.part(part.branch);
  const n=pale ? 19 : 34;
  for(let i=0;i<n;i++){
    const q=(i+.85*rnd())/n;
    const angle=phase+i*2.39996+(rnd()-.5)*.76;
    const start=mix(stem,top,q);
    const rise=(h-low)*(.085+.122*rnd())*(1-q*.59);
    const len=reach*Math.pow(Math.sin(.608+2.376*q),.524)*(.852+.246*rnd());
    const s=i%2 ? 1 : -1, split=.42+.32*rnd();
    const a=radial(start,angle+.213*s,len*.39,rise*.43);
    const b=radial(a,angle-.315*s,len*.288,rise*.511);
    const c=radial(b,angle,len*.298,rise*.043);
    const spur=radial(a,angle+split*s,len*.51,rise*.18);
    const r=tr*(.413-.318*q);
    bough(m,[start,a,b,c],[r,r*.73,r*.39,.017],bark,5);
    bough(m,[a,spur],[.55*r,.018],bark,4);
    const leaf=Math.min(1.28,w*.155)*(.83+.23*rnd())*(1-q*.19);
    foliage(m,b,leaf,leaf*1.29,t,10,a);
    foliage(m,spur,leaf*1.07,leaf*1.19,t,12,a);
    for(const side of [-1,1]){
      const origin=side===1 ? b : c;
      const d=radial(origin,angle+side*1.17,leaf*.684,
        Math.max(-.594,low+base+.34-origin[2])+rnd()*.89);
      bough(m,[origin,d],[.038,.007],bark,4);
      foliage(m,d,leaf*.934,leaf*1.28,t,12,origin);
    }
    if(i%2===0) foliage(m,a,leaf*1.1,leaf*1.38,t,8,start);
  }
}
