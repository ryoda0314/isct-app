// Only the part of the ground-floor lobby visible from the entry.
// i9ev1-1.jpg fixes the lift on the north side, the two narrow lights,
// one call strip and the adjoining flight with the deep red handrail.
// The lift remains closed. The landing above is outside the survey.
import { approach } from "./campus3dEntrance.js";
import { wallFrame, tintBy } from "./campus3dEnvelope.js";
import { POLISHED_STEEL } from "./campus3dSunMaterials.js";

export const NINE_BACK=-4.163;
export function nineVestibule(mesh,F,S,api,sill){
  const {at,band,face}=F;
  const {slab,block}=approach(mesh,F,S,api);
  const left=3.565,right=6.035;
  block(3.347,6.264,NINE_BACK-.093,NINE_BACK,sill,3.591);
  block(3.316,left,NINE_BACK,-.71,sill,3.591);
  block(right,6.242,NINE_BACK,-.71,sill,3.591);
  block(left,right,NINE_BACK,-.71,3.24,4.03);
  const tile=S.color(0x775040);
  slab(left,right,NINE_BACK,-.728,sill,sill,tile,{under:-.51,step:.187,grout:S.shadow});
  if(!mesh)return;
  const {line}=approach(mesh,F,S,api);
  const light=S.night>.285;
  // Indirect light from the west sidelight. Keep the lower parts of
  // the three sliding sections in the shadow of the door return.
  const wall=light?[.603,.494,.383,.5]:[.732,.688,.619,.5];
  const lacquer=light?[.733,.617,.519,.5]:[.841,.803,.757,.5];
  const silver=S.color(0x867b6b,POLISHED_STEEL);
  const black=S.color(0x201c1b),glass=[.104,.115,.124,.5];
  const red=S.color(0x8b2720),grip=S.color(0x413229);
  const lamp=light?S.lamp:[.989,.961,.869,.5];
  const floor=sill+.012;
  const L=wallFrame(mesh,at(left,0),at(left,-4),1,F.pt(0,0,0)[1]);
  const kit=approach(mesh,L,S,api);

  // Interior, in metres from the main face toward the east.
  band(right,6.106,sill,3.271,NINE_BACK,-.748,tintBy(wall,.664));
  band(right-.022,right+.02,sill,sill+.101,NINE_BACK,-.749,grip);
  face(left,right,sill,3.27,NINE_BACK,tintBy(wall,.502),tintBy(wall,.87));
  face(left,right,sill,sill+.115,NINE_BACK+.018,grip);
  band(3.297,right,3.211,3.257,NINE_BACK,-.748,wall);
  for(const d of [-1.43,-3.241])band(4.179,5.54,3.172,3.213,d,d+.244,lamp);
  // Hood over the landing indicator, painted steel landing doors.
  L.band(.734,2.936,sill,3.249,-.156,0,wall);
  L.band(.932,2.921,2.811,3.19,-.01,.129,lacquer);
  L.band(.931,1.32,floor,3.055,-.019,.119,wall);
  L.band(2.596,2.924,floor,2.819,-.019,.125,wall);
  L.band(1.29,2.627,floor,2.847,.004,.027,black);
  L.band(1.32,2.596,2.602,2.827,.023,.108,lacquer);
  L.band(1.322,2.603,floor,floor+.015,.032,.14,silver);
  for(const u of [1.318,1.742,2.166]){
    L.band(u,u+.422,floor+.012,2.612,.028,.057,lacquer);
    L.face(u,u+.412,floor+.015,2.581,.06,tintBy(lacquer,.86),lacquer);
    L.face(u,u+.014,floor+.011,2.61,.064,tintBy(wall,.76));
    if(u===1.318)continue;
    L.band(u+.069,u+.347,1.617,2.375,.058,.077,black);
    L.face(u+.087,u+.329,1.64,2.355,.079,glass,[.182,.164,.142,.5]);
    L.face(u+.09,u+.12,1.641,2.354,.08,[.211,.228,.24,.5],glass);
    for(let i=0;i<6;i++)
      L.face(u+.09,u+.325,1.78+i*.083,1.785+i*.083,.082,S.frame);
    L.face(u+.203,u+.217,1.642,2.347,.083,S.frame);
  }
  L.face(2.238,2.486,1.772,1.884,.086,[.769,.671,.282,.5]);
  L.face(2.276,2.423,1.814,1.826,.089,S.dark);
  L.band(2.593,2.691,1.607,2.197,.126,.152,silver);
  L.face(2.606,2.68,1.951,2.169,.157,black);
  L.face(2.637,2.65,2.052,2.131,.161,[.865,.354,.116,.5]);
  L.face(2.623,2.664,1.72,1.767,.157,black);
  L.band(2.632,2.654,1.732,1.757,.158,.171,S.rim);
  L.band(2.584,2.69,2.277,2.527,.127,.238,wall);
  L.band(2.578,2.659,2.302,2.511,.24,.26,lacquer);
  for(const [u,w,h] of [[.965,.18,2.149],[1.169,.232,2.189]]){
    L.face(u,u+w,1.871,h,.125,lacquer);
    L.face(u,u+w,h-.063,h,.132,S.color(0x3774a2));
    for(let j=0;j<4;j++)L.face(u+.028,u+w-.037,1.931+.039*j,1.94+.039*j,.132,S.dark);
  }
  for(const u of [.762,2.604])L.band(u,u<1?1.314:2.933,floor,.652,.123,.139,grip);

  // Eight repeated front edges can be followed across the lower-right
  // crop. Tread, rise and the space above the last visible one are estimates.
  const first=left+.008;
  for(let i=0;i<8;i++){
    const y=first-i*.257,z=floor+.178*(i+1);
    L.band(2.936,4.139,z-.183,z,y-left-.258,y-left,tintBy(wall,.88));
    L.band(2.936,4.139,z-.018,z+.003,y-left-.041,y-left+.003,grip);
    L.face(2.936,4.139,z-.175,z-.026,y-left+.003,tintBy(wall,.793),wall);
  }
  band(1.098,3.585,floor,4.124,-4.207,-4.145,wall);
  band(1.092,3.367,3.787,3.951,-4.213,-2.723,tintBy(wall,.846));
  band(1.098,1.396,1.918,3.847,-4.152,-2.723,wall);
  L.band(2.833,2.939,floor,3.839,-2.441,.006,tintBy(wall,.868));
  kit.line([3.039,.01,floor+1.004],[3.039,.009,floor+.946],.03,red,9);
  kit.line([3.039,.009,floor+.946],[2.91,.007,floor+.946],.028,red,9);
  kit.line([3.039,.01,floor+1.003],[3.039,-1.889,floor+2.315],.031,red,9);
  kit.line([3.039,-1.889,floor+2.315],[3.039,-2.184,floor+2.315],.031,red,9);
  for(const d of [-.341,-1.225,-1.854])
    kit.line([2.94,d,floor+.99-.688*d],[3.039,d,floor+.99-.688*d],.018,grip);
  // The small white service leaf is outside the main glass line.
  L.band(-.108,.563,sill,2.745,-.018,.044,tintBy(wall,.611));
  L.band(-.071,.533,sill+.027,2.707,.044,.055,lacquer);
  L.face(.104,.372,1.817,2.108,.061,wall);
  for(let i=0;i<4;i++)L.face(.021,.462,.749+.051*i,.773+.051*i,.063,S.joint);
  const c=t=>[.239+.068*Math.cos(t),.069,1.961+.068*Math.sin(t)];
  for(let i=0;i<10;i++)kit.line(c(i*.628319),c((i+1)*.628319),.007,red,4);
  kit.line(c(.741),c(3.882),.008,red,5);
  band(3.553,3.572,2.745,3.272,-.764,.126,tintBy(wall,.764));
  line([left+.113,-.782,sill+.027],[right-.044,-.782,sill+.027],.013,silver);
}
