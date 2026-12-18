// Honkan B1. The lower stair halls and their fire doors live in
// campus3dHonkanBasement. Beyond the doors the corridor is narrower,
// the light centres move and the two wings have different wall trims.
// See IMG_1381.MOV 648.20–657.86 and 711.33–738.15, and
// docs/ookayama-campus/rooms/estimate-basement-wings.py.
import { textCells } from "./campus3dSignText.js";

const a=Math.cos(7.7*Math.PI/180),b=Math.sin(7.7*Math.PI/180);
const xy=(s,t)=>[a*s+b*t,-b*s+a*t];
const st=([x,y])=>[a*x-b*y,b*x+a*y];
const rect=(s,t,x,y)=>[xy(s,t),xy(x,t),xy(x,y),xy(s,y)];
const east=[57.524,61.324,65.549,69.549,73.624,77.649,81.649,85.674,89.699];
const west=[-9.914,-5.869,-1.839,2.161,6.176,10.236,14.226,18.256];
const sills=[2.20,1.70,2.15,2.15,2.20,2.15,2.15,2.20,2.15];
const doors=[
  // jamb positions from the traced floor plan, leaf elevation from the film
  [56.601,58.657,2.06,"left","honkanBasementDoor"],
  [64.15,65.295,1.18,"right"],[68.041,69.186,1.18,"right"],
  [72.585,74.631,2.05,"left"],[76.489,78.509,2.02,"left"],
  [80.75,82.545],[84.661,86.703,2.04,"left"],[88.8,90.58]
];
const H=2.612,W=2.582;
const lampAt=i=>59.964+i*6.083;
const pierAt=i=>59.553+i*4.026;
const exit=94.054;
const almost=(u,v)=>Math.abs(u-v)<.019;
const original=w=>w && w.kind==="wall" && w.coords.length===2 && !w.hardware &&
  !w.auto && !w.doorFinish && w.h==null && w.z0==null && !w.wins && !w.doorHeight;

// Make a single plan for both the textured scene and the walking solver.
// Keep the source intact, and opt out independently on either side if
// the author has moved the sash windows or the junction with the stair.
export function lowerGalleryPlan(f,survey,toXY,toLngLat){
  if(!f.lowerHall || f.id!=="hon-int-b1" || f.finish!=="stone2" || f.honkanGallery)return f;
  const group=side=>survey.filter(v=>side?v.s>54:v.s<21);
  const untouched=(values,axis,widths)=>values.length===axis.length && values.every((v,i)=>
    almost(v.s,axis[i]) && almost(v.w,widths[i]) && v.z===1.2 && v.Z===3.05 &&
    almost(v.t,6.15) && v.wall.t===.2 && v.wall.wins.find(q=>q[0]===v.lo)?.length===4);
  const right=group(true),left=group(false);
  const eastWindows=f.lowerEast && untouched(right,east,sills);
  const westWindows=f.lowerWest && untouched(left,west,[2.2,2.21,2.15,2.15,2.2,2.2,2.1,2.16]);
  if(!eastWindows&&!westWindows)return f;
  const pos=p=>st(toXY(p)),ll=(x,y)=>toLngLat(xy(x,y));
  const patch=new Map(),wins=[],areas=[],items=[];
  const spans=f.walls.filter(w=>w.coords.length===2).map(w=>{
    const [[s,t],[x,y]]=w.coords.map(pos);
    return {w,s,t,x,y,l:Math.min(x,s),r:Math.max(x,s)};
  });
  // A continuous lining must not close a new opening made in the editor.
  // Record just the traced returns along the wall that receives it.
  const returns=[[83.485,82.545],[80.754,79.722],[79.549,78.509],[76.489,75.685],
    [75.522,74.636],[72.59,71.75],[91.794,90.58],[88.8,87.758],[87.594,86.698],
    [84.654,83.663],[71.585,69.457],[68.034,67.651],[67.476,65.448],[64.143,63.397],
    [60.983,58.663],[56.599,54.487]];
  const supported=(r,l,i)=>spans.some(v=>original(v.w) && !v.w.doors &&
    v.w.t===(i<6?.34:.19) && almost(v.s,r) && almost(v.x,l) &&
    Math.abs(v.y-(i<6?3.455:3.517))<.048 && Math.abs(v.y-v.t)<.046);
  const stockDoor=([l,r,width,hinge])=>!width||spans.some(v=>original(v.w) && v.w.t===.2 &&
    almost(v.l,l)&&almost(v.r,r)&&v.y>3.26&&v.y<3.58&&v.t>3.26&&v.t<3.58 &&
    v.w.doors?.length===1 && v.w.doors[0].length===3 && v.w.doors[0][0]===0 &&
    v.w.doors[0][1]===width && v.w.doors[0][2]===hinge);
  const office=[18.93,20.947,2.02,"right","honkanOfficeDoor"];
  const E=eastWindows && returns.every(([r,l],i)=>supported(r,l,i)) && doors.every(stockDoor) &&
    !spans.some(v=>v.r>54.8 && v.l<91.97 && v.r-v.l>.23 && Math.min(v.t,v.y)>3.22 &&
      Math.max(v.t,v.y)<3.82 && (v.w.wins || v.w.doors && !doors.some(([l,r])=>almost(v.l,l)&&almost(v.r,r))));
  const U=westWindows && stockDoor(office);
  if(!E&&!U)return f;
  function lower(values,side){
    for(const [i,v] of values.entries()){
      // The first dark frame is almost floor height, with one horizontal
      // rail. Only its neighbour has a full transom in these views.
      const low=side && i===0,transom=side && i===1;
      const h=low?.022:side?.982:.919,Z=low?2.111:side?H+.021:W+.019;
      const s=low?56.997:transom?61.046:v.s;
      const w=low?1.066:transom?1.044:v.w;
      const a=v.lo+(v.w-w)/2+v.s-s;
      const old=patch.get(v.wall)||v.wall;
      patch.set(v.wall,{...old,wellPanes:[...(old.wellPanes||[]),a],
        wins:old.wins.map(win=>win[0]===v.lo?[a,a+w,h,Z]:win)});
      wins.push({s,t:v.t,w,z:h,Z,low,transom,east:side,index:i,traced:v.w});
    }
  }
  const add=(part,s,t,x,y,z0,z1,props={})=>items.push({kind:"box",coords:rect(s,t,x,y).map(toLngLat),
    z0,z1,galleryPanel:part,...props});
  const strip=(s,t,x,y,z1)=>add("lining",s,t,x,y,0,z1);
  const sidePier=(s,x,t,z1)=>add("pier",s,t,x,6.154,0,z1,{galleryPier:true});
  const red=(s,t=5.881)=>add("case",s-.146,t,s+.146,t+.259,.139,.811,{kind:"red",galleryCase:true});
  const pipe=(s,t,h)=>add("pipe",s-.034,t-.034,s+.034,t+.034,.022,h);
  const light=(s,t,h)=>add("fixture",s-.611,t-.104,s+.611,t+.104,h-.044,h,
    {kind:"light",galleryLight:true});
  const jamb=(s,t,x,y)=>add("jamb",s,t,x,y,0,2.097);
  const extra=[],casings=[],signs=[];
  // Both swing arcs were digitised as small disconnected wall
  // segments. Remove a set only when every one of the original strokes
  // survives AND the opening still accepts the corresponding leaves.
  const ignore=new Set();
  function clearSwing(strokes){
    const part=strokes.map(([s,t,x,y,d=.15])=>spans.find(v=>
      original(v.w) && !v.w.doors && v.w.t===d &&
      almost(v.s,s) && almost(v.t,t) && almost(v.x,x) && almost(v.y,y)));
    if(!part.every(Boolean))return false;
    for(const {w} of part)ignore.add(w);
    return true;
  }
  const swings=[
    [[81.759,2.781,81.758,2.926],[81.618,2.952,81.612,3.197],
      [81.414,2.566,81.049,2.561,.24],[82.276,2.604,81.794,2.595,.36]],
    [[89.701,3.149,89.7,3.294],[90.318,2.706,89.936,2.699,.27],
      [89.45,2.712,89.084,2.718,.24]],
    [[94.522,1.741,94.258,1.739],[94.857,1.562,94.519,1.561,.19],
      [94.86,1.876,94.522,1.875,.19]]
  ];
  // The hinge curves on two recessed pairs read as short walls in the
  // survey. Only fill these recesses when there is no edited door across
  // the mouth. Do not close either transverse passage.
  function recessed(l,r){
    const west=spans.find(v=>almost(v.s,l)&&almost(v.x,l)&&v.t>2.31&&v.t<2.59&&v.y>3.22&&v.y<3.49);
    const east=spans.find(v=>almost(v.s,r)&&almost(v.x,r)&&v.t>2.31&&v.t<2.59&&v.y>3.22&&v.y<3.49);
    return [west,east].every(q=>original(q?.w) && !q.w.doors) &&
      !spans.some(v=>v.r>l+.1&&v.l<r-.1&&Math.max(v.t,v.y)>3.32&&Math.min(v.t,v.y)<3.79);
  }
  function door(row,side){
    const [l,r,width,hinge,hardware="honkanHallDoor"]=row;
    const t=side?3.725:3.602,y=side?3.386:3.476;
    const anchor=width && spans.find(v=>almost(v.l,l)&&almost(v.r,r)&&
      v.y>3.26 && v.y<3.58 && v.t>3.26 && v.t<3.58 && v.w.doors?.length===1);
    const w=anchor?.w;
    if(width && !(original(w) && w.t===.2 && w.doors[0].length===3 &&
        w.doors[0][0]===0 && w.doors[0][1]===width && w.doors[0][2]===hinge))return;
    if(!width && (!recessed(l,r) || !clearSwing(swings[l<85?0:1])))return;
    const p=hinge==="right"?[l,r]:[r,l];
    const entry={kind:"wall",t:.128,coords:p.map(x=>ll(x,y)),doors:[[0,r-l,hinge||"left"]],
      hardware,doorHeight:2.078,lowerSkin:true,lowerName:side?"east wing":"west wing"};
    if(w)patch.set(w,{...w,...entry});
    else extra.push(entry);
    casings.push({l,r,t,y});
    for(const x of [l,r])jamb(x-.041,y-.051,x+.041,t);
  }
  if(E){
    lower(right,true);
    // Keep the T and the terminal in one uninterrupted piece of floor.
    areas.push([[[54.073,3.388],[61.035,3.388],[61.035,-1.699],[63.395,-1.699],
      [63.395,3.388],[91.972,3.388],[91.972,.003],[94.137,.003],[94.137,6.156],
      [54.073,6.156]].map(([s,t])=>xy(s,t))]);
    for(const row of doors)door(row,true);
    for(let j=0;j<9;j++){
      const x=pierAt(j);
      sidePier(x-.314,x+.314,5.827,H);
    }
    for(const x of [59.071,79.201,91.279])red(x);
    add("hose",61.696,5.884,63.095,6.142,.179,.875);
    add("alarm",62.578,6.066,62.796,6.143,1.248,1.657);
    pipe(63.139,6.056,H);
    for(let j=0;j<6;j++)light(lampAt(j),4.827,H);
    // The return at 738.15 s has a single light and a closed pair
    // facing the bend. Keep both openings in walking geometry.
    const end=spans.find(v=>original(v.w)&&almost(v.s,94.249)&&almost(v.t,3.831)&&
      almost(v.x,94.23)&&almost(v.y,4.982)&&v.w.doors?.length===1&&
      v.w.doors[0].length===3 && v.w.doors[0][1]===1.18 && v.w.doors[0][2]==="right");
    if(end){
      patch.set(end.w,{...end.w,coords:[ll(94.205,3.832),ll(94.205,5.092)],
        doors:[[0,1.26,"right"]],hardware:"honkanHallDoor",doorHeight:2.08,
        split:.277,lowerName:"east end",lowerSkin:true});
      signs.push("end");
      jamb(94.023,3.797,94.246,3.873);
      jamb(94.023,5.057,94.246,5.133);
    }
    const gap=(a,b)=>spans.some(v=>original(v.w)&&!v.w.doors&&almost(v.s,a)&&almost(v.t,b));
    if(gap(94.075,-2.451)&&gap(94.148,2.619)&&!spans.some(v=>
        v.l<94.246&&v.r>93.875&&Math.min(v.t,v.y)<2.52&&Math.max(v.t,v.y)>.929) && clearSwing(swings[2])){
      extra.push({kind:"wall",coords:[ll(94.179,2.624),ll(94.179,.83)],t:.145,
        doors:[[0,1.794,"left"]],doorHeight:2.204,hardware:"honkanOfficeDoor",
        lowerName:"east return",lowerSkin:true});
      signs.push("return");
    }
    // A finished south face wraps the individual returns. Leave a
    // clear path into the cross-corridor at s=62.2 and at the east end.
    let x=54.785;
    for(const [l,r] of [...doors.slice(0,1),[61.031,63.404],...doors.slice(1),[91.989,91.989]]){
      if(l-x>.08)strip(x,3.584,l,3.725,H);
      x=r;
    }
  }
  if(U){
    lower(left,false);
    areas.push([rect(-15.79,3.361,21.032,6.157)],[rect(12.526,-3.51,14.625,3.479)]);
    // The six western bays outside the travelling shot retain
    // the traced openings, lights and door spacing.
    for(let i=1;i<=5;i++){
      const x=(west[i]+west[i-1])*.5;
      sidePier(x-.326,x+.326,5.743,W);
    }
    sidePier(11.783,12.505,5.738,W);
    sidePier(15.913,16.601,5.738,W);
    sidePier(20.078,20.518,5.627,W);
    red(11.618,5.834);
    red(16.769,5.83);
    add("hose",12.817,5.851,13.871,6.14,.111,.767);
    add("alarm",12.721,6.024,12.943,6.146,1.149,1.671);
    pipe(12.592,6.002,W);
    pipe(15.735,6.092,W);
    door(office,false);
  }
  const originalItems=f.items.map(item=>{
    if(!U || item.kind!=="light" || item.coords?.length!==4 ||
        item.z0!==3.33 || item.z1!==3.39)return item;
    const [l,t]=pos(item.coords[0]),[r,y]=pos(item.coords[2]);
    const s=(l+r)/2,v=(t+y)/2;
    if(s< -15.56 || s>21.022 || Math.abs(v-4.81)>.592)return item;
    // Only the green guide and the light in the approach are visible
    // over the last two bays (649.50, 650.06, 650.57, 654.72).
    if(s>11.88)return {...item,galleryPanel:"unlit"};
    return {...item,galleryLight:true,galleryPanel:"fixture",z0:W-.044,z1:W};
  });
  for(const {w,s,t,x,y} of spans){
    if(patch.has(w)||!original(w)||w.lowerSkin)continue;
    if(E && s>54.724 && x>54.724 && s<92.163 && x<92.163 && Math.min(t,y)>3.26 && Math.max(t,y)<3.68)
      patch.set(w,{...w,lowerSkin:true});
    else if(U && s> -15.99 && x> -15.99 && s<21.056 && x<21.056 && Math.min(t,y)>3.25 && Math.max(t,y)<3.63){
      const hardware=w.doors?.[0]?.length===3?"honkanHallDoor":null;
      patch.set(w,{...w,galleryTrim:true,...(hardware?{hardware}:{})});
    }
  }
  return {...f,walls:[...f.walls.filter(w=>!ignore.has(w)).map(w=>patch.get(w)||w),...extra],items:[...originalItems,...items],
    honkanGallery:{level:-1,wins,areas,casings,signs,east:!!E,west:!!U,
      trim:{...f.trim,band:[1.733,1.823],col:"#39332e",base:.146,baseCol:"#978875",frame:.045}}};
}

// The outward glass and transom in the stock shell used a different
// sill height. Leave just one moving sight line through the sash. The
// pane and stops are on the floor and the reveal is cut in the shell.
// Work only on detailView's new array; preserve edited facade windows.
export function matchWellWindows(out,toXY,toLngLat){
  const floor=out.find(f=>f.id==="hon-int-b1");
  const g=floor?.honkanGallery;
  if(g?.level!==-1)return;
  const sides=new Map([["hon-wing-10",false],["hon-wing-17",false],
    ["hon-wing-31",true],["hon-wing-35",true]]);
  const repl=new Map();
  for(let i=0;i<out.length;i++){
    const f=out[i],side=sides.get(f.id);
    if(side===undefined || !f.detailShell || !f.windows || !(side?g.east:g.west))continue;
    const axis=side?east:west;
    let changed=false;
    const windows=f.windows.map(w=>{
      if(w.kind!=="glass" || w.panes!==2 || w.bottom!==-2.08 || w.top!==-.23 ||
          w.rows?.length!==1 || w.rows[0]!==-.68 || w.frame || w.coords?.length!==2)return w;
      const [[s,t],[x,y]]=w.coords.map(q=>st(toXY(q)));
      if(Math.abs(t-6.259)>.054 || Math.abs(y-6.259)>.054 || x<=s)return w;
      const j=axis.findIndex(v=>Math.abs((s+x)/2-v)<.048);
      const fit=g.wins.find(v=>v.east===side && v.index===j);
      if(!fit || Math.abs(x-s-fit.traced)>.024)return w;
      const end=u=>toLngLat(xy(u,t+(y-t)*(u-s)/(x-s)));
      changed=true;
      return {kind:"opening",bottom:floor.z+fit.z,top:floor.z+fit.Z,
        coords:[end(fit.s-fit.w/2),end(fit.s+fit.w/2)]};
    });
    if(changed){
      out[i]={...f,windows};
      repl.set(f.id,out[i]);
    }
  }
  if(repl.size)for(let i=0;i<out.length;i++){
    const f=out[i];
    if(f.hostRefs?.some(q=>repl.has(q.id)))
      out[i]={...f,hostRefs:f.hostRefs.map(q=>repl.get(q.id)||q)};
  }
}

// Keep unlit paint colours independent of time. The gallery light shader
// receives the real surface position, including reveals and pilasters.
const paint=n=>[(n>>16)/255,((n>>8)&255)/255,(n&255)/255,78/255];
const warm=paint(0xeeeade),white=paint(0xf0eddf),ivory=paint(0xdad7c8);
const paintBase=paint(0xa09279),edge=paint(0x373031),black=paint(0x19191c);
const iron=paint(0x302c2d),steel=paint(0x8e8e85),glassStop=paint(0x363334);
const redPaint=paint(0xba3124),rust=paint(0x882e23),shade=paint(0x656159);
const enamel=paint(0xe3dec8),paper=paint(0xf8f6ed),light=paint(0xffffff);

export function addLowerGallery({m},f,z,cap,toXY){
  const plan=f.honkanGallery;
  if(cap<.01)return;
  const {east:E,west:U,wins,casings,signs}=plan;
  const point=(s,t,h)=>[xy(s,t),z+h];
  const pos=q=>st(toXY(q));
  const box=(s,t,x,y,h,H,c,side=c)=>{
    if(cap<=h || H<=h || x<=s || y<=t)return;
    const roof=z+Math.min(H,cap),base=z+h;
    m.prism([xy(s,y),xy(x,y)],[xy(s,t),xy(x,t)],[base,base],[roof,roof],{top:c,side},{bottom:true});
  };
  const panel=(s,t,x,y,h,H,c)=>{
    if(h>=cap || H<=h)return;
    const u=Math.min(cap,H);
    m.quad([point(s,t,h),point(x,y,h),point(x,y,u),point(s,t,u)],null,c);
  };
  function plate(x,y,h,size,label,c,k=-1){
    const glyph=textCells(label,size);
    if(!glyph||cap<h+size)return;
    for(const [u,v,w,l] of glyph.rects){
      const s=x+(glyph.w*.5-u)*k;
      panel(s,y,s-w*k,y,h+v,h+v+l,c);
    }
  }
  function disc(s,t,h,r,c,up=false){
    if(h+(up?0:r)>cap)return;
    const N=14;
    const p=i=>{
      const q=i*2*Math.PI/N,x=s+r*Math.cos(q),d=r*Math.sin(q);
      return up?point(x,t+d,h):point(x,t,h+d);
    };
    const normal=up?[0,0,1]:[-b,-a,0];
    for(let i=1;i<N-1;i++)for(const j of [0,i,i+1])m.vert(...p(j),normal,c);
  }
  const finish=e=>e?[[.001,.164,paintBase],[1.131,1.163,edge],[1.761,1.853,edge],[H-.033,H,edge]]:
    [[.001,.146,paintBase],[1.732,1.824,edge],[W-.031,W,edge]];
  function lining(s,t,x,y,h,e,pier=false){
    box(s,t,x,y,.001,h,warm);
    for(const [low,top,c] of finish(e)){
      const d=low<.1?.018:.011;
      box(s-d,t-(pier?d:0),x+d,y+(pier?0:d),low,top,c);
    }
  }
  // IMG_1381 650.06/650.57 and 720.42/727.84/730.83/733.77.
  // Parallax through a sash comes from the opposite wall, approximately
  // 3 m beyond the glazing. Nothing here is attached to the glass.
  function lightwell(side){
    const l=side?54.858:-11.774,r=side?91.311:20.946,t=side?9.272:9.218;
    const grey=paint(0x86878a),plaster=paint(0xdedcd2),tile=paint(0xd0cec4);
    const facing=side?grey:plaster;
    box(l,t,r,t+.105,-.936,2.654,facing);
    box(l,t-.043,r,t+.144,2.634,3.274,grey);
    box(l,t-.08,r,t+.19,3.263,3.398,paint(0xa9a9aa));
    box(l,t-.071,r,t+.076,.008,.885,tile);
    box(r-.045,6.269,r+.066,t+.089,.001,3.357,facing);
    for(let x=l+.155;x<r;x+=3.96){
      box(x-.06,t-.09,x+.064,t+.012,side?.881:2.642,3.282,grey);
    }
    if(side){
      // The oblique upper and lower edges are visible at 720.42.
      // Only the solid exposed cheek is visible; no invented stair run.
      const toe=63.866,end=68.235,y=7.606;
      if(cap>.1){
        const rise=x=>.751*(x-toe);
        const piece=(start,stop,h,H,c)=>{
          if(cap<=rise(start)+h)return;
          const X=Math.min(stop,toe+(cap-h)/.751);
          if(X<=start)return;
          const low=[rise(start)+h,rise(X)+h].map(q=>z+Math.min(q,cap));
          const high=[rise(start)+H,rise(X)+H].map(q=>z+Math.min(q,cap));
          m.prism([xy(start,y+.18),xy(X,y+.18)],[xy(start,y),xy(X,y)],low,high,{top:c,side:c},{bottom:true});
        };
        piece(toe,end,-1.031,-.052,paint(0x777881));
        piece(toe,end,-.052,.028,paint(0xbdbfc5));
      }
      // The service tray in the last three bays turns away to the wall.
      for(const [s,x,u,v] of [[81.92,85.847,8.425,8.773],[81.92,82.021,8.715,t],
                              [85.774,85.853,8.716,t],[85.827,87.021,8.603,8.811]]){
        box(s,u,x,v,2.252,2.289,steel);
        box(s,u,x,v,2.292,2.507,paint(0xd1d2d6));
        for(const h of [2.311,2.412,2.493])box(s,u-.014,x,v,h,h+.017,white);
      }
      for(let x=82.106;x<86.96;x+=1.417){
        box(x-.027,8.39,x+.027,8.824,2.23,2.521,ivory);
        box(x-.023,8.386,x+.023,t,2.197,2.254,iron);
      }
      for(const x of [87.322,87.401,90.519,90.61,90.7])
        box(x-.022,t-.079,x+.022,t+.002,.857,3.16,steel);
    }else{
      for(let i=0;i<3;i++){
        const x=16.217+.149*i,h=1.816-.153*i;
        box(x-.021,t-.114,x+.023,t,.086,h,steel);
        box(x-.021,t-.115,17.788,t,h-.016,h+.024,steel);
        box(x-.027,t-.119,x+.034,t,.458,.517,shade);
      }
      box(15.62,t-.133,20.911,t+.031,2.172,2.61,grey);
    }
  }
  if(E && f.lowerWells?.east)lightwell(true);
  if(U && f.lowerWells?.west)lightwell(false);
  // The film shows two leaves running on separate channels. The glass is
  // the existing transparent wall face. Do not draw a second copy here.
  for(const {s,t,w,z:h,Z,low,transom} of wins){
    const e=s>54,l=s-w/2,r=s+w/2,front=e?6.031:5.981,sill=e?.895:.836;
    const jamb=low?.076:.061;
    box(l-jamb,front,l+.019,t+.029,h,Z,glassStop,black);
    box(r-.019,front,r+jamb,t+.029,h,Z,glassStop,black);
    box(l-jamb,front,r+jamb,t+.029,Z-.038,Z+.011,iron);
    if(low){
      box(l-.006,t-.07,r+.006,t+.01,.007,.039,shade);
      box(l,t-.051,r,t+.013,1.044,1.135,black);
      box(l+.043,t-.018,l+.357,t+.011,1.283,1.535,paper);
      panel(l+.069,t-.022,l+.287,t-.022,1.456,1.475,steel);
      box(l+.031,t-.047,l+.312,t+.005,1.952,2.008,iron);
    }else{
      box(l-.076,front-.043,r+.076,t+.027,sill,h+.012,glassStop,iron);
      box(l,t-.044,r,t+.003,h+.013,h+.041,black);
      box(s-.028,t-.042,s+.019,t+.01,h+.019,transom?2.06:Z,black);
      if(transom)box(l,t-.067,r,t+.009,1.986,2.076,black);
      // Small catch is off the central stile, towards the west.
      box(s-.048,t-.057,s-.018,t-.025,1.402,1.524,steel);
      box(s-.052,t-.068,s-.039,t-.057,1.446,1.493,iron);
    }
    if(!low){
      box(l-.033,front-.016,r+.033,front+.047,.003,e?.164:.146,paintBase);
      box(l-.075,front-.016,l+.007,t+.11,h,Z,glassStop,iron);
      box(r-.007,front-.016,r+.075,t+.11,h,Z,glassStop,iron);
    }
  }
  // The plaster and bands return around the windows. No horizontal
  // trim is allowed to span a doorway or to cross a pane of glass.
  function north(s,x,side){
    let cur=s;
    for(const win of wins.filter(w=>w.s>s&&w.s<x).concat({s:x,w:0})){
      const l=win.s-win.w*.5;
      for(const [h,H,c] of finish(side))
        box(cur,side?6.063:6.045,l,6.163,h,H,c);
      cur=win.s+win.w*.5;
    }
  }
  if(E)north(54.819,91.364,true);
  if(U)north(-15.87,21.009,false);

  function fixture(s,t,h){
    if(f.cut || cap<h-.002)return;
    box(s-.635,t-.121,s+.635,t+.121,h-.028,h+.008,steel);
    box(s-.613,t-.098,s+.613,t+.098,h-.044,h-.026,light);
  }
  for(const it of f.items){
    const part=it.galleryPanel;
    if(!part || part==="unlit")continue;
    const [l,t]=pos(it.coords[0]),[r,y]=pos(it.coords[2]);
    const s=(l+r)/2,v=(t+y)/2,h=it.z0,Z=it.z1,e=s>54;
    if(part==="pier"||part==="lining")lining(l,t,r,y,Z,e,part==="pier");
    if(part==="fixture")fixture(s,e?4.827:v,Z);
    if(part==="pipe"){
      const end=Math.min(cap,Z);
      if(end>h){
        const p=(i,z)=>point(s+.033*Math.cos(i*Math.PI/5),v+.033*Math.sin(i*Math.PI/5),z);
        for(let i=0;i<10;i++)m.quad([p(i,h),p(i+1,h),p(i+1,end),p(i,end)],null,enamel);
      }
      for(const z of [.237,.551,1.58,2.41])box(l-.004,t-.003,r+.004,6.16,z,z+.026,steel);
    }
    if(part==="case"){
      box(l,t,r,y,h,Z,redPaint,rust);
      box(l+.009,t-.014,r-.009,t+.002,h+.023,Z-.011,redPaint);
      disc(s,t-.017,Z-.127,.055,iron);
      disc(s,t-.019,Z-.127,.041,black);
      for(const [j,c] of ["消","火","器"].entries())plate(s,t-.019,Z-.311-j*.086,.064,c,paper);
    }
    if(part==="hose"){
      box(l,t,r,y,h,Z,enamel,ivory);
      box(l+.016,t-.006,r-.016,t+.018,h+.016,Z-.016,paintBase);
      box(l+.023,t-.013,r-.023,t-.005,h+.021,Z-.021,enamel);
      const handle=e?l+.103:r-.104;
      box(handle-.012,t-.026,handle+.012,t-.011,h+.174,h+.306,steel);
      plate(s,t-.016,Z-.217,.062,"消 火 栓",rust);
      if(!e)box(12.586,5.962,l+.003,6.021,.576,.634,enamel);
    }
    if(part==="alarm"){
      const u=Z-.109;
      box(l,t,r,y,h,Z,enamel,ivory);
      box(s-.015,t+.016,s+.015,t+.046,Z,e?H:W,ivory);
      disc(s,t-.003,u,.053,rust);
      disc(s,t-.005,u,.036,paint(0xff4223));
      disc(s,t-.007,u,.022,paint(0xffca7a));
      disc(s,t-.003,h+.088,.066,rust);
      disc(s,t-.005,h+.088,.021,iron);
    }
  }
  for(const {l,r,t,y} of casings){
    const e=l>54;
    for(const x of [l,r]){
      box(x-.041,y-.051,x+.041,t,.002,2.098,ivory);
      box(x-.051,t-.014,x+.051,t+.01,.002,2.117,paint(0xbfb9ab));
    }
    box(l-.05,y-.051,r+.051,t+.008,2.068,2.126,ivory);
    box(l-.08,y-.05,r+.08,t,2.124,e?H:W,warm);
    box(l-.05,y-.066,r+.05,t+.008,.001,.009,paintBase);
    if(e){
      const x=l<71?l-.196:r+.19;
      // Smaller blue plate above the leaf at 727.84 and 733.77.
      box(l+.061,t-.097,r-.06,t-.006,2.038,2.077,steel);
      box((l+r)/2-.064,y+.067,(l+r)/2+.064,y+.089,1.983,2.022,paint(0x394368));
      box(x-.133,t+.006,x+.133,t+.031,1.758,1.856,iron);
      for(const w of [-.099,-.059,.076])
        panel(x+w+.019,t+.033,x+w,t+.033,1.784,1.834,paper);
    }
  }
  const access=(s,t,h)=>{
    const d=.25;
    box(s-d,t-d,s+d,t+d,h-.009,h+.002,steel);
    box(s-d+.018,t-d+.018,s+d-.018,t+d-.018,h-.013,h-.008,ivory);
  };
  const track=(s,x,t,h)=>{
    // Small exposed raceway at the edge of the ceiling, on brackets.
    box(s,t,x,t+.074,h-.106,h-.065,steel);
    box(s,t+.065,x,t+.079,h-.108,h-.068,shade);
    for(let l=s+.417;l<x;l+=1.935){
      box(l,t-.149,l+.037,t+.093,h-.128,h-.109,steel);
      box(l,t-.154,l+.037,t-.13,h-.159,h+.01,steel);
    }
  };
  const way=(s,t,h,across=false)=>{
    const dx=across?.029:.124,dy=across?.124:.029;
    box(s-dx,t-dy,s+dx,t+dy,h-.081,h+.081,paint(0x8cdfab));
    if(across){
      for(const x of [s-.031,s+.031]){
        panel(x,t-.116,x,t+.116,h-.074,h+.074,paper);
        panel(x+.002,t-.072,x+.002,t+.072,h-.01,h+.01,paint(0x4aaf71));
      }
    }else{
      panel(s-dx+.006,t-.031,s+dx-.006,t-.031,h-.071,h+.071,paper);
      panel(s-.092,t-.033,s+.092,t-.033,h-.009,h+.009,paint(0x55b993));
    }
  };
  if(E){
    // Slots in this end wall are set across the passage.
    const endFrame=(l,r,h)=>{
      for(const y of [l,r]){
        box(94.023,y-.039,94.238,y+.039,0,h,ivory);
        box(94.009,y-.043,94.031,y+.043,.002,h,steel);
      }
      box(94.018,l-.042,94.246,r+.042,h-.009,h+.045,ivory);
      box(exit,l-.054,94.246,r+.054,h+.044,H,warm);
    };
    if(signs.includes("end")){
      endFrame(3.832,5.092,2.078);
      for(const [l,r] of [[2.647,3.804],[5.117,5.995]]){
        box(exit,l,94.112,r,0,H,warm);
        for(const [h,Z,c] of finish(true))box(exit-.016,l,exit+.012,r,h,Z,c);
      }
      box(exit-.017,2.851,exit+.003,3.303,1.21,1.671,paper);
      box(exit-.021,2.866,exit-.014,3.287,1.601,1.666,paint(0xb5cf97));
      box(exit-.032,5.26,exit-.006,5.641,1.746,1.875,iron);
    }
    if(signs.includes("return")){
      endFrame(.83,2.624,2.204);
      box(94.002,.786,94.047,2.677,2.155,2.215,steel);
      box(94.014,.786,94.036,2.677,2.223,2.252,iron);
    }
    // Plaster returns on either side of the turn seen at 717.10 s.
    box(63.211,-.72,63.343,3.68,.003,H,warm);
    box(60.994,-.72,61.094,3.679,.003,H,warm);
    for(const [l,r] of [[63.195,63.218],[61.099,61.141]]){
      for(const [h,Z,c] of finish(true))box(l,-.704,r,3.711,h,Z,c);
    }
    panel(63.19,3.232,63.19,3.625,1.383,1.738,paper);
    panel(63.188,3.279,63.188,3.578,1.512,1.584,paint(0x41648a));
    panel(63.188,3.307,63.188,3.563,1.644,1.68,rust);
    disc(92.443,4.508,.007,.067,steel,true);
    if(!f.cut && cap>=H){
      box(54.04,3.314,94.116,6.191,H,H+.048,white);
      box(61.043,-1.683,63.394,3.724,H,H+.049,white);
      box(91.946,.006,94.144,3.403,H,H+.048,white);
      box(54.584,3.662,91.978,3.725,H-.033,H+.006,edge);
      box(94.008,1.004,94.066,6.047,H-.032,H+.002,edge);
      box(63.204,-1.637,63.237,3.679,H-.035,H+.002,edge);
      track(54.793,94.096,3.847,H);
      // Cross-beam and inspection panels above the T junction.
      box(62.911,3.709,63.242,6.14,H-.118,H+.006,ivory);
      for(const x of [61.866,69.717,74.38,79.164,85.583,88.029]){
        access(x,4.238,H);
        if(x<62||x>83)access(x,5.448,H);
      }
      way(93.788,4.814,2.424,true);
      way(62.636,5.837,2.443);
      box(92.62,1.083,92.825,2.308,H-.041,H+.009,light);
      box(62.099,-.604,62.324,.645,H-.041,H+.01,light);
      box(62.11,1.592,62.315,2.821,H-.041,H+.01,light);
    }
  }
  if(U){
    disc(13.81,5.286,.008,.076,steel,true);
    // The west corridor only has an upper band. The wall below waist
    // level changes paint, including both sides of the short approach.
    for(const [s,e] of [[12.564,1],[14.594,-1]]){
      const x=s+e*.022;
      box(Math.min(s,x),-3.482,Math.max(s,x),3.566,.012,W+.006,warm);
      panel(x+e*.003,-3.484,x+e*.003,3.557,.146,1.06,paint(0xd3d1ca));
      box(Math.min(s,x)-.012,-3.479,Math.max(s,x)+.013,3.567,.004,.151,paintBase);
      box(Math.min(s,x)-.011,-3.474,Math.max(s,x)+.011,3.563,1.728,1.827,edge);
    }
    for(const [l,r] of [[11.911,13.1],[15.355,17.121],[19.386,20.985]])
      panel(l,6.112,r,6.112,.143,1.064,ivory);
    if(!f.cut && cap>=W){
      box(-15.891,3.304,21.039,6.166,W,W+.036,warm);
      box(12.473,-3.552,14.705,3.555,W,W+.036,warm);
      box(12.496,3.417,14.689,3.734,2.327,W+.006,white);
      box(12.53,3.252,14.639,3.315,2.317,2.363,steel);
      track(-15.472,21.014,3.794,W);
      for(const x of [-10.792,-4.875,1.617,7.853,12.819,18.776])access(x,4.941,W);
      box(13.441,1.875,13.646,3.193,W-.038,W+.007,steel);
      box(13.461,1.899,13.624,3.171,W-.046,W-.034,light);
      box(12.534,-3.461,12.574,3.326,W-.035,W+.005,edge);
      box(14.537,-3.461,14.578,3.326,W-.035,W+.005,edge);
      box(14.421,-3.402,14.526,3.276,W-.088,W-.054,steel);
      way(13.511,5.618,2.428);
      way(20.696,4.662,2.431,true);
    }
  }
}
