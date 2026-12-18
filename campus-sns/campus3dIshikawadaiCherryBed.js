// IMG_1139 76.55–76.98: the nearest left-hand raised bed ends in
// a rounded concrete curb. The two southern root mounds and their
// relative heights were located with LAS 09LD4676. Individual curb
// lengths on the obstructed sides are estimates. Use the same outline
// for stepping up and for the visible concrete.
// i2ent3 shows the curb at the entrance lifted at its near joint.
// Keep this collar on the cherry feature. The larger beds along the
// lane would cover the grille, the small directory and the ramp.
function porchBed(x,y,base,m,night){
  // North, east and top, relative to the trunk. The far side is hidden.
  const rim=[[-.7,-.478,.162],[-.523,-.681,.168],[.54,-.681,.176],[.729,-.439,.19],
    [.729,.544,.24],[.501,.776,.218],[.187,.919,.228],[.157,.898,.126],
    [-.552,.776,.109],[-.7,.585,.127]];
  const xy=(s,d)=>[x+.120075*s+.992765*d,y+.992765*s-.120075*d];
  const ring=rim.map(([s,d])=>xy(s*1.122,d*1.121));
  if(!m)return {ring,top:base+.138};
  const rgb=(a,b,c)=>[a*(1-night*.736),b*(1-night*.712),c*(1-night*.613),1];
  const dark=rgb(.216,.167,.122),soil=rgb(.286,.224,.173),cut=rgb(.348,.337,.295);
  const up=[0,0,1];
  for(const [i,[s,d,a]] of rim.entries()){
    const j=(i+1)%rim.length,[t,e,b]=rim[j];
    const p=xy(s,d),q=xy(t,e),dx=q[0]-p[0],dy=q[1]-p[1],l=Math.hypot(dx,dy);
    const normal=[-dy/l,dx/l,0];
    const pos=(k,out,h)=>{
      const v=out?ring[i]:p,w=out?ring[j]:q;
      return [[v[0]+k*(w[0]-v[0]),v[1]+k*(w[1]-v[1])],base+h];
    };
    const kl=.004/l,kr=1-kl;
    const A=pos(kl,0,a),B=pos(kr,0,b),C=pos(kr,1,b),D=pos(kl,1,a);
    m.quad([A,B,C,D],up,i%2?rgb(.568,.553,.484):rgb(.611,.588,.535));
    m.quad([D,C,pos(kr,1,-.043),pos(kl,1,-.043)],normal,rgb(.417,.406,.359));
    m.quad([B,A,pos(kl,0,.091),pos(kr,0,.091)],normal.map(v=>-v),cut);
    m.quad([A,D,pos(kl,1,-.042),pos(kl,0,.009)],null,cut);
    m.quad([B,C,pos(kr,1,-.042),pos(kr,0,.009)],null,cut);
    const center=[[x,y],base+.116];
    m.quadColors([[p,base+.103],[q,base+.103],center,center],up,[dark,soil,dark,soil]);
  }
}

export function cherryBed(f,[x,y],ground,m,night=0){
  if(!Number.isFinite(ground))return;
  if(f.approachBranch==="porch")return porchBed(x,y,ground,m,night);
  const west=f.approachBranch==="west",near=f.approachBranch==="near";
  const [left,right,lo,hi,rise]=near?[-1.44,3.33,-.933,1.39,.122]:
    west?[-1.973,.865,-.989,1.002,.122]:[-1.44,2.78,-.881,1.519,.153];
  const top=ground+rise,up=[0,0,1];
  const xy=(u,v)=>[x+u*.993373+v*.114937,y-u*.114937+v*.993373];
  const boundary=inset=>{
    const ring=[];
    for(let j=0;j<4;j++){
      const pos=j===0||j===3;
      const r=pos!==west?(near?.865:.614):.236;
      const u=pos?right-r:left+r,v=j<2?hi-r:lo+r;
      for(let i=0;i<=4;i++){
        const a=(j+i/4)*Math.PI/2;
        ring.push(xy(u+(r-inset)*Math.cos(a),v+(r-inset)*Math.sin(a)));
      }
    }
    return ring;
  };
  const ring=boundary(0);
  if(!m)return {ring,top};
  const inner=boundary(.117);
  const color=(r,g,b)=>[r*(1-night*.737),g*(1-night*.699),b*(1-night*.598),1];
  const rim=color(.631,.604,.557),face=color(.448,.417,.37);
  const earth=color(.332,.274,.177),soil=color(.239,.195,.143);
  const grass=color(.341,.404,.163),hay=color(.718,.692,.418);
  for(let i=0;i<ring.length;i++){
    const j=(i+1)%ring.length;
    const a=ring[i],b=ring[j],p=inner[i],q=inner[j];
    const l=Math.hypot(a[1]-b[1],a[0]-b[0]);
    const normal=[(b[1]-a[1])/l,(a[0]-b[0])/l,0];
    m.quad([[a,top-.252],[b,top-.252],[b,top],[a,top]],normal,face);
    m.quad([[a,top],[b,top],[q,top],[p,top]],up,i%5===4?rim:face);
    m.quad([[p,top],[q,top],[q,top-.04],[p,top-.04]],normal.map(v=>-v),soil);
    const centre=[[x,y],top+.036];
    m.quadColors([[p,top-.034],[q,top-.034],centre,centre],up,[earth,earth,soil,soil]);
  }
  let seed=(x*129366+y*23456)|0;
  const random=()=>((seed=Math.imul(1664525,seed)+1013904223|0)>>>0)/4294967296;
  const pt=(u,v,h)=>[xy(u,v),top+h];
  for(let i=0;i<(near?363:163);i++){
    const u=left+.227+random()*(right-left-.454),v=lo+.219+random()*(hi-lo-.438);
    const edge=Math.min(u-left,right-u);
    if(edge<.389&&Math.min(v-lo,hi-v)<.386)continue;
    const h=.038+.122*random(),a=random()*6.283;
    const z=.034*Math.max(0,1-Math.hypot(u,v)/1.114)-.026;
    for(const side of [-1,1]){
      const c=Math.cos(a+side),s=Math.sin(a+side),k=.018*random()+.007;
      const tip=pt(u+.083*c,v+.083*s,h+z);
      const color=random()>.46?hay:grass;
      m.quadColors([pt(u-k*s,v+k*c,z-.012),pt(u+k*s,v-k*c,z-.012),tip,tip],up,[soil,grass,color,color]);
    }
  }
}
