import { paint } from "./campus3dTokyuIllustration.js";
import { lampModels, stripLight, downLight } from "./campus3dTokyuLamps.js";

// Local relief, seen from immediately below. The brown silhouettes alternate
// with cutouts in the veneer. The narrow border and the light rings sit proud.
function inlay(m,roots) {
  const edge="#5f4132",cut="#e1c69b",wood="#dfc496",brown="#7d5539";
  m.box(0,0,.036,3.88,1.77,.025,edge);
  m.box(0,0,.029,3.815,1.705,.016,wood);
  for(let i=0;i<19;i++){
    const x=-1.805+i*.2;
    m.box(x,0,.027,.201,1.705,.004,"timber:"+["#e0c193","#e6ca9c","#ddbe96","#ead1a1","#e4c699"][i%5]);
    if(m.detail)m.box(x+.051,0,.026,.005,1.704,.003,"#d3b48b");
  }
  const k=m.v.length;
  const {spot,polygon,ribbon,stroke}=paint(m,-.001);
  const leaf=(x,z,w,h,tilt)=>{
    const start=[x,z],end=[x+w*Math.sin(tilt),z+h*Math.cos(tilt)];
    ribbon(start,end,.014,.11,brown);
    if(m.detail){
      stroke([start,[x+(end[0]-x)*.83,z+(end[1]-z)*.83]],.0065,cut);
      const dx=end[0]-x,dz=end[1]-z;
      for(let j=1;j<=4;j++) {
        const c=j*.153,p=[x+dx*c,z+dz*c];
        for(const s of [-1,1])stroke([p,[p[0]+dx*.12+dz*.122*s,p[1]+dz*.12-dx*.122*s]],.005,cut);
      }
    }
  };
  function onion(x,z,r,a) {
    const c=Math.cos(a),s=Math.sin(a),p=(u,v)=>[x+r*(u*c-v*s),z+r*(u*s+v*c)];
    spot(x,z,r*.97,r*.796,brown,a);
    polygon([p(-.86,.329),p(.01,1.04),p(.84,.351)],brown);
    stroke([p(0,.988),p(.094,1.16)],r*.064,brown);
    for(const h of [-.71,-.37,.016,.392,.7]){
      const line=Array.from({length:11},(_,j)=>{
        const t=j/10;
        return p(h*(.18+Math.sin(Math.PI*t)*.827),-.749+t*1.611);
      });
      stroke(line,.009,cut);
    }
  }
  if(roots) {
    onion(-1.46,.264,.415,.15);
    onion(-.676,.489,.277,-.64);
    polygon([[-1.94,-.261],[-1.682,.043],[-1.613,-.173],[-1.64,-.54],[-1.92,-.6]],brown);
    ribbon([-.03,-.693],[-1.453,-.3],-.057,.176,brown);
    for(let i=0;i<7;i++){
      const x=-1.24+.14*i;
      stroke([[x,-.283-.045*i],[x-.034,-.39-.045*i]],.009,cut);
    }
    leaf(-1.378,-.316,.67,.44,-1.63);
    leaf(-1.379,-.331,.583,.48,-2.37);
    leaf(-1.293,-.294,.52,.497,-.75);
    leaf(-.155,.013,.664,.762,.61);
    leaf(-.153,.014,.8,.602,1.6);
  } else {
    onion(-1.33,-.42,.442,-.37);
    onion(-1.73,.349,.511,-1.345);
    leaf(-.478,.266,.832,.74,-1.1);
    leaf(-.663,.142,.576,.62,-2.44);
    leaf(-.277,.241,.738,.616,.716);
    stroke([[-1.363,.02],[-.567,.19],[.124,.024],[.47,-.294]],.013,brown);
    for(let i=0;i<6;i++)spot(-.48+i*.174,-.172-i*.065,.142,.089,brown,.63);
    ribbon([-.727,-.375],[.62,-.589],-.23,.058,brown);
  }
  for(let i=k;i<m.v.length;i+=10) {
    // Turn the drawn motif toward the floor, retaining its normal.
    const y=m.v[i+1],ny=m.v[i+4];
    m.v[i+1]=-m.v[i+2]*.913;
    m.v[i+2]=.026+y*1.33;
    m.v[i+4]=-m.v[i+5];m.v[i+5]=ny;
  }
}
function air(m){
  m.turned(0,0,[[.019,.105],[.045,.118]],"#e5e0da",18);
  for(const [i,r]of [.097,.082,.067,.053,.038,.023].entries())
    m.turned(0,0,[[.017-.002*i,r],[.02-.002*i,r]],i%2?"#ded8ce":"#685f56",20);
}
function dome(m) {
  m.turned(0,0,[[.058,.077],[.133,.089],[.155,.089]],"#e6e1db");
  m.oval(0,0,.06,.059,.059,.058,"#393332",12,5);
  m.oval(-.018,-.037,.028,.019,.02,.021,"#202225",9,4);
}
export const ceilingModels={
  ...lampModels,
  panelVegetable:{size:[3.88,1.77,.062],draw:m=>inlay(m,true)},
  panelFruit:{size:[3.88,1.77,.062],draw:m=>inlay(m,false)},
  recessedLight:{size:[.156,.156,.05],draw:downLight},
  circularVent:{size:[.24,.24,.045],draw:air},
  ceilingCamera:{size:[.18,.18,.155],draw:dome},
  lineLight:{size:[5,.061,.079],draw:stripLight}
};
