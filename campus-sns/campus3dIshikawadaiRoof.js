// 石川台1号館。09LD4676 のレーザー点群と正射画像を照合。
// 南西隅が原点、長手が東向きの u、短手が北向きの v。z は南の道路から。
// 計測した範囲と推定した細部は docs/ookayama-campus/ishikawadai-roof.md。
import { wallFrame, tintBy } from "./campus3dEnvelope.js";
import { fitsI1, i1xy, sillLevels } from "./campus3dIshikawadaiPlan.js";
import { GLAZING, IVORY, ROOF, SOLAR } from "./campus3dSunMaterials.js";

// Keep unrelated edits. Only retire the provisional penthouses and nine
// equally spaced cabinets at their original positions and heights.
const legacy = {
  "i1-ph1":  [27, .85, 8.3, 13.9, 34.5],
  "i1-ph1b": [28.8, .95, 4.5, 6.7, 36.8],
  "i1-ph2":  [36.8, 4.15, 3, 3, 33.3],
  "i1-ph3":  [54.8, 14.95, 7, 5.5, 37.4]
};
function originalFixture(f, ring) {
  const ac = /^i1-ac-([1-9])$/.exec(f.id);
  const old = ac ? [40.3 + 2.6*(+ac[1]-1), 1.65, 2, 2.2, 31.8] : legacy[f.id];
  if (!old || ring.length !== 4 || Math.abs(f.height-old[4]) > .01) return false;
  const [u,v,w,d] = old;
  return ring.every(([x,y],i) => {
    const s = u + (i===1 || i===2 ? w : 0), t = v + (i>1 ? d : 0);
    const [px,py] = i1xy(s+1.2,t+.35);
    return Math.hypot(x-px,y-py) < .04;
  });
}

// Five groups, including the notches at the ends of the two northern rows.
// Extents of the tables are surveyed. Module divisions are approximations.
// [west, east, south, north, mean height, columns, rows]
const eastTables = [
  [44.5,45.95,2.15,5.16,30.58,1,3], [45.95,63.3,2.15,5.99,30.58,12,4],
  [40.95,55,10.56,14.44,30.65,10,4],
  [37.8,41.8,15.9,20.35,30.58,3,4], [41.8,54.5,15.9,19.78,30.58,9,4],
  [54.5,55.98,15.9,18.1,30.57,1,2]
];
const westTables = [
  [2.8,5.96,1.55,4.65,22.99,2,3], [5.96,12.08,1.55,7.12,23.01,4,6],
  [2.19,13.3,17.36,20.34,22.96,7,3], [13.3,18.82,15.94,20.34,22.97,4,4]
];

// Radiating arms on the same boom, surveyed in plan. The two parallel
// traces in elevation sit above and below the horizontal spine.
function aerial(m, e, ground, x, y, base, angle, height, arms, paint) {
  const boom = wallFrame(m, e.at(x,y), e.at(x+Math.cos(angle),y+Math.sin(angle)), -1, ground);
  const {band, brace} = boom;
  band(-.11,.11,base,height+.09,-.11,.11,paint.dark);
  band(-.069,.069,height,height+1.48,-.069,.069,paint.metal);
  band(arms[0][0]-.13,arms.at(-1)[0]+.13,height-.062,height+.061,-.07,.07,paint.metal);
  for (const dx of [-.56,.56]) brace(dx,base,0,base+1.83,0,.077,.075,paint.metal);
  for (const [s,r,h] of arms) {
    if (h > .12) band(s-.041,s+.041,height-h,height+h,-.044,.044,paint.metal);
    for (const dz of (h > .12 ? [-h,h] : [0])) {
      const z = height+dz;
      band(s-.041,s+.041,z-.043,z+.043,-r,r,paint.bright);
    }
  }
}

function dome(m,e,color) {
  // Circular return on top of the northern penthouse. Close the crown
  // with a small cap, avoiding repeated vertices at the pole.
  const ring = (r,h,a) => e.pt(30.83+r*Math.cos(a),12.14+r*Math.sin(a),h);
  const profile = [[1.26,34.14],[1.36,34.86],[1.37,35.23],[1.24,35.76],
    [.92,36.18],[.48,36.46],[.055,36.54]];
  const step = Math.PI/10;
  for (let i=0;i<20;i++) {
    const a=i*step,b=a+step;
    for (let j=1;j<profile.length;j++) {
      const [r,h]=profile[j-1],[s,k]=profile[j];
      const norm=Math.hypot(k-h,r-s),t=(k-h)/norm;
      m.quad([ring(r,h,a),ring(r,h,b),ring(s,k,b),ring(s,k,a)],
        [e.n[1]*Math.cos((a+b)/2)*t+e.n[0]*Math.sin((a+b)/2)*t,
          -e.n[0]*Math.cos((a+b)/2)*t+e.n[1]*Math.sin((a+b)/2)*t,(r-s)/norm], color);
    }
  }
  e.band(30.77,30.89,36.525,36.55,12.08,12.20,color);
}

export function ishikawadaiRoof(m, f, ring, g0, night=0, collider=null) {
  const east = f.id==="i1-e";
  if (!east && f.id!=="i1-w") return originalFixture(f,ring);
  const deck = east ? 30.2 : 22.6;
  if (!fitsI1(f) || Math.abs(f.height-deck)>.02) return false;
  const edge = wallFrame(m,ring[0],ring[1],-1,g0);
  if (Math.abs(edge.length-(east ? 36.4 : 28.3))>.08) return false;
  const e = east ? wallFrame(m,edge.at(-28.3,0),edge.b,-1,g0) : edge;
  const color=(r,g,b,material=1)=>tintBy([r,g,b,material],1-.676*night);
  const paint = {dark:color(.225,.265,.284), metal:color(.589,.637,.663), bright:color(.827,.837,.822)};
  const {dark,metal,bright}=paint;
  const wall=[241/255*(1-.70*night),223/255*(1-.66*night),203/255*(1-.57*night),IVORY];
  const white=color(.891,.877,.838,ROOF);
  const membrane=color(.438,.596,.573,ROOF), strip=color(.339,.477,.455);
  const solar=color(.153,.197,.267,SOLAR);
  const solid=(a,b,s,t,h,k)=>{
    if(collider)collider([e.at(a,s),e.at(b,s),e.at(b,t),e.at(a,t)],g0+h,g0+k);
  };
  const box=(a,b,s,t,h,k,c)=>{
    solid(a,b,s,t,h,k);
    if(m)e.band(a,b,h,k,s,t,c);
  };
  if(m) {
    const a=east ? 28.3 : .04, b=east ? 64.66 : 28.3;
    e.band(a,b,deck-.005,deck+.034,.025,21.91,membrane);
    for (const y of [8.06,15.3]) e.band(a,b,deck+.034,deck+.053,y,y+.071,strip,false);
  }
  for(const [a,b,s,t,z,cols,rows] of (east ? eastTables : westTables)) {
    solid(a,b,s,t,deck,z+.06);
    if(!m)continue;
    const ds=(b-a)/cols, dt=(t-s)/rows;
    // The common subframe slopes gently towards the south. A narrow
    // exposed strip separates modules, with no overlaid bitmap.
    const h=v=>z+.08*((v-s)/(t-s)-.5);
    for(const d of [s+.16,t-.2])e.band(a+.11,b-.11,deck+.026,h(d)-.016,d,d+.085,dark);
    e.lip(a,b,h(t)-.024,h(s)-.024,t,s,metal);
    for(let i=0;i<cols;i++)for(let j=0;j<rows;j++) {
      const u=a+i*ds, v=s+j*dt;
      e.lip(u+.029,u+ds-.029,h(v+dt-.026),h(v+.026),v+dt-.026,v+.026,solar);
    }
  }
  // Low, flat caps where the external stairs meet the building.
  const cap=(a,b,s,t,h)=>{
    solid(a,b,s,t,deck,h);
    if(!m)return;
    e.band(a,b,deck,h-.123,s,t,wall);
    e.band(a-.071,b+.071,h-.123,h,s-.07,t+.071,white);
  };
  if(east) {
    cap(57.18,64.62,9.51,12.13,31.54);
    cap(59.34,64.62,12.13,14.8,31.54);
  } else {
    cap(.01,5.17,9.47,14.79,23.9);
    box(5.2,17.7,7.5,7.78,deck,23.53,metal);
    box(5.03,5.34,7.49,9.48,deck,23.56,metal);
    for(const x of [13.1,14.85,17.15])box(x,x+.28,4.05,7.51,deck,23.51,metal);
    box(18.9,21.79,9.7,10.17,deck,23.15,metal);
    box(21.13,22.01,9.45,10.54,deck,23.21,bright);
  }
  // Separate louvred enclosures. These are equipment envelopes rather
  // than an identification of the machines inside.
  const [a,b,s,t,h] = east ? [38.18,40.51,4.28,6.57,33.27] : [16.77,19.01,8.36,11.27,25.46];
  box(a,b,s,t,deck,h,metal);
  if(m) {
    e.face(a+.12,b-.12,deck+.41,h-.19,t+.022,dark);
    for(let k=0;k<7;k++){
      const z=deck+.51+k*(h-deck-.74)/7;
      e.face(a+.12,b-.12,z,z+.069,t+.044,bright);
    }
    for(const x of [a+.06,b-.16])e.band(x,x+.1,deck+.08,h+.087,s-.04,t+.051,bright);
    e.band(a+.14,b-.14,h,h+.16,s+.12,t-.12,dark);
    for(let j=0;j<2;j++) {
      const v=s+(j+.5)*(t-s)/2;
      e.band(a+.56,b-.56,h+.16,h+.65,v-.44,v+.44,metal);
      e.band(a+.616,b-.616,h+.65,h+.696,v-.378,v+.378,dark);
    }
  }
  if(!east)return false;

  // The upper two storeys reach farther west on the south side only.
  // Add the return above the low wing without moving any lower window.
  box(25,28.31,-.151,10.17,22.6,30.2,wall);
  if(m) {
    e.band(25,28.302,30.2,30.236,.04,10.14,membrane);
    e.band(24.94,25.16,30.19,30.65,.01,10.2,bright);
    e.band(25.16,28.315,30.19,30.65,10.014,10.2,bright);
    e.band(24.94,28.3,30.19,30.59,-.151,.018,wall);
    e.band(24.94,28.3,30.548,30.612,-.19,.21,metal);
    const end=wallFrame(m,e.at(25,0),e.at(25,10.17),-1,g0);
    for(const z of sillLevels.slice(-2)) {
      e.band(25,28.3,z-.1,z,-.247,.02,bright);
      end.band(.03,10.17,z-.089,z,0,.158,bright);
      for(const x of [1.03,5.58]){
        end.face(x,x+3.65,z,z+1.78,.014,dark);
        for(let k=0;k<4;k++){
          const u=x+.063+k*.895;
          end.face(u,u+.844,z+.06,z+1.73,.028,color(.244,.302,.355,GLAZING));
        }
        end.band(x-.031,x+3.68,z-.033,z+.027,.01,.121,metal);
      }
    }
  }
  // Two independent terrace heights and a narrow link between them.
  box(28.11,33.65,9.43,14.96,deck,34.08,wall);
  box(31.92,36.23,.43,9.43,deck,33.94,wall);
  box(28.93,31.92,7.86,9.43,deck,34.19,wall);
  solid(29.38,32.24,10.69,13.58,34.08,36.54);
  if(m) {
    e.band(28.02,33.75,34.08,34.17,9.4,15.05,membrane);
    e.band(31.86,36.3,33.94,34.03,.37,9.4,membrane);
    for(const [u,v,p,q,z] of [[28.01,33.74,9.38,15.07,34.17],[31.83,36.33,.31,9.45,34.03]]){
      for(const x of [u,v-.15])e.band(x,x+.15,z-.069,z+.302,p,q,bright);
      for(const y of [p,q-.15])e.band(u+.15,v-.15,z-.069,z+.302,y,y+.15,bright);
    }
    e.face(28.76,29.97,deck+.042,deck+2.22,14.99,dark);
    e.face(28.83,29.91,deck+.054,deck+2.155,15.007,metal);
    for(let i=0;i<4;i++)e.face(28.94,29.8,deck+.34+i*.128,deck+.4+i*.128,15.024,dark);
    dome(m,e,white);
  }
  // Visible duct paths and the two distinct antenna silhouettes.
  box(26.77,27.68,1.31,6.79,deck,32.04,metal);
  box(28.91,31.92,5.86,7.86,deck,31.51,metal);
  box(36.22,57.29,7.64,7.97,deck,30.67,metal);
  box(58.01,59.2,16.91,18.14,deck,30.92,wall);
  solid(58.46,58.74,17.39,17.67,30.92,38.03);
  solid(31.99,32.27,4.81,5.09,33.94,38.24);
  if(m) {
    e.band(31.7,32.63,34,34.39,4.37,5.54,metal);
    aerial(m,e,g0,58.6,17.53,30.92,.867,36.24,
      [[-2.06,2.1,1.125],[-1.02,1.22,.05],[.86,2.02,.72],[2.18,2.05,.68]],paint);
    aerial(m,e,g0,32.13,4.95,34.03,.94,36.78,
      [[-1.45,.44,.035],[0,.47,.052],[1.48,.45,.033]],paint);
  }
  return false;
}
