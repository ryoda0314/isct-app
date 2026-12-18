// Localised wear beneath the procedural turf grain. The patches have
// metre-scale centres and a fixed seed, so neither the tile boundaries
// nor the viewing distance can move them. No baked sunlight or shadow.
const straw="#e1b567", strawPale="#e9d199", soil="#6d482c", fresh="#659536";

export function westTurf({frame,trees,seats},metres) {
  const [p,q,r]=frame.map(metres);
  const u=(q[0]-p[0])/100,v=(q[1]-p[1])/100,w=(r[0]-p[0])/100,h=(r[1]-p[1])/100;
  let seed=47104075;
  const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const patches=[];
  function spot(a,o,ra,ro,color,alpha) {
    const x=p[0]+a*u+o*w, y=p[1]+a*v+o*h;
    patches.push({a,o,ra,ro,color,alpha,x,y,radius:1.02*Math.max(ra,ro)});
  }

  // Parchment-coloured turf around A and to the south of B. Greener
  // along the planted strip in S__47104056,58,59 and IMG_0727.MOV.
  for(const [a,o,ra,ro] of [[22,-14,14,7],[31,-15,17,6],[49,-12,8,3],[60,-13,8,4],[65,-15,5,4]]) {
    spot(a,o,ra,ro,straw,a>52?.24:.44);
    for(let i=0;i<30;i++) {
      const t=random()*2*Math.PI, d=Math.sqrt(random());
      spot(a+ra*d*Math.cos(t),o+ro*d*Math.sin(t),.5+3*random(),.4+1.6*random(),
        i%3===0?strawPale:straw,.17+.26*random());
    }
  }
  for(const a of [45,53,58.5,70,84,94])spot(a,-16,8,4.7,fresh,.33);
  for(const [a,o] of [[20,-15],[38,-14],[53,-17],[61,-16],[68,-13],[77,-18]])
    spot(a,o,10,6.7,"#dee196",.25);
  // Traces of foot traffic beside the longitudinal stones and around
  // the plinth. Leave the far, uninterrupted lawn uniform at this scale.
  for(let i=0;i<58;i++){
    const a=9+i*1.48,o=i%2 ? -19.62 : -21.73;
    spot(a,o,.53+random(),.21+.43*random(),i%3 ? soil : straw,.27);
  }
  spot(94.48,-18.33,2.4,1.76,soil,.54);
  for(let i=0;i<31;i++){
    const a=94.44+random()*4.22-2.11,o=-18.25+random()*3.35-1.56;
    spot(a,o,.18+.38*random(),.11+.26*random(),i%2 ? soil : "#526e39",.48);
  }
  function local(ll){
    const [x,y]=metres(ll);
    const a=((x-p[0])*h-(y-p[1])*w)/(u*h-v*w);
    const o=((y-p[1])*u-(x-p[0])*v)/(u*h-v*w);
    return [a,o];
  }
  for(const tree of trees) {
    const [a,o]=local(tree),radius=tree[2];
    spot(a,o,1.35*radius,1.52*radius,soil,.79);
    for(let j=0;j<13;j++) {
      const t=random()*Math.PI*2,d=radius*(.48+.42*random());
      spot(a+d*Math.cos(t),o+d*Math.sin(t),d*.53,d*.64,soil,.29);
    }
  }
  for(const seat of seats){
    const [a,o]=local(seat);
    spot(a,o,1.54,.36,"#261e17",.86);
    spot(a,o-.42,1.56,1.09,"#392722",.96);
    spot(a,o+.51,1.72,1.46,"#4a2e1f",.84);
    for(let i=0;i<58;i++){
      spot(a+2.48*random()-1.24,o+2.37*random()-1.06,.24*random()+.11,.25*random()+.08,
        i%6===0?fresh:i%3===0?soil:"#4f3628",.66);
    }
  }
  for(let a=3;a<98;a+=.27){
    spot(a,-10.69+.0015*a+.04*random(),.27+.24*random(),.13+.12*random(),soil,.61);
    spot(a,-10.64+.0015*a,.31,.114,"#30261c",.82);
  }

  return (ctx,path,left,top,right,bottom)=>{
    ctx.save();
    ctx.clip(path,"evenodd");
    ctx.transform(u,v,w,h,p[0],p[1]);
    for(const {a,o,ra,ro,color,alpha,x,y,radius} of patches){
      if(x+radius<left || y+radius<top || x-radius>right || y-radius>bottom)continue;
      ctx.save();
      ctx.translate(a,o);
      ctx.scale(ra,ro);
      const shade=ctx.createRadialGradient(0,0,0,0,0,1);
      shade.addColorStop(0,color);
      shade.addColorStop(.4,color+"bf");
      shade.addColorStop(1,color+"00");
      ctx.globalAlpha=alpha;
      ctx.fillStyle=shade;
      ctx.fillRect(-1,-1,2,2);
      ctx.restore();
    }
    ctx.restore();
  };
}
