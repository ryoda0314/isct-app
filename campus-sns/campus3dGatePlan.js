// 正門守衛所・情報コーナー。S__47112206、207 と IMG_0382 14.88s。
// Local origin is the front fold of the glazing. The two leaves share the
// same crease, as do the outline used for walking and the hole in the paving.
import { cafeBed } from "./campus3dGateGarden.js";

const a=13*Math.PI/180, c=Math.cos(a), s=Math.sin(a);
const w=3.18,d=1.35;
export const GATE_ATLAS="universityLettering";
export const gateToSite=([x,y])=>[144.45+c*x-s*(y+3.91),198.9+s*x+c*(y+3.91)];
export const gateBody=[
  [w,-d],[0,0],[-w,-d],[-4.57,-4.58],[-3.18,-7.13],[0,-8.03],[3.18,-7.13],[4.57,-4.58]
];
export const gateSoffit=([x,y])=>3.735+.199*Math.abs(x)+.088*y;

// Control points of the photographed outline, estimated in the sloping planes.
// The centreline slopes down towards the rear. A single flat union of circles
// put the outer lips too low and the back of the building above the soffit.
export const wing=(()=>{
  const out=[[0,2.94]];
  function arc(b,c,d) {
    const a=out.at(-1);
    for(let i=1;i<=32;++i) {
      const t=i/32,u=1-t;
      out.push(a.map((v,k)=>v*u**3+3*b[k]*t*u*u+3*c[k]*u*t*t+d[k]*t**3));
    }
  }
  arc([4.31,2.24],[5.63,-.43],[5.85,-3.84]);
  arc([6.04,-6.81],[3.92,-10.17],[0,-10.57]);
  return out;
})();

const close=([x,y],a,b)=>Math.hypot(x-a,y-b)<.036;
function untouched(f,list,xy) {
  return f?.coords?.length===list.length && list.every(([x,y],i)=>close(xy(f.coords[i]),x,y));
}
function original(body,roof,xy) {
  return body?.type==="building" && roof?.type==="building" &&
    !body.windows && !body.panels && !roof.windows && !roof.panels &&
    body.glass===4.05 && body.height===4.05 && roof.height===4.5 && roof.base===4.22 &&
    roof.soffit==="wood" && roof.coords.length===24 &&
    close(xy(roof.coords[0]),144.45,194.41) && close(xy(roof.coords[6]),151.65,198.9) &&
    close(xy(roof.coords[12]),144.45,203.39) && close(xy(roof.coords[18]),137.25,198.9) &&
    untouched(body,[[149.05,198.9],[147.75,202],[141.15,202],[139.85,198.9],[141.15,195.8],[147.75,195.8]],xy);
}

// Only move an untouched pair of line and cutout. A user may already
// have traced a drain in either layer of the editor.
function originalDrain(f,xy) {
  if(f.type!=="surface" || f.kind!=="slab" || f.roadInset!=="slotDrain")return false;
  const a=f.id.endsWith("a");
  return untouched(f,a ?
    [[138.96,199.20],[141.24,219.01],[141.33,219],[139.05,199.19]] :
    [[138.67,199.20],[140.94,219.01],[141.03,219],[138.76,199.19]],xy);
}
// Two narrow parallel insets, intermittently crossed by the yellow route.
// Keep the physical inset once, without a duplicate line over its ties.
function joint(side,ll) {
  // The lines meet the end of the screen. In IMG_0382 17.87, 21,
  // 23.60 s the centre moves east by ~0.14 m per metre north.
  const start=[139.63+side*.175,200.48];
  const end=[142.30+side*.175,219.64];
  const dx=end[0]-start[0], dy=end[1]-start[1], k=.033/Math.hypot(dx,dy);
  const edge=([x,y],i)=>ll([x+dy*k*i,y-dx*k*i]);
  return [edge(start,-1),edge(end,-1),edge(end,1),edge(start,1)];
}

function guideNetwork(ll,forecourt) {
  const [entry,counter,turn,branch]=[[2.4,-.26],[-1.29,.21],[2.79,.81],[-1.86,2.46]].map(gateToSite);
  const meet=gateToSite([-6.84,4.47]);
  const bend=gateToSite([-4.36,10.7]);
  const marks=[];
  function line(id,points,kind="tactile",finish="ochre") {
    marks.push({id:"ent-guide-"+id,type:"marking",name:"",kind,finish,coords:points.map(ll)});
  }
  function dots(id,point,towards,span=.60) {
    const dx=towards[0]-point[0],dy=towards[1]-point[1], r=span*.5/Math.hypot(dx,dy);
    line(id,[-r,r].map(t=>[point[0]+dx*t,point[1]+dy*t]),"tactileWarning");
  }
  line("information",[entry,turn,branch,meet]);
  line("desk",[counter,branch]);
  dots("door-end",entry,gateToSite([3.18,-.59]),1.26);
  dots("desk-end",counter,gateToSite([-2.56,-.33]),1.44);
  for(const [key,pt,far] of [["fork",branch,meet],["entry-turn",turn,branch],["turn",bend,meet],["square",meet,bend]]) dots(key,pt,far);
  // The existing tactile segment starts on the far side of the trees.
  const junction=[129.11,189.34];
  const avenue=forecourt ? [junction,[127.30,179.10]] : [[133.85,195.45],[127.30,179.10]];
  if(forecourt) {
    // IMG_0406 58.47, 60, 61.93, 64.27 s. Two longitudinal lines
    // and a yellow return. The cafe-side line is visible again when
    // approaching the glass entrance in IMG_0382 43.6–48.33 s.
    const corner=[123.98,186.46];
    const turn=[124.54,186.53];
    line("cafe-link",[junction,turn,corner],"tactile","deckYellow");
    dots("cafe-turn",corner,turn);
    dots("avenue-fork",junction,meet);
    line("cafe-side",[corner,[121.76,166.63]],"tactile","sand");
    // The last cross drain is steel. Resume behind its frame and
    // share the existing stone course at the entrance.
    line("cafe-entry",[[121.72,166.29],[121.30,162.55]],"tactile","sand");
    marks.push({type:"surface",kind:"slab",id:"ent-cafe-drain",roadInset:"grate",
      coords:[[125.00,179.24],[125.26,181.18],[125.41,181.16],[125.15,179.22]].map(ll)});
  }
  return {marks,route:[bend,meet,...avenue].map(ll)};
}

// IMG_0382 23–35s, S__47071247–48. Separate low plants from the
// paving footprint so the existing stone edging stays visible in winter.
function plazaPlanting(f,xy,ll) {
  if(f.id==="ent-hedge1" && f.type==="wall" && f.kind==="hedge" && !f.groundRef &&
    !f.base && f.height===.9 && f.thickness===1.2 && untouched(f,[[123.4,168],[125.2,181.5]],xy))
    return {...f,cafeGarden:true,coords:cafeBed.map(ll),height:.765,thickness:.08};
  if(f.type==="sign" && !f.print && !f.texts && f.lines?.[0]?.text==="INSTITUTE OF" && f.logo) {
    if(f.id==="gate-sign" && f.width===2.4 && f.height===.56 && f.lines.length===4 &&
      f.lines[3].text==="東京科学大学")return {...f,plazaPlate:"garden"};
    if(f.id==="gate-plate" && f.width===1.82 && f.height===.45 && f.lines.length===2 &&
      f.lines[1].text==="SCIENCE TOKYO")return {...f,plazaPlate:"street"};
  }
  if(f.type==="surface" && f.paving==="groundcover") {
    if(f.id==="ent-bed" && f.kind==="green")return {...f,kind:"soil",paving:"rootBed",plazaGarden:"roots"};
    if(f.id==="gate-bed")return {...f,plazaGarden:"shade"};
    if(f.id==="gate-strip")return {...f,plazaGarden:"strip"};
  }
  if(f.id==="ent-zelkova" && f.type==="tree" && f.kind==="broad" &&
    !f.trunkDiameter && f.height===15 && f.crown===14 && untouched(f,[[123.91,194.27]],xy))
    return {...f,coords:[ll([124.52,194.42])],trunkDiameter:.97,height:13.6,crown:13.5,plazaCrown:true};
  if(/^ent-ginkgo[1-5]$/.test(f.id) && f.type==="tree" && f.kind==="ginkgo" &&
    f.height===14 && f.crown===6.5 && !f.grate && !f.trunkDiameter) {
    const i=Number(f.id.at(-1))-1;
    if(close(xy(f.coords[0]),131.24,178.63-i*9.986)) {
      // IMG_0406 38.69–47.62 looks back from the cafe. There is a clear
      // apron from the entrance ginkgo to the booth. Three distinct
      // trunks are also visible on sheet 09LD4656 at 3–6 m above grade.
      if(i<2)return null;
      const [x,y,height,crown]=[[128.97,157.72,17.8,6.52],[126.87,143.54,17.7,6.35],[133.55,139.23,17.5,6.11]][i-2];
      // IMG_0382 26–30 s and IMG_0406 42–47 s show yellow tips on
      // these three crowns earlier than the campus-wide calendar.
      return {...f,coords:[ll([x,y])],height,crown,avenuePit:true,trunkDiameter:i===2?.79:.73};
    }
  }
  if(f.id==="gate-sign-shrub" && f.height===.5 && f.thickness===1)
    return {...f,height:.658,thickness:1.23};
  return f;
}
function squareEdges(ll) {
  // Low strip by the road, and the small path light in S__47071248.
  return [
    {type:"surface",kind:"green",id:"ent-pavilion-strip",paving:"groundcover",plazaGarden:"strip",
      coords:[[149.43,196.19],[150.19,196.08],[151.46,204.13],[151.5,211.43],[150.61,211.43],[150.55,204.26]].map(ll)},
    {type:"wall",kind:"slant",height:1.13,thickness:.31,upright:"left",leans:[13,17,17],
      id:"ent-avenue-screen",coords:[[139.58,200.48],[136.46,188.81],[131.37,167.36]].map(ll)},
    {type:"surface",kind:"green",id:"ent-avenue-strip",paving:"groundcover",plazaGarden:"border",
      coords:[[135.81,186.66],[129.41,158.72],[128.18,158.58],[134.47,186.38]].map(ll)},
    {type:"building",id:"ent-pavilion-return",name:"",height:1.14,gatePiece:"return",
      coords:[[139.25,197.41],[140.05,197.25],[139.72,195.55],[138.92,195.72]].map(ll)},
    {type:"wall",id:"ent-sign-lights",kind:"bollards",height:.44,thickness:.148,gardenLight:true,
      coords:[ll([122.39,192.68])]}
  ];
}

export function mainGate(features,xy,ll) {
  const body=features.find(f=>f.id==="ent-pavilion");
  if(!body || body.gatePiece)return features;
  const roof=features.find(f=>f.id==="ent-pavilion-roof");
  if(!original(body,roof,xy))return features;
  const footprint=gateBody.map(p=>ll(gateToSite(p)));
  const leaf=[...wing,...wing.slice(1,-1).reverse().map(([x,y])=>[-x,y])].map(p=>ll(gateToSite(p)));
  const plaza=features.find(f=>f.id==="ent-plaza" && f.paving==="gateAshlar");
  const strip=features.find(f=>f.id==="ent-plaza-tactile");
  const active=plaza && strip?.type==="marking" && strip.kind==="tactile" && strip.finish==="ochre" && !strip.width &&
    untouched(strip,[[144.6,249.7],[138.24,225.58],[139.23,221.23],[139.99,219.12],[135.04,205.9],[133.85,195.45]],xy);
  const approach=features.find(f=>f.id==="taki-forecourt-guides");
  const forecourt=approach?.type==="marking" && approach.kind==="tactile" && approach.finish==="stone" && approach.width===.3 &&
    untouched(approach,[[127.3,179.1],[124,162],[121.3,162.55],[117.9,159]],xy);
  const guide=active && guideNetwork(ll,forecourt);
  const result=[];
  for(const f of features) {
    if(f===body) {
      result.push({...body,coords:footprint,gatePiece:"wall",height:4.29,name:"正門守衛所・情報コーナー"});
    } else if(f===roof) {
      result.push({...roof,coords:leaf,gatePiece:"leaf",base:2.8,height:5.12,name:"正門守衛所・情報コーナーの屋根"});
    } else if(f===plaza && f.pavingHoles?.length) {
      const holes=f.pavingHoles.map(hole=>untouched({coords:hole},body.coords.map(xy),xy)?footprint:hole);
      result.push({...f,pavingHoles:holes});
    } else if(active && f===strip) {
      result.push({...f,coords:[...f.coords.slice(0,4),...guide.route]},...guide.marks);
    } else if(plaza && f.id==="ent-evergreen1" && f.kind==="round" && untouched(f,[[135.76,207.48]],xy)) {
      // Clear paving in S__47112206 and throughout IMG_0382 12–27 s.
      continue;
    } else if(plaza && f.kind==="groove" && /^ent-plaza-joint-[ab]$/.test(f.id) &&
      untouched(f,f.id.endsWith("a") ? [[139,199.2],[141.28,219]] : [[138.71,199.2],[140.99,219]],xy) &&
      features.some(g=>g.id==="film-"+f.id && g.roadInset==="slotDrain")) {
      continue;
    } else if(/^film-ent-plaza-joint-[ab]$/.test(f.id) && originalDrain(f,xy)) {
      if(plaza)result.push({...f,coords:joint(f.id.endsWith("a")?1:-1,ll)});
    } else {
      const site=plaza?plazaPlanting(f,xy,ll):f;
      if(!site)continue;
      result.push(site);
      if(site.avenuePit) {
        const [x,y]=xy(site.coords[0]);
        const coords=[[-1.13,-1.16],[1.13,-1.16],[1.13,1.16],[-1.13,1.16]]
          .map(([u,v])=>ll([x+.991*u+.129*v,y-.129*u+.991*v]));
        result.push({type:"surface",id:site.id+"-pit",kind:"soil",paving:"rootBed",coords});
      }
    }
  }
  if(plaza)result.push(...squareEdges(ll));
  return result;
}
