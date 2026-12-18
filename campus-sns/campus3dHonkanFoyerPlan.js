// 玄関と一階の床の境界を原点に、右を東、上を北とした本館の柱割。
const east = [0.99097643968, -0.13403617422];
const origin = [39.077238113, 6.324150001];
// Joint fit from 5 frames of IMG_1380. The edge of the reflector
// projects well past the end of the glass. See estimate-foyer.py.
export const exhibit={
  halfPaneRun:1.56, paneY:-2.10, halfBack:2.21, back:-4.06, hood:-3.49,
  top:2.32, labelX:2.27, labelY:-2.01, labelTop:1.71,
  halfRail:2.96, front:-1.12, railEnd:-4.93
};
export const foyerPoint = (x,y) => [
  origin[0] + east[0]*x - east[1]*y,
  origin[1] + east[1]*x + east[0]*y
];
export const foyerLocal = p => {
  const x=p[0]-origin[0], y=p[1]-origin[1];
  return [x*east[0]+y*east[1], y*east[0]-x*east[1]];
};

// JSME 2016 pp.8–9. At floor one, the descending edge starts 4.645 PDF
// points (≈1.35 m) beyond the first riser going up. Both stairs are
// mirrored about the entrance with small offsets in the traced drawing.
export const foyerStairs=[
  {sign:1,inner:11.32,outer:15.98,front:-4.12,turn:-.51},
  {sign:-1,inner:11.28,outer:15.94,front:-4.15,turn:-.53}
];
export function landingSection(f,toXY,toLngLat) {
  const lower=f.id==="hon-int-b1",first=f.id==="hon-int-1f",upper=f.id==="hon-int-2f";
  const third=f.id==="hon-int-3f";
  if(!(lower || first || upper || third) || f.foyerStairs || (!f.stairs && !third) || !f.walls || !f.items)return f;
  const near=(p,x,y,tol=.042)=>{
    const [a,b]=foyerLocal(toXY(p));
    return Math.abs(a-x)<tol && Math.abs(b-y)<tol;
  };
  let {items,walls,holes,stairs,ceiling}=f;
  const fitted=[];
  for(const run of foyerStairs){
    const {sign,inner:A,outer:B,front:y,turn:t}=run;
    const ll=(x,y)=>toLngLat(foyerPoint(sign*x,y));
    const [u,v]=sign>0 ? [A,B] : [-B,-A];
    const aperture=(lower?ceiling?.holes:holes)?.find(h=>h.coords.length===4 &&
      near(h.coords[0],u,y) && near(h.coords[1],v,y) && near(h.coords[2],v,1.055) && near(h.coords[3],u,1.055));
    const platform=items.find(it=>it.kind==="platform" && it.coords.length===4 && it.z1===2 &&
      near(it.coords[0],u,t) && near(it.coords[1],u,1.055) && near(it.coords[2],v,1.055));
    const pair=(x,y,x2,y2)=>stairs?.find(s=>s.kind==="stone" && s.steps===14 && s.rise===2 && s.width===2.03 &&
      near(s.coords[0],sign*x,y) && near(s.coords[1],sign*x2,y2));
    const up=pair(B-1.015,y,B-1.015,t),back=pair(A+1.015,t,A+1.015,y);
    const core=walls.find(w=>w.kind==="wall" && (w.t===.63 || w.t===.6) && !w.doors && !w.wins && w.h==null &&
      near(w.coords[0],sign*(A+2.34),y-.11) && near(w.coords[1],sign*(A+2.34),t,.063));
    if(!aperture || (!third && (!platform || !up || !back)) || (!lower && !core))continue;
    const h=lower?8/3:2, end=lower?t-.20:t, north=2.037, lip=y+1.35;
    const newHole={...aperture,coords:[...aperture.coords.slice(0,2),
      toLngLat(foyerPoint(v,north)),toLngLat(foyerPoint(u,north))]};
    const extend=arr=>arr.map(a=>a===aperture?newHole:a);
    if(lower)ceiling={...ceiling,holes:extend(ceiling.holes)};
    else holes=extend(holes);
    items=items.map(i=>i===platform?{...i,z0:h-.45,z1:h,coords:[
      [u,end-.009],[u,north],[v,north],[v,end-.009]].map(p=>toLngLat(foyerPoint(...p)))}:i);
    if(!third){
      const section=(x,a,b)=>[ll(x,a),ll(x,b)];
      const change=(s,count,x,a,b,z0,rise)=>({...s,coords:section(x,a,b),
        steps:count,flush:true,z0,rise,foyerStone:true});
      // 13 full lines, 12 treads to the landing. B1 has 12 full lines
      // and three clipped at the break. The 16th and the height split
      // with the eight lines descending from 1F are an estimate.
      stairs=stairs.map(s=>s===up?change(s,lower?16:13,B-1.015,lower?y-1.16:y,end,0,h)
        :s===back?change(s,lower?8:13,A+1.015,end,lower?lip:y,h,4-h):s);
    }
    if(first){
      // This level part covers just the first 1.35 m on the down side.
      // Leave the full stair opening in the soffit over the flight.
      items=[...items,{kind:"platform",foyerApron:true,z0:-.29,z1:0,color:"#c8bfb0",
        coords:[ll(A,y-.008),ll(A+2.65,y-.008),ll(A+2.65,lip+.005),ll(A,lip+.005)]}];
      walls=walls.map(w=>w===core?{...w,kind:"bstone",foyerCore:true,h:.91,h2:2.91}:w);
      if(sign>0 && walls.some(w=>near(w.coords[0],10.14,-2.79) && near(w.coords[1],9.39,-2.79)) &&
          !walls.some(w=>w.doors?.length && near(w.coords[0],10.14,-2.79))){
        // South-facing door directly left of the descent in 867.665.
        // Keep the pair of short returns, close their false side opening.
        walls=walls.map(w=>w.t===.15 && w.doors?.length===1 && w.doors[0].length===2 &&
          near(w.coords[0],11.31,-2.96) && near(w.coords[1],11.30,2.11)
          ? {...w,doors:[]} : w);
        walls.push({kind:"wall",hardware:"honkanStairDoor",stairLining:true,t:.14,coords:[ll(10.14,-2.79),ll(11.16,-2.79)],
          doors:[[.08,.939,"right"]]});
        walls=walls.map(w=>w.kind==="wall" && w.coords.length===2 &&
          (near(w.coords[0],10.14,-2.79) || near(w.coords[0],9.52,-3.08) || near(w.coords[0],11.29,-2.95))
          ? {...w,stairLining:true} : w);
      }
    }
    if(upper){
      // D, immediately before the descending-flight arrow on p.9.
      // Two short strokes in the trace had become waist-obstructing piers.
      const [x,w]=sign>0?[12.28,.14]:[-12.35,.17];
      walls=walls.filter(q=>!(q.kind==="wall" && q.t===w && q.coords.length===2 && !q.doors && !q.wins &&
        near(q.coords[0],x,y-.51) && near(q.coords[1],x,y-.23)));
      walls=walls.map(q=>q===core?{...q,kind:"bstone",foyerCore:true,h:.91,h2:2.91}:q);
    }
    if(third)walls=walls.map(q=>q===core?{...q,kind:"bstone",foyerCore:true,h:1.37,z0:-.44,z02:-2.44}:q);
    if(lower){
      // The two 22 cm strokes at the foot of these flights are the
      // centre dots of the direction arrows, not floor-to-ceiling walls.
      walls=walls.filter(w=>!(w.kind==="wall" && w.t===.15 && w.coords.length===2 && !w.doors && !w.wins &&
        near(w.coords[0],sign*(B-1.015),y-1.27,.055) && near(w.coords[1],sign*(B-1.015),y-1.05,.055)));
      // The jambs of the room beneath the west landing must stop at
      // the soffit. At full story height they cross the return flight.
      if(sign<0)walls=walls.map(w=>w.kind==="wall" && w.t===.15 && w.h==null &&
        [-11.61,-12.60].some(x=>near(w.coords[0],x,-.58) && near(w.coords[1],x,-.48))
        ? {...w,h:h-.45} : w);
      walls=[...walls,{kind:"bstone",foyerCore:true,t:.16,h:1.04,z0:3.93,z02:h-.08,
        coords:[ll(A+2.10,lip),ll(A+2.10,end)]}];
      // The transverse end closes the two parapets at the landing.
      walls=walls.map(q=>q.kind==="wall" && q.t===.22 && !q.doors && !q.wins && q.h==null &&
        near(q.coords[0],sign*(sign>0?13.96:13.31),t-.155) && near(q.coords[1],sign*(sign>0?13.31:13.95),t-.155)
        ? {...q,kind:"bstone",foyerCore:true,h:h+.86} : q);
    }
    // Omit only the corridor moulding inside these stone stair cheeks.
    walls=walls.map(w=> {
      if(w.kind!=="wall" || w.coords.length!==2)return w;
      const [[a,b],[c,d]]=w.coords.map(p=>foyerLocal(toXY(p)));
      return Math.min(sign*a,sign*c)>=A-.31 && Math.max(sign*a,sign*c)<=B+.28 &&
        Math.min(b,d)>-6.35 && Math.max(b,d)<2.7 ? {...w,stairLining:true} : w;
    });
    // The cork notices in 146.22–149.25 cover the recess on the west
    // side here. Preserve any unrelated openings in a revised plan.
    const board=first && sign<0 && walls.some(w=>w.kind==="wall" && w.t===.15 &&
      near(w.coords[0],-11.73,-7.97) && near(w.coords[1],-15.93,-7.97) &&
      w.wins?.length===1 && w.wins[0][0]===.05 && w.wins[0][1]===4.15 && !w.doors);
    const service=first && sign>0 && walls.some(w=>w.hardware==="honkanStairDoor");
    const guard=third && walls.some(w=>w.kind==="rail" && w.h===1.1 && !w.z0 &&
      near(w.coords[0],sign*(sign>0?B-2.03:B),y) && near(w.coords[1],sign*(sign>0?B:B-2.03),y));
    const lampX=sign<0?13.399:13.595;
    const lamp=!first && items.some(it=>it.kind==="light" && it.coords.length===4 && it.z0===3.33 &&
      near(it.coords[0],sign*lampX-.60,-6.34) && near(it.coords[2],sign*lampX+.60,-6.19));
    fitted.push({...run,board,service,guard,lampX:lamp?lampX:null});
  }
  return fitted.length?{...f,items,walls,holes,stairs,ceiling,foyerStairs:fitted}:f;
}

// 玄関両端。窓の芯間は既存外壁から、室内側の見付けと台は
// IMG_1380 66.967–122.142 / IMG_1381 886.39–889.45 から推定。
// The virtual plan, walk hulls and fittings use the same local coordinates.
export const foyerBays={
  doorSide:[6.457,7.26,8.059], porchSide:[6.32,7.07,7.82], soffit:3.09, sill:1.79,
  cabinet:{x:[-7.99,6.53],width:.90,y:5.06,back:5.43,height:.75},
  east:{lamp:.24,railX:8.126,low:3.74,high:1.83,h:.86,
    start:1.58,end:4.27,bottom:1.04,top:2.75},
  west:{lamp:.425,railX:-8.13,low:1.973,high:.17,h:.82,
    start:1.61,end:4.41,bottom:1.04,top:2.80},
  phone:{x:7.98,y:1.035,width:.44,depth:.45,height:1.03}
};

function originalApertures(wall,a,side,centres=foyerBays.doorSide){
  return wall?.wins?.length===3 && wall.wins.every(([u,v,b,t,h],j)=>{
    const cx=centres[side>0?j:2-j]*side;
    return Math.abs(a+(u+v)*.5-cx)<.02 && Math.abs(v-u-.47)<.02 && b===1.31 && t===2.72 && h===.23;
  });
}

function entranceBays(items,walls,near,box,ll,aligned){
  const {cabinet,east,west,phone}=foyerBays;
  const ext=walls.filter(w=>w.kind==="ext" && w.wins?.length===3);
  const sides=[];
  for(const side of [-1,1]){
    const a=side<0?-8.528:4.433;
    const wall=ext.find(w=>near(w,a,5.62));
    const centres=aligned?.includes(side)?foyerBays.porchSide:foyerBays.doorSide;
    if(!originalApertures(wall,a,side,centres))continue;
    sides.push(side);
    const x=cabinet.x[side>0?1:0], r=cabinet.width*.5;
    items.push(box(x-r,cabinet.y,x+r,cabinet.back,cabinet.height,"foyerCabinet"));
  }
  const rail=({railX:x,low,high,h})=>({
    kind:"rail",t:.044,h,h2:h,z0:0,z02:.30,foyerHandrail:true,railSide:Math.sign(x),
    coords:[ll(x,low),ll(x,high)]
  });
  const old=walls.find(w=>w.kind==="rail" && w.t===.05 && w.h===.84 && near(w,8.175,3.065)
    && w.z0===.04 && w.z02===.3 && near({coords:w.coords.slice(1)},8.172,2.079));
  if(old)walls[walls.indexOf(old)]=rail(east);
  if(sides.includes(-1)){
    walls.push(rail(west));
    items.push({...box(-8.47,west.start-.11,-8.20,west.end+.11,west.bottom,"counter"),z0:.964});
    items.push({...box(-8.48,1.054,-8.21,1.446,1.747,"aed"),z0:1.353});
  }
  // Only replace a complete surveyed assembly. Leave edited records intact,
  // including separately moved parts of the slide and the telephone.
  const fit=(source,parts)=>{
    const group=source.map(([color,x,y,h,k])=>items.find(i=>i.color===color &&
      i.coords?.length===4 && near(i,x,y) && i.z0===h && i.z1===k));
    if(group.some(i=>!i))return;
    for(const it of group)items.splice(items.indexOf(it),1);
    items.push(...parts);
  };
  fit([["#252830",8.331,4.004,1.27,2.62],["#e9f2ee",8.319,3.891,1.36,2.53],
    ["#43546d",8.306,3.855,1.39,2.5],["#628ba1",8.306,3.385,2.36,2.43],
    ["#a9cbbe",8.307,3.374,1.69,2.21],["#b7b6a3",8.308,2.624,2.05,2.13],
    ["#96a5af",8.308,2.624,1.89,1.94]],[
    {...box(8.33,east.start,8.47,east.end,east.top,"screen"),z0:east.bottom},
    {...box(8.207,east.start-.09,8.47,east.end+.09,east.bottom,"ledge"),z0:.959}
  ]);
  const {x,y,width,depth,height}=phone;
  fit([["#5a5046",7.973,1.593,.9,1.6],["#dedbcf",8.04,1.502,1.60,1.67]],[
    {...box(x,y,x+width,y+depth,height,"phone"),z0:.30,kind:"table"},
    {...box(x+.151,y+.109,x+.371,y+.34,height+.113,"handset"),z0:height}
  ]);
  return sides;
}

// Keep the two exposed leaves of the wall, the three holes and their
// linings in register. Do not cover an individually edited window with
// a new stone surround. An unrelated change on one side leaves the
// opposite side eligible. IMG_1380 17.330–20.450 and 50.500–55.147.
function alignSideWindows(features,floor,at,local){
  const aligned=[],shells=new Map();
  for(const sign of [-1,1]){
    const host=features.find(f=>f.id===(sign<0?"hon-block-23":"hon-block-25"));
    const wall=floor.walls.find(w=>w.kind==="ext" && w.t===.2 && w.h===4.3 &&
      w.wins?.length===3 && Math.abs(local(w.coords[0])[0]-(sign<0?-8.528:4.433))<.012);
    if(!host?.windows || !wall)continue;
    const frames=new Map(),openings=[];
    const [a,b]=local(wall.coords[0]);
    if(Math.abs(b-5.62)>.009 || !originalApertures(wall,a,sign))continue;
    for(const [j,x] of foyerBays.doorSide.entries()){
      const win=host.windows.find(w=>w.kind==="glass" && w.arch===.23 && w.sill===.04 &&
        w.rows?.length===1 && w.rows[0]===2.76 && w.recess===.09 &&
        w.bottom===1.73 && w.top===3.14 && w.coords.length===2 &&
        w.coords.every((q,k)=>{
          const [r,t]=local(q);
          return Math.abs(r-x*sign-(k?-.235:.235))<.013 && Math.abs(t-5.626)<.011;
        }));
      if(!win)break;
      const c=sign*foyerBays.porchSide[j];
      frames.set(win,{...win,coords:win.coords.map((q,k)=>at(c+(k?-.235:.235),local(q)[1]))});
      openings.push([c-a-.235,c-a+.235,1.31,2.72,.23]);
    }
    if(frames.size!==3)continue;
    aligned.push(sign);
    shells.set(host,{...host,windows:host.windows.map(w=>frames.get(w)||w)});
    floor.walls=floor.walls.map(w=>w===wall?
      {...w,wins:openings.sort((a,b)=>a[0]-b[0])}:w);
  }
  floor.alignedSides=aligned;
  return shells;
}

// Portal and shell have to change together or the old ceiling cuts off
// the upper part of the fanlights. See rooms/estimate-portal.py. Values
// are from the lower floor, not the absolute datum of the shell.
export const portal={
  axes:[-3.515,0,3.515],leaf:2.99,rail:.268,top:4.61,arch:.91,lamp:4.89,
  sill:6.93,offset:.676,width:.739,head:7.529
};
export function honkanPortal(features,toXY,toLngLat){
  const host=features.find(f=>f.id==="hon-block-24");
  if(!host?.windows || host.fittedPortal || !host.members)return features;
  const entry=features.find(f=>f.id==="hon-int-1f-ent");
  if(!entry?.walls || !entry.items || entry.z!==.42)return features;
  const local=q=>foyerLocal(toXY(q));
  const at=(s,t)=>toLngLat(foyerPoint(s,t));
  const z=entry.z,{leaf,rail,top,arch,sill,offset,width,head}=portal;
  const above=entry.walls.filter(w=>w.kind==="ext" && w.z0===2.68 && w.h===1.62 &&
    w.wins?.length===1 && w.wins[0].join()==="0,1.82,0,0.91,0.86");
  const leaves=entry.items.filter(i=>i.kind==="glazedleaf" && i.z0===.02 && i.z1===2.68);
  if(above.length!==3 || leaves.length!==6 || host.members.length!==15)return features;
  const near=(v,x,y)=>Math.hypot(v[0]-x,v[1]-y)<.034;
  const panes=new Map(),members=[];
  for(const x of portal.axes){
    const across=(w,y)=>w.coords?.length===2 && [1,-1].some(s=>
      near(local(w.coords[0]),x+s*.911,y) && near(local(w.coords[1]),x-s*.911,y));
    if(!above.some(w=>across(w,5.62)) ||
       leaves.filter(it=>Math.abs(Math.abs(local(it.coords[0])[0]-x)-.855)<.065 &&
         Math.abs(local(it.coords[0])[1]-5.49)<.05).length!==2)return features;
    const door=host.windows.find(w=>w.kind==="opening" && w.bottom===.42 &&
      w.top===3.1 && across(w,5.626));
    const light=host.windows.find(w=>w.kind==="glass" && w.arch===.86 && w.panes===4 &&
      w.bottom===3.1 && w.top===4.01 && across(w,5.626));
    if(!door || !light)return features;
    panes.set(door,{...door,top:z+leaf});
    panes.set(light,{...light,bottom:z+leaf,top:z+top,panes:5,arch,recess:.097});
    for(const side of [-1,1]){
      const small=host.windows.find(w=>w.kind==="glass" && w.arch===.09 &&
        w.bottom===6.59 && w.top===7.12 && w.coords.every((p,j)=>
          near(local(p),x+side*.433+(j?-.272:.272),5.626)));
      if(!small)return features;
      const cx=x+side*offset;
      panes.set(small,{...small,bottom:z+sill,top:z+head,arch:.126,
        coords:small.coords.map((p,j)=>at(cx+(j?-.5:.5)*width,local(p)[1]))});
    }
    // 84.942 and 59.085 both show four slim bars. The three old bars
    // would bisect the five panes even if the shell alone were corrected.
    const source=host.members.filter(m=>m.kind==="dark" && m.coords.every(p=>{
      const [a,b]=local(p);
      return Math.abs(a-x)<.94 && Math.abs(b-5.49)<.02;
    }));
    const rim=source.find(m=>m.coords.length===19 && m.size===.08 && m.zs[9]===4);
    const beam=source.find(m=>m.size===.11 && m.zs.join()==="3.1,3.1" && across(m,5.49));
    const bars=source.filter(m=>m.size===.04 && m.zs[0]===3.1 && m.zs[1]<=4 && m.coords.length===2);
    if(!rim || !beam || bars.length!==3)return features;
    const rise=z+top-arch;
    members.push({...rim,zs:rim.zs.map((v,i)=>i===0||i===18?v:rise+arch*Math.sin((i-1)*Math.PI/16))},
      {...beam,size:rail,zs:[z+leaf+rail/2,z+leaf+rail/2]});
    for(const p of [-.6,-.2,.2,.6]){
      const q=at(x+p*.909,5.488);
      members.push({...bars[0],coords:[q,q],zs:[z+leaf+rail,rise+arch*Math.sqrt(1-p*p)]});
    }
  }
  // Only replace the original twelve bars and the two fixed hands on
  // this wall. A different address, size or hand angle is an edit.
  const clock=(host.panels || []).filter(q=>q.kind==="dark" && q.thickness===.03 &&
    q.coords?.length===4 && q.zs?.length===4 && q.coords.every(p=>{
      const [x,y]=local(p);
      return Math.abs(x)<.47 && Math.abs(y+5.18)<.022;
    }));
  const entryClock=clock.length===14 &&
    clock.filter(q=>Math.max(...q.zs)-Math.min(...q.zs)<.101).length===12 &&
    clock.some(q=>q.zs.join()==="5.3,5.49,5.45,5.26") &&
    clock.some(q=>q.zs.join()==="5.27,5.63,5.63,5.28") &&
    Math.abs(Math.max(...clock.flatMap(q=>q.zs))-5.77)<.005 &&
    Math.abs(Math.min(...clock.flatMap(q=>q.zs))-4.85)<.005;
  const shell={...host,fittedPortal:true,members,windows:host.windows.map(w=>panes.get(w)||w),
    ...(entryClock?{panels:host.panels.filter(q=>!clock.includes(q))}:{})};
  const porch=features.find(f=>f.id==="hon-porch");
  const porchFinish=porch?.base===5.67 && porch.height===7.12 &&
    porch.members?.filter(m=>m.size===.34 && m.zs[0]===5.45 &&
      Math.abs(local(m.coords[0])[1]-5.725)<.02).length===4;
  const floor={...entry,fittedPortal:true,porchFinish,entryClock,
    items:entry.items.map(it=>leaves.includes(it)?{...it,z1:leaf}:it),
    walls:entry.walls.map(w=>above.includes(w)?{...w,z0:leaf,h:top+.08-leaf,
      wins:[[0,1.82,0,top-leaf,arch]]}:w)};
  // The original second-floor return was only 10 mm wide. Clip the
  // floor plate right through the face, or an edge floats across all
  // three fanlights, visible from the portico. Keep the void below the
  // two galleries, as well as the other openings in this 300 m wall.
  const upper=features.find(f=>f.id==="hon-int-2f");
  let gallery=upper;
  if(upper){
    const cut=upper.holes?.find(h=>h.coords.length===4 && h.ceil===false &&
      h.coords.every((p,j)=>near(local(p),j===0||j===3?-4.98:4.975,j<2?-5.21:5.62)));
    const wall=upper.walls?.find(w=>w.kind==="ext" && w.t===.2 && !w.doors &&
      w.wins?.filter(([a,b,l,h,r])=>a>145 && b<155 && l===1.87 && h===2.4 && r===.09).length===6);
    if(!cut || !wall || upper.z!==4.72 || upper.height!==4 || upper.slab!==.3)return features;
    const a=wall.coords.findIndex(p=>near(local(p),16.962,5.631));
    if(a<0 || !wall.coords[a+1] || !near(local(wall.coords[a+1]),-16.905,5.629))return features;
    let distance=0;
    for(let i=0;i<a;i++){
      const [x,y]=local(wall.coords[i]),[u,v]=local(wall.coords[i+1]);
      distance+=Math.hypot(u-x,v-y);
    }
    const [start,t]=local(wall.coords[a]),[end,r]=local(wall.coords[a+1]);
    const span=4.742,margin=distance+start-span,from=margin+2*span;
    const previous=wall.wins.filter(([a,b])=>a<from && b>margin);
    const centres=portal.axes.flatMap(x=>[x+offset,x-offset]).sort((a,b)=>b-a);
    const oldCentres=portal.axes.slice().reverse().flatMap(x=>[x+.433,x-.433]);
    if(previous.length!==6 || previous.some(([a,b],j)=>
      Math.abs((a+b)*.5-margin-span+oldCentres[j])>.04))return features;
    const fixed={...cut,coords:cut.coords.map((p,j)=>j<2?p:at(local(p)[0],5.675))};
    const ends=[span,-span].map(x=>at(x,t+(r-t)*(start-x)/(start-end)));
    const lower=top+.039,base=lower+z-upper.z;
    const pieces=[
      {...wall,coords:[...wall.coords.slice(0,a+1),ends[0]],wins:wall.wins.filter(([,b])=>b<=margin)},
      {...wall,coords:ends,z0:base,h:upper.height-upper.slab+.05-base,foyerClerestory:true,
        wins:centres.map(x=>[span-x-width/2,span-x+width/2,sill-lower,head-lower,.126])},
      {...wall,coords:[ends[1],...wall.coords.slice(a+1)],
        wins:wall.wins.filter(([a])=>a>=from).map(([a,b,...w])=>[a-from,b-from,...w])}
    ];
    // Glazing above the gallery parapet. Three bays face the entrance,
    // and one return runs towards the screen on either side.
    const upperPane=w=>w.kind==="glass" && w.t===.06 && w.z0===1.2 && w.h===2.47 &&
      w.coords.length===2 && w.coords.every(p=>{
        const [x,y]=local(p);
        return Math.abs(x)<5.02 && Math.abs(y+5.475)<.031 ||
          Math.abs(Math.abs(x)-5.23)<.02 && y<-.27 && y>-6.09;
      });
    gallery={...upper,holes:upper.holes.map(h=>h===cut?fixed:h),
      walls:upper.walls.flatMap(w=>w===wall?pieces:[upperPane(w)?{...w,foyerPane:true}:w])};
  }
  const sides=alignSideWindows(features,floor,at,local);
  return features.map(f=>f===host?shell:f===entry?floor:f===upper?gallery:sides.get(f)||f);
}

// The door rests and pull heights in IMG_1380 at 60.9, 61.5, 61.7
// and 86.73 s. The easterly pair only has its outer leaf propped back
// (IMG_1381 at 887.87, 889.45 s). For the closed west pair see
// also the exterior on IMG_1380 at 57.5 s. Units are metres/degrees.
export const entranceHinges={
  depth:5.30, half:.800, inset:.052, reach:.792, thickness:.048,
  centre:103.31, east:95, grip:.749, gripTop:1.24, gripSpan:.612
};

function fitEntranceLeaves(items,toXY,ll) {
  // Test the footprints too: a user opening one of these doors in the
  // editor should keep their version. The two west leaves move together.
  const measured=[
    [-4.368,5.522,-3.525,5.435],[-2.620,5.49,-2.726,4.658],
    [-.83,5.497,-.726,4.66],[.889,5.483,.782,4.651],
    [2.687,5.491,2.8,4.656],[4.38,5.463,3.551,5.384]
  ];
  const {depth,half,inset,reach,thickness,centre,east}=entranceHinges;
  const pairs=new Map();
  for(const it of items) {
    if(it.kind!=="glazedleaf" || it.coords?.length!==4)continue;
    const [a,b,c,d]=it.coords.map(p=>foyerLocal(toXY(p)));
    const i=measured.findIndex(([x,y,s,t])=>Math.hypot(a[0]-x,a[1]-y,b[0]-s,b[1]-t)<.012);
    if(i<0 || Math.abs(Math.hypot(c[0]-b[0],c[1]-b[1])-.058)>.012 ||
      Math.abs(Math.hypot(d[0]-a[0],d[1]-a[1])-.058)>.012)continue;
    const station=Math.floor(i/2),side=i%2?1:-1;
    const deg=station===1?centre:i===5?east:0;
    const x=portal.axes[station]+side*half;
    const dx=-side*Math.cos(deg*Math.PI/180),dy=-Math.sin(deg*Math.PI/180);
    const v=(s,k)=>ll(x+dx*s-dy*k*thickness/2,depth+dy*s+dx*k*thickness/2);
    // The solid collision polygon is also the datum of the rendered leaf.
    pairs.set(i,[it,{...it,entranceLeaf:i,
      coords:[v(-inset,-1),v(reach,-1),v(reach,1),v(-inset,1)]}]);
  }
  return pairs.size===6?new Map(pairs.values()):new Map();
}

// Along the 30 cm level change in the foyer, IMG_1380 109.490–116.700.
// Both steps end right against the tall stone curb. See estimate-foyer-ramp.py.
export const entrySlope={
  start:1.665,end:6.559,front:1.077,going:.317,
  highEnd:5.90,high:.707,lowStart:2.02,far:2.919,edge:.209,
  low:.358,lowEnd:.39,west:-8.486
};

function fitEntrySlope(f,walls,items,near,ll) {
  if(!f.fittedPortal || !items.some(it=>it.foyerStyle==="guide"))return;
  const pair=(item,a,b,x,y)=>item?.coords?.length===2 && near(item,a,b) &&
    near({coords:[item.coords[1]]},x,y);
  const high=walls.find(w=>w.kind==="bstone" && w.h===.64 && w.t===.16 && pair(w,1.77,.59,6.26,.59));
  const low=walls.find(w=>w.kind==="bstone" && w.h===.17 && w.h2===.44 && w.t===.14 && pair(w,1.75,2.15,6.33,2.16));
  const upper=(x,y,farX)=>items.find(it=>it.kind==="platform" && it.z1===.30 && it.z0===0 &&
    it.coords.length===4 && near(it,x,y) && near({coords:[it.coords[2]]},farX,-.02));
  const a=upper(-8.49,.72,.44),b=upper(.42,.66,6.53),c=upper(6.53,2.13,8.42);
  const flight=f.stairs?.find(s=>s.steps===2 && s.width===8.92 && s.rise===.30 &&
    pair(s,-4.03,1.52,-4.03,.71));
  const ramp=f.stairs?.find(s=>s.ramp && s.width===1.42 && s.rise===.30 &&
    pair(s,1.04,1.38,6.54,1.38));
  const east=f.stairs?.find(s=>s.steps===2 && s.width===1.74 && s.rise===.30 &&
    pair(s,7.43,2.92,7.43,2.10));
  if(!a || !b || !c || !high || !low || !flight || !ramp || !east)return;
  const {start,end,front,going,highEnd,lowStart,far,edge,west}=entrySlope;
  const y=front-going*.5,z=far-edge*.5,heel=front-2*going;
  const span=(a,b,y)=>[ll(a,y),ll(b,y)];
  const platform=(it,x,s,v)=>items[items.indexOf(it)]={...it,
    coords:[ll(x,v),ll(s,v),ll(s,-.02),ll(x,-.02)]};
  platform(a,west,start,heel);
  platform(b,start,end,front);
  platform(c,end,8.42,2.108);
  walls[walls.indexOf(high)]={...high,foyerCurb:true,h:entrySlope.high,t:going,coords:span(start,highEnd,y)};
  walls[walls.indexOf(low)]={...low,foyerCurb:true,h:entrySlope.low,h2:entrySlope.lowEnd,t:edge,coords:span(lowStart,end,z)};
  // The west threshold has a tactile turn but no rubber mat (103.310,
  // 104.840 s). Near edges of the other two: 60.9/61.5 and 111.24/112.86.
  const mat=x=>items.find(it=>it.kind==="mat" && it.z0===.01 && it.z1===.02 &&
    it.color==="#48494a" && it.coords.length===4 && near(it,x-.80,5.38) &&
    near({coords:[it.coords[2]]},x+.80,4.10));
  const mats=portal.axes.map(mat);
  if(mats.every(Boolean) && items.some(it=>it.entranceLeaf===0)){
    for(const [i,l,r,y] of [[1,-.56,.66,3.28],[2,2.72,4.02,3.14]]){
      const it=mats[i];
      items[items.indexOf(it)]={...it,foyerStyle:"threshold",
        coords:[ll(l,5.344),ll(r,5.344),ll(r,y),ll(l,y)]};
    }
    items.splice(items.indexOf(mats[0]),1);
  }
  const x=(west+start)*.5,mid=(front+far-edge)*.5;
  return f.stairs.map(it=>it===flight?
    {...it,width:start-west,coords:[ll(x,front),ll(x,heel)]}:it===ramp?
    {...it,width:far-edge-front,coords:span(start,end,mid)}:it);
}

export function foyerPlan(f,toXY,toLngLat) {
  const entry=f.id==="hon-int-1f-ent";
  if ((!entry && f.id!=="hon-int-1f") || f.foyer || !f.items || !f.walls) return f;
  const ll=(x,y)=>toLngLat(foyerPoint(x,y));
  const near=(element,x,y)=> {
    const [a,b]=foyerLocal(toXY(element.coords[0]));
    return Math.hypot(a-x,b-y)<.06;
  };
  // Only adjust the surveyed version. Never move a hand-edited sign, staircase
  // or display by array index. Both the walking world and the mesh read this copy.
  if (!f.items.some(it=>entry ? it.kind==="glazedleaf"&&near(it,-.83,5.50)
                             : it.kind==="glassart"&&near(it,-2.31,-2.82))) return f;
  const leaves=entry && f.fittedPortal?fitEntranceLeaves(f.items,toXY,ll):null;
  const walls=f.walls.slice(), items=f.items.map(it=>{
    if(entry && it.kind==="glazedleaf")return {...(leaves?.get(it)||it),foyerStyle:"leaf"};
    if(it.coords?.length===12 && ["#575046","#fff1c9","#514e45"].includes(it.color))
      return {...it,foyerStyle:"sconce"};
    if(!entry && (it.kind==="light" || it.color==="#fff1cf")) {
      const [x,y]=foyerLocal(toXY(it.coords[0]));
      if(Math.abs(x)<8.5 && y>-10 && y<1)return {...it,foyerStyle:"lamp"};
    }
    return it;
  });
  const box=(x,y,xx,yy,h,style)=>({
    coords:[ll(x,y),ll(xx,y),ll(xx,yy),ll(x,yy)],z0:0,z1:h,kind:"white",foyerStyle:style
  });
  let foyerSides;
  if (entry) {
    foyerSides=entranceBays(items,walls,near,box,ll,f.alignedSides);
    const lines=items.filter(i=>i.kind==="mat" && i.color==="#a6a398" && i.z1===.01);
    const steps=f.stairs?.filter(s=>s.steps===2 && s.rise===.3);
    const runs=[[-6.525,3.17,0,-.071,13],[-7.345,1.94,0,-.071,8.47],[-.121,4.103,.071,0,-1.04]];
    const ribs=runs.every(([x,y,dx,dy,length])=>[0,1,2,3].every(j=>lines.some(i=>{
      const [u,v]=foyerLocal(toXY(i.coords[2]));
      return near(i,x+j*dx,y+j*dy) && (length<0 ?
        Math.abs(v-y-length)<.02 : Math.abs(u-x-length)<.02);
    })));
    if(lines.length===12 && ribs && steps?.some(v=>near(v,7.428,2.919)) && steps.some(v=>near(v,-4.027,1.515))){
      for(const i of lines)items[items.indexOf(i)]={...i,foyerStyle:"guide"};
    }
  } else {
    // At 62.650 and 67.55 the front rail has two intermediate feet.
    // Both the inclined label and all three plates stand behind it.
    const {halfBack:B,paneY,back,top,labelX:x,labelY:y,labelTop,halfRail:r,front:s,railEnd:t}=exhibit;
    const art=items.findIndex(i=>i.kind==="glassart" && near(i,-2.31,-2.82));
    if(art>=0){
      const front=paneY+.14;
      items[art]={...items[art],fittedGlass:true,z1:top,coords:[ll(-B,front),ll(B,front),ll(B,back),ll(-B,back)]};
    }
    const lines=items.filter(i=>i.kind==="belt" &&
      (near(i,-2.92,-2.03)||near(i,2.92,-2.03)));
    if(lines.length===3) {
      const rails=[[[-r,s],[r,s]],[[-r,s],[-r,t]],[[r,s],[r,t]]];
      for(const [index,item] of lines.entries()){
        const [[a,b],[c,d]]=rails[index],dx=index?.013:0,dy=index?0:.013;
        items[items.indexOf(item)]={...item,z1:.814,foyerStyle:"exhibitRail",
          coords:[ll(a-dx,b-dy),ll(c-dx,d-dy),ll(c+dx,d+dy),ll(a+dx,b+dy)]};
      }
    }
    // 63.287 looking south, 84.5 looking north: the sloped label is on
    // the east of the artwork. Keep clear of the tactile path at x=4.12.
    const sign=items.findIndex(i=>i.kind==="white"&&near(i,-3.53,-2.39));
    if(sign>=0){
      items[sign]=box(x-.195,y-.025,x+.195,y+.33,labelTop-.30,"foyerLabel");
      const poster=items.findIndex(i=>i.kind==="poster"&&near(i,-3.51,-2.37));
      if(poster>=0)items.splice(poster,1);
    }
    // The two side vestibules turn back at the piers. Split the glazing
    // at the clear openings, leaving a straight approach from the hall.
    for(const s of [-1,1]){
      const pane=(x,y,xx,yy)=>walls.push({kind:"glass",pane:true,foyerPane:true,t:.045,z0:.03,h:2.78,
        coords:[ll(s*x,y),ll(s*xx,yy)]});
      pane(4.78,-5.06,4.78,-2.8);
      pane(4.78,-2.8,5.8,-2.8);
      pane(7.30,-2.8,8.34,-2.8);
      pane(8.34,-2.8,9.4,-2.8);
    }
    for(let i=0;i<walls.length;i++){
      const w=walls[i];
      if(w.kind==="glass" && w.coords.every(p=>{
        const [x,y]=foyerLocal(toXY(p));
        return Math.abs(x)<5.0 && Math.abs(y+5.4)<.08;
      }))walls[i]={...w,foyerPane:true};
      if(w.kind!=="wall" || w.wins || w.doors)continue;
      const [x,y]=foyerLocal(toXY(w.coords[0]));
      if(Math.abs(x)<9 && y< -10.25 && y> -11.05)walls[i]={...w,kind:"bstone"};
    }
  }
  const stairs=entry && fitEntrySlope(f,walls,items,near,ll);
  return {...f,foyer:true,foyerSides,walls,items,...(stairs?{stairs,entrySlope:true}:{})};
}
