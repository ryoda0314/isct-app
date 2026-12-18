// Manual entrance. The two lower panes, the lock box and the paper
// layout are modeled separately. The notice text is not legible.
import { tintBy } from "./campus3dEnvelope.js";
import { LECTURE_RENDER, LECTURE_PANE } from "./campus3dSouthLectureMaterials.js";
import { POLISHED_STEEL, WHITE_METAL } from "./campus3dSunMaterials.js";
import { textCells } from "./campus3dSignText.js";
import { lectureDoor as M, lectureLevel as Z } from "./campus3dSouthLecturePlan.js";

export function inscription({face},word,mid,z,w,h,d,paint,b=700){
  const letters=textCells(word,h,{b});
  if(!letters)return;
  const ratio=w/letters.w;
  for(const [x,y,dx,dy] of letters.rects){
    const a=mid-w*.5+x*ratio;
    face(a,a+dx*ratio,z+y,z+y+dy,d,paint);
  }
}

function posters(F,S){
  const {face}=F;
  const red=S.color(0xa84732),navy=S.color(0x355581),ochre=S.color(0xe1b761);
  const paper=S.color(0xece9d8),ink=S.color(0x524d42);
  function card(u,v,w,h,accent,rows,strip){
    const a=M+u,b=a+w,z=Z+v;
    face(a,b,z,z+h,.201,paper);
    face(a+.009,b-.009,z+h*.831,z+h-.014,.204,accent);
    const step=h*.611/rows;
    for(let j=0;j<rows;j++){
      const y=z+h*.746-step*j;
      face(a+.019,b-.024-w*(j%3===2?.18:0),y-.008,y,.204,ink);
    }
    if(strip)face(a+.016,b-.016,z+.018,z+.066,.204,strip);
  }
  card(-.449,1.026,.296,.386,ochre,4,navy);
  card(-.416,1.442,.237,.274,ink,5);
  card(.254,1.037,.312,.369,navy,5,ochre);
  inscription(F,"SL-101",M+.406,Z+1.341,.242,.047,.207,paper);
  card(.254,1.425,.312,.411,ink,4,ochre);
  face(M-.67,M-.495,Z+1.431,Z+1.636,.201,red);
  inscription(F,"AED",M-.582,Z+1.571,.143,.048,.207,paper,800);
  F.brace(M-.635,Z+1.523,M-.577,Z+1.467,.206,.015,.004,paper);
  F.brace(M-.577,Z+1.467,M-.531,Z+1.53,.206,.015,.004,paper);
}

export function lectureLeaves(F,S,{line}) {
  const {band,face}=F,metal=S.color(0x565661,WHITE_METAL),reveal=S.color(0x242528);
  const steel=S.color(0xbcbab0,POLISHED_STEEL),black=S.color(0x141818);
  const plate=S.color(0xb4aa94,POLISHED_STEEL);
  band(M-.89,M+.89,Z,2.259,.058,.158,reveal);
  band(M-.898,M+.898,Z-.033,Z+.016,.147,.314,metal);
  band(M-.89,M+.89,2.213,2.245,.152,.231,metal);
  for(const t of [-1,1]){
    const x=M+t*.442;
    const hinge=M+t*.849;
    band(x-.433,x+.433,Z+.019,2.211,.141,.173,metal);
    for(const [z0,z1] of [[.195,.874],[.981,1.944]]){
      face(x-.341,x+.341,Z+z0-.009,Z+z1+.009,.179,black);
      // View-dependent reflection in the glass behind the notices.
      face(x-.331,x+.331,Z+z0,Z+z1,.186,S.color(0x172128,LECTURE_PANE),S.color(0x354044,LECTURE_PANE));
      band(x-.337,x+.337,Z+z0-.018,Z+z0,.184,.219,S.dark);
      for(const a of [x-.339,x+.339])band(a-.008,a+.008,Z+z0,Z+z1,.183,.208,reveal);
    }
    for(const z of [.242,.972,1.81])line([hinge,.211,Z+z],[hinge,.211,Z+z+.132],.018,black);
    const handle=M+t*.055;
    band(handle-.031,handle+.031,Z+.805,Z+1.118,.173,.217,reveal);
    line([handle,.26,Z+.824],[handle,.26,Z+1.092],.021,black,8);
    for(const z of [.841,1.073])line([handle,.197,Z+z],[handle,.262,Z+z],.019,metal);
    for(const u of [x-.291,x+.291])line([u,.2,Z+1.06],[u,.283,Z+1.06],.014,steel);
    line([x-.347,.284,Z+1.06],[x+.347,.284,Z+1.06],.018,steel,10);
    band(x-.341,x+.341,Z+.856,Z+.87,.18,.196,steel);
  }
  posters(F,S);
  // Brushed nameplate to the right, plus the small room strip over the door.
  const x=M+1.432;
  band(x-.388,x+.388,1.765,1.958,.182,.236,plate);
  face(x-.385,x+.385,1.769,1.955,.238,S.color(0x948c77),S.color(0xd2c9b1));
  inscription(F,"大岡山南講義棟",x,1.807,.651,.089,.242,black,800);
  for(const a of [x-.37,x+.37])line([a,.237,1.862],[a,.244,1.862],.007,metal);
  const y=M+.373;
  band(y-.179,y+.179,2.293,2.389,.18,.2,tintBy(S.ivory,.83));
  inscription(F,"講義室",y+.048,2.312,.138,.04,.208,black,800);
  const push=M+1.029;
  band(push-.043,push+.043,1.149,1.278,.18,.232,metal);
  face(push-.036,push+.036,1.155,1.271,.234,S.rim);
  band(push-.017,push+.018,1.179,1.251,.233,.249,steel);
}

export function lectureCanopy(F,S,{line}){
  const {band,face}=F;
  const ivory=S.color(0xece7cf,WHITE_METAL),stone=S.color(0xfff7e1,LECTURE_RENDER),join=S.color(0x918e7e);
  const cream=S.color(0xdad4c2),rim=S.color(0xb9b8b0,POLISHED_STEEL);
  const start=2.009,end=6.017,top=2.671,lower=2.461,nose=2.054;
  // Cast slab, tiled edge coping, underside and short fluorescent fitting.
  band(start,end,lower,top-.057,.173,nose-.015,stone);
  band(start-.011,end+.011,top-.06,top,.168,nose,ivory);
  band(start-.012,end+.012,top-.066,top-.052,.19,nose+.006,join);
  for(let i=1;i<28;i++){
    const x=start+(end-start)*i/28;
    face(x-.002,x+.002,top-.056,top,nose+.004,join);
  }
  for(const x of [start-.011,end+.012]){
    for(let i=1;i<14;i++){
      const d=.168+(nose-.168)*i/14;
      band(x-.003,x+.003,top-.057,top+.002,d-.003,d+.003,join);
    }
  }
  band(3.51,4.476,2.351,lower,.956,1.137,S.dark);
  band(3.505,4.481,2.364,lower-.023,.946,1.149,ivory);
  band(3.559,4.427,2.33,2.384,.961,1.133,S.night>.18?S.lamp:cream);
  line([2.398,1.891,2.485],[2.398,1.89,2.325],.063,join,10);
  line([2.398,1.902,2.338],[2.398,1.815,2.276],.062,join,10);
  line([2.398,1.815,2.277],[2.398,.372,2.236],.061,rim,10);
  line([2.398,.375,2.239],[2.398,.326,2.158],.063,join,10);
  for(const d of [.381,1.789])line([2.398,d,2.298],[2.398,d,2.257],.072,S.trim,8);
  const black=S.color(0x22232a);
  for(const x of [1.441,1.844]){
    line([x,.34,.235],[x,.34,1.845],.036,black,8);
    band(x-.13,x+.132,1.857,2.176,.166,.423,S.trim);
    face(x-.122,x+.12,1.872,2.158,.426,S.concrete);
    for(const z of [.615,1.185,1.71])line([x,.34,z],[x,.34,z+.027],.046,S.frame);
  }
  line([1.523,.338,1.874],[1.54,.338,1.656],.018,black);
  line([1.54,.338,1.656],[1.758,.338,1.656],.018,black);
  line([1.758,.338,1.656],[1.79,.338,1.87],.018,black);
  line([2.398,.326,.316],[2.398,.326,2.179],.061,cream,10);
  for(const z of [1.03,1.68,2.121])line([2.398,.326,z],[2.398,.326,z+.025],.069,rim);
  // Small camera below the canopy. Two wall arms over the entrance and return.
  band(2.72,2.819,2.236,2.407,.187,.296,S.dark);
  line([2.772,.275,2.308],[2.846,.502,2.317],.019,S.trim);
  band(2.78,2.901,2.275,2.364,.49,.677,ivory);
  face(2.808,2.886,2.291,2.352,.682,black);
  for(const [x,h] of [[3.033,3.846],[9.748,4.078]]){
    band(x-.071,x+.071,h-.454,h-.279,.17,.296,S.trim);
    line([x,.261,h-.359],[x,.466,h-.099],.024,rim,8);
    line([x,.466,h-.099],[x,.765,h-.012],.026,rim,8);
    band(x-.113,x+.113,h-.064,h+.017,.601,.993,S.trim);
    band(x-.097,x+.097,h-.085,h-.064,.635,.97,S.night>.24?S.lamp:cream);
  }
  band(3.059,3.323,2.881,3.494,.179,.388,ivory);
  band(3.081,3.3,2.907,3.46,.382,.403,cream);
  line([3.18,.262,2.665],[3.18,.262,2.917],.029,S.trim);
  line([3.137,.363,3.049],[3.052,.985,3.154],.036,S.trim);
  line([3.137,.363,3.109],[3.052,.985,3.154],.028,S.trim);
  const wire=S.color(0x666470);
  let last=[5.412,.214,2.679];
  for(const [s,h] of [[5.697,2.736],[5.963,2.69],[6.189,2.607],[6.372,2.575],
    [7.566,2.561],[8.745,2.553],[10.483,2.544],[11.831,2.564],[12.201,2.56]]){
    line(last,[s,.214,h],.013,wire);
    band(s-.026,s+.026,h-.041,h+.029,.178,.235,S.dark);
    last=[s,.214,h];
  }
}
