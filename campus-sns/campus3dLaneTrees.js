// The low, wide crowns in IMG_1382.MOV 239.633–263.633. Measurements
// constrain the root, lower forks and envelope, not every fine branch.
// For a view in the opposite direction see IMG_0727.MOV 92.477.
const S=Math.sin(7.9*Math.PI/180), C=Math.cos(7.9*Math.PI/180);
const mix=(p,q,f)=>p.map((v,i)=>v+(q[i]-v)*f);
const step=(p,a,w,z)=>[p[0]+Math.cos(a)*w,p[1]+Math.sin(a)*w,p[2]+z];

// First fork in metres [north, east, up], then azimuths of scaffolds
// clockwise from the west (road). The bottom of the crown is open.
const forms={
  south:    [[.10,.09,1.32],[  8, 64,151,219,277,324]],
  crossing: [[.21,.13,1.14],[ 18, 92,162,224,280,346]],
  lamp:     [[.10,.28,1.33],[ -8, 47,114,169,245,310]],
  middle:   [[.03,.08,1.61],[ 27,104,154,204,267,332]],
  arch:     [[.16,.22,1.57],[ -2, 61,123,184,245,291,327]],
  end:      [[.26,.18, .73],[ 31,108,178,234,299]],
  crook:    [[.75,-.65,3.57],[ -4, 52,119,148,188,254,311]],
  split:    [[.28,-.39,2.79],[ 19, 69,114,156,202,252,299]],
  lean:     [[1.46,-.73,3.42],[-9, 37,102,179,228,288]],
};

// Old, pollarded stems in the two recesses. At 181.933 s the left tree
// forks just above the bulge. The right tree leans towards it and then
// turns back over the lower road. Neither is a second row at rail level.
function lowFork(key,at,tr,neck,t,branch) {
  const {rnd}=t, crook=key==="crook";
  const heel=at(0,0,-.135),middle=crook ? at(.447,-.06,1.06) : at(-.029,.054,1.07);
  const split=crook ? at(.811,-.145,1.696) : at(.012,-.151,1.834);
  const poll=crook ? at(.612,-.752,2.55) : at(.206,-.266,2.37);
  branch([heel,at(.035,-.04,.317),middle,split,poll,neck],
    [tr*1.456,tr*1.091,tr*.898,tr*1.02,tr*.706,tr*.566],13);
  const elbow=crook?at(.62,.637,2.069):at(-.909,-.089,2.51);
  const fork=crook?at(.36,.823,3.51):at(-1.038,.026,3.205);
  const high=crook?at(-.127,.996,4.38):at(-1.41,.393,4.5);
  branch([middle,elbow,fork,high],[.348,.276,.206,.159],10);
  const limb=at(-2.046,.758,5.52), bend=at(-2.72,1.37,5.79);
  branch([high,limb,bend],[.161,.099,.063],8);
  const gap=at(1.315,-.48,3.038),arm=at(2.141,-.874,3.865);
  branch([split,gap,arm,at(2.97,-.725,5.083)],[.267,.178,.109,.058],9);
  // Buttresses, dormant buds and the stubs of old cuts.
  for(let j=0;j<13;j++){
    const a=rnd()*6.283;
    const root=mix(middle,split,rnd());
    const g=step(root,a,.324+.094*rnd(),.143);
    branch([root,g,step(g,a,.096,.109)],[.135,.173,.056],7);
  }
  for(const [root,a] of [[elbow,.79],[split,-2.12],[poll,-1.46],[fork,2.98]]){
    const stump=step(root,a,.336,.294);
    branch([root,stump,step(stump,a,.052,.056)],[.177,.146,.124],9);
  }
  return [bend,arm,high,fork];
}

// IMG_1382.MOV 166.0–172.933 and 210.738. Low basal swell, then a
// pronounced lean towards the stairs. A clipped limb points backwards.
function leaningFork(at,tr,neck,branch){
  const a=at(.11,-.087,.715),b=at(.52,-.146,1.29),c=at(.951,-.249,1.936);
  const d=at(1.114,-.685,2.42),e=at(1.266,-.679,2.837);
  branch([at(0,0,-.114),a,b,c,d,e,neck],
    [1.374*tr,.955*tr,.897*tr,1.023*tr,.727*tr,.633*tr,.529*tr],13);
  const left=at(.494,.622,2.679),elbow=at(.078,.635,3.23);
  const tip=at(-1.201,.633,3.631),arm=at(-1.93,.074,4.239);
  branch([b,at(.409,.337,2.079),left,elbow,tip,arm],[.321,.24,.194,.157,.126,.084],9);
  branch([left,at(.693,.773,2.973),at(.591,.998,3.379)],[.218,.142,.13],8);
  const high=at(1.623,-1.216,3.694),high2=at(1.918,-1.823,4.013);
  branch([d,at(1.399,-.98,2.986),high,high2,at(3.176,-2.93,5.321)],[.203,.167,.146,.11,.051],9);
  branch([c,at(1.44,.048,2.364),at(1.82,.224,2.608)],[.173,.158,.082],8);
  branch([a,at(-.425,-.207,1.079),at(-.61,-.177,1.47)],[.227,.194,.173],8);
  for(const [u,v,h] of [[.275,-.281,.59],[.145,-.328,.893],[.612,-.41,1.46],
      [.598,-.38,1.632],[.861,-.557,1.91],[.922,-.484,2.138],[.522,.225,1.17]]){
    const r=at(u,v,h);
    branch([at(u-.231,v+.137,h-.367),r,at(u+.071,v-.083,h+.206)],
      [.173,.187,.083],8);
  }
  const stub=at(-.329,-.208,2.339);
  branch([b,at(.219,-.146,1.925),stub,at(-.715,-.402,2.483)],[.201,.157,.117,.095],8);
  branch([stub,at(-.514,.04,2.787),at(-.787,.27,3.058)],[.121,.109,.085],8);
  return [arm,high2,at(1.82,.224,2.608),tip];
}

export function laneTree(m,t,key,{bough,foliage,twigFork,part}){
  const {p,h,w,base,tr,rnd}=t;
  const [fork,angles]=forms[key];
  const at=(u,v,z)=>[p[0]+S*u+C*v,p[1]+C*u-S*v,base+z];
  const r=w*.5, bend=rnd()*.18-.09;
  const veteran=key==="crook" || key==="split" || key==="lean";
  const bark=t.bark=veteran ? [.149+.036*rnd(),.124,.112,1] : [.219+.046*rnd(),.191+.019*rnd(),.16,1];
  const branch=(pts,sizes,n)=>bough(m,pts,sizes,bark,n);
  const neck=at(...fork);
  const foot=at(0,0,-.105), collar=at(fork[0]*.07,fork[1]*.05,.244);
  const knee=at(.36*fork[0],.48*fork[1]-.057,.74*fork[2]);
  m.part(part.trunk);
  let laterals;
  if(key==="lean")laterals=leaningFork(at,tr,neck,branch);
  else if(veteran)laterals=lowFork(key,at,tr,neck,t,branch);
  else branch([foot,collar,knee,neck],[tr*1.4,tr*1.095,tr*.976,tr*1.04],11);
  for(let i=0;i<6;i++){
    const angle=i*1.0472+.35*rnd();
    const edge=step(foot,angle,tr*(1.94+.62*rnd()),.018);
    branch([mix(collar,knee,rnd()*.32),step(foot,angle,tr,.205),edge],
      [tr*.67,tr*.48,.035],6);
  }
  m.part(part.branch);
  if(laterals)for(const [i,start] of laterals.entries()){
    const a=[2.29,-1.11,1.56,.811][i];
    const tip=step(start,a,1.84,1.84);
    const turn=step(mix(start,tip,.6),a+1.3,.356,.247);
    branch([start,turn,tip],[.109,.082,.021],7);
    for(let j=0;j<11;j++){
      const b=a+(rnd()-.5)*3.19, base=mix(turn,tip,rnd());
      const end=step(base,b,.47+rnd(),.77*rnd()+.1);
      twigFork(m,base,end,.023,b,t);
      foliage(m,end,.651,.518,t,9,base);
    }
  }
  for(const [i,deg] of angles.entries()){
    const a=Math.PI-(deg+7.9)*Math.PI/180, lift=(i%2)+rnd()*.29;
    const rise=h-fork[2], length=r*(.76+.093*rnd());
    const elbow=step(neck,a+bend,length*(.13+rnd()*.13),rise*(.109+.058*lift));
    const split=step(elbow,a+(.41-rnd()*.82),length*(.19+.08*rnd()),rise*(.112+.055*lift));
    const turn=step(split,a-bend,length*.286,rise*(.047+rnd()*.105));
    const end=step(turn,a+.346*rnd()-.17,length*.303,rise*(.139+.088*rnd()));
    const width=tr*(.329+.193*rnd())*(veteran?.683:1);
    branch([neck,elbow,split,turn,end],[width,width*.82,width*.565,width*.309,.025],8);
    // Each primary has a lifted inner leader as well as a spreading fan.
    // All sprays share an attachment with their supporting winter wood.
    const tip=step(elbow,a+.55*rnd()-.275,r*(.08+.21*rnd()),h*.87+base-elbow[2]);
    const knuckle=step(mix(elbow,tip,.54),a+1.36,.12+.143*rnd(),0);
    branch([elbow,knuckle,tip],[width*.55,width*.284,.028],6);
    for(const [root,az,size,vertical] of [
      [split,a-.64,.41,.203],[turn,a+.568,.29,.15],
      [end,a,.13,.114],[knuckle,a+.95,.27,.237],[tip,a-.46,.16,.064]
    ]){
      const b=az+(rnd()-.5)*.434;
      const out=step(root,b,r*size,rise*vertical*(.79+.34*rnd()));
      const radius=Math.min(.045,.027+r*size*.011);
      twigFork(m,root,out,radius,b,t);
      const z=Math.min(.925,(out[2]-base)/h);
      const spread=r*(.131+.052*rnd());
      foliage(m,out,spread,spread*.758,t,8,root);
      const side=i%2?1:-1;
      const offset=step(mix(root,out,.65),b+side*(.94+.48*rnd()),spread*1.043,.147);
      twigFork(m,mix(root,out,.52),offset,.021,b+side,t);
      foliage(m,offset,spread*.879,spread*.637,t,7,root);
      const lateral=step(mix(root,out,.52),b-side*1.39,spread*.97,.055);
      twigFork(m,mix(root,out,.36),lateral,.016,b-side,t);
      foliage(m,lateral,spread*.747,spread*.598,t,5,root);
      // The lifting shoots end in small, irregular forks high above the
      // low lateral branches. Keep a few sky gaps between the leaders.
      if(z<.83 || rnd()<.52) {
        const branchlet=step(out,b-side*.735,spread*.62,spread*.447);
        twigFork(m,out,branchlet,.019,b-side,t);
        foliage(m,branchlet,.68*spread,.51*spread,t,6,out);
      }
    }
  }
}
