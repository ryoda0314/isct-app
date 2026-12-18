// Produce is modelled in unit packages. The displayed metre dimensions and
// pitch are applied together in the instanced pass, including the wrapping.
import { unit } from "./campus3dMarketGeometry.js";

const tape="#33579a", chalk="#fbf6e9", ink="#422d27", stem="#516836";
const tau=2*Math.PI,cos=Math.cos,sin=Math.sin;
function membrane(m,rings) {
  const count=rings[0].length;
  for(let j=1;j<rings.length;j++)for(let k=0;k<count;k++){
    const n=(k+1)%count;
    m.face([rings[j-1][k],rings[j-1][n],rings[j][n],rings[j][k]],"clear");
  }
}
// A band of fruit skin interpolates between two colours. The profile around
// the axis has five shallow ribs and a concave stem cavity on the apple.
export function orchard(m,x,y,bottom,rx,ry,h,apple=true,phase=0) {
  const curve=apple?
    [[.006,.08],[.049,.44],[.211,.842],[.45,.974],[.656,1],[.822,.898],[.91,.678],[.949,.422],[.869,.181],[.778,.012]]:
    [[.02,.11],[.079,.512],[.238,.849],[.466,1],[.683,.93],[.82,.738],[.902,.538],[.952,.24],[.918,.024]];
  const n=m.detail?16:8;
  const start=m.v.length/10;
  const profile=m.detail?curve:curve.filter((_,i)=>i===0||i===curve.length-1||i%2);
  for(let j=0;j<profile.length;j++) {
    const [z,r]=profile[j],lo=profile[Math.max(j-1,0)],hi=profile[Math.min(j+1,profile.length-1)];
    const dz=hi[0]-lo[0],dr=hi[1]-lo[1];
    for(let i=0;i<n;i++) {
      const a=tau*i/n+phase;
      const rib=cos(5*a+.16)*(.004+.025*z*z);
      const p=[x+rx*r*(1+rib)*cos(a),y+ry*r*(1+rib)*sin(a),bottom+(z+rib*.4*r)*h];
      const normal=unit([cos(a)*dz/rx,sin(a)*dz/ry,-dr/h]);
      const v=m.vertex(p,normal,45)*10;
      m.v[v+6]=.46+.27*cos(a+phase)+.116*sin(a*4.35+j*.37)+.102*(z-.5);
      m.v[v+7]=.85+.142*r+.023*sin(a*7-j*.811);
    }
  }
  for(let j=1;j<profile.length;j++)for(let i=0;i<n;i++) {
    const a=start+n*(j-1)+i,b=start+n*(j-1)+(i+1)%n;
    m.i.push(a,b,a+n,b,a+n,b+n);
  }
  if(!m.detail)return;
  if(apple)m.tube([[x,y,bottom+.778*h],[x+.031*rx,y-.077*ry,bottom+.913*h],
    [x+.128*rx,y-.036*ry,bottom+h]],[.052*rx,.041*rx,.031*rx],"#5d412b",6);
  else {
    m.oval(x,y,bottom+h*.93,rx*.113,ry*.114,h*.023,"#8c8849",6,3);
    for(let i=0;i<4;i++){
      const a=phase+i*tau/4;
      m.face([[x+.045*rx,y-.04*ry,bottom+h*.952],[x+rx*.24*cos(a),y+ry*.24*sin(a),bottom+h*.958],
        [x-.032*rx,y+.05*ry,bottom+h*.952]],"#668143",[0,0,1]);
    }
  }
}
function sticker(m,x,y,z,w,h,mat=chalk,stamp=tape){
  m.box(x,y,z,w,h,.009,mat);
  m.box(x,y+h*.322,z+.009,w,h*.21,.006,stamp);
  m.box(x-w*.207,y-.085*h,z+.009,w*.292,h*.091,.006,"#734c3f");
  for(let i=0;i<7;i++)m.box(x+w*(.008+i*.057),y-.198*h,z+.009,
    w*(i%2?.027:.014),h*.323,.006,ink);
}
function packageBody(m,h,top=.931,color="#fff7ec"){
  const edge=(w,d,z)=>
    [[-w+.072,-d],[w-.072,-d],[w,-d+.072],[w,d-.072],[w-.072,d],[-w+.072,d],[-w,d-.072],[-w,-d+.072]]
      .map(([x,y])=>[x,y,z]);
  m.loft([edge(.379,.366,.014),edge(.457,.451,h-.053),edge(.479,.477,h)],color);
  m.loft([edge(.453,.449,h-.03),edge(.452,.448,h+.041)],color==="#fff7ec"?"#ddd2c5":"#3a3835");
  if(!m.detail)return;
  const lid=[edge(.483,.481,h+.007),edge(.465,.458,top-.192),edge(.412,.409,top)];
  membrane(m,lid);
  m.face(lid.at(-1),"clear",[0,0,1]);
  for(const s of [-1,1]) {
    m.box(0,s*.47,h,.82,.013,.032,"#e3e0d2");
    for(let i=0;i<8;i++) {
      const x=(i-3.5)*.099;
      m.face([[x-.046,.48*s,h+.033],[x+.018,.48*s,h+.033],
        [x+.009,.463*s,top-.192],[x-.018,.463*s,top-.192]],"clear");
    }
  }
}
function bunch(m) {
  const n=4;
  for(let j=0;j<n;j++) {
    const y=.107*(j-1.5),q=j%2;
    m.tube([[-.395,y*.41,.756],[-.31,y*1.25,.461],[-.107,y*1.6,.299],
      [.162,y*1.8,.242+.119*q],[.35,y*1.95,.361+.102*q],[.432,y*2.13,.569+.121*q]],
      [.05,.095,.121,.119,.093,.037],j%2?1:2,m.detail?8:5);
    if(m.detail){
      m.oval(.435,y*2.13,.57+.121*q,.032,.052,.046,"#503b21",6,3);
      m.tube([[-.382,y*.48,.731],[-.372,y*.53,.838]],[.056,.039],"#948b34",5);
      if(!q)m.tube([[.242,y*1.87-.043,.361],[.327,y*1.94-.043,.453],[.391,y*2.03-.044,.552]],.007,"#bd8d25",4);
    }
  }
  m.tube([[-.395,.016,.698],[-.401,.014,.86],[-.349,.049,.938]],[.131,.083,.068],"#a29e43",7);
  if (m.detail){
    m.turned(-.349,.048,[[.919,.062],[.954,.057]],"#614e24",6);
    membrane(m,[m.rect(0,0,.061,.77,.66),m.rect(.017,0,.439,.976,.901),
      m.rect(.01,-.011,.693,.933,.806),m.rect(-.21,.024,.939,.573,.436)]);
    sticker(m,-.083,-.012,.707,.201,.362,"#f9e779","#446f72");
  }
}
function tomato(m) {
  // A shallow punnet with cherries, a scored cover and a narrow label.
  packageBody(m,.292,.906,"#3b3027");
  for(let layer=0;layer<(m.detail?2:1);layer++) {
    const n=layer?3:4;
    for(let j=0;j<n;j++)for(let i=0;i<n;i++){
      const x=(i-(n-1)*.5)*.206+.013*sin(i+6*j),
        y=(j-(n-1)*.5)*.204+.017*sin(j+4*i);
      const z=m.detail?.428+layer*.278+.018*sin(i*3+j*8):.512;
      m.oval(x,y,z,.106,.109,m.detail?.189:.235,(i+3*j+layer)%4?1:2,m.detail?8:6,m.detail?5:3);
      if(layer&&i%2===j%2){
        for(let l=0;l<5;l++){
          const a=l*tau/5+i;
          m.face([[x-.026,y,z+.186],[x+.063*cos(a),y+.06*sin(a),z+.17],[x+.017,y+.012,z+.196]],"#467142",[0,0,1]);
        }
      }
    }
  }
  if(m.detail)sticker(m,.24,.096,.909,.229,.287,cream,"#cc4834");
}
const cream="#fff6dc";
function mushroom(m) {
  packageBody(m,.315,.934,"#3b312d");
  for(let i=0;i<(m.detail?15:6);i++){
    const a=i*2.39996,r=.357*Math.sqrt(i/(m.detail?15:6)),x=r*cos(a),y=r*sin(a);
    const z=.626+.094*sin(i*3.201)+.068*cos(i*1.89),u=x*1.058,v=y*1.26;
    m.tube([[x*.52,y*.52,.25],[x*.79,y*.86,.476],[u,v,z]],
      [.049,.063,.046],"#ebe0c9",m.detail?6:4);
    m.oval(u,v,z,.124,.115,.128,i%4?1:"#b58a64",m.detail?8:6,m.detail?4:3);
  }
  if (m.detail) sticker(m,-.144,.042,.935,.43,.207,cream,ink);
}

// Leaves made of paired ribbons follow the head instead of intersecting
// it like radial spikes. Alternating crease heights catch adjacent lights.
function leafyHead(m) {
  m.oval(0,.014,.452,.432,.419,.442,2,m.detail?12:8,m.detail?7:4);
  if(!m.detail)return;
  for(let j=0;j<10;j++){
    const a=j*2.39996,inner=j<4,twist=sin(j*.756)*.331,r=inner?.437:.465;
    const leaf=(t,s)=>{
      const dist=t*(inner?2.746:2.205+.161*cos(5*j))+.196;
      const phi=a+s*.754*sin(t*2.49+.348)+t*twist;
      const radius=sin(dist)*(r-.01*Math.abs(s))+.037*t*cos(14*s+j)*t;
      return [radius*cos(phi),radius*sin(phi),.451-.442*cos(dist)+.019*sin(s*13+j+3*t)*t];
    };
    for(let i=0;i<5;i++) for(let k=-2;k<2;k++){
      const x=i/5,y=k/2;
      const p=leaf(x+.1,y+.25);
      p[2]-=.451;
      m.face([leaf(x,y),leaf(x,y+.5),leaf(x+.2,y+.5),leaf(x+.2,y)],
        inner||j%3===1?2:1,p);
    }
    const mid=[0,.22,.43,.609,.768,.906].map(t=>{
      const [x,y,z]=leaf(t,0);
      return [x*1.018,y*1.018,z*1.016];
    });
    m.tube(mid,[.027,.031,.024,.012,.007,.004],"#e5ecc2",4);
    if(j<4)continue;
    for(let i=1;i<4;i++)for (const s of [-1,1])
      m.tube([mid[i],leaf(.127+.198*i,s*.29),leaf(.251+.198*i,s*.508)],
        [.008,.005,.002],"#d3dfad",3);
  }
  const rings=[[.049,.24],[.21,.428],[.503,.495],[.808,.422],[.949,.171]].map(
    ([z,r])=>m.ring(0,.011,z,r,r,11,z*.447));
  membrane(m,rings);
  sticker(m,.015,-.014,.948,.236,.155,cream,"#5a7933");
}
// Slender vegetables are sold in clear sleeves. The cross section follows
// the long axis of the package, with tied ends and a printed paper band.
function sleeve(m,greens,root) {
  const radius=greens?.481:root?.38:.288;
  const contour=(y,z,w,h,t=0)=>Array.from({length:10},(_,i)=>{
    const a=tau*i/10;
    return [cos(a)*w+.012*sin(i*2+y),y+t*(.027*sin(i*4)),z+sin(a)*h];
  });
  const bag=[contour(-.495,.233,.382,.046,1),contour(-.427,.284,.439,.233),
    contour(-.021,.292,.467,radius*.721),contour(.366,.34,.484,radius),
    contour(.488,.393,.464,radius*.521,1)];
  membrane(m,bag);
  if (!greens&&!root){
    for(const y of [-.371,.069]) {
      const z=y<0?.276:.304;
      const strip=[contour(y-.023,z,.459,.256),contour(y+.021,z,.463,.256)];
      for(let i=0;i<10;i++) {
        const k=(i+1)%10;
        m.face([strip[0][i],strip[0][k],strip[1][k],strip[1][i]],tape,[cos(i*.628),0,sin(i*.628)]);
      }
      for (let s=-2;s<=2;s++)
        m.box(s*.061,y,z+.25,.031,.026,.003,chalk);
    }
  } else sticker(m,.092,.059,greens?.685:.606,.316,.125,cream,root?"#ca6629":"#58864a");
}
function leaf(m,x,y,z,a,tint,up) {
  const spine=[],left=[],right=[];
  const length=.303+.109*sin(a*3);
  for(let k=0;k<6;k++) {
    const p=k/5;
    const s=x+p*cos(a)*.138,b=y+p*length,f=z+up*p+.093*sin(p*2.94);
    const w=.113*sin(2.92*p+.17)*(.89+.13*sin(8*p+a*3));
    spine.push([s,b,f]);
    left.push([s-w,b+.036*cos(a),f-.035+.017*sin(a+2*k)]);
    right.push([s+w,b-.036*cos(a),f-.03-.026*sin(3*a+4*k)]);
    if (k===0) continue;
    for(const l of [left,right])m.face([spine[k-1],l[k-1],l[k],spine[k]],tint,[0,-1,1]);
  }
  if (m.detail) m.tube(spine,[.012,.012,.01,.009,.006,.003],"#aac081",3);
}
function longVegetable(m,name) {
  const greens=name==="greens",root=name==="carrots";
  const count=greens?(m.detail?9:5):root?5:4;
  for(let i=0;i<count;i++){
    const a=i*2.395;
    const x=root?(i<3?i-1:i-3.5)*.257:greens?.324*cos(a):(i===3?0:i-1)*.223;
    const z=root?(i>2?.383:.171):greens?.289+.121*sin(a):i===3?.318:.179;
    if(root) {
      const h=.362+.064*sin(i*2.851);
      m.tube([[x+.046,-.441,z-.092],[x-.018,-.22,z],[x+.002,.174,z+.056],
        [x,h-.041,z+.111],[x,h+.009,z+.109]],[.024,.076,.127,.127,.081],i%4?1:2,m.detail?8:5);
      if(m.detail){
        for(let j=0;j<4;j++){
          const f=.12*j-.065,s=.024*cos(i+j*2);
          m.tube([[x-.052,f+s,z+.112+j*.047],[x+.054,f+s*.87,z+.149+j*.035]],.006,"#d37634",4);
        }
        m.tube([[x,h,z+.11],[x-.012,h+.031,z+.111]],[.058,.036],"#b28138",6);
      }
    }else if(greens){
      const start=[x*.522,-.437+.039*cos(a),z*.614],end=[x*.781,.038,z+.052];
      m.tube([start,[x*.66,-.262,z*.76],end],[.037,.044,.021],i%2?"#b8ce84":"#91ad58",m.detail?6:4);
      leaf(m,...end,a,i%3?1:2,.117+.164*sin(a));
      if (m.detail) leaf(m,x*.845,-.128,.016+z,a+1.28,2,.182);
    }else{
      const end=.383+.089*sin(a),xf=x*1.27+.022*sin(a);
      m.tube([[x,-.459,z],[x-.016,-.24,z-.013],[x,.002,z+.015],[xf*.873,.18,z+.079]],
        [.096,.105,.112,.109],[chalk,"#f5f1db","#e2e5bd"],m.detail?9:5);
      m.tube([[xf*.873,.18,z+.079],[xf,.283,z+.142],[xf+.018,end,z+.151]],
        [.114,.102,.078],["#c4cd86",2],m.detail?8:5);
      if(m.detail){
        m.tube([[xf*.926,.139,z+.128],[xf-.039,.283,z+.251],[xf-.048,end+.032,z+.39]],
          [.05,.072,.049],1,6);
        m.tube([[xf,.22,z+.114],[xf+.039,.366,z+.233],[xf+.045,end-.018,z+.266]],
          [.069,.071,.036],i%2?1:2,6);
      }
    }
  }
  if(m.detail)sleeve(m,greens,root);
}
export const produceGoods={
  apple:m=>orchard(m,0,0,.018,.476,.466,.959),
  orange:m=>orchard(m,0,0,.012,.481,.473,.953,false),
  banana:bunch, carrots:m=>longVegetable(m,"carrots"), greens:m=>longVegetable(m,"greens"),
  leek:m=>longVegetable(m,"leek"), cabbage:leafyHead, tomatoPack:tomato, mushrooms:mushroom
};
