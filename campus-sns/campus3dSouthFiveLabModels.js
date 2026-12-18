// The two sections repeat along the north gallery of South 5. Width
// runs west in the local frame. Negative Y points out over the areaway.
// IMG_1138.MOV, 35.37 / 36.43 / 38.31 s. Floor and lip levels from
// 09LD4666, strips 54–57. The perforations use the common metal finish.

const dull="#a2a7a9",dark="#464b50",steel="#c0c6ca",edge="#fafcfc";
const deck=[.315,3.558,6.775,10.061];

function trays(m,n){
  const w=n*4,lo=-.646,hi=.613;
  for(const [j,h] of deck.entries()){
    const z=h-.063;
    // The six folded strips are separated by through-slots. Open at
    // the top so the rim can be read independently of the spandrel.
    m.box(0,.012,z-.051,w-.008,1.218,.054,"punchedMetal:#737d84");
    m.box(0,lo+.034,z-.083,w-.009,.072,.118,dark);
    m.box(0,lo+.018,z-.066,w-.008,.071,.076,steel);
    for(let k=0;k<6;k++){
      const level=z+.037+k*.173;
      const y=lo+.064*(k/5);
      m.box(0,y,level,w-.011,.031,.13,"punchedMetal:#e2e7e9");
      m.box(0,y-.015,level+.125,w-.011,.039,.034,edge);
      m.box(0,y-.021,level+.003,w-.011,.015,.012,steel);
    }
    m.box(0,lo+.082,z+1.086,w-.004,.106,.041,edge);
    for(let i=0;i<2*n;i++){
      const x=-w*.5+.055+i*2;
      m.box(x,-.478,z-.059,.061,.071,1.168,dull);
      m.box(x,.066,z-.139,.094,1.213,.119,dark);
      m.box(x,.052,z-.014,.108,1.129,.024,dull);
      if(j<2||m.detail){
        m.tube([[x,hi,z-.329],[x,lo+.186,z-.102],[x,lo+.186,z+.232]],.025,dull,5);
        for(let k=0;k<3;k++)m.box(x,lo+.028,z+.073+k*.357,.068,.094,.056,steel);
      }
      m.box(x+1,-.002,z-.099,.047,1.178,.056,"#636967");
    }
    // Two parallel conduits tucked under the grid.
    for(const y of [-.211,.337])m.box(0,y,z-.096,w,.031,.036,j?dull:steel);
  }
}

function bay(m,x,transom,shade){
  const l=x-1.629,r=x+1.629;
  const z=transom?1.103:.13,h=transom?1.523:1.256;
  const sill="#f9f9f0",seal="#747776";
  m.box(x,.076,z-.018,3.285,.068,h-z+.047,seal);
  const div=transom?[l,l+.742,x+.547,r]:[l,x-.836,x+.821,r];
  for(let i=0;i<3;i++){
    const a=div[i],b=div[i+1],mid=(a+b)/2;
    if(transom){
      m.box(mid,.032,z+.008,b-a-.017,.028,h-z-.016,"glass:#6b7476");
      continue;
    }
    const middle=i===1;
    const drawn=middle&&shade<.2;
    if(drawn){
      // The second bay is raised. A pale diagonal and the lower dark
      // return can be seen behind the sash in both 36.43 and 38.31 s.
      m.box(mid,.033,z+.005,b-a-.02,.029,h-z-.011,"#7a8585");
      m.face([[mid+.327,.014,z+.017],[mid+.56,.014,z+.017],
              [mid+.031,.014,h-.038],[mid-.188,.014,h-.038]],"#a0a9a4",[0,-1,0]);
      m.box(mid-.379,.009,z+.026,.658,.008,.109,"#626d70");
      m.box(mid-.391,.006,z+.121,.043,.012,.586,"#697477");
    }else{
      const base=middle?"#bdd2dd":"#c8ccc7";
      m.box(mid,.038,z+.005,b-a-.02,.044,h-z-.011,base);
      m.box(mid,.009,h-.393,b-a-.023,.009,.381,middle?"#d3e1e5":"#dadeda");
    }
    // A nearly closed blind. Keep a continuous backing at grazing
    // angles so that sub-pixel gaps cannot form travelling bands.
    const count=m.detail?26:13;
    const step=(h-z-.072)/count;
    for(let k=0;k<count;k++){
      const t=k/count;
      if(t>shade&&middle)break;
      const c=t<.296?(middle?"#dfebf1":"#e3e5e0"):(middle?"#c6dbe5":"#d4d8d2");
      const top=h-.037-k*step,bot=top-.823*step;
      m.face([[a+.021,-.006,bot],[b-.021,-.006,bot],[b-.021,-.003,top],[a+.021,-.003,top]],c,[0,-1,0]);
    }
    m.box(mid,-.008,h-.054,b-a-.019,.024,.021,"#949992");
  }
  for(const a of div){
    m.box(a,0,z-.012,.056,.086,h-z+.041,sill);
    m.box(a+.021,-.043,z+.013,.009,.011,h-z-.02,dull);
  }
  for(const u of [z,h-.016]){
    m.box(x,.004,u,3.307,.088,.047,sill);
    m.box(x,-.044,u+.007,3.305,.015,.011,steel);
  }
  m.box(x,-.008,z-.081,3.388,.14,.059,dull);
  m.box(x,-.039,z-.061,3.404,.166,.044,sill);
  m.box(x,.054,z-.117,3.379,.068,.018,seal);
}

export const fiveLabFixtures={
  fiveLabDeck:[[4,1.336,11.18],m=>trays(m,1)],
  fiveLabDoubleDeck:[[8,1.336,11.18],m=>trays(m,2)],
  fiveLabBlind:[[4,.26,1.636],m=>bay(m,0,false,.86)],
  fiveLabBlindPair:[[8,.26,1.636],m=>{bay(m,-2,false,1);bay(m,2,false,.109);}],
  fiveLabHighPair:[[8,.26,1.636],m=>{bay(m,-2,false,.955);bay(m,2,true,0);}]
};
