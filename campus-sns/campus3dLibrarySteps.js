// Rolling kick steps and the step ladder at the threshold of the
// north aisle. The same ladder is visible on both passes, at 259.1
// and 353.6 s, with a conduit on the other face of the pier.
import { paint, SATIN, LINO, PAPER } from "./campus3dLibraryFinish.js";
import { glint, nickel, white, dark } from "./campus3dLibraryDesks.js";
const cream=paint(0xefe4bd,SATIN), wine=paint(0x632730,SATIN), navy=paint(0x233954,SATIN);
const label=paint(0xeae5d1,PAPER),rim=paint(0x272624),pad=paint(0x434240,LINO);
const edge=paint(0xeae8e2,SATIN),tread=paint(0xd4cbc0,LINO),shadow=paint(0x7a7f7d);
const yellow=paint(0xf4e16c),mark=paint(0x28392d);
const colors=[cream,wine,navy];

// A stamped skirt, two rubber tread plates, and three tapered supports.
// Keep the first tread visible right through the gaps between them.
export function kickStep(g,tone){
  const coat=colors[tone]||cream;
  g.turn(0,0,[[.005,.182],[.011,.189,rim],[.023,.189,dark],
    [.029,.185,rim],[.073,.176,coat],[.074,.177,rim],
    [.11,.169,rim],[.111,.167,coat],[.158,.158,coat],
    [.164,.158,rim],[.172,.154,dark],[.174,.15,pad]],20,pad);
  for(let i=0;i<3;i++){
    const r=g.at(0,0,0,i*Math.PI*2/3);
    const a=[-.022,-.135,.173],b=[.022,-.135,.173],c=[.05,-.119,.389],d=[-.05,-.119,.389];
    const t=p=>[p[0],p[1]+.008,p[2]];
    r.face(a,b,c,d,[0,-.997,.074],coat);
    r.face(t(b),t(a),t(d),t(c),[0,.997,-.074],coat);
    r.face(a,d,t(d),t(a),[-1,0,0],dark);
    r.face(b,t(b),t(c),c,[1,0,0],dark);
    r.tube([0,-.131,.203],[0,-.136,.203],.004,shadow,shadow,5);
  }
  g.turn(0,0,[[.38,.131],[.394,.135,coat],[.406,.134,rim],
    [.412,.127,pad],[.412,.121,pad],[.410,.119,dark],[.410,.106,pad],
    [.412,.104,pad],[.412,.064,pad],[.411,.062,dark]],20,pad);
  g.tube([0,0,.381],[0,0,.379],.13,coat,coat,16);
  // Small inventory sticker above the buffer.
  for(let j=-1;j<=1;j++){
    const at=(a,z,r)=>[Math.sin(a)*r,-Math.cos(a)*r,z];
    const u=(j-.5)*.151,v=(j+.5)*.151;
    g.face(at(u,.039,.184),at(v,.039,.184),at(v,.061,.18),at(u,.061,.18),[Math.sin(j*.151),-.978,.19],label);
  }
}

function pipe(g,points,r,col){
  for(let i=1;i<points.length;i++)g.tube(points[i-1],points[i],r,col,null,8);
}

export function ladder(g){
  const width=.226;
  for(let i=0;i<3;i++){
    const x=-.235+i*.227,z=.231+i*.236;
    g.box(x-.113,x+.113,-width,width,z-.028,z,edge);
    g.box(x-.109,x+.109,-width+.009,width-.009,z,z+.005,tread);
    g.box(x-.116,x-.106,-width,width,z-.006,z+.006,glint);
    g.box(x-.109,x-.074,-width+.009,width-.009,z+.005,z+.006,shadow);
    for(let u=0;u<4;u++)g.box(x-.107+.009*u,x-.104+.009*u,-width+.01,width-.01,z+.006,z+.007,glint);
  }
  for(const s of [-1,1]){
    const y=width*s;
    const row=[];
    // The rolled rail is continuous around the top, with a short flat chord.
    for(let i=0;i<=10;i++){
      const a=Math.PI*i/10;
      row.push([.157+.151*Math.cos(a),y,1.321+.153*Math.sin(a)]);
    }
    pipe(g,[[.308,y,.096],...row,[-.026,y,1.143],[-.312,y,.211]],.015,edge);
    pipe(g,[[-.323,y,.112],[-.323,y,.207],[.219,y,.682],[.309,y,.691]],.016,nickel);
    g.tube([-.312,y,.174],[.305,y,.174],.014,nickel);
    g.tube([-.062,y,.432],[.316,y,.432],.013,glint);
    g.tube([-.058,y,.336],[-.058,y,.472],.011,nickel);
    for(const x of [-.315,.308]){
      g.box(x-.018,x+.018,y-.014,y+.014,.066,.124,nickel);
      for(const b of [-1,1])g.box(x-.022,x+.023,y+b*.014-.003,y+b*.014+.003,.032,.073,glint);
      const a=[x-.011,y-.013,.034],b=[x-.011,y+.013,.034];
      g.tube(a,b,.033,dark,dark,10);
      g.tube(b,a,.03,dark,dark,10);
      g.tube([x-.011,y-s*.017,.034],[x-.011,y+s*.017,.034],.012,glint,glint,6);
    }
  }
  for(const [x,z] of [[.308,.105],[.308,.432],[-.315,.182]])g.tube([x,-width,z],[x,width,z],.014,nickel);
  g.box(.14,.172,-width,width,1.21,1.315,edge);
  g.box(.137,.14,-.128,.095,1.231,1.309,label);
  g.box(.136,.138,.047,.099,1.232,1.287,mark);
  g.box(.136,.139,-.11,-.04,1.241,1.294,yellow);
  for(let j=0;j<4;j++)g.box(.133,.136,-.104+.009*j,-.101+.009*j,1.25,1.281,mark);
}

export function wallOutlet(g){
  g.tube([0,0,.012],[0,0,1.029],.011,nickel);
  for(const z of [.32,.821])g.box(-.017,.017,-.014,.009,z,z+.016,glint);
  g.box(-.044,.044,-.022,.014,.991,1.109,nickel);
  g.box(-.038,.038,-.027,-.019,.995,1.105,white);
  for(const s of [-1,1])for(const z of [1.021,1.062])g.box(s*.006-.002,s*.006+.002,-.028,-.026,z,z+.01,dark);
}
