// International House, residential wings. Only the visible exterior is
// modelled. Do not infer walkable rooms from the published room numbers.
import { originalResidence, familyBays, familyFront, familyId, familyRing, familyStairs,
  singleFaces, singleGalleries, singleLandings, singleRing, frontDepth,
  residenceDatum as datum, residenceFrame } from "./campus3dIshikawadaiResidencePlan.js";
import { residenceFinish, gallery, galleryRail, balcony } from "./campus3dIshikawadaiResidenceFront.js";
import { familyYard, singleYard } from "./campus3dIshikawadaiResidenceYard.js";
import { familyStair } from "./campus3dIshikawadaiResidenceStair.js";
import { wallFrame, tintBy, up, down } from "./campus3dEnvelope.js";
import { exteriorPalette, approach } from "./campus3dEntrance.js";

const storey=2.804;
function outside(mesh,F,a,b){
  return wallFrame(mesh,F.at(...a),F.at(...b),-1,datum);
}
function slab(mesh,polygon,edges,low,top,colour,surface,soffit){
  mesh.polygon([polygon],datum+top,up,surface);
  mesh.polygon([polygon],datum+low,down,soffit);
  for(const edge of edges)edge.face(0,edge.length,low,top,0,colour);
}

// Intersect the recessed wall with its neighbours. Faces meet at their
// common mitre, also where an external gallery jogs at a stair landing.
function backing(mesh,F,shape,recess,S,z0,top){
  const paths=shape.map((a,i)=>{
    const b=shape[(i+1)%shape.length],dx=b[0]-a[0],dy=b[1]-a[1];
    const t=recess(i)/(Math.hypot(dx,dy)||1);
    return {x:a[0]+dy*t,y:a[1]-dx*t,dx,dy};
  });
  const walls=paths.map((a,i)=>{
    const b=paths[(i+paths.length-1)%paths.length];
    const det=a.dx*b.dy-a.dy*b.dx;
    const v=det===0?0:((b.x-a.x)*b.dy-(b.y-a.y)*b.dx)/det;
    return [a.x+a.dx*v,a.y+a.dy*v];
  });
  for(let i=0;i<walls.length;i++){
    const W=outside(mesh,F,walls[i],walls[(i+1)%walls.length]);
    const tile=tintBy(S.tile,recess(i)>.5?.572:.97);
    W.face(0,W.length,z0,top,0,tile,tintBy(tile,.917));
  }
}

function shell(mesh,F,shape,z,roof,S,single){
  const polygon=shape.map(p=>F.at(...p));
  const edges=shape.map((a,i)=>outside(mesh,F,a,shape[(i+1)%shape.length]));
  const floor=tintBy(S.joint,.803),shade=tintBy(S.light,.619);
  slab(mesh,polygon,edges,z-4.866,z-.245,tintBy(S.tile,.69),floor,shade);
  const recess=i=>{
    if(single){
      if(singleGalleries.some(([j])=>j===i))return 1.439;
      if(singleFaces.some(([j])=>j===i))return 1.106;
      return .061;
    }
    if(i===0||i===2||i===3)return 1.48;
    // Align the short return of the jog with its recessed gallery.
    if(i===1)return .074;
    return i>=5 && i%2===1?1.283:.044;
  };
  backing(mesh,F,shape,recess,S,z-.251,roof-.181);
  for(let j=0;j<3;j++){
    const h=z+j*storey;
    slab(mesh,polygon,edges,h-.264,h,S.ceramic,floor,shade);
  }
  slab(mesh,polygon,edges,roof-.227,roof,S.ceramic,S.joint,shade);
  for(const W of edges){
    W.band(-.028,W.length+.024,roof-.023,roof+.295,-.131,.016,S.tile);
    W.band(-.044,W.length+.046,roof+.294,roof+.356,-.167,.041,S.rail);
  }
  return edges;
}

function pipe(W,S,s,h,roof){
  W.band(s-.048,s+.048,h-1.272,roof-.284,-.253,-.168,S.joint);
  for(let j=0;j<3;j++){
    const l=h+.846+j*storey;
    W.band(s-.081,s+.081,l,l+.052,-.286,-.152,S.alum);
  }
}

function northFrame(mesh,F,i,x,b=x+1) {
  return outside(mesh,F,[x,frontDepth(i,x)],[b,frontDepth(i,b)]);
}

function family(mesh,F,S,z,api){
  for(const [i,x,ground] of familyStairs) {
    const W=northFrame(mesh,F,i,x);
    familyStair(mesh,W,S,z,ground,api);
  }
  if(!mesh)return;
  const sides=shell(mesh,F,familyRing,z,11.821,S,false);
  for(const [index,[i,x,b,n]] of familyFront.entries()){
    const W=northFrame(mesh,F,i,x,b);
    for(let j=0;j<3;j++)gallery(W,S,W.length,z+j*storey,-1.451,n,j,23+index*5);
    for(let j=1;j<(b-x)/6;j++){
      const s=j*W.length/Math.ceil((b-x)/6);
      W.band(s-.133,s+.133,z,11.641,-.579,-.259,S.tile);
    }
    pipe(W,S,.253,z,11.8);
  }
  for(const [i,[a,b,y]] of familyBays.entries()){
    const W=outside(mesh,F,[b,y],[a,y]);
    for(let j=0;j<3;j++)balcony(W,S,b-a,z+j*storey,j,i);
  }
  // On both gable ends the north gallery returns in front of the
  // exposed end wall. It is visible from the entrance to the main house.
  for(const [index,last] of [[4,false],[sides.length-1,true]]){
    const W=sides[index];
    for(let i=0;i<3;i++){
      const h=z+i*storey,w=W.length;
      galleryRail(W,S,last?w-1.423:0,last?w:1.423,h,{offset:.041});
      W.band(.027,w-.016,h+2.364,h+2.576,-.132,.026,tintBy(S.panel,.794));
    }
  }
}

function single(mesh,F,S,z,api){
  const {box}=approach(mesh,F,S,api);
  for(const [a,b,c,d] of singleLandings){
    box(a+.19,a+.462,c+.121,d-.116,z-1.933,z+8.316,S.tile);
    // Two end posts leave the ramp and the short flight clear.
    for(const t of [c+.104,d-.368])
      box(b-.452,b-.202,t,t+.26,z-1.933,z+8.316,S.tile);
    box(a,b,c,d,z-.319,z,S.ceramic);
    box(a,b,c,d,z+8.137,z+8.425,S.ceramic);
    if(!mesh)continue;
    for(let i=0;i<3;i++){
      const h=z+i*storey;
      if(i)F.band(a,b,h-.221,h,c,d,S.ceramic);
      for(const [start,end] of [[[a,d],[b,d]],[[b,c],[a,c]],[[a,c],[a,d]]]){
        const W=outside(mesh,F,start,end);
        galleryRail(W,S,.052,W.length-.046,h,{full:false,height:1.05});
      }
      F.band(a+.258,b-.283,h+2.457,h+2.512,c+.687,c+.803,S.tube);
    }
  }
  if(!mesh)return;
  const edges=shell(mesh,F,singleRing,z,9.409,S,true);
  for(const [i,num] of singleFaces){
    const W=edges[i],span=W.length/num;
    for(let k=0;k<num;k++){
      const A=wallFrame(mesh,W.at(k*span,0),W.at((k+1)*span,0),-1,datum);
      for(let j=0;j<3;j++)
        balcony(A,S,span,z+j*storey,j,i+k,true,i===0 && k===0 && j<2);
    }
  }
  for(const [i,num] of singleGalleries){
    const W=edges[i];
    for(let j=0;j<3;j++)gallery(W,S,W.length,z+j*storey,-1.412,num,j,33+i,true);
    pipe(W,S,W.length-.148,z,9.4);
  }
  // The ends are seen across the forecourt behind the main entrance.
  for(const i of [3,13]){
    const W=edges[i];
    for(let j=0;j<3;j++){
      const h=z+j*storey;
      W.band(.228,W.length-.183,h+2.239,h+2.585,-.063,.012,S.ceramic);
      galleryRail(W,S,i===3?W.length-1.772:.137,i===3?W.length-.173:1.757,h,{offset:.044});
    }
    pipe(W,S,W.length*.6,z,9.395);
  }
}

export function residences(mesh,f,ring,night,api) {
  if(!originalResidence(f,ring))return false;
  const east=f.id===familyId, F=residenceFrame(mesh);
  const shape=east?familyRing:singleRing,S=residenceFinish(exteriorPalette(night));
  const z=east?3.342:.947;
  // The approach road is open. Keep the boundary at the rail line.
  api.solid?.(shape.map(p=>F.at(...p)),datum+z-4.866,datum+z+8.788);
  if(east){
    family(mesh,F,S,z,api);
    familyYard(mesh,F,S,api);
  }else{
    single(mesh,F,S,z,api);
    singleYard(mesh,F,S,api);
  }
  return true;
}
