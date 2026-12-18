// Freestanding dismount signs. The two blue bases and the small crossed
// bicycle are seen square-on in the west view and in profile at 10.200 s.
// The front sign (0.300 and 1.880 s) has the round border instead.
import { porchFittings,porch } from "./campus3dHonkanPorchPlan.js";
import { foyerPoint } from "./campus3dHonkanFoyerPlan.js";

const pi=Math.PI;
// Single-stroke outlines in a 10-unit square. The short line above the
// grey foot reads 自転車進入禁止.
const legend=[
  "5042 2282882822 2484 2686",
  "0242 0343460603 0747 2029 6181 5393 73586897 8699",
  "1292 2383862623 2484 1797 5059",
  "0112 032327 072889 5033 4247 7062 4292 4494 4696 4797 6267",
  "3142536589 533619",
  "0141 2025 2104 2143 6191 7075 7154 7194 2676 1787 575949 3719 7799",
  "5159 5383 2429 1999"
];
// Strokes on the portable blue signs at 15.360 and 48.500 s. The small
// slogan below the symbol and both columns are legible in these close-ups.
const rightColumn=[...legend.slice(0,3),
  "21142838 3393 7076 7766463848586798",
  "0009303114252617 605142 51916445 52537694 4696 7579 464858 3898",
  "20132433 7174563849", "02916546575879"];
const leftColumn=[
  "0112 032327 072889 415273 419273 439349 4595 4797 6368 939889",
  "3112 3416 2419 5191 4494 747958",
  "21263858788796","02916546575879","81344589",
  "1252 302418 5494 56485899 7071 9192",
  "1392 505386653536183989","1115283947 728396"];
const capitals={
  A:"0914509499 1686", B:"090080928505 85978909", C:"91010999",
  D:"09007092977909", E:"90000999 0474", F:"900009 0474",
  I:"5059 1090 1999", L:"000999", M:"0900559099", N:"09009990",
  O:"108091988919080110", P:"09008092948505", R:"09008092948505 5599",
  S:"901001041585989909", T:"0090 5059", U:"000819899890", Y:"005590 5559"
};
export function porchSigns(m,ground,night){
  const tint=(r,g,b)=>[r*(1-.702*night),g*(1-.729*night),b*(1-.749*night),.5];
  const white=tint(.944,.941,.903),grey=tint(.655,.669,.684),steel=tint(.486,.489,.493);
  const ink=tint(.133,.159,.207),blue=tint(.102,.349,.613),base=tint(.186,.236,.538);
  const red=tint(.803,.139,.184);
  for(const it of porchFittings){
    if(it.kind==="guard")continue;
    const {x,y,h}=it;
    const front=it.kind==="portal",s=Math.sign(x);
    const P=(u,d,z)=>[front||it.wall?foyerPoint(x-u,y+d):foyerPoint(x+s*d,y+s*u),ground+porch.level+z];
    const face=(a,b,l,t,d,c)=>m.quad([P(a,d,l),P(b,d,l),P(b,d,t),P(a,d,t)],null,c);
    function box(w,d,l,t,c,u=0){
      const a=u-w/2,b=u+w/2;
      face(a,b,l,t,d/2,c);face(a,b,l,t,-d/2,grey);
      for(const i of [a,b])m.quad([P(i,d/2,l),P(i,-d/2,l),P(i,-d/2,t),P(i,d/2,t)],null,steel);
      m.quad([P(a,d/2,t),P(b,d/2,t),P(b,-d/2,t),P(a,-d/2,t)],[0,0,1],grey);
    }
    const line=(a,b,l,t,w,d,c)=>{
      if(a===l && b===t)return;
      const k=w*.5/Math.hypot(a-l,b-t),U=(b-t)*k,V=(l-a)*k;
      m.quad([P(a+U,d,b+V),P(l+U,d,t+V),P(l-U,d,t-V),P(a-U,d,b-V)],null,c);
    };
    const circle=(x,y,r,w,d,c,n=16)=>{
      const pos=(k,u)=>P(x+u*Math.cos(k*2*pi/n),d,y+u*Math.sin(k*2*pi/n));
      if(w===0){
        // Pair the fan triangles, leaving no pinhole at the centre.
        for(let j=1;j<n-2;j+=2)m.quad([pos(0,r),pos(j,r),pos(j+1,r),pos(j+2,r)],null,c);
        return;
      }
      for(let j=0;j<n;j++)m.quad([pos(j,r),pos(j+1,r),pos(j+1,r-w),pos(j,r-w)],null,c);
    };
    function bike(u,v,d,z,c){
      const at=(a,b,l,t,w)=>line(u+a*z,v+b*z,u+l*z,v+t*z,w*z,d,c);
      for(const k of [-.267,.267])circle(u+k*z,v,.17*z,.036*z,d,c,z<.14?10:12);
      at(-.267,0,-.094,.235,.035);
      at(-.094,.235,.004,0,.035);at(-.267,0,.004,0,.035);
      at(.004,0,.156,.223,.035);at(-.09,.235,.151,.223,.035);
      at(.117,.351,.267,0,.035);at(.10,.34,.222,.34,.032);
      at(-.145,.307,-.045,.307,.038);at(-.106,.313,-.094,.235,.035);
    }
    if(front){
      box(.571,.368,0,.13,ink);
      box(.506,.286,.13,.171,steel);
      for(const j of [-1,1])box(.029,.028,.112,h,white,j*.248);
      box(.472,.019,.685,h-.007,white);
      circle(0,.929,.119,.026,.011,red,22);
      bike(0,.908,.013,.168,steel);
      for(const [j,code] of legend.entries())for(const path of code.split(" ")){
        const at=k=>[(j-3)*.057+(+path[k]-5)*.0048,.733+(9-path[k+1])*.00468];
        for(let i=2;i<path.length;i+=2)line(...at(i-2),...at(i),.0045,.012,ink);
      }
    }else if(it.kind==="cycle"){
      box(.306,.494,0,.067,grey);
      box(.186,.276,.062,.113,steel);
      box(.036,.035,.081,.72,ink);
      box(.389,.022,.67,h,white);
      face(-.178,.178,.687,h-.017,.012,red);
      face(-.148,.148,.717,h-.047,.013,white);
      bike(0,.841,.015,.247,ink);
      line(-.162,1.032,.161,.697,.032,.017,red);
    }else{
      const rows=[[0,.191],[.037,.19],[.149,.15],[.152,.129],[.184,.12]];
      const at=([z,r],i)=>P(1.08*r*Math.cos(pi*i/6),r*.96*Math.sin(pi*i/6),z);
      for(let j=1;j<rows.length;j++)for(let i=0;i<12;i++){
        const a=rows[j-1],b=rows[j];
        m.quad([at(a,i),at(a,i+1),at(b,i+1),at(b,i)],null,j<3?base:j===3?blue:grey);
      }
      box(.228,.087,.157,h-.036,white);box(.172,.077,h-.04,h,grey);
      // Rounded handle, white body, narrow rule and two lines of letters.
      face(-.073,.073,1.014,1.038,.045,steel);
      face(-.053,.053,1.014,1.026,.046,ink);
      face(-.1,.1,.205,1.002,.046,blue);
      face(-.094,.094,.211,.996,.047,white);
      circle(0,.889,.081,0,.048,blue,20);
      bike(-.021,.864,.049,.109,white);
      circle(.027,.944,.011,0,.049,white,8);
      line(.024,.927,.031,.879,.014,.049,white);
      line(.03,.883,.004,.836,.011,.049,white);
      line(.029,.884,.057,.853,.01,.049,white);
      line(.023,.919,-.007,.901,.009,.049,white);
      face(-.096,.096,.718,.794,.048,blue);
      function lettering(strokes,x,y,sx,sy,w,d,c){
        for(const path of strokes.split(" ")){
          const pt=k=>[x+sx*(+path[k]-4.5),y-sy*path[k+1]];
          for(let i=2;i<path.length;i+=2)line(...pt(i-2),...pt(i),w,d,c);
        }
      }
      for(const [i,col] of [rightColumn,leftColumn].entries())
        for(const [j,code] of col.entries())
          lettering(code,i?-.032:.033,.694-.055*j,.00432,.00495,.0061,.049,blue);
      for(const [k,str] of ["PLEASE DISMOUNT","FROM YOUR BICYCLE"].entries()){
        const pitch=.179/str.length;
        for(let j=0;j<str.length;j++)if(str[j]!==" ")
          lettering(capitals[str[j]],(j-(str.length-1)/2)*pitch,.782-k*.031,pitch*.076,.00218,.00194,.05,white);
      }
    }
  }
}
