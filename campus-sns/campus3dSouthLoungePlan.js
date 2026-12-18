// S7, 1F. University access guide, a63cd27ccca985e59f48b18043e8ca09.png.
// Four lime seats curve around the small void. The lower orange one is
// cropped: its four-way split is an inference. Three teal backs are visible.
// Keep the direct line from the entrance to the west side of the lift core.
export const s7Island=[[-1.061,-161.657],[-1.058,-159.447]];
export const s7Teal=[[2.391,-159.844],[2.391,-159.247],[2.391,-158.65]];
export const s7Table=[.954,-159.246];
export const s7AED=[-1.114,-155.817];
export const padSide=.69;
const pi=Math.PI;

export function loungeItems(f,ll){
  const square=(x,y,w,d,yaw)=>{
    const a=Math.cos(yaw),b=Math.sin(yaw);
    return [[-w,-d],[w,-d],[w,d],[-w,d]].map(([u,v])=>ll(x+(a*u-b*v)*.5,y+(b*u+a*v)*.5));
  };
  const items=[];
  for(const it of f.items){
    if(it.kind==="lounge"||it.kind==="table")continue;
    if(it.kind==="red"||it.kind==="white"&&it.z1===.9){
      items.push({...it,coords:square(...s7AED,.42,.41,0)});
    }else items.push(it);
  }
  for(let i=0;i<2;i++)for(let j=0;j<4;j++){
    const [x,y]=s7Island[i],a=j*pi*.5;
    const c=(padSide+.009)*.5;
    const s=x+c*(Math.sin(a)-Math.cos(a)),t=y-c*(Math.cos(a)+Math.sin(a));
    items.push({kind:"lounge",southLobby:i?"lime":"apricot",style:"southPad",z0:0,z1:.412,
      coords:square(s,t,padSide,padSide,a),loungePose:[s,t,a]});
  }
  for(const [x,y] of s7Teal){
    items.push({kind:"chair",southLobby:"caster",style:"southCaster",z0:0,z1:.775,
      coords:square(x,y,.516,.533,pi/2),loungePose:[x,y,pi/2]});
  }
  items.push({kind:"table",southLobby:"pedestal",z0:0,z1:.703,loungePose:[...s7Table,0],
    coords:Array.from({length:16},(_,i)=>ll(s7Table[0]+.489*Math.cos(i*pi/8),s7Table[1]+.489*Math.sin(i*pi/8)))});
  return items;
}
