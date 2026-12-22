// 大岡山駅・東急病院  09LD4656 / 09LD4646（令和5年航空レーザー）
// Plan axes follow the 19.29° grid used by the existing station floors.
// Public forecourt T.P. 33.85, three principal roof returns T.P. 43.45,
// 47.05, 51.25. Retain the map's 33.00 station floor datum, so these
// relative heights leave all gates, ramps, trains and platforms untouched.
export function stationPlan(ref,xy) {
  const [east,north]=xy(ref), rad=19.29*Math.PI/180;
  const c=Math.cos(rad), s=Math.sin(rad);
  const at=(u,v)=>[east+c*u-s*v,north+s*u+c*v];
  const local=([x,y])=>[(x-east)*c+(y-north)*s,(y-north)*c-(x-east)*s];
  return {at,local};
}

const lower=["stn-north","stn-lean","stn-green","stn-south"];
const expected=[
  [17,21,.068,-2.51,4], [21,4,-.02,-7.5,1],
  [21,5,-.02,-7.5,0], [21,5,27.4,-21.01,0]
];
const plinth=4.84;

// Compare the three trunks in S__47104021–23. The middle planting pit
// has no seat. Preserve a replacement or moved object in the editor.
function squareFit(f,local,xy) {
  if(f.type==="wall" && f.kind==="bench" && /^stn-bench-[123]$/.test(f.id) &&
      f.height===.42 && f.thickness===.45 && !f.style && f.coords.length===7) {
    const index=Number(f.id.slice(-1))-1;
    const [s,t]=[[-9.7,-9.3],[-11.6,-16.1],[-5.9,-16.5]][index];
    const fits=f.coords.every((ll,i)=>{
      const a=.187+i*Math.PI/3, [u,v]=local(xy(ll));
      return Math.hypot(u-s-1.3*Math.cos(a),v-t-1.3*Math.sin(a))<.028;
    });
    if(fits)return index===1?null:{...f,style:"treeSeat",stationSeat:true};
  }
  if(f.id==="stn-plaza-fence" && f.kind==="rail" && f.height===.8 && !f.style)
    return {...f,bars:3,stationRail:true};
  if(/^stn1f-tac-[12]$/.test(f.id) && f.kind==="tactile" && !f.finish)
    return {...f,finish:"sand"};
  if(/^stn-planter-[123](-green)?$/.test(f.id) && f.coords.length===4 && f.type==="building" &&
    !f.windows && (f.height===.5||f.height===.72)) {
    return f.material==="green"?{...f,base:.479,height:.55,stationPot:"plants"}:
      {...f,stationPot:"case"};
  }
  if(f.id==="stn-plaza-board" && f.width===1.8 && f.height===1.1 && !f.texts && !f.lines?.length)
    return {...f,stationBoard:true};
  if(f.id==="stn-koban" && f.type==="building" && f.height===8.4 && f.coords.length===6 &&
      f.windows?.length===9 && f.canopies?.length===1) {
    const [a,b]=local(xy(f.coords[4]));
    if(Math.hypot(a+5.27,b-6.55)<.03)return {...f,stationBox:true,windows:undefined,canopies:undefined};
  }
  if(f.id==="stn-koban-bay" && f.base===3.75 && f.height===5.7 && f.glass===5.7)
    return {...f,stationBay:true,glass:undefined,glassPitch:undefined};
  if(/^stn1f-vend-[1-5]$/.test(f.id) && f.height===1.83 && f.windows?.length===2)
    return {...f,stationDrinks:true,windows:undefined};
  if(f.id==="stn1f-signpost" && f.z===1.62 && f.width===1.25 && f.lines?.length===1)
    return {...f,width:1.09,lines:[{...f.lines[0],text:"< 南        北 >",x:.098,size:.087}],
      z:1.278};
  return f;
}

// Parked bicycles and the slim brown plaza lights are attached to the
// surveyed corner. They exist in the walking collision set as well.
function atSquare(result,at,ll) {
  if(!result.some(f=>f.stationBox))return;
  function fixture(id,name,u,v,a,width,depth,height,attrs) {
    if(result.some(f=>f.id===id))return;
    const s=Math.sin(a),c=Math.cos(a);
    const pos=(w,d)=>ll(at(u+c*w*width-s*d*depth,v+s*w*width+c*d*depth));
    result.push({id,name,type:"building",height,
      coords:[pos(-.5,-.5),pos(.5,-.5),pos(.5,.5),pos(-.5,.5)],...attrs});
  }
  for(const [i,[x,y,r]] of [[-5.9,9.73,-1.23],[-4.34,5.968,.024],[-2.87,5.788,.354],[-1.53,5.59,1.27]].entries())
    fixture("stn-plaza-cycle-"+i,"駅前広場の自転車",x,y,r,1.75,.54,1.04,{streetFixture:"parkedCycle"});
  for(const [i,[x,y,r]] of [[-7.69,5.22,-1.04],[-23.1,-7.49,1.13],[-21.66,-.09,-.46]].entries())
    fixture("stn-plaza-light-"+i,"駅前広場の照明",x,y,r,.136,.136,5.39,{stationLamp:true,material:"rust"});
}
const basePlan=[
  // Ends of the public wing, on the south side of the station's long axis.
  ["tower",plinth,20.69,[[-.02,-7.5],[-.2,-17.17],[2.35,-21.03],[85.82,-21.01],[85.82,-5.54],[.01,-5.54]]],
  ["lowEast",plinth,17.61,[[85.82,-21.01],[120.08,-20.96],[120.09,-5.54],[85.82,-5.54]]],
  // Long glazed rooflight steps down at each of the two set-backs.
  ["clerestory",plinth,17.39,[[.01,-5.54],[94.63,-5.54],[94.63,-.41],[.1,-.41]]],
  ["gallery",plinth,13.19,[[.1,-.41],[94.63,-.41],[94.63,-5.54],[120.09,-5.54],
     [120.09,.11],[94.64,.11],[94.64,6.34],[72.13,7.06],[51.62,7.87],[11.91,8.68],[.28,8.79]]],
  ["north",plinth,9.61,[[.28,8.79],[11.91,8.68],[51.62,7.87],[72.13,7.06],
     [94.64,6.34],[94.64,.11],[120.09,.11],[120.09,7.01],[96.71,11.57],[68.59,14.48],
     [59.54,16.17],[4.17,16.09],[.38,16.24]]]
];

export const hospitalRoofs=basePlan.map(([id,base,height,ring])=>({id,base,height,ring}));

// The original four solids represent the same folded apron as the new
// section. Leave the side-passage roof and any subsequently edited panels.
function surveyedApron(f,local,xy) {
  const corner=[
    [-3.15,-13,4.15,4.47],[-2.11,-13,4.47,4.95],
    [-3.15,-13,4.15,4.15],[-3.5,-13,4.6,4.6]
  ];
  return f.id==="stn-north" && corner.every(([x,y,start,end],i)=>{
    const p=f.panels?.[i];
    if(p?.coords?.length!==4 || p.zs?.[0]!==start || p.zs[3]!==end)return false;
    const [s,t]=local(xy(p.coords[0]));
    return Math.hypot(s-x,t-y)<.032;
  });
}

// Approach to the signal from the concourse. In 47104004/05 the fascia
// overlaps just the first part of the ivy, and in 11/16/22 the soffit
// finishes close to the hospital sign. Keep the editor's original shell,
// sign positions and canopy if the group no longer matches the survey.
function westEntrance(features,n,green,local,xy) {
  if(!surveyedApron(n,local,xy))return false;
  const near=(p,u,v)=>{
    if(!p)return false;
    const [a,b]=local(xy(p));
    return Math.hypot(a-u,b-v)<.025;
  };
  if(!near(green.coords[1],-.2,-17.17)||!near(green.coords[2],2.35,-21.03))return false;
  const signed=(id,u,v,z,width,height)=>{
    const f=features.find(q=>q.id===id);
    return f?.type==="sign" && f.bearing===250.7 && f.z===z && f.width===width &&
      f.height===height && near(f.coords[0],u,v);
  };
  return signed("stn-sign",-3.26,.8,4.6,3.7,.95) &&
    signed("stn-hospital-sign",-.3,-9.8,2.55,2.2,1.35);
}

// Shared by the folded metal roof and its ground shadow. The tile border
// is on the ground beyond the soffit. Both use the same northern return.
export const entranceCanopy = f => f.stationWestEntry ?
  {end:-10.068,depth:1.918,fold:1.058,bays:9} :
  {end:-13,depth:3.53,fold:2.063,bays:10};

// Both the relief letters and the printed artwork are specified in metres.
// Keep the lettering inside its panel when fitting the two sign boxes.
function entranceSign(f,point,width,height,z) {
  const x=width/f.width,y=height/f.height;
  const fit={...f,coords:[point],width,height,z};
  if(f.lines)fit.lines=f.lines.map(l=>({...l,x:l.x*x,y:l.y*y,size:l.size*y,kx:(l.kx||1)*x/y}));
  if(f.rules)fit.rules=f.rules.map(([a,b,c,d])=>[a*x,b*y,c*x,d*y]);
  if(f.logo)fit.logo=[f.logo[0]*x,f.logo[1]*y,f.logo[2]*y,f.logo[3]];
  if(f.texts)fit.texts=f.texts.map(l=>({...l,x:l.x*x,y:l.y*y,h:l.h*y}));
  return fit;
}

// North passage, IMG_0719 10–19 s. The hinged return of the bakery
// is glazed through to the second bay. Extend the recess, not the public
// walking area. Check both the opening and the walls before doing so.
function bakeryFit(features,n,local,xy,ll,at) {
  const free=features.find(f=>f.id==="stn1fu-free");
  const clip=n.carves?.[0],walls=free?.walls;
  if(n.carves?.length!==1 || clip.coords.length!==52 || n.windows?.length!==15 ||
    !free || free.grid?.[0]!==19.29 || free.coords?.length!==15 ||
    walls?.[19]?.kind!=="wtile" || walls?.[20]?.kind!=="wall" || walls?.[5]?.kind!=="wains")return null;
  const near=(pt,x,y)=>{
    if(!pt)return false;
    const [a,b]=local(xy(pt));
    return Math.hypot(a-x,b-y)<.034;
  };
  const i=clip.coords.length-4;
  if(!near(clip.coords[i],6.09,12.2) || !near(clip.coords[i+1],3.35,12.19) ||
      !near(walls[19].coords[0],3.4,10.6) || !near(walls[19].coords[1],3.39,17.4) ||
      !near(walls[20].coords[0],3.39,12.1) || !near(walls[20].coords[1],6.05,12.1))return null;
  const coords=clip.coords.slice();
  coords.splice(i,2,ll(at(6.097,16.027)),ll(at(3.349,16.029)));
  return {carves:[{...clip,coords}],windows:n.windows.filter((_,j)=>j<4||j>6)};
}

// S__47104004/06, IMG_0719 5–7 and 47–53 s. The fan of the old plaza
// extended through the station lip. Its tilted triangles alternately
// pierced and dipped below the flat concourse. Terminate it at the
// canopy line, with a pale stone course and smaller warm tiles inside.
function stationThreshold(features,local,xy,ll,at) {
  const p=features.find(f=>f.id==="stn-plaza"), t=features.find(f=>f.id==="stn-floor");
  if(p?.paving!=="stationSetts" || p.coords.length!==11 || t?.elev!==33 ||
      p.grade?.length!==11 || p.terrainOnly || p.groundBlend!=null || !t.coords[1])return null;
  const near=(pt,x,y)=>{
    const [a,b]=local(xy(pt));
    return Math.hypot(a-x,b-y)<.022;
  };
  if(!near(t.coords[0],-3.5,6.5) || !near(t.coords[1],-3.5,-13) ||
      !near(p.coords[0],.2,-20.2) || !near(p.coords[9],-5.4,6.4) || !near(p.coords[10],0,6.4) ||
      p.grade.slice(9).some(z=>Math.abs(z-33.03)>.009))return null;
  const pos=(x,y)=>ll(at(x,y));
  const lip=33.023, left=-3.505, edge=pos(left,6.394), end=pos(left,-12.997);
  const plaza={...p,coords:[...p.coords.slice(0,10),edge,end,pos(.011,-12.997)],
    grade:[...p.grade.slice(0,10),lip,lip,lip]};
  const band=(paving,a,b,z0,z1,name)=>({
    type:"surface",id:"stn1f-edge-"+paving,kind:"walk",paving,pavingBearing:70.71,name,
    coords:[pos(a,-12.997),pos(b,-12.997),pos(b,6.394),pos(a,6.394)],
    grade:[z0,z1,z1,z0],
  });
  return [plaza,
    band("stationBorder",left,-2.903,lip,33.021,"駅入口の白い縁石"),
    band("stationPorch",-2.903,.198,33.021,33.012,"駅の庇下のタイル")];
}

// The station has a virtual floor host ("stn-under") since the lines
// continue below the highway. In the cutaway its detached roof must
// disappear with the floor above, just like a regular floor host.
export function aboveStationCut(f,level) {
  if(level>0 || !f.id?.startsWith("stn"))return false;
  if(f.stationTerrace || f.stationBase || f.stationUnit!=null)return true;
  if(/^stn-(hospital-roof-sign|hospital-sign|sign|gate-sign|mermaid-sign)$/.test(f.id))return true;
  // All these objects are above the four buried tracks. Keep the
  // terrace itself as the station's height datum for floors and trains.
  if(level<0 && /^(stn1fs?-|stn-(?:plaza|koban|tree|bench|planter)(?:-|$))/.test(f.id))return true;
  return false;
}

// The station runs under the square, the crossing and the supermarket.
// Their street furniture has no floor host, so it would remain floating
// over the platforms after the terrain is opened. Use the actual tunnel
// outline, preserving the rest of the street and all below-grade elements.
export function overStationTracks(features,level,xy,inside) {
  if(level>=0)return null;
  const bed=features.find(f=>f.id==="stnb1-bed" && f.host==="stn-under" && f.z<0);
  if(!bed)return null;
  const ring=bed.coords.map(xy);
  const xs=ring.map(p=>p[0]), ys=ring.map(p=>p[1]);
  const left=Math.min(...xs),bottom=Math.min(...ys),right=Math.max(...xs),top=Math.max(...ys);
  const covers=p=>{
    const [x,y]=xy(p);
    return x>=left && y>=bottom && x<=right && y<=top && inside(x,y,ring);
  };
  const streetObjects=new Set(["building","tree","wall","sign","signal","marking","crosswalk","bridge"]);
  return f=>{
    if(!f.coords?.length || f.terrainOnly || f.id?.startsWith("oky-rail-") ||
        f.id?.startsWith("stn") || f.type==="bridge" && f.surface==="rail")return false;
    if(f.type==="surface") {
      if(!f.grade && !f.roadInset && !f.pavingHost && !f.stoneLip && !f.plazaCourses &&
          f.kind!=="shrubs" && !f.stoneSize)return false;
    } else if(!streetObjects.has(f.type))return false;
    return (f.sectionAnchor && covers(f.sectionAnchor)) || f.coords.some(covers);
  };
}

// LAS roof plant boxes. Position and main heights are survey-derived.
// Duct runs, louvres and small units are approximate within these extents.
export const stationPlant=[
  [2.51,-18.1,3.99,-10.44,23.36], [5.16,-14.7,9.21,-10.3,23.24],
  [6.28,-18.1,18.51,-15.38,23.18], [11.38,-11.34,16.41,-10.09,23.11],
  [19.74,-14.81,24.08,-10.78,23.22], [24.43,-14.88,28.54,-10.45,23.21],
  [30.14,-11.34,47.45,-10.13,23.19], [32.66,-14.56,45.09,-12.48,23.38],
  [33.02,-9.79,37.14,-6.74,23.23], [45.07,-9.52,50.07,-7.04,22.47],
  [47.31,-14.63,50.36,-10.44,23.1], [51.51,-17.81,63.26,-15.61,23.06],
  [51.38,-15.31,54.62,-10.87,22.54], [60.13,-9.95,63.17,-7.56,22.55],
  [66.41,-14.92,70.69,-11.48,23.28], [71.49,-14.9,76.63,-11.51,23.19],
  [77.1,-14.75,83.01,-11.55,22.24], [77.65,-17.96,83.98,-15.74,23.17],
  [86.6,-18.89,92.1,-14.29,21.07], [94.4,-18.77,104.1,-15.84,20.03],
  [105.07,-19.42,114.18,-16.15,20.28], [112.14,-14.04,118.25,-10.65,19.41],
  [86.79,-12.97,91.44,-10.11,20.1]
];

// Only alter the display copies of the four originally surveyed blocks.
// A later editor change to the shell takes precedence over the old fit.
export function stationTerraces(features,xy,ll) {
  const n=features.find(f=>f.id===lower[0]);
  if(!n?.groundRef || n.stationBase)return features;
  const {at,local}=stationPlan(n.groundRef,xy);
  const shells=lower.map(id=>features.find(q=>q.id===id));
  if(!shells.every((f,i)=>{
    const [h,count,x,y,j]=expected[i];
    if(f?.height!==h || f.coords?.length!==count || f.base)return false;
    const [a,b]=local(xy(f.coords[j]));
    return Math.hypot(x-a,y-b)<.054;
  }))return features;
  const bakery=bakeryFit(features,n,local,xy,ll,at);
  const threshold=stationThreshold(features,local,xy,ll,at);
  const west=westEntrance(features,n,shells[2],local,xy);
  const result=[];
  for(const f of features){
    if(shells.includes(f)) {
      const stationApron=surveyedApron(f,local,xy);
      // Mobile laser returns on the front of the vegetation are 1.1–1.35 m
      // out from the wall. The leafy layer itself projects another ~25 cm.
      const screen=west && f===shells[2];
      result.push({...f,...(n===f?bakery:null),height:plinth,material:"concrete",roof:undefined,cuts:undefined,glass:undefined,
        ...(screen?{coords:[ll(at(-.872,-7.5)),ll(at(-1.066,-17.17)),...f.coords.slice(2)]}:null),
        ...(west && (stationApron || screen)?{stationWestEntry:true}:null),
        glassSides:undefined,trellis:undefined,stationBase:true,stationApron,
        panels:stationApron?f.panels.slice(4):f.panels});
    } else if(west && f.id==="stn-sign"){
      result.push(entranceSign(f,ll(at(-1.867,-.861)),3.371,.69,4.634));
    } else if(west && f.id==="stn-hospital-sign"){
      result.push(entranceSign(f,ll(at(-1.464,-9.012)),1.247,.773,2.537));
    } else if (threshold && f.id==="stn-plaza") {
      result.push(...threshold);
    } else if (bakery && f.id==="stn1fu-free") {
      result.push({...f,stationBakery:true});
    } else if (/^stn-roof-(box-[1-4]|core)$/.test(f.id) && f.base===21 &&
        [22.6,23,23.2].includes(f.height) && f.coords.length===4 && !f.windows && !f.panels) {
      continue;
    } else if(f.type==="sign" && ((f.id==="stn-hospital-sign" && f.z===2.55) ||
        (f.id==="stn-hospital-roof-sign" && f.z===23.05))) {
      const top=f.id==="stn-hospital-roof-sign";
      const [x,y]=local(xy(f.coords[0]));
      if(Math.hypot(x-(top?14.4:-.3), y-(top?-20.4:-9.8))<.06)
        result.push({...f,coords:[ll(top?at(x,-22.34):at(-.745,y))]});
      else result.push(f);
    } else {
      if(f.id==="stn1f-koban-sign" && f.z===2.5 && f.bearing===253.2 && f.width===1.9) {
        const [x,y]=local(xy(f.coords[0]));
        if(Math.hypot(x+5.25,y-7.8)<.024) {
          result.push({...f,coords:[ll(at(-5.435,7.804))],z:2.559});
          continue;
        }
      }
      const fit=f.id?.startsWith("stn")?squareFit(f,local,xy):f;
      if(fit)result.push(fit);
    }
  }
  atSquare(result,at,ll);
  for(const {id,base,height,ring} of hospitalRoofs) {
    result.push({type:"building",id:"stn-roof-terrace-"+id,stationTerrace:id,base,height,
      name:"東急病院・段状の屋根",groundRef:n.groundRef,material:"concrete",
      coords:ring.map(p=>ll(at(...p)))});
  }
  for(const [i,[x,y,r,t,height]] of stationPlant.entries()) {
    const base=x<85.82?20.69:17.61;
    result.push({type:"building",id:"stn-roof-unit-"+i,stationUnit:i,base,height,
      name:"東急病院・屋上設備",groundRef:n.groundRef,material:"concrete",
      coords:[[x,y],[r,y],[r,t],[x,t]].map(p=>ll(at(...p)))});
  }
  return result;
}
