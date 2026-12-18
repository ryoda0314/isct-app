import { lowerGalleryPlan, addLowerGallery } from "./campus3dHonkanLowerWings.js";
import { passagePlan, addPassage } from "./campus3dHonkanPassage.js";
import { textCells } from "./campus3dSignText.js";

// The gallery wings on either side of Honkan's front staircases.
// Coordinates follow the surveyed building grid in metres, with
// s increasing east and t north. The front wall faces t=6.25 m.
const a=Math.cos(7.7*Math.PI/180),b=Math.sin(7.7*Math.PI/180);
const xy=(s,t)=>[a*s+b*t,-b*s+a*t];
const st=([x,y])=>[a*x-b*y,b*x+a*y];
const arms=[[-18.28,20.99],[54.783,94.19]];
const inArm=(s,t)=>t>3.45 && t<6.24 && arms.some(([x,X])=>s>=x && s<=X);
const loop=(s,t,x,y)=>[xy(s,t),xy(x,t),xy(x,y),xy(s,y)];
const mid=(item,toXY)=>{
  const [p,,q]=item.coords.map(toXY);
  return st([(p[0]+q[0])/2,(p[1]+q[1])/2]);
};

// Follow opening distances around each external wall polyline. This
// retains edited jamb locations and the narrower windows at the ends.
function openings(f,toXY){
  const windows=[];
  for(const w of f.walls) {
    if(w.kind!=="ext" || !w.wins?.length)continue;
    const pts=w.coords.map(q=>st(toXY(q)));
    let offset=0;
    for(let i=1;i<pts.length;i++){
      const [s,t]=pts[i-1],[x,y]=pts[i],len=Math.hypot(x-s,y-t);
      if(len>1 && Math.max(Math.abs(t-6.25),Math.abs(y-6.25))<.065){
        for(const [lo,hi,z,Z] of w.wins){
          if(lo<offset-.024 || hi>offset+len+.024 || hi-lo<1 || !Number.isFinite(Z))continue;
          const u=s+((lo+hi)*.5-offset)*(x-s)/len;
          if(inArm(u,6))windows.push({s:u,w:hi-lo,z,Z,t:t-(w.t||.20)/2,wall:w,lo});
        }
      }
      offset+=len;
    }
  }
  return windows.sort((a,b)=>a.s-b.s);
}

export function galleryPlan(f,toXY,toLngLat){
  if(f.lowerHall && !f.honkanGallery)return lowerGalleryPlan(f,openings(f,toXY),toXY,toLngLat);
  if(f.honkanGallery || !/^hon-int-[123]f$/.test(f.id) || f.finish!=="ivory")return f;
  const wins=openings(f,toXY);
  if(!wins.length)return f;
  const level=Number(f.id.at(-2)),first=level===1;
  // The 1F shots show a sill just under the thin waist band. Use a
  // deeper reveal only here. Preserve the survey for the upper levels.
  const lowered=new Map();
  for(const win of wins){
    const {wall,lo}=win;
    if(first && win.z===1.2 && win.Z===3.05) {
      if(!lowered.has(wall))lowered.set(wall,new Set());
      lowered.get(wall).add(lo);
      win.z=1.02;
    }
    delete win.wall;
    delete win.lo;
  }
  const items=f.items.map(it=>{
    if(!["sash","light","red","noticeboard"].includes(it.kind) || it.coords?.length!==4)return it;
    const [s,t]=mid(it,toXY);
    if(first && it.kind==="noticeboard" && Math.abs(s+9.015)<.09 && Math.abs(t-3.574)<.086)
      return {...it,galleryNotice:true,coords:loop(11.373,3.616,12.345,3.685).map(toLngLat)};
    if(it.kind==="sash" && t>6 && t<6.2 && wins.some(v=>Math.abs(v.s-s)<.15))
      return {...it,gallerySash:true};
    if(it.kind==="light" && inArm(s,t) && Math.abs(t-4.80)<.56)
      return {...it,galleryLight:true};
    if(it.kind==="red" && inArm(s,t)){
      // Two markers in the traced plan. Keep their original item
      // records and align them with the piers crossed in the film.
      const x=first && Math.abs(s-12.68)<.21?16.72:
        first && Math.abs(s+7.32)<.21?-3.464:s;
      return {...it,galleryCase:true,coords:loop(x-.164,5.884,x+.164,6.101).map(toLngLat)};
    }
    return it;
  });
  function add(kind,s,t,w,d,h,props) {
    const coords=loop(s-w/2,t-d/2,s+w/2,t+d/2).map(toLngLat);
    items.push({kind,coords,z0:0,z1:h,...props});
  }
  // 1380 at 153, 161 and 173 s. 1381 at 858 and 862 s.
  // Restore the fluorescent run where the old room outline reached
  // the north façade. Retain luminaires outside these two corridors.
  const lights=items.filter(it=>it.galleryLight).map(it=>mid(it,toXY));
  for(const [lo,hi] of arms)for(let s=-15.13;s<hi;s+=3) {
    if(s<lo+.78 || s>hi-.82 || lights.some(([x])=>Math.abs(s-x)<1.55))continue;
    add("light",s,4.812,1.209,.181,3.39,{z0:3.33,galleryLight:true});
  }
  if(first) {
    // No pillars over the lift or the opening to the central stair.
    for(let j=1;j<wins.length;j++){
      const A=wins[j-1],B=wins[j],gap=B.s-A.s;
      if(gap>4.45||gap<3.1)continue;
      const s=(A.s+B.s)/2;
      add("box",s,5.942,.452,.423,2.815,{galleryPier:true});
    }
    // West – four cabinets, including the one behind the last
    // pier. East – 841, 849, 857 and 862 s toward the central stair.
    for(const s of [-12.19,8.624,91.38,75.26,63.806,59.016]) {
      if(!items.some(q=>q.galleryCase && Math.abs(mid(q,toXY)[0]-s)<.94))
        add("red",s,s<0?5.914:s===59.016?5.946:5.992,.292,.213,.786,{galleryCase:true,z0:.123});
    }
    for(const s of [12.043,63.182]){
      add("box",s-.219,5.914,1.173,.401,.898,{z0:.132,galleryPanel:"hose"});
      add("box",s,5.676,.264,.16,1.858,{z0:1.392,galleryPanel:"alarm"});
    }
    for(const s of [8.392,4.542,63.585,75.041])
      add("box",s,5.81,.069,.069,2.79,{galleryPanel:"pipe"});
    for(const t of [3.725,5.938])add("box",10.664,t,1.191,.065,2.71,{galleryPanel:"fire"});
    add("box",63.283,3.675,1.23,.074,2.714,{galleryPanel:"fire"});
    add("box",-15.694,5.986,.57,.397,2.821,{galleryPanel:"return"});
    add("box",-16.489,5.763,.19,.33,2.674,{galleryPanel:"call"});
  }
  const walls=f.walls.map(w=>{
    const change=lowered.get(w);
    if(change)return {...w,wins:w.wins.map(win=>change.has(win[0])?[win[0],win[1],1.02,...win.slice(3)]:win)};
    const [s,t]=st(toXY(w.coords[0]));
    const westEnd=Math.abs(s+18.43)<.14 && Math.abs(t-4.78)<1.25;
    const corridor=inArm(s,4.8) && t>3.22 && t<3.7;
    if(!westEnd && !corridor)return w;
    // The west end has a second, unhinged survey span inside the
    // double opening. Retain it but do not draw a jamb across the leaf.
    const overlap=westEnd && w.doors?.length===1 && !w.doors[0][2];
    const tr=first && w.kind==="wall" ? {...w,galleryTrim:true,galleryOverlap:overlap} : w;
    if(w.doors?.length!==1 || !w.doors[0][2] || w.hardware || w.auto || w.doorFinish)return tr;
    return {...tr,hardware:first && westEnd?"honkanLiftPair":
      first && Math.abs(s-57.89)<.08?"honkanOfficeDoor":"honkanHallDoor"};
  });
  if(first){
    // IMG_1380 168–170. A single leaf across the recess between
    // the two existing jambs (0.89 m). Keep an edited door if present.
    const exists=walls.some(w=>w.doors?.length && w.coords.some(q=>{
      const [s,t]=st(toXY(q));
      return Math.abs(s+5.86)<.59 && Math.abs(t-3.44)<.12;
    }));
    if(!exists)walls.push({coords:[xy(-5.412,3.4),xy(-6.30,3.4)].map(toLngLat),
      t:.147,kind:"wall",doors:[[0,.888,"right"]],hardware:"honkanHallDoor",galleryTrim:true});
  }
  const areas=arms.map(([s,x])=>[loop(s<0?-18.48:s,3.289,x,6.156)]);
  const trim={...f.trim,transom:null,band:[1.184,1.215],bands:[[1.89,1.979]],base:.159,frame:.064};
  const passage=first?passagePlan(walls,items,q=>st(toXY(q)),(s,t)=>toLngLat(xy(s,t))):null;
  // Carry the stone finish to the timber thresholds. The diagonal
  // outline of the room behind should not cut a tile off in the hall.
  if(passage?.screens.includes(1) && walls.some(w=>w.screenBay))
    areas.push([loop(47.241,8.663,48.948,10.87)]);
  if(passage?.screens.includes(-1) && walls.some(w=>w.hardware==="honkanWestService"))
    areas.push([loop(26.766,8.663,28.534,10.69)]);
  return {...f,items,walls,honkanGallery:{level,wins,areas,trim,passage}};
}

// Additional interior joinery. Nothing projects outside the opening.
export function addGallery({m,glassy},f,z,T,cutTop,toXY) {
  const {level,wins}=f.honkanGallery;
  if(level===-1)return addLowerGallery({m},f,z,cutTop-z,toXY);
  const trim=T("#493c33"),chalk=T("#e5e1d5"),brown=T("#796955");
  const ink=T("#28272a"),metal=T("#acaba2"),frame=T("#3a3635");
  const cap=cutTop-z,first=level===1;
  const ceiling=first?2.805:3.395;
  const pt=(s,t,h)=>[xy(s,t),z+h];
  function box(x,y,X,Y,h,H,c,side=c){
    if(cap<=h)return;
    const roof=z+Math.min(H,cap),floor=z+h;
    m.prism([xy(x,Y),xy(X,Y)],[xy(x,y),xy(X,y)],[floor,floor],[roof,roof],{top:c,side},{bottom:true});
  }
  function face(x,y,X,h,H,c,front=1){
    if(cap<=h)return;
    m.quad([pt(x,y,h),pt(X,y,h),pt(X,y,Math.min(cap,H)),pt(x,y,Math.min(cap,H))],[front*b,front*a,0],c);
  }
  // Sill, deep jamb, two sliding lights, runners and half-height latch.
  for(const {s,w,t,z:h,Z} of wins){
    const l=s-w*.5,r=l+w;
    box(l-.055,t-.121,r+.055,t+.128,h-.079,h+.012,frame);
    box(l-.042,t-.036,r+.042,t+.042,Z-.013,Z+.071,frame);
    for(const x of [l-.029,r-.024])box(x,t-.044,x+.069,t+.054,h,Z,ink);
    box(s-.019,t-.044,s+.022,t+.054,h,Z,ink);
    if(first)box(l,t-.021,r,t+.019,1.896,1.917,frame);
    box(s-.023,t-.081,s+.012,t-.055,h+.591,h+.724,metal);
    for(const H of [h+.012,Z-.033])box(l,t-.019,r,t+.033,H,H+.031,ink);
    if(first && cap>Z){
      glassy?.quad([pt(l,t+.044,h),pt(r,t+.044,h),pt(r,t+.044,Z),pt(l,t+.044,Z)],
        [-b,-a,0],[.81,.84,.85,78/255]);
    }
  }
  for(const i of f.items){
    if(!i.galleryLight && !i.galleryPier && !i.galleryCase && !i.galleryPanel)continue;
    const [s,t]=mid(i,toXY);
    if(i.galleryLight) {
      if(f.cut || cap<ceiling-.035)continue;
      const y=first?4.812:t;
      box(s-.641,y-.127,s+.641,y+.127,ceiling-.06,ceiling+.009,T("#acaa9f"));
      for(const v of [y-.091,y+.012])box(s-.589,v,s+.589,v+.079,ceiling-.093,ceiling-.059,T("lightStrip"));
      continue;
    }
    if(i.galleryPier){
      box(s-.226,5.731,s+.226,6.154,0,ceiling+.01,chalk);
      box(s-.243,5.712,s+.243,6.155,0,.159,brown);
      for(const [h,H] of [[1.184,1.215],[1.89,1.979],[ceiling-.032,ceiling]])
        box(s-.235,5.72,s+.235,6.155,h,H,trim);
      continue;
    }
    if(i.galleryPanel){
      const [l,y]=st(toXY(i.coords[0])),r=2*s-l,Y=2*t-y;
      if(i.galleryPanel==="call")continue; // panel and indicator are detailed below
      if(i.galleryPanel==="return"){
        box(l,y,r,Y,.002,ceiling+.006,chalk);
        box(l-.013,y-.012,r+.013,Y,.002,.16,brown);
        for(const [h,H] of [[1.184,1.215],[1.89,1.979],[ceiling-.032,ceiling]])
          box(l-.009,y-.012,r+.007,Y,h,H,trim);
      }else if(i.galleryPanel==="fire"){
        box(l,y,r,Y,.018,2.719,T("#e9e5dc"),T("#dbdad5"));
        const dir=t>5?-1:1,u=s+.462;
        box(u-.022,t+.033*dir-.012,u+.022,t+.033*dir+.012,1.04,1.097,metal);
        box(u-.013,t+.055*dir-.006,u+.013,t+.055*dir+.006,1.049,1.083,ink);
      }else if(i.galleryPanel==="hose"){
        box(l,y,r,Y,.151,.883,T("#e7dec6"),T("#dad5c3"));
        box(l+.014,y-.016,r-.014,y,.165,.872,T("#dfd9c5"));
        for(const u of [s-.152,s-.024,s+.103])
          face(u,y-.019,u+.05,.513,.581,T("#b98159"),-1);
      }else if(i.galleryPanel==="pipe"){
        box(l,y,r,Y,.005,ceiling,T("#d4cdb6"));
        for(const h of [.132,1.211,2.641])box(l-.007,y-.007,r+.007,Y+.007,h,h+.022,metal);
      }else{
        box(l,y,r,Y,1.399,1.862,T("#dad5c3"));
        for(const h of [1.762,1.518]){
          face(s-.057,y-.003,s+.057,h-.061,h+.061,T("#a34231"),-1);
          face(s-.026,y-.004,s+.026,h-.034,h+.034,h>1.7?T("#fe693b"):ink,-1);
        }
      }
      continue;
    }
    const [l,y]=st(toXY(i.coords[0])),hw=Math.abs(l-s),d=Math.abs(y-t);
    const H=.786,Y=t-d;
    box(s-hw,Y,s+hw,t+d,.123,H,T("#ba4333"),T("#932f24"));
    face(s-hw+.009,Y-.003,s+hw-.009,.132,H-.014,T("#c7402e"),-1);
    face(s-.044,Y-.005,s+.044,H-.202,H-.064,ink,-1);
    for(let j=0;j<3;j++){
      const h=H-.438+j*.083;
      face(s-.033,Y-.008,s+.033,h,h+.061,chalk,-1);
      face(s-.021,Y-.009,s+.023,h+.012,h+.025,T("#aa4031"),-1);
    }
  }
  for(const [lo,hi] of arms){
    const x=lo<0?-15.86:55.99,X=hi<30?20.962:91.206;
    box(x,6.118,X,6.157,.003,.157,brown);
    if(f.cut || cap<ceiling)continue;
    box(lo,3.436,hi,6.159,ceiling,ceiling+.05,T("#dfdbd0"));
    for(const y of [3.546,6.049])box(lo,y,hi,y+.031,ceiling-.034,ceiling+.003,trim);
    for(let s=lo+1.16;s<hi-.8;s+=6.02){
      box(s,4.552,s+.526,5.076,ceiling-.011,ceiling+.001,metal);
      box(s+.022,4.576,s+.506,5.056,ceiling-.017,ceiling-.007,chalk);
    }
    if(first){
      box(x,3.598,X,3.681,2.642,2.677,frame);
      for(let s=x+.34;s<X;s+=2.228)box(s,3.517,s+.039,3.749,2.621,2.64,metal);
    }
  }
  if(level===1)firstFloorPanels({m,box,face,T,glassy,pt,cap,cut:f.cut,passage:f.honkanGallery.passage});
}

function firstFloorPanels({m,box,face,T,glassy,pt,cap,cut,passage}){
  const frame=T("#858379"),paper=T("#f3f0df"),ink=T("#373338");
  const red=T("#b44b36"),blue=T("#3d5675"),green=T("#899678");
  const print=(s,t,h,size,text,colour)=>{
    const glyph=textCells(text,size);
    if(!glyph)return;
    for(const [u,v,w,l] of glyph.rects)
      face(s+glyph.w*.5-u-w,t,s+glyph.w*.5-u,h+v,h+v+l,colour);
  };
  // Viewed from 858 s, past the notice case toward the east stair.
  // Generic blocks instead of names, room schedules or images of paper.
  function board(x,X,y,h,H,cols,colour){
    box(x,y-.054,X,y,h,H,frame);
    face(x+.036,y+.003,X-.036,h+.036,H-.036,colour);
    box(x,y,X,y+.065,h-.014,h+.032,frame);
    if(cols<0)return;
    if(!cols){
      for(let i=0;i<3;i++)box(x+.175+.156*i,y+.008,x+.309+.156*i,y+.036,h+.032,h+.054,[red,blue,ink][i]);
      return;
    }
    const pitch=(X-x-.188)/cols;
    for(let j=0;j<cols;j++){
      const a=x+.093+j*pitch,k=H-.135-(j%3)*.056;
      if(j%5===3)continue;
      const b=a+pitch-.044,l=k-Math.min(.657,pitch*1.26);
      face(a,y+.009,b,l,k,paper);
      const archival=x>63;
      face(a+.023,y+.012,b-.023,k-.114,k-.043,archival?T("#d3d1c0"):[blue,green,red][j%3]);
      for(let i=0;i<5;i++)
        face(a+.052,y+.014,b-.064-(i%2)*.065,k-.157-i*.045,k-.146-i*.045,frame);
      if(l>h+.416){
        face(a+.013,y+.011,b-.023,l-.317,l-.053,paper);
        face(a+.048,y+.014,b-.097,l-.235,l-.082,archival?T("#c4c0b5"):j%2?green:blue);
      }
    }
    box(x-.011,y-.022,X+.011,y+.112,H-.017,H+.095,T("#8b8c86"));
    box(x+.027,y+.041,X-.027,y+.109,H-.052,H-.017,T("lightStrip"));
  }
  board(54.909,56.783,3.727,.792,1.891,5,T("#b0aa8d"));
  // Pale glass around the service opening and over the bulletin board.
  for(const [lo,hi,h,H] of [[55.221,56.488,2.02,2.538],[56.959,57.527,1.366,2.533]]){
    box(lo,3.657,hi,3.705,h,H,frame);
    face(lo+.046,3.709,hi-.046,h+.057,H-.052,T("#e6daba"));
    if(h<1.5)box(lo,3.697,hi,3.728,1.873,1.953,frame);
    else box((lo+hi)*.5,3.697,(lo+hi)*.5+.023,3.729,h,H,frame);
  }
  board(59.713,60.868,3.666,1.069,2.061,3,T("#d3ceb2"));
  board(63.841,68.775,3.699,.922,2.051,11,T("#d1cdbc"));
  // Two sliding leaves over a glazed vitrine. The paper and fittings
  // stay behind the glass when viewed from the opposite direction.
  if(cap>2.07)for(const [x,X,y] of [[63.857,66.32,3.746],[66.313,68.773,3.759]]){
    glassy?.quad([pt(x,y,.945),pt(X,y,.945),pt(X,y,2.042),pt(x,y,2.042)],
      [b,a,0],[.781,.834,.792,78/255]);
    box(x,y-.014,X,y+.046,.91,.943,frame);
    box(x,y-.014,X,y+.046,2.04,2.064,frame);
    box(x+.088,y,x+.117,y+.031,1.017,1.143,ink);
  }
  for(let j=0;j<=4;j++){
    const x=63.847+j*1.225;
    box(x,3.705,x+.021,3.741,.921,2.054,frame);
  }
  for(const s of [68.804,55.02])box(s,3.574,s+.038,3.768,.133,2.781,paper);
  // West side. The long whiteboard and its marker tray are distinct
  // from the survey's two short boards and the green board at 157 s.
  board(2.10,4.115,3.615,1.172,2.087,0,T("#ebeae4"));
  board(11.373,12.345,3.688,1.016,2.079,-1,T("#a0b296"));
  face(11.496,3.698,11.894,1.405,1.716,paper);
  face(11.524,3.701,11.871,1.646,1.685,red);
  for(let j=0;j<4;j++)face(11.521,3.702,11.874,1.432+.051*j,1.47+.051*j,blue);
  if(!passage?.west)board(21.126,21.841,3.778,.957,2.177,2,T("#aba988"));
  // 190 at 173 s and 137 at 861.92 s, also on the 1F room plan.
  for(const [x,num] of [[-9.882,"190"],[-13.838,"191"],[8.431,"186"],[6.302,"187"],[59.309,"137"]]){
    const y=x>50?3.61:x>5 && x<7?3.623:3.565;
    box(x-.247,y-.12,x+.247,y,1.878,1.979,ink);
    print(x,y+.002,1.892,.074,num,paper);
    for(const i of [0,1])face(x+.121,y+.003,x+.203,1.898+.039*i,1.919+.039*i,paper);
  }
  // Letter boxes beside 190 and the adjacent door at the lift end.
  for(const x of [-6.512,-9.944,-13.968,10.137]){
    box(x-.153,3.464,x+.15,3.647,.758,1.209,frame);
    box(x-.172,3.521,x+.166,3.682,1.191,1.221,ink);
    face(x-.14,3.65,x+.136,.782,.985,ink);
    face(x-.113,3.652,x+.107,1.014,1.095,paper);
  }
  // Recessed lift and brushed sliding leaves. The closed shaft in
  // the original floor handles collision, including the back wall.
  box(-18.02,5.905,-16.552,5.951,.003,2.209,T("#2e3032"));
  for(const x of [-17.921,-17.304]){
    box(x,5.884,x+.607,5.918,.026,2.158,T("#504e49"));
    for(let i=0;i<4;i++)face(x+.115*i,5.883,x+.073+.115*i,.029,2.154,
      i%2?T("#494745"):T("#4f4d49"),-1);
  }
  box(-17.974,5.758,-17.927,5.912,.026,2.19,ink);
  box(-16.68,5.758,-16.619,5.912,.026,2.19,ink);
  box(-17.975,5.757,-16.619,5.925,2.159,2.205,ink);
  box(-18.245,3.358,-17.982,4.929,2.675,2.792,T("#817e71"));
  box(-18.215,3.47,-18.032,4.879,2.649,2.679,T("lightStrip"));
  // Indicator and call plate, 177 s.
  box(-16.585,5.631,-16.394,5.906,0,2.674,T("#d7d4ca"));
  box(-16.569,5.598,-16.399,5.640,.778,1.68,frame);
  face(-16.554,5.596,-16.404,1.411,1.662,ink,-1);
  face(-16.483,5.594,-16.46,1.454,1.576,T("#feb56b"),-1);
  for(let j=0;j<4;j++)face(-16.512,5.594,-16.447,.822+j*.157,.878+j*.157,ink,-1);
  box(-15.581,5.744,-15.53,5.863,.009,2.796,paper);
  // Running board along the two open fire doors to the foyer.
  for(const [x,i] of [[20.787,-1],[54.973,1],[10.1,0]]){
    for(const y of [3.598,5.971])box(x-.084,y,x+.084,y+.173,.013,2.836,T("#d3cbbb"));
    box(x-.084,3.64,x+.084,6.036,2.649,2.836,T("#d6cfc1"));
    if(i!==0) {
      box(x-.04,4.66,x+.04,4.96,2.476,2.672,T("#469566"));
      for(const t of [4.766,4.859])box(x-.046,t,x+.046,t+.031,2.511,2.638,paper);
    }
    box(x-.05,3.65,x+.05,5.95,.001,.008,frame);
  }
  if(passage)addPassage({m,box,glassy,face,raw:T,pt,cap,cut,print},passage);
}
