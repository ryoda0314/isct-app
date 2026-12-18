// From the two walks past the bend at IMG_1393 31.46–34.40 and
// 64.33–68.48. A low tray and a round basket project beyond the till.
import { storeColor,SHOP_PLASTIC,SHOP_STEEL,SHOP_DISPLAY,SHOP_LAMINATE } from "./campus3dSouthStoreMaterials.js";
import { shopFace } from "./campus3dShop.js";
import { cafeFace } from "./campus3dSouthStoreIndoorInk.js";

const paint=v=>storeColor(v,SHOP_PLASTIC);
const white=paint(0xf8f5f3),ivory=paint(0xd4cfc8),paper=paint(0xfdfcfb),ink=paint(0x1d1c23);
const dark=paint(0x343133),teal=paint(0x1d8057),red=paint(0xc12f22),blue=paint(0x35488a);
const gold=paint(0xf6b433),oyster=paint(0x85817b),brown=paint(0xa38b6e),light=paint(0xa99276);
const steel=storeColor(0xc9c7be,SHOP_STEEL),glass=storeColor(0x76737f,SHOP_DISPLAY);
const board=storeColor(0xfaf9f6,SHOP_LAMINATE),amber=storeColor(0xfdeaac,SHOP_LAMINATE);
const print=(M,G,k,l,r,y,z,h)=>shopFace(M,k,[[l,y,z],[r,y,z],[r,y,h],[l,y,h]].map(G.pt),G.world([0,-1,0]));
const flat=(M,G,k,l,r,y,v,z)=>shopFace(M,k,[[l,y,z],[r,y,z],[r,v,z],[l,v,z]].map(G.pt),G.up);

function register(M,G,w,d,h){
  const l=-w/2,r=w/2,f=-d/2,b=-f;
  G.box(l,r,f-.032,b,0,.129,white);
  G.box(l+.023,r-.016,f+.011,b-.012,.128,.18,ivory);
  G.box(l+.065,r-.054,-.047,b-.018,.18,.347,white);
  G.box(l+.077,r-.077,b-.076,b+.004,.277,h-.032,white);
  print(M,G.at(0,0,0,Math.PI),48,l+.087,r-.087,-b-.005,.289,h-.047);
  // Front display leans back, the drawer and handheld scanner sit
  // below its bottom lip. Use the same screen on the customer side.
  const p=(x,v,dy=0)=>[x,f+.086+v*.153-dy,.181+v*(h-.184)];
  const screen=(a,b,t,u,k=0)=>[p(a,t,k),p(b,t,k),p(b,u,k),p(a,u,k)];
  const n=[0,-.89,.456];
  G.face(...screen(l+.061,r-.034,0,1),n,white);
  G.face(...screen(l+.078,r-.05,.044,.976,.003),n,glass);
  shopFace(M,48,screen(l+.09,r-.064,.106,.938,.005).map(G.pt),G.world(n));
  for(const x of [l+.061,r-.034])G.face(p(x,0),[x,.119,.18],[x,.119,h-.002],p(x,1),[x<0?-1:1,0,0],white);
  G.face(p(l+.061,1),p(r-.034,1),[r-.034,.119,h-.003],[l+.061,.119,h-.003],G.up,paper);
  G.box(l+.018,r-.031,f-.038,f+.068,.101,.168,ink);
  G.box(l+.051,l+.192,f-.044,f+.052,.152,.192,dark);
  G.box(l+.078,l+.151,f-.039,f+.044,.192,.198,teal);
  G.box(l+.188,r-.107,f-.049,f+.018,.148,.175,dark);
  G.box(l+.198,r-.137,f-.043,f-.035,.175,.18,gold);
  G.box(r-.103,r-.019,f-.062,f+.013,.025,.138,white);
  G.plane(r-.086,r-.036,f-.064,.092,.104,ink);
  G.turn(l+.023,f-.044,[[.012,.046],[.057,.069,white],[.07,.069,white],[.07,.061,white],
    [.022,.041,dark]],12,ink);
}

function cashDesk(G,w,d,h){
  const l=-w/2,r=w/2,f=-d/2,b=-f,rounded=w<2.1&&w>1;
  const edge=rounded?l+.073:l;
  G.box(edge+.01,r-.011,f+.023,b-.019,.001,.067,dark);
  G.box(edge,r,f+.01,b,.066,h-.019,ink);
  G.box(edge-.001,r+.003,f-.002,b+.008,h-.02,h,board);
  const n=rounded?3:6,s=(r-edge)/n;
  for(let j=0;j<n;j++){
    const x=edge+j*s;
    G.box(x+.002,x+s-.002,f+.002,f+.012,.07,h-.024,j%2?brown:light);
  }
  if(rounded){
    // Both customer-facing edges meet at a radiused corner. The
    // adjoining worktop starts beyond the short return.
    const k=f+.073;
    G.box(l,edge,k,b,.066,h-.02,brown);
    G.box(l+.011,edge+.015,k,b-.02,.001,.067,dark);
    G.box(l-.002,edge,k,b+.008,h-.02,h,board);
    for(const [z0,z1,rad,c] of [[.001,.069,.054,dark],[.07,h-.022,.071,brown],[h-.022,h,.075,board]]){
      const p=(j,z)=>[edge-rad*Math.cos(j*Math.PI/12),k-rad*Math.sin(j*Math.PI/12),z];
      for(let j=0;j<6;j++){
        G.face(p(j,z0),p(j+1,z0),p(j+1,z1),p(j,z1),
          [-Math.cos((j+.5)*Math.PI/12),-Math.sin((j+.5)*Math.PI/12),0],c);
        for(const q of [[edge,k,z1],p(j,z1),p(j+1,z1)])G.m.vert(...G.pt(q),G.up,c);
      }
    }
    // Narrow strip between the toe and the first joint on the side.
    G.box(edge,l+.11,f+.022,k,.002,.064,dark);
  }
}

function warmer(M,G,w,d,h,drinks){
  const l=-w/2,r=w/2,f=-d/2,b=-f,trim=drinks?white:steel;
  G.box(l,r,f,b,.001,.047,trim);
  G.box(l,r,f,b,h-.04,h,trim);
  G.box(l+.017,r-.017,b-.021,b-.003,.047,h-.04,drinks?ivory:dark);
  for(const x of [l,r-.023]){
    G.box(x,x+.023,f,f+.022,.047,h-.04,trim);
    G.box(x,x+.023,b-.022,b,.047,h-.04,trim);
    G.box(x+.002,x+.018,f+.025,f+.038,.062,h-.076,amber);
  }
  G.box(l+.018,r-.018,f+.017,f+.042,h-.058,h-.041,board);
  G.box(l+.022,l+.084,f-.003,f+.005,.007,.027,dark);
  const rows=drinks?3:4;
  for(let j=0;j<rows;j++){
    const step=(h-.104)/rows,z=.046+step*j;
    G.box(l+.008,r-.008,f+.008,b-.019,z,z+.01,trim);
    for(const x of [l+.007,r-.007])G.tube([x,f+.021,z+.082],[x,b-.015,z+.082],.003,trim,null,5);
    G.tube([l+.017,f+.016,z+.087],[r-.017,f+.016,z+.087],.0035,trim,null,5);
    const count=drinks?6:3,pitch=(w-.047)/count;
    for(let i=0;i<count;i++){
      if((i*7+j*3)%13===12)continue;
      const A=G.at(l+.026+(i+.5)*pitch,f+.086,z+.011);
      if(drinks){
        const col=[gold,teal,red,brown,teal,ivory][i],k=16+((2*i+j)%8);
        A.turn(0,0,[[0,.028],[.011,.036,brown],[.119,.036,brown],[.143,.019,brown],
          [.147,.018,col],[.163,.018,col]],7,col);
        print(M,A,k,-.031,.031,-.036,.02,.119);
        if(i===0||i===5){
          const side=A.at(0,0,0,i===0?-Math.PI/2:Math.PI/2);
          print(M,side,k,-.029,.029,-.036,.025,.114);
        }
      }else{
        A.box(-.063,.063,-.057,.067,0,.025,ivory);
        A.box(-.055,.056,-.05,.064,.025,.061,amber);
        flat(M,A,4+(i+j)%4,-.052,.052,-.05,.064,.062);
      }
      if(i%2===0)print(M,A,32+(i+j)%4,-.035,.035,-.084,.002,.025);
    }
  }
  G.tube([r-.043,f,.203],[r-.043,f-.019,.204],.007,trim);
  G.tube([r-.043,f-.019,.204],[r-.043,f-.019,h-.18],.008,trim,trim);
  G.tube([r-.043,f-.019,h-.18],[r-.043,f+.003,h-.18],.007,trim);
}

function display(M,G,w,d,h,redCart){
  const l=-w/2,r=w/2,f=-d/2,b=-f;
  const mat=redCart?red:white,table=redCart?h-.134:h-.141;
  G.box(l+.021,r-.021,f+.022,b-.01,0,.058,dark);
  G.box(l,r,f,b,.058,table,mat);
  G.box(l-.001,r+.001,f-.004,b,table,table+.007,redCart?dark:white);
  if(redCart){
    for(let i=0;i<2;i++){
      const x=l+.014+i*.354;
      G.box(x,x+.327,f+.201,b-.056,table,table+.045,white);
      for(let j=0;j<4;j++){
        const a=x+.014+j*.074;
        flat(M,G,[3,12,14,0][j],a,a+.072,f+.207,f+.359,table+.046);
      }
      print(M,G,40+i,x,x+.298,b-.077,table+.012,h+.01);
      G.box(x,x+.298,b-.076,b-.069,table,h+.01,white);
    }
  }else{
    G.box(l+.019,r-.02,f,b,table+.007,h,ivory);
    for(let j=0;j<2;j++){
      const x=l+.011+j*.352;
      G.box(x,x+.346,f-.071,f+.031,table-.332,table-.156,ink);
      for(let i=0;i<4;i++){
        const s=x+.006+i*.083;
        print(M,G,12+i,s,s+.08,f-.073,table-.317,table-.099);
      }
    }
  }
  G.box(l+.012,r-.014,f-.089,f+.047,.007,.018,redCart?brown:red);
  for(let i=0;i<6;i++){
    const x=l+.03+i*(w-.052)/6;
    G.box(x,x+.083,f-.068,f,.018,.284,i>2?blue:white);
    print(M,G,i>2?13:14,x,x+.082,f-.069,.051,.27);
  }
}

function cards(G,w,d,h){
  const a=-w/2,b=-a,f=-d/2;
  G.box(a,b,f,-f,0,.018,white);
  G.box(a,b,f+.068,-f,.018,h,ivory);
  G.box(a-.003,b+.003,f+.022,-f,h-.035,h,white);
  G.plane(a,b,f+.061,h-.255,h-.034,ink);
  G.plane(-.062,.062,f+.059,h-.231,h-.05,ivory);
  for(let j=0;j<6;j++)for(let i=0;i<3;i++){
    const x=a+.056+i*.097,z=h-.274-j*.156;
    G.tube([x,f+.082,z],[x,f+.017,z],.003,steel,dark,5);
    G.box(x-.041,x+.041,f+.018,f+.058,z-.13,z+.006,paper);
    const col=j>2?[blue,teal,red][i]:blue;
    G.plane(x-.029,x+.029,f+.017,z-.116,z-.054,j>2?col:paper);
    G.plane(x-.022,x+.022,f+.015,z-.019,z-.014,dark);
    if(j>2)continue;
    for(const [a,b,c] of [[-.061,-.112,teal],[-.061,-.083,gold],[-.112,-.083,red]]){
      const s=a===-.061&&b===-.112?-.021:.021;
      for(const [u,v] of [[-.021,a],[s,b],[0,-.086]])
        G.m.vert(...G.pt([x+u,f+.014,v+z]),G.world([0,-1,0]),c);
    }
  }
}

export function checkoutItem(M,G,it,w,d,h,shade){
  const a=-w*.5,b=-a,f=-d*.5,t=-f;
  switch(it.storeCafe){
  case "cashDesk":case "corner":
    cashDesk(G,w,d,h);shade(M.veil,G,0,0,b,t,0,"table");break;
  case "terminal":register(M,G,w,d,h);break;
  case "heatedFood":case "heatedDrinks":warmer(M,G,w,d,h,it.storeCafe==="heatedDrinks");break;
  case "candy":case "seasonal":
    display(M,G,w,d,h,it.storeCafe==="seasonal");shade(M.veil,G,0,0,b,t,0,"table");break;
  case "tillTrim":
    G.box(a,b,f,t,0,h,white);
    G.box(a-.009,b+.009,f-.009,t+.009,.782,1.803,paint(0xa6a4af));
    break;
  case "tillStock":
    G.box(a,b,f,t,0,h-.58,ivory);
    for(let i=0;i<2;i++){
      const z=h-.581+i*.29;
      G.box(a+.01,b-.01,f,t,z,z+.019,steel);
      for(let j=0;j<3;j++){
        const x=a+.012+j*.324;G.box(x,x+.292,f+.023,t-.014,z+.02,z+.266,white);
        print(M,G,52,x+.013,x+.154,f+.021,z+.09,z+.238);
      }
    }
    break;
  case "tillShelf":
    G.box(a,b,f,t,0,h,ivory);flat(M,G,39,a+.026,b-.021,f+.02,t-.011,h+.001);break;
  case "cards":cards(G,w,d,h);break;
  case "checkoutSign":
    G.box(a,b,f,f+.012,0,h,paper);
    cafeFace(M.finishes,G,"breakfast",a+.005,b-.005,f-.002,.007,h-.008);
    G.box(a+.029,b-.029,f+.012,t,.002,.011,white);
    for(const x of [a+.029,b-.029])G.tube([x,f+.016,h-.066],[x,t-.012,.017],.008,ivory);
    G.box(-.081,.081,f+.013,f+.024,h-.173,h-.017,ivory);
    G.box(-.075,.075,f+.023,f+.036,.032,h-.157,paper);
    shade(M.veil,G,0,0,b,t);break;
  default:return false;
  }
  return true;
}
