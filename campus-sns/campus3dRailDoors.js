// Tokyu rolling stock department, SUBWAY 3020 series, pp.28–29.
// https://www.jametro.or.jp/upload/subway/ePpUUEBDbpWS.pdf#page=30
// A nominal 20 m includes the coupling gap. The longer cab extends
// outwards while the passenger door centres keep the same 4.82 m pitch.
export const MID_HALF=19.50/2, CAB_REACH=20.07-MID_HALF;
export const carPitch=L=>L>=19 ? 20 : L+.8;
const longDoors=[-7.23,-2.41,2.41,7.23], shortDoors=[-5.6,0,5.6];
export const doorOffsets=length=>length>=19 ? longDoors : shortDoors;
export const trainLength=(cars,L)=>(cars-1)*carPitch(L)+(L>=19 ? 2*CAB_REACH : L);

// Signed distance (route s increasing) from the nearest moving door.
// Works from either direction, including a short train on a long island.
export function doorDistance(t, s) {
  const L=t.carLen, pitch=carPitch(L);
  const car=(s-t.s)/pitch+(t.cars-1)/2;
  const i=Math.round(car);
  if(i<0||i>=t.cars)return Infinity;
  const x=(car-i)*pitch;
  // Car 3 of an outbound reserved service is third from the trailing
  // (Oimachi) end. Only its rear-most doorway is used here.
  if(t.reserved && i===2)return x-longDoors[0];
  let err=Infinity;
  for(const d of doorOffsets(L))if(Math.abs(x-d)<Math.abs(err))err=x-d;
  return err;
}

function polyline(coords,xy) {
  const p=coords.map(xy),cum=[0];
  for(let i=1;i<p.length;i++)cum.push(cum[i-1]+Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]));
  return {
    at(s){
      const i=cum.findIndex(c=>c>=s);
      if(i<1)return null;
      const f=(s-cum[i-1])/(cum[i]-cum[i-1]);
      return p[i-1].map((v,k)=>v+f*(p[i][k]-v));
    },
    project([x,y]){
      let best=Infinity,dist=0;
      for(let i=1;i<p.length;i++){
        const [a,b]=p[i-1],dx=p[i][0]-a,dy=p[i][1]-b;
        const f=Math.min(1,Math.max(0,((x-a)*dx+(y-b)*dy)/(dx*dx+dy*dy || 1)));
        const d=(a+dx*f-x)**2+(b+dy*f-y)**2;
        if(d<best){best=d;dist=cum[i-1]+f*(cum[i]-cum[i-1]);}
      }
      return dist;
    }
  };
}

// The outer edge and the centre line of the curve have different lengths.
// The station diagram shows 32 regular positions on the outer tracks,
// 28 on the inner tracks. A local uses the 20 closest to the exit.
// Fit the original plans only; preserve manually revised barriers.
export function fittedBarrier(w,features,xy) {
  if(w.kind!=="psd" || !/^stntrk-[1-4]$/.test(w.track))return w;
  const mg=w.track==="stntrk-1" || w.track==="stntrk-4";
  if(w.style!==(mg?"mg":"om") || w.doors?.length!==(mg?32:29) ||
      Math.abs(w.doors[0][0]-2.85)>.021 || Math.abs(w.doors.at(-1)[1]-(mg?165.4:144.4))>.23)return w;
  const track=features?.find(t=>t.id===w.track && t.type==="track");
  if(!track?.stop?.at || track.stop.name!=="大岡山")return w;
  const line=polyline(track.coords,xy),wall=polyline(w.coords,xy);
  const stop=line.project(xy(track.stop.at)), offsets=doorOffsets(20);
  const doors=[],cars=mg?8:7;
  for(let i=0;i<cars*4;i++){
    const s=stop-CAB_REACH-(cars-1-Math.floor(i/4))*carPitch(20)+offsets[i%4];
    const c=line.at(s);
    if(!c)return w;
    const center=wall.project(c);
    if(!wall.at(center-1)||!wall.at(center+1) || (i>0 && center-doors[i-1][1]<3.3))return w;
    doors.push([center-1,center+1]);
  }
  return {...w,doors};
}
