// Facades surveyed from the university accessibility guide, roof steps from
// Tokyo LAS. Profiles refer to edges of the corresponding oky-b-* footprint.
// Dimensions of fine metalwork, glazing on unseen sides etc. are estimates.
import { pointInRing, toXY } from "./campus3dFeatures.js";
import { projectHall } from "./campus3dMidorigaoka.js";
import { midoriBuildings } from "./campus3dRidgeBuildings.js";
import { northBuildings } from "./campus3dNorthBuildings.js";
import { schoolBuildings } from "./campus3dSchool.js";
import { eastPairBuildings } from "./campus3dEastPair.js";
import { officeFront } from "./campus3dOfficeFront.js";
import { serviceBuildings } from "./campus3dServiceBuildings.js";
import { wallFrame, roofFrame, ringDirection, serviceBox, up, tintBy } from "./campus3dEnvelope.js";

// Storeys, typical bay width, roof, treatments (edges in editor order),
// entrance edge and fraction, optional raised roof portions [x,y,angle,w,d,h].
// Treatment: r ribbon, p punched, l light shelf, b balcony, x braced,
// f screened glass, t high transom, g glazed hall, d loading, - blank end.
export const DISTRICT_FACADES = {
  n1: [4,3.25,"stone","-x-l-l",[0,.78],[[-223,214,-1.3,41,5,.34],[-194.6,211,-1.3,7.3,9.5,3.36]]],
  n2: [6,3.3,"stone","-b-r",[2,.43],[[-256,200,-1.3,6,14,3.47]]],
  "n12-link": [3,1.75,"stone","r-r-",null],
  n3: [7,3.7,"pv","---r-",null],
  ne1: [2,3.1,"sage","-rpp--rl-p",[9,.52],[[-273,218,-1,12,11.5,3.86]]],
  ne2: [2,4.2,"sage","p-tp",[0,.61]],
  ne2b: [3,3.8,"stone","pp-l",[1,.41]],
  ne3a: [2,3.4,"sage","rpt-l--p",[0,.27],[[-294,290,-1.4,17.2,9.9,2.02]]],
  ne3b: [2,3.75,"sage","p-pp",[2,.55]],
  ne4: [2,4.6,"sage","lp-r--tt",[0,.2],[[-245,284,-.6,10.1,5.8,1.35]]],
  ne5: [1,3.95,"stone","-pgp",[1,.48]],
  ne6: [2,4.5,"sage","--p-p-tp",[6,.54],[[-239,239,-.6,14.8,13.3,5.15]]],
  ne7: [1,4.6,"sage","p-pg",[2,.57],[[-297,315,-1.6,10.2,16.7,2.22]]],
  ne8: [2,4.1,"stone","trtp",[0,.47]],
  "80th": [1,4.2,"brick","----",[1,.87],[[-16,246,18,4.5,4.1,3.05],[-12,254,18,7.5,9.4,1.18]]],
  hoken: [2,3.22,"stone","-gg-p",[1,.84]],
  circle5: [1,2.8,"sage","-d-p",[1,.48]],
  circle6: [1,4.6,"sage","-d-t",[1,.82]],
  m1: [5,3.0,"stone","r---r---r-f---f-",[10,.72],[[-432,441,6,5.9,9.6,2.6],[-404,442,6,5.8,8.8,3.65]]],
  m2: [1,5.7,"sage","-p-t",[1,.17]],
  "m2-low": [1,4.2,"dark","pt-t",[3,.27]],
  m3: [5,3.55,"stone","--x-r-p-",[4,.63],[[-381,360,5.3,5.7,11.1,3.06],[-359,365,5,5.5,5.4,1.4]]],
  m4: [2,5.7,"stone","-g-r",[1,.15]],
  m5: [3,3.35,"stone","rp-l",[1,.87]],
  m6: [4,3.65,"stone","bp-bpr",[1,.83]],
  m_house: [3,3.7,"dark","-bp-p",[1,.91]],
  m_soko: [1,5.1,"sage","-dp-",[1,.16]],
  i4: [4,4.02,"stone","p-p--g--",[6,.49]],
  i9: [3,3.4,"stone","p----ppp",[6,.61],[[133,-467,-6,7.5,2.8,1.41]]],
  kokusai: [2,3.4,"dark","rprg",[3,.61],[[73,-500,-6.5,4.5,3.4,1.13]]],
  e2: [8,3.1,"stone","plpp",[3,.62],[[43,-114,-8,2.3,6.9,2.11],[54,-107,-8,4.7,13,2.44],[50,-119,-8,7,4.5,2.71]]],
  mono: [1,4.3,"dark","d-rp",[0,.22]],
  intl: [2,3.9,"sage","r-p-",[2,.47]]
};

const pigment = (hex, night, surface=1) => {
  const n = parseInt(hex.slice(1),16);
  const k=1-night*.67;
  return [(n>>16)*k/255,((n>>8)&255)*k/255,(n&255)*(k+night*.12)/255,surface];
};

function colors(night) {
  const color=(hex,surface)=>pigment(hex,night,surface);
  return {
    frame:color("#b5bec2"), light:color("#e0e4e1"), joint:color("#58616a"), black:color("#38454e"),
    reveal:color("#323f49"), trim:color("#87949b"), shade:color("#5e686f"),
    stone:color("#b1b0aa"), dark:color("#757c81"), brick:color("#996854",.945), sage:color("#83a39e"),
    pv:color("#313f54",.89), pv2:color("#25354d",.89), silver:color("#b3c3cf"),
    sill:color("#d4d4cd"), blue:color("#92b8bf"), faint:color("#698d98"),
    glass:color("#516c7c",.86), sky:color("#a3b9bf",.86), canopy:color("#727e82"),
    amber:[.90,.76,.51,.5], night
  };
}

function glazing(edge,x,y,lo,hi,S,seed,wide=false) {
  const {face}=edge;
  const random=Math.abs(Math.sin(seed*73.18+edge.a[1]*3.79));
  const lit=S.night>.45 && random<.21;
  const c=lit?S.amber:tintBy(S.glass,.72+.45*random);
  const t=lit?tintBy(S.amber,.8):tintBy(S.sky,.79+.25*random);
  face(x-.056,y+.056,lo-.06,hi+.06,.028,S.reveal);
  face(x,y,lo,hi,.055,c,t);
  // Recess under the overhead lintel; vary the blind height from bay to bay.
  if (!lit&&random>.7) face(x,y,hi-(hi-lo)*(.13+.94*(1-random)),hi,.063,S.trim);
  face(x,y,hi-.078,hi,.072,S.black);
  const count=wide?3:2;
  for(let j=1;j<count;j++) {
    const s=x+(y-x)*j/count;
    face(s-.027,s+.027,lo,hi,.089,S.frame);
  }
  if(hi-lo>1.65) face(x,y,hi-.47,hi-.42,.085,S.frame);
}
function porch(edge,at,S,depth=1.46,w=2.9) {
  const {face,band}=edge;
  const a=at-w/2,b=at+w/2;
  face(a-.14,b+.14,-.57,2.65,.112,S.reveal);
  face(a,b,.04,2.52,.132,S.glass,S.sky);
  for(const x of [a,at,b]) band(x-.05,x+.05,-.22,2.63,.14,.2,S.light,false);
  face(a,b,.12,.24,.16,S.trim);
  face(a,b,2.02,2.09,.17,S.frame);
  for(const x of [at-.19,at+.19]) band(x-.026,x+.026,.77,1.37,.18,.253,S.light);
  band(a-.51,b+.51,2.68,2.84,-.035,depth,S.canopy);
  face(a-.5,b+.5,2.71,2.83,depth+.016,S.frame);
}

// Solar envelope: rows tilt out from longer, inclined steel outriggers.
// The clerestories have more open blades, the lower panels overlap in elevation.
function solarSkin(edge,h,S,west) {
  const {length:L,band,lip}=edge;
  const cols=Math.max(1,Math.round((L-.48)/1.62));
  const bay=(L-.48)/cols;
  const base=west?8.1:5.2;
  const reach=z=>.35+(h-z)*(west?.096:.063);
  const rows=Math.max(2,Math.round((h-base)/1.02));
  for(let k=0;k<rows;k++) {
    const z0=base+(h-base)*k/rows,z1=base+(h-base)*(k+1)/rows;
    const open=k>=rows*.4 && k<rows*.72;
    const low=z0+(open?.22:.037),high=z1-.036;
    const out=reach(low)+(open?.54:.138), inside=reach(high);
    // One continuous support edge, then individual modules above it.
    lip(.14,L-.14,low-.04,low+.038,out+.024,out,S.silver);
    for(let j=0;j<cols;j++) {
      const x=.24+bay*j, y=x+bay-.044;
      lip(x,y,low,high,out,inside,(j+3*k)%5<2?S.pv2:S.pv);
      if((j%3===0)||west) lip(x-.031,x-.004,low,high,out,inside,S.frame);
    }
    if(k%4===0) band(.15,L-.15,z0-.12,z0,.02,reach(z0),S.black,false);
  }
  for(let j=0;j<=cols;j+=2) {
    const x=.18+j*bay;
    const low=reach(base), top=reach(h);
    lip(x-.055,x+.055,base,h,low-.08,top-.08,S.black);
  }
  // Side returns show the air gap and stop the thin blades from looking like a decal.
  for(const x of [.105,L-.1]) {
    const top=reach(h),bot=reach(base);
    for(let z=base;z<h-.08;z+=2.04) {
      const end=Math.min(z+.14,h);
      edge.band(x-.055,x+.055,z,end,.04,reach(z),S.trim,false);
    }
    edge.lip(x-.08,x+.08,base,h,bot,top,S.frame);
  }
}

function eei(edge,i,h,S) {
  const {face,band,brace,length:L,at}=edge;
  if(i===2) return;
  const count=Math.max(1,Math.round(L/3.62)), pitch=L/count;
  const aperture=x=>x>-229.05&&x< -218.6;
  const low=4.22, fh=(h-low)/6;
  for(let k=0;k<count;k++) {
    const s=k*pitch,mid=at(s+pitch/2,0)[0];
    if(!aperture(mid) && !aperture(at(s,0)[0]) && !aperture(at(s+pitch,0)[0])) {
      glazing(edge,s+.25,s+pitch-.25,.22,3.38,S,k,true);
      band(s+.025,s+.33,-.24,low,-.04,.32,S.sill);
    }
    if(i===3) {
      // North elevation, dark structural grid with a deep maintenance balcony.
      band(s+.025,s+.31,low,h,-.05,.84,S.black);
      for(let j=0;j<6;j++) {
        const z=low+j*fh;
        glazing(edge,s+.37,s+pitch-.16,z+.84,z+fh-.65,S,k+j*23,true);
        if((k%6===3||k%6===4)&&j!==2) brace(s+.22,z+.32,s+pitch,z+fh,.48,.19,.19,S.trim);
      }
    }
  }
  if (i===3) {
    for(let j=0;j<6;j++) {
      const z=low+j*fh;
      band(.05,L-.05,z,z+.32,-.05,1.07,S.black);
      face(.05,L-.05,z+.22,z+.32,1.11,S.frame);
      for(const dz of [.73,1.29]) face(.05,L-.05,z+dz,z+dz+.064,1.04,S.trim);
    }
  } else {
    band(.03,L-.03,low,low+.4,-.03,.69,S.black);
    if (i===4) {
      for(let j=0;j<4;j++) {
        const x=L*j/4;
        glazing(edge,x+.4,x+L/4-.13,low+.53,7.85,S,j,true);
        brace(x+.15,low+.17,x+L/4,8,.51,.19,.23,S.frame);
      }
    }
    solarSkin(edge,h,S,i===4);
  }
}

function screen(edge,h,levels,S,door,w) {
  const {length:L,lip,brace,band,face}=edge;
  const bays=Math.max(1,Math.round(L/3.15)),step=(h-.42)/levels;
  const gap=L/bays;
  const left=door==null?0:Math.floor((door-w*.5-.15)/gap)*gap;
  const right=door==null?0:Math.ceil((door+w*.5+.15)/gap)*gap;
  for(let j=0;j<levels;j++) {
    const z=j*step;
    for(let i=0;i<bays;i++) {
      const a=i*L/bays,b=(i+1)*L/bays;
      if(!j && a<right-.001 && b>left+.001) continue;
      const rise=(i+j)%2===0;
      brace(a,z+(rise?.13:step),b,z+(rise?step:.13),.52,.145,.132,S.light);
      face(a+.02,b-.02,z+.15,z+1.19,.96,(j+i)%3?S.blue:S.faint);
      for(let k=0;k<4;k++) {
        const x=a+(k+.12)*(b-a)/4;
        face(x,x+(b-a)*.213,z+.24+.17*((k+i)%4),z+.39+.17*((k+i)%4),.985,(k+i+j)%2?S.blue:S.faint);
      }
    }
    for(let z0=z+1.35;z0<z+step;z0+=.29) {
      const segments=right && !j && z0<3.03 ? [[.02,left],[right,L-.02]] : [[.02,L-.02]];
      for(const [a,b] of segments) if(b>a) {
        lip(a,b,z0,z0+.117,1.12,.83,S.light);
        face(a,b,z0-.051,z0,1.12,S.frame);
      }
    }
  }
  for(let i=0;i<=bays;i++) {
    const t=i*L/bays;
    band(t-.041,t+.041,t>left+.001&&t<right-.001?3:-.23,h,.85,1.17,S.frame);
  }
}
function drawElevation(edge,i,id,profile,h,base,wall,S) {
  const [levels,bay,roof,styles,entry]=profile;
  const {face,band,brace,length:L,at}=edge;
  const type=styles[i] || "-";
  const door=entry?.[0]===i ? L*entry[1] : null;
  const w=door==null?0:Math.min(3,door*1.8,(L-door)*1.8);
  const finish=id==="80th"?S.brick:wall;
  if (L<.36) return;
  if (id!=="n3" && id!=="n2") {
    face(0,L,base-.6,base+.41,.027,tintBy(finish,.62));
    face(0,L,base+.41,base+1.45,.02,tintBy(finish,.84),finish);
  }
  // Capping and a setback to the darker roof membrane.
  const eave=id==="hoken"?.68:id==="m4"?.32:.14;
  band(-.025,L+.025,h-.16,h+.03,-.22,eave,id==="n3"?S.black:finish);
  band(0,L,h+.02,h+.34,-.19,.065,id==="n3"?S.frame:tintBy(finish,.9));
  face(0,L,h-.37,h-.17,.029,tintBy(finish,.68));
  if(id==="n3") { eei(edge,i,h,S); return; }
  if(id==="80th") {
    // The memorial hall has large, unbroken brick planes and a set-back front door.
    face(.01,L-.01,.14,h-.16,.034,S.brick);
    if(door!=null) {
      band(door-4.3,door-2.3,0,h-.5,0,1.5,S.brick);
      band(door+2,door+2.4,0,h-.7,0,1.12,S.brick);
      porch(edge,door,S,1.9,3.7);
    }
    return;
  }
  const fh=(h-base-.36)/levels;
  const count=Math.max(1,Math.round((L-.45)/bay)),step=(L-.54)/count;
  if(type!=="-" && L>2.28) {
    const bands=["r","b","l","x","f","g"].includes(type);
    const gap=type==="p"?.22:type==="t"?.14:type==="b"?.125:type==="d"?.074:.046;
    for(let floor=0;floor<levels;floor++) {
      const z=base+floor*fh, z1=z+fh;
      const tall=type==="g"||type==="d";
      const top=z1-Math.min(.85,fh*.19);
      const bottom=tall ? z+.13 : type==="t"? top-.91 : z+Math.max(.75,fh*.255);
      for(let j=0;j<count;j++) {
        const x=.27+step*(j+gap),y=.27+step*(j+1-gap),s=(x+y)/2;
        if(!floor && door!=null && x<door+w/2+.09 && y>door-w/2-.09) continue;
        if(!floor && id==="n2" && Math.max(at(x,0)[0],at(y,0)[0])>-264&&Math.min(at(x,0)[0],at(y,0)[0])< -258) continue;
        if(type==="d") {
          face(x-.1,y+.1,z-.4,top,.035,S.black);
          face(x,y,z-.4,top-.09,.066,S.trim);
          for(let q=z+.09;q<top-.11;q+=.225) face(x,y,q,q+.022,.079,S.shade);
        } else {
          glazing(edge,x,y,bottom,top,S,i*329+floor*28+j,bands);
          if(type==="p" || type==="b") {
            band(x-.06,y+.06,bottom-.135,bottom-.018,-.035,.24,S.sill,false);
            face(x-.11,y+.11,top,top+.16,.113,tintBy(wall,.78));
          }
        }
      }
      if (bands && (floor>0 || id!=="n2")) {
        band(.06,L-.06,z+.02,z+.21,-.065,type==="b"?.94:type==="l"?.42:.17,finish);
        if(type==="b" && floor>0) {
          for(let k=0;k<count;k++) {
            const c=.27+(k+.5)*step;
            const d=step*.42;
            band(c-d,c+d,z+.21,z+1.18,.846,.925,id==="n2"?S.pv:S.stone);
            face(c-d,c+d,z+1.13,z+1.19,.96,S.frame);
          }
        }
      }
      if (type==="l"||type==="g") band(.06,L-.06,top+.17,top+.32,-.05,.58,S.sill);
    }
    if(type==="x" || type==="g" || type==="r") {
      for(let j=0;j<=count;j++) {
        const s=.27+step*j;
        band(s-.095,s+.095,base-.36,h-.32,-.06,.284,type==="x"?S.frame:wall);
      }
    }
    if(type==="x") {
      const bays=Math.max(1,Math.floor(L/8));
      for(let k=0;k<bays;k++) {
        if(k%3===1 || (door!=null && Math.floor(door/L*bays)===k)) continue;
        const x=k*L/bays+.14,y=(k+1)*L/bays-.14;
        for(let j=0;j<levels;j+=2) {
          const z=base+fh*j+.22,t=Math.min(h-.38,base+fh*(j+2));
          brace(x,z,y,t,.52,.26,.22,S.light);
          brace(x,t,y,z,.55,.26,.22,S.light);
        }
      }
    }
    if(type==="f") screen(edge,h,levels,S,door,w);
  }
  if(door!=null && w>.8) porch(edge,door,S,id==="m1"?2:1.45,w);
  if(L>7 && roof!=="pv" && type!=="f" && type!=="g") {
    const t=.13;
    band(t-.052,t+.052,base-.42,h-.22,.06,.176,S.trim);
    for(let z=base+.61;z<h-.25;z+=3.7) face(t-.097,t+.097,z,z+.07,.19,S.black);
  }
}

function solarRoof(m,ring,z,S) {
  // Rows follow the north wall. Reject whole modules at the sloping returns.
  const [a,b]=[ring[4],ring[3]], dx=b[0]-a[0],dy=b[1]-a[1];
  const edge=wallFrame(m,a,b,1,z);
  const angle=Math.atan2(dy,dx)*180/Math.PI;
  const skip=[[11,16,4,13],[19,24,4,13],[31,41,5,11]];
  for(let j=0;j<15;j++) for(let k=0;k<52;k++) {
    const x=.32+k*1.7, y=.43+1.62*j;
    if(skip.some(([s,t,p,q])=>x>s&&x<t&&y>p&&y<q)) continue;
    const corners=[[x,y],[x+1.65,y],[x+1.65,y+1.54],[x,y+1.54]].map(([s,d])=>edge.at(s,d));
    if(!corners.every(([x,y])=>pointInRing(x,y,ring))) continue;
    const shape=corners.map((p,i)=>[p,z+(i<2?.42:.18)]);
    m.quad(shape,null,(j+k)%4===0?S.pv2:S.pv);
    m.quad([shape[2],shape[3],[corners[3],z+.03],[corners[2],z+.03]],[0,-1,0],S.joint);
  }
  for(const [x0,x1,y0,y1] of skip) {
    const frame=roofFrame(m,edge.at((x0+x1)/2,(y0+y1)/2),angle,x1-x0-1,y1-y0-1,z);
    serviceBox(m,frame,x1-x0-1,y1-y0-1,.52,S.trim,S.black,S.trim);
  }
}

function ancillary(m,ring,z,h,id,wall,S) {
  const dir=ringDirection(ring),hall=id===17,wing=id===32||id===36;
  const roof=hall?S.light:wing?S.stone:id%3?S.sage:S.dark;
  m.polygon([ring],z+h+.026,up,roof);
  for(let i=0;i<ring.length;i++) {
    const e=wallFrame(m,ring[i],ring[(i+1)%ring.length],dir,z);
    const {face,band,length:L}=e;
    if(L<.08)continue;
    band(0,L,h-.23,h+.087,-.15,.16,roof,false);
    face(0,L,-.52,.39,.024,S.shade);
    if(hall) {
      const n=Math.max(2,Math.round(L/4.3)),w=L/n;
      for(let j=0;j<n;j++) {
        const x=w*j,y=w*(j+1);
        band(x,x+.143,.31,h-.23,0,.13,S.trim);
        if(L>30)glazing(e,x+.33,y-.23,h-3.04,h-1.05,S,j+14*i,true);
        if(i===1 || i%2===0&&j===1) {
          face(x+.38,y-.14,.19,4.59,.056,S.trim);
          for(let k=1;k<12;k++)face(x+.38,y-.14,.19+.35*k,.22+.35*k,.081,S.shade);
        }
      }
      if(L>30) {
        band(0,L,h-3.25,h-3.06,-.02,.5,S.frame);
        for(let j=0;j<40;j++)band(j*L/40,j*L/40+.078,h+.032,h+.102,-9.65,.16,S.frame,false);
        band(.2,L-.2,h+.116,h+.185,-11.33,-7.63,S.stone);
      }
    } else if(L>2.73) {
      const levels=wing?3:h>5.5?2:1,step=(h-.34)/levels,N=Math.max(1,Math.round(L/3.62));
      for(let k=0;k<levels;k++){
        const y=k*step;
        for(let j=0;j<N;j++) {
          const x0=(j+.162)*L/N,x1=(j+.838)*L/N;
          glazing(e,x0,x1,y+.39*step,y+.86*step,S,14*j+k);
        }
        if(wing) {
          band(.045,L-.045,y+.17,y+.3,-.081,.49,S.sill);
          face(.085,L-.085,y+.31,y+.87,.42,tintBy(wall,.81));
          band(.026,L-.026,y+.92,y+.968,.41,.48,S.frame);
        }
      }
    }
  }
}

// West 6 has two tensioned expanded-metal veils suspended in front of
// the actual floor openings. Let light pass through the veil at night.
export function westSixScreen(m,screen,f,g0,night) {
  if(!Number.isFinite(g0)||f.coords.length!==4)return;
  const S=colors(night),south=f.id==="w6-mesh-s",p=f.coords.map(toXY);
  const a=south?p[0]:p[3],b=south?p[1]:p[2],dir=south?1:-1;
  const e=wallFrame(m,a,b,dir,g0);
  const inner=south?1.158:.463;
  const glass=wallFrame(m,e.at(0,-inner),e.at(e.length,-inner),dir,g0);
  const span=e.length/14,h=f.height,lo=f.base;
  for(let j=0;j<14;j++) {
    const s=span*j,l=span*(j+1);
    for(let k=0;k<3;k++) {
      const z=lo+.73+k*3.316;
      const openings=south&&[3,7,10].includes(j)?1:2;
      for(let u=0;u<openings;u++){
        const x=s+.407+u*span*.445;
        const y=x+span*(openings===1?.39:.347);
        if(night>.35&&Math.abs(Math.sin((j+1)*7.313+k*2))>.45) {
          glass.face(x,y,z,z+2.01,.071,tintBy(S.amber,.74+.22*Math.sin(j+k)),S.amber);
          glass.face(x+.71,x+.777,z,z+2.01,.082,S.shade);
        } else glazing(glass,x,y,z,z+2.01,S,j+k*22);
      }
      glass.band(s,l,z-.355,z-.24,-.03,.125,S.frame,false);
    }
    e.band(s-.033,s+.032,lo,h-.02,-.14,.021,S.trim);
    e.band(s-.064,s+.064,lo-.026,lo+.106,-inner,.097,S.frame);
    e.band(s-.049,s+.049,h-.12,h+.06,-inner,.068,S.trim);
    for(let i=0;i<3;i++) {
      const x=s+i*span/3,y=s+(i+1)*span/3;
      const col=pigment(i===1?"#acb8c1":"#b0bcc5",night,.992);
      wallFrame(screen,a,b,dir,g0).face(x,y,lo,h,.031,col);
      e.face(x,x+.021,lo,h,.04,S.frame);
    }
  }
  for(const y of [lo,h])e.band(0,e.length,y-.061,y+.069,-.17,.078,S.frame);
}

export function addDistrictDetails(mesh,feature,ring,g0,wall,night,api) {
  if(feature.serviceBlock && Number.isFinite(g0))return serviceBuildings(mesh,feature,ring,g0,colors(night),api);
  if(feature.eastOffice && Number.isFinite(g0))return officeFront(mesh,feature,ring,g0,colors(night),api);
  if(feature.eastPair && Number.isFinite(g0))return eastPairBuildings(mesh,feature,ring,g0,colors(night),api);
  if(feature.schoolSite && Number.isFinite(g0))return schoolBuildings(mesh,feature,ring,g0,colors(night),api);
  if(feature.northSite && Number.isFinite(g0) && northBuildings(mesh,feature,ring,g0,colors(night),api))return;
  if(feature.ridgeSite && Number.isFinite(g0) && midoriBuildings(mesh,feature,ring,g0,colors(night),api))return;
  const id=feature.id.slice("oky-b-".length), p=DISTRICT_FACADES[id];
  if((id==="m5" || id==="aux-86") && Number.isFinite(g0) && projectHall(mesh,feature,ring,g0,colors(night)))return;
  if(id.startsWith("aux-")&&Number.isFinite(g0))return ancillary(mesh,ring,g0,feature.height,+id.slice(4),wall,colors(night));
  if(!p || !Number.isFinite(g0)) return;
  const S=colors(night), h=feature.height, z=g0+h;
  const roof=p[2];
  mesh.polygon([ring],z+.025,up,roof==="pv"?S.joint:roof==="brick"?S.stone:S[roof]);
  const dir=ringDirection(ring);
  for(let i=0;i<ring.length;i++) {
    const e=wallFrame(mesh,ring[i],ring[(i+1)%ring.length],dir,g0);
    drawElevation(e,i,id,p,h,feature.base||0,wall,S);
  }
  if(id==="n3"&&ring.length===5) solarRoof(mesh,ring,z,S);
  for(const [x,y,angle,w,d,height] of p[5]||[]) {
    if(!pointInRing(x,y,ring)) continue;
    const frame=roofFrame(mesh,[x,y],angle,w,d,z);
    if(height<=.36) {
      const bays=Math.max(1,Math.round(w/1.68));
      for(let j=0;j<3;j++)for(let k=0;k<bays;k++) {
        const A=k*w/bays,B=(k+1)*w/bays-.044,C=j*d/3,D=C+d/3-.055;
        mesh.quad([frame.pt(A,C,.1),frame.pt(B,C,.1),frame.pt(B,D,.4),frame.pt(A,D,.4)],null,S.pv);
      }
    } else serviceBox(mesh,frame,w,d,height,roof==="sage"?S.sage:S.frame,S.joint,S.stone);
  }
}
