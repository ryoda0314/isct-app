// Moving graphics. The west edge of the single sliding door is the
// right-hand stile viewed from the passage. The two thin lines below
// the waist band record the lettering visible on 16 November 2026.
import { textCells } from "./campus3dSignText.js";
import { CIRCLE_PANE } from "./campus3dSouthCircleGlass.js";

// The other side of the passage. IMG_0728 91.84, 92.09 and 92.31:
// bright bottom channel, narrow meeting edges and clear upper glass.
export function foyerLeaf(glass,point,beam,normal,a,b,z,h,span){
  const left=a+b<span,steel=[.524,.54,.521,.5],polish=[.791,.783,.744,.5];
  const l=a+(left ? .039 : .005),r=b-(left ? .005 : .039);
  const pane=[.138,.152,.141,.183];
  glass.quad([[point(l,0),z+.068],[point(r,0),z+.068],
    [point(r,0),h-.025],[point(l,0),h-.025]],[...normal,0],pane);
  beam(a,l,z,h,0,.031,steel);
  beam(r,b,z,h,0,.031,steel);
  beam(l,r,z,z+.065,0,.041,steel);
  beam(l,r,z+.065,z+.071,0,.042,polish);
  beam(l,r,h-.032,h,0,.032,polish);
  const x=left?l+.071:r-.071;
  beam(x-.031,x+.031,z+1.07,z+1.093,.008,.005,steel);
  beam(x-.024,x+.024,z+1.076,z+1.087,.013,.004,polish);
}

// South 3 west door. The push plate is fixed to the middle rail, so it
// turns with its own glazed leaf. There is no automatic sliding track.
export function westLabLeaf(solid,glass,point,beam,normal,a,b,z,h,span){
  const low=a+b<span,l=a+.059,r=b-.059;
  const metal=[.722,.713,.686,.5],plate=[.497,.492,.462,.5],glassColor=[.071,.084,.081,.107];
  for(const [u,v] of [[z+.112,z+.963],[z+1.067,h-.069]])
    glass.quad([[point(l,0),u],[point(r,0),u],[point(r,0),v],[point(l,0),v]],[...normal,0],glassColor);
  beam(a,l,z,h,0,.048,metal);
  beam(r,b,z,h,0,.048,metal);
  beam(l,r,z,z+.112,0,.042,metal);
  beam(l,r,h-.069,h,0,.042,metal);
  beam(l,r,z+.963,z+1.067,0,.042,metal);
  const x=low?b-.083:a+.083;
  beam(x-.072,x+.072,z+.884,z+1.144,.039,.032,plate);
  if(!low){
    const mid=(a+b)/2+.127;
    const draw=(uv,d,c)=>solid.quad(uv.map(([x,h])=>[point(mid+x,d),z+h]),[...normal,0],c);
    beam(mid-.119,mid+.119,z+1.108,z+1.452,.013,.004,white);
    beam(mid-.113,mid+.113,z+1.119,z+1.145,.017,.004,blue);
    for(const [k,h] of [[0,1.415],[1,1.388]]){
      for(let i=0;i<7+k;i++){
        const x=mid+.098-.023*i;
        beam(x-.017,x,z+h,z+h+.016,.017,.003,red);
      }
    }
    const p=(x,h)=>[x,1.269+h];
    const ring=Array.from({length:25},(_,j)=>p(.068*Math.cos(j*Math.PI/12),.068*Math.sin(j*Math.PI/12)));
    polyline(draw,ring,.012,.018,red);
    polyline(draw,[p(0,.037),p(0,-.042)],.021,.018,ink);
    polyline(draw,[p(.033,.009),p(-.031,.009)],.012,.018,ink);
    polyline(draw,[p(-.047,-.049),p(.047,.049)],.01,.02,red);
    beam(mid-.119,mid+.117,z+1.817,z+1.887,.011,.002,white);
    beam(mid-.092,mid+.053,z+1.839,z+1.844,.015,.002,plate);
  }else{
    beam(l+.047,l+.219,z+1.387,z+1.673,.008,.003,white);
    for(let j=0;j<6;j++)beam(l+.064,l+.207,z+1.581-j*.031,z+1.587-j*.031,.013,.002,plate);
  }
}


const white=[.948,.939,.891,.5],ink=[.242,.219,.187,.5];
const orange=[.933,.331,.078,.5],red=[.77,.128,.092,.5],green=[.083,.377,.157,.5];
const blue=[.184,.242,.35,.5],warm=[.739,.318,.193,.5];
const stripes=[[1.02,[.78,.18,.13,.5]],[1.038,[.12,.46,.29,.5]],[1.056,[.93,.54,.12,.5]]];

// North entrance on the landing. Slim anodised stiles, full pane
// down to a kick plate. The paper notice moves with the west leaf.
export function landingLeaf(glass,point,beam,normal,a,b,z,h,span){
  const west=a+b<span,l=a+.083,r=b-.081;
  const satin=[.604,.593,.554,.5],silver=[.767,.758,.741,.5],seal=[.24,.231,.218,.5];
  glass.quad([[point(l,0),z+.116],[point(r,0),z+.116],
    [point(r,0),h-.096],[point(l,0),h-.096]],[...normal,0],[.107,.109,.092,.134]);
  beam(a,l,z,h,0,.065,satin);
  beam(r,b,z,h,0,.065,satin);
  beam(l,r,z,z+.116,0,.063,satin);
  beam(l,r,h-.096,h,0,.063,satin);
  beam(l,r,z+.112,z+.12,0,.064,seal);
  beam(l,r,h-.101,h-.096,0,.064,seal);
  const post=west?b:a,stop=west?a:b;
  beam(post-.002,post+.002,z+.001,h,0,.066,seal);
  for(const v of [.187,1.036,1.831])
    beam(stop-.008,stop+.008,z+v-.053,z+v+.056,0,.087,silver);
  if(west){
    const lever=b-.056;
    for(const dir of [-1,1]){
      for(const u of [.934,1.171])beam(lever-.018,lever+.018,z+u-.012,z+u+.012,dir*.062,.058,satin);
      beam(lever-.013,lever+.013,z+.904,z+1.198,dir*.101,.029,silver);
      beam(lever-.018,lever+.019,z+.566,z+.609,dir*.04,.015,seal);
    }
    beam(l+.085,l+.413,z+1.377,z+1.702,-.016,.005,white);
    for(let i=0;i<5;i++){
      const x=l+.137+i*.047;
      beam(x,x+.023,z+1.58,z+1.622,-.02,.003,satin);
    }
    beam(l+.186,l+.318,z+1.489,z+1.504,-.02,.003,satin);
  }
}

// IMG_1392 10.21–11.94. Twin hinged leaves, short lever on the
// southern leaf. The notice and latch move with the stile.
export function workshopLeaf(glass,point,beam,normal,a,b,z,h,span){
  const left=a+b<span,l=a+.088,r=b-.104,edge=left?b:a;
  const enamel=[.849,.842,.813,.5],shadow=[.39,.396,.394,.5],lever=[.181,.181,.17,.5];
  const spec=[.637,.62,.582,.5],screen=[.054,.063,.058,.073];
  glass.quad([[point(l,0),z+.118],[point(r,0),z+.118],
    [point(r,0),h-.081],[point(l,0),h-.081]],[...normal,0],screen);
  beam(a,l,z,h,0,.064,enamel);
  beam(r,b,z,h,0,.064,enamel);
  beam(l,r,z,z+.134,0,.064,enamel);
  beam(l,r,h-.102,h,0,.064,enamel);
  beam(l,r,z+.131,z+.139,.004,.056,shadow);
  beam(l,r,h-.106,h-.101,.004,.058,shadow);
  const x=left?a:b;
  for(const v of [.142,.93,1.62,2.22])
    beam(x-.01,x+.009,z+v-.065,z+v+.065,.031,.019,lever);
  beam(edge-.003,edge+.003,z,h,.032,.008,shadow);
  if(left){
    const u=r+.057;
    for(const k of [-1,1]){
      beam(u-.023,u+.023,z+.927,z+.983,k*.041,.021,lever);
      beam(u-.016,u+.016,z+1.037,z+1.074,k*.04,.018,lever);
      beam(u-.012,u+.012,z+.942,z+.965,k*.073,.057,spec);
      beam(u-.139,u+.008,z+.945,z+.961,k*.098,.017,lever);
      beam(u-.139,u+.008,z+.957,z+.963,k*.101,.017,spec);
    }
    beam(l+.169,l+.371,z+1.702,z+1.986,.011,.003,white);
    beam(l+.181,l+.359,z+1.919,z+1.966,.014,.002,blue);
    beam(l+.195,l+.266,z+1.754,z+1.821,.014,.002,warm);
    beam(l+.292,l+.357,z+1.765,z+1.839,.014,.002,shadow);
  }else beam(r-.112,r-.042,z+1.346,z+1.586,.009,.003,[.38,.352,.171,.5]);
}

function polyline(draw,coords,width,d,col){
  for(let i=1;i<coords.length;i++){
    const [x,y]=coords[i-1],[u,v]=coords[i],f=width*.5/Math.hypot(u-x,v-y);
    const a=f*(y-v),b=f*(u-x);
    draw([[x+a,y+b],[x-a,y-b],[u-a,v-b],[u+a,v+b]],d,col);
  }
}

function logo(draw,m){
  // Curved upper shoulder, flat stem and an opaque white dividing strip.
  // IMG_1393 6.34, 7.04, 8.27, 8.55 place the orange shoulder
  // about 1.69 m above the landing and the foot at 1.32 m.
  const at=points=>points.map(([x,y])=>[m+x*1.17,1.301+1.135*y]);
  draw(at([[-.123,.329],[.104,.329],[.053,.242],[-.12,.242]]),.005,white);
  draw(at([[-.118,.322],[.085,.322],[.025,.25],[-.114,.25]]),.006,orange);
  const pair=t=>{
    const u=1-t;
    return [[.108*u*u-.024*2*u*t-.032*t*t,.329*u*u+.231*2*u*t+.081*t*t],
      [.119*u*u+.052*2*u*t+.041*t*t,.232*u*u+.185*2*u*t+.081*t*t]];
  };
  for(let i=0;i<8;i++){
    const [a,b]=pair(i/8),[c,d]=pair((i+1)/8);
    draw(at([a,b,d,c]),.007,red);
  }
  draw(at([[-.031,0],[.043,0],[.041,.089],[-.031,.089]]),.007,red);
  draw(at([[-.111,.078],[.112,.078],[.112,.146],[-.111,.146]]),.009,white);
  const E=[[[1,0],[0,0],[0,1],[1,1]],[[0,.5],[.84,.5]]];
  for(const [i,char] of [E,[[[0,1],[0,0],[1,0]]],E,[[[0,1],[.42,0],[.61,0],[1,1]]],E,
    [[[0,0],[0,.78]],[[0,.59],[.36,.78],[.75,.77],[1,.62],[1,0]]]].entries()){
    for(const stroke of char)polyline(draw,at(stroke.map(([x,y])=>[-.099+i*.035+x*.021,.087+y*.048])),.009,.011,green);
  }
}

function notices(draw,x){
  const box=(l,r,u,v,d,c)=>draw([[l,u],[r,u],[r,v],[l,v]],d,c);
  for(const z of [.867,.931]){
    for(const [c,R,d] of [[warm,.027,.004],[white,.024,.005]]){
      box(x-.103,x+.103,z-R,z+R,d,c);
      for(const s of [-1,1])for(let i=0;i<4;i++){
        const a=i*Math.PI/8,b=(i+1)*Math.PI/8;
        const p=(angle,k)=>[x+s*(.103+R*Math.cos(angle)),z+k*R*Math.sin(angle)];
        draw([p(a,-1),p(b,-1),p(b,1),p(a,1)],d,c);
      }
    }
  }
  const legend=(text,z,h,width,c)=>{
    const a=textCells(text,h,{b:600});
    if(!a||!a.w)return;
    const k=width/a.w;
    for(const [u,v,w,t] of a.rects)box(x-.5*width+u*k,x-.5*width+(u+w)*k,z+v,z+v+t,.007,c);
  };
  legend("東京科学大学大岡山キャンパス店",.916,.031,.212,warm);
  legend("平 日  7:00～22:00",.868,.021,.187,ink);
  legend("土・日・祝 休業",.844,.018,.152,ink);
}

export function slidingPrint(solid,point,normal,z,left,right,single){
  const m=(left+right)/2;
  // Six marks, about 16 cm pitch across the single pane. The former
  // middle triangle now follows the leading edge (8.433 and 8.60).
  const n=single?6:Math.max(1,Math.round((right-left)/.15));
  for(const side of [-1,1]){
    const draw=(uv,d,c)=>solid.quad(uv.map(([x,h])=>[point(x,side*d),z+h]),[side*normal[0],side*normal[1],0],c);
    const band=(points,d,c)=>draw(points.map(([x,h])=>[x,h+.062]),d,c);
    band([[left,1.007],[right,1.007],[right,1.104],[left,1.104]],.003,white);
    for(let i=0;i<n;i++){
      const x=left+(i+.5)*(right-left)/n-.03;
      for(const [h,c] of stripes)band([[x,h],[x+.049,h+.019],[x+.061,h+.031],[x+.01,h+.012]],.005,c);
    }
    const x=single?right-.093:m;
    band([[x-.051,1.135],[x+.051,1.135],[x+.012,1.22],[x-.012,1.22]],.004,white);
    band([[x-.007,1.159],[x+.007,1.159],[x+.005,1.211],[x-.005,1.211]],.006,blue);
    band([[x-.005,1.142],[x+.005,1.142],[x+.006,1.153],[x-.006,1.153]],.006,blue);
    for(const dx of [-.03,.03])band([[x+dx-.009,1.157],[x+dx+.009,1.157],
      [x+dx+.009,1.169],[x+dx-.009,1.169]],.006,warm);
    band([[x-.073,1.081],[x-.049,1.103],[x+.049,1.103],[x+.049,1.068]],.007,blue);
    band([[x-.062,1.083],[x-.049,1.098],[x+.045,1.098],[x+.045,1.074]],.008,white);
    if(single)logo(draw,m);
    // Only the passage face is printed. Do not double up the glyph
    // mesh, or show the labels through the backing from the cafe.
    if(single&&normal[1]*side>0)notices(band,m);
  }
}

export function circleWestLeaf(glass,point,beam,normal,a,b,z,h){
  const white=[.747,.749,.753,.5],rail=[.496,.506,.512,.5];
  const edge=[.364,.369,.369,.5],seal=[.184,.192,.192,.5];
  const left=a+.128,right=b-.123,low=z+.267,top=h-.132;
  beam(a,left,z,h,0,.052,white);
  beam(right,b,z,h,0,.052,white);
  beam(left,right,z,low,0,.052,white);
  beam(left,right,top,h,0,.052,white);
  for(const s of [left,right])beam(s-.009,s+.009,low,top,0,.027,edge);
  for(const t of [low,top])beam(left,right,t-.009,t+.009,0,.027,edge);
  glass.quad([[point(left,0),low],[point(right,0),low],[point(right,0),top],[point(left,0),top]],
    [...normal,0],CIRCLE_PANE);
  for(const side of [-1,1]){
    for(const t of [.789,1.191])beam(b-.075,b-.041,z+t,z+t+.024,.057*side,.083,edge);
    beam(b-.076,b-.04,z+.782,z+1.226,.092*side,.031,rail);
    beam(b-.07,b-.061,z+.79,z+1.22,.109*side,.003,white);
    beam(b-.087,b-.033,z+.654,z+.721,.029*side,.013,rail);
    beam(b-.064,b-.054,z+.671,z+.695,.038*side,.006,seal);
  }
}
