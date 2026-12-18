// The low wing at entrance 1, using the same dimensions as the collision
// solids and the stair surfaces in TwoPlan. s north, d towards the drive.
import { twoPosts, twoRoof, twoLanding, twoGlass } from "./campus3dIshikawadaiTwoPlan.js";
import { wallFrame,tintBy } from "./campus3dEnvelope.js";
import { approach } from "./campus3dEntrance.js";
import { IVORY, WHITE_METAL, SHADED_ENTRY } from "./campus3dSunMaterials.js";
import { TWO_EAST } from "./campus3dIshikawadaiGlazing.js";
import { TWO_STONE } from "./campus3dIshikawadaiTwoMaterials.js";

// The left-hand edge in i2ent1.jpeg is a low concrete cheek and a
// folded white panel. Only a short part of the return is in frame.
// Keep the same outside face in the solid and the relief geometry.
export function twoPartition(mesh,F,S,api){
  const {left:A,bottom:E}=twoLanding;
  const x=A+.093,plinth=.714,head=2.108;
  const {block}=approach(mesh,F,S,api);
  block(x-.197,x+.051,.036,E+.014,-.13,head+.058);
  block(A-1.058,x-.174,E-.151,E-.015,-.093,head+.058);
  if(!mesh)return;
  const stone=S.color(0xa59883,TWO_STONE),paint=S.color(0xe4e2d9,WHITE_METAL);
  const seam=tintBy(paint,.887),lid=S.color(0x656567,WHITE_METAL);
  const f=wallFrame(mesh,F.at(x,.046),F.at(x,E),-1,F.pt(0,0,0)[1]);
  // A second face points towards the road. Fold the last flute into
  // the corner, so the end of the metal sheet never hangs in the air.
  const ret=wallFrame(mesh,F.at(A-1.058,E-.042),F.at(x-.034,E-.042),1,F.pt(0,0,0)[1]);
  for(const side of [f,ret]){
    const {length:w,band,pt,n}=side;
    const h=side===f?plinth:.411;
    band(0,w,-.106,h-.027,-.161,.019,stone);
    band(-.008,w+.004,h-.03,h,-.167,.047,tintBy(stone,1.193));
    band(0,w,h,head,-.097,-.011,paint);
    const count=Math.round(w/.057),step=w/count;
    for(let j=0;j<count;j++){
      const a=j*step,b=a+.51*step;
      const light=(j%5===2)?seam:tintBy(paint,.967);
      mesh.quad([pt(a,-.009,h),pt(b,.008,h),pt(b,.008,head),pt(a,-.009,head)],n,light);
      mesh.quad([pt(b,.008,h),pt(a+step,-.009,h),pt(a+step,-.009,head),pt(b,.008,head)],n,
        tintBy(paint,1.036));
    }
    band(-.011,w+.009,head-.04,head+.048,-.127,.039,lid);
    band(-.013,w+.012,head+.038,head+.062,-.134,.044,tintBy(S.trim,.889));
    for(let i=0;i<w-.02;i+=1.13)band(i,i+.019,h-.002,head-.031,-.012,.014,seam);
  }
}

export function twoRoofTrim(mesh,F,S,api){
  const {band,face,pt}=F;
  const {line,label}=approach(mesh,F,S,api);
  const {start:x,end:y,head:h,top:t,front:d,depth:p,post:r}=twoRoof;
  const stone=S.color(0xe2ceac,IVORY),tile=S.color(0xa89179,TWO_STONE);
  const shade=tintBy(stone,.776),trim=S.color(0x716e64,WHITE_METAL);
  // Three weathered rows and a short lip, visible end-on in IMG_0729.
  for(const edge of [F,
    wallFrame(mesh,F.at(x,0),F.at(x,1),1,pt(0,0,0)[1]),
    wallFrame(mesh,F.at(y,0),F.at(y,1),-1,pt(0,0,0)[1])]){
    const [a,b,z]=edge===F?[x,y,d]:[.0,d,.0];
    const count=Math.ceil((b-a)/.0865);
    for(let i=0;i<count;i++){
      const s=a+i*(b-a)/count;
      edge.face(s,s+.008,h+.018,t-.021,z+.009,S.joint);
    }
    for(const e of [h+.022,h+.177,h+.329])
      edge.face(a,b,e,e+.008,z+.012,S.joint);
    edge.band(a-.017,b+.017,t-.024,t+.025,z-.045,z+.031,trim);
    edge.band(a,b,h-.034,h+.017,z-.131,z+.014,shade);
  }
  // The exposed beam is set back from the front of the columns. Shade
  // the short sides. Actual screen light falls on the covered walk.
  band(x+.026,y-.071,h-.327,h,p-.515,p-.078,S.color(0xdbc8ac,TWO_STONE));
  band(x+.086,x+.398,h-.193,h,.037,p-.479,shade);
  band(y-.415,y-.098,h-.186,h,.21,p-.512,shade);
  const brass=S.color(0xb19666,WHITE_METAL);
  for(const [i,s] of twoPosts.entries()){
    // The load-bearing tiled surfaces are the four source solids.
    band(s-r-.009,s+r+.009,.744,.809,p-2*r-.009,p+.012,tintBy(tile,.83));
    if(i===0||i===3){
      band(s-.115,s+.116,3.221,3.462,p,p+.148,S.frame);
      band(s-.099,s+.096,3.243,3.434,p+.147,p+.172,trim);
      band(s-.077,s+.081,3.264,3.409,p+.171,p+.186,S.night>.22?S.lamp:tintBy(S.concrete,.835));
    }
    if(!i){
      band(s-.104,s+.104,1.821,2.593,p+.003,p+.031,S.bronze);
      for(const [j,ch] of [..."石川台2号館"].entries())
        label(s,p+.037,2.469-j*.108,ch,.084,brass,{stroke:.081});
    }
    if(i>1){
      band(s-.142,s+.138,2.115,2.205,p+.004,p+.019,stone);
      label(s,p+.025,2.135,i===2?"I2":"2",.053,S.frame);
    }
  }
  // A slightly lower ceiling above the pair of entrance doors.
  const soffit=S.color(0xe5d7c1,TWO_STONE);
  band(22.735,29.131,3.648,h-.007,twoGlass.depth-.235,2.619,soffit);
  band(22.775,23.066,1.044,3.648,twoGlass.depth-.13,.031,soffit);
  band(23.03,twoGlass.left,1.044,3.648,twoGlass.depth-.136,twoGlass.depth+.023,soffit);
  band(28.871,29.026,1.044,3.648,twoGlass.depth-.13,.031,soffit);
  for(const s of [24.46,26.21,27.987]){
    const y=.021;
    line([s,y,3.645],[s,y,3.673],.185,trim,20);
    line([s,y,3.641],[s,y,3.645],.159,S.rim,16);
    line([s,y,3.635],[s,y,3.641],.127,S.night>.16?S.lamp:tintBy(stone,.781),16);
  }
}

// Silver roll covers and the side vents at the first landing.
// i2ent1 shows the seam at the next upright. i2ent1-1 shows the
// closed end and blue insert. The side we cannot see is mirrored.
export function twoBins(mesh,ring,g,S,api){
  const F=wallFrame(mesh,ring[1],ring[2],1,g);
  const {pt,n,band}=F,{line}=approach(mesh,F,S,api);
  const depth=Math.hypot(ring[1][0]-ring[0][0],ring[1][1]-ring[0][1]);
  const end=[n[1]*-1,n[0],0],steel=S.color(0xbebeb9,WHITE_METAL);
  const lid=S.color(0xcfd2d2,WHITE_METAL),edge=S.color(0x7c8080,WHITE_METAL);
  const strip=S.color(0x3e494a),blue=S.color(0x4688bb,WHITE_METAL);
  for(let k=0;k<2;k++){
    const a=.017+k*F.length*.5,b=(k+1)*F.length*.5-.015,back=-depth+.007;
    const r=(.012-back)/2,h=1.628;
    const p=(x,u,offset=0)=>pt(x,.012-r+(r+offset)*Math.cos(u),h+(.292+offset)*Math.sin(u));
    const rail=(x,y,t,s,offset,tone)=>{
      const m=(s+t)*.5,d=.292*Math.cos(m),v=r*Math.sin(m),l=Math.hypot(d,v);
      mesh.quad([p(x,t,offset),p(y,t,offset),p(y,s,offset),p(x,s,offset)],
        [n[0]*d/l,n[1]*d/l,v/l],tone);
    };
    band(a+.052,b-.054,.755,.902,back+.081,-.085,edge);
    band(a+.009,b-.011,.871,.901,back+.007,.007,strip);
    band(a,b,.896,h,back,.014,steel);
    band(a,b,.899,.912,back-.005,.018,lid);
    for(let j=0;j<14;j++){
      const t=Math.PI*j/14,s=Math.PI*(j+1)/14;
      rail(a,b,t,s,0,tintBy(lid,.777+.207*Math.sin(s)));
      for(const x of [a,b]){
        const sign=x===a?-1:1;
        mesh.quad([pt(x,.012-r+r*Math.cos(t),h-.01),p(x,t),p(x,s),pt(x,.012-r+r*Math.cos(s),h-.01)],
          end.map(b=>b*sign),edge);
      }
    }
    for(let j=0;j<4;j++){
      const u=.26+.217*j;
      rail(a+.12,b-.196,u,u+.217,.012,j===0?edge:blue);
      // The second box is also seen nearly end-on from the door.
      rail(a+.073,b-.019,Math.PI-u-.217,Math.PI-u,.012,j===0?edge:blue);
    }
    // The folded seam runs over the end of the curved flap.
    for(const x of [a+.061,b-.063]){
      for(let j=0;j<7;j++){
        const u=Math.PI*j/7;
        rail(x,x+.019,u,u+Math.PI/7,.008,lid);
      }
    }
    band(a+.004,b-.004,1.567,1.587,back-.009,.029,strip);
    band(a-.004,b+.006,1.594,1.627,back-.011,.037,lid);
    line([a+.077,.047,h],[b-.077,.047,h],.014,S.rim);
    if(k===1)for(let j=0;j<9;j++)
      band(b,b+.008,1.226+j*.031,1.238+j*.031,back+.11,back+.443,tintBy(edge,.873));
  }
}

export function twoScreen(mesh,wall,g,S,api,look){
  const {depth:d}=twoGlass;
  const F=wallFrame(mesh,wall.at(0,d),wall.at(1,d),1,g);
  const {band,face}=F;
  const {left:a,meeting:x,split:b,right:c,center:u,pitch,head:h,beam:t}=twoGlass;
  const {line}=approach(mesh,F,S,api);
  const dark=S.color(0x534b45),metal=S.color(0xaa9a90,WHITE_METAL);
  const pane=S.color(0x525553,TWO_EAST),G=wallFrame(look.veil,F.a,F.b,1,g);
  // The left pair is fixed. The right pair is shared with wall 33.
  // Leave the full opening between u-pitch and u+pitch clear.
  for(const [l,r] of [[a,x],[x,b]]){
    G.face(l,r,1.116,h,-.051,pane);
    G.face(l,r,t,3.632,-.051,pane);
    band(l,r,1.05,1.206,-.11,.012,metal);
    band(l,r,2.016,2.096,-.115,.017,metal);
  }
  for(const [s,w] of [[a,.047],[x,.037],[b,.09],[c,.051]]){
    band(s-w,s+w,1.05,3.666,-.115,.039,metal);
    face(s+w-.012,s+w,1.07,3.632,.046,dark);
  }
  for(const s of [u-pitch,u,u+pitch])
    band(s-.026,s+.029,t,3.612,-.104,.015,metal);
  band(a,c,h,t,-.127,.053,metal);
  face(a,c,h,h+.024,.06,dark);
  band(a,c,3.574,3.669,-.131,.06,metal);
  for(const s of [b-.209,u]){
    band(s-.15,s+.15,h+.028,h+.094,.051,.121,dark);
    face(s-.075,s+.079,h+.054,h+.071,.129,S.concrete);
  }
  face(a+.127,a+.528,2.18,2.609,.03,S.concrete);
  for(let j=0;j<5;j++)
    face(a+.173,a+.482-.044*(j%2),2.235+j*.071,2.247+j*.071,.034,S.joint);
  // The camera adjusts to the deep portico as it passes the front
  // columns. Only the recess behind them darkens, never the view out.
  const recess=wallFrame(look.veil,wall.a,wall.b,1,g);
  const reveal=twoRoof.depth-2*twoRoof.post-.013;
  // The bin lids to the left of post two are lit from the courtyard.
  recess.face(twoPosts[1],twoPosts[3],.754,3.653,reveal,
    [.052,.052,.058,SHADED_ENTRY],[.033,.038,.045,SHADED_ENTRY]);
  // The single monitor is mounted on the lobby wall. Keep the jamb clear.
  // Narrow pale receptacle and broom leaning left of the door post.
  const grey=S.color(0xa1aea4,WHITE_METAL),fibre=S.color(0xa5814c);
  band(23.098,23.361,1.058,1.705,.417,.806,grey);
  band(23.094,23.374,1.689,1.726,.409,.812,S.rim);
  band(23.132,23.349,1.729,1.738,.434,.792,S.frame);
  line([23.39,.616,1.218],[23.344,.844,2.243],.014,S.bronze);
  line([23.218,.859,1.058],[23.349,.795,1.732],.014,S.trim);
  for(let i=0;i<9;i++){
    const x=23.278+i*.026;
    line([x,.628,1.057],[23.343+i*.011,.609,1.315],.018,tintBy(fibre,.924+.08*(i%3)),5);
  }
  band(23.341,23.451,1.241,1.267,.583,.646,grey);
  // Fold a pale cover at the bottom of the cleaning tools.
  for(let i=0;i<6;i++){
    const s=23.26+.031*i,d=.933+.028*Math.sin(i*1.441),h=1.081+.013*(i%4);
    line([s,d-.166,h],[s+.074,d+.093,h+.041],.053,tintBy(S.rim,.93+.066*(i%2)),6);
  }
}

// The narrow lattice sits over two panes, not an extra row of windows.
export function twoSash(mesh,w,F,g,S,look){
  const {face,band,length:L}=F;
  const G=wallFrame(look.veil,F.a,F.b,1,g);
  const b=w.bottom,t=w.top,d=.017-w.recess;
  const trim=S.color(0xd2cbbd,WHITE_METAL),cap=S.color(0x918a80,WHITE_METAL);
  const shade=S.color(0x625d56),glass=S.color(0x586562,TWO_EAST);
  const mid=w.rows?.[0];
  const {twoSash:kind}=w;
  G.face(.008,L-.008,b+.01,t-.013,d,glass);
  band(0,L,b,b+.053,d,.032,cap);
  band(0,L,t-.061,t,d,d+.064,trim,false);
  face(0,L,t-.085,t-.062,d+.011,shade);
  for(const x of [.035,L-.032])band(x-.031,x+.031,b,t,d-.023,d+.064,trim,false);
  for(let j=1;j<w.panes;j++){
    const s=j*L/w.panes;
    band(s-.034,s+.034,b,t,d+.012,d+.071,trim);
    face(s-.019,s-.006,b+.038,t-.031,d+.076,cap);
  }
  if(mid && mid<t && mid>b){
    band(.038,L-.038,mid-.033,mid+.036,d+.012,d+.086,trim);
    face(.038,L-.038,mid-.042,mid-.034,d+.066,cap);
  }
  if(kind!=="high"){
    band(-.026,L+.026,b-.057,b+.009,d-.014,.079,cap);
    band(-.044,L+.029,b-.019,b+.012,.073,.108,trim);
    face(-.029,L+.033,b-.076,b-.059,.018,shade);
  }
  if(kind==="grate"){
    const h=(t-b)*.5;
    for(let k=0;k<=2;k++)band(-.033,L+.038,b+k*h-.027,b+k*h+.03,-.019,.129,trim);
    for(const s of [.0,L])band(s-.028,s+.031,b,t,.003,.126,trim);
    for(let j=0;j<2;j++){
      for(let k=0;k<11;k++){
        const s=L*k/12,r=L*(k+1)/12,z=b+j*h;
        for(const e of [0,1])
          F.brace(s,z+(e?.027:h-.027),r,z+(e?h-.027:.027),.091,.017,.024,trim);
      }
    }
  }
}

export function twoFixtures(mesh,F,S,api){
  const {band,face}=F,{line}=approach(mesh,F,S,api);
  // Two stacked grille sections and the casing above each stair window.
  for(const z of [3.326,7.354,11.335]){
    const x=35.999;
    band(x-.165,x+.166,z-.071,z+.176,.016,.28,S.trim);
    band(x-.132,x+.129,z-.094,z+.026,.27,.309,S.dark);
    band(x-.21,x+.208,z+.093,z+.162,.021,.371,S.rim);
    for(let i=0;i<4;i++)face(x-.112,x+.115,z-.081+.021*i,z-.078+.021*i,.32,S.joint);
  }
  for(const x of [29.463,35.119,37.483]){
    const d=x<35.15?.306:.114;
    line([x,d,.067],[x,d,13.92],.041,S.trim);
    for(let h=.69;h<13.9;h+=1.773)line([x,d,h],[x,d,h+.049],.054,S.joint);
  }
  band(35.843,36.081,3.831,4.121,.035,.151,S.trim);
  face(35.876,36.046,3.863,4.105,.158,S.night>.31?S.lamp:S.concrete);
  // Thin base below the wall and a sealed vertical joint at each bay.
  band(.107,20.961,.034,.319,.002,.049,tintBy(S.joint,1.109));
  for(const x of [4.879,9.36,13.342,17.4,21.561,25.703,37.514,41.354,45.967,50.465]){
    const h=x>20&&x<29?4.363:.248;
    face(x,x+.023,h,12.886,.019,tintBy(S.joint,1.218));
  }
}
