// 石川台4号館。軸は既存モデルの北西隅から東・北。詳細は ishikawadai-4.md。
import { northFourHall } from "./campus3dIshikawadaiFourHall.js";
import { approach } from "./campus3dEntrance.js";
import { southFour } from "./campus3dIshikawadaiFourSouth.js";
import { originalFour } from "./campus3dEntrancePlan.js";
import { westLane } from "./campus3dIshikawadaiRoad.js";
import { wallFrame, tintBy, up } from "./campus3dEnvelope.js";
import { GLAZING, ROOF, WHITE_METAL, POLISHED_STEEL, BLUE_GLASS } from "./campus3dSunMaterials.js";

// Four rows set back behind a heavy concrete grid. The opening on the
// northernmost west bay only has a small window high in its back wall.
function grids(F,S,west,h) {
  const {band,face,length:L}=F, bay=L/6;
  const d=west ? .966 : .637;
  face(0,L,-2.722,h,.004,S.concrete);
  for(let j=0;j<=6;j++){
    const x=j*bay;
    band(Math.max(0,x-.37),Math.min(L,x+.37),-2.4,h,-.043,d,S.outer);
  }
  for(let i=0;i<4;i++){
    const z=1.46+i*3.4,t=z+2.56;
    band(.04,L-.04,z-.84,z,-.012,d+.019,S.outer);
    face(.05,L-.05,z-.042,z,d+.035,S.trim);
    for(let j=0;j<6;j++){
      const a=j*bay+.37,b=(j+1)*bay-.37;
      face(a,b,z,t,.022,tintBy(S.shade,.68),tintBy(S.deep,.59));
      for(const u of [a,b]){
        F.band(u-.001,u+.001,z,t,.068,d-.072,tintBy(S.shade,.864));
      }
      // The head and side returns sit in shade, even when the thick
      // outer beams catch the evening sun.
      band(a+.005,b-.005,t-.056,t+.003,.015,d-.064,S.deep);
      const small=west && j===0;
      const x=small?a+.53:a+.16,y=small?x+.62:b-.16;
      const sill=small?z+1.32:z+.39,head=small?sill+.56:t-.15;
      face(x,y,sill,head,.04,S.ink);
      const lit=S.night>.4&&(i*7+j*3)%5===2;
      const count=small?1:3;
      for(let k=0;k<count;k++) {
        const u=x+(y-x)*k/count, v=x+(y-x)*(k+1)/count;
        const color=lit?tintBy(S.lamp,.62+.09*k):tintBy(S.glass,.57+.08*((i+j+k)%4));
        face(u+.034,v-.034,sill+.052,head-.04,.067,color,tintBy(color,1.27));
      }
      if(!small)face(x,y,head-.52,head-.46,.076,S.ink);
      band(x-.03,y+.03,sill-.052,sill,.021,.166,S.trim);
      if(west&&j===0)face(x-.058,y+.058,sill-.092,sill-.057,.17,S.metal);
    }
  }
  band(.04,L-.04,14.22,h,-.027,d+.012,S.outer);
  band(-.025,L+.025,h-.081,h+.081,-.114,d+.097,S.trim);
  // The north end of the west wall stands above a ventilated undercroft.
  for(let j=0;j<6;j++) {
    const a=j*bay+.37,b=(j+1)*bay-.37;
    face(a,b,-2.46,.63,.052,S.deep);
    if(west){
      for(const [u,v] of [[a+.092,a+1.35],[a+1.668,b-.108]]){
        band(u,v,-1.81,.542,.068,.163,S.ink);
        face(u+.037,v-.037,-1.743,.487,.172,S.glass,tintBy(S.glass,.731));
        face(u,v,-.406,-.363,.183,S.trim);
        band(u-.042,v+.042,-1.878,-1.81,.044,.211,S.trim);
      }
      if(j===4 || j===2){
        const s=a+.206;
        band(s,s+.784,-.127,.424,.15,.597,S.trim);
        face(s+.061,s+.719,-.082,.376,.607,S.ink);
        for(let k=0;k<9;k++)face(s+.045,s+.74,-.068+k*.05,-.057+k*.05,.618,S.metal);
      }
      continue;
    }
    for(const z of [-1.16,-.62,-.11,.39])band(a,b,z,z+.042,d-.235,d-.199,S.metal);
    band(a+.35,b-.35,-1.08,.5,.052,.22,S.deep);
  }
}

function curtain(F,a,b,bottom,h,S,n,glassMesh,road) {
  const G=wallFrame(glassMesh,F.a,F.b,-1,road);
  const {face,band}=F;
  face(a,b,Math.max(4.363,bottom),h,.034,S.metal);
  if(bottom<0)face(a,b,bottom,1.47,.037,S.panel);
  for(let i=1;i<4;i++){
    const z=1.4+i*3.4+.06, top=z+2.18;
    for(let j=0;j<n;j++){
      const x=a+(b-a)*j/n,y=a+(b-a)*(j+1)/n;
      const lit=(i===2 || i===3 && n===3) && j!==0;
      const c=lit && S.night>.41?tintBy(S.lamp,.765):tintBy(S.shade,.792+.081*((j+2*i)%3));
      face(x+.031,y-.031,z,top,.046,tintBy(c,.947),tintBy(c,.695));
      if(j%3!==1){
        face(x+.05,y-.039,z+1.789,z+1.813,.052,lit?S.lamp:tintBy(S.panel,1.15));
        face(x+.133,x+.154,z+.205,z+1.791,.056,S.deep);
      }
      face(x+.034,y-.034,z,z+.157,.055,S.deep);
      if(n===3 && j===1)F.brace(x+.136,z+.857,y-.142,z+.911,.069,.048,.008,lit?S.lamp:S.metal);
      if(i>1 && (j===n-1 || j===0))face(x+.095,x+.125,z+.06,top-.047,.056,tintBy(c,.714));
      G.face(x+.023,y-.024,z+.01,top-.013,.075,[.386,.472,.522,BLUE_GLASS]);
      const p=i===3?h-.061:z+3.35;
      face(x+.028,y-.028,top+.034,p,.057,tintBy(S.panel,.969),S.panel);
    }
    band(a,b,z-.052,z+.007,.04,.122,S.metal);
    face(a,b,top-.011,top+.037,.106,S.trim);
  }
  for(let j=0;j<=n;j++){
    const x=a+(b-a)*j/n;
    band(x-.026,x+.026,bottom,h,.042,.151,S.metal);
  }
  band(a-.025,b+.025,h-.036,h+.073,-.062,.142,S.metal);
}

// A narrow apron follows the turn at the foot of the steps. The
// western strip is deliberately below half a riser. It meets the
// asphalt before the first of the eleven tiled steps.
function northApron(mesh,F,S,api){
  const {at,pt,band}=F;
  const {box,line,block}=approach(mesh,F,S,api);
  const z=.049,ground=pt(0,0,0)[1];
  const stone=tintBy(S.tile,1.144),edge=tintBy(S.joint,.82);
  box(-.946,1.125,.169,3.884,-.209,z,stone);
  box(.811,14.083,3.884,4.196,-.212,.064,edge);
  const ring=[[-.946,3.884],[1.145,3.884],[1.145,4.196],[.021,4.196]];
  api.solid?.(ring.map(q=>at(...q)),ground-.249,ground+z);
  if(!mesh)return;
  const lip=ring.map(q=>pt(...q,z));
  mesh.quad(lip,up,stone);
  for(let j=1;j<4;j++){
    const a=ring[j],b=ring[(j+1)%4];
    mesh.quad([pt(...a,-.179),pt(...b,-.179),pt(...b,z),pt(...a,z)],null,edge);
    line([...a,z],[...b,z],.019,S.trim);
  }
  for(let i=0;i<32;i++){
    const a=.021+i*.443;
    band(a,a+.439,-.138,.067,4.166,4.297,stone);
    band(a,a+.44,.052,.067,4.084,4.178,S.joint,false);
  }
  for(const v of [.239,3.783])band(-.946,1.087,.049,.056,v,v+.058,edge,false);
  for(let j=0;j<10;j++)band(-.929,-.748,.049,.054,.252+.356*j,.599+.356*j,S.tile,false);
  for(let i=0;i<162;i++){
    const u=1.056+12.99*i/162;
    if(u>6.953 && i%3===2)continue;
    const v=4.077+.041*Math.cos(i*7.1),h=.105+.056*Math.sin(8.21*i);
    const leaf=i%3===1?[.405,.449,.25,1]:[.271,.321,.17,1];
    const c=tintBy(leaf,1-.774*S.night);
    mesh.quad([pt(u-.036,v,.045),pt(u+.042,v,.043),pt(u+.039,v+.032,h*.93),pt(u-.064,v-.024,h+.053)],F.n,c);
  }
}

export function ishikawadaiFour(mesh,f,ring,g0,night=0,api={}) {
  if (!originalFour(f,ring)) return false;
  const {solid}=api;
  // The original shell uses mean DEM, 28.504. Pavement at the foot
  // of the stairs is 29.95 in both the map and the point cloud.
  const road=g0+1.446, h=f.height-1.446;
  const west = wallFrame(mesh,ring[0],ring[1],1,road);
  if(Math.abs(west.length-24.12)>.3) return false;
  const e = wallFrame(mesh,ring[0],west.at(0,-1),-1,road);
  const {at,face,band,brace,pt}=e;
  const color=(hex,tag=1)=>tintBy([(hex>>16)/255,((hex>>8)&255)/255,(hex&255)/255,tag],1-.66*night);
  const S={
    concrete:color(0xecece9), outer:color(0xd5d3ce), shade:color(0x9e9c97), deep:color(0x494848), trim:color(0x92999a),
    tile:color(0x787771), joint:color(0x484741), edge:color(0x898780),
    glass:color(0x364958,GLAZING),sky:color(0x93b3c6,GLAZING),panel:color(0xbfcdd1),
    metal:color(0xccd1ce,WHITE_METAL),bronze:color(0x655f56),ink:color(0x282b2e),night,
    lamp:[1,.824,.591,.5]
  };
  const block=(a,b,c,d,lo,hi)=>{
    if(solid)solid([at(a,c),at(b,c),at(b,d),at(a,d)],road+lo,road+hi);
  };
  block(.006,18.286,-24.151,.05,-3.12,h);
  if(mesh)band(.012,18.271,-3.12,h,-24.17,.014,S.concrete);
  southFour(mesh,night,api);
  westLane(mesh,night,api);
  northApron(mesh,e,S,api);
  // Behind the glass tower the door faces west. The stair rises east.
  const foot=1.04, landing=4.33, top=1.475, n=11, tread=(landing-foot)/n;
  for(let i=0;i<n;i++){
    const a=foot+i*tread,b=a+tread,z=top*(i+1)/n;
    block(a,b,.12,3.86,-.25,z);
    if(!mesh)continue;
    band(a,b,-.25,z,.12,3.86,S.joint);
    face(a,b,-.25,z,3.87,S.shade);
    band(a-.011,b,z-.026,z+.005,.12,3.86,S.edge);
    const step=wallFrame(mesh,at(a,.15),at(a,3.83),-1,road);
    for(let j=0;j<36;j++){
      const y=j*.102;
      step.face(y,y+.095,z-top/n+.006,z-.023,.009,S.tile);
      const cap=strip=>pt(strip,.15+y,z+.01);
      const edge=strip=>pt(strip,.245+y,z+.01);
      mesh.quad([cap(a+.006),cap(b-.006),edge(b-.006),edge(a+.006)],up,tintBy(S.tile,1.083+.061*((j*i)%3)));
    }
    for(const x of [a+.033,a+.067])band(x,x+.014,z+.006,z+.013,.167,3.719,S.joint,false);
    band(a,b,-.176,z+.066,3.758,3.895,tintBy(S.concrete,.793));
  }
  block(landing,7.86,.12,3.86,-.25,top);
  block(foot,7.85,3.75,3.84,0,top+.99);
  block(3.69,7.85,.06,3.89,4.12,4.78);
  northFourHall(mesh,e,S,h,road,api);
  block(-.985,.012,-24.11,.07,-2.42,h);
  block(18.26,19.01,-24.14,-.13,-2.42,h);
  block(.7,7.9,-8.07,.02,h,19.14);
  block(13.6,16.15,-7.6,-4.99,h,17.2);
  for(const x of [.55,16.54])block(x,x+.21,-23.82,-8.04,h,18.36);
  for(const y of [-23.8,-8.15])block(.55,16.72,y,y+.21,h,18.37);
  for(const x of [10.57,14.11])block(x,x+.95,-21,-11.12,h,17.68);
  if(!mesh)return true;

  grids(west,S,true,h);
  grids(wallFrame(mesh,ring[2],ring[3],1,road),S,false,h);
  // The blind north wall and the projecting staircase shaft are not
  // coplanar. The latter has four corner lights and a solid eastern strip.
  band(-.93,7.88,-.43,h,-.035,.164,S.concrete);
  band(14.2,18.95,-.9,h,-.22,.04,S.concrete);
  for(const x of [.58,6.84,15.43,18.35])face(x,x+.022,0,h,x<8 ? .191 : .068,S.shade);
  face(-.925,6.9,-.17,1.28,.18,S.shade,S.concrete);
  for(let i=0;i<5;i++){
    const z=1.4+3.4*i;
    face(-.925,7.03,z,z+.022,.184,S.shade);
    face(14.28,18.85,z,z+.022,.059,S.shade);
  }
  const front=wallFrame(mesh,at(6.96,3.98),at(14.38,3.98),-1,road);
  const end=wallFrame(mesh,at(6.96,.15),at(6.96,3.98),-1,road);
  curtain(front,0,3.69,-.35,h,S,4,api.glass,road);
  curtain(end,0,3.83,4.271,h,S,3,api.glass,road);
  for(let i=0;i<10;i++)front.face(3.72,7.41,1.38+i*1.53,1.411+i*1.53,.021,S.trim);
  front.band(3.71,3.84,-.62,h,.02,.18,S.trim);
  front.band(7.21,7.32,-.65,h,.033,.184,S.metal);

  band(landing,7.06,-.32,top,.13,3.879,tintBy(S.concrete,.793));
  band(landing,6.71,top-.027,top+.008,.15,3.86,S.tile);
  for(let j=0;j<35;j++){
    const v=.166+j*.102;
    band(landing,6.712,top+.007,top+.013,v,v+.006,S.joint,false);
  }
  for(let i=0;i<22;i++){
    const u=4.339+i*.107;
    band(u,u+.006,top+.008,top+.014,.161,3.686,S.joint,false);
  }
  for(let i=0;i<18;i++)for(let j=0;j<8;j++){
    const v=1.441+i*.069, u=5.934+j*.072;
    band(u,u+.027,top+.012,top+.019,v,v+.029,S.deep,false);
  }
  const kit=approach(mesh,e,S,api);
  const chrome=color(0x82888a,POLISHED_STEEL);
  for(const z of [.27,.511,.74,.997]){
    const thick=z>.96?.025:z>.71?.018:.013;
    kit.line([foot+.097,3.798,z+.089],[landing,3.798,z+top],thick,chrome,9);
    kit.line([landing-.012,3.798,z+top],[6.955,3.798,z+top],thick,chrome,9);
  }
  for(const x of [foot+.107,2.704,landing,5.613,6.85]){
    const z=top*Math.min(1,(x-foot)/(landing-foot));
    kit.line([x,3.797,z-.034],[x,3.797,z+1.028],.023,chrome,10);
    kit.line([x,3.797,z+.052],[x,3.797,z+.11],.036,chrome,9);
  }
  kit.line([foot+.089,3.798,.937],[foot+.089,3.798,1.098],.027,chrome,8);
  face(3.69,6.92,3.34,4.12,.194,S.concrete,S.shade);
  band(5.72,6.11,3.08,3.35,.169,.226,color(0x903932));
  kit.label(5.915,.232,3.252,"館内禁煙",.061,S.metal);
  kit.label(5.915,.232,3.173,"NO SMOKING",.038,S.metal);
  kit.label(5.915,.232,3.121,"IN THIS BUILDING",.03,S.metal);
  band(5.74,5.93,2.54,2.74,.165,.245,S.deep);
  face(5.77,5.90,2.57,2.71,.256,S.metal);
  face(5.793,5.873,2.604,2.688,.262,[.24,.64,.43,.5]);
  band(5.806,5.834,2.73,4.13,.175,.207,S.trim);
  band(3.69,7.05,4.12,4.78,.058,3.89,S.bronze);
  band(3.65,7.09,4.76,4.83,.031,3.927,S.trim);
  band(5.45,5.472,4.12,4.757,3.88,3.919,S.ink);
  for(const y of [1.3,2.68])band(3.67,3.74,4.12,4.76,y,y+.021,S.ink);
  // Three circular housings in the frontal view. The two outer
  // lamps are lit in i4ent1.jpg.
  band(3.747,6.936,4.092,4.122,.134,3.848,S.ink);
  for(let j=0;j<60;j++){
    const y=.191+j*.059;
    band(3.749,6.722,4.088,4.095,y,y+.009,S.bronze,false);
  }
  for(const y of [1.129,1.996,2.863]){
    kit.line([4.853,y,4.094],[4.853,y,4.063],.115,S.deep,14);
    kit.line([4.853,y,4.063],[4.853,y,4.059],.091,y===1.996?S.joint:S.lamp,16);
  }
  // Raised north-west penthouse, narrow roof runs and a pair of banks.
  const deck=color(0x8a9998,ROOF);
  band(.04,18.22,h,h+.035,-24.06,-.15,deck);
  band(.7,7.9,h,19.05,-8.07,.02,S.concrete);
  band(.61,7.99,19.04,19.14,-8.16,.09,deck);
  const plant=wallFrame(mesh,at(.7,0),at(.7,-8),1,road);
  for(const x of [1.06,5.06]){
    plant.face(x,x+2.1,16.93,17.83,.021,S.deep);
    plant.face(x+1,x+1.1,16.93,17.83,.04,S.metal);
  }
  band(13.6,16.15,h,17.2,-7.6,-4.99,S.trim);
  for(const x of [10.57,14.11]){
    for(let i=0;i<6;i++){
      const y=-21+i*1.69;
      band(x,x+.95,h,17.6,y,y+1.43,S.panel);
      band(x+.06,x+.9,17.6,17.68,y+.12,y+1.31,S.deep);
    }
  }
  for(const x of [.55,16.54])band(x,x+.21,h,18.36,-23.82,-8.04,S.trim);
  for(const y of [-23.8,-8.15])band(.55,16.72,h,18.37,y,y+.21,S.trim);
  return true;
}
