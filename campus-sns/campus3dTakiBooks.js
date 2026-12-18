// The two stepped display islands on B1. Open on the two ends, facing
// along the gallery. IMG_1462, 222.9–229.9. See also IMG_0723 at 403.58.
import { BOARD, FELT, paint } from "./campus3dTakiSpace.js";
import { printPanel, printTop } from "./campus3dTakiPrints.js";

const ply=paint(0xd8ba84,BOARD),top=paint(0xe1c797,BOARD),edge=paint(0xb69564);
const white=paint(0xf5f4ed),paper=paint(0xe6dfcc),copy=paint(0x41414b);
const tint=[0x415578,0xf8d9d0,0xd3be9c,0x91acc2,0x89a4d1,0xd1d5be,0xd7be65,0x677b69].map(h=>paint(h));
export const leaflets=["voyage","listing","tokyo","study","abroad","world","yellow","green"];

// A few independently stacked booklets, with a cover, page edges and
// (when seen from the side) the thin coloured spine.
export function issue(M,g,i=0,w=.157,d=.222,h=.012){
  const a=w/2,b=d/2;
  g.box(-a,a,-b,b,0,h,paper);
  g.plane(-a,a,-b-.0008,h-.004,h,tint[i%8]);
  if(h>.024)g.plane(-a,a,-b-.0008,h*.361,h*.40,tint[i%8]);
  printTop(M,g,leaflets[i%8],-a,a,-b,b,h+.0008);
}
const spines=[0xf1f0dc,0x768fb0,0x404257,0x739d93,0xdece9c,0xe5daae,0x677383,0xb6c4bc,0x845757,0x4f7551,0xdfdccf,0xdab38e].map(h=>paint(h));
export function volumes(g,n,id=0,tall=false){
  let x=0;
  for(let i=0;i<n;i++){
    const k=(i+id)%13,a=k*7%11;
    const y=.005*(a%5),width=tall?.037:.014+.0035*(a%5),height=(tall?.247:.191)+.008*(k%6);
    const col=tall && i>6?white:spines[(k*5+3)%12],l=i>6?copy:paper;
    g.box(x,x+width-.001,y,y+.183,0,height,col);
    g.plane(x+.002,x+width-.003,y-.0009,height-.045,height-.014,l);
    g.plane(x+.001,x+width-.002,y-.0008,.029,.044,a%2?tint[k%8]:paper);
    if(tall){
      g.plane(x+.01,x+width-.01,y-.001,.096,.167,i<7?white:spines[6]);
      g.plane(x+.004,x+width-.004,y-.001,.045,.064,tint[4]);
    }
    x+=width;
  }
}

export function stand(M,g,name,w=.164,h=.224){
  const x=w/2;
  g.box(-x,x,-.031,.082,0,.011,ply);
  g.box(-x,x,-.028,-.013,0,.036,top);
  g.face([-x,-.013,.012],[x,-.013,.012],[x,.05,h],[-x,.05,h],[0,1,-.25],paper);
  printPanel(M,g,name,-x,x,-.014,.012,h,.062);
}

function smallToy(g,cat){
  const fur=cat?white:paint(0xbe9167,FELT);
  const fabric=cat?fur:paint(0x9b4043,FELT),pink=paint(0xe8c3b2);
  g.turn(0,0,[[0,.022],[.011,.036,fur],[.038,.033,fabric],[.064,.025,fabric],
    [.073,.034,fur],[.091,.04,fur],[.112,.034,fur],[.121,.019,fur]],9,fur);
  for(const side of [-1,1]){
    const x=side*.025;
    if(cat)g.turn(x,0,[[.103,.016],[.139,.002,fur]],5,fur);
    else {
      g.turn(x*1.14,0,[[.103,.012],[.115,.016,fur],[.131,.005,fur]],7,fur);
      g.turn(x*1.18,-.024,[[0,.017],[.013,.02,fur],[.023,.015,fur],[.028,.006,fur]],7,fur);
      g.tube([x,0,.051],[side*.042,-.021,.039],.013,fur,fur,7);
    }
    g.tube([x*.51,-.034,.094],[x*.51,-.04,.094],.0024,copy,copy,6);
  }
  g.tube([0,-.034,.085],[0,-.044,.085],cat?.004:.008,cat?pink:fur,cat?pink:copy,7);
  if(cat)g.tube([0,.029,.024],[.021,.048,.059],.007,fur,pink,6);
}

function showTop(M,t,east){
  if(east){
    t.box(-.143,.153,-.205,.099,0,.036,paper);
    printTop(M,t,"chess",-.143,.153,-.205,.099,.037);
    stand(M,t.at(-.233,-.042,0,-Math.PI/2),"world",.228,.247);
    stand(M,t.at(.012,.195,0,Math.PI),"voyage",.332,.252);
    stand(M,t.at(-.145,-.252,0,-.089),"voyage",.091,.119);
    smallToy(t.at(.043,-.181,.037,-.068),true);
    smallToy(t.at(.051,.068,.037,Math.PI+.221),true);
  }else{
    smallToy(t.at(-.196,-.214,0,-.536),false);
    issue(M,t.at(.026,-.173,0,.025),5);
    issue(M,t.at(.187,-.173,0,-.027),3,.153,.205,.016);
    issue(M,t.at(.095,.099,0,1.58),4);
    stand(M,t.at(-.213,.092,0,-1.425),"world",.156,.191);
  }
}

function island(g,h,it,M){
  const east=it.variant===1;
  // Looking along +U, the spines on the east end face the aisle at
  // the notice boards. The sides left clear form the line of the walk.
  const a=g.at(0,0,0,Math.PI),w=.602;
  a.box(-.568,.568,-.576,.576,.001,.047,edge);
  for(const z of [.042,.308,.581]){
    a.box(-w,w,-w,w,z,z+.021,z>.5?top:ply);
  }
  for(const x of [-.593,0,.593])a.box(x-.009,x+.009,-w,w,.06,.588,ply);
  a.box(-w,w,-.009,.009,.057,.599,ply);
  a.box(-.304,.304,-.302,.302,h-.021,h,top);
  a.box(-.299,.299,-.009,.009,.601,h-.02,ply);
  for(const x of [-.294,.294])a.box(x-.01,x+.01,-.302,.302,.598,h-.021,ply);
  for(const side of [0,1]){
    const k=side*4+(east?2:0);
    const p=a.at(0,0,0,side*Math.PI);
    for(const z of [.043,.311,.58,h-.018]){
      const x=z>.62?.301:.602;
      p.plane(-x,x,-x-.001,z,z+.003,edge);
    }
    // Low shelves have stacks, with the lower bay of the east end empty.
    for(let row=east&&!side?1:0;row<2;row++){
      for(const x of [-.47,-.282,-.105,.154,.366]){
        if(x>0 && row===0 && side===0)continue;
        issue(M,p.at(x,-.452,.063+row*.266,x*.16),k+row+Math.round(4+x*6),.156,.22,.013+(row?.008:0));
      }
    }
    if(east && !side)volumes(p.at(-.277,-.289,.602),14,2,true);
    else if(side)volumes(p.at(-.241,-.268,.602),9,k);
    else for(let j=0;j<3;j++)issue(M,p.at(-.184+j*.176,-.154,.602,.042*j),[1,4,3][j]);
    for(const [j,x] of [-.201,0,.201].entries()){
      issue(M,p.at(x,-.449,.602,[.03,.009,-.024][j]),k+[2,7,3][j],.185,.261,[.028,.021,.053][j]);
    }
    // The long edges hold five A5 stacks, all facing out.
    const s=p.at(-.453,0,.602,-Math.PI/2);
    for(let j=0;j<5;j++){
      issue(M,s.at((j-2)*.192,0,0,.017*(2-j)),k+[3,0,1,7,3][j],.178,.244,[.008,.018,.027,.027,.011][j]);
    }
  }
  showTop(M,a.at(0,0,h),east);
}

export const bookFittings={island};
