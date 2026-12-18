// Both banks of workstations, their chairs and the return to the service
// counter. 0723 at 300.40 and 302.52, 1462 at 235.64 and 244–247.
import { paint, ALLOY, ASH, BOARD } from "./campus3dTakiSpace.js";
import { white, steel, rubber, rounded, bentBack, runTube } from "./campus3dTakiJoinery.js";
import { printPanel, printTop } from "./campus3dTakiPrints.js";
import { desktop, uprightFiles } from "./campus3dTakiOffice.js";
import { issue, stand, volumes } from "./campus3dTakiBooks.js";

const birch=paint(0xd4b785,ASH),oak=paint(0xc7a87b,BOARD),top=paint(0xe5ce9f,BOARD);
const maple=paint(0xf2e8d4,BOARD),ply=paint(0xb9b6b6),rim=paint(0x9c9b99);
const leg=paint(0x454748,ALLOY),metal=paint(0xb4b2ab,ALLOY),cable=paint(0x494946);
const casework=paint(0xe1e1dc),paper=paint(0xf5f4f0);
const green=paint(0x9aba84),ink=paint(0x56574b),deep=paint(0x708857),cord=paint(0x938976);

function greyPly(g,h){
  for(const x of [-.206,.206]){
    const p=g.at(x,0);
    p.box(-.011,.011,-.175,.174,.363,.416,birch);
    runTube(p,[[0,-.223,.007],[0,-.159,.386],[0,-.159,.422],
      [0,-.196,.636],[0,-.219,.785]],.017,birch,6);
    p.tube([0,.212,.007],[0,.158,.398],.015,birch,null,7);
    p.tube([0,-.216,.743],[0,-.218,.786],.017,birch,oak,6);
    for(const y of [-.224,.213])p.tube([0,y,.003],[0,y,.017],.016,rubber,null,6);
    for(const y of [-.144,.131])p.box(-.013,.013,y-.021,y+.021,.36,.418,oak);
  }
  for(const y of [-.146,.135])g.box(-.207,.207,y-.019,y+.019,.367,.416,oak);
  rounded(g.at(0,.017),.42,.402,.037,.412,.022,ply,rim,3);
  bentBack(g.at(0,.212),[[.008,.609],[.018,.618],[.038,h-.013],
    [.036,h],[.021,h],[.019,h-.025],[-.002,.624]],.435,.46,ply,10);
}
function pcBank(g,h,it,M){
  g.box(-.497,.497,-.835,.835,.004,.044,oak);
  g.box(-.541,.541,-.875,.875,.042,h-.021,top);
  g.box(-.924,.924,-.905,.905,h-.026,h,top);
  for(const y of [-.876,.876])g.box(-.541,.541,y-.006,y+.006,.04,h-.025,birch);
  g.box(-.004,.004,-.879,.879,h,h+.002,oak);
  for(const s of [-1,1]){
    const q=g.at(0,0,h,s>0?Math.PI/2:-Math.PI/2);
    q.box(-.279,.279,-.123,-.103,.001,.005,leg);
    for(let j=0;j<2;j++){
      const x=j?.415:-.415;
      const t=q.at(x,-.419,0,(j?1:-1)*(s>0?.021:.043));
      desktop(M,t,false);
      t.box(-.153,.153,.031,.052,.192,.283,leg);
      const rear=t.at(0,.053,0,Math.PI);
      for(let i=0;i<6;i++)rear.plane(-.134+i*.045,-.109+i*.045,-.001,.263,.275,cable);
      // Leads leave the back of each monitor and reach a shared chase.
      for(let i=0;i<2;i++){
        const a=i===0?.092:.007;
        runTube(t,[[a,.046,.209],[a+.009,.077,.165],[a+.027,.086,.05],[a,.114,.011],
          [-x*.3,.174,.005],[-x*.52,.32,.003]],.0032,i?cable:metal,4);
      }
      runTube(t,[[.232,-.159,.012],[.228,-.065,.028],[.152,.009,.012],[.089,.078,.011]],.003,cable,4);
    }
  }
  for(const s of [-1,1]){
    const q=g.at(0,.036,h,s>0?Math.PI/2:-Math.PI/2);
    q.box(-.101,.105,-.017,.001,.003,.16,casework);
    printPanel(M,q,"caution",-.096,.096,-.018,.012,.149);
  }
}

function lowStudy(g,h){
  g.box(-.596,.596,-.39,.39,h-.031,h,maple);
  g.box(-.548,.548,-.039,.039,h-.094,h-.03,leg);
  for(const x of [-.511,.511]){
    g.box(x-.021,x+.021,-.021,.021,.04,h-.03,leg);
    g.box(x-.019,x+.019,-.32,.32,.026,.047,steel);
    for(const y of [-.275,.275]){
      g.tube([x,y,.004],[x,y,.029],.019,leg,null,6);
      g.box(x-.02,x+.02,y-.048,y+.048,.02,.041,metal);
    }
  }
}
function bentStool(g,h){
  g.turn(0,0,[[h-.024,.145],[h-.02,.15,oak],[h-.004,.15,oak],[h,.146,maple]],17,maple);
  for(let j=0;j<3;j++){
    const k=g.at(0,0,0,j*Math.PI*2/3);
    k.box(-.019,.019,.115,.143,.003,h-.056,birch);
    k.box(-.019,.019,.022,.104,h-.056,h-.024,oak);
    runTube(k,[[0,.128,h-.066],[0,.128,h-.049],[0,.118,h-.041],[0,.094,h-.038]],.019,birch,6);
  }
}

function plant(p){
  p.turn(0,0,[[0,.058],[.122,.077,white],[.13,.079,casework]],12,ink);
  for(let j=0;j<9;j++){
    const k=p.at(0,0,0,2.39996*j);
    let a=[0,0,.106];
    for(let i=1;i<=8;i++){
      const x=i*(.022+j%3*.006),z=Math.max(.006,.115+.044*Math.sin(i*.919)-i*.023);
      const b=[x,.009*Math.sin(i+j),z];
      k.tube(a,b,.0018,deep,null,4);
      if(i>=2){
        const d=((i+j)%2?1:-1)*.021;
        const tip=[x+.044,d*1.34,z+.014],mid=[x+.02,d*.61,z+.018];
        k.face(b,[x+.008,d,z+.009],tip,mid,[-.2,d*13,.93],j%3?green:deep);
        k.face(b,mid,tip,[x+.035,d*.41,z+.005],[.2,-d*13,.93],j%2?deep:green);
      }
      a=b;
    }
  }
}

// 0723 300.22–302.53 and the reverse side in 1462 234.04–234.79.
// Four bays across. The insets alternate on the PC side, so some books
// show on both sides, while the middle row has a view through to the hall.
function whiteStack(g,h,it,M){
  const end=1.378,pitch=.682,screen=paint(0xd8cabc);
  for(let i=-2;i<=2;i++){
    const x=i*pitch;
    g.box(x-.012,x+.012,-.21,.21,.128,h-.02,white);
    if(i%2===0)for(const y of [-.186,.186])
      g.box(x-.013,x+.013,y-.013,y+.013,.003,.13,casework);
  }
  const levels=[.146,.474,.806,h];
  for(const z of levels)g.box(-end,end,-.21,.21,z-.021,z,white);
  for(let i=0;i<4;i++){
    const x=(i-1.5)*pitch;
    for(let j=0;j<3;j++){
      const z=levels[j],q=g.at(x,0,z);
      if((i+j)%2===0)q.box(-.33,.33,-.204,-.186,0,levels[j+1]-z-.021,screen);
      const reverse=q.at(0,0,0,Math.PI);
      if(i===3 && j===2){
        volumes(q.at(-.241,-.155),12,11,true);
        volumes(reverse.at(-.306,-.183),8,3,true);
      }
      if(i===1 && j===2){
        issue(M,q.at(.184,-.033),4,.189,.239,.044);
        issue(M,q.at(-.032,-.041),2,.173,.232,.039);
      }
      if(i===2 && j===1 || i===3 && j===0)issue(M,q.at(.168,.034),i,.194,.265,.011);
      if(j===1 && i!==2)volumes(reverse.at(-.271,-.175),[10,5,0,8][i],i+2,true);
      if(j===0 && i<3)issue(M,reverse.at(.076,-.065),i+1,.188,.272,.026);
    }
  }
  plant(g.at(1.068,-.003,h));
  issue(M,g.at(-.216,.024,h),5,.192,.261,.003);
  stand(M,g.at(-1.068,-.02,h),"guide",.164,.204);
  stand(M,g.at(.821,.021,h,Math.PI),"world",.122,.165);
}

function supportStack(g,h){
  for(const x of [-.893,0,.893])g.box(x-.013,x+.013,-.197,.203,.06,h,white);
  for(const z of [.093,.456,.811,h])g.box(-.906,.906,-.196,.198,z-.023,z,white);
  g.box(-.899,.899,.177,.197,.089,h,casework);
  for(const x of [-.886,.886])for(const y of [-.167,.168])
    g.tube([x,y,0],[x,y,.069],.014,steel,null,5);
  uprightFiles(g.at(-.84,-.149,.456),6);
  uprightFiles(g.at(.221,-.138,.811),4);
  uprightFiles(g.at(.068,-.135,.456),7);
  uprightFiles(g.at(-.844,-.153,.811),3);
  g.box(.374,.81,-.115,.145,.456,.726,deep);
  g.plane(.464,.733,-.116,.573,.689,paper);
  g.box(-.437,-.068,-.097,.144,.811,.876,rim);
  g.box(-.38,-.016,-.075,.167,.091,.242,casework);
}
function wallLedge(g,h){
  g.box(-1.089,1.089,-.195,.195,h-.023,h,casework);
  for(const x of [-1.026,1.026]){
    g.box(x-.017,x+.017,-.156,-.122,.014,h-.022,steel);
    g.box(x-.021,x+.021,-.164,.164,.005,.032,leg);
  }
}
function windowLamp(g){
  g.turn(0,0,[[0,.14],[.012,.145,metal],[.026,.086,steel]],14,metal);
  g.tube([0,0,.019],[0,0,1.387],.009,metal,null,6);
  g.tube([0,0,1.386],[0,-.393,1.555],.007,steel,null,6);
  g.tube([0,-.378,1.566],[0,-.454,1.501],.054,metal,paper,10);
  g.box(-.158,.158,-.032,.013,.937,1.108,white);
  runTube(g,[[.006,-.009,1.384],[.037,-.038,1.178],[.078,0,.63],[.061,.035,.2],[.094,.05,.008],[.154,.178,.006]],.003,cord,5);
}
export const workFittings={
  greyPly,pcBank,lowStudy,bentStool,whiteStack,supportStack,wallLedge,windowLamp
};
