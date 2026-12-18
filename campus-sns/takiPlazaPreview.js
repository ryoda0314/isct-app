import * as THREE from "three";
import { PLYLoader } from "three/examples/jsm/loaders/PLYLoader.js";
import { TAKI_CUT_Y } from "./takiPlazaSection.js";
import { finePlaza } from "./takiPlazaDetails.js";

// PLY vertices are in 2 mm units east/up/south of the Taki ground reference.
// Both the building sections and the eye-level tours use these same coordinates.
const downloads = new Map();
function modelBytes(file) {
  if (!downloads.has(file)) {
    const download = fetch("/map-3d/taki-preview/"+file).then(async response => {
      if (!response.ok) throw new Error("Model download failed");
      const buffer=await response.arrayBuffer();
      const bytes=new Uint8Array(buffer);
      // A server may already apply Content-Encoding: gzip to this asset.
      if (bytes[0]!==0x1f || bytes[1]!==0x8b) return buffer;
      if (typeof DecompressionStream==="function") {
        const stream=new Blob([buffer]).stream().pipeThrough(new DecompressionStream("gzip"));
        return new Response(stream).arrayBuffer();
      }
      const { gunzipSync }=await import("three/examples/jsm/libs/fflate.module.js");
      return gunzipSync(bytes).buffer;
    }).catch(err => { downloads.delete(file); throw err; });
    downloads.set(file,download);
  }
  return downloads.get(file);
}

const glassOpacity=0.38;
// The exporter places glazing at the end so the depth-tested opaque pass can
// finish before either renderer composites the glass.
function glassStart(header, indexCount) {
  const range=/^comment glass_faces (\d+) (\d+)\s*$/m.exec(header);
  if (!range) return indexCount;
  const start=Number(range[1])*3, end=start+Number(range[2])*3;
  return end===indexCount ? start : indexCount;
}

// Surround the surveyed rim with a matte plane. The first strip connects the
// few centimetres of grade variation at the entrance to the level ground.
export function readPlazaGeometry(buffer) {
  const model=new PLYLoader().parse(buffer);
  model.scale(.002,.002,.002);
  model.computeBoundingBox();
  const header=new TextDecoder().decode(new Uint8Array(buffer,0,Math.min(buffer.byteLength,8192))).split("end_header")[0];
  const original=model.index.array;
  model.userData.tourKey=/^comment tour_details ([a-f0-9]{8})$/m.exec(header)?.[1];
  const glass=glassStart(header,original.length);
  model.userData.buildingCentre=model.boundingBox.getCenter(new THREE.Vector3());
  model.userData.glassStart=glass;
  const rimText=/^comment site_rim ([^\r\n]+)/m.exec(header);
  if (!rimText) return model;
  const rim=rimText[1].trim().split(/\s+/).map(s=>s.split(",").map(Number));
  const count=rim.length;
  if (count<3 || rim.some(p=>p.length!==3 || !p.every(Number.isFinite))) throw new Error("Invalid Taki Plaza site rim");
  const soil=/^comment site_soil_faces (\d+) (\d+)/m.exec(header);
  const soilStart=soil ? Number(soil[1])*3 : glass;
  const soilCount=soil ? Number(soil[2])*3 : 0;
  if (soilStart+soilCount!==glass) throw new Error("Invalid Taki Plaza soil range");
  const cx=rim.reduce((v,p)=>v+p[0],0)/count, cz=rim.reduce((v,p)=>v+p[2],0)/count;
  const positions=[], colours=[], ground=[];
  const tones=["#dcdfd5","#dfe2d8","#e7e8df","#e7e8df"].map(hex=>new THREE.Color(hex));
  const buildingVertices=model.attributes.position.count;
  for (const [ring,offset] of [0,2.5,16,2400].entries()) {
    for (const [i,[x,y,z]] of rim.entries()) {
      const dx=x-cx, dz=z-cz, scale=offset/Math.hypot(dx,dz);
      positions.push(x+scale*dx,ring===0 ? y : 0,z+scale*dz);
      colours.push(...tones[ring].toArray());
      if (ring===0) continue;
      const a=buildingVertices+(ring-1)*count+i;
      const b=buildingVertices+(ring-1)*count+(i+1)%count;
      ground.push(a,a+count,b+count,a,b+count,b);
    }
  }
  for (const [name,extra] of [["position",positions],["color",colours]]) {
    const source=model.attributes[name].array;
    const data=new Float32Array(source.length+extra.length);
    data.set(source); data.set(extra,source.length);
    model.setAttribute(name,new THREE.BufferAttribute(data,3));
  }
  // The sides and underside of the excavation belong to the earth. Keeping
  // them with the plane closes the ground behind every cut and camera angle.
  const order=new Uint32Array(ground.length+original.length);
  order.set(ground);
  order.set(original.subarray(soilStart,glass),ground.length);
  order.set(original.subarray(0,soilStart),ground.length+soilCount);
  order.set(original.subarray(glass),ground.length+glass);
  model.setIndex(new THREE.BufferAttribute(order,1));
  model.computeBoundingBox();
  model.computeBoundingSphere();
  model.userData.groundCount=ground.length+soilCount;
  model.userData.buildingVertices=buildingVertices;
  model.userData.glassStart=ground.length+glass;
  return model;
}

// A small CPU depth buffer keeps the sloping roof and intersecting interior
// walls correctly ordered even on devices where WebGL is disabled.
export function softwareRenderer(canvas) {
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas unavailable");
  const point = new THREE.Vector3(), color = new THREE.Color();
  const transform = new THREE.Matrix4(), lastTransform = new THREE.Matrix4();
  let previous = null, projected, colours, packedColours, pixels, packedPixels, depths, projectionDirty = true;
  let clipPosition, heights;
  const polygon=new Int32Array(4);
  return {
    resize(w,h,ratio) {
      canvas.width = Math.max(1,Math.round(w*ratio)); canvas.height = Math.max(1,Math.round(h*ratio));
      pixels=ctx.createImageData(canvas.width,canvas.height);
      packedPixels=new Uint32Array(pixels.data.buffer,pixels.data.byteOffset,canvas.width*canvas.height);
      depths=new Float32Array(canvas.width*canvas.height);
      projectionDirty=true;
    },
    draw(mesh,camera,cut) {
      const { geometry } = mesh, { position, color: rgb } = geometry.attributes;
      if (geometry !== previous) {
        previous = geometry;
        projectionDirty=true;
        // Two scratch vertices hold the intersection of a face and the near plane.
        projected = new Float32Array((position.count+2)*3);
        clipPosition=new Float32Array(position.count*4);
        heights=new Float32Array(position.count+2);
        colours=new Uint8Array((position.count+2)*4);
        packedColours=new Uint32Array(colours.buffer);
        for (let i=0; i<position.count; ++i) {
          heights[i]=position.getY(i);
          color.fromBufferAttribute(rgb,i).convertLinearToSRGB();
          const j=i*4;
          colours[j]=Math.round(color.r*255); colours[j+1]=Math.round(color.g*255);
          colours[j+2]=Math.round(color.b*255); colours[j+3]=255;
        }
      }
      const w = canvas.width, h = canvas.height;
      const perspective=camera.isPerspectiveCamera, near=camera.near;
      transform.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
      if (projectionDirty || !transform.equals(lastTransform)) {
        const m=transform.elements;
        for (let i=0; i<position.count; ++i) {
          point.fromBufferAttribute(position,i);
          const {x,y,z}=point;
          const cx=m[0]*x+m[4]*y+m[8]*z+m[12], cy=m[1]*x+m[5]*y+m[9]*z+m[13];
          const cz=m[2]*x+m[6]*y+m[10]*z+m[14];
          const depth=perspective ? m[3]*x+m[7]*y+m[11]*z+m[15] : 1;
          if (perspective) {
            clipPosition[i*4]=cx; clipPosition[i*4+1]=cy; clipPosition[i*4+2]=cz; clipPosition[i*4+3]=depth;
            if (depth<near) continue;
          }
          projected[i*3]=(cx/depth+1)*w/2;
          projected[i*3+1]=(1-cy/depth)*h/2;
          projected[i*3+2]=cz/depth;
        }
        lastTransform.copy(transform);
        projectionDirty=false;
      }
      depths.fill(Infinity); pixels.data.fill(0);
      const order=geometry.index.array;
      const glazing=geometry.userData.glassStart ?? order.length;
      const groundCount=geometry.userData.groundCount ?? 0;
      function rasterize(ai,bi,ci,opaque,ceiling) {
        const a=ai*3,b=bi*3,c=ci*3;
        const ay=heights[ai],by=heights[bi],cy=heights[ci];
        if (Math.min(ay,by,cy)>ceiling) return;
        const crossing=Math.max(ay,by,cy)>ceiling;
        const x0=projected[a],y0=projected[a+1],x1=projected[b],y1=projected[b+1],x2=projected[c],y2=projected[c+1];
        const denom=(y1-y2)*(x0-x2)+(x2-x1)*(y0-y2);
        if(Math.abs(denom)<1e-8) return;
        const left=Math.max(0,Math.ceil(Math.min(x0,x1,x2)-.5)),right=Math.min(w-1,Math.floor(Math.max(x0,x1,x2)-.5));
        const top=Math.max(0,Math.ceil(Math.min(y0,y1,y2)-.5)),bottom=Math.min(h-1,Math.floor(Math.max(y0,y1,y2)-.5));
        if (left>right || top>bottom) return;
        const ca=ai*4, cb=bi*4, cc=ci*4, rgba=packedColours[ai];
        const flat=opaque && rgba===packedColours[bi] && rgba===packedColours[ci];
        for(let y=top;y<=bottom;++y) for(let x=left;x<=right;++x) {
          const u=((y1-y2)*(x+.5-x2)+(x2-x1)*(y+.5-y2))/denom;
          const v=((y2-y0)*(x+.5-x2)+(x0-x2)*(y+.5-y2))/denom;
          const wgt=1-u-v;
          if(Math.min(u,v,wgt)<0) continue;
          // Under orthographic projection a fragment's height is the affine
          // interpolation of the three model heights, just as in the GPU pass.
          if(crossing && u*ay+v*by+wgt*cy>ceiling) continue;
          const z=u*projected[a+2]+v*projected[b+2]+wgt*projected[c+2], at=y*w+x;
          if(z < -1.000001 || z>1 || z>depths[at]) continue;
          const dest=4*at;
          if(opaque) {
            depths[at]=z;
            if (flat) packedPixels[at]=rgba;
            else {
              for(let k=0;k<3;k++) pixels.data[dest+k]=u*colours[ca+k]+v*colours[cb+k]+wgt*colours[cc+k];
              pixels.data[dest+3]=255;
            }
          } else {
            const underAlpha=pixels.data[dest+3]/255*(1-glassOpacity), alpha=glassOpacity+underAlpha;
            for(let k=0;k<3;k++) {
              const src=u*colours[ca+k]+v*colours[cb+k]+wgt*colours[cc+k];
              pixels.data[dest+k]=(glassOpacity*src+underAlpha*pixels.data[dest+k])/alpha;
            }
            pixels.data[dest+3]=255*alpha;
          }
        }
      }
      function nearIntersection(a,b,index) {
        const depthA=clipPosition[a*4+3], depthB=clipPosition[b*4+3];
        const t=(near-depthA)/(depthB-depthA), s=1-t;
        projected[index*3]=((s*clipPosition[a*4]+t*clipPosition[b*4])/near+1)*w/2;
        projected[index*3+1]=(1-(s*clipPosition[a*4+1]+t*clipPosition[b*4+1])/near)*h/2;
        projected[index*3+2]=-1;
        heights[index]=s*heights[a]+t*heights[b];
        for(let k=0;k<3;k++) colours[index*4+k]=Math.round(s*colours[a*4+k]+t*colours[b*4+k]);
        colours[index*4+3]=255;
      }
      for(let i=geometry.drawRange.start;i<order.length;i+=3) {
        const a=order[i], b=order[i+1], c=order[i+2], opaque=i<glazing;
        const ceiling=i<groundCount ? Infinity : cut;
        if (groundCount && i===groundCount && cut<=0) depths.fill(Infinity);
        if (!perspective) { rasterize(a,b,c,opaque,ceiling); continue; }
        const insideA=clipPosition[a*4+3]>=near, insideB=clipPosition[b*4+3]>=near, insideC=clipPosition[c*4+3]>=near;
        if (insideA && insideB && insideC) { rasterize(a,b,c,opaque,ceiling); continue; }
        if (!insideA && !insideB && !insideC) continue;
        let length=0, scratch=position.count, prev=c, prevInside=insideC;
        for(let j=0;j<3;j++) {
          const next=order[i+j], inside=clipPosition[next*4+3]>=near;
          if (inside!==prevInside) {
            nearIntersection(prev,next,scratch);
            polygon[length++]=scratch++;
          }
          if (inside) polygon[length++]=next;
          prev=next; prevInside=inside;
        }
        rasterize(polygon[0],polygon[1],polygon[2],opaque,ceiling);
        if (length===4) rasterize(polygon[0],polygon[2],polygon[3],opaque,ceiling);
      }
      ctx.putImageData(pixels,0,0);
    },
    dispose() {}
  };
}

export function createTakiPreview(stage, onProject, homePose=null) {
  function newCanvas() {
    const c=document.createElement("canvas");
    c.setAttribute("aria-hidden","true");
    stage.replaceChildren(c);
    return c;
  }
  const canvas=newCanvas(), scene=new THREE.Scene();
  // In a tall view the ground under the bottom edge can be hundreds of metres
  // in front of the plaza. Keep that ground in the orthographic depth range.
  const camera=new THREE.OrthographicCamera(-1,1,1,-1,.1,2000);
  const visitor=new THREE.PerspectiveCamera(68,1,.045,300);
  const eye=new THREE.Vector3();
  const cutPlane=new THREE.Plane(new THREE.Vector3(0,-1,0),0);
  // Three sorts opaque groups by material id. The earth is the first pass,
  // followed by the opaque section, with glass composited over both last.
  const groundMaterial=new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide});
  const material=new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide,clippingPlanes:[cutPlane]});
  const glass=new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide,transparent:true,
    clippingPlanes:[cutPlane],opacity:glassOpacity,depthWrite:false,forceSinglePass:true});
  let renderer, hardware=null;
  try {
    hardware=new THREE.WebGLRenderer({canvas, antialias:true, alpha:true, powerPreference:"low-power"});
    hardware.setClearColor(0x000000,0);
    renderer={
      resize(w,h,r) { hardware.setPixelRatio(r); hardware.setSize(w,h,false); },
      draw(mesh,camera,cut) {
        hardware.localClippingEnabled=Number.isFinite(cut);
        if (hardware.localClippingEnabled) cutPlane.constant=cut;
        hardware.render(scene,camera);
      },
      dispose() { hardware.dispose(); hardware.forceContextLoss(); },
    };
  } catch {
    renderer=softwareRenderer(newCanvas());
  }
  const centre=new THREE.Vector3(), point=new THREE.Vector3();
  const defaultYaw=homePose?.yaw ?? -1.34, defaultTilt=homePose?.tilt ?? .735;
  const anchor=new THREE.Vector3();
  let mesh=null, pending=null, cut=Infinity, yaw, tilt, zoom, active=true, frame=0, viewDirty=true;
  let panX=0, panY=0, anchorWeight=0, screenX=.5, screenY=.5, flight=null;
  let layoutScreen=[.5,.5];
  let tour=null, walkFlight=null, heading=0, pitch=0;
  let settleTimer=null, renderedWidth=0, renderedHeight=0, renderedRatio=0;
  let overview=null,detail=null,refining=null,detailRetry=0;
  function addGroups(g){
    const ground=g.userData.groundCount||0,glass=g.userData.glassStart;
    if(ground)g.addGroup(0,ground,0);
    g.addGroup(ground,glass-ground,1);
    if(glass<g.index.count)g.addGroup(glass,g.index.count-glass,2);
    return g;
  }
  function selectGeometry(){
    const close=tour || zoom>=2.8;
    if(close && overview.userData.tourKey && !detail && !refining && Date.now()>=detailRetry){
      refining=modelBytes("details.bin").then(buffer=>{
        if(!active)return;
        detail=addGroups(finePlaza(overview,buffer));
        schedule();
      }).catch(()=>{
        // A partially updated offline cache can mix revisions. Retain the
        // overview, and retry on a later visit rather than every frame.
        downloads.delete("details.bin");
        detailRetry=Date.now()+60000;
      }).finally(()=>{refining=null;});
    }
    // Keep the fast cutaway path on the CPU during pointer/flight frames.
    const settled=!flight && !walkFlight && settleTimer===null;
    mesh.geometry=detail && close && (hardware || settled)?detail:overview;
  }
  let fittedYaw,fittedTilt,xMin,yMin,xMax,yMax;
  function reset() {
    if (tour) {
      finishWalk("interrupted");
      applyShot(tour.at(-1)); updateView();
    } else focusPlace(homePose,{duration:0,screen:layoutScreen});
  }
  function setScreen([x,y]) {
    screenX=THREE.MathUtils.clamp(x,0,1); screenY=THREE.MathUtils.clamp(y,0,1);
    layoutScreen=[screenX,screenY];
    if (flight) {
      flight.screenX=flight.toX=screenX;
      flight.screenY=flight.toY=screenY;
    }
    updateView();
  }
  // Target is a point in model metres. An absent target returns to the fitted
  // whole building. Screen coordinates are fractions of the canvas so a
  // landmark can sit next to a guide card in either device orientation.
  function focusPlace(place,{duration=650,screen=layoutScreen}={}) {
    const toTarget=place?.target ? new THREE.Vector3().fromArray(place.target) : null;
    if (toTarget && ![toTarget.x,toTarget.y,toTarget.z].every(Number.isFinite)) return;
    finishWalk("interrupted"); tour=null;
    clearTimeout(settleTimer); settleTimer=null;
    const toYaw=Number.isFinite(place?.yaw) ? place.yaw : defaultYaw;
    const toTilt=Number.isFinite(place?.tilt) ? THREE.MathUtils.clamp(place.tilt,.20,1.5) : defaultTilt;
    const toZoom=Number.isFinite(place?.zoom) ? THREE.MathUtils.clamp(place.zoom,.72,8) : 1;
    const toX=THREE.MathUtils.clamp(screen[0],0,1), toY=THREE.MathUtils.clamp(screen[1],0,1);
    layoutScreen=[toX,toY];
    if (!anchorWeight && toTarget) anchor.copy(toTarget);
    const reduced=window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (!mesh || !Number.isFinite(duration) || duration<=0 || reduced) {
      flight=null;
      if (toTarget) anchor.copy(toTarget);
      yaw=toYaw; tilt=toTilt; zoom=toZoom;
      anchorWeight=toTarget ? 1 : 0;
      screenX=toX; screenY=toY; panX=0; panY=0;
    } else {
      const turn=toYaw-yaw;
      flight={start:performance.now(),duration,yaw,turn:Math.atan2(Math.sin(turn),Math.cos(turn)),
        tilt,toTilt,zoom,toZoom,anchor:anchor.clone(),toAnchor:toTarget ?? anchor.clone(),
        weight:anchorWeight,toWeight:toTarget ? 1 : 0,screenX,toX,screenY,toY,panX,panY};
    }
    updateView();
  }
  function advanceFlight(now) {
    const f=flight;
    const fraction=THREE.MathUtils.clamp((now-f.start)/f.duration,0,1);
    const t=fraction*fraction*(3-2*fraction);
    const lerp=(a,b)=>THREE.MathUtils.lerp(a,b,t);
    yaw=f.yaw+f.turn*t; tilt=lerp(f.tilt,f.toTilt);
    zoom=f.zoom*Math.pow(f.toZoom/f.zoom,t);
    anchor.lerpVectors(f.anchor,f.toAnchor,t);
    anchorWeight=lerp(f.weight,f.toWeight);
    screenX=lerp(f.screenX,f.toX); screenY=lerp(f.screenY,f.toY);
    panX=f.panX*(1-t); panY=f.panY*(1-t);
    if (fraction===1) flight=null;
    viewDirty=true;
  }
  function finishWalk(result) {
    const callback=walkFlight?.onFinish;
    walkFlight=null;
    callback?.(result);
  }
  function applyShot(shot) {
    eye.copy(shot.eye); heading=shot.heading; pitch=shot.pitch; visitor.fov=shot.fov;
  }
  function visit(story,{duration=2800,immediate=false,onFinish}={}) {
    if (!story?.shots?.length || !active) return;
    const shots=story.shots.map(({eye,look,fov,at},i,all)=>{
      if (![eye,look].every(p=>Array.isArray(p) && p.length===3 && p.every(Number.isFinite))) return null;
      const position=new THREE.Vector3().fromArray(eye);
      const vector=new THREE.Vector3().fromArray(look).sub(position);
      if (vector.lengthSq()<.0001) return null;
      return {eye:position,heading:Math.atan2(vector.x,-vector.z),pitch:Math.atan2(vector.y,Math.hypot(vector.x,vector.z)),
        fov:THREE.MathUtils.clamp(Number.isFinite(fov) ? fov : 68,35,95),
        at:Number.isFinite(at) ? THREE.MathUtils.clamp(at,0,1) : i/Math.max(1,all.length-1)};
    });
    if (shots.some((s,i)=>!s || (i>0 && s.at<=shots[i-1].at))) return;
    // Advance along the authored line segments. Interpolate distance, so turns
    // cannot round a corner through a wall. Matching velocities at each shared
    // keyframe keep a flight of stairs continuous through its intermediate steps.
    shots[0].distance=0;
    for(let i=1;i<shots.length;i++) {
      const from=shots[i-1], to=shots[i], turn=to.heading-from.heading;
      to.distance=from.distance+from.eye.distanceTo(to.eye);
      to.heading=from.heading+Math.atan2(Math.sin(turn),Math.cos(turn));
    }
    for(let i=0;i<shots.length;i++) {
      const left=shots[i-1], current=shots[i], right=shots[i+1];
      current.rate={};
      for(const key of ["distance","heading","pitch","fov"]) {
        let slope=0;
        if (left && right) {
          const before=(current[key]-left[key])/(current.at-left.at);
          const after=(right[key]-current[key])/(right.at-current.at);
          if (before*after>0) slope=2*before*after/(before+after);
        }
        current.rate[key]=slope;
      }
    }
    finishWalk("interrupted");
    flight=null; tour=shots; [screenX,screenY]=layoutScreen;
    clearTimeout(settleTimer); settleTimer=null;
    const animate=shots.length>1 && !immediate && Number.isFinite(duration) && duration>0 &&
      !window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (animate) {
      applyShot(shots[0]);
      walkFlight={start:null,duration,onFinish};
    } else {
      applyShot(shots.at(-1)); onFinish?.("complete");
    }
    updateView();
  }
  function advanceWalk(now) {
    if (walkFlight.start===null) walkFlight.start=now;
    const arrived=now>=walkFlight.start+walkFlight.duration;
    const progress=arrived ? 1 : THREE.MathUtils.clamp((now-walkFlight.start)/walkFlight.duration,0,1);
    if (progress>=tour.at(-1).at) applyShot(tour.at(-1));
    else {
      const index=tour.findIndex(s=>s.at>=progress);
      if (index===0) applyShot(tour[0]);
      else {
        const from=tour[index-1], to=tour[index];
        const span=to.at-from.at, t=(progress-from.at)/span, rest=1-t;
        function sample(key) {
          return (1+2*t)*rest*rest*from[key]+t*rest*rest*span*from.rate[key]
            +t*t*(3-2*t)*to[key]-t*t*rest*span*to.rate[key];
        }
        const distance=to.distance-from.distance;
        const along=distance ? (sample("distance")-from.distance)/distance : 0;
        eye.lerpVectors(from.eye,to.eye,THREE.MathUtils.clamp(along,0,1));
        heading=sample("heading"); pitch=sample("pitch"); visitor.fov=sample("fov");
      }
    }
    viewDirty=true;
    if (progress===1) finishWalk("complete");
  }
  function draw(now=performance.now()) {
    frame=0;
    if (!active || !mesh) return;
    const w=stage.clientWidth, h=stage.clientHeight;
    if (!w || !h) return;
    if (flight) advanceFlight(now);
    if (walkFlight) advanceWalk(now);
    const ratio=hardware ? Math.min(2,window.devicePixelRatio||1) :
      Math.min(1,Math.sqrt((flight || walkFlight || settleTimer!==null ? 90000 : 900000)/(w*h)));
    if (renderedWidth!==w || renderedHeight!==h || renderedRatio!==ratio) {
      renderer.resize(w,h,ratio);
      renderedWidth=w; renderedHeight=h; renderedRatio=ratio;
    }
    if (viewDirty && tour) {
      visitor.position.copy(eye);
      visitor.lookAt(point.set(Math.sin(heading)*Math.cos(pitch),Math.sin(pitch),-Math.cos(heading)*Math.cos(pitch)).add(eye));
      visitor.setViewOffset(w,h,(.5-screenX)*w,(.5-screenY)*h,w,h);
      visitor.updateMatrixWorld();
      viewDirty=false;
    } else if (viewDirty) {
      if (fittedYaw!==yaw || fittedTilt!==tilt) {
        camera.position.set(Math.sin(yaw)*Math.cos(tilt),Math.sin(tilt),Math.cos(yaw)*Math.cos(tilt)).multiplyScalar(800).add(centre);
        camera.lookAt(centre); camera.updateMatrixWorld();
        const positions=mesh.geometry.attributes.position;
        xMin=Infinity; yMin=Infinity; xMax=-Infinity; yMax=-Infinity;
        // Include the few vertices of the site's retaining walls among the
        // densely tessellated roof and furniture when framing the whole model.
        const count=mesh.geometry.userData.buildingVertices ?? positions.count;
        for(let i=0;i<count;i++) {
          point.fromBufferAttribute(positions,i).applyMatrix4(camera.matrixWorldInverse);
          xMin=Math.min(xMin,point.x); xMax=Math.max(xMax,point.x);
          yMin=Math.min(yMin,point.y); yMax=Math.max(yMax,point.y);
        }
        fittedYaw=yaw; fittedTilt=tilt;
      }
      const half = Math.max((xMax-xMin)*h/w,yMax-yMin)*.56/zoom;
      // Keep part of the building in reach, including after a viewport resize.
      const metresPerPixel=2*half/h;
      const limitX=Math.max(w*.22,(xMax-xMin)/(2*metresPerPixel)-w*.22);
      const limitY=Math.max(h*.22,(yMax-yMin)/(2*metresPerPixel)-h*.22);
      const fitX=(xMax+xMin)/2, fitY=(yMax+yMin)/2;
      point.copy(anchor).applyMatrix4(camera.matrixWorldInverse);
      const baseX=THREE.MathUtils.lerp(fitX,point.x,anchorWeight), baseY=THREE.MathUtils.lerp(fitY,point.y,anchorWeight);
      const offsetX=(baseX-fitX)/metresPerPixel, offsetY=(fitY-baseY)/metresPerPixel;
      panX=THREE.MathUtils.clamp(panX,Math.min(0,offsetX-limitX),Math.max(0,offsetX+limitX));
      panY=THREE.MathUtils.clamp(panY,Math.min(0,offsetY-limitY),Math.max(0,offsetY+limitY));
      const x=baseX-(panX+(screenX-.5)*w)*metresPerPixel, y=baseY+(panY+(screenY-.5)*h)*metresPerPixel;
      camera.left=x-half*w/h; camera.right=x+half*w/h;
      camera.top=y+half; camera.bottom=y-half; camera.updateProjectionMatrix();
      viewDirty=false;
    }
    selectGeometry();
    const activeCamera=tour ? visitor : camera;
    renderer.draw(mesh,activeCamera,tour ? Infinity : cut);
    onProject(position => {
      point.fromArray(position).project(activeCamera);
      if (tour && (point.z<-1 || point.z>1)) return [-1e6,-1e6];
      return [(1+point.x)*w/2,(1-point.y)*h/2];
    });
    if (flight || walkFlight) schedule();
  }
  function schedule() { if (active && !frame) frame=requestAnimationFrame(draw); }
  function updateView() { viewDirty=true; schedule(); }
  // Full-window software rasterization benefits from fewer fragments while
  // dragging. The resting frame resolves fine edges and furniture again.
  function noteInteraction() {
    if (hardware || !active) return;
    clearTimeout(settleTimer);
    settleTimer=setTimeout(()=>{ settleTimer=null; schedule(); },150);
  }
  function lookAround(dx,dy) {
    finishWalk("interrupted");
    const radians=THREE.MathUtils.degToRad(visitor.fov)/Math.max(150,stage.clientHeight);
    heading-=dx*radians; pitch=THREE.MathUtils.clamp(pitch+dy*radians,-1.43,1.43);
    updateView();
  }
  function setCut(height) {
    if ((height!==Infinity && !Number.isFinite(height)) || height===cut) return;
    cut=height;
    noteInteraction();
    schedule();
  }
  function resize() {
    if (!active) return;
    updateView();
  }
  const observer=new ResizeObserver(resize);
  observer.observe(stage);
  // A lost GL context leaves a readable, rotatable model on the same device.
  const lost=event=>{
    if (!active) return;
    event.preventDefault();
    hardware.dispose();
    hardware=null;
    renderer=softwareRenderer(newCanvas());
    renderedRatio=0;
    resize();
  };
  if(hardware) canvas.addEventListener("webglcontextlost",lost);
  reset();
  resize();
  return {
    async load(floor) {
      if (floor && Object.hasOwn(TAKI_CUT_Y,floor)) setCut(TAKI_CUT_Y[floor]);
      if (!active || mesh) return;
      if (!pending) pending=modelBytes("plaza.ply.gz").then(buffer=>{
        if (!active) return;
        overview=addGroups(readPlazaGeometry(buffer));
        centre.copy(overview.userData.buildingCentre);
        const ground=overview.userData.groundCount ?? 0;
        mesh=new THREE.Mesh(overview,[groundMaterial,material,glass]);
        mesh.onBeforeRender=(gl,scene,cam,geo,pass)=>{
          // At a low angle the foreground plane would cover the opened room.
          // Preserve its colour, then depth-test the basement against itself.
          if (pass===material && ground && !tour && cut<=0) gl.clearDepth();
        };
        scene.add(mesh);
        updateView();
      }).finally(()=>{ pending=null; });
      return pending;
    },
    setCut, focusPlace, setScreen, visit,
    get isVisiting() { return !!tour; },
    rotate(dx,dy) {
      flight=null;
      noteInteraction();
      if (tour) return lookAround(dx,dy);
      yaw-=dx*.014; tilt=Math.max(.20,Math.min(1.5,tilt+dy*.009)); updateView();
    },
    scale(factor,x=stage.clientWidth/2,y=stage.clientHeight/2) {
      if (!(factor>0) || !Number.isFinite(factor)) return;
      flight=null;
      noteInteraction();
      if (tour) {
        finishWalk("interrupted");
        const angle=2*Math.atan(Math.tan(THREE.MathUtils.degToRad(visitor.fov)/2)/factor);
        visitor.fov=THREE.MathUtils.clamp(THREE.MathUtils.radToDeg(angle),35,95);
        updateView(); return;
      }
      const next=THREE.MathUtils.clamp(zoom*factor,.72,8);
      const ratio=next/zoom, dx=x-stage.clientWidth*screenX, dy=y-stage.clientHeight*screenY;
      panX=dx+(panX-dx)*ratio;
      panY=dy+(panY-dy)*ratio;
      zoom=next; updateView();
    },
    pan(dx,dy) {
      flight=null; noteInteraction();
      if (tour) return lookAround(dx,dy);
      panX+=dx; panY+=dy; updateView();
    },
    reset,
    dispose() {
      active=false; clearTimeout(settleTimer); cancelAnimationFrame(frame); observer.disconnect();
      canvas.removeEventListener("webglcontextlost",lost);
      overview?.dispose(); detail?.dispose();
      groundMaterial.dispose(); material.dispose(); glass.dispose(); renderer.dispose(); stage.replaceChildren();
    }
  };
}
