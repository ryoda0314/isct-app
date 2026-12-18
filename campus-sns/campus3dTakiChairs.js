// Bent, upholstered and webbed chairs in Taki Plaza. In a furniture frame
// the visitor looks along +Y when seated. Dimensions include the back.
import { paint, ASH, FELT, ALLOY } from "./campus3dTakiSpace.js";
import { bentBack, rounded, white, rubber, steel } from "./campus3dTakiJoinery.js";

const ash=paint(0xdec294,ASH),leg=paint(0xd2ae79,ASH),edge=paint(0xb58a54,ASH);
const honey=paint(0xd5af6b,ASH),pale=paint(0xe3c998,56);
const paper=paint(0xbdbdb9,ALLOY),arm=paint(0xdfc291,56);
const end=paint(0x7d6b52),light=paint(0xd0c9bb,FELT);

// The four legs of the bent plywood chair are two inverted U frames.
// Use mitred sections through the bends and a flat, slightly splayed foot.
function curvedLeg(g,x,s){
  const points=[[.207,.004],[.176,.318],[.171,.358],[.161,.382],
    [.144,.397],[.105,.404],[0,.404]].map(([y,h])=>[y*s,h]);
  let prev;
  for(let j=0;j<points.length;j++){
    const [y,z]=points[j],p=points[Math.max(0,j-1)],q=points[Math.min(j+1,points.length-1)];
    const dy=q[0]-p[0],dz=q[1]-p[1],k=.011/Math.hypot(dy,dz),b=j===0?0:dy*k;
    const u=dz*k;
    const corners=[[x-.014,y-u,z+b],[x+.014,y-u,z+b],[x+.014,y+u,z-b],[x-.014,y+u,z-b]];
    if(prev){
      for(let i=0;i<4;i++){
        const k=(i+1)%4,n=i===0?[0,-u/.011,b/.011]:i===2?[0,u/.011,-b/.011]:[i===1?1:-1,0,0];
        g.face(prev[i],prev[k],corners[k],corners[i],n,i%2?leg:edge);
      }
    }
    prev=corners;
  }
  g.box(x-.014,x+.014,.207*s-.011,.207*s+.011,.001,.007,end);
}

// A single piece continues from under the seat into the bowed back.
// Each section gives half width, centre, camber and angle of the ply.
function shell(g,sections,wood,lip,steps=6){
  let last;
  for(const [w,y,z,bow,tilt] of sections){
    const line=[];
    const d=Math.sin(tilt),e=Math.cos(tilt);
    for(let i=0;i<=steps;i++){
      const t=i*2/steps-1,b=y+bow*t*t;
      line.push([[t*w,b,z],[t*w,b+.013*e,z+.013*d]]);
      if(!last || !i)continue;
      const dx=2*bow*(t-1/steps)/w;
      const l=1/Math.hypot(dx,e,d);
      g.face(last[i-1][0],last[i][0],line[i][0],line[i-1][0],[dx*l,-e*l,-d*l],wood);
      g.face(last[i-1][1],last[i][1],line[i][1],line[i-1][1],[-dx*l,e*l,d*l],wood);
      if(z===sections[sections.length-1][2]){
        g.face(line[i-1][0],line[i][0],line[i][1],line[i-1][1],g.up,lip);
      }
    }
    if(last)for(const i of [0,steps]){
      g.face(last[i][0],last[i][1],line[i][1],line[i][0],[i?1:-1,0,0],lip);
    }
    last=line;
  }
}

const backShape=[
  [.194,-.109,.411,.015,1.31],[.203,-.162,.423,.024,1.13],
  [.206,-.198,.449,.036,.61],[.205,-.207,.512,.045,.074],
  [.187,-.194,.626,.043,0],[.186,-.226,.784,.032,-.146],
  [.18,-.229,.8,.029,-.12],[.166,-.23,.808,.026,-.097]
];

export function galleryPly(g,h,it){
  for(const x of [-.178,.178])for(const s of [-1,1])curvedLeg(g,x,s);
  rounded(g.at(0,.027),.426,.414,.051,.409,.016,honey,edge,2);
  const cloth=paint(it.cloth || 0x716960,FELT);
  rounded(g.at(0,.025),.422,.409,.065,.424,.023,cloth,cloth,3);
  shell(g,backShape,honey,edge);
  // The small dark inset seen through the near backs in 163.42 s.
  g.plane(-.032,.032,-.227,.755,.762,end);
  g.plane(-.022,.019,-.2274,.756,.758,leg);
}

export function ashArm(g,h,it){
  const cloth=paint(it.cloth || 0x62738a,FELT);
  for(const s of [-1,1]){
    const x=s*.234;
    g.tube([x,-.177,.005],[x,-.17,.687],.018,leg,null,7);
    g.tube([x,.218,.005],[x,.185,.669],.018,leg,null,7);
    g.tube([x,.201,.385],[x,-.174,.387],.018,leg,null,6);
    g.line(x,-.173,x,.146,.656,.68,.043,arm);
    g.line(x,.146,x,.202,.655,.673,.041,arm);
  }
  g.box(-.235,.235,-.12,.14,.369,.38,leg);
  rounded(g.at(0,.01),.467,.454,.126,.377,.018,ash,edge);
  rounded(g.at(0,.008),.458,.444,.131,.394,.041,cloth,cloth,4);
  rounded(g.at(0,.008),.439,.428,.134,.435,.012,cloth,cloth,4);
  bentBack(g.at(0,.196),[[0,.667],[.006,.774],[.013,.79],[.031,.792],
    [.034,.765],[.024,.67]],.417,.598,ash,10);
  for(const s of [-1,1])g.tube([s*.233,-.176,.691],[s*.233,-.171,.738],.019,leg,ash,6);
}

const crimson=paint(0x944457,FELT),thread=paint(0x793046,FELT);
export function wovenRed(g,h,it){
  const top=it.rust?paint(0xaf5941,FELT):crimson;
  const under=it.rust?paint(0x984731,FELT):thread;
  for(const s of [-1,1]){
    const x=s*.201;
    g.tube([x,-.169,.004],[x,-.179,.757],.017,leg,ash);
    g.tube([x,.194,.004],[x,.169,.428],.017,leg,null);
    g.tube([x,-.172,.176],[x,.183,.176],.011,leg);
    g.tube([x,-.172,.413],[x,.185,.413],.016,leg);
    g.tube([-.2,s*.17,.415],[.2,s*.17,.415],.019,ash);
  }
  g.tube([-.205,-.173,.184],[.205,-.173,.184],.012,leg);
  bentBack(g.at(0,.25),[[0,.693],[.006,.766],[.012,.774],
    [.025,.774],[.03,.762],[.023,.693]],.447,.492,ash,10);
  // Seven broad textile straps wrap around the round front rail. The
  // narrow gaps expose a little wood. Vary the over-and-under weave.
  const n=7,step=.369/n;
  for(let i=0;i<n;i++){
    const x=-.185+step*i,a=x+step-.003;
    g.face([x,-.187,.437],[a,-.187,.437],[a,.191,.437],[x,.191,.437],g.up,under);
    g.face([-.211,x,.438],[.211,x,.438],[.211,a,.438],[-.211,a,.438],g.up,top);
    g.face([a,.191,.437],[x,.191,.437],[x,.191,.403],[a,.191,.403],[0,1,0],thread);
    g.face([a,-.187,.437],[x,-.187,.437],[x,-.187,.403],[a,-.187,.403],[0,-1,0],thread);
    for(const s of [-1,1]){
      const b=.211*s;
      g.face([b,x,.438],[b,a,.438],[b,a,.407],[b,x,.407],[s,0,0],crimson);
    }
    for(let j=i%2;j<n;j+=2){
      const y=-.185+j*step,b=y+step-.003;
      g.face([x,y,.44],[a,y,.44],[a,b,.44],[x,b,.44],g.up,under);
    }
  }
}

export function castors(g,metal=paper,dark=rubber,slim=false){
  const d=slim?.306:.258;
  g.tube([0,.015,slim?.219:.09],[0,.015,.306],slim?.026:.035,metal,null,7);
  g.tube([0,.015,.3],[0,.015,.406],.022,steel,null,7);
  for(let i=0;i<5;i++){
    const r=g.at(0,.015,0,i*2*Math.PI/5+.36);
    if(slim){
      r.tube([0,0,.257],[d-.023,0,.086],.011,metal,null,6);
      r.tube([d-.023,0,.086],[d,0,.055],.011,metal,null,6);
    }else{
      r.tube([0,0,.149],[d,0,.064],.016,metal,null,5);
      r.box(.234,.271,-.014,.014,.038,.076,metal);
    }
    r.tube([d,-.017,.032],[d,.017,.032],.031,dark,dark,8);
    r.tube([d,0,.032],[d,-.018,.032],.019,dark,dark,6);
  }
}

export function ashSwivel(g,h){
  castors(g,white);
  rounded(g.at(0,.012),.452,.424,.103,.372,.026,ash,leg);
  rounded(g.at(0,.012),.449,.424,.113,.396,.054,light,light,4);
  shell(g,[[.067,-.095,.366,.005,1.42],[.068,-.199,.389,.007,.91],
    [.066,-.233,.434,.003,.07],[.066,-.221,h-.151,.004,0],
    [.066,-.247,h-.033,.005,0]],leg,edge,2);
  const p=g.at(0,.207);
  bentBack(p,[[.014,h-.186],[.001,h-.157],[.005,h-.043],[.022,h-.009],[.037,h],
    [.052,h-.016],[.045,h-.167],[.032,h-.186]],.423,.51,pale,9);
  g.plane(-.03,.03,-.254,h-.061,h-.053,end);
}

// Continuous thin shell. Front arm extensions join the sides of the seat,
// leaving the gap visible from the rear (0723 213.58 and 1080 21.77).
// centre to tip: x, y, bottom, top, tangent azimuth, flare at top.
const wrapSections=[
  [0,-.217,.571,.806,0,.047],[.093,-.212,.57,.804,.111,.047],
  [.15,-.201,.571,.801,.297,.045],[.184,-.187,.575,.795,.551,.043],
  [.214,-.163,.578,.776,.912,.038],[.233,-.129,.579,.734,1.266,.03],
  [.241,-.097,.578,.688,1.435,.02],[.244,-.066,.578,.657,1.537,.014],
  [.245,-.034,.574,.645,1.57,.01],[.245,-.009,.568,.639,1.57,.009],
  [.245,.011,.549,.633,1.57,.008],[.245,.019,.505,.631,1.57,.008],
  [.244,.031,.431,.629,1.57,.008],[.242,.05,.405,.626,1.57,.008],
  [.241,.126,.402,.615,1.59,.007],[.239,.153,.408,.602,1.63,.007],
  [.238,.17,.434,.575,1.64,.006],[.236,.183,.493,.541,1.64,.005],
  [.236,.184,.505,.526,1.64,.005]
];
const rim=paint(0xcac8c3),nickel=paint(0xb2b1ac,ALLOY);
function shellCut(g,h,it){
  const skin=paint(it.cloth),cloth=paint(0x69696a,FELT);
  castors(g,nickel,rubber,true);
  rounded(g.at(0,.014),.477,.451,.077,.392,.014,skin,skin,4);
  rounded(g.at(0,.015),.454,.432,.069,.405,.026,cloth,cloth,4);
  for(const s of [-1,1]){
    let prev;
    for(const [x,y,b,t,a,dx] of wrapSections){
      const u=s*Math.sin(a),v=-Math.cos(a);
      const q=[s*x,y,b],r=[s*x+u*dx,y+v*dx,t];
      const row=[q,r,[r[0]-.009*u,r[1]-.009*v,t],[q[0]-.009*u,q[1]-.009*v,b]];
      if(prev)for(let j=0;j<4;j++){
        const k=(j+1)%4;
        const n=j===1?g.up:j===3?g.down:j===0?[u,v,-.08]:[-u,-v,.08];
        g.face(prev[j],row[j],row[k],prev[k],n,j===1?rim:skin);
      }
      prev=row;
    }
    g.face(...prev,[0,1,0],skin);
  }
}

function scoop(g,h,it){
  const col=paint(it.cloth);
  castors(g,paper);
  rounded(g.at(0,.021),.454,.436,.117,.405,.032,col,col,4);
  shell(g,[[.181,-.122,.414,.021,1.4],[.222,-.175,.431,.038,.75],
    [.226,-.199,.478,.073,.237],[.222,-.22,.612,.074,.023],
    [.179,-.245,h-.053,.04,0],[.151,-.244,h-.012,.026,0],
    [.123,-.238,h,.012,0]],col,col,6);
}

function squareBack(g,h,it){
  const color=paint(it.cloth,FELT);
  for(const x of [-.209,.209])for(const s of [-1,1]){
    g.box(x-.016,x+.016,s*.207-.016,s*.207+.016,.003,s>0?.425:h-.024,leg);
  }
  g.box(-.238,.238,-.228,-.2,h-.095,h,flatAsh);
  rounded(g.at(0,.018),.443,.394,.021,.38,.018,ash,leg,2);
  rounded(g.at(0,.018),.442,.397,.027,.398,.047,color,color,2);
}
const flatAsh=paint(0xd9b371,56);

function upholstered(g,h,it){
  const col=paint(it.cloth,FELT),rolling=it.style==="feltSwivel";
  if(rolling)castors(g,white,white);
  else for(const s of [-1,1])for(const t of [-1,1])g.tube([s*.229,t*.229,.004],
    [s*.168,t*.131,.396],.016,leg,null,6);
  rounded(g,.455,.439,.091,.373,.076,col,col);
  bentBack(g.at(0,.05),[[.002,.401],[-.007,.585],[.013,h-.026],[.027,h-.006],[.047,h],
    [.065,h-.016],[.054,.413],[.032,.384]],.203,rolling?1.803:1.238,col,11);
}

function padFrame(g,h,it){
  const col=paint(it.cloth,FELT);
  for(const s of [-1,1]){
    const x=s*.239;
    g.tube([x,-.24,.004],[x,-.183,.738],.021,leg,null,6);
    g.tube([x,.23,.005],[x,.174,.412],.018,leg,null,6);
    g.tube([x,.186,.381],[x,-.206,.382],.019,leg,null,6);
    const path=[[-.189,.638],[.034,.621],[.107,.592],[.127,.559],[.105,.53],[-.123,.397]];
    for(let i=0;i<path.length-1;i++)g.tube([x,...path[i]],[x,...path[i+1]],.014,ash,null,6);
  }
  for(let j=0;j<4;j++)g.box(-.238,.238,-.22,-.208,.486+j*.072,.529+j*.072,flatAsh);
  rounded(g.at(0,.01),.462,.44,.083,.386,.061,col,col,3);
  bentBack(g.at(0,.26),[[0,.424],[-.016,.634],[.011,.793],[.033,h],
    [.057,.793],[.058,.701],[.04,.437]],.411,.558,light,9);
}
export const studyChairs={shellCut,scoop,padFrame,squareBack,feltBack:upholstered,feltSwivel:upholstered};
