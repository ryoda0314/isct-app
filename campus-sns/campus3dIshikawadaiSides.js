// I1 returns. The editor marks the frames as stairs. The survey instead
// shows uninterrupted horizontal slabs, rounded ends and no full-height
// corner posts. See the I4 approach view and 09LD4676 side sections.
import { wallFrame, tintBy, up, down } from "./campus3dEnvelope.js";
import { i1xy } from "./campus3dIshikawadaiPlan.js";
import { IVORY, WHITE_METAL, GLAZING } from "./campus3dSunMaterials.js";

function roundedEdge(l,r,d) {
  const radius=.82;
  const points=[[l,0]];
  for(let j=0;j<=6;j++){
    const a=j*Math.PI/12;
    points.push([l+radius*(1-Math.cos(a)),d-radius+radius*Math.sin(a)]);
  }
  for(let j=0;j<=6;j++){
    const a=j*Math.PI/12;
    points.push([r-radius*(1-Math.sin(a)),d-radius+radius*Math.cos(a)]);
  }
  points.push([r,0]);
  return points;
}

export function i1Galleries(mesh,glass,{east,levels},ground,night,beam) {
  const side=east?1:-1;
  const x=east?65.90:1.20,d=east?2.10:2.33,l=east?7.2:7.3,r=east?22.2:22.0;
  const F=wallFrame(mesh,i1xy(x,0),i1xy(x,1),side,ground);
  const {pt,band,face}=F;
  const line=(a,b,w,c)=>beam(mesh,pt(...a),pt(...b),w,c);
  const tone=(r,g,b,tag=1)=>[r*(1-.72*night),g*(1-.66*night),b*(1-.61*night),tag];
  const sill=tone(.175,.185,.204);
  const soffit=tone(.218,.231,.262);
  const casing=tone(.386,.394,.4);
  const panel=tone(.729,.71,.665);
  const rim=tone(.775,.799,.81,WHITE_METAL);
  const glassTint=tone(.36,.398,.434,GLAZING);
  const screen=tone(.897,.878,.816);
  const path=roundedEdge(l,r,d);
  for(const [i,h] of levels.entries()){
    // An unbroken perimeter beam, light metal screen and detached pipe
    // rail. Only the end radii are approximated. No panels from photos.
    for(let j=1;j<path.length;j++){
      const a=path[j-1],b=path[j],low=h-.372;
      const u=b[0]-a[0],v=b[1]-a[1],length=Math.hypot(u,v);
      const n=F.n.map((w,k)=>(u*w-v*(k===2?0:F.at(1,0)[k]-F.a[k]))/length);
      const edge=(z,t,c,m=mesh)=>m.quad([pt(...a,z),pt(...b,z),pt(...b,t),pt(...a,t)],n,c);
      edge(h-.21,h,sill);
      edge(h-.045,h+.041,casing);
      edge(h+.041,h+1.315,screen,glass);
      edge(h+1.293,h+1.329,rim);
      edge(h+1.422,h+1.463,rim);
      // The outer rail and underside have depth even looking straight up.
      const u0=pt(...a,h),u1=pt(...b,h);
      mesh.quad([u0,u1,pt(b[0],0,h),pt(a[0],0,h)],up,casing);
      mesh.quad([pt(...a,h-.207),pt(...b,h-.207),pt(b[0],0,h-.207),pt(a[0],0,h-.207)],down,soffit);
      if(j===1||j===7||j===9||j===path.length-1)line([...a,h],[...a,h+1.46],.037,rim);
      if(length>3){
        const count=10;
        for(let k=1;k<count;k++){
          const t=a[0]+u*k/count;
          line([t,d,h],[t,d,h+1.46],.031,rim);
          if(k%2===0)band(t-.062,t+.062,low,h-.19,.02,d-.072,sill);
        }
        // Fine vertical folds break the reflection along the long return.
        for(let k=0;k<54;k++){
          const t=a[0]+u*(k+.5)/54;
          face(t-.008,t+.008,h+.045,h+1.306,d+.007,panel);
        }
      }
    }
    // Recesses on the return are partly screened by the balcony. Their
    // widths and the small louvred boxes are estimates from the top scan.
    for(const t of [8.38,13.6,18.61]){
      band(t,t+2.18,h+.06,h+2.58,.001,.047,sill,false);
      face(t+.073,t+2.104,h+.17,h+2.51,.051,glassTint,tintBy(glassTint,.64));
      band(t+1.06,t+1.12,h+.11,h+2.54,.052,.079,casing,false);
      band(t,t+2.18,h+.11,h+.23,.053,.081,rim,false);
    }
    for(const t of [10.89,16.17]){
      band(t,t+1.62,h+.044,h+.8,.09,.79,panel);
      face(t+.084,t+1.54,h+.115,h+.734,.801,casing);
      for(let k=0;k<5;k++)face(t+.108,t+1.51,h+.184+.11*k,h+.226+.11*k,.816,panel);
    }
    if(i===0)band(l+.23,r-.23,h-.46,h-.21,.02,.29,casing);
  }

  // Part of the service well is lower than the lane. Keep its edge and
  // the handrail solid, leaving clearance below the projecting slabs.
  const end=east?22.10:22.03,w=east?1.08:2.48;
  const rows=east?[[4.50,1.16],[5.51,1.284],[7,1.476],[11,2.024],[16.3,2.097],[19,2.17],[end,2.25]]:
    [[5.20,.50],[11,1.09],[18,1.83],[end,2.25]];
  const ceramic=tone(.813,.779,.727,IVORY);
  for(let i=1;i<rows.length;i++){
    const [a,lo]=rows[i-1],[b,hi]=rows[i];
    // i9v1-1: a band of dark tiles behind the handrail, then a tall
    // tiled screen under the balconies. The crest is partly hidden
    // from the airborne scan. Its north termination is interpolated.
    if(east && a>=5.51 && b<=16.3){
      const cap=4.428,rail=4.58;
      band(a,b,-1.81,cap,w-.161,w,ceramic);
      face(a,b,2.543,2.757,w+.011,tintBy(ceramic,.674));
      band(a,b,cap-.039,cap+.033,w-.19,w+.015,panel);
      const count=Math.ceil((b-a)/1.424);
      for(let j=0;j<=count;j++){
        const t=a+(b-a)*j/count;
        line([t,w-.047,cap],[t,w-.047,rail],.028,casing);
      }
      line([a,w-.047,rail],[b,w-.047,rail],.045,rim);
      if(a===5.51 || b===16.3){
        const t=a===5.51?a:b;
        band(t-.031,t+.033,-1.82,cap,0,w,ceramic);
      }
      continue;
    }
    const high=pt(a,w,lo+.19),high2=pt(b,w,hi+.19);
    mesh.quad([pt(a,w,-1.92),pt(b,w,-1.92),high2,high],F.n,ceramic);
    mesh.quad([high,high2,pt(b,w-.195,hi+.19),pt(a,w-.195,lo+.19)],up,panel);
    mesh.quad([pt(a,-.01,lo-.108),pt(b,-.01,hi-.108),pt(b,w,hi-.108),pt(a,w,lo-.108)],up,sill);
    for(const z of [.53,1.04])line([a,w-.063,lo+z],[b,w-.063,hi+z],east?.026:.043,rim);
    const count=Math.ceil((b-a)/1.71);
    for(let j=0;j<count;j++){
      const t=a+(b-a)*j/count,z=lo+(hi-lo)*j/count;
      line([t,w-.063,z+.18],[t,w-.063,z+1.04],.051,rim);
    }
    if(i===1||i===rows.length-1){
      const t=i===1?a:b,z=i===1?lo:hi;
      band(t-.07,t+.07,-1.96,z+.19,.0,w,ceramic);
      for(const off of [.075,w-.063])line([t,off,z+.16],[t,off,z+1.04],.056,rim);
      for(const h of [.53,1.04])line([t,.075,z+h],[t,w-.063,z+h],.043,rim);
    }
  }
}
