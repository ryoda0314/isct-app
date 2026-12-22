import { driveHardware } from "./campus3dTsubameDrain.js";
import { laneHatch } from "./campus3dWestLaneMetal.js";

// The four surveyed corners run along the long edge, then across the fitting.
function insetFrame([a, b, , d]) {
  const dx = b[0] - a[0], dy = b[1] - a[1], ex = d[0] - a[0], ey = d[1] - a[1];
  const length = Math.hypot(dx, dy), width = Math.hypot(ex, ey);
  if (Math.min(length, width) < .08) return null;
  return { length, width, at: (s, t) => [a[0] + dx*s/length + ex*t/width, a[1] + dy*s/length + ey*t/width] };
}

function oval(frame, radius) {
  return Array.from({length: 40}, (_, i) => {
    const angle = 2*Math.PI*i/40;
    return frame.at(frame.length*(.5+radius*Math.cos(angle)), frame.width*(.5+radius*Math.sin(angle)));
  });
}

export function roadInsetFootprint(ring, kind) {
  const frame = (kind === "ironCover" || kind === "workshopCover" || kind === "plazaHatch") && insetFrame(ring);
  return frame ? oval(frame, .5) : ring;
}

// A continuous bevel from the full-height guard island to the dropped
// crossing. Only the low stones have the slotted metal inserts seen
// beside the warning blocks in IMG_1549 at 189.073 and 202.86 s.
export function junctionKerb(mesh,ring,rise,height,tone,pale=0,gateMetal=0){
  const n=rise.length;
  const grey=["#a19d94","#afaaa0","#a5a19c","#a9a9a1","#b6b0a7"]
    .map(light=>tone({light,dark:"#53514f"}));
  const concrete=pale && ["#e4e1d9","#eae7df","#dcdad6"].map(light=>tone({light,dark:"#696863"}));
  const up=[0,0,1],shadow=tone({light:"#585550",dark:"#2b2a28"});
  const bronze=tone({light:"#98754f",dark:"#514534"});
  const sheen=rgb=>[rgb[0],rgb[1],rgb[2],gateMetal];
  const grate=gateMetal && sheen(tone({light:"#868992",dark:"#505359"}));
  const rib=gateMetal && sheen(tone({light:"#c6b48e",dark:"#8c7e66"}));
  const top=ring.map(p=>height(p));
  for(let i=1;i<n;i++){
    const a=ring[i-1],b=ring[i],c=ring[2*n-1-i],d=ring[2*n-i];
    const dx=b[0]-a[0],dy=b[1]-a[1],length=Math.hypot(dx,dy);
    const count=Math.max(1,Math.round(length/.59));
    const front=[dy/length,-dx/length,0],back=[-front[0],-front[1],0];
    const point=(s,t,h=0,base=false)=>{
      const u=1-s,v=1-t;
      const z=(top[i-1]*u+top[i]*s)*v+(top[2*n-i]*u+top[2*n-i-1]*s)*t;
      return [[(a[0]*v+d[0]*t)*u+(b[0]*v+c[0]*t)*s,(a[1]*v+d[1]*t)*u+(b[1]*v+c[1]*t)*s],
        z+h+(base?0:rise[i-1]*u+rise[i]*s)];
    };
    const strip=(l,r,t,h,T,H,normal,col,low=false)=>
      mesh.quad([point(l,t,h,low),point(r,t,h,low),point(r,T,H),point(l,T,H)],normal,col);
    strip(0,1,0,-.075,0,-.011,front,grey[i%5],true);
    strip(0,1,1,-.075,1,0,back,grey[(i+1)%5],true);
    for(let j=0;j<count;j++){
      const u=j/count,v=(j+1)/count,w=.008/length;
      const shade=i<=pale?concrete[(i*2+j)%3]:grey[(i*2+j)%grey.length];
      strip(u,v,0,-.011,.048,0,[front[0]*.65,front[1]*.65,.76],shade);
      strip(u,v-w,.048,0,1,0,up,shade);
      strip(v-w,v,.048,0,1,0,up,shadow);
      if(Math.max(rise[i-1],rise[i])>.036)continue;
      if(grate && i>=n-5){
        // 1549 202.860 s. Three thin slots across each narrow
        // section, with a light edge visible along the opening.
        const cells=Math.max(2,Math.round((v-u)*length/.147));
        for(let k=0;k<cells;k++){
          const step=(v-u)/cells,p=u+step*k,q=p+step-w*.68;
          strip(p,q,.047,.002,.578,.002,up,grate);
          for(let r=0;r<3;r++){
            const a=p+step*.145,b=q-step*.145,t=.115+.154*r;
            strip(a,b,t,.004,t+.046,.004,up,shadow);
            strip(a,b,t+.046,.004,t+.068,.006,up,rib);
          }
        }
        continue;
      }
      for(let k=0;k<3;k++){
        const p=u+(v-u)*k/3,q=p+(v-u)/3;
        strip(p,q-w,.804,.002,1,.002,up,bronze);
        for(let slot=0;slot<3;slot++){
          const t=.829+slot*.052;
          strip(p+(q-p)*.17,q-(q-p)*.17,t,.004,t+.022,.004,up,shadow);
        }
      }
    }
  }
}

export function drawRoadHardware(mesh, ring, kind, height, tone) {
  const frame = insetFrame(ring);
  if (!frame) return;
  const { length, width, at } = frame;
  const steel = tone({light:"#92918c", dark:"#494b4d"});
  const iron = tone({light:"#605e58", dark:"#353639"});
  const slot = tone({light:"#373738", dark:"#232527"});
  const up = [0,0,1];
  const face = (points, lift, color) => mesh.polygon([points], p => height(p)+lift, up, color);
  function rect(s, t, end, edge, lift, color) {
    mesh.quad([at(s,t), at(end,t), at(end,edge), at(s,edge)].map(p => [p,height(p)+lift]), up, color);
  }
  if (kind === "driveGrate" || kind === "drivePit" || kind === "driveFrame") {
    return driveHardware(kind,frame,face,rect);
  }
  if (kind === "gateTracks") {
    // Cut the two channels into a flush sill. Resolve the change of
    // gradient under the east jamb in the same datum as the grate.
    const bed = tone({light:"#aca79b",dark:"#4c4944"});
    const bright = tone({light:"#d5cec3",dark:"#646260"});
    const pieces = Math.ceil(length / .219);
    for(let i=0;i<pieces;i++){
      const a=length*i/pieces,b=length*(i+1)/pieces;
      rect(a,0,b,width,.019,bed);
      for(const v of [.039,width-.039]){
        rect(a,v-.037,b,v+.037,.023,iron);
        rect(a,v-.014,b,v+.016,.026,slot);
        rect(a,v-.025,b,v-.014,.029,bright);
      }
      if(i%5===3)rect(a,.072,a+.006,width-.072,.024,iron);
    }
    return;
  }
  if (kind === "laneHatch") return laneHatch(frame,face,rect,{slot,iron,steel,tone});
  if (kind === "graniteCourse" || kind === "slotDrain") {
    const granite = kind === "graniteCourse";
    const count = Math.max(1, Math.round(length / (granite ? .57 : .82)));
    const pitch = length / count;
    const stones = ["#bbb9b0", "#aeafa9", "#c4c1b9", "#b9b6b0"].map(light => tone({light, dark:"#555957"}));
    for (let i = 0; i < count; i++) {
      const a = i * pitch, b = (i + 1) * pitch;
      rect(a, 0, b, width, .020, granite ? iron : slot);
      if (granite) {
        rect(a+.004, .003, b-.004, width-.003, .025, stones[i % stones.length]);
      } else {
        // The narrow shopfront drain has longitudinal bars, joined by short cross ties.
        for (let k = 0; k < 6; k++) rect(a+.008, k*width/6, b-.008, (k+.40)*width/6, .029, steel);
        for (let k = 0; k < 4; k++) rect(a+(k+.5)*pitch/4, 0, a+(k+.5)*pitch/4+.013, width, .025, iron);
      }
    }
    return;
  }
  if (kind === "cycleCover") {
    // IMG_1138 26.583–27.568 s. The square concrete frame cuts the
    // brick courses. The round insert has two small opposed key slots.
    const rim=tone({light:"#999892",dark:"#575a5c"});
    const faceTone=tone({light:"#777577",dark:"#414147"});
    rect(0,0,length,width,.014,slot);
    rect(.009,.009,length-.009,width-.009,.016,rim);
    face(oval(frame,.411),.018,slot);
    face(oval(frame,.393),.020,faceTone);
    for(let i=-11;i<=11;i++){
      const x=i*length*.033,dy=width*Math.sqrt(.375**2-(i*.033)**2);
      rect(length*.5+x-.003,width*.5-dy,length*.5+x+.003,width*.5+dy,.022,iron);
    }
    for(const sign of [-1,1]){
      const u=length*.5+sign*.15,v=width*.5-sign*.149;
      rect(u-.016,v-.011,u+.016,v+.011,.024,slot);
    }
    return;
  }
  if (kind === "workshopCover") {
    // IMG_1138 19.540. Two dark lifting slots, offset on the diagonal.
    // The pitch of the small raised diamonds is estimated.
    face(oval(frame,.50),.016,slot);
    face(oval(frame,.478),.021,iron);
    const ridge=tone({light:"#77736e",dark:"#404046"});
    for(let i=-6;i<=6;i++)for(let j=-6;j<=6;j++){
      const u=i*.066+.033*(j&1), v=j*.066;
      if(u*u+v*v>.425**2 || Math.hypot(Math.abs(u)-.32,v+.255*u)<.077)continue;
      const s=length*(u+.5),t=width*(v+.5);
      face([at(s-.012,t),at(s,t-.009),at(s+.012,t),at(s,t+.009)],.023,ridge);
    }
    for (const sign of [-1,1]) {
      const s=length*(.5+.32*sign),t=width*(.5-.081*sign);
      rect(s-.019,t-.014,s+.019,t+.014,.024,slot);
    }
    return;
  }
  if (kind === "plazaHatch") {
    // IMG_1549 186.120 / 187.105. A square-edged access leaf set in a
    // round metal frame. Follow the slope of the stone landing.
    const inset=tone({light:"#736d69",dark:"#383635"});
    const panel=(a,b,c,d,z,color)=>rect(a*length,b*width,c*length,d*width,z,color);
    face(oval(frame,.5),.018,slot);
    face(oval(frame,.482),.021,steel);
    face(oval(frame,.455),.024,slot);
    face(oval(frame,.444),.027,iron);
    panel(.183,.193,.817,.807,.03,slot);
    panel(.197,.205,.803,.795,.033,inset);
    for(const a of [.25,.734]){
      panel(a,.432,a+.019,.568,.036,slot);
      panel(a+.008,.45,a+.012,.551,.039,steel);
    }
    panel(.441,.417,.559,.583,.036,slot);
    panel(.455,.434,.545,.565,.039,steel);
    panel(.467,.45,.533,.55,.042,iron);
    for(const x of [.341,.652])panel(x,.821,x+.055,.852,.032,steel);
    return;
  }
  if (kind === "ringHatch") {
    const band=(r1,r2,z,col)=>{
      const a=oval(frame,r1),b=oval(frame,r2);
      for(let i=0;i<a.length;i++){
        const j=(i+1)%a.length;
        mesh.quad([a[i],a[j],b[j],b[i]].map(p=>[p,height(p)+z]),up,col);
      }
    };
    band(.5,.482,.018,slot);
    band(.482,.456,.021,iron);
    band(.456,.445,.022,steel);
    for(const x of [.12,.88]){
      rect((x-.041)*length,width*.442,(x+.041)*length,width*.558,.022,iron);
      rect((x-.022)*length,width*.478,(x+.022)*length,width*.522,.024,slot);
    }
    return;
  }
  if (kind === "ironCover") {
    face(oval(frame,.50), .016, slot);
    face(oval(frame,.478), .020, steel);
    face(oval(frame,.455), .024, iron);
    // Three concentric rows of raised, broken ribs cast into the lid.
    for (const [r, count] of [[.15,8],[.28,13],[.39,18]]) {
      for (let k=0; k<count; k++) {
        const a = (k+r)*2*Math.PI/count, b = a+4.4/count;
        const on = (t,rad) => at(length*(.5+rad*Math.cos(t)), width*(.5+rad*Math.sin(t)));
        face([on(a,r),on(b,r),on(b,r+.023),on(a,r+.023)],.028,steel);
      }
    }
    rect(length*.45,width*.47,length*.55,width*.51,.030,slot);
    return;
  }
  const rim = kind === "grate" ? .018 : .023;
  if (kind === "grate") {
    rect(0,0,length,width,.012,slot);
    const bars = Math.max(1,Math.round(length/.046));
    for(let i=0; i<bars; i++) {
      const s = i*length/bars;
      rect(s,0,s+.012,width,.026,steel);
    }
    rect(0,width*.48,length,width*.52,.022,iron);
    // Individual lift-out sections sit in the continuous pair of angle irons.
    const sections = Math.max(1,Math.round(length/.75));
    for(let i=1; i<sections; i++) rect(i*length/sections-.01,0,i*length/sections+.01,width,.029,iron);
  } else {
    rect(length*.12,width*.14,length*.20,width*.17,.026,slot);
    rect(length*.80,width*.83,length*.88,width*.86,.026,slot);
  }
  rect(0,0,length,rim,.028,steel);
  rect(0,width-rim,length,width,.028,steel);
  rect(0,0,rim,width,.028,steel);
  rect(length-rim,0,length,width,.028,steel);
}
