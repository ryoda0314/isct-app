// Magazine jacket studies for the library, all drawn from paths and ink.
// Unreadable titles are represented by rules, without assigning real names
// or issue numbers to movable copies.
export const JACKETS="libraryJackets";
const cols=8,rows=6,w=96,h=128;

export function jacket(M,g,x,y,z,width,height,id,lean=.21){
  if(!M.finishes)return;
  const k=id%(cols*rows),u=(k%cols)*w,v=Math.floor(k/cols)*h;
  if(!M.finishes.has(JACKETS))M.finishes.set(JACKETS,[]);
  const a=x-width/2,b=x+width/2,c=z+height,d=y+lean*height;
  M.finishes.get(JACKETS).push({
    face:[[a,y,z],[b,y,z],[b,d,c],[a,d,c]].map(g.pt),
    normal:g.world([0,-1,lean]),highlight:[0,0,0,0],
    uvRect:[(u+3)/768,(v+3)/768,(u+w-3)/768,(v+h-3)/768],
  });
}

const papers=["#ddd9d1","#ecede8","#dcdad9","#eaddd2","#ede6d1","#e3e6dc","#e6e1d5"];
const ink=["#ae4433","#215779","#838777","#bf8a29","#554140","#4d7b83","#744f5a",
  "#404f63","#cf853f","#374461","#7c8173","#947861","#7c4347"];
function design(ctx,i){
  const cream=papers[i%7],blue="#303543",a=ink[(i*7+3)%13],b=ink[(i*i+7)%13];
  const bg=i%6===1?a:i%7===6?blue:cream;
  const text=bg===cream?blue:cream;
  const rect=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h);};
  const shape=(points,c)=>{
    ctx.beginPath();
    for(const [i,p] of points.entries())i?ctx.lineTo(...p):ctx.moveTo(...p);
    ctx.closePath();ctx.fillStyle=c;ctx.fill();
  };
  const orb=(x,y,r,c)=>{
    ctx.fillStyle=c;ctx.beginPath();ctx.arc(x,y,r,0,2*Math.PI);ctx.fill();
  };
  const lines=(x,y,len,rows,color)=>{
    for(let n=0;n<rows;n++){
      rect(x,y+n*2.8,len-(i*n+7)%9,1,color);
      rect(x,y+n*2.8,1,1,color);
    }
  };
  rect(0,0,w,h,bg);
  ctx.save();ctx.beginPath();ctx.rect(3,2,90,124);ctx.clip();
  const key=i%8;
  if(key===0 || key===5) {
    // Facades and sections.
    rect(3,22,90,87,b);
    const a0=key?34:62;
    shape([[0,57],[a0,31],[a0,113],[0,113]],cream);
    shape([[a0,31],[95,49],[95,113],[a0,113]],blue);
    for(let k=0;k<7;k++){
      const y=38+10*k;
      shape([[4,y+21-.9*k],[a0-3,y],[a0-3,y+6],[4,y+27-.9*k]],a);
      shape([[a0+3,y],[95,y+17],[95,y+20],[a0+3,y+3]],b);
    }
  } else if(key===1 || key===3){
    // Orbital diagrams and radial sections.
    rect(10,27,76,77,a);
    orb(48,65,32,blue);
    for(let j=0;j<12;j++) {
      const q=j*.524+i;
      const x=48+Math.cos(q)*(19+i%11),y=65+Math.sin(q)*(20+i%9);
      orb(x,y,2+((i+j)*7)%7,j%2?b:cream);
    }
    orb(48,65,16,cream);
    orb(44,64,12,b);
  } else if(key===2 || key===6) {
    // Successive hills, then a thin reversed skyline.
    rect(0,23,96,81,a);
    orb(21+i%54,54,18,cream);
    for(let j=0;j<4;j++){
      const points=[[0,104]];
      for(let k=0;k<=12;k++)points.push([8*k,68+j*8+Math.sin(k*.79+i+j)*10]);
      shape([...points,[96,104]],[blue,b,cream,blue][j]);
    }
    for(let k=0;k<7;k++)rect(31+6*k,83+i*k%11,1.5,20-i*k%11,cream);
  } else {
    rect(8,26,80,76,cream);
    for(let k=0;k<9;k++){
      const x=10+(k%3)*26,y=28+24*Math.floor(k/3);
      rect(x,y,24,21,[blue,b,a][(i+k)%3]);
      orb(x+7,y+8,5,cream);
      rect(x+13,y+10,5,8,blue);
    }
    rect(8,79,80,23,a);lines(13,86,57,3,cream);
  }
  if(i%4===0)rect(3,2,91,22,blue);
  const mast=i%4===0?cream:text;
  for(let j=0;j<5+i%3;j++){
    const x=7+j*10;
    rect(x,7,8,2,mast);rect(x,11,8,1,mast);
    rect(x+1,6,1.5,11,mast);rect(x+6,7,1.5,10,mast);
    if((i+j)%2)rect(x,15,8,2,mast);
  }
  rect(6,19,67,1,mast);
  if(i%2)rect(77,7,11,11,b);
  lines(7,109,49,5,text);
  lines(60,109,28,3,text);
  rect(3,2,2,124,"#22171338");
  rect(90,2,3,124,"#fff9e34a");
  ctx.restore();
}

export async function jacketPixels(lite){
  const size=lite?384:768;
  const c=document.createElement("canvas");
  c.width=c.height=size;
  const ctx=c.getContext("2d",{willReadFrequently:true});
  ctx.scale(size/768,size/768);
  for(let i=0;i<cols*rows;i++){
    ctx.save();ctx.translate((i%cols)*w,Math.floor(i/cols)*h);
    design(ctx,i);ctx.restore();
  }
  return {size,data:ctx.getImageData(0,0,size,size).data};
}
