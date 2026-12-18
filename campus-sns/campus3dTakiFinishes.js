// Tileable materials, generated entirely from the grid dimensions and a seed.
// A deck tile spans 3.6 m x 8 boards. The interior oak repeats at 3.6 m x
// 8 boards. For the lobby hardener the actual saw cuts are separate geometry.
function noise(x,y) {
  let h=Math.imul(x+71,0x45d9f3b)^Math.imul(y+379,0x27d4eb2d);
  h=Math.imul(h^(h>>>16),0x7feb352d);
  return ((h^(h>>>15))>>>0)/4294967296;
}
function rolling(size,lattice,output,amplitude,offset) {
  const row=new Float32Array(lattice*lattice);
  for(let k=0;k<row.length;k++)row[k]=(noise(k,offset)-.5)*amplitude;
  for(let y=0;y<size;y++) {
    const v=lattice*y/size,j=Math.floor(v),a=j*lattice,b=((j+1)%lattice)*lattice;
    const fy=(v-j)**2*(3-2*(v-j));
    for(let x=0;x<size;x++) {
      const u=lattice*x/size,i=Math.floor(u),r=(i+1)%lattice;
      const fx=(u-i)**2*(3-2*(u-i));
      output[y*size+x]+=(1-fy)*((1-fx)*row[a+i]+fx*row[a+r])+fy*((1-fx)*row[b+i]+fx*row[b+r]);
    }
  }
}

// IMG_1063 .82 and IMG_1462 139–142 s. Long pale boards, staggered
// end joints, open pores, irregular tangential and quarter-sawn faces.
// Evaluate this once in texture space so pores receive the same anisotropic
// filtering as the joints, particularly in long views down the aisle.
function paleBoards(){
  const size=512,rows=8,n=size/rows;
  const data=new Uint8ClampedArray(size*size*4);
  const smooth=x=>x*x*(3-2*x);
  const sample=(x,y,seed)=>{
    const i=Math.floor(x),j=Math.floor(y),a=smooth(x-i),b=smooth(y-j);
    return (1-b)*((1-a)*noise(i,j+seed)+a*noise(i+1,j+seed))+
      b*((1-a)*noise(i,j+1+seed)+a*noise(i+1,j+1+seed));
  };
  for(let row=0;row<rows;row++){
    const offset=noise(row,1985);
    const cuts=[0,.263+.106*noise(row,98),.609+.105*noise(row,579),1];
    for(let x=0;x<size;x++){
      const u=(x/size+offset)%1;
      const part=u<cuts[1]?0:u<cuts[2]?1:2,id=row*3+part+17;
      const a=(u-cuts[part])/(cuts[part+1]-cuts[part]);
      const phase=noise(id,43),limit=Math.min(u-cuts[part],cuts[part+1]-u)*size;
      const mark=(noise(id,87)-.5)*23;
      const tone=(noise(id,46)-.5)*8;
      const wave=.067*(sample(a*3,0,id*5)-.5)+.015*Math.sin(a*18+phase*7);
      const dx=(a-.15-.7*noise(id,92))*7.6;
      const centre=.16+.68*noise(id,32);
      const heart=noise(id,53)>.684;
      const bend=(a-.52)*(.34+.78*phase);
      for(let j=0;j<n;j++){
        const v=(j+.5)/n,y=row*n+j,index=4*(y*size+x);
        const dy=v-centre,d2=dx*dx+dy*dy;
        const knot=heart?Math.max(0,1-d2*3.3):0;
        const t=v+wave+dy*.62*knot*knot;
        const arc=t-.5+.69*(phase-.5)+.039*Math.sin(a*7+row);
        const ring=phase>.39?Math.sqrt(.015+arc*arc+.51*bend*bend):t+.216*bend;
        const uneven=sample(a*6,t*7,31*id);
        const fibre=ring*(9+phase*12)+.527*uneven+.212*sample(a*14,t*9,id*221);
        const width=fibre-Math.floor(fibre);
        const line=Math.max(0,1-Math.abs(width-.14)*5);
        const pore=noise(Math.floor(a*72),Math.floor(fibre*7)+id*222);
        const streak=sample(a*4,fibre*1.61,id*321);
        const small=noise(x,y);
        let value=mark+(uneven-.5)*14+(streak-.5)*15+(pore-.5)*13+(small-.5)*12;
        value+=2.2-line*(8.5+8*pore);
        if(small<.064)value-=12*(.35+pore);
        if(knot>.75)value-=33*(knot-.75)*4;
        if(d2<.0014 && heart)value-=31;
        if(j===0)value-=17;
        if(j===1)value+=4;
        value-=20*Math.max(0,1.-limit*1.72);
        data[index]=221+value+tone;
        data[index+1]=213+value;
        data[index+2]=193+value-tone*1.56;
        data[index+3]=255;
      }
    }
  }
  return {size,data};
}

export function floorGrain(finish) {
  if(finish==="paleoak")return paleBoards();
  const concrete=finish==="takiConcrete",deck=finish==="takiRoofDeck";
  const size=512,data=new Uint8ClampedArray(size*size*4);
  const variation=new Float32Array(size*size);
  if(concrete) {
    [9,7,4,3,4,2,3].forEach((strength,k)=>rolling(size,4<<k,variation,strength,k));
  }
  const width=deck?8:4;
  // The exposed boards are sun-bleached silver with warm fibres,
  // particularly visible under the risers in IMG_0406 at 100.205 s.
  const base=concrete?[184,177,167]:deck?[196,190,181]:[222,211,190];
  for(let y=0;y<size;y++) {
    const row=Math.floor(y*width/size),v=(y*width/size)%1;
    const seed=noise(row,177);
    const offset=noise(row,391),cut=.38+noise(row,413)*.29;
    for(let x=0;x<size;x++) {
      const k=y*size+x,i=4*k;
      const speckle=noise(x,y);
      let gain=0,stain=0;
      if(concrete){
        gain=variation[k]+(speckle-.5)*6;
        if(speckle<.021)gain-=15*noise(y,x);
        stain=variation[k]*.115;
      } else {
        const u=(x/size+offset)%1, t=2*Math.PI*(x/size);
        const end=u<cut?0:1;
        const board=noise(2*row+end,37)-.5;
        const warp=Math.sin(t+seed*17)+.4*Math.sin(t*3+seed*9);
        const grain=v*21+.43*warp+.42*Math.sin(v*7.3+warp*.5);
        const stream=Math.sin(grain*2*Math.PI)+.47*Math.sin(grain*13.21);
        const pore=noise(Math.floor(u*71),y);
        gain=board*(deck?23:16)+(pore-.5)*7+(speckle-.5)*9
          + stream*(deck?3.2:2.4)+Math.sin(grain*1.6)*2.3+Math.cos(t+seed*3)*2.75;
        const joint=Math.min(Math.min(v,1-v)*(deck?.145:.18),Math.min(u,1-u,Math.abs(u-cut))*(deck?3.6:2.4));
        if(joint<(deck?.0027:.0011))gain-=deck?69:23;
        else if(joint<(deck?.0049:.0025))gain+=deck?8:4;
        if(deck){
          const grainLine=noise(Math.floor(x/27)+17*end,y);
          const rubbed=.5+.5*Math.cos(t*2.0+seed*8+v*3.2);
          gain+=(grainLine-.5)*(10+rubbed*8)+(.5-pore)*4;
          gain+=7.2*Math.cos(.6*grain+warp)*rubbed;
          gain-=Math.max(0.,1.-17.*Math.min(v,1-v))*(9+12*seed);
          const dx=Math.abs(Math.min(u,1-u,Math.abs(u-cut))*3.6-.032);
          const dy=Math.abs(Math.min(v,1-v)*.145-.031);
          if(dx*dx+dy*dy<.004**2)gain-=67;
        }
        stain=(board*7+warp)*.8;
      }
      data[i]=base[0]+gain+stain;
      data[i+1]=base[1]+gain;
      data[i+2]=base[2]+gain-stain;
      data[i+3]=255;
    }
  }
  return {size,data};
}

// The terrace is outdoors. A cloudy sky becomes visible in the wet
// varnish at grazing angles, but the recessed seams remain dark. Rain
// and the optional snow cover arrive from the same clock as the paving.
export const TERRACE_WOOD=`
uniform vec3 u_woodWeather;
vec3 terraceWood(vec3 rgb, vec3 p, vec2 uv, vec3 grain, bool apron){
  if(!apron && uv.y>=256.){
    float depth=clamp((.088-.125*fract(uv.y*8.))*23.2,0.,1.);
    float bevel=.082*(1.-smoothstep(.015,.127,depth));
    return rgb*(1.056+bevel-.241*smoothstep(.29,1.,depth)-.054*u_woodWeather.x);
  }
  vec3 ray=vec3((u_eye.xy-p.xy)*u_worldMetres,u_eye.z-p.z);
  vec3 view=ray/max(.01,length(ray));
  float low=1.-smoothstep(.02,.69,abs(view.z));
  float day=clamp(1.-u_night.x,0.,1.);
  float wet=u_woodWeather.x;
  float snow=u_woodWeather.y;
  float bright=1.-.37*u_woodWeather.z;
  float wear=elsiWear(uv*vec2(3.7,34.));
  float open=smoothstep(.435,.775,grain.g+.08*(wear-.5));
  if(apron){
    // The flat walkway below the stairs uses its own 12-board stamp,
    // including surveyed shade. Retain the same 145 mm spacing and
    // orientation on the seven raised covers at the side of the court.
    float across=fract(uv.y*12.);
    float nearView=1.-smoothstep(5.,22.,length(ray));
    float line=1.-smoothstep(.002,.021,min(across,1.-across));
    float seam=line*nearView;
    float value=dot(rgb,vec3(.24,.64,.12));
    rgb=mix(rgb,vec3(value),.55)*(1.+.07*day-.19*seam+.065*(wear-.5));
    open=smoothstep(.22,.662,value)*(1.-.81*seam);
  }
  float film=wet*(.86+.14*wear)*open;
  vec3 sky=mix(vec3(.112,.146,.193),vec3(.966,.984,1.)*bright,day);
  // Broad reflection of the sky and a shorter, brighter band on wet
  // surfaces facing the sun. No screen-space texture or added draw.
  vec3 light=normalize(vec3(u_paverSun.xy,1.));
  float lobe=pow(max(0.,dot(view,vec3(-light.xy,light.z))),24.);
  vec3 base=rgb*(1.-.081*wet);
  base=mix(base,sky,film*(.09+.49*low));
  base+=vec3(1.,.96,.92)*(.034+.16*film)*u_paverSun.z*lobe;
  if(snow>.01){
    float patch=elsiWear(uv*vec2(4.5,3.7))+.34*wear;
    float cover=smoothstep(.57,1.35,patch+snow*.93)*(.62+.35*open);
    base=mix(base,mix(vec3(.32,.355,.416),vec3(.925,.95,.985),day),cover*min(1.,snow*1.82));
  }
  return base;
}
`;
