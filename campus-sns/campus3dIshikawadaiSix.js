import { wallFrame, tintBy, up, down } from "./campus3dEnvelope.js";
import { approach, exteriorPalette } from "./campus3dEntrance.js";
import { northXY, sixBeds, sixEntry, sixTower, sixWest } from "./campus3dIshikawadaiCourtPlan.js";
import { sixSide } from "./campus3dIshikawadaiSixFlank.js";
import { SIX_TILE } from "./campus3dIshikawadaiSixMaterials.js";
import { balconyLine, sixCap, sixGuard, sixStacks } from "./campus3dIshikawadaiSixBalconyPlan.js";
import { SIX_BAY, SIX_STRIP } from "./campus3dIshikawadaiGlazing.js";
import { IVORY, WHITE_METAL } from "./campus3dSunMaterials.js";

const facade=(m,g)=>wallFrame(m,northXY(0,0),northXY(36,0),-1,g);

export function sixPorch(mesh,g,S,api){
  S??=exteriorPalette(0);
  const F=facade(mesh,g);
  const {rail,block,slab}=approach(mesh,F,S,api);
  const rose=S.color(0xba9588);
  const {center:x,pitch:p,post,rail:[r,s],railD,front,upper,lip}=sixEntry;
  const c=x-3*p,m=x+3*p;
  const step=(.40+lip)*.5;
  // i6ent22: three face plates in a straight line, independent of the
  // upper post at the wall. The two bars end on the short return.
  rail([r,railD,step+.016],[s,railD,.157],
    {posts:3,bars:[.598,.794],paint:S.rim,radius:.021});
  for(const v of [c,m,post])block(v-.128,v+.128,-.066,.174,.356,sixEntry.soffit);
  block(13.675,c,-.49,.025,.097,sixEntry.soffit);
  for(const [s,d,u,v,h] of sixBeds)block(s-u*.81,s+u*.81,d-v*.83,d+v*.83,-.052,h);
  const opts={step:.296,grout:S.joint,under:-.21,face:tintBy(rose,.823)};
  // The ramp ends at d=1.85. This strip beyond it belongs to the
  // long first tread, so support it outside the terrain stair as well.
  slab(20.693,r,1.861,front,step+.008,step+.008,rose,opts);
  slab(r,s+.131,1.861,front,step+.008,.148,rose,{...opts,along:true});
  if(!mesh)return;
  slab(13.71,20.764,-.047,upper,.408,.408,rose,opts);
  slab(20.761,25.553,.044,1.874,.414,.012,rose,{...opts,along:true});
  slab(20.761,25.574,-.015,.098,.408,.408,rose,opts);
  F.band(20.743,25.584,.397,.481,.069,.132,S.color(0x252b33));
  // The first tread is nearly a metre deep. The lower apron continues
  // past the ramp, so the posts land on real tile rather than thin air.
  slab(13.708,20.693,upper,front,step+.008,step+.008,rose,opts);
  for(let i=0;i<3;i++){
    const f=i*.5,z=step+.021-(step-.14)*f,q=r+(s-r)*f;
    F.band(q-.087,q+.087,z-.009,z+.009,railD-.086,railD+.086,S.rim,false);
    F.band(q-.064,q+.064,z+.01,z+.018,railD-.065,railD+.065,S.joint,false);
  }
  for(const [d,min,max,z,lo] of [[front,13.71,s+.131,step+.01,lip],[upper,13.71,20.759,.412,step]]){
    const n=Math.round((max-min)/.293);
    for(let j=0;j<n;j++){
      const t=min+(max-min)*j/n,u=min+(max-min)*(j+1)/n;
      const h=z-(step-.14)*Math.max(0,(u-r)/(s-r));
      F.face(t+.003,u-.003,lo-.009,h,d+.006,tintBy(rose,.775+.044*Math.cos(j*77)));
      F.face(t+.003,u-.003,h-.024,h,d+.009,tintBy(rose,1.156));
    }
  }
}

// A tiled parapet, a folded metal coping and a low, open handrail.
// The aligned inner and outer arcs keep the band continuous at both bends.
function sixRail(mesh,f,g,S,api){
  const spec=sixStacks[f.sixStack], [sign,a,b,u,r]=spec;
  const s=sign>0?36.1:0;
  const F=wallFrame(mesh,northXY(s,0),northXY(s,-1),-sign,g);
  const {line}=approach(mesh,F,S,api);
  const outer=balconyLine(spec,.079),inner=balconyLine(spec,-.079);
  const rail=balconyLine(spec),z=f.height,top=z+sixGuard;
  const brick=S.color(0xeadfd1,IVORY),stripe=S.color(0xab8e86,IVORY);
  const shade=tintBy(brick,.762);
  for(let i=1;i<outer.length;i++){
    const A=F.at(...outer[i-1]),B=F.at(...outer[i]),C=F.at(...inner[i]),D=F.at(...inner[i-1]);
    const x=B[0]-A[0],y=B[1]-A[1],k=sign/Math.hypot(x,y);
    const n=[-k*y,k*x,0];
    const side=(lo,hi,paint)=>mesh.quad([[A,g+lo],[B,g+lo],[B,g+hi],[A,g+hi]],n,paint);
    side(z,z+.154,stripe);
    side(z+.154,top-.039,brick);
    side(top-.039,top,S.trim);
    mesh.quad([[A,g+top],[B,g+top],[C,g+top],[D,g+top]],up,S.rim);
    mesh.quadColors([[D,g+z],[C,g+z],[C,g+top],[D,g+top]],[-n[0],-n[1],0],[shade,shade,brick,brick]);
    line([...rail[i-1],z+sixCap],[...rail[i],z+sixCap],.021,S.trim,5);
  }
  // Post spacing outside the photographed corner is inferred.
  const d=a+r,e=b-r;
  for(const p of [rail[4],rail.at(-5),...[0,1,2,3].map(i=>[d+(e-d)*i/3,u])]){
    line([...p,top],[...p,z+sixCap],.016,S.trim,5);
  }
}

export function sixBuilding(mesh,f,ring,g,S,c,look,api){
  if(f.sixStack!=null){
    sixRail(mesh,f,g,S,api);
    return {f:{...f,panels:null,soffit:"white"},c:S.color(0xe3d8c6,IVORY),
      look:{...look,soffitWhite:S.color(0xe6dac8,SIX_TILE)}};
  }
  if(f.sixHood!=null)return {f,c:S.color(0xd7c8b3,WHITE_METAL),
    look:{...look,soffitWhite:S.color(0xdacec2,SIX_TILE)}};
  if(f.id==="i6-canopy-n"){
    sixCanopy(mesh,ring,g,S,api);
    return null;
  }
  if(f.id==="i6-main"){
    sixPorch(mesh,g,S,api);
    portal(mesh,facade(mesh,g),S,api);
    northEnd(mesh,g,S,api,look);
    const windows=f.windows.map(w=>sixSide(w)?{...w,courtSash:true,sixSide:true}:w.kind==="glass" && !w.glazing?
      {...w,glazing:"smoked",...(w.sixStrip?{panes:1}:{})}:w);
    return {f:{...f,windows},c:S.color(0xeadbc9,SIX_TILE),look};
  }
  if(f.id==="i6-bay-n"){
    glazedHall(mesh,f,g,S,look);
    return null;
  }
  return {f,c,look};
}

// Round returns, the exposed charcoal fascia and a drained roof pan.
// The 09LD4676 returns at TP 31.98 are ON the roof. The lower edge
// is projected from i6ent11 and checked obliquely against i6.jpg.
function sixCanopy(mesh,ring,g,S,api){
  const F=facade(mesh,g),{band}=F,{line}=approach(mesh,F,S,api);
  const metal=S.color(0x928993,WHITE_METAL),trim=S.color(0xb1a7a4,WHITE_METAL),low=S.color(0x49444b);
  const {soffit:base,top}=sixEntry,roof=4.282;
  mesh.polygon([ring],g+base,down,S.color(0x504a49));
  mesh.polygon([ring],g+roof,up,S.color(0x969290));
  const setback=ring.map(([x,y])=>{
    const [a,b]=F.at(19.695,1.35);
    return [x+(a-x)*.023,y+(b-y)*.039];
  });
  let acc=0;
  for(let i=0;i<ring.length;i++){
    const j=(i+1)%ring.length;
    const edge=wallFrame(mesh,ring[i],ring[j],-1,g);
    const inner=wallFrame(mesh,setback[i],setback[j],1,g);
    const straight=edge.length>7.4;
    const c=tintBy(metal,.996+.025*Math.cos(4.21*acc));
    edge.face(0,edge.length,base,top,0,tintBy(c,.92),tintBy(c,1.108));
    edge.face(0,edge.length,base,base+.041,.004,low);
    edge.face(0,edge.length,top-.035,top,.006,trim);
    inner.face(0,inner.length,roof-.009,top,0,S.joint);
    mesh.quad([[ring[i],g+top],[ring[j],g+top],[setback[j],g+top],[setback[i],g+top]],up,S.trim);
    if(i===ring.length-1)break;
    if(i===1 || i===13 || i===14 || i===26 || i%6===1)
      edge.band(0,.021,base+.013,top-.025,.004,.018,trim,false);
    if(straight)for(let k=1;k<4;k++){
      const x=k*edge.length/4;
      edge.band(x-.015,x+.012,base+.018,top-.033,.003,.018,trim);
      edge.face(x+.011,x+.024,base+.024,top-.027,.02,low);
      edge.band(x-.044,x+.043,base+.026,base+.093,.006,.034,S.trim,false);
    }
    acc+=edge.length;
  }
  // Dark recessed joints return around the radii beneath the lip.
  for(let j=0;j<13;j++){
    const x=14.057+.939*j;
    const offset=Math.max(0,15.229-x,x-24.164);
    const depth=2.592+Math.sqrt(1.574**2-offset**2);
    band(x,x+.016,base-.016,base+.001,0,depth-.048,S.shadow);
  }
  for(let i=0;i<5;i++){
    const d=.224+i*.886;
    const pad=Math.sqrt(1.574**2-Math.max(0,d-2.592)**2)-.025;
    band(15.229-pad,24.164+pad,base-.019,base,d,d+.018,S.shadow);
  }
  // Three fittings near the street and two in the next row.
  for(const [x,d] of [[15.669,3.31],[19.693,3.31],[23.719,3.31],[17.678,1.884],[21.701,1.884]]){
    line([x,d,base-.041],[x,d,base+.002],.127,S.dark,16);
    line([x,d,base-.045],[x,d,base-.041],.09,S.night>.16?S.lamp:S.concrete,16);
  }
}

function portal(mesh,F,S,api){
  const {line,label}=approach(mesh,F,S,api);
  const {band,face}=F,steel=S.color(0x353943),edge=S.color(0x565960),black=S.color(0x29282a);
  const {center:x,pitch:p,post:e,head:h,beam:q,soffit}=sixEntry;
  const c=x-3*p,m=x+3*p,tab=S.color(0xbbb4a9);
  // The recessed fixtures wash the beam and nameplate after dark.
  const t=S.night;
  const plaque=[.814-.196*t,.791-.224*t,.742-.254*t,.5];
  const lintel=[.212-.071*t,.223-.093*t,.241-.126*t,.5];
  // Close the short tiled return in the old 11.8 m opening. Both fixed
  // glasses and the sliding pair are now supported by the same mullions.
  band(13.667,c-.078,.207,soffit,-.601,.021,S.color(0xded0be,IVORY));
  for(const s of [c,m,e]){
    band(s-.126,s+.126,.406,soffit+.021,-.07,.136,steel);
    band(s+.091,s+.132,.417,soffit,.127,.15,edge);
    band(s-.138,s+.139,.381,.471,-.036,.159,black);
  }
  band(c,e,h,q,.023,.147,lintel);
  band(c,e,h,h+.021,.059,.173,black);
  band(c,e,q-.014,q+.013,.05,.155,edge);
  for(const a of [x-2*p,x-p,x+p,x+2*p,(m+e)*.5]){
    band(a-.026,a+.026,.421,soffit,.033,.094,steel);
    face(a-.023,a-.011,.431,soffit-.016,.099,edge);
  }
  for(const [a,b] of [[c,x-p],[x+p,e]])band(a,b,.39,.48,-.061,.114,steel);
  band(x-p-.044,x+p+.041,h-.061,h+.016,-.127,.142,black);
  const a=x-.884,b=x+.884;
  band(a,b,h+.014,q-.012,.151,.184,plaque);
  label(x,.19,h+.119,"機械系研究実験棟",.088,black,{gap:.018,stroke:.058});
  label(x,.19,h+.051,"Research Lab. (Div. of Mechanical Engineering)",.044,black,{gap:.008,stroke:.081,paint:true});
  for(const u of [x,a+.024,b-.024])band(u-.028,u+.028,h-.041,h-.016,.141,.15,S.trim);
  // A second sheet of paper on this sidelight is visible in i6ent11.
  face(x-1.857,x-1.529,1.862,2.328,.102,S.concrete);
  line([x-1.693,.105,2.132],[x-1.693,.112,2.132],.104,S.color(0xa64a43),14);
  line([x-1.693,.115,2.132],[x-1.693,.119,2.132],.071,S.ivory,14);
  F.brace(x-1.758,2.198,x-1.628,2.073,.124,.023,.006,S.color(0x964633));
  face(x-2.236,x-1.966,2.246,2.467,.113,tab);
  for(let j=0;j<4;j++){
    const y=2.404-j*.028;
    face(x-2.205,x-2.011+j*.023,y,y+.008,.12,S.trim);
  }
  // Narrow red wall sign, side lamp, fire port and ground service pipe.
  band(12.412,13.083,1.307,1.636,.005,.063,S.color(0xb25351));
  for(let j=0;j<2;j++)for(let k=0;k<8-j;k++){
    const x=12.467+.073*k,d=1.383+.125*j;
    face(x,x+.045,d,d+.046,.069,S.concrete);
  }
  band(26.273,26.513,1.438,1.743,.028,.163,S.dark);
  face(26.303,26.472,1.469,1.713,.17,S.night>.23?S.warm:steel);
  line([26.972,.161,.095],[28.66,.161,.095],.017,S.trim);
  line([26.972,.161,.095],[26.972,.161,.343],.023,S.trim);
  line([26.972,.161,.343],[26.972,.064,.343],.026,S.trim);
  band(21.211,21.351,1.451,1.62,.138,.201,S.concrete);
  band(21.205,21.357,1.279,1.449,.135,.192,S.frame);
  // Outermost paving seams and the tactile approach in i6ent33.
  for(let j=0;j<11;j++){
    const x=16.41+j*.256;
    band(x,x+.242,.429,.438,.502,.769,S.color(0xaea37a),false);
    for(let k=0;k<5;k++)for(let t=0;t<3;t++){
      const q=x+.017+.049*k,d=.535+.079*t;
      band(q,q+.022,.438,.446,d,d+.024,S.gold,false);
    }
  }
}


// Six upright panels between two square returns. The six lower edges
// and the two triangles of the gable are measured in the same frame.
function glazedHall(mesh,f,g,S,look){
  const {left:a,right:b,center,d,base,eave,ridge}=sixTower;
  const {band,face}=facade(mesh,g),F=facade(look.veil,g);
  const steel=S.color(0x424549),trim=S.color(0x737576),dark=S.color(0x282c2d);
  const glass=S.color(0x4b5b61,SIX_BAY);
  const depth=d-.024,w=(b-a)/6;
  const peak=x=>eave+(ridge-eave)*(1-Math.abs((x-center)/(x<center?center-a:b-center)));
  // Fixed panes share their boundary with the rails, including the taller
  // lights beneath the ridge. One sheet per panel for correct blending.
  const {pt}=F;
  for(let k=0;k<6;k++){
    const x=a+k*w,y=x+w;
    look.veil.quad([pt(x,d,base),pt(y,d,base),pt(y,d,peak(y)),pt(x,d,peak(x))],F.n,glass);
    for(const z of [5.815,9.854,13.84])
      band(y-.118,y-.086,z,z+.091,d+.023,d+.066,trim,false);
  }
  for(let k=0;k<=6;k++){
    const x=a+k*w,t=k===0||k===6?.038:.021;
    band(x-t,x+t,base,peak(x),depth,d+.048,steel);
    face(x-t,x-.004,base+.004,peak(x),d+.052,trim,steel);
  }
  for(const h of [...f.glassRows,eave]){
    const thick=h===eave?.053:.024;
    band(a,b,h-thick,h+thick,d-.019,d+.038,steel);
    face(a,b,h-thick,h-thick+.013,d+.04,dark);
    face(a,b,h+.006,h+thick,d+.042,trim);
  }
  // Close the two returns and their joints, and both pitched roof planes.
  const roof=S.color(0x687276);
  for(const x of [a,b]){
    const sign=x===a?-1:1;
    const side=wallFrame(look.veil,northXY(x,0),northXY(x,d),sign,g);
    side.face(-.002,d,base,eave,0,glass);
    for(const h of [...f.glassRows,eave])
      band(x-.026,x+.026,h-.027,h+.027,0,d,steel);
    band(x-.038,x+.034,base,eave,0,.052,steel);
    const slab=[pt(x,0,eave),pt(x,d,eave),pt(center,d,ridge),pt(center,0,ridge)];
    mesh.quad(sign<0?slab.reverse():slab,null,roof);
    const p=sign<0?[x,eave,center,ridge]:[center,ridge,x,eave];
    facade(mesh,g).brace(...p,d+.012,.114,.121,dark);
    facade(mesh,g).brace(...p,d+.03,.088,.141,steel);
  }
  band(center-.046,center+.046,ridge-.052,ridge+.033,0,d+.06,trim);
  // The window band behind the void is recessed. Floor-edge plates and
  // dark soffits remain visible through the glass as the viewer moves.
  for(const z of [6.25,10.25,14.25]){
    band(a+.045,b-.045,z-.165,z+.055,-.094,d-.099,dark);
    face(a+.044,b-.044,z-.138,z+.019,d-.097,S.color(0x373d40),S.color(0x596163));
  }
}

function northEnd(mesh,g,S,api,look){
  const F=facade(mesh,g),{band,face}=F;
  const tile=S.color(0xe4d7c7,IVORY),stripe=S.color(0xb69585,IVORY);
  for(const h of [6.197,10.196,14.179,18.04]){
    for(const [x,y] of [[.014,14.51],[21.7,36.097]]){
      band(x,y,h-.112,h+.06,.003,.024,stripe,false);
      face(x,y,h-.13,h-.107,.015,tintBy(tile,.728));
    }
  }
  for(const x of [3.99,7.823,11.541,26.63,29.08,32.32]){
    for(const [b,t] of [[.031,1.29],[3.622,6.018],[9.077,9.99],[13.079,13.973],[17.058,18.01]])
      face(x,x+.019,b,t,.014,tintBy(tile,.726));
  }
  // Rear glazing and the bronze pressure caps of the strip windows.
  const G=look.veil && facade(look.veil,g);
  const steel=S.color(0x372f2e);
  const pane=S.color(0x263134,SIX_STRIP);
  for(const [x,y,b,t,n,edges] of [...sixWest.map(w=>[w.start,13.5,w.bottom,w.top,8,w.edges]),
    ...[7.2,11.2,15.2].map(h=>[22.3,26.31,h,h+1.80,6])]){
    for(let k=0;k<n;k++){
      const u=edges?edges[k]:x+(y-x)*k/n,v=edges?edges[k+1]:x+(y-x)*(k+1)/n;
      const shade=(k*7+Math.round(b*10))%5;
      if(G)G.face(u+.024,v-.024,b+.018,t-.028,.028,pane,
        tintBy(S.color(0x536467,SIX_STRIP),.856+.095*shade));
      band(u-.019,u+.021,b,t,.015,.059,steel,false);
    }
    band(y-.019,y+.018,b,t,.015,.059,steel,false);
    band(x,y,b-.049,b+.044,.002,.133,steel);
    band(x,y,t-.043,t+.057,.002,.09,steel,false);
    band(x,y,b+.021,b+.049,.068,.153,S.joint,false);
  }
  // The shrub edge is lower than the crowns. The disjoint clumps
  // also keep the small deciduous tree's base and adjacent path open.
  band(.205,13.252,-.049,.037,.085,3.296,S.color(0x574933));
  band(.17,13.284,-.038,.115,3.292,3.422,S.joint);
  for(const x of [.17,13.2])band(x,x+.097,-.058,.113,.022,3.295,S.joint);
  // The inner corners of the painted parking outline are visible in
  // both i6ent11 and i6ent22. Lay the paint and all three covers on the
  // same shallow fall as the approach, never across it horizontally.
  const {pt}=F,paint=S.color(0xefb270),iron=S.color(0x675751);
  const ground=(d)=>.112*Math.max(0,4.71-d)/1.924;
  const point=(s,d,h)=>pt(s,d,ground(d)+h);
  function strip(a,b,c,d,color,z){
    const u=point(a,c,z),v=point(b,c,z),x=point(b,d,z),y=point(a,d,z);
    mesh.quad([u,v,x,y],up,color);
  }
  for(const s of [19.566,24.753]){
    strip(s,s+.118,3.267,4.71,paint,.017);
    strip(s,s+.118,4.71,5.914,paint,.017);
  }
  for(const d of [3.212,5.831])
    strip(19.561,24.876,d,d+.106,paint,.018);
  for(const [s,d,r] of [[16.526,4.322,.326],[20.028,3.824,.296],[22.841,4.186,.313]]){
    const p=(n,w,z)=>point(s+w*Math.sin(n*Math.PI/10),d+w*Math.cos(n*Math.PI/10),z);
    for(let i=0;i<20;i++){
      const a=p(i,r,.017),b=p(i+1,r,.017),u=p(i,r-.028,.019),v=p(i+1,r-.028,.019);
      mesh.quad([a,b,v,u],up,S.dark);
      mesh.quad([u,v,point(s,d,.02),point(s,d,.02)],up,iron);
    }
    for(let k=-3;k<=3;k++){
      const w=.209-.009*k*k;
      strip(s-w,s+w,d+.049*k,d+.049*k+.011,tintBy(iron,.772),.021);
    }
  }
}


// The steel cabinet, pot and green benches are read through the fixed
// lights to the left of the pair. Geometry follows the same item records
// used by seat picking and collision in the floor plan.
export function sixLobby(mesh,f,z,api){
  const S=exteriorPalette(.056),F=facade(mesh,z);
  const {pt,band,face}=F,{line}=approach(mesh,F,S,api);
  const alloy=S.color(0xafafa7),dark=S.color(0x3d3d3b),light=S.color(0xcccac2);
  for(let j=1;j<=3;j++){
    if(f.items[j]?.kind!=="seat")continue;
    const s=[0,21.354,23.089,22.19][j],d=j===3?-3.054:-1.651;
    const olive=S.color(j===2?0xa5a636:0x919735);
    for(let i=0;i<2;i++){
      const x=s+.847*i;
      for(const t of [d+.044,d+.521]){
        for(const l of [x+.041,x+.804])line([l,t,.033],[l,t,.353],.019,alloy);
        line([x+.041,t,.313],[x+.804,t,.313],.017,S.trim);
      }
      band(x+.006,x+.84,.344,.436,d-.004,d+.564,olive);
      band(x+.029,x+.822,.433,.451,d+.014,d+.532,tintBy(olive,1.067));
      line([x+.031,d+.559,.419],[x+.819,d+.559,.419],.018,olive,7);
    }
  }
  if(f.items[5]?.kind==="steel"){
    band(19.023,20.487,.061,.869,-1.337,-.642,alloy);
    const p=S.color(0xebe3da);
    for(let i=0;i<9;i++){
      const s=19.035+i*.159;
      face(s,s+.16,.144,.79,-.633,tintBy(alloy,.619+.553*Math.cos(1.75+i*.312)**2),light);
    }
    for(const h of [.118,.381,.798])band(19.042,20.458,h,h+.035,-.661,-.596,light);
    for(const s of [19.053,20.433]){
      band(s-.021,s+.022,.024,.931,-.677,-.613,p);
      for(const d of [-1.266,-.714])line([s,d,.027],[s,d,.094],.045,S.dark);
    }
    band(18.999,20.474,.847,.927,-1.34,-.633,S.trim);
    for(const s of [19.387,20.047])band(s-.188,s+.188,.926,.936,-1.145,-.843,dark);
    band(19.938,20.397,.944,1.145,-1.27,-1.255,p);
  }
  const rnd=api.seeded(68225);
  band(25.021,25.407,.371,.442,-1.129,-.682,dark);
  band(25.043,25.39,.436,.45,-1.104,-.702,S.bronze);
  line([25.21,-.946,.418],[25.147,-.938,1.624],.026,S.bronze,7);
  for(let i=0;i<21;i++){
    const a=2.39*i,r=.116+.195*rnd(),x=25.16+r*Math.cos(a),d=-.928+r*Math.sin(a),h=.833+.943*rnd();
    line([25.176,-.917,.43+.43*h],[x,d,h],.009,S.joint,4);
    for(let j=0;j<6;j++){
      const angle=j*2.42;
      const [p,t]=pt(x+.071*Math.cos(angle),d+.084*Math.sin(angle),h+.165*rnd());
      api.addBlob(mesh,[...p,t],[.073,.054,.092],S.color([0x748451,0x6d794e,0x8d985b][j%3]),
        rnd,{sphere:api.ICO0,lump:.149});
    }
  }
  // Low-lustre square floor tiles and entrance shoe mat.
  const tile=S.color(0x574134);
  for(let j=0;j<24;j++)for(let k=0;k<20;k++){
    const x=13.751+.481*j,d=-10.088+.494*k;
    mesh.quad([pt(x,d,.014),pt(x+.476,d,.014),pt(x+.476,d+.489,.014),pt(x,d+.489,.014)],
      up,tintBy(tile,.873+.209*rnd()));
  }
  band(16.238,18.942,.013,.032,-1.788,-.066,S.color(0x2c3840));
  for(let i=0;i<22;i++){
    const d=-1.742+.075*i;
    band(16.266,18.897,.031,.035,d,d+.019,S.color(0x45525a),false);
  }
  // Framed directory and display on the brick rear wall. Lines are
  // relief on the sign itself. No still or video frame is sampled.
  const screen=S.color(0x293039);
  band(17.146,18.493,1.539,2.335,-10.126,-10.037,screen);
  face(17.183,18.449,1.575,2.301,-10.029,S.color(0x74949b),S.color(0x547899));
  for(const h of [1.681,1.787,1.893])face(17.373,18.194,h,h+.032,-10.021,light);
  for(let i=0;i<3;i++){
    const x=19.16+i*1.007;
    for(const s of [x+.015,x+.465])
      line([s,-9.124,.043],[s,-9.124,1.204],.028,alloy,6);
    band(x,x+.478,.243,1.214,-9.173,-9.107,S.color(0x858682));
    band(x+.041,x+.419,.573,1.169,-9.105,-9.094,S.color(0xc3c1b6));
    for(let k=0;k<5;k++){
      const h=.766+.069*k;
      face(x+.082,x+.332+.013*(k%2),h,h+.017,-9.087,dark);
    }
  }
  // Perforated ceiling grille and slot lights, visible through the header.
  band(13.753,25.463,3.674,3.719,-3.771,-.016,S.color(0xc1b7a5));
  for(let j=0;j<88;j++){
    const x=13.778+.133*j;
    band(x,x+.012,3.671,3.685,-3.718,-.02,S.joint);
  }
  for(const x of [15.492,17.637,19.887,22.202,24.152]){
    line([x,-1.364,3.658],[x,-1.364,3.71],.108,S.dark,12);
    line([x,-1.364,3.653],[x,-1.364,3.659],.081,S.lamp,12);
  }
}
