// Vegetation for the LiDAR crowns. Only nearby trees get individually
// moving shoots. One instanced batch per species avoids per-tree GL calls.
import { pointInRing, toXY } from "./campus3dFeatures.js";

function random(seed) {
  let state=seed>>>0;
  return ()=>{
    state=(Math.imul(state,1664525)+1013904223)>>>0;
    return state/4294967296;
  };
}
const tau=Math.PI*2;

function shoots(inst,tree,z) {
  const {seed,h,r,kind,x,y}=tree, rnd=random(seed);
  const clock=rnd()*tau, dense=kind==="round";
  const breadth=.416+.073*rnd();
  const tall=h>=7.5, n=tall?5:3;
  for(let j=-1;j<n;j++){
    const top=j<0;
    const a=top?clock:seed+j*2.39996;
    const dirX=Math.cos(a),dirY=Math.sin(a);
    const span=r*(top?.72:.48+.11*rnd()), vertical=h*(top?.251:.193);
    const height=z+h*(top?.731:Math.min(.756,Math.max(.52+.138*rnd(),2.27/h+.197)));
    const stemX=x+(top?0:dirX*r*breadth),stemY=y+(top?0:dirY*r*breadth);
    const count=top?16:tall?11:8;
    for(let k=0;k<count;k++){
      const bearing=top?clock+k*2.39996:a+(k/count-.5)*4.25+.31*(rnd()-.5);
      const lift=top?.02+rnd()*.95:rnd()*1.33-.62;
      const w=Math.sqrt(1-lift*lift);
      const ux=Math.cos(bearing)*w,uy=Math.sin(bearing)*w;
      const size=span*(.382+.344*rnd());
      const xyz=[stemX+ux*span*.634,stemY+uy*span*.634,height+lift*vertical*.78];
      const shade=(dense?.665:.786)+.167*lift+.189*rnd();
      const roll=.83*(rnd()-.5),depth=.98+.379*rnd(),phase=rnd();
      // A close-up sprig must stay on the same side as its parent
      // crown, including its projected length and allowance for wind.
      let width=size;
      if(tree.crownEdge){
        const [a,b,c]=tree.crownEdge;
        width=Math.min(width,(a*xyz[0]+b*xyz[1]-c)*.61);
        if(width<.059)continue;
      }
      inst.add("woodland",xyz,bearing,.132+.71*lift,roll,width,width*1.44,width*depth,shade,phase);
    }
  }
}

function bankMask(features) {
  const forbidden=[];
  for(const f of features){
    if(!f.id?.startsWith("oky-") || f.coords?.length<3 || f.terrainOnly ||
      !(f.type==="building" || f.type==="surface" && !["grove","lawn"].includes(f.kind)))continue;
    const p=f.coords.map(toXY);
    const x=p.map(v=>v[0]),y=p.map(v=>v[1]);
    const l=Math.min(...x),r=Math.max(...x),b=Math.min(...y),t=Math.max(...y);
    if(l< -128 && r> -210 && b<326 && t>202) forbidden.push({p,l,r,b,t});
  }
  return (x,y,r)=>!forbidden.some(b=>x+r>b.l && x-r<b.r && y+r>b.b && y-r<b.t &&
    (pointInRing(x,y,b.p)||pointInRing(x-r,y,b.p)||pointInRing(x+r,y,b.p)||
     pointInRing(x,y-r,b.p)||pointInRing(x,y+r,b.p)));
}

function banks(inst,features,ground) {
  const free=bankMask(features),rnd=random(97541);
  // Clumps of shade-tolerant herbs and low shrubs, concentrated on the
  // two banks, thinning on the path around the monument.
  for(let i=0;i<2510;i++) {
    const nearMonument=i<460;
    const y=nearMonument?239+20*rnd():210+102*rnd(),x=nearMonument?-161+9*rnd():-207+64*rnd();
    const crest=-161-(y-246)*.27, verge=-193-(y-245)*.201;
    if(x>crest+8 || x<verge-4 || (x> -168 && y<218) || (x> -154&&y>274))continue;
    if(!nearMonument && Math.sin(x*.467-y*.114)+Math.cos(x*.237+y*.603)+rnd() < -.067)continue;
    const r=(nearMonument?.691:.413)+1.044*rnd();
    if(!free(x,y,.884*r))continue;
    const z=ground(x,y);
    if(!Number.isFinite(z)||z<19.12 || z>30.9)continue;
    const height=(.366+rnd()*.91)*r;
    const head=rnd()*tau;
    const count=7+Math.floor(rnd()*4);
    for(let j=0;j<count;j++){
      const a=j*2.4+head, dx=rnd()*.47*r;
      const at=[x+dx*Math.cos(a),y+dx*Math.sin(a),z-.025];
      const length=r*(.441+.51*rnd()),pitch=.13+.9*rnd();
      inst.add("woodland",at,a,pitch,.91*(rnd()-.5),length,length*.911,height,.737+rnd()*.32,rnd());
    }
  }
}

export function woodland(inst,features,trees,ground) {
  for(const dense of [false,true]){
    inst.begin({species:dense?"evergreen":"zelkova",off:0,phase:dense?.351:.799,base:0});
    for(const tree of trees) {
      if(tree.full || (tree.kind==="round")!==dense)continue;
      const g=ground(tree.x,tree.y);
      if(Number.isFinite(g))shoots(inst,tree,g);
    }
    inst.end();
  }
  if(features.some(f=>f.id==="oky-land-grove")){
    inst.begin({species:"evergreen",off:0,phase:.046,base:19,undergrowth:true});
    banks(inst,features,ground);
    inst.end();
  }
}
