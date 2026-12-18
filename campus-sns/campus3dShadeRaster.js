import { toXY } from "./campusCoordinates.js";
import { slopeLight } from "./campus3dNorthRelief.js";
import { treeSeason } from "./campus3dEnv.js";
import { renderPaving } from "./campus3dPaverShade.js";

// Project the same boughs and terminal foliage clusters that the 3D tree builder
// produced. MapLibre drapes the resulting shade over slopes, kerbs and road markings.
const CELL = 48, SIZE = 256, TAU = 2*Math.PI;
export const SHADE_TILE=SIZE;
function cells(box, visit) {
  for (let x=Math.floor(box[0]/CELL); x<=Math.floor(box[2]/CELL); x++)
    for (let y=Math.floor(box[1]/CELL); y<=Math.floor(box[3]/CELL); y++) visit(x+","+y);
}
function tileCorner(x,y,n) {
  return toXY([x/n*360-180, Math.atan(Math.sinh(Math.PI*(1-2*y/n)))*180/Math.PI]);
}
function projectTree(tree, dx, dy, leaf) {
  const wood = new Path2D(), foliage = new Path2D();
  const foot=([x,y,z,r]) => [x+(z-tree.base)*dx,y+(z-tree.base)*dy,r];
  function limb(points) {
    let start=foot(points[0]);
    for (let i=1;i<points.length;i++) {
      const end=foot(points[i]), vx=end[0]-start[0], vy=end[1]-start[1], len=Math.hypot(vx,vy);
      if (len>.008) {
        const nx=-vy/len, ny=vx/len;
        wood.moveTo(start[0]+nx*start[2],start[1]+ny*start[2]);
        wood.lineTo(end[0]+nx*end[2],end[1]+ny*end[2]);
        wood.lineTo(end[0]-nx*end[2],end[1]-ny*end[2]);
        wood.lineTo(start[0]-nx*start[2],start[1]-ny*start[2]); wood.closePath();
      }
      start=end;
    }
  }
  if(!tree.promenade || !tree.limbs.length)
    limb([[tree.x,tree.y,tree.base,tree.radius],[tree.x,tree.y,tree.base+tree.h*.64,tree.radius*.38]]);
  tree.limbs.forEach(limb);
  tree.crowns.forEach((c,i) => {
    if (leaf<.04) return;
    const [x,y,r]=foot(c), phase=i*2.39996, spread=r*Math.sqrt(leaf);
    if(tree.promenade) {
      // Project the terminal twigs instead of filling a disc around the
      // tip. Thinning exposes the gaps and does not shorten the branches.
      const [a,b]=foot(c.slice(5));
      const vx=x-a, vy=y-b, length=Math.hypot(vx,vy)||1;
      for(let j=0;j<6;j++){
        const side=j%2?-1:1, u=.32+.15*j;
        const off=side*r*(.203+.097*Math.cos(phase+j));
        const cx=a+vx*u-vy/length*off, cy=b+vy*u+vx/length*off;
        const rx=spread*(.38+.08*Math.sin(phase+j)), ry=rx*.532;
        const angle=Math.atan2(vy,vx)+side*(.46+.4*Math.cos(phase-j));
        foliage.moveTo(cx+rx*Math.cos(angle),cy+rx*Math.sin(angle));
        foliage.ellipse(cx,cy,rx,ry,angle,0,TAU);
      }
      return;
    }
    // Five groups per terminal shoot leave apertures between adjacent twigs.
    for(let k=0;k<5;k++) {
      const a=phase+k*2.39996, d=spread*(.13+.16*k);
      const px=x+d*Math.cos(a), py=y+d*Math.sin(a);
      const rx=Math.max(.035,spread*(.48-.024*k)), ry=rx*(.72+.14*Math.abs(Math.sin(phase)));
      foliage.moveTo(px+rx*Math.cos(a),py+rx*Math.sin(a)); foliage.ellipse(px,py,rx,ry,a,0,TAU);
    }
  });
  return { wood, foliage };
}

export function projectBlock({xy,base,heights,deck=false,fine=false,suspended=false},dx,dy) {
  const toe=xy.map(([x,y])=>[x+base*dx,y+base*dy]);
  const cap=xy.map(([x,y],i)=>[x+heights[i]*dx,y+heights[i]*dy]);
  const box=[Infinity,Infinity,-Infinity,-Infinity];
  const covered=deck||suspended;
  // Include the vertical projection too. It can lie several map tiles
  // away from the sun shadow when looking under the library or bridge.
  for(const [x,y] of covered?[...xy,...toe,...cap]:[...toe,...cap]) {
    box[0]=Math.min(box[0],x-2); box[1]=Math.min(box[1],y-2);
    box[2]=Math.max(box[2],x+2); box[3]=Math.max(box[3],y+2);
  }
  return {toe,cap,box,base,xy,covered,deck,fine,penumbra:Math.min(1.16,.018+.032*Math.max(...heights))};
}

function blockShape({toe,cap,base,xy,covered}) {
  // Every subpath has the same winding. This gives a single uniform
  // shadow even where a wall, its roof and a second wing overlap.
  const path=new Path2D();
  function poly(p) {
    let a=0;
    for(let i=0,j=p.length-1;i<p.length;j=i++) a+=p[j][0]*p[i][1]-p[i][0]*p[j][1];
    if(a<0) p=p.slice().reverse();
    path.moveTo(...p[0]);
    for(let i=1;i<p.length;i++) path.lineTo(...p[i]);
    path.closePath();
  }
  poly(cap);
  for(let i=0,j=cap.length-1;i<cap.length;j=i++) poly([toe[j],toe[i],cap[i],cap[j]]);
  let foot;
  if(base<=.46||covered) {
    foot=new Path2D();
    foot.moveTo(...xy[0]);
    for(let i=1;i<xy.length;i++) foot.lineTo(...xy[i]);
    foot.closePath();
  }
  return {path,foot};
}

// One projection per solar angle and foliage state. Both the draped
// raster and raised pavement pages use this same index and the same ink.
export function shadeRaster(ready) {
  let index=new Map(), relief=null, shadeKey="", direct=1;
  let scene, projection, cancelPages, canvas;
  function entries(left,bottom,right,top) {
    const visible=new Set();
    cells([left,bottom,right,top],cell=>{
      for(const shape of index.get(cell)||[]) {
        const b=shape.box;
        if (b[0]<=right && b[2]>=left && b[1]<=top && b[3]>=bottom) visible.add(shape);
      }
    });
    return visible;
  }
  function paint(ctx,visible,z) {
    ctx.fillStyle="#354055";
    ctx.lineJoin="round";
    ctx.globalAlpha=direct;
    for(const entry of visible) if(entry.cap && (!entry.fine||z>=18)) {
      entry.shape ??= blockShape(entry);
      if(!direct)continue;
      const {path}=entry.shape;
      if(z>=18) {
        // Broad penumbra at roof level, much narrower on low walls and signs.
        ctx.lineWidth=entry.penumbra*1.75;
        ctx.strokeStyle="rgba(47,60,75,.16)";
        ctx.stroke(path);
        ctx.lineWidth=entry.penumbra*.68;
        ctx.strokeStyle="rgba(47,60,75,.24)";
        ctx.stroke(path);
      }
      ctx.fill(path);
    }
    // The sky is also occluded directly under a canopy, even when its
    // hard shadow falls elsewhere. Contact falls off within a few steps.
    ctx.globalAlpha=1;
    if(z>=16)for(const entry of visible) if(entry.shape?.foot && (!entry.fine||z>=18)) {
      const {foot}=entry.shape;
      if(entry.covered) {
        ctx.fillStyle=entry.deck?"rgba(25,31,38,.76)":"rgba(28,35,45,.64)";
        ctx.fill(foot);
      }
      if(z<17)continue;
      const r=entry.fine?.44:entry.covered?1.17:1;
      ctx.lineWidth=3.25*r;
      ctx.strokeStyle="rgba(44,50,62,.105)";
      ctx.stroke(foot);
      ctx.lineWidth=1.24*r;
      ctx.strokeStyle="rgba(35,41,50,.235)";
      ctx.stroke(foot);
      ctx.lineWidth=.38*r;
      ctx.strokeStyle="rgba(24,29,37,.52)";
      ctx.stroke(foot);
    }
    ctx.fillStyle="rgba(32,37,47,.72)";
    for(const entry of visible) {
      if (!entry.tree) continue;
      const {x,y,spread}=entry.tree;
      if(z>=17&&spread>1.3){
        const radius=Math.max(.6,spread*.79);
        const tone=ctx.createRadialGradient(x,y,.06,x,y,radius);
        tone.addColorStop(0,"rgba(25,31,28,.47)");
        tone.addColorStop(.46,"rgba(44,50,30,.18)");
        tone.addColorStop(1,"rgba(40,45,31,0)");
        ctx.fillStyle=tone;ctx.fillRect(x-radius,y-radius,radius*2,radius*2);
        ctx.fillStyle="rgba(32,37,47,.72)";
      }
      if(!direct)continue;
      entry.shape ??= projectTree(entry.tree,entry.dx,entry.dy,entry.leaf);
      ctx.globalAlpha=direct;
      ctx.fill(entry.shape.foliage);
      ctx.globalAlpha=1;
    }
    ctx.fillStyle="rgba(28,33,42,.93)";
    ctx.globalAlpha=direct;
    if(direct)for(const entry of visible) if(entry.tree) ctx.fill(entry.shape.wood);
  }
  function paintPage(ctx,left,bottom,right,top) {
    const visible=entries(left,bottom,right,top);
    if(!visible.size)return false;
    paint(ctx,visible,20);
    return true;
  }
  function rebuild({sun, day, plants}) {
    const {trees,blocks,hasRelief}=scene;
    const {az,el,light,strength:gain}=sun;
    const dx=gain ? sun.dx : 0, dy=gain ? sun.dy : 0;
    index=new Map();
    if(!hasRelief||!gain)relief=null;
    if(hasRelief&&gain&&(!relief||shadeKey!==az+"/"+el)){
      relief=slopeLight(light);shadeKey=az+"/"+el;
    }
    for(const block of blocks) {
      const entry=projectBlock(block,dx,dy);
      cells(entry.box,cell=>{ if (!index.has(cell)) index.set(cell,[]); index.get(cell).push(entry); });
    }
    for(const tree of trees) {
      const crown=tree.spread, reach=tree.h*1.2;
      const box=[tree.x+Math.min(0,reach*dx)-crown,tree.y+Math.min(0,reach*dy)-crown,
        tree.x+Math.max(0,reach*dx)+crown,tree.y+Math.max(0,reach*dy)+crown];
      const leaf=Number.isFinite(day) ? treeSeason(tree,day).shade : plants?.[tree.species]?.leaf ?? 1;
      const entry={tree,box,dx,dy,leaf,shape:null};
      cells(box,cell=>{ if (!index.has(cell)) index.set(cell,[]); index.get(cell).push(entry); });
    }
  }
  function setFrame(frame,nextScene) {
    cancelPages?.();
    if(nextScene)scene=nextScene;
    if(!scene)return;
    if(nextScene || projection!==frame.projection) {
      rebuild(frame);
      projection=frame.projection;
    }
    direct=frame.direct;
    if(scene.coverage)cancelPages=renderPaving(scene.coverage,scene.lite,paintPage,
      atlas=>ready(frame.version,atlas));
  }
  function tile(request, pixels=true) {
    const [z,x,y]=request.split("://")[1].split("?")[0].split("/").map(Number), n=2**z;
    const [left,top]=tileCorner(x,y,n),[right,bottom]=tileCorner(x+1,y+1,n);
    const visible=entries(left,bottom,right,top);
    const stencil=relief && right>relief.left && left<relief.left+relief.width && bottom<relief.top && top>relief.top-relief.height;
    if(!visible.size && !stencil)return null;
    // Reuse a single CPU canvas. Each snapshot owns its pixels before
    // starting the next tile. This keeps mobile canvas memory bounded.
    const c=canvas ||= typeof OffscreenCanvas==="function"
      ? new OffscreenCanvas(SIZE,SIZE) : document.createElement("canvas");
    if(c.width!==SIZE || c.height!==SIZE)c.width=c.height=SIZE;
    const ctx=c.getContext("2d",{willReadFrequently:true}), sx=SIZE/(right-left), sy=SIZE/(top-bottom);
    ctx.setTransform(1,0,0,1,0,0);
    ctx.globalAlpha=1;
    ctx.clearRect(0,0,SIZE,SIZE);
    if(stencil)ctx.drawImage(relief.canvas,(relief.left-left)*sx,(top-relief.top)*sy,relief.width*sx,relief.height*sy);
    ctx.setTransform(sx,0,0,-sy,-left*sx,top*sy);
    paint(ctx,visible,z);
    return pixels ? ctx.getImageData(0,0,SIZE,SIZE) : c;
  }
  function clear() {
    cancelPages?.();
    cancelPages=null;
    canvas=scene=relief=projection=null;
    index.clear();
  }
  return {setFrame,tile,clear};
}
