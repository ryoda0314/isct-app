// Roof labels project the same metric vertices as the campus mesh. This
// avoids moving each marker by a fixed number of pixels at all depths.
// There is no GPU readback, and a hidden label never intercepts a tap.
import { pointInRing, toLngLat, toXY } from "./campus3dFeatures.js";
import { worldOf } from "./campus3dMesh.js";

const primary=new Set(["main","taki","lib","w9","m1","n1","i1","i6","gym","s1","w5","kuramae","s8"]);
const keyNames=new Set(["大岡山駅","緑が丘駅"]);
const mean=ring=>ring.reduce((p,q)=>[p[0]+q[0]/ring.length,p[1]+q[1]/ring.length],[0,0]);

export function labelProjection(m,position,w,h) {
  const [a,b,z]=position;
  const depth=m[3]*a+m[7]*b+m[11]*z+m[15];
  if(depth<=.05)return null;
  const x=(m[0]*a+m[4]*b+m[8]*z+m[12])/depth;
  const y=(m[1]*a+m[5]*b+m[9]*z+m[13])/depth;
  if(Math.abs(x)>1.08 || Math.abs(y)>1.15)return null;
  return [(1+x)*w*.5,(1-y)*h*.5,depth];
}

// Ignore furniture, bridges and volumes cut away by floor mode. We trace
// the top of the label against the exterior masses at steeper pitches.
export function labelSightlines(features,groundAt) {
  const blocks=[];
  for(const f of features){
    if(f.type!=="building" || f.indoor || !(f.height>=7) || f.coords?.length<3)continue;
    const p=f.coords.map(toXY),x=p.map(q=>q[0]),y=p.map(q=>q[1]);
    const l=Math.min(...x), r=Math.max(...x), b=Math.min(...y),t=Math.max(...y);
    if((r-l)*(t-b)<24)continue;
    const g=groundAt(f.groundRef||toLngLat(mean(p)));
    if(Number.isFinite(g))blocks.push({p,l,r,b,t,base:g+(f.base||0),top:g+f.height});
  }
  return (eye,xy,z)=>{
    const [x,y]=xy,dx=eye[0]-x,dy=eye[1]-y,dz=eye[2]-z,dist=Math.hypot(dx,dy);
    if(dist<5)return false;
    for(const b of blocks){
      if(b.top<Math.min(z,eye[2])+.3 || b.base>Math.max(z,eye[2]) ||
        (x<b.l&&eye[0]<b.l) || (x>b.r&&eye[0]>b.r) || (y<b.b&&eye[1]<b.b) || (y>b.t&&eye[1]>b.t))continue;
      const left=(b.l-x)/(dx||1e-8),right=(b.r-x)/(dx||1e-8);
      const bottom=(b.b-y)/(dy||1e-8),top=(b.t-y)/(dy||1e-8);
      const a=Math.max(0,Math.min(left,right),Math.min(bottom,top));
      const c=Math.min(1,Math.max(left,right),Math.max(bottom,top));
      if(c<=a || Math.min(z+dz*a,z+dz*c)>b.top)continue;
      const n=Math.min(28,Math.max(1,Math.ceil((c-a)*dist/3)));
      for(let j=0;j<n;j++){
        const s=a+(c-a)*(j+.5)/n;
        const alt=z+dz*s;
        if(alt>b.base && alt<b.top-.3 && pointInRing(x+dx*s,y+dy*s,b.p))return true;
      }
    }
    return false;
  };
}

export function campusNames({map,box,items,dem,drawState,selection}) {
  const root=document.createElement("div");
  root.className="cb3-map-names";
  root.setAttribute("aria-hidden","true");
  box.appendChild(root);
  let dirty=true, frames=null, w=0,h=0,lastRise=-1,lastMode="",blocked=null;
  const anchors=[...items.stations,...items.labels];
  for(const it of anchors) {
    root.appendChild(it.node);
    it.xy=toXY(it.l.lngLat);
    it.world=worldOf(it.xy);
    it.main=it.station?keyNames.has(it.l.full):primary.has(it.l.spot);
    it.node.classList.toggle("cb3-major",it.main);
  }
  function setBuildings(view) {
    const tower=view.find(f=>f.id==="hon-tower-top" && f.coords?.length>2);
    const ground=ll=>dem.groundAt(ll);
    blocked=labelSightlines(view,ground);
    for(const it of anchors) {
      const onTower=it.l.spot==="main" && tower;
      it.xy=onTower?mean(tower.coords.map(toXY)):toXY(it.l.lngLat);
      it.world=worldOf(it.xy);
      it.ground=ground(onTower ? tower.groundRef||toLngLat(it.xy) : it.l.lngLat);
      it.roof=onTower?tower.height:(it.station?7:it.l.h);
      it.visible=undefined;
    }
    dirty=true;
  }
  function paint() {
    const {matrix:M,rise,mode,walk}=drawState();
    const pitch=map.getPitch();
    const hide=walk || mode==="off" || pitch>72;
    if(root.hidden!==hide)root.hidden=hide;
    if(hide) {dirty=true;return;}
    const width=map.transform.width,height=map.transform.height;
    if(!M || !width || !height)return;
    if(!dirty && width===w && height===h && mode===lastMode && rise===lastRise &&
      frames && frames.every((v,i)=>v===M[i]))return;
    frames=Array.from(M);w=width;h=height;
    lastMode=mode;lastRise=rise;dirty=false;
    const zoom=map.getZoom(), compact=w<640, detail=mode==="all";
    const ll=map.getCenter(),center=toXY([ll.lng,ll.lat]);
    const camera=map.transform.getCameraLngLat?.();
    const eye=camera?[...toXY([camera.lng,camera.lat]),map.transform.getCameraAltitude?.()]:null;
    const placement=[],pending=[];
    const pin=selection();
    if(pin)placement.push(pin);
    const clear=(box)=>!placement.some(q=>box[0]<q[2]&&box[2]>q[0]&&box[1]<q[3]&&box[3]>q[1]);
    for(const it of anchors) {
      const {station,l,main,xy,world}=it;
      it.show=false;
      if(it.node.classList.contains("cb-hl") || it.node.classList.contains("cb-hostcut"))continue;
      if(mode==="landmarks" && !main)continue;
      const dist=Math.hypot(xy[0]-center[0],xy[1]-center[1]);
      if(station && !main && zoom>16.75)continue;
      if(!station && zoom<(main?15.5:l.mapped&&!l.small?16.08:18))continue;
      const limit=(w+height)*.49*63200/(2**zoom);
      if(dist>limit*(main?1.42:1.06)+43 && zoom>=16.5)continue;
      const floor=Number.isFinite(it.ground)?it.ground:30;
      const roof=floor+rise*(it.roof??l.h??0)+.45;
      const screen=labelProjection(M,[world[0],world[1],roof],w,h);
      if(!screen)continue;
      const x=Math.round(screen[0]),y=Math.round(screen[1]-(station?7:main?17:10));
      if(x<9 || y<14 || x>w-9 || y>h-20 || (!main && pitch>42 && y<h*.115))continue;
      if(blocked && eye && pitch>37 && rise>.94 && blocked(eye,xy,roof+3.1))continue;
      if(!it.sz)it.sz=[it.node.offsetWidth,it.node.offsetHeight];
      if(!it.sz[0]){it.sz=null;continue;}
      const margin=detail?3:compact?8:12;
      const hw=it.sz[0]/2,hh=it.sz[1]/2;
      if(x-hw<5 || x+hw>w-5 || y-hh<4 || y+hh>h-12)continue;
      const box=[x-hw-margin,y-hh-margin*.65,x+hw+margin,y+hh+margin*.65];
      const score=(main?10000:0)+(station?2050:0)+(l.mapped?1700:0)+(l.spot==="main"?2600:0)-dist-.08*(h-y);
      pending.push({it,box,x,y,score});
    }
    const cap=detail?Infinity:Math.max(5,Math.floor(w*h/(compact?39500:37500)));
    pending.sort((a,b)=>b.score-a.score);
    for(const item of pending){
      if(placement.length>=cap)break;
      if(!clear(item.box))continue;
      placement.push(item.box);
      const {it,x,y}=item;
      it.show=true;
      if(x!==it.x||y!==it.y){
        it.x=x;it.y=y;
        it.node.style.transform="translate("+x+"px,"+y+"px) translate(-50%,-50%)";
      }
    }
    for(const it of anchors)if(it.visible!==it.show){
      it.node.classList.toggle("cb-off",!it.show);
      it.visible=it.show;
    }
  }
  map.on("render",paint);
  return {
    setBuildings,
    // Use the last actually drawn rectangles. The label container itself
    // never eats a pan, two-finger rotation or a long press.
    spotAt({x,y}) {
      if(root.hidden)return null;
      let choice=null,best=Infinity;
      for(const it of anchors) {
        if(!it.visible || !it.sz)continue;
        const id=it.station && it.l.full==="大岡山駅" ? "eki" : it.l.spot;
        if(!id)continue;
        const a=Math.abs(x-it.x),b=Math.abs(y-it.y);
        if(a>it.sz[0]*.5+5 || b>it.sz[1]*.5+6)continue;
        if(a*a+b*b<best){best=a*a+b*b;choice=id;}
      }
      return choice;
    },
    invalidate(clear=false){dirty=true;if(clear)for(const it of anchors)it.sz=null;map.triggerRepaint();},
    remove(){map.off("render",paint);root.remove();}
  };
}
