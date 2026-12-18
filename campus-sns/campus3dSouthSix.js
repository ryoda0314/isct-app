// 南6号館。西は並木道、北西は階段と1階の扉。白い横張りの目地は
// 公式アクセシビリティマップの外観、設備帯の配置は 09LD4666 の上面から。
// Retain the original editor footprint, materials and windows in features.json.
import { toLngLat, toXY } from "./campus3dFeatures.js";
import { wallFrame, tintBy } from "./campus3dEnvelope.js";

export function southSixShell(f, g) {
  if (f.id!=="s6-main" || f.coords?.length!==4 || f.base || f.material!=="glazed") return f;
  const [a,b,,d]=f.coords.map(toXY);
  const w=Math.hypot(a[0]-b[0],a[1]-b[1]), l=Math.hypot(a[0]-d[0],a[1]-d[1]);
  if (Math.abs(w-13.3)>.6 || Math.abs(l-64.3)>.8 || Math.abs(g+f.height-44.94)>1.1) return f;
  // The editor's old 4.21 m grid has seven small canopies that cross the
  // new glazing and a vertical line down the centre of the door. Replace
  // that set only. Keep custom edits including any other panels and rods.
  const f1={...f, southSix:true, height:44.94-g, material:"concrete"};
  if(f.panels?.length>=21 && f.members?.length>=21 &&
    f.panels.slice(0,21).every((v,i)=>v.kind==="steel" && v.thickness===(i%3===0?.06:.02) && v.zs?.[0]===2.46) &&
    f.members.slice(0,21).every((v,i)=>v.kind==="dark" && v.size===(i%3===0?.02:.03) && v.zs?.[0]===[.07,3.13,6.52][i%3])) {
    f1.panels=f.panels.slice(21);
    f1.members=f.members.slice(21);
  }
  return f1;
}

export function southSixRoof(m, f, ring, g, night, collider) {
  if(!f.southSix)return;
  const roof=g+f.height;
  const edge=wallFrame(m,ring[0],ring[1],-1,roof);
  const w=edge.length, d=Math.hypot(ring[3][0]-ring[0][0],ring[3][1]-ring[0][1]);
  const tint=(r,g,b)=>tintBy([r,g,b,1],1-night*.69);
  const surface=tint(.442,.562,.552), metal=tint(.645,.665,.677), dark=tint(.323,.359,.382);
  const top=tint(.824,.818,.771), wall=tint(.783,.779,.732);
  // Everything, down to the raised duct runs, sits inside the host rectangle.
  const box=(x,y,w,d,lo,hi,c,solid=true)=>{
    if(m)edge.band(x,x+w,lo,hi,y,y+d,c);
    if(collider && solid)collider([edge.at(x,y),edge.at(x+w,y),edge.at(x+w,y+d),edge.at(x,y+d)],roof+lo,roof+hi);
  };
  box(.05,.05,w-.1,d-.1,0,.032,surface,false);
  for(const x of [0,w-.2]) {
    box(x,0,.2,d,.02,1.14,wall);
    box(x,0,.2,d,1.14,1.19,top);
  }
  for(const y of [0,d-.2]){
    box(.2,y,w-.4,.2,.02,1.14,wall);
    box(.2,y,w-.4,.2,1.14,1.19,top);
  }
  const service=(x,y,a,b,h)=>{
    box(x,y,a,b,.032,h,wall);
    box(x-.073,y-.073,a+.146,b+.146,h,h+.113,top);
    if(!m)return;
    edge.face(x+.22,x+Math.min(1.12,a*.64),.07,Math.min(h-.2,2.12),y+b+.016,dark);
    for(let i=0;i<4;i++)edge.face(x+.3,x+Math.min(1.05,a*.61),.37+.168*i,.437+.168*i,y+b+.024,metal);
  };
  service(4.72,59.93,5.56,3.88,3.98);
  service(2.86,28.32,3.31,4.07,2.71);
  const duct=(x,y,a,b,h)=>{
    const wide=a>b, len=Math.max(a,b);
    box(x,y,a,b,h-.42,h,metal);
    const bays=Math.ceil(len/3.55);
    for(let i=0;i<bays;i++) {
      const t=(i+.5)*len/bays;
      box(x+(wide?t-.054:.075),y+(wide?.075:t-.054),wide?.108:a-.15,wide?b-.15:.108,.03,h-.42,dark);
      if(m)box(x+(wide?t-.035:0),y+(wide?0:t-.035),wide?.07:a,wide?b:.07,h,h+.025,top,false);
    }
  };
  for(const [x,y,a,b,h] of [[.53,1.1,.67,26.91,2.38],[.53,31.24,.67,31.72,2.38],
    [9.05,.96,.74,58.92,2.39],[1.2,62.11,3.51,.58,2.38],[1.2,.97,7.85,.6,2.38],
    [1.2,31.2,1.66,.72,2.38],[1.21,8.43,7.81,.44,1.31],[4.72,25.89,4.32,.5,1.31],
    [1.2,36.62,7.84,.47,1.29],[4.56,51.64,4.49,.54,1.31]])duct(x,y,a,b,h);
  for(const [y,n] of [[2.42,12],[18.61,4],[34.45,4],[43.5,7],[54.12,2]]){
    for(let i=0;i<n;i++){
      const s=y+i*1.54;
      box(3.08,s,1.28,1.39,.03,.23,dark);
      box(3.02,s,1.41,1.39,.23,1.8,wall);
      if(!m)continue;
      box(3.1,s+.11,1.23,1.17,1.8,1.842,dark,false);
      for(let j=0;j<5;j++)box(3.14,s+.142+j*.23,1.13,.083,1.842,1.872,metal,false);
    }
  }
  for(let i=0;i<10;i++)box(11.93,22+i*1.28,.88,1.13,.03,1.305,i%2?metal:top);
}

// Survey coordinates of the north return and the row of bays are defined by
// the existing shell. No façade geometry is placed over the entrance path.
export function southSixFront(m,f,ring,ground,night) {
  const west=wallFrame(m,ring[3],ring[0],1,ground);
  const north=wallFrame(m,ring[2],ring[3],1,ground);
  const pal=(r,g,b)=>tintBy([r,g,b,1],1-night*.69);
  const trim=pal(.807,.795,.746), frame=pal(.654,.64,.595);
  const reveal=pal(.367,.318,.292), joint=pal(.421,.432,.45);
  const letters=[...(f.letters||[])], windows=[];
  const coords=(e,a,b,d=0)=>[toLngLat(e.at(a,d)),toLngLat(e.at(b,d))];
  const projected=(edge,p)=>(p[0]-edge.a[0])*edge.n[0]+(p[1]-edge.a[1])*edge.n[1];
  for(const w of f.windows||[]) {
    const p=toXY(w.coords[0]);
    if(w.kind!=="glass")windows.push(w);
    else if(Math.abs(projected(west,p))>.05 && Math.abs(projected(north,p))>.05)
      windows.push({...w,recess:.096,rows:[w.bottom+.46]});
  }
  const step=west.length/17;
  const door=(e,x,w,b,label)=>{
    windows.push({coords:coords(e,x-w/2,x+w/2),bottom:b,top:b+2.55,kind:"glassdoor",panes:2,
      rows:[b+2.13],recess:.356,frame:"bronzeSash"});
    for(const side of [-1,1]){
      const a=x+side*(w/2+.091);
      e.band(a-.087,a+.087,b-.52,b+2.66,-.034,.135,reveal);
    }
    e.band(x-w/2-.185,x+w/2+.185,b+2.55,b+2.96,-.018,.656,frame);
    e.band(x-w/2-.185,x+w/2+.185,b+2.93,b+2.98,-.018,.682,trim);
    e.face(x-w/2,x+w/2,b+2.55,b+2.615,.659,reveal);
    if(label) {
      const p=x+w/2+.46;
      e.band(p-.248,p+.248,b+1.42,b+1.75,.002,.048,pal(.571,.088,.083));
      letters.push({coords:coords(e,p-.148,p+.148,.049),z:b+1.5,size:.171,text:"S6",front:true,color:"white"});
    }
  };
  for(let i=0;i<17;i++){
    const a=i*step,x=a+step/2;
    const base=Math.max(.05,.66-.009*a);
    if(i%3===0) {
      west.band(a+.034,a+.378,-.21,f.height+.283,-.011,.162,trim);
      for(let j=0;j<4;j++)west.face(a+.035,a+.378,3.97+j*3.38,3.993+j*3.38,.164,joint);
    }
    for(let j=0;j<4;j++){
      if(j===0 && (i===0||i===2))continue;
      const lo=1.44+3.386*j, hi=lo+1.644;
      const width=i===0?2.24:2.7;
      const c=i===0?x+.19:x;
      windows.push({kind:"glass",coords:coords(west,c-width*.5,c+width*.5),bottom:lo,top:hi,panes:4,rows:[lo+.442],recess:.147,sill:.071});
      west.band(c-width*.5-.02,c+width*.5+.02,hi,hi+.067,-.01,.086,frame);
    }
    if(i===2)door(west,x,2.38,base,true);
    if(i===0) {
      windows.push({kind:"door",coords:coords(west,x-.61,x+.73),bottom:base,top:base+2.17,recess:.22});
      west.band(x-.7,x+.83,base+2.18,base+2.28,-.02,.22,frame);
    }
  }
  for(let j=1;j<4;j++) {
    const lo=1.44+3.386*j;
    windows.push({coords:coords(north,north.length-5.366,north.length-4.078),kind:"glass",bottom:lo,top:lo+1.64,panes:2,recess:.136,sill:.055});
  }
  door(north,north.length-4.83,2.16,.678,true);
  return {...f,windows,letters};
}
