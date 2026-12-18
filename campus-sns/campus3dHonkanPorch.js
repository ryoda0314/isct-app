// Pendant in the carriage porch. IMG_1380.MOV at 48.500, 51.900 and
// 54.100 s shows the side, crossed underside and pierced upper basket.
// All elements are solids or ribbons in the building mesh, including
// the diagonal fretwork. The diffuser alone stays bright in open shade.
import { porch } from "./campus3dHonkanPorchPlan.js";
import { westAshlar } from "./campus3dHonkanPorchStone.js";
import { foyerPoint } from "./campus3dHonkanFoyerPlan.js";

const tau=2*Math.PI;
const angle=-.13444;
const bronze=(v,r=1)=>[v*r,v*.87*r,v*.7*r,79/255];
const dark=bronze(.09),rim=bronze(.136),back=bronze(.074);
const shade=(c,n)=>[c[0]*n,c[1]*n,c[2]*n,c[3]];
const unit=a=>[Math.cos(a),Math.sin(a)];

export function porchPendant(m,xy,ground,night=0){
  const {level,ceiling,shade:h,brim,drop,frame,socket}=porch;
  const z=ground+level+h,top=socket-h;
  const point=(a,r,q,side=0)=>[[xy[0]+r*Math.cos(a)-side*Math.sin(a),
    xy[1]+r*Math.sin(a)+side*Math.cos(a)],z+q];
  const ring=(a,[r,q],shift)=>point(a,r,q,shift);
  const tone=(c,a)=>shade(c,(1-.24*night)*(.96+.09*Math.sin(a-.86)+.04*Math.cos(4*a)));
  // Each row describes a circular course, in radius and elevation
  // relative to the centre of the everted lip. Normals vary along the bowl.
  const turn=(rows,n=28,glowing=false)=>{
    for(let i=0;i<n;i++){
      const a=angle+tau*i/n,b=angle+tau*(i+1)/n;
      const [u,v]=unit((a+b)*.5);
      for(let j=1;j<rows.length;j++){
        const l=rows[j-1],r=rows[j];
        const dx=r[0]-l[0],dz=r[1]-l[1],d=Math.hypot(dx,dz);
        const normal=[u*dz/d,v*dz/d,-dx/d];
        const face=[ring(a,l),ring(b,l),ring(b,r),ring(a,r)];
        if(l[0]<1e-6 || r[0]<1e-6){
          // Use a single fan triangle where a course closes at the pole.
          const c=tone(r[2],(a+b)*.5);
          for(const k of l[0]<1e-6?[0,2,3]:[0,1,2])
            m.vert(face[k][0],face[k][1],normal,glowing?(k<2?l:r)[2]:c);
        }else if(glowing)m.quadColors(face,normal,[l[2],l[2],r[2],r[2]]);
        else m.quad(face,normal,tone(r[2],(a+b)*.5));
      }
    }
  };
  // Rim to the middle of the ceiling rose, ~1.48 m (18.5, 19.4,
  // 24.78 and 53.25 s). Its lower face meets the central pipe.
  turn([[0,top],[.088,top,back],[.119,top+.024,bronze(.15)],
    [.119,ceiling-h+.002,dark]],20);
  turn([[.014,.008],[.014,top+.004,dark]],8);
  // Four chains are separated in IMG_1380.MOV 18.500 and 53.250 s.
  // A pair of alternating links takes ~13 px in the 4K view at 19.400 s.
  // Their count and pitch are inferred. Bevel the open inner contour to
  // keep a thin edge on the link when viewed along its plane.
  const links=porch.links,from=.028,pitch=(top+.004-from)/links;
  for(let k=0;k<4;k++){
    const dir=angle+k*Math.PI/2;
    const cx=xy[0]+.09*Math.cos(dir),cy=xy[1]+.09*Math.sin(dir);
    for(let j=0;j<links;j++){
      const face=dir+(j%2)*Math.PI/2+.14;
      const b=from+(j+.5)*pitch,x=Math.cos(face),y=Math.sin(face);
      const wire=(u,v,w)=>[[cx+u*x-w*y,cy+u*y+w*x],z+b+v];
      const edge=(t,inner)=>wire(Math.cos(t)*(inner?.0034:.0066),
        Math.sin(t)*(inner?.011:.0156),inner?.0025:0);
      for(let i=0;i<6;i++){
        const a=i*tau/6,d=a+tau/6;
        m.quad([edge(a,false),edge(d,false),edge(d,true),edge(a,true)],null,i<3?bronze(.199):rim);
      }
    }
  }
  turn([[0,.017],[.222,.012,bronze(.372)],[brim-.019,-.006,bronze(.218)],
    [brim,-.008,bronze(.123)],[brim,.011,dark],[brim-.012,.016,bronze(.226)],
    [.083,.028,rim],[.057,.053,rim],[0,.053,back]],32);
  // The pale return behind the openwork shows most clearly in the
  // upward view at 20.450 s. Its outline is inferred, recessed inside
  // the dark lip and behind the bronze strips.
  turn([[.056,.007,[.66,.679,.705,79/255]],[.202,-.025,[.759,.77,.803,79/255]]],28,true);
  // At 18.50 and 19.40 s the glass does not project past the
  // strap. A small crescent appears at 20.45 s. Leave 46 mm at
  // the pole and reduce the bulge at the shoulder.
  const pole=-drop+frame,glass=.201,depth=.181;
  const opal=(r,g,b)=>[r,g-.045*night,b-.097*night,79/255];
  const rows=[];
  for(let j=0;j<=8;j++){
    const a=(j/8-1)*Math.PI/2;
    const u=Math.cos(a);
    // A short, nearly vertical shoulder carries the glass almost to
    // the thin retaining hoop. Keep the lower dome inset at the pole.
    const shoulder=u*(1+.041*u**4*(1-u*u));
    rows.push([glass*shoulder,pole+depth*Math.sin(a),opal(1,.894-.064*u**3,.629-.138*u**2)]);
  }
  // Round the upper half back towards the central socket. Seen level
  // from the hill it fills the lattice. Seen from beneath, the space
  // between this shoulder and the cage shows the ceiling through it.
  for(let j=1;j<=5;j++){
    const a=j*Math.PI/10,t=1-Math.cos(a);
    rows.push([glass*Math.cos(a),pole+.19*Math.sin(a),
      opal(1-.089*t,.869-.108*t,.566-.111*t)]);
  }
  turn(rows,28,true);
  // Upper and lower hoops and a separate thin horizontal rail across
  // the opal glass. Keep space below the pierced band for the first stripe.
  const R=.21;
  turn([[.199,-.031],[.221,-.034,bronze(.159)],[.226,.009,bronze(.122)]],28);
  // The lower rail follows the ribs, clear of the glass. A flat flange
  // against the globe hides the top of the diffuser when seen from
  // underneath (IMG_1380 18.50, 19.40, 20.45, 51.90 and 53.25 s).
  turn([[.220,-.204],[.224,-.202,bronze(.234)],[.224,-.183,rim],[.214,-.180,bronze(.175)]],28);
  turn([[.210,-.271],[.214,-.270,bronze(.224)],[.214,-.260,bronze(.154)],[.210,-.259,rim]],28);
  // Two opposed sets of diagonal strips. No alpha texture or screen-space
  // pattern. Twenty-four repeats are an estimate from the nearest bay.
  const n=24,step=tau/n;
  for(let k=0;k<n;k++)for(let j=0;j<3;j++)for(const s of [-1,1]){
    const a=angle+(k+s*j*.5)*step,b=a+s*step*.5;
    const l=-.185+j*.051,t=l+.051;
    // Fold the openwork into two facets. The angled returns make the
    // outer diamonds look darker on edge without closing the openings.
    const radius=R+(s===1?.005:.008);
    const strip=(u,q,d)=>point(u+d*.028,radius+(d?-.006:.002),q);
    for(const d of [-1,0]){
      const p=strip(a,l,d),q=strip(a,l,d+1),v=strip(b,t,d+1),w=strip(b,t,d);
      m.quad([p,q,v,w],null,tone(bronze(d===-1?.102:j===0?.223:.159),a));
    }
  }
  // Four curved straps meet at the pole. Unlike a flared polygonal
  // cage they continue past the equator and cross without a finial.
  for(let k=0;k<4;k++){
    const a=angle+k*Math.PI/2;
    const sections=[];
    for(let j=0;j<=10;j++){
      const t=(j/10-1)*Math.PI/2,c=Math.cos(t),s=Math.sin(t);
      const width=.00745+.00155*(1-c);
      sections.push([point(a,c*frame,pole+s*frame,-width),point(a,c*frame,pole+s*frame,width),
        point(a,c*.199,pole+s*.199,width),point(a,c*.199,pole+s*.199,-width)]);
    }
    sections.push([point(a,frame,-.014,-.0087),point(a,frame,-.014,.0087),
      point(a,.196,-.014,.0087),point(a,.196,-.014,-.0087)]);
    for(let j=1;j<sections.length;j++){
      const p=sections[j-1],q=sections[j];
      const c=tone(bronze(.201+.143*(1-j/11)),a);
      for(const u of [0,1,3]){
        const v=(u+1)%4;
        m.quad([p[u],p[v],q[v],q[u]],null,u===0?c:bronze(.202));
      }
    }
  }
}

// Visible from inside and from either end. The ceiling steps back behind
// the stone arches. Each transverse beam has a raised centre and haunches.
export function porchCeiling(m,ground,west=false){
  const {level,ceiling:H,inner}=porch;
  const z0=ground+level;
  const P=(x,y,z)=>[foyerPoint(x,y),z0+z];
  reveals(m,P);
  archLip(m,P,west);
  if(west)westAshlar(m,P);
  const paint=v=>[v,v*.976,v*.933,79/255];
  const roof=paint(.831),high=paint(.941),edge=paint(.797);
  const slab=(l,r,a,b,c)=>m.quad([P(l,a,H),P(r,a,H),P(r,b,H),P(l,b,H)],[0,0,-1],c);
  const ext=inner+.012;
  slab(-ext,ext,5.65,11.6,roof);
  const beam=(span,l,r,point)=>{
    for(let i=1;i<span.length;i++){
      const [a,p]=span[i-1],[b,q]=span[i];
      const ends=(s,t)=>[point(a,s,p),point(b,s,q),point(b,t,q),point(a,t,p)];
      m.quad(ends(l,r),[0,0,-1],high);
      for(const s of [l,r])m.quad([point(a,s,p),point(b,s,q),
        point(b,s,H+.006),point(a,s,H+.006)],null,s===l?paint(.814):edge);
    }
  };
  const span=[[5.72,5.065],[6.86,5.362],[8.53,5.481],[10.24,5.362],[11.67,5.066]];
  for(const x of [-5.28,-1.76,1.76,5.28])
    beam(span,x-.166,x+.166,(y,x,z)=>P(x,y,z));
  for(const y of [7.32,9.74])beam([[-ext,H-.245],[ext,H-.245]],y-.103,y+.103,P);
  m.quad([P(-ext,5.813,5.228),P(ext,5.811,5.228),
    P(ext,5.813,H),P(-ext,5.813,H)],null,paint(.844));
  m.quad([P(-ext,11.505,4.97),P(ext,11.505,4.97),
    P(ext,11.505,H),P(-ext,11.505,H)],null,paint(.819));
}

// A thin drip edge is visible just behind the arris. It casts a short
// line of shade near the sky, ahead of the broad underside. Continue
// around each curved head only, well above the clear walking aperture.
function archLip(m,P,west){
  const ash=[.714,.685,.673,79/255];
  const roll=(at,c,r,h,n)=>{
    const profile=[[-.183,.012],[-.163,-.024],[-.009,-.017],[.012,.024]];
    const section=i=>{
      const a=Math.PI*i/n,u=Math.cos(a),v=Math.sin(a);
      return profile.map(([d,k])=>at(c+(r+k)*u,h+(r+k)*v,d));
    };
    let prev=section(0);
    for(let i=1;i<=n;i++){
      const next=section(i);
      for(let j=1;j<profile.length;j++)
        m.quad([prev[j-1],next[j-1],next[j],prev[j]],null,ash);
      prev=next;
    }
  };
  const {crossing,radius,crown,outer}=porch;
  for(const s of [-1,1])roll((y,z,d)=>P(s*(outer+d+(s<0 && west ? .071 : 0)),y,z),
    crossing,radius,crown-radius,32);
  for(let j=-2;j<=2;j++)roll((x,z,d)=>P(x,12.538+d,z),3.518*j,1.16,3.8,16);
}

// The plaster stops at a narrow dark stone strip. Its projection is
// visible from below in 20.450 and 24.780. It follows the soffit all the
// way down to the wainscot and leaves the full walk aperture clear.
function reveals(m,P){
  const {crossing:c,radius:r,crown:h,inner}=porch;
  const trim=[.351,.32,.303,79/255],edge=[.48,.456,.42,79/255];
  function arch(at,centre,r,z,n,width){
    const arc=(i,b=0,d=0)=>at(centre+(r+b)*Math.cos(i*Math.PI/n),z+(r+b)*Math.sin(i*Math.PI/n),d);
    for(let i=0;i<n;i++){
      m.quad([arc(i),arc(i+1),arc(i+1,width),arc(i,width)],null,shade(trim,.92+.08*(i%3)));
      m.quad([arc(i),arc(i+1),arc(i+1,0,.037),arc(i,0,.037)],null,edge);
    }
    for(const s of [-1,1]){
      const x=centre+s*r,X=x+s*width;
      m.quad([at(x,1.927),at(X,1.927),at(X,z),at(x,z)],null,trim);
    }
  }
  for(const side of [-1,1]){
    arch((y,z,d=0)=>P(side*(inner-.031+d),y,z),c,r,h-r,32,.086);
    // Pair of short metal guards secured to the wainscot either side
    // of the passage. Both bars can be seen on the right in 895.270.
    for(const z of [.294,.782]){
      const bar=(d,y,h)=>P(side*(inner-d),y,h);
      const a=5.942,b=7.045,w=z>.5?.038:.022;
      const pair=(l,t)=>m.quad([bar(l[0],a,z+l[1]),bar(l[0],b,z+l[1]),
        bar(t[0],b,z+t[1]),bar(t[0],a,z+t[1])],null,trim);
      pair([.064,w],[.101,w]);pair([.101,w],[.101,-w]);pair([.101,-w],[.064,-w]);
      for(const y of [a,b]){
        for(let k=0;k<8;k++){
          const fix=(i,d)=>bar(d,y+.047*Math.sin(i*tau/8),z+.047*Math.cos(i*tau/8));
          m.quad([fix(k,0),fix(k+1,0),fix(k+1,.091),fix(k,.091)],null,shade(edge,.72));
        }
      }
    }
  }
  for(let j=-2;j<=2;j++)
    arch((x,z,d=0)=>P(x,11.499+d,z),3.518*j,1.16,3.8,16,.092);
}

// Four short stainless bars per module. The east-west strip is visible at
// IMG_1381 893.100 / 894.300. The junction leads to the WESTERN pair of
// doors, not the centre pair. Follow the existing paved grades on the turns.
export function porchGuides(m,graded,night){
  const floors=graded.filter(g=>g.f.porchFloor || /^hon-porch-[ew]-approach-/.test(g.f.id));
  const metal=(v)=>[v*(1-.62*night),v*(.98-.65*night),v*(.924-.704*night),.5];
  const dark=metal(.312),light=metal(.873),dull=metal(.628);
  function place(x,y){
    const xy=foyerPoint(x,y);
    for(const f of floors){
      const z=f.heightAt(...xy);
      if(Number.isFinite(z))return [xy,z];
    }
  }
  const rib=(A,B)=>{
    const a=place(...A),b=place(...B);
    if(!a||!b)return;
    const u=b[0][0]-a[0][0],v=b[0][1]-a[0][1],d=Math.hypot(u,v);
    // The two sides of a rib can be on different surveyed planes. A
    // centreline elevation alone made one edge sink at the start of the turn.
    const at=([p,h],s,z)=>{
      const q=[p[0]-s*v/d,p[1]+s*u/d];
      for(const f of floors){
        const g=f.heightAt(...q);
        if(Number.isFinite(g))return [q,g+z];
      }
      return [q,h+z];
    };
    const face=(s,l,t,r,c)=>m.quad([at(a,s,l),at(b,s,l),at(b,t,r),at(a,t,r)],null,c);
    face(-.016,.002,-.009,.008,dark);
    face(-.009,.008,.006,.009,light);
    face(.006,.009,.0135,.002,dull);
  };
  const line=(n,pt)=>{
    for(let i=0;i<n;i++)for(let j=0;j<4;j++){
      const r=.066*(j-1.5);
      rib(pt((i+.021)/n,r),pt((i+.979)/n,r));
    }
  };
  const join=-3.19,axis=9.78;
  for(const [lo,hi] of [[-13.36,join-.166],[join+.166,14.6]])
    line(Math.round((hi-lo)/.301),(u,r)=>[lo+(hi-lo)*u,axis+r]);
  for(const [lo,hi] of [[6.424,axis-.166],[axis+.166,13.17]])
    line(Math.round((hi-lo)/.301),(u,r)=>[join+r,lo+(hi-lo)*u]);
  for(const [sg,x,d] of [[-1,-13.36,3.89],[1,14.6,4.01]])
    line(19,(u,r)=>{
      const t=u*1.446;
      return [x+sg*(d-r)*Math.sin(t),axis+d-(d-r)*Math.cos(t)];
    });
  for(const [w,h,y] of [[5,5,axis],[22,5,6.251]]){
    for(let i=0;i<w;i++)for(let j=0;j<h;j++){
      const x=join+(i-.5*(w-1))*.0565,t=y+(j-2)*.0565;
      const P=(s,d,z)=>[foyerPoint(x+s,t+d),34.3+z];
      const tip=P(0,0,.011);
      m.quad([P(-.014,0,.002),P(-.007,-.012,.002),P(.007,-.012,.002),tip],null,dark);
      m.quad([P(.007,-.012,.002),P(.014,0,.002),P(.007,.012,.002),tip],null,dull);
      m.quad([P(.007,.012,.002),P(-.007,.012,.002),P(-.014,0,.002),tip],null,light);
    }
  }
}

// Shallow arcading on the three exposed edges. The soffit of each arch
// is visible from the foot of the grade. The lower ledges step across
// a recessed stone backing. Heights here are above g0, as in wallFrame.
// Pitch from IMG_1380 0.300 and the side view from the west. The two
// return counts and the ends of the long run are estimates.
export function porchCornice(m,e,index,night=0){
  const front=index===2;
  const {length:L,pt}=e;
  const count=front?82:29;
  const pitch=(L-(front ? .226 : .278))/count;
  const r=.086,back=.109,face=.169;
  const tint=(v,b=1)=>[v*(1-.753*night),v*(1-.724*night),v*b*(1-.671*night),.5];
  const stone=tint(.657,1.034),dark=tint(.313,1.09),lip=tint(.479,1.038);
  const strip=(a,b,l,h,d,c)=>e.band(a,b,l,h,.053,d,c);
  const a=index===1?0:-.187,b=index===3?L:L+.187;
  e.face(a,b,6.778,7.029,back,tint(.507,1.074),tint(.247,1.092));
  strip(a,b,6.957,7.021,.167,tint(.62,1.038));
  // The tall pale stone above the arches reads as one continuous
  // projection. A narrow arris catches a line of sky at the top.
  strip(a,b,7.009,7.033,.177,dark);
  strip(a,b,7.032,7.062,.181,lip);
  strip(a,b,7.06,7.172,.192,tint(.49,1.029));
  strip(a,b,7.168,7.182,.197,tint(.703,1.014));
  const z=6.869,header=pt(0,0,6.963)[1];
  const at=(j,x,d)=>pt(x+r*Math.cos(Math.PI*j/8),d,z+r*Math.sin(Math.PI*j/8));
  for(let k=0;k<count;k++){
    const x=L*.5+(k-(count-1)*.5)*pitch;
    const v=.653+.027*Math.cos(9.5*k);
    const l=k?x-pitch+r:a,stop=x-r;
    // Both shoulders are cut directly into the band.
    for(let j=0;j<8;j++){
      const P=at(j,x,face),Q=at(j+1,x,face);
      m.quad([P,Q,[Q[0],header],[P[0],header]],e.n,tint(v,1.049));
      m.quad([at(j,x,back),at(j+1,x,back),Q,P],null,tint(.381-.152*Math.sin(Math.PI*(j+.5)/8),1.099));
    }
    e.face(l,stop,z,6.964,face,stone);
    strip(l,stop,6.79,z,face,stone);
    strip(l-.005,stop+.005,6.783,6.811,face+.008,lip);
  }
  const last=L*.5+(count-1)*pitch*.5+r;
  strip(last,b,6.79,6.963,face,stone);
}
