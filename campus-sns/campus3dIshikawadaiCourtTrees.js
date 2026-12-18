// The two sides of the ramp in i9.jpg / i9ent1-2.jpg. Each tier
// is a horizontal section of the *inside* of the outer shoots. The
// lower outlines also have to work from just below the branches.
// 09LD4676-lp, heights over TP 27.73. The image shows a slightly
// higher top than the 9.3 m scan. Limbs and species are inferred.
//
// [leader height, shift along wall and towards west, reaches,
//  size of terminal shoot, shoot count around this tier].
const sections={
  south:[
    [2.98,-.64,.05,1.32,.89, .92,6],
    [3.81,-.54,.19,2.08,1.65,1.046,7],
    [4.86,-.56,.12,2.39,1.94,1.207,9],
    [5.91,-.77,-.02,2.57,1.92,1.187,10],
    [6.81,-.77,.09,2.69,1.95,1.258,11],
    [7.68,-.751,-.12,2.338,1.649,1.232,11],
    [8.481,-.643,-.234,1.826,1.362,1.143,9],
    [9.002,-.49,-.272,.862,.676,1.027,6]
  ],
  // One broad crown south of the House. The point cloud has only one
  // high spot near (14,-33.75), with two low, wider shoulder layers.
  house:[
    [6.135,1.046,1.008,2.416,2.581,1.038,9],
    [7.655,.514,.872,3.422,3.181,1.231,10],
    [8.716,.201,-.363,3.659,3.731,1.338,12],
    [9.736,.315,-.337,3.486,3.543,1.278,12],
    [10.66,-.126,-.112,3.319,2.446,1.307,10],
    [11.372,-.483,-.241,2.138,2.181,1.202,9],
    [12.219,-.216,.015,1.433,1.072,.971,6]
  ],
  ramp:[
    [2.476,.177,-.385,1.43,1.916,.839,7],
    [3.138,.232,.129,1.761,2.081,.963,8],
    [3.958,.065,.081,1.715,1.908,.922,8],
    [4.627,-.224,-.241,1.144,1.594,.91,7],
    [5.134,-.268,-.398,.674,.827,.745,5]
  ],
  // Behind the family stair in iih-v1-22. Returns near the bend
  // at +5 to +7 m (House datum) are separated from the tall western
  // crown by an empty 8.5–10.5 m layer. Move the lower tiers to the
  // south and the upper shoots east following the two profiles.
  verge:[
    [2.137,1.069,.174,1.511,1.861,.814,9],
    [2.652,.801,-.132,1.945,2.435,.918,12],
    [3.235,.484,-.423,2.134,2.392,1.013,14],
    [3.826,.391,-.951,1.337,1.608,.945,10],
    [4.187,.304,-1.375,.726,.848,.779,7]
  ],
  low:[
    [2.95,.617,.727,1.305,1.197,.681,8],
    [3.481,.458,.586,1.546,1.349,.812,9],
    [3.824,.151,.371,.927,.914,.739,6]
  ]
};

export function courtyardTree(m,t,form,{bough,foliage,part}){
  const {p,base,tr,rnd}=t;
  const plan=sections[form], high=form==="south", droop=form==="ramp";
  const at=(s,d,z)=>[p[0]-.11778*s-.99304*d,p[1]-.99304*s+.11778*d,base+z];
  const trunk=z=>at((high?-.217:droop?.016:.4)*Math.min(1,(z/t.h)*2.4),
    (high?.651:droop?-.186:.513)*z/t.h,z);
  const z0=high?1.74:droop?1.48:form==="house"?3.042:1.904;
  const wood=high?[.255,.218,.178,1]:t.bark;
  m.part(part.trunk);
  bough(m,[trunk(-.196),trunk(.129),trunk(.834),trunk(z0),trunk(t.h*.536),trunk(t.h*.809),trunk(t.h*.916)],
    [tr*1.49,tr*1.15,tr*.941,tr*.826,tr*.615,tr*.292,.023],wood,11);
  for(let k=0;k<plan.length;k++){
    const [z,s,d,rs,rd,r,n]=plan[k];
    const phase=rnd()*Math.PI*2;
    const tier=k/(plan.length-1);
    const tint=high?.412+.735*Math.pow(tier,1.7):form==="verge"?.414+.648*tier:.783+.427*tier;
    for(let j=0;j<n;j++){
      const branch={...t,leafShade:tint*(.724+.562*rnd())};
      const az=phase+(j+.265*(rnd()-.5))*Math.PI*2/n;
      const side=rnd()>.5?1:-1, reach=.869+.242*rnd(), rise=.467*r*(rnd()-.5);
      const end=(u,v,h)=>at(s+(high?.708:0)+Math.cos(az+v)*rs*reach*u,
        d+(high?.653:0)+Math.sin(az+v)*rd*reach*u,z+h);
      const start=trunk(Math.max(z0,z-r*(high?1.23:1.63)+rise));
      const crook=end(.416,side*.291,-r*(droop?.026:.293));
      const joint=end(.74,side*.175,rise*.566);
      const tip=end(1,0,rise-(droop?.288:0));
      const fork=end(.864,side*(.41+.08*rnd()),(rnd()-.416)*r*.612);
      const w=tr*(.335-.226*tier);
      m.part(part.branch);
      bough(m,[start,crook,joint,tip],[w,w*.72,w*.405,.011],wood,5);
      bough(m,[crook,fork],[w*.521,.009],wood,4);
      const size=r*(.817+.274*rnd())*(droop?.917:1.039);
      foliage(m,tip,size,size*(droop?.98:.941),branch,high?18:droop?11:14,joint);
      foliage(m,fork,size*.861,size*.84,branch,high?15:droop?9:11,crook);
      foliage(m,joint,size*.978,size*.994,branch,high?13:droop?7:9,crook);
      if(j%2===0)foliage(m,crook,size*.932,size*.907,branch,9,start);
      if(droop && (k<3 || j%2===1)){
        const down=end(1.094,side*.116,rise-.751);
        bough(m,[tip,down],[.014,.006],wood,3);
        foliage(m,down,.641,.827,branch,12,tip);
      }
    }
  }
}
