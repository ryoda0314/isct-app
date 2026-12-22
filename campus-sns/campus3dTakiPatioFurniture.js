import { plazaSpace } from "./campus3dTakiSpace.js";
import { tintBy } from "./campus3dEnvelope.js";

// The white stackable chairs face +B. The empty stacks just inside the
// glazing (IMG_0406 197.43, 201.40 s) show the dip across the top edge.
// Sections from the rolled front edge to the back: y, z, half width,
// y and z offsets at the sides, shell thickness and local exposure.
const sections=[
  [.265,.427,.214,-.010,.002,.014,.86],
  [.253,.442,.232,-.009,.004,.019,.99],
  [.196,.445,.243,    0,.006,.022,1],
  [   0,.436,.242,    0,.011,.022,.97],
  [-.042,.436,.241,   0,.012,.022,.94],
  [-.061,.436,.241,   0,.012,.022,.93],
  [-.139,.443,.241,.014,.012,.023,.89],
  [-.177,.465,.241,.024,.009,.019,.87],
  [-.193,.512,.240,.034,   0,.014,.93],
  [-.206,.666,.240,.047,.003,.012,.98],
  [-.229,.770,.239,.052,.012,.012,1],
  [-.249,.786,.228,.052,.014,.016,1]
];

function shell(g,white) {
  // Share smooth normals across each bend. Both sides have finite
  // thickness, including the little drainage opening in the seat pan.
  const rows=sections.map(([y,z,w,dy,dz])=>[-1,-.61,-.18,.18,.61,1].map(t=>
    [t*w,y+dy*t*t,z+dz*t*t]));
  const last=rows.length-1;
  const edge=tintBy(white,.89),inside=tintBy(white,.59);
  const points=rows.map((row,j)=>row.map((p,i)=>{
    const lo=rows[Math.max(0,j-1)][i],hi=rows[Math.min(last,j+1)][i];
    const [, ,w,dy,dz,t,k]=sections[j];
    const y=hi[2]-lo[2],z=lo[1]-hi[1],x=-2*p[0]*(dy*y+dz*z)/(w*w);
    const len=Math.hypot(x,y,z),n=[x/len,y/len,z/len];
    const q=p.map((v,d)=>v-n[d]*t);
    return {p,q,front:[...g.pt(p),g.world(n),tintBy(white,k)],
      back:[...g.pt(q),g.world(n.map(v=>-v)),tintBy(white,j<7?.62:j===7?.76:.93)]};
  }));
  const rim=(a,b,n,c=edge)=>g.face(a.p,b.p,b.q,a.q,n,c);
  for(let j=0;j<last;j++){
    const r=points[j],s=points[j+1];
    for(let i=0;i<5;i++){
      const a=r[i],b=s[i],c=s[i+1],d=r[i+1];
      if(j===4 && i===2){
        rim(a,b,[1,0,0],inside);
        rim(b,c,[0,1,0],inside);
        rim(c,d,[-1,0,0],inside);
        rim(d,a,[0,-1,0],inside);
        continue;
      }
      for(const v of [a,b,c,a,c,d])g.m.vert(...v.front);
      for(const v of [a,d,c,a,c,b])g.m.vert(...v.back);
      if(j===0)rim(a,d,[0,1,0]);
      if(j===last-1)rim(c,b,g.up,white);
    }
    rim(s[0],r[0],[-1,0,0]);
    rim(r[5],s[5],[1,0,0]);
  }
}

function chair(g,color) {
  const white=color(0xf2f3ee),pad=color(0x62635f),low=color(0xa5a7a4);
  shell(g,white);
  // Rear legs kick back further than the front pair. Taper the moulding
  // below the seat and shade both the socket and the ground contact.
  for(const side of [-1,1])for(const end of [-1,1]){
    const x=side*.239,y=end<0?-.251:.243;
    const ring=(u,v,z,h,d)=>[[u-h,v-d,z],[u+h,v-d,z],[u+h,v+d,z],[u-h,v+d,z]].map(g.pt);
    const base=ring(x,y,-.011,.0135,.014),foot=ring(x,y,.009,.0135,.014);
    const mid=ring(side*.233,end<0?-.204:.228,.201,.014,.017);
    const neck=ring(side*.223,end<0?-.151:.209,.438,.017,.024);
    const ns=[[0,-1,0],[1,0,0],[0,1,0],[-1,0,0]];
    for(let i=0;i<4;i++){
      const j=(i+1)%4,n=g.world(ns[i]),c=i===2+side?low:white;
      g.m.quad([base[i],base[j],foot[j],foot[i]],n,pad);
      g.m.quadColors([foot[i],foot[j],mid[j],mid[i]],n,[low,low,c,c]);
      g.m.quadColors([mid[i],mid[j],neck[j],neck[i]],n,[c,c,low,low]);
    }
  }
}

// IMG_0406 201.40, 203.39 and 206.36 s: pale cast cross, small dark
// levellers, a narrow stem and inset parallel slats in a bright rim.
// The slat pitch and foot profile are estimates from the foreshortened tops.
function table(g,color) {
  const rim=color(0xf2f1e7),stem=color(0xd9d8cf),shadow=color(0x797871),pad=color(0x393834);
  g.turn(0,0,[[.028,.054],[.074,.045,stem],[.09,.027,rim],
    [.681,.027,stem],[.704,.075,shadow],[.717,.075,stem]],10);
  for(let i=0;i<4;i++){
    const f=g.at(0,0,0,i*Math.PI/2);
    const a=[.027,-.032,.073],b=[.322,-.019,.038],c=[.322,.019,.038],d=[.027,.032,.073];
    const e=[.027,-.032,.03],l=[.322,-.019,.016],h=[.322,.019,.016],k=[.027,.032,.03];
    f.face(a,b,c,d,[.118,0,.993],rim);
    f.face(e,l,b,a,[.044,-.999,0],stem);
    f.face(h,k,d,c,[.044,.999,0],stem);
    f.face(l,h,c,b,[1,0,0],stem);
    f.face(e,k,h,l,f.down,shadow);
    f.tube([.301,0,-.013],[.301,0,.019],.016,pad,null,6);
  }
  g.turn(0,0,[[.714,.358],[.719,.372,stem],[.735,.375,rim],
    [.747,.366,rim],[.747,.353,rim],[.731,.353,shadow]],32,shadow);
  const under=i=>[.358*Math.cos(i*Math.PI/16),.358*Math.sin(i*Math.PI/16),.714];
  for(let i=1;i<31;i++){
    for(const j of [0,i+1,i])g.m.vert(...g.pt(under(j)),g.down,shadow);
  }
  const slats=[0xd5be98,0xcbb690,0xd2bc95,0xdcc7a2].map(color);
  for(let i=0;i<11;i++){
    const y=(i-5)*.064,lo=y-.0295,hi=y+.0295;
    const count=i===0||i===10?5:2;
    const width=v=>Math.sqrt(.353**2-v*v);
    for(let j=0;j<count;j++){
      const a=lo+(hi-lo)*j/count,b=lo+(hi-lo)*(j+1)/count;
      const w=width(a),u=width(b);
      g.face([-w,a,.744],[w,a,.744],[u,b,.744],[-u,b,.744],g.up,slats[i%4]);
    }
    for(const v of [lo,hi]){
      const w=width(v)*(v===lo?1:-1);
      g.face([-w,v,.731],[w,v,.731],[w,v,.744],[-w,v,.744],[0,v===lo?-1:1,0],shadow);
    }
  }
}

export function patioFurniture(m,f,groundAt,night=0) {
  const {type,a,b,yaw}=f.patioItem;
  const z=groundAt(f.groundRef);
  if(!Number.isFinite(z))return;
  const g=plazaSpace(m,z,[a,b],yaw);
  const k=(1-.53*night)/255;
  const color=v=>[(v>>16)*k,((v>>8)&255)*k,(v&255)*k,1];
  if(type==="chair")chair(g,color);
  else if(type==="table")table(g,color);
}
