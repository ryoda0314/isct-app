// Crown, cheek blocks, lid and pedal assembly of the upright. In black
// lacquer the reflected stool is particularly clear in 1462, 67.63–68.40.
// Keybed and cushion details come from the side in IMG_1063, 27.73.
import { paint, ALLOY } from "./campus3dTakiSpace.js";
import { rounded, rubber } from "./campus3dTakiJoinery.js";
import { EBONY, KEY_COVER, PIANO_STOOL } from "./campus3dTakiPianoMaterials.js";

const ebony=paint(0x0a090e,EBONY),lip=paint(0x151418,EBONY);
const trim=paint(0xb89c60,ALLOY),brass=paint(0xd9b662,ALLOY);
const shadow=paint(0x080809),whiteKey=paint(0xfffef8),edge=paint(0xe9e8df);
const felt=paint(0x80132a),key=paint(0x17161b,EBONY);
const cover=paint(0x0b0a0d,KEY_COVER),shine=paint(0x18181c,KEY_COVER);

// Cross sections of the front. At each bend the highlight changes
// direction independently. X is parallel to the keyboard.
function moulding(g,lo,hi,section,tone){
  for(let j=1;j<section.length;j++){
    const [y,z]=section[j-1],[t,h,col=tone]=section[j];
    const len=Math.hypot(t-y,h-z);
    g.face([lo,y,z],[hi,y,z],[hi,t,h],[lo,t,h],[0,(z-h)/len,(t-y)/len],col);
  }
}
function keyboard(g){
  const w=1.231,unit=w/52;
  g.box(-.63,.63,-.273,-.045,.696,.715,shadow);
  g.box(-.621,.621,-.118,-.089,.716,.747,felt);
  // From A0 through C8. The five groups of raised notes repeat
  // relative to the seven naturals, including the short bass octave.
  for(let i=0;i<52;i++){
    const a=(i-26)*unit+.00074,b=a+unit-.00148;
    g.box(a,b,-.271,-.113,.713,.738,whiteKey);
    g.box(a,b,-.274,-.27,.731,.738,edge);
    if(![0,2,3,5,6].includes(i%7) || i===51)continue;
    const x=b+.00074;
    g.box(x-.0066,x+.0066,-.215,-.104,.738,.748,shadow);
    g.box(x-.0058,x+.0058,-.214,-.106,.748,.752,key);
    g.face([x-.0066,-.215,.748],[x+.0066,-.215,.748],[x+.0058,-.214,.752],
      [x-.0058,-.214,.752],[0,-.97,.243],key);
  }
  for(const s of [-1,1]){
    const x=s*.667;
    g.box(x-.049,x+.049,-.277,-.077,.699,.771,ebony);
  }
  g.box(-.716,.716,-.102,-.074,.737,.77,ebony);
  g.tube([-.711,-.091,.784],[.711,-.091,.784],.004,brass,trim,7);
  const side=[[-.09,.788],[-.084,.804],[-.032,.867],[-.02,.872]];
  moulding(g,-.707,.707,side,ebony);
  g.box(-.706,.706,-.083,-.027,.748,.785,shadow);
  // Closed in the evening, hinged up in the occupied pose. Include the
  // underside and the little lipping that partly covers the white keys.
  moulding(g,-.71,.71,[[-.091,.774],[-.267,.765],[-.273,.751],
    [-.274,.706],[-.287,.706],[-.287,.76],[-.285,.771,shine],[-.279,.777],
    [-.271,.78],[-.179,.781],[-.091,.786],[-.091,.774]],cover);
  g.box(-.712,.712,-.289,-.287,.727,.735,shine);
  g.box(-.685,.685,-.286,-.28,.707,.724,cover);
}

function hallPiano(g,h){
  // Dark backboard under the keys, front slightly proud of the post.
  g.box(-.74,.74,-.004,.28,.044,h-.015,ebony);
  g.box(-.686,.686,-.024,-.016,.065,.091,lip);
  g.box(-.705,.705,-.017,.123,.117,.652,ebony);
  g.box(-.707,.707,-.026,.022,.052,.119,lip);
  g.box(-.717,.717,-.271,.041,.628,.698,ebony);
  moulding(g,-.716,.716,[[-.271,.627],[-.282,.636],[-.282,.684],
    [-.275,.69],[-.271,.692],[-.271,.711],[-.264,.713]],ebony);
  g.box(-.708,.708,-.035,.026,.866,h-.014,ebony);
  g.box(-.756,.756,-.043,.046,.861,.877,lip);
  rounded(g.at(0,.112),1.535,.356,.007,h-.016,.016,ebony,lip,2);
  g.tube([-.713,.128,h],[.713,.128,h],.0032,brass,trim,6);
  for(let i=0;i<21;i++){
    const x=(i-10)*.0665;
    g.tube([x-.012,.128,h],[x+.014,.128,h],.004,trim,null,6);
  }
  for(const s of [-1,1]){
    const a=.729*s;
    g.box(a-.022,a+.022,-.027,.285,.025,h-.014,ebony);
    g.box(a-.021,a+.021,-.038,-.022,.09,.865,lip);
    const p=g.at(.702*s,-.194);
    p.turn(0,0,[[.001,.056],[.01,.056,rubber],[.019,.037,ebony],
      [.026,.031,shadow],[.051,.019,trim]],14,ebony);
    p.box(-.038,.038,-.039,.343,.046,.127,ebony);
    p.box(-.027,.027,-.024,.031,.126,.62,ebony);
    p.box(-.032,.032,-.031,.036,.621,.642,lip);
    p.box(-.03,.03,-.029,.034,.127,.138,lip);
    p.tube([0,.449,.017],[0,.449,.05],.024,rubber,shadow,7);
    g.box(a-.033,a+.033,-.278,-.005,.626,.764,ebony);
    moulding(g,a-.033,a+.033,[[-.278,.627],[-.285,.642],[-.285,.767],
      [-.281,.775],[-.268,.782],[-.158,.785],[-.136,.79],
      [-.053,.853],[-.04,.876],[-.02,.878]],ebony);
    // Cap the curved cheeks in profile on the exposed ends.
    const x=a+s*.033;
    g.face([x,-.274,.764],[x,-.039,.764],[x,-.039,.868],
      [x,-.142,.785],[s,0,0],ebony);
    g.face([x,-.28,.764],[x,-.14,.764],[x,-.14,.786],[x,-.28,.775],[s,0,0],ebony);
  }
  keyboard(g);
  for(const x of [-.069,0,.069]){
    const p=g.at(x,-.112,0,x*.72);
    p.tube([0,.111,.068],[0,-.028,.033],.009,trim,null,7);
    rounded(p.at(0,-.056),.036,.095,.016,.028,.013,brass,trim,3);
  }
}

function pianoBench(g,h){
  const body=paint(0x0b0b0e,PIANO_STOOL),hide=paint(0x27252b,PIANO_STOOL);
  const seam=paint(0x17151b,PIANO_STOOL),pin=paint(0x342e2d,PIANO_STOOL);
  for(const s of [-1,1]){
    for(const t of [-1,1]){
      const p=g.at(s*.251,t*.142);
      for(let j=0;j<4;j++){
        const q=p.at(0,0,0,j*Math.PI*.5);
        q.face([-.017,-.017,.002],[.017,-.017,.002],[.021,-.021,.389],[-.021,-.021,.389],
          [0,-1,-.01],body);
      }
    }
    const x=.291*s;
    g.tube([x,.019,h-.084],[x+s*.022,.019,h-.084],.025,seam,body,10);
    g.tube([x+s*.021,.019,h-.084],[x+s*.029,.019,h-.084],.014,body,seam,9);
  }
  g.box(-.262,.262,-.152,.152,.313,.386,body);
  rounded(g,.582,.334,.009,.384,.024,body,body,2);
  rounded(g,.589,.339,.013,.409,.01,seam,body,2);
  rounded(g,.594,.352,.017,.417,.05,hide,hide,3);
  rounded(g,.595,.352,.021,.424,.003,seam,hide,3);
  rounded(g,.591,.347,.021,.466,.009,hide,seam,3);
  rounded(g,.578,.33,.022,.473,h-.473,hide,hide,3);
  for(const x of [-.142,.142])g.turn(x,0,[[h,.017],[h+.004,.011,pin],[h+.006,.005,body]],10,pin);
}
export const pianoFittings={hallPiano,pianoBench};
