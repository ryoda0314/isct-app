// The enclosed link, from the Taki threshold to the new inner door.
// Geometry in metres on the library grid. IMG_1077 132.47–142.50.
// Two separate turns of the camera share wall points and door jambs.
// The wall graphics below are strokes, petals and type, all in 3D.
import { stacks as S } from "./campus3dLibraryGrid.js";
import { objectFrame } from "./campus3dJoinery.js";
import { textCells } from "./campus3dSignText.js";
import { paint, ALLOY, BULB } from "./campus3dTakiSpace.js";

const ink=paint(0x4c453a),twig=paint(0x5a5145),bark=paint(0x413a32);
const olive=paint(0x737644),stem=paint(0x606641),green=paint(0x98995e);
const pollen=paint(0xe4bf70),cream=paint(0xf6efd4),gold=paint(0xf4deaa);
const ash=paint(0x978d7a),shade=paint(0x746958);
const floor=paint(0xf9f6eb),white=paint(0xfbfaf5);
const rim=paint(0xc2bfb8,ALLOY),grey=paint(0xa5a39e,ALLOY),light=paint(0xfffcee,BULB);
const pi=Math.PI;

function strokes(g,y,color) {
  const line=([x,z,t],[u,v,w],col=color)=>{
    const len=Math.hypot(u-x,v-z);
    if(len<1e-6)return;
    const a=(v-z)*.5/len,b=(x-u)*.5/len;
    g.face([x+t*a,y,z+t*b],[u+w*a,y,v+w*b],
      [u-w*a,y,v-w*b],[x-t*a,y,z-t*b],[0,-1,0],col);
  };
  return (points,col)=>{
    for(let i=1;i<points.length;i++)line(points[i-1],points[i],col);
  };
}

function leaf(g,x,z,y,a,l,w,c1,c2) {
  const dx=Math.cos(a),dz=Math.sin(a);
  const p=(t,r)=>[x+t*dx*l-r*dz*w,y,z+t*dz*l+r*dx*w];
  let prev=null;
  for(const [t,r,m] of [[0,.02,0],[.22,.58,.08],[.63,.99,.16],[.91,.55,.12],[1,.037,0]]){
    const q=[p(t,r+m),p(t,m),p(t,m-r)];
    if(prev)for(let j=0;j<2;j++)
      g.face(prev[j],q[j],q[j+1],prev[j+1],[0,-1,0],j?c1:c2);
    prev=q;
  }
}

function bindweed(g) {
  // The three stems on either side of the inscription meet in pairs.
  const stroke=strokes(g,-.002,stem);
  const flower=(x,z,a,l,w,open)=>{
    const n=open?5:3;
    for(let i=0;i<n;i++){
      const s=i-(n-1)*.5;
      leaf(g,x,z,-.003-i*.00051,a+s*(open?.207:.123),
        l*(1-.08*Math.abs(s)),w,i%2?gold:cream,i===2?pollen:open?gold:green);
    }
    for(let i=-1;i<=1;i++)
      leaf(g,x,z,-.0068-.0005*i,a+i*.29,l*(open?.44:.78),w*.373,stem,olive);
  };
  for(const [x,z,f] of [[.743,1.128,1],[1.922,1.216,-1]]) {
    const tall=x+.136*f;
    stroke([[x,z,.012],[x+.063*f,z+.274,.007],[tall,z+.481,.004]]);
    stroke([[x+.017*f,z,.009],[x-.066*f,z+.241,.005],[x-.213*f,z+.403,.004]],olive);
    stroke([[x-.012*f,z,.007],[x+.045*f,z+.128,.004],[x+.159*f,z+.175,.003]],green);
    flower(tall,z+.48,1.54-f*.189,.196,.026,false);
    flower(x-.213*f,z+.402,1.57+f*.722,.167,.028,false);
    flower(x+.159*f,z+.173,1.57-f*.612,.245,.056,true);
    for(const [u,v,a] of [[.036,.197,.235],[.042,.231,2.62],[-.044,.069,1.894]])
      leaf(g,x+u*f,z+v,-.004,f===1?a:pi-a,.083,.013,olive,stem);
  }
  for(const [x,z,a] of [[.344,1.78,2.07],[.531,1.929,-.265],[.954,1.651,.61],
    [1.514,1.743,-.792],[1.553,1.709,.365],[2.114,1.844,.513],[2.325,1.756,-.366]])
    leaf(g,x,z,-.002,a,.079,.014,olive,green);
  // 134.63 s, on two lines under the flowers. Use the same text-to-
  // geometry pass as the signs, with a small shear for the italic.
  for(const [msg,x,z,w] of [["Life is the flower for",.92,1.155,.512],
      ["which love is the honey.",1.064,1.041,.592]]) {
    const cells=textCells(msg,.056,{serif:true,b:500});
    if(!cells?.w)continue;
    const at=(a,b)=>[x+a*w/cells.w+.175*b,-.002,z+b];
    for(const [u,v,a,b] of cells.rects)
      g.face(at(u,v),at(u+a,v),at(u+a,v+b),at(u,v+b),[0,-1,0],ink);
  }
}

function bird(g,x,z,m,angle,dir) {
  const a=Math.cos(angle)*m,b=Math.sin(angle)*m;
  const p=([u,v])=>[x+dir*(u*a-v*b),-.005,z+u*b+v*a];
  function shape(points,col){
    for(let i=1;i<points.length-1;i++){
      const t=p(points[i+1]);
      g.face(p(points[0]),p(points[i]),t,t,[0,-1,0],col);
    }
  }
  shape([[0,.079],[-.35,.27],[-.63,.624],[-.57,.884],[-.083,.683],[.137,.108]],twig);
  shape([[.08,.126],[-.294,-.205],[-.443,-.544],[-.211,-.859],[.233,-.515],[.351,-.012]],ink);
  shape([[.599,.151],[.741,.048],[.327,-.049],[.012,-.132],[-.511,-.005],[-.26,.104],[.267,.182]],bark);
  shape([[-.256,.079],[-.994,.36],[-.751,.028],[-.909,-.146],[-.184,-.044]],ink);
  shape([[.447,.178],[.493,.02],[.975,.034]],twig);
}

function cage(g,x,z,r,h,drop) {
  const stroke=strokes(g,-.0033,ink);
  const top=z+h;
  stroke([[x,top,.0023],[x,drop,.0023]]);
  for(let j=-3;j<=3;j++){
    const d=j*r/3;
    stroke([[x+d,z,.002],[x+d,z+h*.655,.002],[x+d*.74,z+h*.869,.002],
      [x,top,.002]],shade);
  }
  for(const y of [z+h*.11,z+h*.34,z+h*.604])stroke([[x-r,y,.003],[x+r,y,.003]]);
  const u=[-1,-.7,-.4,0,.4,.7,1];
  stroke(u.map(a=>[x+a*r,z+.009*a*a,.017]));
  stroke([[x-.003,top-.014,.006],[x+.001,top+.002,.007],[x+.009,top+.005,.003]]);
}

function canopy(g) {
  // Branch tapers to the right as seen when walking in from Taki.
  const stroke=strokes(g,-.002,bark);
  stroke([[.051,1.057,.058],[.11,1.086,.048],[.183,1.153,.038],[.259,1.226,.043],
    [.33,1.391,.029],[.368,1.491,.024],[.349,1.569,.017],[.392,1.743,.012],
    [.306,1.81,.009],[.37,1.866,.003]]);
  stroke([[.318,1.384,.025],[.417,1.398,.023],[.529,1.438,.019],[.56,1.48,.012],
    [.691,1.462,.019],[.795,1.544,.015],[.881,1.545,.015],[1,1.531,.011],
    [1.073,1.481,.016],[1.18,1.472,.01],[1.32,1.36,.008],[1.446,1.29,.005],
    [1.537,1.24,.003],[1.659,1.247,.001]]);
  stroke([[.347,1.553,.021],[.385,1.636,.018],[.53,1.652,.011],[.641,1.748,.01],
    [.786,1.769,.007],[.852,1.734,.006],[.957,1.717,.003]],twig);
  function spray(x,z,a,l,r,n) {
    const dx=Math.cos(a),dz=Math.sin(a);
    const u=x+dx*l,v=z+dz*l;
    stroke([[x,z,r],[x+l*(dx*.53-dz*.101),z+l*(dz*.53+dx*.101),r*.733],[u,v,r*.32]],n===2?twig:shade);
    if(n===0){
      leaf(g,u,v,-.003,a+.517,.024,.006,ink,ash);
      leaf(g,u-l*.26*dx,v-l*.26*dz,-.003,a-.627,.027,.004,twig,shade);
      return;
    }
    spray(u,v,a-.483,l*.616,r*.614,n-1);
    spray(u,v,a+.527,l*.48,r*.58,n-1);
  }
  for(const [x,z,a,l] of [[.237,1.202,1.782,.155],[.382,1.734,1.196,.089],
    [.373,1.602,3.093,.097],[.616,1.723,2.256,.086],[.61,1.743,.584,.117],
    [.343,1.554,.02,.109],[.704,1.485,.998,.073],[.955,1.533,.683,.147],
    [1.07,1.488,-.204,.196],[1.31,1.36,.196,.218],[1.456,1.295,-.303,.138]])
    spray(x,z,a,l,.0071,2);
  cage(g,.466,1.19,.041,.112,1.409);
  cage(g,.797,1.158,.062,.188,1.539);
  for(const args of [[.813,1.598,.068,.222,1],[.569,1.086,.053,-.25,-1],
    [.613,1.965,.053,.149,1],[.946,1.276,.048,-.267,1],
    [1.395,1.825,.064,-.211,1],[1.741,1.496,.056,.367,1],[1.953,1.135,.073,.482,-1]])
    bird(g,...args);
  for(const [x,z,a] of [[1.485,1.576,.403],[1.771,1.376,.964],[2.066,1.571,.253],
    [1.041,1.143,.821],[1.279,1.261,1.819],[.634,1.33,.247],[2.021,1.291,1.768]])
    leaf(g,x,z,-.003,a,.032,.007,shade,ash);
}

function ceiling(g) {
  const h=2.219;
  g.box(27.263,27.753,-9.797,-8.705,2.176,2.235,white);
  g.box(27.735,31.648,-10.172,-8.314,h,h+.075,white);
  for(const x of [28.056,29.429,30.873]){
    g.tube([x,-9.245,h+.009],[x,-9.245,h-.007],.074,rim,white,16);
    g.tube([x,-9.245,h-.006],[x,-9.245,h-.009],.052,white,light,16);
  }
  for(const [x,y] of [[28.127,-8.738],[30.826,-9.731]]) {
    g.box(x-.226,x+.226,y-.226,y+.226,h-.007,h,grey);
    g.box(x-.213,x+.213,y-.213,y+.213,h-.009,h-.006,white);
  }
  for(const [x,r] of [[28.621,.063],[29.763,.037],[30.135,.048]]) {
    g.tube([x,-9.241,h],[x,-9.241,h-.022],r,grey,white,12);
    g.tube([x,-9.241,h-.022],[x,-9.241,h-.036],r*.47,rim,x<29?ink:white,12);
  }
}

export function bridgeInterior(M,z,cut) {
  const g=objectFrame(M.m,z,S.origin,S.angle),h=.006;
  // The pale sheet flooring continues up to the two steel thresholds.
  g.face([27.26,-9.764,h],[27.759,-9.764,h],[27.759,-8.731,h],[27.26,-8.731,h],g.up,floor);
  g.face([27.759,-10.181,h],[31.622,-10.181,h],[31.622,-8.328,h],[27.759,-8.328,h],g.up,floor);
  for(const y of [-8.342,-10.161])g.box(27.745,31.61,y-.014,y+.014,.004,.06,rim);
  for(const y of [-8.731,-9.765])g.box(27.242,27.752,y-.014,y+.014,.006,.063,rim);
  for(const [y,v] of [[-8.73,-8.342],[-10.164,-9.765]])g.box(27.739,27.76,y,v,.005,.062,rim);
  g.box(31.603,31.656,-10.062,-8.498,.003,.011,grey);
  const right=g.at(28.327,-8.343),left=g.at(31.5,-10.16,0,pi);
  canopy(right);
  bindweed(left);
  left.box(.264,.352,-.017,-.001,1.179,1.271,rim);
  left.box(.269,.347,-.02,-.014,1.183,1.268,white);
  left.box(.286,.331,-.024,-.019,1.202,1.248,floor);
  if(!cut)ceiling(g);
}
