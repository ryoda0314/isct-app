// The plate under the raised red cushion is visible from the stage in
// manual p.8 and DSC06057.jpg. Pivot and travel are estimates. Position
// the axis beneath the sitting eye, 58% of the depth from the backrest.
export const PAN_MATERIAL=98;
export const PAN_LIFT=82*Math.PI/180;
export const PAN_DROP=.056;
export const PAN_AXIS=.58;
export const PAN_TIME=300;

// Positive rotation raises the leading edge. The resting pose belongs
// to the shared room mesh, and the selected cushion alone rotates down.
export function panSection(along,height,angle=PAN_LIFT){
  const c=Math.cos(angle),s=Math.sin(angle);
  return [along*c-height*s,height*c+along*s];
}

// Track a single hinged seat. Reversing mid-motion starts at the current
// angle. After standing up keep the old pivot until the spring returns.
export function seatMotion(){
  let pivot=null,open=0,goal=0,start=0,at=0;
  return (active,now)=>{
    if(!active && !pivot)return null;
    if(active && pivot!==active){
      pivot=active;open=goal=start=0;
    }
    const request=active?1:0;
    if(goal!==request){at=now;start=open;goal=request;}
    const t=Math.min(1,Math.max(0,(now-at)/PAN_TIME));
    open=start+(goal-start)*t*t*(3-2*t);
    if(!active && t===1){pivot=null;return null;}
    return {pivot,angle:open*PAN_LIFT,moving:t<1};
  };
}

// Only the hall program reads these uniform values. No geometry buffers
// are sent on a seat change. Return to the rest pose with a zero radius.
export function setPanUniforms(gl,program,motion){
  const seat=program.loc("u_pan");
  if(!motion){gl.uniform4f(seat,0,0,0,0);return;}
  const {pivot,angle}=motion;
  gl.uniform4f(seat,pivot.x,pivot.y,pivot.z,pivot.half);
  gl.uniform4f(program.loc("u_turn"),...pivot.front,Math.cos(angle),Math.sin(angle));
}

export const PAN_VERTEX=`
uniform vec4 u_pan;
uniform vec4 u_turn;
void lowerPan(inout vec3 point,inout vec3 normal,float scale){
  if(u_pan.w<=0.)return;
  // The mesh uses south-positive projected metres. The hinge uses
  // east/north coordinates, the same as walking and ray selection.
  vec2 toSite=vec2(1.,-.9966762)*scale;
  vec2 d=point.xy*toSite-u_pan.xy,front=u_turn.xy;
  float y=dot(d,front),z=point.z-u_pan.z;
  if(abs(y)>.16 || abs(z)>.26 || abs(dot(d,vec2(-front.y,front.x)))>u_pan.w)return;
  float c=u_turn.z,s=u_turn.w;
  point.xy+=front*((c-1.)*y+s*z)/toSite;
  point.z+=z*(c-1.)-s*y;
  vec2 axis=front*vec2(1.,-1.);
  float n=dot(axis,normal.xy);
  normal.xy+=axis*((c-1.)*n+s*normal.z);
  normal.z=c*normal.z-s*n;
}
`;
