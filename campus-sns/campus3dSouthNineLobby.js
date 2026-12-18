// South 9 foyer. SSC ea76e099 (exterior), f50133a5 (looking to the
// right as we enter), d7865d87 (AED), deba7fd0 (hall call). No images
// or posted notices are sampled by the application.
import { alloy,enamel,tiled,snow,nickel,steel,gun,slate,navy,scarlet,cream,
  rubber,aqua,mat,flat,aed } from "./campus3dSouthPorch.js";
import { nineAED } from "./campus3dSouthDistrictPlan.js";

const pi=Math.PI,frame=alloy(0xafa799),green=enamel(0x3f9883),wall=enamel(0xe3dfd4);
const paper=enamel(0xece6d4),lemon=enamel(0xdeba54),sky=enamel(0xaecacf);
function mail(F){
  // Four locks across in each of the two clear rows. The bottom is
  // partly hidden by the bin. The two sizes of door below are inferred.
  F.box(-.741,.741,-.005,.398,.255,1.728,gun);
  for(const x of [-.748,.739])F.box(x,x+.012,-.034,.396,.24,1.735,nickel);
  for(const z of [.234,1.719])F.box(-.749,.752,-.044,.387,z,z+.018,steel);
  for(let i=0;i<4;i++){
    const x=-.737+i*.369;
    const sections=i<2?[.26,.581,.902,1.308,1.713]:[.26,.902,1.308,1.713];
    for(let j=1;j<sections.length;j++){
      const a=sections[j-1],b=sections[j];
      F.box(x,x+.363,-.034,.003,a,b-.006,(i+j)%2===1?alloy(0xb9b7ae):alloy(0xc6c3bc));
      F.plane(x+.016,x+.343,-.036,b-.064,b-.016,paper);
      F.plane(x+.226,x+.277,-.038,b-.111,b-.078,lemon);
      F.box(x+.019,x+.066,-.061,-.036,b-.158,b-.089,rubber);
      F.plane(x+.037,x+.045,-.063,b-.134,b-.103,nickel);
      if(i>=2&&j===1){
        F.box(x+.015,x+.349,-.042,-.033,b-.234,b-.116,frame);
        F.plane(x+.044,x+.333,-.044,b-.153,b-.126,gun);
        F.plane(x+.132,x+.317,-.046,b-.29,b-.238,i===3?scarlet:paper);
      }else if(i===3){
        F.plane(x+.099,x+.323,-.038,b-.319,b-.142,paper);
        F.plane(x+.119,x+.264,-.04,b-.201,b-.192,gun);
      }
    }
  }
}
function timepiece(F){
  F.tube([0,0,0],[0,-.045,0],.183,green,null,24);
  F.tube([0,-.038,0],[0,-.048,0],.161,snow,null,24);
  for(let i=0;i<12;i++){
    const x=Math.sin(i*pi/6),z=Math.cos(i*pi/6);
    F.tube([.132*x,-.05,.132*z],[.154*x,-.05,.154*z],.004,gun,null,5);
  }
  // Fixed hands are illustrative. The photograph gives no capture time.
  F.tube([0,-.053,0],[.058,-.053,.076],.007,gun,null,6);
  F.tube([0,-.055,0],[-.105,-.055,.066],.0048,gun,null,6);
}
function notices(F,w,h,tint){
  F.box(0,w,-.035,.003,0,h,frame);
  F.plane(.018,w-.018,-.038,.017,h-.017,tint);
  F.plane(.023,w-.023,-.04,h-.128,h-.038,navy);
  for(let i=0;i<3;i++){
    const x=.077+i*.301*w;
    const a=x+.238*w;
    F.plane(x,a,-.042,.079,h-.177,i===1?snow:paper);
    F.plane(x+.018,a-.018,-.044,h-.24,h-.217,i===1?aqua:gun);
    F.plane(x+.021,a-.036,-.044,.24,.293,i===0?sky:cream);
  }
}
function liftBay(R){
  const L=R.at(37.075,-207.844,0);
  for(const e of [-1,1]){
    const x=e*.504;
    L.box(x-.046,x+.046,-.165,.024,.002,2.149,nickel);
    L.box(x-.048,x+.048,-.168,-.154,.005,.165,gun);
    const a=e<0?-1.084:.54,b=e<0?-.54:1.124;
    L.box(a,b,-.154,.005,.006,2.995,wall);
    L.box(a,b,-.16,-.151,.008,.096,steel);
  }
  L.box(-.55,.55,-.167,.017,2.102,2.195,nickel);
  L.box(-.553,.553,-.152,.006,2.191,2.991,wall);
  L.box(.639,1.023,-.183,-.153,1.637,1.888,steel);
  L.plane(.651,1.011,-.185,1.648,1.872,sky);
  L.plane(.653,1.009,-.187,1.801,1.868,aqua);
  L.plane(.654,1.001,-.187,1.367,1.573,paper);
  L.plane(.694,.941,-.189,1.502,1.518,scarlet);
  mat(L,-.531,.523,-1.114,-.173,.018,slate);
  for(let i=0;i<6;i++)for(let j=0;j<5;j++){
    if((i+j)%2)continue;
    const a=-.50+i*.168,b=-1.079+j*.176;
    flat(L,a,a+.165,b,b+.174,.0395,gun);
  }
  L.box(-2.86,-1.515,-.184,-.118,.019,1.318,snow);
  L.tube([-1.921,-.184,1.146],[-1.921,-.219,1.146],.078,scarlet,null,10);
  L.tube([-1.921,-.184,.928],[-1.921,-.216,.928],.066,scarlet,null,10);
}
export function nineLanding(G,F){
  const R=F.at(0,0,.32);
  // Turn right from the glass doors. AED is the first object; mail
  // and recycling continue inward. The tiled jamb is on the left.
  aed(G,R.at(...nineAED,0,-pi*.5));
  mail(R.at(41.874,-213.093,0,-pi*.5));
  const box=R.at(41.839,-211.985,0,-pi*.5);
  box.box(-.334,.318,-.009,.401,.022,.783,steel);
  box.box(-.319,.301,.004,.38,.005,.062,gun);
  box.plane(-.264,.214,-.014,.509,.69,paper);
  box.plane(-.212,.121,-.017,.626,.656,scarlet);
  // Thin dispenser and weighted foot on the second mat.
  const S=R.at(41.558,-211.188,0);
  S.tube([0,0,.012],[0,0,.053],.174,gun,null,16);
  S.tube([0,0,.042],[0,0,.954],.018,gun,null,8);
  S.box(-.079,.078,-.099,.032,.925,1.169,snow);
  S.plane(-.058,.058,-.103,1.062,1.154,navy);
  S.box(-.103,.102,-.128,.017,.884,.908,gun);
  const left=R.at(38.511,-214.342,0,pi*.5);
  left.box(-.36,.36,-.282,.029,.097,2.024,cream);
  left.box(-.337,.337,-.302,-.269,.362,1.991,wall);
  left.box(-.344,.352,-.316,-.294,.537,.655,steel);
  left.plane(-.084,.084,-.305,1.478,1.599,gun);
  left.plane(-.266,.253,-.306,.83,.924,steel);
  const B=R.at(38.229,-208.012,0);
  B.box(0,8.072,-.008,.03,.008,3.014,wall);
  B.box(.012,8.064,-.036,-.007,.022,.131,frame);
  notices(B.at(.239,-.008,1.015),1.478,.979,tiled(0xb8b795));
  notices(B.at(1.855,-.008,1.045),1.216,.908,sky);
  timepiece(B.at(.99,-.013,2.231));
  for(const x of [3.332,4.349]){
    B.box(x,x+1.007,-.024,-.008,.013,2.174,frame);
    B.box(x+.014,x+.989,-.033,-.023,.028,2.158,snow);
    B.tube([x+.899,-.033,.982],[x+.899,-.085,.982],.033,steel,null,8);
  }
  B.box(3.325,5.359,-.063,-.015,2.164,2.213,frame);
  mat(R,38.947,41.756,-212.059,-210.911,.018,navy);
  liftBay(R);
}
