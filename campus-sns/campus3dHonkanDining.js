import { textCells } from "./campus3dSignText.js";

// Planar details cost two triangles each. Sign lettering uses small
// polygon runs, never a texture or a captured frame.
function inset({p,m,normal},x,y,z,X,Z,col,reverse=false) {
  m.quad([p(x,y,z),p(X,y,z),p(X,y,Z),p(x,y,Z)],
    reverse?normal:normal.map(n=>-n),col);
}
function lettering(F,x,y,z,h,label,ink,reverse=false){
  const runs=textCells(label,h,{b:700});
  if(!runs)return;
  const dir=reverse?1:-1;
  for(const [a,b,w,d] of runs.rects){
    const u=x+dir*(a-runs.w/2);
    inset(F,u,y,z+b,u+w*dir,z+b+d,ink,reverse);
  }
}

// 437.90, 443.75, 450.13. Yellow return line, red queue and chevrons
// and three marked keep-clear boxes. Paint has no extra walking height.
function floorTape(F,z,T){
  const {p,m}=F;
  const red=T("#a5352c"),yellow=T("#f6e63c"),ink=T("#282527"), mat=T("#555154");
  const v=(x,y,h)=>p(x+30.597,y+34.682,z+h);
  function line(x,y,X,Y,width,col,h=.011,warning=false){
    const dx=X-x,dy=Y-y,L=Math.hypot(dx,dy);
    const point=(t,d)=>v(x+dx*t-dy*d*width/L,y+dy*t+dx*d*width/L,h);
    const patch=(a,b,c,d,fill)=>m.quad([point(a,-.5),point(b,-.5),point(c,.5),point(d,.5)],[0,0,1],fill);
    patch(0,1,1,0,col);
    if(warning){
      h+=.0012;
      const steps=Math.max(2,Math.round(L/.147));
      for(let j=0;j<steps;j++)patch(j/steps,(j+.51)/steps,(j+.83)/steps,(j+.32)/steps,ink);
    }
  }
  line(-29.38,-34.32,-29.38,-30.73,.054,yellow);
  line(-30.243,-34.212,-30.243,-33.042,.717,mat,.009);
  for(const x of [-30.54,-29.962])line(x,-34.196,x,-33.059,.014,ink);
  for(const t of [-30.03,-28.995])line(-19.228,t,-18.46,t,.961,mat,.009);
  for(const run of [
    [[-25.94,-30.432],[-26.303,-31.14],[-26.303,-34.052]],
    [[-26.303,-31.825],[-27.04,-31.825],[-27.04,-34.063]],
    [[-27.04,-31.825],[-27.58,-31.875],[-27.753,-32.128],[-27.753,-33.752]]
  ]) for(let i=1;i<run.length;i++)line(...run[i-1],...run[i],.045,red);
  for(const y of [-33.09,-32.32]){
    line(-26.904,y,-26.45,y,.286,T("#d45435"));
    line(-26.814,y,-26.562,y,.041,T("#f7edd8"),.013);
    for(const dy of [-1,1])line(-26.667,y+.084*dy,-26.556,y,.043,T("#f7edd8"),.013);
  }
  for(const [s,t,w,d] of [[-24.02,-30.066,.998,1.038],[-21.844,-30.007,1.055,1.043],[-20.03,-29.507,1.356,1.978]]){
    const x=s-w/2,y=t-d/2,X=s+w/2,Y=t+d/2;
    for(const a of [x,X])line(a,y,a,Y,.055,yellow,.012,true);
    for(const b of [y,Y])line(x,b,X,b,.055,yellow,.012,true);
    line(x,y,X,Y,.054,yellow,.014,true);
    line(x,Y,X,y,.054,yellow,.016,true);
  }
}

function drum(F,x,y,z,Z,r,R,shade,count=10) {
  const {m,p}=F;
  const point=(i,w,h)=>p(x+Math.cos(i*2*Math.PI/count)*w,y+Math.sin(i*2*Math.PI/count)*w,h);
  for(let j=0;j<count;j++){
    const a=point(j,R,Z),b=point(j+1,R,Z);
    m.quad([point(j,r,z),point(j+1,r,z),b,a],null,shade);
    for(const v of [p(x,y,Z),a,b])m.vert(...v,[0,0,1],shade);
  }
}

function belt(F,z,Z,T,n){
  const {w,d,slab}=F;
  const metal=T("#c5c2b8"), latch=T("#383633"), blue=T("#445eb6");
  for(let i=0;i<=n;i++){
    const x=.036+(w-.072)*i/n;
    drum(F,x,d/2,z+.003,z+.024,.155,.15,metal,16);
    drum(F,x,d/2,z+.024,z+.043,.15,.032,metal,16);
    drum(F,x,d/2,z+.04,Z,.032,.032,metal);
    drum(F,x,d/2,Z-.112,Z-.011,.035,.035,latch);
  }
  slab(.021,d/2-.003,w-.021,d/2+.003,Z-.098,Z-.021,blue);
}

function partition(F,z,Z,T,style,it,glassy){
  const {w,d,m,normal,p,slab}=F;
  const wood=T("#3d3232"),metal=T("#897a6c"),stone=T("#b6a99f");
  const glass=(a,b,h,H,y,opaque=false)=>{
    const mesh=opaque?m:(glassy||m);
    mesh.quad([p(a,y,h),p(b,y,h),p(b,y,H),p(a,y,H)],normal,T(opaque?"#bdc2bd":"#adbfbd"));
  };
  if(style==="Post"){
    slab(0,0,w,d,z,Z,wood);
    slab(0,-.004,w,.006,z+.036,Z,metal);
    return;
  }
  if(style==="Jamb"){
    slab(0,0,w,d,z,Z,stone);
    inset(F,0,-.001,z+.783,w,Z,T("#e2ddd1"),true);
    slab(.005,-.024,.066,.016,z+.717,Z,wood);
    slab(.011,-.037,w,-.011,z+.728,z+.802,wood);
    slab(0,-.025,w,.001,z,z+.71,T("#8b775a"));
    for(let k=0;k<6;k++)inset(F,0,-.026,z+.115*k,w,z+.115*k+.005,T("#c8b88c"),true);
    return;
  }
  if(style==="Transom"){
    const a=(w-2.097)/2,b=w-a;
    slab(0,0,w,d,z+.714,Z,stone);
    slab(0,0,a,d,z,z+.714,stone);
    slab(b,0,w,d,z,z+.714,stone);
    for(const h of [z,z+.666])slab(a-.062,-.024,b+.062,d+.012,h,h+.075,wood);
    for(let k=0;k<=4;k++){
      const x=a+(b-a)*k/4,h=k%2?.012:.035;
      slab(x-h,-.015,x+h,d,z,z+.693,wood);
    }
    glass(a,b,z+.069,z+.666,d*.31);
    slab(.38,-.061,1.018,-.042,z-.371,z-.012,T("#ad4837"));
    lettering(F,.688,-.064,z-.245,.157,"← 出口",T("#f6f2e7"),true);
    for(const x of [.452,.951])slab(x,-.06,x+.016,.009,z-.038,z+.025,metal);
    return;
  }
  if(style==="Leaf"){
    slab(.004,0,w-.004,d,z,z+.202,wood);
    for(const h of [z+.974,Z-.085])slab(0,0,w,d,h,h+.085,wood);
    for(const x of [.032,w/2,w-.032]) {
      const a=x===w/2?.016:.034;
      slab(x-a,.002,x+a,d,z,Z,wood);
    }
    for(const h of [z+.56,z+1.53])slab(.019,.018,w-.019,d-.012,h,h+.025,wood);
    glass(.028,w-.028,z+.158,Z-.08,d*.58,true);
    const x=it.sign>0?w-.073:.073;
    slab(x-.028,d,x+.028,d+.061,z+.89,z+.953,metal);
    return;
  }
  // Second serving opening, between the till and the noodle hatch.
  slab(0,0,w,d,z,z+.947,T("#836147"));
  slab(0,0,w,d,z+1.97,Z,stone);
  for(const x of [.0,w-.125])slab(x,0,x+.124,d,z+.947,z+1.97,wood);
  slab(0,-.13,w,d+.109,z+.904,z+.963,T("#c9c7ba"));
  glass(.116,w-.116,z+.965,z+1.96,.082);
}

// B66, 2026-11-16. All geometry uses the same local frames as the
// walkable floor plan. The front of a fixture lies on its positive y face.
export function diningFixture(F,z,Z,T,it,glassy){
  const style=it.style.slice(3);
  switch(style){
    case "Paint": floorTape(F,z,T); break;
    case "Belt": belt(F,z,Z,T,it.n); break;
    case "Post": case "Transom": case "Leaf": case "Jamb": case "Service":
      partition(F,z,Z,T,style,it,glassy); break;
    case "Water": case "Cart": station(F,z,Z,T,style,it); break;
    case "Soda": vending(F,z,Z,T); break;
    case "Sort": bins(F,z,Z,T); break;
    case "Recycle": recycling(F,z,Z,T); break;
    case "Return": case "Noodle": hatch(F,z,Z,T,style); break;
    case "Easel": menu(F,z,Z,T,it.hinged); break;
    case "Stack": spare(F,z,Z,T,it); break;
    case "ExitSign": case "Stand": case "Apron": case "Cladding":
      signsAndTrim(F,z,Z,T,style,it); break;
    case "Till": case "Counter": case "Tray": cashier(F,z,Z,T,style); break;
    case "Ceiling": case "Screen": case "TilePier": inner(F,z,Z,T,style); break;
    default: return false;
  }
  return true;
}

// 425.22 and 426.85 s, a wheeled tray dispenser on either side.
function station(F,z,Z,T,style,it){
  const {slab,w,d}=F;
  const steel=T("#a6a5a2"),dark=T("#404041"),white=T("#e4e0d8");
  for(const a of [.044,w-.044])for(const b of [.061,d-.061]){
    slab(a-.014,b-.025,a+.014,b+.025,z+.026,z+.094,steel);
    slab(a-.017,b-.035,a+.017,b+.032,z,z+.052,dark);
  }
  if(style==="Cart"){
    const green=T("#d9dfb9"),body=T("#bac092");
    slab(.008,.011,w-.008,d-.011,z+.09,Z-.179,green,body);
    inset(F,.013,d-.009,z+.1,w-.013,Z-.18,green);
    slab(0,0,w,d,Z-.185,Z-.127,steel);
    for(const x of [.011,w-.03])slab(x,.003,x+.018,d-.003,Z-.132,Z-.076,steel);
    for(let i=0;i<17;i++){
      const y=.035+i*(d-.07)/16;
      slab(.033,y-.009,w-.033,y+.009,Z-.127,Z-.063,white);
      const {p,m}=F;
      for(let j=0;j<6;j++){
        const pt=(k,v)=>p(.041+(w-.082)*k/6,y+v,Z-.027-.033*Math.sin(k*Math.PI/6));
        m.quad([pt(j,-.008),pt(j+1,-.008),pt(j+1,.008),pt(j,.008)],null,white);
      }
      for(const x of [.035,w-.087])slab(x,y-.012,x+.053,y+.012,Z-.064,Z-.022,T("#e8e8df"));
      for(const x of [.046,w-.072])slab(x,y-.012,x+.028,y+.012,Z-.022,Z,T("#fafaf3"));
    }
    return;
  }
  const lid=T("#cbc7c4");
  slab(.022,.016,w-.022,d-.037,z+.07,z+.112,dark);
  slab(0,0,w,d,z+.109,z+.807,T("#ddd9d2"));
  inset(F,.023,d+.002,z+.128,w-.023,z+.777,T("#e1ddd8"));
  slab(.017,d,.057,d+.021,z+.536,z+.756,dark);
  slab(0,0,w,d,z+.803,z+.822,dark);
  slab(0,0,w,d-.14,z+.822,Z,lid);
  for(const x of [0,w-.093]) slab(x,d-.14,x+.093,d,z+.823,Z,lid);
  slab(.092,d-.14,w-.092,d,z+.823,z+.921,steel);
  inset(F,.091,d-.138,z+.929,w-.091,z+1.139,dark);
  slab(.092,d-.144,w-.092,d,z+1.145,Z,lid);
  for(const x of [.178,.306])slab(x,d-.096,x+.03,d-.052,z+1.091,z+1.144,dark);
  inset(F,.127,d+.002,z+1.258,w-.127,z+1.411,T("#757578"));
  for(const x of [.196,.276])slab(x,d+.004,x+.041,d+.017,z+1.297,z+1.34,white);
  if(it.off){
    inset(F,.041,d+.022,z+1.215,w-.041,z+1.502,T("#f8e859"));
    lettering(F,w/2,d+.024,z+1.291,.109,"停止中",T("#763d30"));
  }
}

// 439.22 / 440.38 s. The front display is a shallow, back-lit case.
// The curved fronts share vertices along the ribs, with a separate lip,
// neck and cap. Colour groups stand in for the changing product mix.
function vending(F,z,Z,T) {
  const {w,d,slab,m,p}=F;
  const white=T("#e7e1ce"), shade=T("#bdb9ab"),rim=T("#89877c");
  const dark=T("#262326"),silver=T("#a8a5a1"),milk=T("#f8f7f4");
  const fade=(c,f)=>[Math.min(1,c[0]*f),Math.min(1,c[1]*f),Math.min(1,c[2]*f),c[3]];
  const face=(a,b,h,H,col,y=0)=>inset(F,a,d+y,z+h,b,z+H,col);
  const circle=(x,h,rx,rz,y,c,n=16)=>{
    const at=i=>p(x+rx*Math.cos(i*Math.PI*2/n),d+y,z+h+rz*Math.sin(i*Math.PI*2/n));
    for(let i=0;i<n;i++)for(const v of [p(x,d+y,z+h),at(i),at(i+1)])m.vert(...v,F.normal.map(v=>-v),c);
  };
  for(const x of [.064,w-.124])for(const y of [.051,d-.155])slab(x,y,x+.063,y+.081,z,z+.085,dark);
  slab(.009,.012,w-.01,d-.08,z+.075,Z,white,shade);
  for(const x of [0,w-.047])slab(x,.029,x+.047,d,z+.08,Z,white);
  slab(.045,d-.081,w-.046,d,z+.075,z+.831,white);
  face(.049,w-.05,.832,1.826,T("#ecebfa"),-.078);
  slab(0,d-.081,w,d,Z-.034,Z,white);
  const palette=["#b04148","#ebbd68","#be5387","#eae1c8","#e1c644","#423c61",
    "#f2ead7","#69869e","#779645","#4777ba","#bcbccb","#70455d"].map(x=>T(x));
  const left=.052,pitch=(w-2*left)/12,blue=T("#618bcd");
  for(let row=0;row<3;row++){
    const h=.836+row*.324;
    const label=row===0?blue:T(row===1?"#bc6059":"#679cce");
    slab(.038,d-.08,w-.038,d-.008,z+h,z+h+.056,white);
    face(.04,w-.04,h+.058,h+.077,label,-.069);
    face(.043,w-.043,h+.078,h+.308,row===0?blue:T("#e4ddda"),-.077);
    face(.043,w-.043,h+.302,h+.316,T("lightStrip"),-.041);
    for(let j=0;j<12;j++){
      const x=left+(j+.5)*pitch,can=row===0||(j+row)%3===0;
      const top=h+(can?(row===0?.217:.255):.27),r=can?.034:.031;
      const body=palette[(j+row*5)%palette.length];
      const accent=j%3===0?T("#a33e3e"):j%3===1?T("#403742"):milk;
      const side=(t,height,b=1)=>p(x-r*b*Math.cos(t),d-.049+r*b*Math.sin(t),z+height);
      const stops=[.518,.969,1.127,1.016,1.314,.938,.561];
      function wrap(lo,hi,c,a=1,b=1){
        for(let k=0;k<6;k++){
          const t=k*Math.PI/6,u=t+Math.PI/6;
          const l=fade(c,stops[k]),f=fade(c,stops[k+1]);
          const [nx,ny]=F.normal,A=(t+u)/2;
          const n=[ny*Math.cos(A)-nx*Math.sin(A),-nx*Math.cos(A)-ny*Math.sin(A),0];
          m.quadColors([side(t,lo,a),side(t,hi,b),side(u,hi,b),side(u,lo,a)],n,[l,l,f,f]);
        }
      }
      wrap(h+.078,h+.087,silver,.86,1);
      wrap(h+.087,top-.009,body);
      wrap(top-.009,top,milk,1,can?.928:.61);
      if(!can)wrap(top,top+.02,accent,.57,.57);
      // Narrow coloured bands and the light strip along the glass.
      const front=d-.049+r;
      inset(F,x-.019,front+.001, z+h+.091,x+.022,z+h+.101,accent);
      inset(F,x-.021,front+.002,z+top-.036,x+.021,z+top-.022,accent);
      const a=x-.018,b=x+.018,H=z+h+.127;
      m.quad([p(a,front+.002,H),p(b,front+.002,H+.012),
        p(b,front+.002,H+.039),p(a,front+.002,H+.027)],null,j%2?milk:accent);
      if(row===0){
        for(let i=0;i<2;i++)inset(F,x-.021,d-.075,z+h+.239+.031*i,x+.021,z+h+.248+.031*i,T("#b5cee8"));
      }
      circle(x,h+.026,.036,.021,-.006,rim,12);
      circle(x,h+.026,.032,.018,-.004,dark,12);
      for(let i=-1;i<=1;i++)face(x+i*.009-.003,x+i*.009+.003,h+.022,h+.031,T("#eea945"),-.002);
    }
  }
  // Coin slot, illuminated reader and return lever.
  slab(.058,d,.282,d+.017,z+.485,z+.801,silver);
  face(.076,.265,.685,.767,dark,.019);
  for(let j=0;j<4;j++)face(.095+.016*j,.102+.016*j,.715,.738,T("#9dbd5e"),.021);
  circle(.124,.609,.048,.046,.021,rim);
  circle(.124,.609,.041,.039,.022,silver);
  face(.094,.154,.604,.614,dark,.024);
  slab(.181,d+.023,.263,d+.049,z+.57,z+.593,T("#d99031"));
  for(const [x,y,w0,h] of [[.328,.53,.135,.10],[.527,.51,.14,.15]]){
    slab(x,d,x+w0,d+.048,z+y,z+y+h,dark);
    face(x+.021,x+w0-.021,y+.044,y+h-.018,x>.5?T("#cac9eb"):T("#496449"),.05);
    for(let i=0;i<3;i++)face(x+.045+i*.018,x+.056+i*.018,y+.019,y+.027,T("#9fdf5b"),.052);
  }
  face(.749,w-.084,.463,.792,rim,.002);
  face(.764,w-.099,.476,.779,T("#9aa88a"),.004);
  face(.77,.986,.555,.771,T("#526879"),.006);
  for(let i=0;i<4;i++)face(.783,.963-.025*(i%2),.606+i*.039,.629+i*.039,milk,.008);
  for(const a of [.788,.88])face(a,a+.082,.497,.568,white,.009);
  slab(.169,d+.001,w-.105,d+.031,z+.165,z+.377,rim);
  face(.19,w-.13,.183,.358,dark,.034);
  face(.196,w-.143,.252,.339,T("#534b41"),.036);
  slab(.17,d+.031,w-.105,d+.043,z+.156,z+.184,silver);
}

// At 440.38 s the student faces the grey bin. At 441.95 s the two
// separate holes in the cream lid can be seen beyond its curved edge.
function recycling(F,z,Z,T) {
  const {m,w,d,p,slab}=F,ink=T("#222126"),metal=T("#b6b39e");
  const curve=.229,base=Z-curve;
  for(const side of [0,1]){
    const a=w*side/2+.006,b=a+w*.5-.012,x=(a+b)*.5;
    const tone=T(side?"#b6b5a8":"#ddd3a3"),pad=T(side?"#7791a8":"#34476b");
    slab(a,0,b,d-.014,z+.016,base,metal);
    slab(a,0,b,d-curve,base,Z,tone);
    slab(a+.005,d-.027,b-.005,d,z+.032,base-.008,tone);
    const point=(s,u,r=0)=>p(s,d-curve+(curve+r)*Math.sin(u),base+(curve+r)*Math.cos(u));
    for(let j=0;j<12;j++){
      const u=j*Math.PI/24,v=(j+1)*Math.PI/24;
      m.quad([point(a,u),point(a,v),point(b,v),point(b,u)],null,tone);
      for(const k of [a,b]){
        const norm=[(k===b?1:-1)*-F.normal[1],(k===b?1:-1)*F.normal[0],0];
        for(const q of [p(k,d-curve,base),point(k,u),point(k,v)])m.vert(...q,norm,tone);
      }
      if(side&&j<9||!side&&j>8){
        const lo=side?a+.056:a+.008,hi=side?b-.056:b-.008;
        m.quad([point(lo,u,.002),point(lo,v,.002),point(hi,v,.002),point(hi,u,.002)],null,pad);
      }
    }
    for(const dx of side?[0]:[-.089,.089]){
      const r=side?.082:.055;
      const lip=(i,t)=>point(x+dx+t*r*Math.cos(i*Math.PI/10),.641+t*r/curve*Math.sin(i*Math.PI/10),.006);
      for(let j=0;j<20;j++){
        for(const q of [lip(0,0),lip(j,.5),lip(j+1,.5)])m.vert(...q,[0,0,1],ink);
        m.quad([lip(j,.5),lip(j,1),lip(j+1,1),lip(j+1,.5)],null,ink);
      }
    }
    if(side){
      inset(F,x-.079,d+.002,z+.448,x+.079,z+.697,T("#eee9d9"));
      for(const dx of [-.031,.031]){
        const c=T("#6f6558");
        inset(F,x+dx-.023,d+.004,z+.491,x+dx+.023,z+.617,c);
        inset(F,x+dx-.013,d+.004,z+.616,x+dx+.013,z+.642,c);
      }
    }else lettering(F,x,d+.005,base+.018,.045,"あきかん",T("#f2f2e5"));
    slab(a+.035,d,a+.064,d+.011,z+.371,z+.409,metal);
    for(const y of [.018,d-.078])slab(a+.031,y,b-.03,y+.056,z,z+.023,ink);
  }
}

function bins(F,z,Z,T) {
  const {w,d,slab,p,m}=F;
  const colors=["#d1c2a4","#a8a599","#c6b79f"];
  const count=colors.length,dark=T("#2a2929");
  for(let i=0;i<count;i++){
    const a=i*w/count+.004,b=(i+1)*w/count-.004;
    const c=T(colors[i]),base=Z-.177,half=(a+b)/2;
    slab(a,.006,b,d,z+.02,base,c);
    slab(a,.006,b,d-.255,base,Z,c);
    const face=(x,u,y=0)=>p(x,d-.255+.255*u+y,Z-.177*u+y);
    for(const x of [a,b])for(const v of [face(x,0),face(x,1),p(x,d-.255,base)])m.vert(...v,[1,0,0],c);
    m.quad([face(a,0),face(b,0),face(b,1),face(a,1)],null,c);
    const stripe=T("#ead24e");
    m.quad([face(a+.025,.65,.001),face(b-.025,.65,.001),face(b-.025,.936,.001),face(a+.025,.936,.001)],null,stripe);
    const hole=(x,r)=>face(half+.077*r*Math.cos(x),.339+.244*r*Math.sin(x),.003);
    for(let j=0;j<16;j++)for(const v of [hole(0,0),hole(j*Math.PI/8,1),hole((j+1)*Math.PI/8,1)])m.vert(...v,[0,0,1],dark);
    slab(a+.031,d,a+.05,d+.011,z+.438,z+.457,T("#73706c"));
  }
}

// Looking south at 439.22 s. Return hatch on the right and closed
// noodle station on the left. A deep stainless reveal catches the light.
function hatch(F,z,Z,T,style){
  const {w,d,slab}=F, ret=style==="Return";
  const casing=T("#cbbca2"),ink=T("#372b27"),dark=T("#574435"),bright=T("#e3c88c");
  const wood=T(ret?"#90785d":"#806343"),white=T("#ebe7dd"),inox=T("#a6a39c");
  slab(0,0,w,.089,z,Z,casing);
  slab(0,.086,w,d,z+2.633,Z,T("#dbd0c3"));
  slab(0,.09,w,d,z,z+.113,inox);
  for(let j=0;j<4;j++){
    const x=w*j/4;
    slab(x+.004,.092,x+w/4-.004,d-.077,z+.109,z+.911,wood);
    inset(F,x+.13,d-.075,z+.286,x+w/4-.143,z+.583,T("#c1a071"));
  }
  slab(0,.086,w,d+.048,z+.879,z+.951,inox);
  slab(.04,d+.047,w-.044,d+.059,z+.932,z+.956,T("#eeece8"));
  for(const x of [0,w-.109])slab(x,.087,x+.109,d,z+.952,z+2.648,casing);
  slab(.11,.089,w-.11,.154,z+.95,z+2.017,T("#a19989"));
  if(ret){
    // The dark conveyor runs away from the opening. The labels on the
    // three small racks are in front of the illuminated rear lining.
    const black=T("#312f2e"),steel=T("#817c72"),cream=T("#e0dac6");
    slab(.119,.155,.695,d-.148,z+.96,z+1.964,black);
    slab(.129,.175,.675,d-.017,z+.951,z+.982,steel);
    for(let j=0;j<11;j++)slab(.152,.221+.046*j,.646,.234+.046*j,z+.98,z+.988,black);
    slab(.635,.169,w-.132,.195,z+1.223,z+1.982,T("#c7c3ad"));
    slab(.731,.188,w-.126,.334,z+.967,z+1.129,T("#6c665c"));
    for(let i=0;i<3;i++){
      const a=.768+i*.497;
      slab(a,.186,a+.471,.478,z+1.217,z+1.247,cream);
      for(const x of [a,a+.452])slab(x,.188,x+.019,.479,z+1.221,z+1.363,cream);
      slab(a,.473,a+.471,.494,z+1.215,z+1.289,cream);
      inset(F,a+.031,.236,z+1.282,a+.437,z+1.56,white);
      for(let j=0;j<4;j++)inset(F,a+.109+.066*j,.239,z+1.475,a+.147+.066*j,z+1.497,steel);
    }
    for(const x of [.868,1.399,1.911])for(let i=0;i<5;i++){
      const r=.009*(i%2),h=z+.959+i*.04;
      slab(x+r,.329,x+.362-r,.56,h,h+.036,T(i%2?"#bbb6a4":"#d1c8ac"));
    }
    slab(.739,.164,w-.108,.523,z+1.16,z+1.212,inox);
    slab(.144,d-.217,.697,d-.098,z+1.228,z+1.977,white);
    for(const h of [1.282,1.604]){
      inset(F,.193,d-.097,z+h,.645,z+h+.301,T("#e2c049"));
      for(let i=0;i<2;i++)inset(F,.251,d-.094,z+h+.177+i*.055,.599,z+h+.196+i*.055,ink);
      inset(F,.34,d-.093,z+h+.034,.545,z+h+.11,T("#a14233"));
    }
    for(const x of [.44,1.909])slab(x,.449,x+.112,.561,z+1.971,z+1.992,T("lightStrip"));
    inset(F,1.286,d-.073,z+.511,1.532,z+.882,white);
    for(let i=0;i<7;i++)inset(F,1.312,d-.071,z+.563+i*.04,1.489,z+.571+i*.04,dark);
    // A stand for bags sits next to the return on the east jamb.
    const s=.252;
    for(const x of [s-.14,s+.14])slab(x,d+.017,x+.014,d+.032,z+.037,z+1.13,inox);
    slab(s-.156,d-.02,s+.162,d+.129,z,z+.022,inox);
    slab(s-.128,d-.02,s+.122,d+.119,z+.021,z+.64,T("#dedbcf"));
    slab(s-.152,d+.019,s+.158,d+.039,z+.931,z+1.208,white);
    inset(F,s-.091,d+.041,z+1.073,s+.088,z+1.151,T("#485479"));
  } else {
    slab(.139,.12,w-.139,d-.279,z+.986,z+1.916,T("#906f52"));
    for(let j=0;j<7;j++){
      const x=.159+.33*j;
      inset(F,x,d-.236,z+1.711,x+.299,z+1.914,white);
      inset(F,x+.025,d-.232,z+1.767,x+.257,z+1.867,j%2?T("#c39252"):wood);
    }
    slab(.108,d-.031,w-.108,d+.006,z+.482,z+.893,T("#b18d6e"));
  }
  slab(.087,.121,w-.088,d,z+1.991,z+2.507,dark);
  const text=ret?"食器返却口":"Noodle", width=ret?1.76:1.457;
  inset(F,(w-width)/2,d+.002,z+2.101,(w+width)/2,z+2.383,bright);
  lettering(F,w/2,d+.006,z+2.146,.176,text,ink);
  slab(.092,.119,w-.092,d,z+2.506,z+2.656,wood);
  if(ret)for(const [i,ch] of [...text].entries()){
    const x=w/2+(.4*(2-i));
    inset(F,x-.183,d+.004,z+2.541,x+.183,z+2.889,T("#edc460"));
    lettering(F,x,d+.009,z+2.577,.273,ch,ink);
  }
}

function menu(F,z,Z,T,hinged){
  const {w,d,rod,slab,m,p}=F;
  const steel=T("#a29d94"),white=T("#faf4e7"),navy=T("#383449");
  if(hinged) {
    const trim=T("#28242a"),b=Z-z-.129,c=T("#e5c965");
    const panel=(x,h,X,H,ink,t=0)=>{
      const pt=(s,u)=>p(s*w,d-.036-.226*u+t,z+u);
      m.quad([pt(x,h),pt(x,H),pt(X,H),pt(X,h)],null,ink);
    };
    for(const x of [.023,w-.023]){
      rod(x,.028,z+.009,x,d-.036-.226*(Z-z),Z,.036,trim);
      rod(x,d-.029,z+.009,x,d-.036-.226*(Z-z),Z,.036,trim);
    }
    panel(0,.104,1,b+.122,trim);
    panel(.052,.201,.948,b+.069,navy,.003);
    panel(.089,.336,.911,b-.147,white,.006);
    for(let i=0;i<3;i++)panel(.138,.389+i*.046,.83-.05*(i%2),.408+i*.046,T("#af4b42"),.009);
    for(let i=0;i<4;i++)panel(.088+.204*i,b-.096,.265+.204*i,b+.015,c,.006);
    panel(.089,.256,.911,.304,c,.007);
    return;
  }
  const sign=(x,v)=>p(x,.053+(Z-v)*.186,v);
  for(const x of [.035,w-.035]){
    rod(x,d-.064,z+.041,x,.047,Z,.023,steel);
    rod(x,.036,z+.037,x,d-.025,z+.037,.027,steel);
    slab(x-.029,d-.069,x+.029,d-.016,z,z+.056,navy);
  }
  for(const h of [Z-.751,Z-.019])
    rod(.027,.05+(Z-h)*.186,h,w-.027,.05+(Z-h)*.186,h,.025,steel);
  function area(x,y,X,Y,c,depth=0){
    function a(i,j){
      const h=Z-j*(Z-z);
      const [q,r]=sign(i*w,h);
      return [q.map((u,k)=>u-depth*F.normal[k]),r];
    }
    m.quad([a(x,Y),a(X,Y),a(X,y),a(x,y)],null,c);
  }
  area(.043,.01,.957,.585,white);
  area(.079,.041,.921,.149,navy,.004);
  area(.121,.076,.79,.11,T("#e5cc82"),.006);
  area(.081,.16,.92,.37,T("#bc6851"),.004);
  area(.121,.178,.825,.331,T("#e6bc76"),.006);
  for(let i=0;i<4;i++)area(.09,.399+i*.039,.84,.417+i*.039,i%2?navy:T("#a03928"),.005);
  area(.071,.626,.912,.792,white);
  area(.18,.650,.83,.724,T("#94a293"),.004);
}

function spare(F,z,Z,T,{colors,posts}){
  const {w,d,slab,rod,m,p}=F;
  const chrome=T("#bbbcb3"),red=T("#ae685e"),green=T("#749891");
  // The two directions expose either the seat rim or the curved cut-out
  // of the back. These are nested shells, not additional usable seats.
  for(let j=0;j<colors.length;j++){
    const h=z+.437+.041*j,y=.232-.019*j;
    const color=colors[j]==="R"?red:green;
    for(const x of [.018,w-.018]){
      rod(x,y,z+.017+.041*j,x,y+.043,h,.014,chrome);
      rod(x,y+.413,z+.017+.041*j,x,y+.358,h,.014,chrome);
      rod(x,y+.358,h-.026,x,y+.405,h+.301,.014,chrome);
      rod(x,y,z+.017+.041*j,x,y+.416,z+.017+.041*j,.014,chrome);
      rod(x,y+.016,h,x,y+.364,h,.014,chrome);
    }
    slab(.021,y+.023,w-.021,y+.365,h-.014,h+.005,color);
    const top=Math.min(Z,h+.327);
    const back=(t,u)=>p(.017+(w-.034)*t,y+.393+.023*u-.027*(2*t-1)**2,
      top+u*.196-.025*Math.max(0,1-Math.abs(t-.5)*5));
    for(let k=0;k<6;k++){
      const a=k/6,b=(k+1)/6;
      for(const [v,V,c] of [[-1,-.068,color],[-.068,0,chrome]])
        m.quad([back(a,v),back(b,v),back(b,V),back(a,V)],null,c);
    }
  }
  if(posts){
    for(const x of [.115,w-.116]){
      drum(F,x,d+.074,z,z+.044,.131,.100,chrome,12);
      drum(F,x,d+.074,z+.044,z+.919,.023,.023,chrome);
      drum(F,x,d+.074,z+.857,z+.953,.029,.029,T("#55504e"));
    }
    slab(.158,d+.018,.249,d+.102,z+.033,z+.821,T("#e2ded5"));
  }
}

function cashier(F,z,Z,T,style){
  const {w,d,slab}=F;
  const white=T("#e7e1d4"),timber=T("#795134"),dark=T("#413b39"),metal=T("#b6b9b4");
  if(style==="Tray"){
    for(const x of [.045,w-.085])for(const y of [.048,d-.088])
      slab(x,y,x+.039,y+.039,z,Z-.041,white);
    slab(0,.006,w,d,Z-.042,Z,white);
    return;
  }
  const till=style==="Till",top=till?z+.81:z+.892;
  slab(.048,.052,w-.048,d-.056,z+.043,top,till?white:timber);
  slab(.052,.057,w-.052,d-.059,z,z+.053,dark);
  slab(0,0,w,d,top-.059,top,T("#d3b98a"));
  if(!till){
    for(let j=0;j<7;j++)slab(.089,.027+j*.119,w-.092,.127+j*.119,top,top+.039,T("#e1c99e"));
    slab(.02,.016,w-.02,.056,top,Z,timber);
    return;
  }
  for(const x of [.382,w-.392]){
    slab(x-.188,.166,x+.188,.447,top,top+.039,dark);
    slab(x-.028,.257,x+.029,.319,top+.033,Z-.096,metal);
    slab(x-.204,.301,x+.204,.36,Z-.25,Z,dark);
    inset(F,x-.183,.362,Z-.221,x+.183,Z-.026,T("#e8edec"));
    inset(F,x-.158,.365,Z-.192,x+.141,Z-.159,T("#87a2ac"));
    slab(x-.097,.546,x+.122,.734,top,top+.099,dark);
    slab(x-.097,.609,x+.122,.724,top+.098,top+.112,T("#a1453c"));
  }
  for(const x of [.148,w-.751])inset(F,x,d-.055,z+.12,x+.603,z+.691,T("#d2cfc7"));
  inset(F,.532,d-.052,z+.236,1.254,z+.601,T("#ece8e1"));
  lettering(F,.894,d-.049,z+.319,.153,"レジ",dark);
}

// The lower inner room has a shallow ridge. The cream-tile portal
// and two timber baffles can be seen together at 447.90 s.
function inner(F,z,Z,T,style){
  const {w,d,slab,m,p}=F;
  const enamel=T("#e2dfd2"),dark=T("#54413a"),tile=T("#cabd99"),joint=T("#90876c");
  if(style==="Screen"){
    slab(.027,.024,w-.026,d-.036,z,Z,dark);
    for(let i=0;i<22;i++){
      const x=w*i/22;
      slab(x,0,x+.026,d,z+.016,Z,T(i%2?"#975949":"#884838"));
    }
    return;
  }
  if(style==="TilePier"){
    slab(0,0,w,d,z,Z,tile);
    for(let h=z+.12;h<Z-.01;h+=.127)slab(-.002,-.002,w+.002,d+.002,h,h+.004,joint);
    for(const x of [.093,.215])inset(F,x,-.002,z,x+.004,Z,joint,true);
    return;
  }
  const a=w/2,wood=T("#695346");
  // The nominal floor is 2.798 m below the start of this ceiling.
  const h=x=>Z-.116-.324*Math.abs(x-a)/a;
  function panel(x,X,y,Y,down,col){
    const pt=(r,t)=>p(r,t,h(r)-down);
    m.quad([pt(x,y),pt(x,Y),pt(X,Y),pt(X,y)],null,col);
  }
  for(const [x,X] of [[0,a],[a,w]]){
    panel(x,X,0,d,0,enamel);
    for(let i=0;i<17;i++){
      const y=.13+i*1.179;
      panel(x,X,y,y+.046,.012,dark);
    }
    for(const t of [-23.353,-18.78]){
      const y=t+31.3475;
      panel(x,X,y-.177,y+.177,.126,tile);
      for(const j of [-1,1]){
        const q=y+j*.176;
        m.quad([p(x,q,h(x)),p(X,q,h(X)),p(X,q,h(X)-.126),p(x,q,h(x)-.126)],null,tile);
        for(let k=1;k<27;k++){
          const u=x+(X-x)*k/27,v=u+.006;
          panel(u,v,y-.177,y+.177,.127,joint);
          const r=q+j*.001;
          m.quad([p(u,r,h(u)),p(v,r,h(v)),p(v,r,h(v)-.126),p(u,r,h(u)-.126)],null,joint);
        }
      }
    }
  }
  for(const x of [.012,a-.017,w-.093]){
    const H=h(x);
    slab(x,0,x+.084,d,H-.058,H+.016,x<a-.2?dark:wood);
  }
  for(const y of [1.35,4.832,9.442,14.74,18.181]){
    for(const t of [y-.48,y+.48])slab(a-.007,t-.007,a+.008,t+.007,Z-.357,Z-.112,dark);
    slab(a-.102,y-.628,a+.102,y+.628,Z-.394,Z-.35,T("#adaca3"));
    for(const x of [a-.078,a+.036])slab(x,y-.61,x+.041,y+.61,Z-.438,Z-.393,T("lightStrip"));
  }
}

function signsAndTrim(F,z,Z,T,style,it){
  const {m,w,d,p,slab}=F;
  const wood=T("#493935"),ink=T("#363338"),metal=T("#a7a49e");
  const ivory=T("#ece7db"),yellow=T("#f2d169"),red=T("#ae4933");
  if(style==="ExitSign"){
    // Through the second opening, 426.85 and 427.23 s.
    slab(0,0,w,d,z,Z,T("#e3ca88"));
    for(const [i,g] of [..."←食器返却口"].entries()){
      const x=w/2+(2.5-i)*.387;
      inset(F,x-.179,d+.002,z+.387,x+.179,z+.72,i===0?ivory:yellow);
      lettering(F,x,d+.005,z+.411,.267,g,i===0?red:ink);
    }
    inset(F,w*.28,d+.002,z+.04,w*.577,z+.364,T("#d8dc91"));
    lettering(F,w*.428,d+.004,z+.068,.242,"出口",ink);
    lettering(F,w*.212,d+.004,z+.057,.281,"↓",red);
    for(const x of [.043,w-.058])slab(x,.017,x+.015,.028,Z,Z+.531,metal);
    return;
  }
  if(style==="Stand"){
    const blue=T("#41466e");
    for(const x of [.032,w-.032]){
      slab(x-.013,.02,x+.012,d-.02,z+.012,z+.043,metal);
      slab(x-.008,d*.49,x+.009,d*.49+.017,z+.02,Z,metal);
    }
    for(const [h,H] of [[.187,.777],[.86,1.492]]){
      const y=d*.57;
      slab(.018,y-.036,w-.018,y,z+h,z+H,ivory);
      for(const side of [-1,1]){
        const face=(a,b,A,B,t,col)=>inset(F,a,y+(side<0?-.036:0)+side*t,z+b,A,z+B,col,side<0);
        face(.031,H-.095,w-.031,H-.023,.002,blue);
        for(let i=0;i<4;i++){
          const a=h+.039+i*.113;
          face(.043,a,w-.054,a+.016,.002,i%2?blue:ink);
          face(.043,a+.037,w-.148,a+.049,.002,ink);
        }
      }
    }
    return;
  }
  if(style==="Apron"){
    slab(0,0,w,d,z,Z,T("#e2e1d7"));
    for(let j=0;j<7;j++)inset(F,.065,d+.001,z+.237+j*.059,w-.065,z+.254+j*.059,metal);
    return;
  }
  if(it.notice){
    slab(0,.004,w,d,z,Z,ivory);
    for(const x of [0,w-.043])slab(x,.057,x+.043,.084,z,Z,wood);
    slab(.042,.054,w-.042,.085,z+.025,z+.892,wood);
    inset(F,.061,.086,z+1.18,w-.061,z+2.04,T("#505681"));
    inset(F,.071,.087,z+1.885,w-.071,z+2.018,ivory);
    for(const h of [1.252,1.321,1.775])
      inset(F,.118,.088,z+h,w-.102,z+h+.037,ivory);
    lettering(F,w/2,.09,z+1.408,.218,"0円",ivory);
    slab(.146,.06,w-.146,.116,z+2.16,z+2.28,T("lightStrip"));
    return;
  }
  if(it.gallery){
    slab(0,0,w,d,z,Z,ivory);
    for(let i=0;i<9;i++)slab(w*i/9,.05,w*i/9+.048,.065,z,Z,wood);
    return;
  }
  // Thin wall lining only. Terminate at the actual doors, including the
  // secondary pair visible behind the two stacks in the return view.
  const position=t=>t+31.4305;
  const trim=T("#a28c65");
  for(const [lo,hi] of [[-31.402,-30.652],[-28.34,-26.56],[-24.224,-18.685],[-16.221,-11.76]]){
    const a=position(lo),b=position(hi);
    slab(a,0,b,.043,z,Z,ivory);
    slab(a,.041,b,.059,z,z+.729,T("#8e7854"));
    for(let j=0;j<6;j++){
      const h=z+.123*j;
      inset(F,a,.061,h,b,h+.007,T("#c3ad81"));
      for(let x=a+(j%2?.08:.20);x<b-.009;x+=.251)inset(F,x,.063,h,x+.007,h+.122,trim);
    }
    slab(a,.035,b,d,z+.727,z+.8,wood);
    for(let x=a;x<b-.031;x+=.974)slab(x,.04,x+.029,d,z+.802,Z,wood);
  }
  for (const t of [-29.51,-25.405,-17.45]){
    const x=position(t);
    slab(x-1.123,0,x+1.123,d,z+2.23,z+2.278,wood);
    for(const s of [-1,1]){
      const r=x+s*1.117;
      slab(r-.021,.005,r+.021,d,z,Z,wood);
    }
    slab(x-.017,.015,x+.017,d,z+2.27,Z,wood);
  }
  for (const t of [-20.39]){
    const x=position(t);
    slab(x-.211,.043,x+.221,.152,z+2.088,z+2.301,metal);
    slab(x-.201,.146,x+.21,.168,z+2.092,z+2.293,T("lightStrip"));
    inset(F,x-.303,.072,z+1.202,x+.302,z+2.006,T("#5c6397"));
    inset(F,x-.277,.075,z+1.821,x+.269,z+1.948,ivory);
    for(const h of [1.258,1.354,1.489])inset(F,x-.217,.075,z+h,x+.208,z+h+.036,ivory);
    const p0=(j,r)=>p(x+Math.cos(j)*r,.076,z+1.658+Math.sin(j)*r);
    for(let i=0;i<16;i++){
      const a=Math.PI*i/8,b=a+Math.PI/8;
      m.quad([p0(a,.081),p0(b,.081),p0(b,.126),p0(a,.126)],null,ivory);
    }
  }
}
