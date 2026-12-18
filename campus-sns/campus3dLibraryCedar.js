// Preserved Himalayan cedar beside the ceramic apron. Radii in
// metres, counterclockwise from east in the stacks grid. These are
// canopy envelopes at different heights, not individual laser hits.
// Exclude the museum roof and planting at the rim when fitting them.
import { stacks as H } from "./campus3dLibraryGrid.js";

const tau=2*Math.PI;
const outline=[
  [5.8, 7.5,6.9,7.2,7.5,8.1,7.4,7.9,8.1,7.5,6.8,6.6,6.6,7.3,7.3,8.1,8.5],
  [9.2, 8.1,6.8,7.1,7.9,8.7,8.5,8.1,8.2,8.1,7.2,7.4,7.2,7.1,7.4,8.1,8.3],
  [12.8,7.1,6.3,6.9,7.1,7.8,7.1,6.9,7.8,7.3,6.7,6.3,6.1,6.2,6.5,6.7,7.3],
  [14.9,5.5,4.8,5.5,5.8,6.4,6.1,6.1,6.5,6.6,6.1,5.7,4.8,4.2,4.9,5.4,5.6],
  [16.6,4.2,4.4,4.9,4.3,4.6,5.2,5.4,4.5,2.6,2.6,2.4,3.5,3.8,4.1,4.8,4.5],
  [18.2,2.1,2.2,2.6,2.1,1.8,1.9,2.4,2.3,2.5,2.7,2.1,2.6,2.2,2.5,2.1,2.3],
  [19.25,.3,.4,.3,.3,.2,.5,.3,.3,.4,.4,.3,.4,.3,.5,.3,.3],
];
const lerp=(a,b,t)=>a+(b-a)*t;
const mix=(p,q,t)=>p.map((v,j)=>lerp(v,q[j],t));
const offset=(p,a,r,z)=>[p[0]+r*Math.cos(a),p[1]+r*Math.sin(a),p[2]+z];
function reach(h,a) {
  const u=((a-H.angle)/tau+4)%1*16;
  const j=Math.floor(u);
  const sample=ring=>lerp(ring[j+1],ring[(j+1)%16+1],u-j);
  let k=0;
  while(k<outline.length-2 && h>outline[k+1][0])k++;
  return lerp(sample(outline[k]),sample(outline[k+1]),
    Math.max(0,Math.min(1,(h-outline[k][0])/(outline[k+1][0]-outline[k][0]))));
}

export function libraryCedar(m,t,{part,bough}){
  const {base,p,tr,h,rnd}=t;
  const bark=[.181,.149,.139,1],groove=[.126,.103,.093,1];
  // The highest returns lie about 3 m beyond the old trunk, over
  // the bed. The lower bole is almost vertical in the ground photos.
  const path=[
    [-.168,0,0,1.303],[.336,.014,.002,1.049],[1.79,.011,.036,.966],
    [3.371,.076,.188,.899],[5.662,.118,.365,.811],[7.947,.17,.59,.767],
    [10.45,.291,1.025,.644],[12.74,.196,1.428,.566],[14.651,.402,2.14,.427],
    [16.343,.275,2.508,.338],[17.99,.462,2.825,.184],[h-.179,.441,3.138,.054],
  ];
  const stem=path.map(([z,x,y])=>[p[0]+H.c*x-H.s*y,p[1]+H.s*x+H.c*y,z+base]);
  const at=z=>{
    let k=1;
    while(k<path.length-1 && path[k][0]<z)k++;
    return mix(stem[k-1],stem[k],(z-path[k-1][0])/(path[k][0]-path[k-1][0]));
  };
  m.part(part.trunk);
  bough(m,stem,path.map(row=>row[3]*tr),bark,20);
  const phase=rnd()*tau;
  for(let j=0;j<11;j++){
    const a=phase+tau*(j+.31*rnd())/11;
    const b=a+.21*(rnd()-.5),r=tr*(1.48+.621*rnd());
    const ps=[offset(at(1.381),a,tr*.831,0),offset(at(.512),a,tr*.967,0),
      offset(at(.126),b,r*.71,0),offset(at(-.067),b,r,0)];
    bough(m,ps,[.077,.154,.118,.047],j%3?bark:groove,6);
  }
  // Heavy low limbs, visible through a skirt of overlapping sprays
  // from the west end of the rail. The fine terminal twigs sag.
  m.part(part.branch);
  for(let j=0;j<11;j++){
    const a=phase+2.4*j,z=2.11+3.12*rnd(),v=at(z);
    const tip=offset(v,a,tr*(.96+.22*rnd()),.061);
    bough(m,[offset(v,a,tr*.648,0),tip],[tr*.107,tr*(.101+.046*rnd())],groove,6);
  }
  const rows=[5.33,5.964,6.87,7.71,8.713,9.65,10.813,11.752,
    12.73,13.715,14.745,15.614,16.501,17.317,17.963,18.578];
  for(const [k,z] of rows.entries()){
    const count=k===0?4:k<2?6:k<13?8:6;
    for(let j=0;j<count;j++){
      const a=H.angle+phase+k*2.391+tau*(j+.216*rnd())/count;
      const y=z+.343*(rnd()-.5),s=at(y),u=y/h;
      const r=reach(y+.43,a)*(.833+.21*rnd());
      const lift=r*(.093+.108*rnd()),hang=(.26+.388*rnd())*(1.179-.517*u);
      const bend=offset(s,a+.083*(rnd()-.5),r*.28,lift*.684);
      const elbow=offset(s,a+.071*(rnd()-.5),r*.531,lift);
      const end=offset(s,a,r*.779,lift-.451*hang);
      const tip=offset(s,a+.04,r*.919,lift-hang);
      const girth=tr*(.334-.243*u)*(.832+.334*rnd());
      bough(m,[s,bend,elbow,end,tip],[girth,girth*.798,girth*.503,girth*.198,.014],bark,k<3?7:5);
      const len=Math.min(2.43,r*.462);
      if(m.shade)for(const q of [elbow,end])
        m.shade.crowns.push([q[0],q[1],q[2]-.198,len*.879,len*.377]);
      const spray=(p,az,tlt,l,w,d,shade,cover)=>{
        const roll=.491*(rnd()-.5),seed=rnd();
        const value=shade*(.531+.326*u+.106*rnd());
        m.shoot("deodar",p,az,tlt,roll,l,w,d,value,seed);
        if(cover)m.shoot("deodar",p,az,tlt,roll,l*1.034,w*1.127,d*1.081,value,seed,"cover");
      };
      spray(elbow,a,.061,len*1.12,len*1.4,len*1.191,1,true);
      spray(end,a,-.156-.137*hang,.296*r,len*.84,len*.821,.982,true);
      for(const side of [-1,1]){
        const dir=a+side*(.65+.26*rnd());
        const origin=mix(bend,elbow,.317+.531*rnd());
        const fork=offset(origin,dir,len*.669,.17-hang*.5);
        const twig=offset(fork,dir-.073*side,len*.371,-.297*hang);
        bough(m,[origin,fork,twig],[.291*girth,.017,.0059],bark,4);
        spray(origin,dir,-.135,len*1.163,len*1.206,len*1.016,.937,true);
        spray(fork,dir,-.157-.138*rnd(),len*.767,len*.77,len*.818,.948,false);
        spray(mix(elbow,end,.729),dir,.033-.215*hang,len*.729,len*.98,len*.693,.911,true);
        if(k>1 || j%2) spray(bend,dir+.197*side,.029,len*.914,len*.973,len*.829,.855,false);
      }
    }
  }
  for(let i=0;i<7;i++) {
    const rise=h-.834+.071*i;
    for(const effect of ["crown","cover"])m.shoot("deodar",at(rise),i*2.399,.359+.116*i,0,
      .77-.038*i,.568,.39,.965,.136*i,effect);
  }
}
