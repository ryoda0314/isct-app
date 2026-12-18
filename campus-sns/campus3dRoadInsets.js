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
  const frame = (kind === "ironCover" || kind === "workshopCover") && insetFrame(ring);
  return frame ? oval(frame, .5) : ring;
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
