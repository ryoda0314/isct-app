// The lawn row is allowed to spread above head height. Keep the swept
// lower arms in winter too. Each terminal cluster is attached to the
// last woody segment, so its seasonal shadow follows the same scaffold.
const azimuth=82.1*Math.PI/180;
const turn=Math.PI/4;
const mix=(p,q,t)=>p.map((v,i)=>v+(q[i]-v)*t);
const reach=(p,a,r,h)=>[p[0]+r*Math.cos(a),p[1]+r*Math.sin(a),p[2]+h];
const radius=(ring,q)=>{
  q=(q+8)%8;
  const k=Math.floor(q);
  return ring[k]+(ring[(k+1)%8]-ring[k])*(q-k);
};

export function lawnGinkgo(m,t,root,top,{part,bough,foliage}) {
  const {rnd,tr,h,bark,lawnCrown:{clear,radii}}=t;
  const tilt=.24*rnd(), phase=rnd()*Math.PI*2;
  const at=z=>mix(root,top,z/(top[2]-root[2]));
  m.part(part.trunk);
  const moss=[.224,.235,.128,1];
  for(let i=0;i<9;i++) {
    const a=phase+2*Math.PI*(i+.38*rnd())/9;
    const length=tr*(2.11+1.03*rnd());
    const heel=reach(root,a,tr*.72,.32+.26*rnd());
    const elbow=reach(root,a+.09,tr*1.26,.078);
    const end=reach(root,a+.31*(rnd()-.5),length,-.048);
    bough(m,[heel,elbow,end],[tr*.41,tr*.329,.029],bark,6);
    if(i%3!==0)bough(m,[mix(heel,elbow,.72),elbow,reach(mix(elbow,end,.54),a,.078,.022)],
      [.091,.148,.032],moss,5);
    // Raised strips follow the shallow furrows visible in 65, 67, 68.
    const seam=[.14,.52,1.21,1.81,2.08+1.34*rnd()].map((z,k)=>
      reach(at(z),a+.059*Math.sin(i+z),tr*[1.18,1.014,.95,.92,.89][k],0));
    const ink=i%2 ? [.235,.208,.168,1] : [.345,.301,.247,1];
    bough(m,seam,[tr*.096,tr*.108,tr*.079,tr*.057,.01],ink,4);
  }
  m.part(part.branch);
  const shelves=[clear,5.37,Math.max(8.6,h*.67),.946*h];
  for(let band=0;band<3;band++) {
    const n=band===0?13:band===1?12:9;
    const height=shelves[band+1]-shelves[band];
    for(let i=0;i<n;i++) {
      const progress=(i+.25+.54*rnd())/n;
      const u=(i*3.055+band*1.61+tilt+.26*rnd())%8;
      const a=azimuth-u*turn;
      const r=radius(radii[band],u);
      const rise=Math.min(2.46,height*(.28+.22*rnd()));
      const z=shelves[band]-.26+(height-.64*rise)*progress;
      const start=at(z);
      const bend=(rnd()<.5?-1:1)*(.12+.28*rnd());
      const twig=Math.min(1.32,r*.31+.12)*(.86+.21*rnd());
      const length=Math.max(tr*1.11,r-.74*twig)*(.94+.105*rnd());
      const joint=reach(start,a+bend*.58,length*.40,rise*.55);
      const fork=reach(joint,a-bend,length*.36,rise*.24);
      const end=reach(fork,a+.28*bend,length*.236,rise*.18);
      const lateral=reach(joint,a+1.6*bend,length*.535,rise*(.20+.54*rnd()));
      const wood=tr*(.38-.078*band)*(.81+.27*rnd());
      bough(m,[start,joint,fork,end],[wood,wood*.76,wood*.41,.015],bark,band?5:7);
      bough(m,[joint,lateral],[wood*.55,.013],bark,5);
      foliage(m,end,twig,twig,t,13,fork);
      foliage(m,lateral,twig*.91,twig,t,11,joint);
      const spray=reach(fork,a-2.4*bend,twig*.35,.47*twig);
      bough(m,[fork,spray],[wood*.28,.008],bark,4);
      foliage(m,spray,twig*.78,twig*.92,t,9,fork);
      if(!band || i%3===1) {
        const tip=reach(joint,a-bend*2.8,twig*.53,twig*.48);
        bough(m,[joint,tip],[wood*.22,.009],bark,4);
        foliage(m,tip,twig*.72,twig*.9,t,8,joint);
      }
    }
  }
  for(let i=0;i<5;i++) {
    const p=at(h*(.876+i*.019)),q=reach(p,phase+2.4*i,.19+.37*rnd(),.20);
    bough(m,[p,q],[.032,.009],bark,4);
    foliage(m,q,.58,.68,t,9,p);
  }
  // Swept low limbs against the light in S__47104065–68, 75–76.
  // Add them after the seeded upper crown so that its silhouette
  // stays fixed. Limit anomalous low returns beside the hedge.
  const {lower}=t.lawnCrown;
  if(!lower)return;
  for(let i=0;i<8;i++) {
    const a=azimuth-(i+.14*(rnd()-.5))*turn,r=radius(radii[0],i);
    const low=lower[i] ?? .5*(lower[(i+7)%8]+lower[(i+1)%8]);
    const z=Math.max(clear+.32,Math.min(3.62,low))+.27;
    const start=at(Math.max(clear,z-1.24-.21*rnd()));
    const joint=reach(start,a+.24,r*.41,root[2]+z-start[2]+.11);
    const tip=reach(joint,a-.18,r*.38,.12*rnd()-.24);
    const fork=reach(joint,a+.68,r*.32,.34*rnd());
    const spray=Math.min(1.16,.31*r+.07);
    bough(m,[start,joint,tip],[tr*.255,tr*.138,.014],bark,6);
    bough(m,[joint,fork],[tr*.103,.012],bark,4);
    foliage(m,tip,spray,.88*spray,t,15,joint);
    foliage(m,fork,.88*spray,.82*spray,t,13,joint);
  }
}
