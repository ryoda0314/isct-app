// Seasonal confectionery, 209–212 and 221–225 s. Two trolleys abut on
// each short end. The narrow faces sell different goods on the return loop.
import { castor } from "./campus3dTokyuFoyer.js";
import { paint, rotateFrom } from "./campus3dTokyuIllustration.js";
import { contactPatch } from "./campus3dTokyuMaterials.js";

const dark="#32282a", black="#231f22", paper="#fcf7e6", gold="#ce9955";
const red="#ae2b2b", sage="#4f7149", beige="#efe6d0";
function skirt(m,x,y,w,d,h) {
  const radius=.061;
  const box=(z,dx,dy)=>{
    const a=dx*.5,b=dy*.5;
    return [[-a+radius,-b],[a-radius,-b],[a,-b+radius],[a,b-radius],[a-radius,b],[-a+radius,b],[-a,b-radius],[-a,-b+radius]]
      .map(([u,v])=>[x+u,y+v,z]);
  };
  m.box(x,y,.093,w-.036,d-.048,.065,"#292528");
  for(const i of [-1,1])for(const j of [-1,1])
    castor(m,x+i*(w*.5-.077),y+j*(d*.5-.086),.046,.046);
  const a=box(.162,w-.055,d-.079),b=box(h-.015,w,d);
  m.loft([a,box(h*.672,w-.026,d-.032),b],"basketWeave:#965d48");
  m.loft([box(h-.027,w+.018,d+.011),box(h+.007,w+.02,d+.011)],dark);
  m.loft([box(h+.005,w+.016,d+.002),box(h+.016,w+.028,d+.016)],black);
  if(m.detail){
    for(let i=0;i<8;i++)m.tube([a[i],b[i]],.006,"#674537",4);
  }
}

function ticketRail(m,x,y,z,w,num) {
  m.box(x,y,z-.048,w,.018,.063,beige);
  m.box(x,y-.011,z+.012,w,.009,.007,"#f7f4eb");
  m.box(x,y-.011,z-.048,w,.008,.008,"#9a8e76");
  for (let i=0;i<num;i++) {
    const u=x+((i+.5)/num-.5)*w;
    m.box(u,y-.011,z-.039,.109,.006,.043,paper);
    m.box(u-.027,y-.015,z-.032,.035,.004,.023,"#b5ae98");
    if(m.detail) m.text(["298","198","398","158"][(i+num)%4],u+.019,y-.018,z-.023,.052,.025,"#3e3631",0);
    else m.box(u+.016,y-.016,z-.03,.044,.003,.016,"#655446");
    if(i<num-1)m.box(u+.066,y-.012,z-.026,.011,.005,.014,"#927642");
  }
}

function seasonalTable(m) {
  for(const i of [-1,1])for(const j of [-1,1]){
    skirt(m,.449*i,.587*j,.874,1.155,j>0?.637:.65);
  }
  m.box(0,-.023,.641,1.773,1.231,.277,dark);
  m.box(.399,.346,.921,.945,.615,.22,"#34292c");
  m.box(-.451,.361,.915,.813,.608,.116,"#3b2b29");
  m.box(0,-.366,.917,1.814,.49,.02,"#402e2b");
  ticketRail(m,0,-1.179,.675,1.79,13);
  ticketRail(m,0,-.62,.933,1.786,11);
  let k=m.v.length;
  ticketRail(m,0,-1.179,.648,1.79,12);
  ticketRail(m,-.402,-.688,1.146,.958,7);
  ticketRail(m,.458,-.691,1.032,.79,5);
  rotateFrom(m,k,Math.PI);
  m.box(.408,.015,1.141,.944,.059,.031,"#5f4a42");
  for(const i of [-1,1]){
    m.box(i*.885,0,.676,.012,2.303,.142,"clear");
    m.box(i*.885,.016,.796,.019,2.316,.031,"#66564e");
    m.box(i*.897,.041,.861,.021,1.179,.146,black);
    if(m.detail) {
      m.box(i*.899,-.411,.928,.008,.372,.082,"clear");
      m.box(i*.899,.431,i<0?1.017:1.12,.008,.571,.191,"clear");
    }
    contactPatch(m,.419*i,-.825,.673,.939,.672,.416);
    contactPatch(m,.419*i,.86,.657,.939,.61,.399);
    for(let t=0;t<5;t++)m.box(i*.46+(t-2)*.17,-.88,.667,.004,.43,.114,"clear");
  }
}

function giftBag(m){
  const outline=(z,w,d)=>m.rect(0,0,z,w,d).map(([x,y,h],i)=>[
    x+.012*Math.sin(2*i+z*14),y+.048*Math.sin(i*4+z*19),h]);
  m.loft([[.011,.691,.677],[.112,.89,.904],[.446,.959,.94],[.731,.913,.681],[.945,.91,.069],[.998,.912,.084]]
    .map(([h,w,d])=>outline(h,w,d)),[paper,1,paper,paper,2]);
  m.box(0,-.463,.191,.71,.03,.278,paper);
  m.box(-.011,-.483,.467,.732,.023,.059,2);
  if (m.detail) {
    for(let i=0;i<6;i++)m.box(-.239+.098*i,-.491,.339,.032,.006,.053,1);
    m.loft([m.rect(0,0,.12,.907,.992),m.rect(0,0,.396,.981,.974),
      m.rect(0,.011,.785,.966,.76),m.rect(0,0,.975,.926,.251)],"clear");
    m.text("Sweet",-.018,-.498,.229,.482,.078,"#453630",0);
    for(const s of [-1,1]){
      m.box(s*.441,-.056,.916,.033,.084,.062,paper);
      for(let i=-1;i<2;i++)m.oval(i*.221,s*.477,.105,.093,.117,.041,"#dac48d",7,3);
    }
  }
}

function stocking(m){
  // Red and gold paper cones in crinkled cellophane with a tied neck.
  m.turned(0,0,[[.008,.322],[.047,.343],[.711,.386],[.761,.396]],1,m.detail?11:6);
  m.turned(0,0,[[.067,.351],[.124,.353]],2,9);
  m.turned(0,0,[[.639,.387],[.666,.391]],gold,9);
  m.turned(0,0,[[.706,.391],[.743,.403]],paper,9);
  m.oval(0,-.139,.142,.357,.348,.136,1,10,4);
  m.box(0,-.109,.007,.716,.623,.023,black);
  const {spot,polygon}=paint(m,-.424);
  spot(-.023,.425,.235,.117,"#edd5a7");
  spot(-.023,.425,.201,.104,paper);
  for(let i=0;i<3;i++) {
    const z=.344+.061*i;
    polygon([[-.20+.041*i,z],[.161-.041*i,z],[0,z+.109]],sage);
  }
  if(!m.detail)return;
  const rings=[[.018,.392],[.229,.48],[.672,.462],[.789,.479],[.831,.178],[.986,.454]].map(
    ([z,r],k)=>m.ring(0,0,z,r,r,9,k*.257).map(([x,y,h],j)=>[x,y,h+(k===5?.028*Math.sin(j*2.81):0)]));
  m.loft(rings,"clear");
  m.turned(.013,.021,[[.845,.197],[.888,.201]],2,7);
  m.text("XMAS",0,-.414,.524,.478,.048,paper,0);
  for(let i=0;i<7;i++)spot(.307*Math.cos(i*.78),.4+.124*Math.sin(i*.96),.021,.01,gold,i,6);
}

export const festiveModels={
  seasonalTable:{size:[1.797,2.345,1.46],draw:seasonalTable},
  sweetBag:{size:[1,1,1],draw:giftBag},
  giftCone:{size:[1,1,1],draw:stocking}
};

const choice=[["#965c36","#cd9249"],["#828167","#b5b095"],["#dca044","#bb7c46"],
  ["#a6be8d","#728c6d"],["#586589","#3e5c7e"]];
export function arrangeSeasonal({L,D,H,z0,seed,random,put}){
  const sx=L/1.797,sy=D/2.345,k=H/1.46;
  let n=seed;
  function pack(kind,x,y,z,w,d,h,yaw,color,hidden=false){
    const j=random(n+=47);
    put(kind,L*.5+x*sx,D*.5+y*sy,z0+z*k,w*sx,d*sy,h*k,
      yaw+(j-.5)*.167,color,1.101+j*.136,hidden);
  }
  put("tokyu/seasonalTable",L/2,D/2,z0,L,D,H,0,[paper,black],1.14);
  for(let t=0;t<2;t++) {
    const count=t?12:11;
    for(let i=0;i<count;i++){
      const x=((i+.5)/count-.5)*1.736;
      const col=choice[t?(i>7?0:1):(i<3?1:i<7?3:4)];
      for (let j=0;j<3;j++){
        if (j===1&&i%4===3)continue;
        pack("tokyu/sweetBag",x,(t?-.535:-1.101)+.119*j,(t?.938:.666),1.749/count,.123,
          .194+.012*random(n++),0,col,j>0);
      }
      if(t&&i<4){
        for(let j=0;j<2;j++)pack("jar",x,-.158+.111*j,.938,.092,.092,.123,0,[red,paper]);
      }
    }
  }
  for(let i=0;i<7;i++) {
    const x=.029+.127*i;
    for(let j=0;j<2;j++)
      pack("tokyu/giftCone",x,.551-.237*j,1.141,.134,.164,.398,Math.PI,i%2?[red,gold]:["#b34534",sage]);
  }
  for(let i=0;i<9;i++) {
    const x=-.746+.181*i;
    const base=i<4?1.031:.651;
    for(let j=0;j<2;j++){
      const c=i%3===0?[red,sage]:i%3===1?["#c26b2c",paper]:["#93ae43","#23603d"];
      if(i<4)pack("tokyu/sweetBag",x,.593-.202*j,base,.181,.165,.213,Math.PI,c);
      if(i>=4) pack(i>5?"snackBag":"tokyu/sweetBag",x,1.032-.209*j,.659,.175,.156,i>5?.287:.239,Math.PI,c);
    }
  }
  for(let i=0;i<10;i++) {
    const x=-.79+.0783*i;
    for(let j=0;j<2;j++)pack("teaBottle",x,1.117-.091*j,.663,.079,.089,.272,Math.PI,
      i%2?[red,beige]:["#697549",gold]);
  }
}
