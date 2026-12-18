// The landing directories in IMG_1077, 652.20, 813.77 and 816.77 s.
// Vector artwork in sign coordinates. Project our measured furniture
// rows onto the simplified diagram instead of counting the pictograms.
import { windowRows, workstations, pentagon } from "./campus3dLibraryWindowRows.js";

export const directoryCards={
  directoryKey:[1220,1152,698,766],
  directory3:[1220,0,698,1146],
  directory2:[609,1220,604,698],
  directory1:[0,1220,604,698],
};
const ink="#333437",slate="#737574",light="#adb0ae",red="#b44036";
const sheet="#fbfaf6",navy="#294f80";
function text(g,s,x,y,size,align="left",color=ink,weight=500){
  g.fillStyle=color;g.textAlign=align;
  g.font=weight+" "+size+"px Arial, 'Yu Gothic', 'Hiragino Kaku Gothic ProN', Meiryo, sans-serif";
  g.fillText(s,x,y);
}
function line(g,p,w=1.8,color=slate,close=false){
  g.beginPath();
  p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));
  if(close)g.closePath();
  if(w) {g.strokeStyle=color;g.lineWidth=w;g.stroke();}
  else {g.fillStyle=color;g.fill();}
}
function disc(g,x,y,r,fill){
  g.beginPath();g.arc(x,y,r,0,2*Math.PI);
  if(fill){g.fillStyle=fill;g.fill();}
  else {g.strokeStyle=slate;g.lineWidth=1.35;g.stroke();}
}
function person(g,x,y,r,female) {
  const col=female?red:navy;
  disc(g,x,y-1.63*r,.323*r,col);
  line(g,[[x,y-.99*r],[x,y+1.849*r]],.407*r,col);
  if(female)line(g,[[x-.286*r,y-1.06*r],[x+.286*r,y-1.06*r],[x+.68*r,y+.649*r],[x-.68*r,y+.649*r]],0,col);
  else line(g,[[x,y-1.044*r],[x,y+.42*r]],1.066*r,col);
}

function key(g){
  const levels=[
    [33,"3F","Study Space, Group Study Rooms","学習スペース、グループ研究室"],
    [166,"2F","Study Space","学習スペース"],
    [293,"1F","Staff Office, Meeting Room, Book Return","事務室、会議室、ブックポスト（図書返却口）"],
    [428,"B1F","Entrance, Counter, Reading Room","入館ゲート、カウンター、閲覧スペース"],
    [625,"B2F","Reading Room","閲覧スペース"],
  ];
  for(const [i,[v,f,en,jp]] of levels.entries()) {
    line(g,[[34,v],[663,v]],1.8,ink);
    text(g,f,32,v+53,47);
    text(g,en,34,v+85,22);
    text(g,jp,34,v+(i===3?143:114),20);
    if(i===0 || i===1)person(g,110,v+34,8,i===0);
    if(i===3 || i===4) {
      person(g,144,v+34,8,false);person(g,167,v+34,8,true);
    }
  }
  text(g,"Newspapers, Periodicals, Book Salon",34,541,22);
  text(g,"新聞、雑誌、ブックサロン",34,597,20);
}

function outline(g,floor){
  const upper=floor===3;
  const p=([t,b])=>[553+b*24.1,98+t*24.1];
  const plan=(a,w=1.79,c=slate,close=false)=>line(g,a.map(p),w,c,close);
  const at=(pt,s,size=15,c=ink)=>text(g,s,...p(pt),size,"center",c);
  const circle=(t,b,r)=>disc(g,...p([t,b]),r);
  const label=(t,b,en,ja)=>{
    at([t,b],en,11.17);at([t+.686,b],ja,10.76);
  };
  const row=windowRows[floor+"f"];
  plan([[0,0],[38,-18.13],[38,0]],2.36,slate,true);
  plan([[2.851,-.58],[37.761,-17.257]]);
  plan([[2.851,-.58],[37.741,-.58]]);
  for(const [u] of row[0])circle(u*.9025+.353,-u*.4306+.796,5.06);
  for(const [u] of row[1])circle(u,-1,5.06);
  if(upper)label(11.304,-2.612,"Study Space","学習スペース");
  if(upper) {
    plan([[13.126,-4.501],[13.126,-2.797],[16.114,-2.797],[16.114,-4.501]],1.7,slate,true);
    for(const u of [-2.438,-4.844])for(const v of [13.61,14.62,15.621])circle(v,u,5.67);
    for(const v of [12.785,16.465])circle(v,-3.63,5.67);
    const side=t=>2.811-.4771*t;
    for(const t of [19.132,22.161,25.317,28.767]) {
      plan([[t,side(t)],[t,-2.467]]);
      if(t<28.76)plan([[t,-2.467],[t+(t===25.317?2.183:1.963),-2.467]]);
    }
    plan([[19.132,side(19.132)],[25.628,side(25.628)]]);
    plan([[26.684,side(26.684)],[28.767,side(28.767)]]);
    plan([[25.317,-5.406],[28.767,-6.115]]);
    for(const [i,t,b] of [[1,20.19,-4.466],[2,23.37,-5.268],[3,26.591,-4.177],[4,26.591,-7.879]]) {
      at([t,b],"Group Study",11.66);
      at([t+.59,b],"Room "+i,13.23);
      at([t+1.412,b],"グループ研究室"+i,i<3?12.41:9.25);
    }
  } else {
    // On 2F the printed panel is only seen obliquely. The table outlines
    // below match the working plan, including the crooked row and bench.
    for(const [u,v,yaw] of workstations) {
      const a=yaw*Math.PI/180,c=Math.cos(a),s=Math.sin(a);
      plan(pentagon.map(([x,y])=>{
        const m=u+x*c-y*s,n=v+x*s+y*c;
        return [m*.90255+n*.43059,n*.90255-m*.43059];
      }),1.36,slate,true);
    }
    plan([[19.967,-3.08],[18.044,-3.08],[18.044,-4.6]],6.9,light);
    const [x0,y0]=p([16.14,-5.748]);
    line(g,[[x0-237,y0],[x0,y0]],1.48,slate);
    text(g,"Study Space",x0-143,y0-7,19,"center");
    text(g,"学習スペース",x0-143,y0+21,18,"center");
  }
  plan([[28.767,-10.91],[28.767,-2.43],[33.38,-2.43],[33.38,-13.022]],4.66,slate,true);
  plan([[28.819,-10.90],[28.819,-2.462],[30,-2.462],[30,-7.12],[29.61,-7.12],[29.61,-10.98]],0,"#cacbc7",true);
  const x=upper?-9.206:-7.921;
  plan([[33.38,x-.55],[33.38,x+.55]],5.88,sheet);
  person(g,...p([31.33,x]),7.412,upper);
  plan([[30,-2.458],[30,-6.29],[33.38,-6.29]],5.39);
  plan([[30.591,-5.40],[30.591,-3.81],[32.619,-3.81],[32.619,-5.4]],1.7,slate,true);
  at([31.88,-4.63],"EV",16.52);
  plan([[33.38,-5.321],[33.38,-4.13]],5.88,sheet);
  plan([[34.321,-5.965],[33.64,-5.594],[34.321,-5.223]],0,red);
  at([34.25,-3.768],"現在地",18.37,red);
  at([34.947,-4.37],"You are here",15,red);
  plan([[35.709,-12.897],[35.709,-5.178],[37.229,-5.178],[37.229,-12.897]],1.674,slate,true);
  for(let j=0;j<=18;j++){
    const b=-5.42-j*.309;
    plan([[35.726,b],[37.218,b]],.931,slate);
  }
  plan([[37.99,-17.97],[40.364,-16.733],[38,-15.94]]);
  circle(40.356,-16.71,16.37);
  const [x0,y]=p([37.361,-15.895]);
  g.fillStyle="#1b6240";g.fillRect(x0-11,y-11,22,22);
  line(g,[[x0-7,y+7],[x0-1,y-3],[x0+5,y-1],[x0+5,y+7]],3,sheet);
  disc(g,x0+1,y-6,2,sheet);
}

// Schematic lobby return around the lift. Same local metre coordinates
// as LibraryLobbyPlan. The office behind it is not a public corridor.
function foyer(g) {
  const onSheet=([t,b])=>[206-t*31,130+31*(b-12)];
  const path=(a,w=2,c=slate,close=false)=>line(g,a.map(onSheet),w,c,close);
  const box=(t,b,x,y)=>[[t,b],[x,b],[x,y],[t,y]];
  path([[-11.38,12.8],[-10.397,13.168],[-8.46,13.499],[-6.6,13.553],[-4.84,13.313],[-1.162,12.023],
    [1.548,18.804],[1.57,18.828],[4.37,24.365],[.4,24.365],[.4,24.067],[-11.39,24.067]],3.65,slate,true);
  path(box(-9.572,16.296,-4.133,19.884),0,"#c4c7c4",true);
  path(box(-8.212,17.65,-6.345,19.516),0,sheet,true);
  text(g,"EV",...onSheet([-7.28,18.72]),19,"center");
  path(box(.361,22.37,-9.43,23.795),2,slate,true);
  for(let i=1;i<35;i++){
    const t=.398-i*.255;
    path([[t,22.37],[t,23.78]],1.17);
  }
  path([[-4.13,16.547],[.873,16.547]]);
  path([[-4.13,16.824],[.997,16.824]]);
  path(box(-4.79,12.572,-4.252,13.063),1.9,ink,true);
  text(g,"Book Return",365,109,16,"center");
  text(g,"Entrance",...onSheet([-2.819,14.943]),19,"center");
  const [x,y]=onSheet([-6.314,19.931]);
  line(g,[[x,y],[x-6,y+13],[x+6,y+13]],0,red,true);
  text(g,"現在地",x-11,y+21,15,"right",red);
  text(g,"You are here",x-11,y+37,14,"right",red);
}

export function directoryArt(g) {
  for(const [name,[x,y,w,h]] of Object.entries(directoryCards)){
    g.save();g.translate(x,y);
    g.beginPath();g.rect(0,0,w,h);g.clip();
    g.fillStyle=sheet;g.fillRect(0,0,w,h);
    if(name==="directoryKey")key(g);
    else {
      const n=Number(name.slice(-1));
      if(n===2) {g.translate(99,0);g.scale(.609,.609);}
      const width=n===1?604:698;
      text(g,n+"F",29,57,43);
      line(g,[[31,78],[width-31,78]],1.6,ink);
      if(n===1)foyer(g);
      else outline(g,n);
    }
    g.restore();
  }
}
