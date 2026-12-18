// Pinhole camera with one radial distortion coefficient, in each clip's
// native orientation. Use the same vertical datum for eye and subject.
// view = [seconds, s, t, yaw, pitch, z, vertical FOV, roll], angles in degrees.
export function project([,s,t,yaw,pitch,z,,roll],[f,cx,cy,k],[x,y,h]) {
  const r=Math.PI/180;
  const c=Math.cos(yaw*r),d=Math.sin(yaw*r),a=Math.cos(pitch*r),b=Math.sin(pitch*r);
  const along=(x-s)*c+(y-t)*d, right=(x-s)*d-(y-t)*c;
  const down=along*b-(h-z)*a, depth=along*a+(h-z)*b;
  const u=(right*Math.cos(roll*r)-down*Math.sin(roll*r))/depth;
  const v=(right*Math.sin(roll*r)+down*Math.cos(roll*r))/depth;
  const scale=f*(1+k*(u*u+v*v));
  return [cx+scale*u,cy+scale*v];
}
