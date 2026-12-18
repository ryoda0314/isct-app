import { exhibitionPlan, addExhibition } from "./campus3dHonkanExhibition.js";
import { alignScreen } from "./campus3dHonkanSlider.js";

// Honkan, level 1. JSME 2016 programme p.8, IMG_1381 864.70 through
// 881.62, IMG_1380 141.68 through 151.90. Use the same s,t as the
// two gallery arms. Keep user openings if either jamb has been edited.
const crossings=[
  // Free corners of folded leaves. IMG_1380 148.98-150.59 and
  // IMG_1381 864.70-865.693. In particular the east leaves do not
  // end on one cross line. Use the same footprint for the body.
  {id:"west",x:20.787,ends:[21.988,21.824],edges:[3.819,5.381]},
  {id:"east",x:54.973,ends:[53.506,54.277],edges:[3.848,5.592]}
];

export function passagePlan(walls,items,local,ll) {
  function span(x,y,X,Y,t) {
    return walls.find(w=>{
      if(w.kind!=="wall" || w.coords.length!==2 || w.t!==t || w.doors?.length)return false;
      const [a,b]=w.coords.map(local);
      return Math.hypot(a[0]-x,a[1]-y)<.021 && Math.hypot(b[0]-X,b[1]-Y)<.021;
    });
  }
  // Detect later edits crossing a gap, including polylines whose two
  // endpoints lie outside it. Ignore the stock jambs at its edges.
  function clear(l,b,r,t,ignore){
    function hit([x,y],[X,Y]){
      let lo=0,hi=1;
      for(const [a,d,min,max] of [[x,X-x,l,r],[y,Y-y,b,t]]){
        if(Math.abs(d)<1e-8){
          if(a<min || a>max)return false;
          continue;
        }
        const u=(min-a)/d,v=(max-a)/d;
        lo=Math.max(lo,Math.min(u,v));hi=Math.min(hi,Math.max(u,v));
        if(lo>hi)return false;
      }
      return true;
    }
    return !walls.some(w=>{
      if(ignore?.includes(w))return false;
      const p=w.coords.map(local);
      return p.some((v,i)=>i && hit(p[i-1],v));
    });
  }
  const inner=span(53.862,3.42,51.205,3.419,.15);
  const outer=span(54.749,3.685,51.206,3.677,.15);
  const sight=(w,L)=>w?.wins?.length===1 && w.wins[0].length===4 && w.wins[0].every((x,i)=>x===[.05,L,1,2.3][i]);
  const stone=sight(inner,2.61) && sight(outer,3.50);
  if(stone)for(const w of [inner,outer]) {
    // The paired survey lines duplicated an opening through the
    // limestone. Keep the separate transom above the bulletin board.
    walls[walls.indexOf(w)]={...w,wins:[]};
  }
  const split=span(49.667,-1.357,49.658,3.646,.19);
  const lift=!!(split && span(49.565,1.294,49.034,1.30,.24) &&
    span(47.947,1.299,46.907,1.293,.24) && span(47.412,3.231,46.91,3.23,.92) &&
    clear(47.97,1.03,49.008,1.57));
  const sliding=!!(stone && split && span(51.316,1.038,51.317,2.314,.22) &&
    span(51.213,3.286,51.22,3.645,.15) && clear(51.05,2.337,51.44,3.259));
  // The plan shows the step back in the side lobby. At 880.58 both
  // rear doors can be seen. Do not add them to an edited passage.
  const rear=!!(sliding && span(54.083,.975,50.795,.979,.12) &&
    span(49.86,-1.297,49.76,-1.30,.12) &&
    clear(49.938,-1.722,50.918,.81) && clear(49.678,-1.73,49.941,-1.376));
  // Solid backs are on the same face used for the visible leaves.
  // These are closed fixtures, not animated doors into unused space.
  const seal=(type,x,y,X,Y,c)=>items.push({kind:"box",passage:type,
    color:c,z0:0,z1:2.75,coords:[ll(x,y),ll(X,y),ll(X,Y),ll(x,Y)]});
  if(lift) seal("lift",47.895,1.209,49.086,1.304,"#555755");
  if(sliding)seal("side",51.149,2.24,51.274,3.38,"#e8dfaa");
  if(rear) {
    seal("return",50.837,-1.69,50.949,1.001,"#e7dfbd");
    seal("end",49.693,-1.712,50.936,-1.606,"#ede0b7");
    seal("end-jamb",49.693,-1.641,49.77,-1.295,"#edebe2");
  }
  const eastWall=span(54.052,5.461,54.048,11.64,.44);
  const east=!!(stone && eastWall && !eastWall.wins?.length);
  if(east){
    const coords=[ll(54.052,5.948),eastWall.coords[1]];
    walls[walls.indexOf(eastWall)]={...eastWall,coords};
  }
  const directory=!!span(29.301,5.932,28.361,5.928,.94);
  const west=!!span(21.724,5.434,21.720,11.613,.44);
  const features={stone,lift,sliding,rear,east,west,directory,screens:[]};
  for(const {id,x,ends,edges} of crossings)if(features[id]) {
    for(let i=0;i<2;i++){
      const k=i?1:-1,t=edges[i]+k*.026;
      seal(id,Math.min(x,ends[i]),t-.022,Math.max(x,ends[i]),t+.022,"#e8e5d8");
    }
  }
  // The two short panes left on the first pillar line cut across the
  // lateral approaches in 131.42 and 143.8. Only lift the stock panes
  // when the matching return and both panes at t=8.703 exist.
  for(const [l,r,sign] of [[29.570,30.566,-1],[45.151,46.247,1]]){
    const panes=walls.filter(w=>w.foyerPane && w.t===.045 && w.h===2.78 &&
      w.coords.map(local).every(([x,t])=>Math.sign(x-37.876)===sign && Math.abs(t-8.703)<.018));
    if(panes.length!==3)continue;
    if(alignScreen(walls,panes,local,ll,clear,sign))features.screens.push(sign);
    const i=walls.findIndex(w=>{
      if(!w.pane || w.kind!=="glass" || w.h!==2.72 || w.z0!==.03 ||
         w.t!==.05 || w.coords.length!==2 || w.doors?.length || w.wins?.length)return false;
      const [[x,y],[X,Y]]=w.coords.map(local);
      return Math.hypot(x-l,y-6.105,X-r,Y-6.105)<.017;
    });
    if(i>=0)walls.splice(i,1);
  }
  if(features.screens.length===2)alignBands(items,local,ll);
  features.exhibition=exhibitionPlan(walls,items,local,ll);
  return features;
}


// The four identical strip meshes in the original plan ran through the
// rail and the front of the cabinet. IMG_1380 at 66.90, 67.55, 86.73
// and 88.642 shows an uninterrupted darker stone band with joints in
// front of the feet. Keep the separately modelled steel studs and the
// ribs on the west side of the screen. Never change hand-drawn runs.
function alignBands(items,local,ll) {
  const group=(x,y,X,Y,k)=>{
    const p=items.filter(q=>q.kind==="mat" && q.color==="#a6a398" &&
      q.z0===0 && q.z1===.01 && q.coords.length===4 && !q.foyerStyle);
    return Array.from({length:4},(_,i)=>p.find(q=>{
      const [a,b]=local(q.coords[0]),[c,d]=local(q.coords[2]);
      const u=k?i*.071:0,v=k?0:i*.071;
      return Math.hypot(a-x-u,b-y+v,c-X-u,d-Y+v)<.024;
    }));
  };
  const lines=[...group(30.30,10.31,45.75,10.283,0),
    ...group(33.612,10.187,33.635,6.776,1),...group(41.878,10.185,41.892,6.772,1)];
  if(!lines.every(Boolean) || new Set(lines).size!==12)return;
  for(const i of lines)items.splice(items.indexOf(i),1);
  for(const [l,b,r,t] of [[33.273,10.631,42.48,10.88],
      [33.573,6.774,33.812,10.631],[41.894,6.774,42.134,10.631]]){
    items.push({kind:"mat",foyerStyle:"inlay",z0:0,z1:.003,color:"#937969",
      coords:[ll(l,b),ll(r,b),ll(r,t),ll(l,t)]});
  }
}

// All positions in metres above the level 1 gallery. There are no
// picture planes. Head, recessed lights, controls and tactile strips
// remain on the building grid when the viewer turns.
export function addPassage(g,features) {
  const {m,box,face,raw,pt,cap,cut}=g;
  const T=name=>{const c=raw(name);return [c[0],c[1],c[2],78/255]};
  const white=T("#f3f0e5"), shadow=T("#464343"), rim=T("#827f72");
  const brass=T("#bda87d"), porcelain=T("#ffeaca"), lamp=T("#fffef2");
  const ceiling=(x,y,X,Y,h,c)=>{if(!cut && cap>h)box(x,y,X,Y,h,h+.051,c)};
  // A short turned fitting. Axis 0 points east, 1 north, 2 up.
  function dial(axis,x,y,z,r,d,c,end=c,segments=12){
    if(z+(axis===2?Math.abs(d):r)>cap)return;
    const p=(i,a)=>{
      const angle=i*2*Math.PI/segments,b=r*Math.cos(angle),e=r*Math.sin(angle);
      return axis===0?pt(x+a,y+b,z+e):axis===1?pt(x+b,y+a,z+e):pt(x+b,y+e,z+a);
    };
    const k=Math.sign(d),n=axis===0?[.991*k,-.134*k,0]:axis===1?[.134*k,.991*k,0]:[0,0,k];
    const centre=pt(x+(axis===0?d:0),y+(axis===1?d:0),z+(axis===2?d:0));
    for(let i=0;i<segments;i++){
      m.quad([p(i,0),p(i+1,0),p(i+1,d),p(i,d)],null,c);
      for(const a of [p(i,d),p(i+1,d),centre])m.vert(...a,n,end);
    }
  }
  const spot=(x,y,h,r=.092)=>{
    if(cut)return;
    dial(2,x,y,h+.001,r+.024,-.012,rim,white);
    dial(2,x,y,h-.011,r,-.012,shadow,lamp);
  };
  const knob=(x,y,z,axis,side)=>{
    const stem=(from,to,r,c)=>dial(axis,x+(axis===0?side*from:0),
      y+(axis===1?side*from:0),z,r,side*(to-from),c);
    stem(0,.011,.04,shadow);
    stem(.011,.041,.015,rim);
    stem(.041,.076,.03,brass);
    stem(.076,.081,.024,rim);
  };
  function panel(x,y,X,Y,h,z,depth=0){
    const c=depth===0?white:T("#dbd3be");
    box(x,y,X,Y,h,z,c);
    box(x-.001,y-.001,X+.001,Y+.001,h,h+.104,T("#a9a597"));
  }
  function hatch(x,y,w,h,z){
    if(!cut && cap>=z){
      box(x,y,x+w,y+h,z-.016,z+.004,rim);
      box(x+.02,y+.02,x+w-.02,y+h-.02,z-.018,z,T("#e0ddd0"));
    }
  }
  const tools={...g,T,white,shadow,rim,brass,porcelain,lamp,ceiling,dial,spot,knob,panel,hatch};
  if(features.lift)liftLobby(tools);
  if(features.sliding)sideLobby(tools,features.rear);
  if(features.stone)eastWall(tools);
  if(features.west || features.east)crossing(tools,features);
  if(features.directory)westDirectory(tools);
  if(features.exhibition)addExhibition(tools,features.exhibition);
}



// IMG_1381.MOV 878.220, 879.030, 880.580. The relief is split across
// the two leaves under a continuous brushed header. estimate-lift.py.
function liftLobby({m,T,box,pt,face,white,shadow,rim,ceiling,dial,spot,knob,panel,hatch,cap}){
  const x=48.442,H=2.349,y=1.592,L=x-.506,R=x+.506;
  const steel=T("#909087"), light=T("#d0cdc0"),dark=T("#514d47"), black=T("#191b20");
  panel(47.432,1.424,L+.026,y-.041,.003,H);
  panel(R-.026,1.424,49.536,y-.041,.003,H);
  panel(49.50,1.332,49.602,3.738,.004,H);
  panel(47.422,1.276,47.465,3.716,.003,H);
  box(47.401,1.401,49.582,3.737,.001,.012,T("#d5d1c1"));
  ceiling(47.344,1.21,49.661,3.837,H,T("#f0ede4"));
  box(47.423,3.672,49.74,3.746,H,2.72,T("#e9e4d8"));
  hatch(47.492,2.072,.466,.428,H);
  spot(48.392,2.691,H,.068);
  // Top register and slender polished reveal.
  box(L,1.32,R,y-.05,2.058,2.73,white);
  box(L,1.484,R,y,2.058,H,steel);
  box(L,y-.01,R,y+.006,2.112,2.126,light);
  box(x-.212,y,x+.212,y+.017,2.094,2.201,black);
  for(let i=0;i<2;i++) {
    const X=x-.048+.078*i, red=T(i?"#e19253":"#d65b34");
    face(X-.008,y+.019,X+.008,2.122,2.165,red);
    face(X-.017,y+.019,X+.014,2.151,2.158,red);
  }
  box(L,1.287,R,1.594,.012,.021,steel);
  for(let i=0;i<4;i++)box(L,1.37+.039*i,R,1.377+.039*i,.021,.024,dark);
  box(L,1.233,R,y-.005,2.048,2.062,dark);
  box(L,1.294,R,1.329,.024,2.063,dark);
  for(const sign of [-1,1]){
    const u=x+sign*.484;
    box(u-.022,1.28,u+.022,y,.021,2.062,steel);
    box(u-.015,y,u+.015,y+.005,.022,2.056,light);
    box(u-.028,1.334,u+.028,1.347,.024,2.056,dark);
    const l=sign<0?x-.465:x+.004,r=sign<0?x-.004:x+.465;
    box(l,1.289,r,1.355,.024,2.052,sign<0?T("#aaa89f"):T("#adaaa1"));
    face(l+.004,1.357,r-.004,.064,.682,T("#958d82"));
    const X=x+sign*.297;
    box(X-.014,1.355,X+.014,1.366,.157,1.653,light);
    box(X-.019,1.355,X-.014,1.361,.146,1.653,dark);
    box(sign<0?X:l,1.355,sign<0?r:X,1.363,.143,.161,T("#b9b3a5"));
    box(l+.003,1.357,r-.003,1.367,.665,.697,T("#c5b9a8"));
    if(cap>1.97){
      const p=(k,r,d)=>pt(x+sign*(.003+r*Math.cos(k*Math.PI/32)),d,1.653+r*Math.sin(k*Math.PI/32));
      for(let k=0;k<16;k++){
        const band=(r,R,y,Y,c)=>m.quad([p(k,r,y),p(k,R,Y),p(k+1,R,Y),p(k+1,r,y)],null,c);
        band(.275,.282,1.355,1.366,dark);
        band(.282,.307,1.366,1.366,light);
        band(.307,.312,1.366,1.355,rim);
      }
    }
  }
  // Call plate with two dark inserts, one on each side of a label.
  const S=R+.076;
  box(S-.044,1.549,S+.044,1.582,.8,1.249,steel);
  for(const h of [.838,.907,1.09,1.158]){
    box(S-.026,1.582,S+.026,1.586,h-.026,h+.026,black);
    dial(1,S,1.587,h,.015,.006,rim);
  }
  box(S-.024,1.581,S+.024,1.587,.973,1.031,T("#53778e"));
  for(const [s,c] of [[S-.032,T("#ad3e41")],[S+.141,T("#215077")]]){
    face(s-.076,1.557,s+.076,1.272,1.502,white);
    face(s-.064,1.56,s+.064,1.421,1.481,c);
    for(let j=0;j<3;j++)face(s-.06,1.562,s+.043,1.303+j*.036,1.312+j*.036,rim);
  }
  for(let i=0;i<2;i++){
    const t=1.842+.686*i;
    box(47.46,t,47.481,t+.685,.018,2.163,shadow);
    box(47.481,t+.005,47.493,t+.682,.028,2.155,white);
    for(const h of [.792,1.853])box(47.492,t+.006+i*.649,47.503,t+.029+i*.649,h,h+.158,rim);
  }
  knob(47.493,2.454,.979,0,1);
}


function sideLobby({box,face,T,white,shadow,rim,dial,panel,ceiling,spot,hatch},rear){
  const H=2.407,leaf=T("#eadd9d"),edge=T("#a28f5a");
  const green=T("#3c853e"),s=51.111;
  panel(49.719,rear?-1.614:-1.36,49.811,3.738,.003,H);
  panel(49.5,3.616,49.812,3.738,.003,H);
  panel(51.155,1.023,51.229,3.342,.004,H);
  if(rear)rearLeaves({box,panel,dial,hatch,white,T,rim,shadow},H,leaf);
  box(49.767,rear?-1.598:-1.31,51.217,3.727,.001,.012,T("#c9c5b5"));
  ceiling(49.647,rear?-1.681:-1.388,51.247,3.809,H,T("#efe7ce"));
  for(const t of [2.386,.032])spot(50.393,t,H,.083);
  // Recessed run for the open leaf, rail cover and vertical light.
  box(s+.017,1.05,s+.136,3.399,.015,2.252,T("#c4b787"));
  box(s+.021,1.084,s+.029,2.169,.024,2.13,T("#ece29a"));
  box(s-.019,1.039,s+.078,3.411,2.11,2.242,leaf);
  box(s-.011,1.093,s+.016,3.351,2.079,2.102,edge);
  box(s-.008,2.178,s+.038,3.317,.023,2.086,shadow);
  box(s-.018,2.195,s+.015,3.298,.036,2.074,leaf);
  box(s-.021,3.318,s+.081,3.426,.006,2.242,leaf);
  box(s-.022,2.946,s-.016,3.106,1.135,1.944,edge);
  box(s-.024,2.957,s-.021,3.095,1.146,1.931,T("#393635"));
  box(s-.023,2.952,s-.018,3.218,.175,.881,edge);
  box(s-.027,2.962,s-.023,3.21,.191,.868,T("#e7d59b"));
  for(let i=0;i<21;i++){
    const h=.204+.031*i;
    box(s-.032,2.976,s-.027,3.2,h,h+.013,T("#bcab75"));
  }
  // Push side has a fixed return handle, vertical sign and two decals.
  for(const h of [.65,1.347])dial(0,s-.019,3.214,h,.02,-.061,rim);
  box(s-.093,3.201,s-.068,3.228,.638,1.359,T("#e6d39e"));
  box(s-.041,3.144,s-.021,3.249,1.065,1.238,rim);
  dial(0,s-.041,3.188,1.119,.029,-.028,shadow);
  for(const [t,h,w,H] of [[2.692,.973,.464,.164],[2.293,1.124,.288,.22]]){
    box(s-.024,t,s-.017,t+w,h,h+H,white);
    for(let k=1;k<=3;k++)box(s-.025,t+.014,s-.024,t+w-.014*k,h+.029*k,h+.029*k+.006,rim);
  }
  box(51.064,3.409,51.213,3.741,.011,2.373,white);
  const y=3.582;
  box(51.057,3.432,51.064,3.734,1.925,1.999,green);
  box(51.057,3.473,51.064,3.689,1.162,1.328,green);
  dial(0,51.061,y,1.742,.035,-.009,green);
  box(51.055,y-.047,51.063,y+.047,1.568,1.692,green);
  dial(0,51.061,y,1.427,.072,-.007,green);
  dial(0,51.054,y,1.427,.051,-.004,white);
  box(51.049,y-.062,51.053,y+.019,1.425,1.448,green);
  box(51.049,y,51.053,y+.021,1.432,1.526,green);
  // Narrow return at the outer pilaster and stone-lined opening.
  box(51.095,3.589,51.291,3.798,.005,2.552,T("#d9ceae"));
  box(49.744,3.54,51.298,3.797,2.391,2.746,T("#d7c9a9"));
  box(49.811,3.552,51.092,3.803,2.384,2.427,T("#ccb994"));
  box(47.396,3.692,49.745,3.79,2.348,2.727,T("#cbb895"));
  box(49.501,3.731,49.81,3.754,2.139,2.392,white);
  face(51.132,3.801,51.251,.928,1.124,white);
}

// The through view ends on a narrow window and an opaque louvred panel.
// Their heights and the lever details are approximate.
function rearLeaves({box,panel,dial,hatch,white,T,rim,shadow},H,leaf){
  const lite=T("#fffeed"),cream=T("#f6edbd");
  hatch(50.175,1.045,.434,.463,H);
  box(49.723,-1.619,49.811,-1.242,0,H,white);
  box(49.738,-1.603,50.894,-1.57,0,H,white);
  box(49.914,-1.572,50.826,-1.545,.008,2.153,rim);
  box(49.927,-1.545,50.815,-1.537,.018,2.129,cream);
  box(49.884,-1.553,50.859,-1.488,2.112,2.18,leaf);
  box(50.226,-1.541,50.463,-1.532,1.101,1.999,leaf);
  box(50.245,-1.534,50.446,-1.528,1.122,1.979,lite);
  box(50.228,-1.543,50.454,-1.531,.154,.911,T("#dfd39f"));
  for(let j=0;j<15;j++){
    const z=.172+j*.048;
    box(50.233,-1.532,50.45,-1.521,z,z+.02,cream);
  }
  dial(1,50.689,-1.537,1.066,.027,.029,rim);
  box(50.646,-1.522,50.68,-1.481,.754,1.019,T("#d8c997"));
  panel(50.751,-1.578,50.883,1.039,.001,H);
  panel(50.75,1.019,51.217,1.085,.01,H);
  box(50.745,-1.163,50.813,-.264,.004,2.181,rim);
  box(50.74,-1.142,50.784,-.285,.025,2.159,cream);
  box(50.719,-1.177,50.798,-.244,2.103,2.203,leaf);
  box(50.736,-.89,50.755,-.658,1.094,1.993,leaf);
  box(50.73,-.875,50.74,-.669,1.116,1.974,lite);
  dial(0,50.749,-.493,1.039,.026,-.042,shadow);
  for(const z of [.974,1.817]){
    box(50.736,.451,50.757,.582,z,z+.149,cream);
    dial(0,50.734,.514,z+.073,.021,-.011,rim);
  }
}


// IMG_1381.MOV 864.70-866.02. Two small signs are fixed to the wall.
// The route pictograms stand proud on a bracket parallel to the jamb.
function eastWall({box,T,face,print,dial,white,rim,shadow}){
  const green=T("#175632"),red=T("#a23139"),blue=T("#212b78");
  const L=51.246,X=54.758;
  box(L,3.745,X,3.805,.001,2.755,T("#aba28c"));
  for(let i=0;i<4;i++)for(let j=0;j<5;j++){
    const l=L+i*.877,h=.009+j*.48;
    face(l+.004,3.808,l+.876,h,h+.476,T(["#e1d6bb","#e4dabe","#dfd5bc"][(i+j)%3]));
  }
  box(L-.007,3.708,X+.011,3.868,2.392,2.441,T("#ab9870"));
  box(L,3.802,X,3.817,2.443,2.752,white);
  const x=52.728;
  print(x,3.817,1.996,.223,"1F",T("#282329"));
  face(x-.203,3.813,x+.203,1.676,1.962,white);
  for(let i=0;i<4;i++){
    const a=x-.179+i*.092;
    face(a,3.815,a+.077,1.756,1.931,T("#bbb6a8"));
    face(a+.009,3.817,a+.062,1.76,1.916,white);
    face(a,3.815,a+.076,1.706,1.74,rim);
  }
  const plate=51.478;
  box(plate-.102,3.811,plate+.102,3.843,1.506,2.386,white);
  box(plate-.104,3.839,plate+.104,3.85,1.51,1.811,blue);
  box(51.284,3.795,51.379,4.093,2.403,2.516,rim);
  box(51.296,3.882,51.366,4.21,2.394,2.682,white);
  for(const [i,c] of [[0,green],[1,red],[2,green]]){
    const u=plate-.063+.065*i;
    dial(1,u,3.843,2.172,.022,.006,c,c,8);
    face(u-.022,3.849,u+.022,2.058,2.142,c);
    for(const v of [-.016,.013])face(u+v-.006,3.85,u+v+.006,2.009,2.063,c);
    const t=3.95+.096*i;
    for(const [s,sign] of [[51.296,-1],[51.366,1]]){
      dial(0,s,t,2.621,.031,sign*.008,c,c,8);
      box(s-.005,t-.035,s+.005,t+.035,2.481,2.581,c);
      for(const v of [-.021,.021])box(s-.005,t+v-.01,s+.005,t+v+.01,2.409,2.483,c);
    }
  }
  face(plate-.088,3.852,plate+.088,1.929,1.956,shadow);
}


// Hinged leaves are held open against the returns. They stay within
// the jamb, clear of both stair flights. No partition across the path.
function crossing(g,f){
  const {T,box,face,white,rim,brass,shadow,knob,spot,ceiling,hatch,cut}=g;
  const cream=T("#dfd4b8"),tile=T("#dbd0b7"),edge=T("#9d927e");
  for(const {x,ends,edges,id} of crossings){
    if(!f[id])continue;
    const a=edges[0],b=edges[1],sign=Math.sign(x-ends[0]);
    for(let i=0;i<2;i++){
      const k=i?-1:1,y=edges[i],t=y-.026*k;
      box(Math.min(x,ends[i])-.003,t-.026,Math.max(x,ends[i])+.003,t+.026,.021,2.52,white);
      box(x-.041,t-.059,x+.041,t+.05,.004,2.69,rim);
      for(const h of [.266,1.272,2.113])
        box(x-.029,t-.047,x+.029,t+.045,h,h+.139,brass);
      knob(ends[i]+sign*.092,y+.003*k,1.052,1,k);
    }
    box(x-.056,a,x+.056,b,.004,.014,rim);
    box(x-.049,a+.01,x+.049,b-.01,.007,.017,T("#c7bfa9"));
    box(x-.082,a-.075,x+.078,b+.113,2.518,2.676,white);
    for(let j=0;j<3;j++){
      const u=x-sign*(.307+.024*j);
      box(u-.008,a,u+.008,b,.005,.015,j===1?rim:tile);
    }
    if(id==="east"){
      ceiling(54.198,5.474,55.001,5.973,2.718,white);
      box(54.283,b+.054,55.092,b+.35,.011,2.736,T("#e7e5db"));
      box(54.283,b+.049,55.118,b+.351,.001,1.056,T("#a9a28c"));
      box(54.983,b-.026,55.096,b+.101,.013,2.736,T("#e5e1d7"));
      box(55.096,5.943,55.839,6.123,.004,2.811,white);
      box(55.092,5.93,55.847,6.124,.001,1.043,T("#c2b9a6"));
      box(55.092,5.928,55.845,6.126,.015,.089,rim);
      box(54.912,3.649,55.137,3.786,.017,2.782,T("#c1b89e"));
      for(let j=0;j<5;j++) {
        const z=.016+j*.537;
        box(54.918,3.668,55.139,3.792,z,z+.532,T("#d5cebc"));
      }
      box(54.27,b+.021,54.96,5.912,.001,.023,edge);
    }
  }
  // Continue the dropped ceiling to the two edge portals. The
  // existing ceiling above the stair and the lobby are left intact.
  const H=2.718;
  if(!cut){
    ceiling(20.776,3.611,54.991,5.474,H,T("#e3d7bf"));
    for(let j=0;j<=13;j++){
      const s=21.805+j*2.464;
      spot(s,4.716,H,.075);
      if(j%3===1)hatch(s-.253,4.843,.479,.489,H);
    }
    for(const [l,r] of [[22.024,26.974],[29.284,46.452],[47.43,53.839]]){
      box(l,5.414,r,5.523,H-.096,H+.401,T("#bbaf9a"));
      box(l,5.403,r,5.548,H-.104,H-.075,white);
      box(l+.003,5.483,r-.003,5.533,H-.106,H-.078,rim);
    }
    ceiling(28.42,5.473,47.384,6.083,H+.112,cream);
    box(28.369,5.893,47.415,5.922,H+.064,H+.115,T("#fff2ce"));
  }
  const limestone=(l,r)=>{
    box(l-.035,5.389,r+.035,6.399,.002,2.398,edge);
    box(l-.039,5.381,r+.039,6.411,.009,.102,rim);
    for(let j=0;j<5;j++){
      const z=.007+j*.476;
      box(l-.042,5.378,r+.042,6.406,j===0?.1:z,z+.472,j%2?tile:cream);
    }
    box(l-.058,5.367,r+.062,6.418,2.372,2.418,T("#9f8c6a"));
    box(l-.048,5.379,r+.048,6.409,2.418,2.957,white);
  };
  if(f.west)limestone(28.361,29.301);
  if(f.east){
    limestone(46.47,47.411);
    // From 865.23 s the white hinged panel faces the stair. The
    // notices only come fully into view at 871 s, on the north face.
    box(47.453,5.481,47.481,6.393,.067,2.68,rim);
    box(47.478,5.496,47.49,6.375,.081,2.668,white);
    box(47.488,6.151,47.5,6.189,.085,2.667,T("#c3c0b7"));
    box(47.49,5.98,47.507,6.067,1.214,1.34,rim);
    box(47.505,5.998,47.513,6.059,1.239,1.307,T("#b5b2a4"));
    for(const [x,z,w,h] of [[46.586,1.313,.36,.519],[46.978,1.367,.382,.248],[46.968,1.72,.384,.223]]){
      box(x,6.408,x+w,6.432,z,z+h,white);
      face(x+.025,6.436,x+w-.038,z+.048,z+.083,T("#385572"));
      for(let j=0;j<3;j++)
        face(x+.036,6.436,x+w-.035-j*.027,z+.127+.039*j,z+.139+.039*j,shadow);
    }
    box(46.46,3.694,47.424,3.764,.007,2.731,edge);
    for(let j=0;j<5;j++){
      const h=.007+j*.48;
      face(46.472,3.767,47.42,h,h+.476,cream);
    }
    box(46.453,3.69,47.443,3.804,2.393,2.447,edge);
    box(46.462,3.701,47.425,3.769,2.447,2.743,white);
  }
  wayfinding(g,f);
}


// IMG_1380.MOV 144.08 and 145.37, IMG_1381.MOV 865.23, 878.22,
// 880.58. Four fine ribs and separate raised buttons, including turns.
function wayfinding({m,pt,box,T,cap},f){
  const silver=T("#dad3b7"),matt=T("#a79874"),capstone=T("#fff5da");
  const umber=T("#8c6844"),border=T("#bcaf91"),stone=T("#d1c3aa");
  const runner=T("#d1c4aa");
  if(f.west){
    box(28.246,5.123,29.724,6.111,.003,.013,umber);
    box(29.701,5.177,32.009,5.415,.003,.013,umber);
    box(29.564,5.369,29.812,6.082,.004,.014,umber);
    box(29.804,5.422,30.606,6.118,.006,.015,stone);
    box(30.61,5.407,31.773,6.103,.004,.011,stone);
  }
  box(28.262,3.762,47.478,5.352,.002,.011,stone);
  box(28.35,3.983,47.414,5.132,.011,.013,runner);
  box(47.405,3.745,54.958,5.441,.003,.013,stone);
  box(53.377,5.441,54.968,5.594,.003,.013,stone);
  box(20.82,3.786,22.046,5.411,.003,.012,stone);
  for(const [x,X] of [[28.001,47.409],[47.418,54.723]])
    box(x,3.876,X,3.982,.011,.014,border);
  if(cap<.03)return;
  const dot=(x,t)=>{
    const p=(k,z,r)=>pt(x+r*Math.cos(k*Math.PI/3),t+r*Math.sin(k*Math.PI/3),z);
    for(let i=0;i<6;i++)m.quad([p(i,.013,.014),p(i+1,.013,.014),
      p(i+1,.022,.01),p(i,.022,.01)],null,i%3?matt:capstone);
    for(let i=1;i<5;i++)for(const k of [0,i,i+1])m.vert(...p(k,.022,.01),[0,0,1],silver);
  };
  const pad=(s,t,n=5,N=5)=>{
    for(let i=0;i<n;i++)for(let j=0;j<N;j++)dot(s+.06*(i-(n-1)*.5),t+.06*(j-(N-1)*.5));
  };
  const rib=(x,t,length,cross=false)=>{
    for(let i=0;i<4;i++){
      const d=.064*(i-1.5);
      if(cross)box(x+d-.011,t,x+d+.011,t+length,.011,.022,silver,matt);
      else box(x,t+d-.011,x+length,t+d+.011,.011,.022,silver,matt);
    }
  };
  if(f.directory) {
    // IMG_1380 142.60, 143.80 and 144.08 put the turn at s=31.06.
    // Four strips lead to a warning pad at the glazing, not the pier.
    pad(31.066,4.421);
    rib(31.066,4.604,3.551,true);
    pad(31.066,8.326,10,5);
  }
  rib(31.238,4.421,17.137);
  if(f.lift) {
    pad(48.552,4.421);
    pad(48.552,2.097,10,5);
    rib(48.552,2.261,1.979,true);
  }
  if(f.sliding){
    rib(48.736,4.421,1.564);
    pad(50.48,4.421);
    pad(50.48,3.595,10,5);
    rib(50.48,3.768,.473,true);
  }
}


// Lift-off glass directory on the east side of the west pier. Mounts,
// label rails and the oblique plan fragments are separate from the wall.
// Names are not legible at video resolution.
function westDirectory({T,box,white,dial,rim,cap,m,pt}){
  const x=29.394,y=5.423;
  const mount=T("#59615a"),steel=T("#9b9887"),smoke=T("#96997f");
  const blue=T("#456284"),paper=T("#eceadc"),ink=T("#6d756d");
  for(const t of [y+.014,y+.908]){
    box(x-.048,t,x+.033,t+.021,.005,2.352,steel);
    for(const h of [.124,.814,1.62,2.249])dial(0,x+.03,t+.01,h,.014,.012,steel,white,8);
  }
  box(x-.024,y+.008,x+.029,y+.934,.124,2.331,smoke);
  box(x-.024,y+.024,x+.048,y+.923,.012,.235,mount);
  for(const t of [.305,.356,.41,.47,.531])box(x+.044,y+t,x+.054,y+t+.014,.015,.215,rim);
  for(let j=0;j<2;j++){
    const t=y+.055+j*.456;
    box(x+.029,t,x+.034,t+.384,.211,.655,paper);
    for(let k=0;k<8;k++){
      const z=.252+k*.048;
      box(x+.034,t+.041,x+.038,t+.049,z,z+.021,blue);
      box(x+.034,t+.067,x+.038,t+.31-(k%3)*.039,z+.006,z+.012,ink);
    }
  }
  for(const [h,w,c] of [[.679,.811,"#157566"],[.799,.342,"#d2bc45"],
    [1.004,.418,"#504879"],[1.456,.4,"#695386"],[1.926,.461,"#425e71"]]){
    box(x+.028,y+.052,x+.043,y+.052+w,h,h+.063,T(c));
    box(x+.043,y+.074,x+.046,y+w-.012,h+.019,h+.031,paper);
  }
  for(const [t,h,w,H] of [[.084,1.091,.407,.229],[.175,2.031,.29,.246]]){
    box(x+.035,y+t,x+.042,y+t+w,h,h+H,paper);
    box(x+.042,y+t+.018,x+.046,y+t+w-.027,h+.048,h+.081,ink);
  }
  for(let j=0;j<4;j++){
    const t=y+.617+.022*j,z=.944+j*.303;
    if(z+.201>cap)continue;
    const plate=(u,v,w,h,l,c)=>{
      const q=(i,k)=>pt(x+l,t+i*.866+k*.5,z+k*.866-i*.5);
      m.quad([q(u,v),q(u+w,v),q(u+w,v+h),q(u,v+h)],[.991,-.134,0],c);
    };
    plate(-.156,-.107,.299,.207,.036,j===1||j===2?steel:paper);
    for(let k=0;k<4;k++)for(let i=0;i<2;i++){
      const c=k===j && i===0?T("#478471"):j===1||j===2?mount:ink;
      plate(-.142+k*.072,-.085+i*.094,.054,.066,.041,c);
    }
  }
}
