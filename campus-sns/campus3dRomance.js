// Fixtures on the slope. All elevations are taken at the foot of the
// corresponding post, including the arms hanging over the asphalt.
import {toXY} from "./campusCoordinates.js";
import {wallFrame,tintBy} from "./campus3dEnvelope.js";

const blend=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];

function warning(m,e,c,tube){
  const {pt,band,brace}=e;
  const black=c(.095,.099,.094);
  const square=(r,d,col)=>m.quad([pt(0,d,1.91-r),pt(r,d,1.91),pt(0,d,1.91+r),pt(-r,d,1.91)],e.n,col);
  tube(m,pt(0,0,-.22),pt(0,0,2.103),.051,c(.807,.832,.794),9);
  square(.53,.071,c(.55,.51,.386));
  square(.504,.079,black);
  square(.48,.084,c(.945,.784,.13));
  for(const sign of [-1,1]){
    const x=.124*sign,h=1.91-.186*sign;
    band(x-.032,x+.032,1.727,2.093,.086,.097,black);
    for(const j of [-1,1])brace(x,h,x+j*.066,h+sign*.114,.094,.041,.015,black);
  }
}

function roadLight(m,l,g,c,tube) {
  const a=toXY(l.foot),b=toXY(l.heads[0]),z=g(...a);
  if(!Number.isFinite(z))return;
  const {pt,band,length:L}=wallFrame(m,a,b,1,z);
  const white=c(.806,.802,.767),lead=c(.605,.621,.619);
  tube(m,pt(0,0,-.17),pt(0,0,4.636),.061,white,9);
  tube(m,pt(0,0,-.07),pt(0,0,.545),.099,lead,8);
  band(-.151,.151,-.176,.059,-.151,.151,white);
  let q=pt(0,0,4.603);
  for(let i=1;i<=5;i++){
    const t=i*Math.PI/10,next=pt(.284*(1-Math.cos(t)),0,4.603+.284*Math.sin(t));
    tube(m,q,next,.047,white,7);
    q=next;
  }
  tube(m,q,pt(L,0,4.954),.045,white,7);
  band(L-.277,L+.277,4.903,4.999,-.124,.124,lead);
  band(L-.259,L+.259,4.849,4.906,-.115,.115,[.946,.925,.856,.5]);
}

// The southern face of the cut drops sharply to the rails. Sample the
// top just inside the curb, so the sill remains level with the footpath.
function retaining(m,g,f,c){
  const {edge,rail}=f.slopeGarden;
  const a=rail.map(toXY),b=edge.map(toXY);
  const stone=c(.642,.635,.588),trim=c(.72,.718,.681);
  const marks=c(.416,.412,.383);
  let run=5.15;
  for(let i=1;i<a.length;i++){
    const frame=wallFrame(m,a[i-1],a[i],1,0);
    const {brace,band,length:L}=frame;
    const count=Math.ceil(L/2.35);
    const station=u=>g(...blend(b[i-1],b[i],u));
    for(let j=1;j<=count;j++){
      const l=L*(j-1)/count,r=L*j/count;
      const low=station((j-1)/count),high=station(j/count);
      if(!Number.isFinite(low+high))continue;
      const d=Math.max(.35,Math.min(11.08,(run+l-30)*.105,(167-run-l)*.85));
      // Follow the grade with a ruled face. A beam rotated to the slope
      // would move the bottom edge into the train envelope.
      const top=.101;
      m.quad([frame.pt(l,.131,low-d),frame.pt(r,.131,high-d),frame.pt(r,.131,high+top),frame.pt(l,.131,low+top)],frame.n,
        tintBy(stone,.989+(j%4)*.012));
      brace(l,low+top,r,high+top,0,.167,.312,trim);
      if(d>1){
        band(l-.013,l+.013,low-d,low+.013,.131,.141,marks,false);
        brace(l,low-.338,r,high-.338,.134,.042,.037,marks);
      }
    }
    run+=L;
  }
}

export function hillGarden(m,f,g,c,tube,solid){
  const {post,notice,diamond}=f.slopeGarden;
  const postFoot=(ll,r,h,kind)=>{
    const p=toXY(ll),z=g(...p);
    if(!Number.isFinite(z))return;
    const e=wallFrame(m,p,[p[0]+.332,p[1]-.944],-1,z);
    if(solid){
      solid([e.at(-r,-r),e.at(r,-r),e.at(r,r),e.at(-r,r)],z-.1,z+h);
      return;
    }
    if(kind==="warning")return warning(m,e,c,tube);
    const grey=c(.596,.613,.609);
    if(kind==="arrow"){
      tube(m,[p,z-.21],[p,z+h],.063,grey,9);
      tube(m,[p,z-.07],[p,z+.24],.12,c(.463,.476,.453),8);
    }else{
      for(const d of [-.138,.138])e.band(d-.014,d+.014,-.17,h,-.036,-.01,grey);
    }
  };
  postFoot(post,.101,2.567,"arrow");
  postFoot(diamond,.073,2.151,"warning");
  postFoot(notice,.162,1.657,"notice");
  for(const l of f.hillLamps){
    if(solid)postFoot(l.foot,.119,l.h,"light");
    else roadLight(m,l,g,c,tube);
  }
  if(m)retaining(m,g,f,c);
}
