// Circular plaza uplights. A slender shaft terminates in a recessed
// projector. Three thin stays carry the shallow dished reflector.
// From the steps its underside is visible all the way to the outer lip.
import { toXY } from "./campusCoordinates.js";
import { objectFrame } from "./campus3dJoinery.js";

export function libraryDisc(m,f,z,night,tint){
  if(!Number.isFinite(z))return;
  const H=f.height,g=objectFrame(m,z,toXY(f.groundRef));
  const gray=(v,k=.66)=>tint([v*(1-k*night),v*(1.008-k*night),v*(1.028-.88*k*night),1]);
  const steel=gray(.491),rim=gray(.617,.57),inner=gray(.215),dark=gray(.315);
  const reflector=tint([.761+.237*night,.752+.186*night,.723+.137*night,.5]);
  const bulb=tint([.899+.101*night,.878+.097*night,.801+.129*night,.5]);
  g.turn(0,0,[[-.026,.087],[.037,.087,dark],[.042,.073,steel],
    [.149,.073,steel],[.152,.074,dark],[.16,.072,rim],
    [H-.212,.072,steel],[H-.21,.071,inner],[H-.2,.073,dark],
    [H-.173,.073,rim],[H-.171,.062,inner],[H-.169,.053,inner],
    [H-.155,.045,bulb]],16,bulb);
  for(let i=0;i<3;i++) {
    const t=i*Math.PI*2/3+.108;
    const p=(r,h)=>[r*Math.cos(t),r*Math.sin(t),H-h];
    g.tube(p(.063,.205),p(.109,.058),.0074,dark,null,6);
    g.tube(p(.11,.073),p(.111,.049),.0138,inner,null,7);
  }
  // The rim is a thin seam above a pale angled reflecting dish.
  // Start inside the bowl so the underside faces downwards.
  g.turn(0,0,[[H-.089,.003],[H-.08,.094,reflector],[H-.067,.193,reflector],
    [H-.05,.303,reflector],[H-.052,.343,dark],[H-.047,.351,rim],
    [H-.028,.349,steel],[H-.024,.342,rim],[H-.022,.269,steel],
    [H-.007,.184,steel],[H,.092,rim]],32,steel);
  const port=g.at(0,0,0,1.1);
  port.box(-.025,.025,-.073,-.07,.337,.558,dark);
  port.plane(-.023,.023,-.0734,.34,.555,steel);
  for(const h of [.353,.542])port.tube([0,-.073,h],[0,-.075,h],.004,rim,rim,6);
}
