// The moving lift uses a separate shader. Two bytes encode local x/z
// in centimetres so that the reflected band on the landing doors moves
// with the eye, and the car can use the same metal at all five heights.
import { EIGHT_STEEL } from "./campus3dIshikawadaiEightSteel.js";

export const LIFT_EYE=`
uniform highp vec3 u_liftEye;
varying highp vec3 v_liftView;
`;
export const LIFT_METAL_VERTEX=`
  v_liftView=vec3(.0,.0,1.);
  if(abs(a_color.a*255.-7.)<.25) {
    vec3 eye=(u_liftEye-a_pos)*vec3(31.07377,30.9705,1.);
    v_liftView=vec3(dot(eye.xy,vec2(-a_normal.y,a_normal.x)),eye.z,dot(eye.xy,a_normal.xy));
    v_color=vec4(a_color.rg*2.55,a_color.b*255.,-1.);
  }
`;
export const FS_LIFT_METAL=`
precision highp float;
varying highp vec3 v_liftView;
varying vec4 v_color;
float pool(float x) { return exp(-x*x); }
${EIGHT_STEEL}
void main(){
  if(v_color.a>=.0){gl_FragColor=v_color;return;}
  vec3 v=normalize(v_liftView+vec3(.0,.0,.001));
  float type=floor(v_color.b+.5);
  float x=v_color.r,z=v_color.g;
  float horizon=z-v.y*1.71;
  float brush=.008*sin(624.*z+5.1*x)+.0055*sin(z*430.13);
#ifdef DERIVATIVES
  brush*=1.-smoothstep(.002,.013,fwidth(z));
#endif
  float edge=1.-smoothstep(.13,.82,abs(v.z));
  vec3 rgb;
  if(type==7.||type==8.){
    rgb=eightSteel(v,type==7.?-x:x,z,brush,edge);
  }else if(type<1.5) {
    // Landing leaves. Approximate the pale concrete upper wall, dark
    // skirting and the warmer light from the herringbone paving.
    float dark=pool((horizon-.54)/.31);
    float wash=pool((horizon-1.638)/.674);
    float ceiling=pool((horizon-2.64)/.065);
    float side=.094*cos(6.42*v.x+1.36*x);
    rgb=vec3(.505,.492,.477)+side+brush+edge*.064;
    rgb+=vec3(.283,.266,.223)*wash+vec3(.335,.341,.32)*ceiling;
    rgb-=vec3(.155,.119,.12)*dark;
    rgb+=vec3(-.012,.018,.027)*pool((horizon-.735)/.344);
    rgb+=vec3(.093,.074,.057)*pool((horizon+.26)/.327);
    rgb+=vec3(.069,.084,.106)*pool((horizon-1.44)/.423)*sin(v.x*9.89);
    rgb-=.093*(1.-smoothstep(.0,.026,x));
    if(type<.5) {
      // Fading diagonals, visible at 890.30–890.97. Use leaf
      // coordinates so the two halves slide into the jamb intact.
      vec2 cell=vec2(x/.103,z/.115);
      float row=floor(cell.y);
      cell.x+=.5*mod(row,2.);
      vec2 d=abs(fract(cell)-.5);
      float size=.498*smoothstep(.8,9.48,row)*(1.-smoothstep(11.,13.,row));
      float aa=.021;
#ifdef DERIVATIVES
      aa=max(.012,.44*length(fwidth(cell)));
#endif
      float mask=(1.-smoothstep(size-aa,size+aa,d.x+d.y))*smoothstep(.0,.036,size);
      float front=1.-edge*.27;
      rgb=rgb*(.861-.072*edge-.096*mask)+vec3(.973,.966,.95)*(.188+.035*v.x)*mask*front;
    }
  }else if(type<2.5){
    // Inside of the centre-opening car doors, pale satin enamel.
    float fall=.31*(1.-smoothstep(0.,1.83,z));
    float soft=.056*pool((horizon-1.18)/.408);
    rgb=vec3(.998,.998,.992)-fall-soft+brush*.48-.035*edge;
    rgb-=.1*(1.-smoothstep(.0,.015,x));
  }else{
    float veil=pool((horizon-1.683)/.338);
    float beam=pool((horizon-2.09)/.24);
    float base=pool((horizon-.62)/.371);
    float gleam=pool((v.x+.26)/.183);
    float fade=1.-smoothstep(.02,1.46,z);
    rgb=vec3(.645,.634,.615)+vec3(.189,.192,.174)*veil;
    rgb+=vec3(.15,.154,.181)*beam-.078*base+brush;
    rgb+=.084*gleam-.189*fade-.089*edge;
    if(type>3.5)rgb=mix(rgb,vec3(.813,.826,.828),.49)+.062*z-.133;
    if(type>4.5)rgb*=vec3(.718,.719,.734);
  }
  gl_FragColor=vec4(clamp(rgb,vec3(.076),vec3(.99)),1.);
}`;
