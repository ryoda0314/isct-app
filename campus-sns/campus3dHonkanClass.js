import { diningFixture } from "./campus3dHonkanDining.js";

// Furniture is built in the same local frame as its seat and walking
// footprint. Positive y runs from the chair back towards the table.
function frame(m, r) {
  const [a,b,,e]=r, w=Math.hypot(b[0]-a[0],b[1]-a[1]), d=Math.hypot(e[0]-a[0],e[1]-a[1]);
  const u=[(b[0]-a[0])/w,(b[1]-a[1])/w], v=[(e[0]-a[0])/d,(e[1]-a[1])/d];
  const at=(x,y)=>[a[0]+x*u[0]+y*v[0],a[1]+x*u[1]+y*v[1]];
  const p=(x,y,z)=>[at(x,y),z];
  const slab=(x,y,X,Y,z,Z,col,side=col)=>m.prism([at(x,Y),at(X,Y)],[at(x,y),at(X,y)],
    [z,z],[Z,Z],{top:col,side},{bottom:true});
  // A sloping tube can lean along both axes, including in the back legs.
  function rod(x,y,z,X,Y,Z,t,col) {
    const h=t*.5;
    if (Math.abs(Z-z)<.001) {
      if (Math.abs(X-x)>.001) slab(Math.min(x,X),y-h,Math.max(x,X),y+h,z-h,z+h,col);
      else slab(x-h,Math.min(y,Y),x+h,Math.max(y,Y),z-h,z+h,col);
      return;
    }
    const corner=(a,b)=>[p(x+a,y+b,z),p(X+a,Y+b,Z)];
    const corners=[corner(-h,-h),corner(h,-h),corner(h,h),corner(-h,h)];
    corners.forEach(([b,t],i)=>{
      const [b1,t1]=corners[(i+1)%4];
      m.quad([b,b1,t1,t],null,col);
    });
  }
  return {m,w,d,p,at,slab,rod,normal:[-v[0],-v[1],0]};
}

// 429.10, 432.45 and 436.15 seconds: a shallow scoop in the shell;
// the centre of the top rail is visible through a recess in the back.
// The higher birch chairs have a rectangular hand slot instead.
function chair(F,z,top,T,style,color) {
  const {m,w,d,p,rod,slab}=F;
  const high=style==="highBack", lecture=style==="honkanPly";
  const seat=high?z+.695:lecture?z+.45:z+.793*.56;
  const chrome=T(lecture?"#8e938f":"#a1aaa9"), glint=T("#e1e3df");
  const fill=T(color), edge=T(lecture?"#565f5c":high?"#ac9269":color==="#ad685b"?"#854942":"#54786f");
  // Round the four corners and roll the leading edge down.
  const corners=[[.05,.21],[.12,.14],[.88,.14],[.95,.21],[.95,.866],[.895,.973],[.105,.973],[.05,.866]];
  const rim=corners.map(([x,y])=>p(w*x,d*y,seat+(y>.91?-.012:.009)));
  const hub=p(w*.5,d*.56,seat);
  for (let i=0;i<rim.length;i++) {
    const [a,e]=rim[i], [b,f]=rim[(i+1)%rim.length];
    for(const v of [hub,[a,e],[b,f]])m.vert(...v,[0,0,1],fill);
    m.quad([[a,e-.021],[b,f-.021],[b,f],[a,e]],null,edge);
  }
  if(lecture){
    // Side plates carry the moulded shells, on a pair of black runners.
    const oak=T("#beab89"), runner=T("#494947");
    for(const x of [.011,w-.028]){
      slab(x,.009,x+.019,d-.012,z+.031,seat+.067,oak,T("#a58f6d"));
      slab(x-.003,.014,x+.023,d-.015,z,z+.034,runner);
    }
    slab(.024,d*.625,w-.024,d*.692,z+.152,seat-.028,oak);
    slab(w*.5-.033,.012,w*.5+.033,.073,seat-.023,seat+.071,chrome);
    // The short, dark fastening is visible below the centre of the shell.
    slab(w*.5-.025,.031,w*.5+.025,.038,seat+.066,seat+.075,runner);
  } else for (const sign of [-1,1]) {
    const x=w/2+sign*(w/2-.015), y=.074*d;
    rod(x,.054*d,z+.01,x,d*.17,seat-.01,.015,chrome);
    rod(x,.919*d,z+.01,x,d*.865,seat-.01,.015,chrome);
    if (!high) rod(x,.049*d,z+.011,x,.929*d,z+.011,.016,chrome);
    if (high) rod(x,.091*d,z+.266,x,.891*d,z+.266,.018,chrome);
    rod(x,.16*d,seat-.032,x,.87*d,seat-.032,.018,chrome);
    rod(x,.168*d,seat-.031,x,y,top-.025,.016,chrome);
  }
  if (high) {
    rod(.019,.884*d,z+.266,w-.019,.884*d,z+.266,.018,chrome);
    slab(.011,.018,w-.011,.041,top-.237,top-.074,fill,edge);
    slab(.011,.018,w-.011,.041,top-.039,top,fill,edge);
    for(const x of [.011,w*.5+.085])slab(x,.018,x+w*.5-.096,.041,top-.074,top-.039,fill,edge);
    return;
  }
  function section(t) {
    const k=Math.abs(t*2-1), x=.014+t*(w-.028), y=.008+.029*k*k;
    const zTop=top-.005-(lecture?.022*(1-k*k)+.004*k**8:.022*k**8+Math.max(0,1-14*k*k)*.033);
    const zBase=lecture?seat+.03:top-.212+.022*k**6;
    return [p(x,y+.032,zBase),p(x,y,zTop),p(x,y+.016,zTop),p(x,y+.048,zBase)];
  }
  let prev=section(0);
  m.quad(prev,null,edge);
  const base=fill.map((x,i)=>i===3?x:x*.81);
  for (const t of (lecture?[.12,.5,.88,1]:[.045,.355,.425,.5,.575,.645,.955,1])) {
    const to=section(t);
    for(let j=0;j<4;j++){
      const k=(j+1)%4;
      const panel=[prev[j],to[j],to[k],prev[k]];
      if(j===1||j===3) m.quad(panel,null,edge);
      else {
        const nx=(j===0?1:-1);
        m.quadColors(panel,F.normal.map(n=>n*nx),j===0?[base,base,fill,fill]:[fill,fill,base,base]);
      }
    }
    if (!lecture) {
      const strip=([xy])=>[[xy,top-.01],[xy,top+.002]];
      const [a,b]=strip(prev[1]),[c,d]=strip(to[1]);
      m.quad([a,c,d,b],null,glint);
    }
    prev=to;
  }
  m.quad(prev,null,edge);
  if(lecture){
    // Short dark fastener on the outside of the back, below the dip
    // along the top edge (near chairs on the M-B101 sheet).
    m.quad([p(w*.5-.021,.0316,seat+.094),p(w*.5+.021,.0316,seat+.094),
      p(w*.5+.021,.0306,seat+.104),p(w*.5-.021,.0306,seat+.104)],F.normal,T("#383b3d"));
  }
}

function topWithRim(F,z,color,edge) {
  const {w,d,p,m}=F;
  const outline=[[.014,.005],[w-.014,.005],[w-.005,.014],[w-.005,d-.014],
    [w-.014,d-.005],[.014,d-.005],[.005,d-.014],[.005,.014]];
  const rim=outline.map(([x,y])=>[x+(x<w*.5?-.005:.005),y+(y<d*.5?-.005:.005)]);
  for(let i=0;i<8;i++){
    const k=(i+1)%8;
    const a=p(...outline[i],z),b=p(...outline[k],z);
    const c=p(...rim[i],z-.006),e=p(...rim[k],z-.006);
    for(const v of [p(w*.5,d*.5,z),a,b])m.vert(...v,[0,0,1],color);
    for(const v of [p(w*.5,d*.5,z-.031),p(...rim[k],z-.031),p(...rim[i],z-.031)])m.vert(...v,[0,0,-1],edge);
    m.quad([a,b,e,c],null,color);
    m.quad([c,e,p(...rim[k],z-.031),p(...rim[i],z-.031)],null,edge);
  }
}

function table(F,z,top,T,{style,cards}) {
  const {w,d,slab,rod}=F;
  const chrome=T("#989e9a"), dark=T("#514f48");
  topWithRim(F,top,T("#e7e5d5"),T("#beb9a8"));
  // Counter at the stone piers and paired tables, IMG_1381 432.45 s.
  if(cards){
    const card=T("#eee8cb"),face=T("#eed56b"),small=T("#826451");
    for(const q of cards){
      const counter=style==="honkanCounter";
      const y=counter?d-.052:d*.5;
      const plate=(x0,y0,x1,y1,a,b,color)=>{
        if(counter)slab(q+x0,y+y0,q+x1,y+y1,top+a,top+b,color);
        else slab(q+y0,y+x0,q+y1,y+x1,top+a,top+b,color);
      };
      plate(-.062,-.029,.062,.029,0,.01,chrome);
      plate(-.069,-.004,.069,.004,.008,.204,card);
      plate(-.066,-.005,.066,.005,.011,.119,face);
      for(const h of [.065,.097,.141,.178])plate(-.048,-.007,.05,.007,h,h+.006,small);
    }
  }
  if(style==="honkanCounter"){
    const n=Math.ceil(w/1.88);
    for(let i=0;i<=n;i++){
      const x=.064+i*(w-.128)/n;
      rod(x,d*.54,z+.024,x,d*.54,top-.032,.041,chrome);
      slab(x-.025,.016,x+.025,d-.012,z+.004,z+.033,chrome);
      if (i>0 && i<n)slab(x-.002,0,x+.002,d,top,top+.001,dark);
    }
    slab(.022,d*.48,w-.022,d*.6,top-.097,top-.032,chrome);
  } else {
    slab(.029,.026,w-.029,d-.026,top-.065,top-.032,dark);
    for (const x of [.046,w-.046]) for(const y of [.043,d-.043]){
      rod(x,y,z+.026,x,y,top-.042,.029,chrome);
      slab(x-.014,y-.014,x+.014,y+.014,z,z+.026,dark);
    }
  }
}

// The light legs visible through the open door at 106.40 s and the
// movable oak-topped desks of the university's M-B107 room sheet.
function seminar(F,z,top,T) {
  const {w,d,slab,rod}=F;
  const enamel=T("#e6e5dc"), metal=T("#c4c4bd"), shadow=T("#40403c");
  topWithRim(F,top,T("#e2c9ad"),T("#bfa386"));
  slab(.04,.065,w-.04,d-.059,top-.079,top-.027,metal);
  for(const x of [.045,w-.045]){
    slab(x-.019,.028,x+.019,d-.028,top-.064,top-.024,enamel);
    for(const y of [.047,d-.047]){
      rod(x,y,z+.056,x,y,top-.052,.033,enamel);
      slab(x-.018,y-.027,x+.018,y+.027,z,z+.056,shadow);
    }
  }
}

function board(F,z,top,T,it) {
  const {w,d,slab,rod}=F;
  const wall=T(it.room===104?"#748677":"#859781"), seam=T("#5f6c62"), frame=T("#c9cecb"), black=T("#2e3131");
  const mid=w/2-it.shift, start=mid-it.width/2, end=mid+it.width/2;
  slab(0,0,w,d*.32,z,top,wall);
  slab(0,.051,w,.068,z,z+.082,seam);
  for(let x=.42;x<w;x+=1.35)slab(x,.051,x+.008,.054,z,top,seam);
  for(let y=2.12;y<top-z;y+=1.19)slab(0,.051,w,.055,z+y,z+y+.009,seam);
  const storageX=(it.room===107?3.99:-3.99)*(it.rear?-1:1);
  if(it.rear || it.room===104){
    const x=w/2+storageX;
    slab(x-.94,.055,x+.94,.087,z,z+2.126,seam);
    for(const a of [x-.919,x+.01]){
      slab(a,.088,a+.91,.108,z+.017,z+2.106,wall);
      slab(a+.768,.109,a+.866,.158,z+.975,z+1.006,frame);
    }
  }
  // Two pairs of framed sliding panels with a common aluminium return.
  const sill=z+(it.room===104?.955:.852), height=1.745;
  slab(start,.057,end,.094,sill+.021,sill+height-.01,black);
  for(const x of [start,mid-.024,end-.048])
    slab(x,.092,x+.048,d,sill,sill+height,frame);
  for(const y of [0,.861,1.718])
    slab(start,.089,end,d,sill+y,sill+y+.027,frame);
  for(const x of [start+.049,mid+.025])for(const y of [.031,.892])
    slab(x,.095,x+it.width/2-.075,.127,sill+y,sill+y+.82,T(y>.8?"#314c3b":"#34503d"));
  slab(start-.016,.089,end+.016,d+.049,sill-.026,sill+.011,frame);
  for(const x of [start+.293,mid+.176]){
    slab(x,.146,x+.168,.199,sill+.011,sill+.052,T("#e5a377"));
    slab(x+.19,.148,x+.295,.19,sill+.013,sill+.044,T("#f4d4c2"));
    slab(x+.865,.058,x+1.09,.101,sill-.078,sill-.026,frame);
  }
  if(it.rear)return;
  // The green perforated finish ends at two exposed concrete jambs.
  // Stay inside the east and west glass line at 5.96 m.
  const face=T("#999793"), tie=T("#686868");
  for(const x of [-.587,w+.014]){
    slab(x,.014,x+.571,.119,z,top,face);
    for(let row=0;row<6;row++)for(const y of [x+.127,x+.449]){
      const h=z+.306+.678*row;
      if(h<top-.014)slab(y,.119,y+.02,.123,h,h+.019,tie);
    }
    for(let h=z+1.319;h<top;h+=1.348)
      slab(x,.119,x+.571,.123,h,h+.008,tie);
  }
  const charcoal=T("#171823"), trim=T("#34323e");
  for(const x of [start-.125,end+.125]){
    const h=sill+height;
    slab(x-.126,.06,x+.126,.281,h-.016,h+.208,black);
    slab(x-.116,.281,x+.116,.296,h+.003,h+.196,charcoal);
    slab(x-.013,.296,x+.019,.299,h+.06,h+.071,frame);
    slab(x-.076,.076,x+.076,.211,h+.209,h+.28,trim);
    rod(x-.055,.165,h+.251,x-.018,.239,h+.33,.038,black);
    rod(x+.055,.165,h+.251,x+.018,.239,h+.33,.038,black);
    rod(x-.023,.221,h+.324,x+.023,.221,h+.324,.035,charcoal);
  }
  // Control panels at the AV side. Paper rectangles only, no print.
  const paper=T("#dddccf");
  for(const [x,h,b,l] of [[w-.31,1.241,.179,.31],[w-.51,1.327,.143,.151],
      [w-.71,1.303,.176,.159],[.146,.97,.247,.374]]){
    slab(x,.112,x+b,.119,z+h,z+h+l,paper);
    slab(x+.015,.12,x+b-.021,.124,z+h+l-.049,z+h+l-.015,frame);
  }
  if(it.room===104){
    for(const a of [-.493,-.231,w+.117,w+.338]){
      const z0=z+1.035+.217*Number(a>0),width=.173;
      slab(a,.126,a+width,.13,z0,z0+.416,paper);
      slab(a+.012,.13,a+width-.017,.134,z0+.224,z0+.304,trim);
      for(let i=0;i<3;i++)slab(a+.024,.13,a+width-.028,.134,z0+.064+i*.042,z0+.078+i*.042,frame);
    }
    // Lower timber apron and the two pale fixtures above the speakers.
    slab(start-.355,.059,end+.355,.243,z,z+.193,T("#a58662"),T("#6f523e"));
    for(const x of [start+.22,end-.22])slab(x-.094,.055,x+.094,.136,z+3.518,z+3.702,paper);
  }
}

// A chair stored at the lectern. The back is a real open lattice.
function facultyChair(F,z,top,T) {
  const {w,d,slab,rod}=F;
  const polymer=T("#e1e2da"),metal=T("#868885"),rubber=T("#45484c");
  for(const x of [.035,w-.035]){
    for(const y of [.085,d-.067]){
      rod(w/2,d/2,z+.131,x,y,z+.058,.029,metal);
      slab(x-.026,y-.019,x+.026,y+.019,z,z+.059,rubber);
    }
    rod(x,.061,z+.468,x,.019,top,.028,polymer);
    rod(x,.176,z+.452,x,.176,z+.677,.023,metal);
    slab(x-.029,.053,x+.029,.353,z+.658,z+.693,polymer);
  }
  rod(w/2,d/2,z+.085,w/2,d/2,z+.492,.068,metal);
  slab(.038,.073,w-.038,d-.037,z+.444,z+.531,T("#738178"));
  for(let i=0;i<=14;i++){
    const x=.035+i*(w-.07)/14;
    rod(x,.051,z+.61,x,.019,top,.009,polymer);
  }
  for(let i=0;i<=12;i++){
    const t=i/12,y=.05-.032*t,h=z+.61+(top-z-.63)*t;
    rod(.034,y,h,w-.034,y,h,i%12?.009:.032,polymer);
  }
}

function ceilingFan(F,z,top,T) {
  const {w,d,slab,rod,m,at}=F;
  const metal=T("#cbcccb"),shell=T("#f4f0e9");
  const x=w*.5,y=d*.5;
  rod(x,y,z+.136,x,y,top,.031,metal);
  slab(x-.071,y-.071,x+.071,y+.071,top-.048,top,metal);
  for(let j=0;j<3;j++){
    const a=j*2*Math.PI/3;
    const end=(u,v)=>at(x+u*Math.cos(a)-v*Math.sin(a),y+u*Math.sin(a)+v*Math.cos(a));
    const h=z+.104;
    m.prism([end(.07,.054),end(.645,.103)],[end(.07,-.04),end(.645,-.046)],
      [h,h+.043],[h+.014,h+.057],{top:shell,side:metal},{bottom:true});
  }
  // Tapered lower cover, short barrel and mounting collar.
  const ring=(r,i,h)=>F.p(x+r*Math.cos(i*Math.PI/6),y+r*Math.sin(i*Math.PI/6),z+h);
  for(const [r,b,R,u] of [[.004,0,.129,.056],[.129,.056,.137,.118],[.137,.118,.039,.201]])
    for(let i=0;i<12;i++)m.quad([ring(r,i,b),ring(r,i+1,b),ring(R,i+1,u),ring(R,i,u)],null,shell);
}

function equipment(F,z,top,T,style) {
  const {w,d,p,m,slab,rod}=F;
  const metal=T("#aaaead"), white=T("#f3f1e9"), dark=T("#494947");
  if(style==="honkanFan")return ceilingFan(F,z,top,T);
  if(style==="honkanFaculty")return facultyChair(F,z,top,T);
  if(style==="honkanAV"){
    const oak=T("#a26b40"), edge=T("#835431");
    slab(.055,.042,w-.055,d-.042,z,z+.065,dark);
    slab(.071,.049,w-.071,d-.049,z+.065,top-.166,oak,edge);
    slab(0,0,w,d,top-.166,top-.041,oak);
    slab(.006,.004,w-.006,.046,top-.041,top,edge);
    slab(.109,d-.048,w-.109,d-.037,z+.143,top-.224,oak);
    slab(w*.5-.05,d-.035,w*.5+.05,d-.011,top-.332,top-.304,dark);
    return;
  }
  if(style==="honkanRostrum"){
    const oak=T("#c7af8d");
    slab(.024,.018,w-.024,d-.018,z+.044,top-.025,oak);
    slab(.052,.037,w-.052,d-.037,z,z+.044,dark);
    slab(0,0,w,d,top-.025,top,T("#d7c3a5"));
    slab(.003,d-.016,w-.003,d-.012,top-.314,top-.305,T("#94826c"));
    for(const x of [.065,w-.089])slab(x,d-.018,x+.027,d-.01,z+.069,top-.054,T("#b49d7c"));
    return;
  }
  if(style==="honkanProjector"){
    slab(0,0,w,d,z,z+.109,white);
    slab(.115,.079,w-.115,d-.079,z+.11,z+.172,dark);
    rod(w*.5,d*.5,z+.172,w*.5,d*.5,top,.049,metal);
    // Rear ventilation grille, ceiling bracket and the ascending lead.
    slab(.025,d,w-.031,d+.007,z+.029,z+.083,T("#48474b"));
    for(let i=0;i<12;i++){
      const x=.038+i*.027;
      slab(x,d+.007,x+.007,d+.01,z+.026,z+.087,metal);
    }
    slab(.04,.123,w-.04,.229,top-.052,top,metal);
    const cable=T("#232633");
    rod(.122,.295,z+.085,.108,.322,z+.226,.017,cable);
    rod(.108,.322,z+.226,.166,.218,z+.312,.016,cable);
    rod(.166,.218,z+.312,.169,.217,top-.039,.015,cable);
    for(const x of [.063,w-.07])slab(x,d-.033,x+.056,d-.005,z-.018,z,dark);
    slab(.071,-.016,.146,.024,z+.019,z+.089,dark);
    for(let i=0;i<6;i++)slab(.224+i*.019,-.002,.232+i*.019,.001,z+.018,z+.091,metal);
    return;
  }
  if(style==="honkanPendant"){
    const light=T("lightStrip"),x=w*.5,y=d*.5;
    slab(x-.039,y-.039,x+.039,y+.039,top-.032,top,white);
    rod(x,y,z+.131,x,y,top-.029,.009,white);
    slab(x-.026,y-.026,x+.026,y+.026,z+.068,z+.145,white);
    const bulb=(j,r,h)=>p(x+Math.cos(j*Math.PI/3)*r,y+Math.sin(j*Math.PI/3)*r,z+h);
    for(let i=0;i<6;i++){
      m.quad([bulb(i,.014,0),bulb(i+1,.014,0),bulb(i+1,.052,.039),bulb(i,.052,.039)],null,light);
      m.quad([bulb(i,.052,.039),bulb(i+1,.052,.039),bulb(i+1,.029,.079),bulb(i,.029,.079)],null,light);
    }
    return;
  }
  const screen=style==="honkanScreen",h=screen?.147:.059;
  slab(0,0,w,d,z,z+h,white);
  for(const x of [w*.139,w*.861]) rod(x,d*.5,z+h,x,d*.5,top,.013,metal);
  if(screen) {
    slab(.054,.018,w-.054,d-.018,z-.023,z,dark);
    slab(.038,d-.013,w-.038,d+.006,z+.017,z+h-.009,T("#ffffff"));
    rod(.294,d*.5,z+h,.119,d*.5,top,.014,metal);
    rod(w-.294,d*.5,z+h,w-.119,d*.5,top,.014,metal);
  }
  else {
    slab(.179,.009,w-.179,d-.009,top-.049,top,white);
    m.quad([p(0,0,z-.002),p(w,0,z-.002),p(w,d,z-.002),p(0,d,z-.002)],[0,0,-1],T("lightStrip"));
  }
}

// Individually cut paper signs. Draw each stroke twice, lighter and
// reversed through the paper from inside the room. Seen from the street
// at 336.30..338.80 s and from within at 432.45 s.
const signs={
  "第":["2002","1141","2132","6052","6191","7182","13838525","2517878979","5359","5719"],
  "2":["13217183851989"],
  "食":["045094","5253","23838626","2484","232949","567889","8777"],
  "堂":["1122","5053","9172","05039395","3474753534","175797","5559","0999"],
  "売":["1292","5054","2474","16059596","37382909","66698998"],
  "店":["5051","1292","121709","5356","5494","3686893936"],
  "←":["410549","0595"],
  "↪":["516383","8553","950727253393"]
};
function paneLabels(F,z,it,T) {
  const {m,p,w,slab,normal}=F;
  const pitch=w/6;
  function label(symbol,col,y,fill,ink) {
    const x=w/2+col*pitch;
    slab(x-.223,0,x+.223,.005,z+y-.157,z+y+.157,T(fill));
    for(const line of signs[symbol]) {
      for(let j=2;j<line.length;j+=2) {
        const a=x+(Number(line[j-2])-4.5)*.031,b=z+y+(.5-Number(line[j-1])/10)*.263;
        const c=x+(Number(line[j])-4.5)*.031,d=z+y+(.5-Number(line[j+1])/10)*.263;
        const L=Math.hypot(c-a,d-b);
        if(L<.001) continue;
        const dx=(b-d)*.014/L,dz=(c-a)*.014/L;
        for(const face of [0,1]) {
          const h=face?.008:-.003;
          m.quad([p(a-dx,h,b-dz),p(a+dx,h,b+dz),p(c+dx,h,d+dz),p(c-dx,h,d-dz)],
            face?normal.map(n=>-n):normal,T(face?"#8b8b7d":ink));
        }
      }
    }
  }
  [..."第2食堂"].forEach((g,i)=>label(g,i-1.5,1.383,"#ece6ad","#426749"));
  if (it.arrow) {
    for (const [i,g] of [..."食堂売店"].entries())
      label(g,i%2-.5,i<2?.867:.478,"#fff9e7","#332f2f");
    label(it.turn?"↪":"←",-1.5,.681,"#fff9e7","#bb4932");
  }
}

// IMG_1381.MOV 433.30 s. The side facing the counter has a dark double
// frame and narrow round-headed rebates in the adjoining stonework.
function sideWall(F,z,Z,T,glazed,glassy) {
  const {w,d,p,at,m,slab,normal}=F;
  const stone=T("#b7aca4"), joint=T("#948983"), wood=T("#564945");
  const glass=T(glassy?"#98aaa7":"#817e76"), trim=T("#695d53");
  const wall=(a,b,y0,y1,base,hi,finish=stone)=>
    m.prism([at(a,y1),at(b,y1)],[at(a,y0),at(b,y0)],base,[hi,hi],
      {top:stone,side:finish,bottom:joint},{bottom:true});
  function pane(a,b,lo,hi,hj){
    (glassy||m).quad([p(a,d*.49,lo),p(b,d*.49,lo),p(b,d*.49,hj),p(a,d*.49,hi)],normal,glass);
  }
  // Courses terminate at the returns. There is no wall behind the panes.
  function pier(a,b){
    slab(a,0,b,d,z,Z,stone);
    for(let i=0;i<8;i++){
      const h=z+.47*i;
      slab(a,d,b,d+.003,h,h+.009,joint);
      for(let x=i%2?.48:.96;x<w;x+=.96)if(x>a && x<b)
        slab(x,d,x+.008,d+.002,h,h+.47,joint);
    }
  }
  const cap=glazed?z+2.967:z+2.55;
  if(glazed){
    const a=.398,b=w-a;
    pier(0,a);pier(b,w);
    slab(a,0,b,d,cap,Z,stone);
    slab(a,0,b,d,z,z+.474,stone);
    pane(a,b,z+.472,cap,cap);
    for(let i=0;i<=4;i++){
      const x=a+i*(b-a)/4;
      slab(x-.034,.063,x+.034,d+.021,z+.47,cap,wood);
    }
    for(const h of [.474,1.059,2.338,2.887])
      slab(a,.06,b,d+.02,z+h,z+h+.078,wood);
  } else {
    const H=z+2.256, R=.294, sill=z+.892;
    let last=0;
    for(let i=0;i<3;i++){
      const x=w*(i+.5)/3;
      pier(last,x-R);
      last=x+R;
      slab(x-R,0,x+R,d,z,sill,stone);
      slab(x-R-.044,-.036,x+R+.044,d+.044,sill-.042,sill,trim);
      for(const a of [x-R,x+R-.026])slab(a,.058,a+.026,d-.048,sill,H,wood);
      for(let j=0;j<12;j++){
        const u=(j-6)*Math.PI/12,v=(j-5)*Math.PI/12;
        const a=x+R*Math.sin(u),b=x+R*Math.sin(v);
        const l=H+R*Math.cos(u),r=H+R*Math.cos(v);
        wall(a,b,0,d,[l,r],Z);
        wall(a,b,.055,d-.056,[l-.023,r-.023],H+R+.001,wood);
        pane(a,b,sill,l-.024,r-.024);
      }
    }
    pier(last,w);
  }
  for(let i=0;i<8;i++){
    const h=z+.47*i;
    if(h>cap)slab(0,d+.002,w,d+.005,h,h+.009,joint);
  }
}

function northWall(F,z,Z,T) {
  const {w,m,p,slab}=F;
  const timber=T("#674d40"), black=T("#352d2a"), plaster=T("#cbb8aa");
  slab(0,0,w,.15,z,Z,plaster);
  slab(0,-.03,w,0,z+.83,z+.915,timber);
  slab(0,-.028,w,0,z,z+.18,black);
  for (const x of [.15,1.183,w-1.338,w-.237])slab(x,-.079,x+.077,0,z,Z,timber);
  slab(1.72,-.086,2.86,-.035,z,z+2.11,black);
  slab(1.772,-.098,2.807,-.085,z+.067,z+2.061,T("#49403e"));
  slab(2.046,-.104,2.535,-.098,z+1.66,z+1.685,T("#c6b18a"));
  slab(2.676,-.151,2.713,-.095,z+.83,z+1.043,T("#b4b6b2"));
  slab(1.456,-.14,3.18,0,z+2.173,z+3.18,black);
  // Blank signal, with a slight top-to-bottom tint. No video texture.
  const blue=T("#788695"), sky=T("#bfccd1");
  m.quadColors([p(1.514,-.145,z+2.224),p(3.127,-.145,z+2.224),
    p(3.127,-.145,z+3.122),p(1.514,-.145,z+3.122)],
    F.normal,[blue,blue,sky,sky]);
  for(const x of [.39,.825,w-1.153,w-.74]){
    slab(x,-.137,x+.294,0,z+2.16,z+2.283,T("#eee9df"));
    slab(x,-.146,x+.294,-.015,z+2.284,z+2.308,T("beamLit"));
  }
  // A round clock and its proud bezel above the two left sconces.
  for(let j=0;j<24;j++){
    const dot=(a,r,y)=>p(.723+r*Math.cos(a),y,z+2.982+r*Math.sin(a));
    const a=j*Math.PI/12,b=(j+1)*Math.PI/12;
    for(const v of [dot(0,0,-.038),dot(a,.164,-.038),dot(b,.164,-.038)])
      m.vert(...v,F.normal,T("#f2eeda"));
    m.quad([dot(a,.164,-.038),dot(b,.164,-.038),dot(b,.184,-.057),dot(a,.184,-.057)],null,black);
    if(j%2===0)m.quad([dot(a,.123,-.040),dot(a+.056,.123,-.04),dot(a+.056,.15,-.04),dot(a,.15,-.04)],F.normal,black);
  }
  for(const [a,r] of [[.68,.12],[-.81,.081]])m.quad([
    p(.714,-.044,z+2.98),p(.732,-.044,z+2.98),
    p(.732+r*Math.cos(a),-.044,z+2.98+r*Math.sin(a)),
    p(.714+r*Math.cos(a),-.044,z+2.98+r*Math.sin(a))],F.normal,black);
}

function ceiling(F,z,Z,T,it){
  const {w,d,slab,rod}=F;
  const enamel=T("#e5e2db"), shadow=T("#534944");
  if(it.style==="honkanLintel"){
    slab(0,0,w,d,z,Z,enamel);
    slab(0,-.009,w,d+.009,z+.294,z+.36,shadow);
    for (const x of [w/2-.944,w/2+.035]) {
      slab(x,-.021,x+.905,d+.021,z+.219,z+.453,T("#3b3633"));
      for(let j=0;j<5;j++)slab(x,-.025,x+.905,d+.025,z+.246+j*.04,z+.254+j*.04,T("#817a71"));
    }
    return;
  }
  slab(0,0,w,d,z+.03,z+.075,enamel);
  for(const x of [.157,w-.157])rod(x,d/2,z+.07,x,d/2,Z,.021,T("#b2b1a9"));
  const tube=it.lit?T("lightStrip"):T("#c2c0bd");
  for(const y of [.038,d-.038])slab(.021,y-.019,w-.021,y+.019,z,z+.031,tube);
}

export function honkanClassFurniture(m,f,it,r,z0,z1,T,glassy) {
  if(f.diningPlan && r.length===4 && it.style?.startsWith("b66"))
    return diningFixture(frame(m,r),z0,z1,T,it,glassy);
  if (r.length!==4 || z1-z0 < .35) return false;
  const style=it.style;
  if(f.classPlan){
    if (style==="honkanDesk") seminar(frame(m,r),z0,z1,T);
    else if(style==="honkanPly") chair(frame(m,r),z0,z1,T,style,it.color);
    else if(style==="honkanBoard")board(frame(m,r),z0,z1,T,it);
    else if(["honkanProjector","honkanScreen","honkanBlackboardLamp","honkanRostrum","honkanAV","honkanPendant","honkanFaculty","honkanFan"].includes(style))
      equipment(frame(m,r),z0,z1,T,style);
    else return false;
  } else if(f.diningPlan){
    if(style==="honkanDining" || style==="highBack")chair(frame(m,r),z0,z1,T,style,it.color);
    else if(style==="honkanTable" || style==="honkanCounter")table(frame(m,r),z0,z1,T,it);
    else if(style==="honkanDiningEnd")northWall(frame(m,r),z0,z1,T);
    else if(style==="honkanDiningSide")sideWall(frame(m,r),z0,z1,T,it.panel==="glazed",glassy);
    else if(style==="honkanPaneLabel")paneLabels(frame(m,r),z0,it,T);
    else if(style==="honkanStrip" || style==="honkanLintel")ceiling(frame(m,r),z0,z1,T,it);
    else return false;
  } else return false;
  return true;
}
