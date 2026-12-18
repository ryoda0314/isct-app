// S__47104069–74. The west plank field ends on the bias. The yellow
// strip stops at that joint. A comb of four separate metal bars and two
// fields of studs cross the middle walk without concealing the boards.
import { toLngLat, toXY } from "./campusCoordinates.js";

// In the deck frame the edges of the west ramp are a = m*o + constant.
// 09LD4655/56/65/66-lp intensity troughs and the 69, 70 and 71 floor rays.
// The 4 m opening, measured along the fascia, gives 3.09 m normal to travel.
const m=.824, lower=46.96, upper=50.96, centre=48.96;
const guide=48.34, across=-1.86, cut=-4.01, end=-19.4;
const start=-10.624, reverse=4.61;
const rise=(a,o)=>[a+m*o,o];
const line=o=>rise(guide,o);
const cutAt=v=>rise(v,cut-(v-guide)*m/(1+m*m));

// Match the whole junction before moving shared edges. Editing a corner,
// the width of the ramp or one end of the guide disables the substitution.
const outline={
  "deck-s2-w":[[35.36,-19.40],[47.26,-4.94],[44.05,-4.91],[32.13,-19.40]],
  "deck-side-w1":[[0,-4.86],[0,-10.65],[39.32,-10.65],[44.05,-4.91],[39,-4.86]],
  "deck-side-w2":[[68.11,-10.65],[72.97,-5.19],[47.26,-4.94],[42.56,-10.65]],
  "deck-walk":[[0,-4.86],[39,-4.86],[74,-5.20],[116,-5.28],[121.4,-5.28],[121.4,4.33],[116,4.33],[74,4.40],[39,4.88],[0,4.88]],
  "deck-ramp-s2":[[33.75,-10.62],[33.75,-19.40]],
  "deck-tactile-sw":[[47.58,-1.48],[32.91,-19.40]],
};
export function promenadeJunction(out,add,point) {
  const ids=new Map();
  for(let i=0;i<out.length;i++)if(/^(deck-|rd-h-south-)/.test(out[i].id))ids.set(out[i].id,i);
  const get=id=>out[ids.get(id)];
  const matches=(id,coords)=>{
    const f=get(id);
    return f?.coords?.length===coords.length && f.coords.every((ll,i)=>{
      const [x,y]=toXY(ll), [u,v]=point(...coords[i]);
      return Math.hypot(x-u,y-v)<.025;
    });
  };
  for(const [id,coords] of Object.entries(outline))if(!matches(id,coords))return;
  const ramp=get("deck-ramp-s2"), main=get("deck-tactile-1"), spur=get("deck-tactile-sw");
  if(!main || ramp.material!=="wood" || ramp.width!==3.24 || ramp.shifts?.[0]!==-7.22 ||
     main.finish!=="ochre" || spur.finish!=="ochre" || main.kind!=="tactile" || spur.kind!=="tactile")return;
  // Preserve the main building approach. Its paving can extend this
  // polyline or replace the first two segments before the deck is drawn.
  const near=(ll,a,o)=>{
    const [x,y]=toXY(ll),[u,v]=point(a,o);
    return Math.hypot(x-u,y-v)<.025;
  };
  const k=main.coords.findIndex((ll,i,p)=>i+1<p.length && near(ll,-1,-1.48) && near(p[i+1],102.41,-1.48));
  if(k<0)return;
  const ll=p=>toLngLat(point(...p));
  const replace=(id,coords,extra)=>{out[ids.get(id)]={...get(id),coords,...extra};};
  const [left,right]=[lower,upper].map(v=>ll(cutAt(v)));
  const inner=ll(rise(lower,-4.897));
  const west1=get("deck-side-w1").coords, west2=get("deck-side-w2").coords;
  const walk=get("deck-walk").coords;
  replace("deck-walk",[...walk.slice(0,2),inner,left,right,west2[1],...walk.slice(2)]);
  replace("deck-side-w1",[west1[0],west1[1],ll(rise(lower,-10.65)),inner,west1[4]]);
  replace("deck-side-w2",[west2[0],west2[1],right,ll(rise(upper,-10.65))]);
  replace("deck-s2-w",[ll(rise(upper,end)),right,left,ll(rise(lower,end))]);
  replace(ramp.id,[ll([centre+m*end,start]),ll(rise(centre,end))],{
    width:upper-lower,base:upper-lower+.2,shifts:[m*(end-start),0]});
  if(matches("deck-pipe-s2",[[39.05,-10.90],[32.19,-19.25]]))
    replace("deck-pipe-s2",[-10.90,-19.25].map(o=>ll(rise(lower+.082,o))));
  const straight=main.coords.slice();
  straight[k]=ll([-.997,across]);
  straight[k+1]=ll([102.414,across]);
  replace(main.id,straight,{finish:"deckYellow"});
  // Save the common reference for the raised parts. No map tiles or
  // unlit rectangles underneath the comb, even in low detail mode.
  const origin=point(...line(across)), [x,y]=point(line(across)[0]+1,across);
  replace(spur.id,[ll(line(cut)),ll(line(end))],{
    finish:"deckYellow",promenadeGuide:{origin,axis:[x-origin[0],y-origin[1]]}});
  // S__47104072–74. Four ochre ribs continue in muted stone on the
  // brick landing, without a sideways step at the end of the ramp.
  const strip="rd-h-south-tactile", warning="rd-h-south-warning";
  if (get(strip)?.finish==="stone" && get(warning)?.finish==="stone" &&
      matches(strip,[[32.91,-19.399],[31.271,-21.035],[27.135,-26.383]]) &&
      matches(warning,[[31.379,-20.904],[31.029,-21.331]])) {
    const crossing=-21.08, half=.28/Math.hypot(1,m);
    replace(strip,[ll(line(end)),ll(line(crossing-half)),get(strip).coords[2]]);
    replace(warning,[ll(line(crossing+half)),ll(line(crossing-half))]);
  }
  const apron="rd-h-south-landing", kerb="rd-h-south-edge-1-1";
  if (get(apron)?.paving==="lawnBrick" && get(kerb)?.paving==="granite" &&
      matches(apron,[[28.218,-26.816],[35.417,-19.335],[32.18,-19.334],[26.628,-25.517]]) &&
      matches(kerb,[[35.352,-19.399],[35.194,-19.405],[28.898,-25.951],[28.897,-26.115]])) {
    const [a,,,b]=get(apron).coords;
    replace(apron,[a,ll(rise(upper,end+.065)),ll(rise(lower,end+.065)),b]);
    replace(kerb,[ll(rise(upper,end)),ll(rise(upper-.154,end)),...get(kerb).coords.slice(2)]);
  }
  if(get("deck-s2-e") && get("deck-steps-e2"))
    add({type:"marking",kind:"tactile",finish:"deckYellow",id:"deck-tactile-ne",
      name:"芝生の坂から東側の階段へ続く誘導帯",
      coords:[ll(line(reverse)),ll([58.24,10.57])]});
}

// The photos resolve the four ribs and the interrupted warning fields.
// Stud counts, radii, breaks at ~30 cm and 7 mm overall height are inferred.
export function metalJunction(mesh,{origin:[x,y],axis:[u,v]},base,colors) {
  const xy=(a,o)=>[x+u*a+v*o,y+v*a-u*o];
  const scale=Math.hypot(m,1), da=m/scale, dO=1/scale;
  const at=(l,s)=>xy(l*da+s*dO,l*dO-s*da);
  const bottom=[base,base], top=[base+.007,base+.007];
  for(const [lo,hi] of [[(cut-across)*scale,-.426],[.426,(reverse-across)*scale]]){
    const count=Math.ceil((hi-lo)/.306), stride=(hi-lo)/count;
    for(const offset of [-.09,-.03,.03,.09]){
      for(let i=0;i<count;i++){
        const a=lo+i*stride+.006, b=lo+(i+1)*stride-.006;
        const edge=s=>[at(a,s),at(b,s)];
        mesh.prism(edge(offset+.012),edge(offset-.012),bottom,top,colors);
      }
    }
  }
  const unit=Array.from({length:8},(_,i)=>[Math.cos(i*Math.PI/4),Math.sin(i*Math.PI/4)]);
  for(const sign of [-1,1])for(let i=0;i<6;i++)for(let j=0;j<10;j++){
    const o=sign*(.18+.06*i), a=(j-4.5)*.06;
    // A short staggered extension fills the acute angle at the fork.
    if(i>=3 && (Math.abs(a-.038*sign)>.16 || (i===5 && Math.abs(a)>.12)))continue;
    const [cx,cy]=xy(a,o);
    const ring=r=>unit.map(([du,dv])=>[cx+du*r,cy+dv*r]);
    const cap=ring(.010), toe=ring(.014);
    mesh.polygon([cap],base+.007,[0,0,1],colors.top);
    for(let k=0;k<8;k++){
      const h=(k+1)%8;
      mesh.quad([[toe[k],base],[toe[h],base],[cap[h],base+.007],[cap[k],base+.007]],null,colors.side);
    }
  }
}
