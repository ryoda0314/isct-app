import sharp from "sharp";
import {fileURLToPath} from "node:url";
import {resolve} from "node:path";
// Overlay measurements, in pixels from the upper left of the uploaded
// 1108 x 1477 photograph. The lamp observations are from estimate-pendants.
// No masking or image processing is needed in the application.
const observed=[
  [679,551,125,74,622],[602,623,117,68,690],[533,690,109,65,753],
  [470,749,102,62,810],[414,801,94,57,859]];
const root=fileURLToPath(new URL("../../../out/ookayama-study/",import.meta.url));
for(const name of process.argv.slice(2)){
  if(!/^axh[a-zA-Z0-9-]+$/.test(name))throw new Error("Specify a local render name, without extension");
  const {data,info:{width:w,height:h}}=await sharp(resolve(root,name+".png")).removeAlpha().raw()
    .toBuffer({resolveWithObject:true});
  if(w!==1108 || h!==1477)throw Error(name);
  const px=(x,y)=>{const i=3*(x+w*y);return [data[i],data[i+1],data[i+2]]};
  const summaries=[];
  for(const [k,[X,Y,,W,Z]] of observed.entries()){
    // The spandrel is dark and the tilted camera makes adjacent lamps
    // overlap at the corners of a rectangular crop. Limit the width of
    // the pole search at either end and measure full width at the belly.
    let min=X,max=X,top=Z,base=Y;
    for(let y=Y-5;y<=Z+6;y++){
      const t=(y-Y)/(Z-Y);
      const box=Math.round(W*(t<.13?.39:t<.71?.572:.31));
      for(let x=X-box;x<=X+box;x++){
        const [r,g,b]=px(x,y);
        if(r>152 && r-b>47 && g>130){
          if(t>.25 && t<.69){
            min=Math.min(min,x);max=Math.max(max,x);
          }
          top=Math.min(top,y);base=Math.max(base,y);
        }
      }
    }
    const center=(min+max)/2;
    if(max-min<.53*W)throw Error("No glass "+k);
    // Count the lower frame separately from the visible glass. Follow
    // the dark bronze below the illuminated pole, then stop on plaster.
    const ys=[];
    for(let x=Math.round(center)-4;x<=Math.round(center)+4;x++){
      // Skip anti-aliased pixels in the transition from glass to
      // metal. A point of the background tree may be below the last
      // globe, but it is greener and outside this short search span.
      let edge;
      for(let j=base-1;j<=base+8;j++){
        const [r,g,b]=px(x,j);
        if(r<=78 && g<70 && r-g>=4 && g-b>=4)edge=j;
      }
      if(edge!==undefined)ys.push(edge);
    }
    if(ys.length<4)throw Error("Too little metal at the pole of "+(k+1));
    const lower=ys.sort((a,b)=>a-b)[Math.floor(ys.length/2)];
    summaries.push([k+1,center,center-X,top,base,lower,lower-Z]);
  }
  console.log(name,"index, x on glass, delta x, top and bottom of glass, estimated bronze underside, delta y");
  console.log(summaries.map(q=>q.join(" ")).join("\n"));
  console.log("sample in the key block",px(646,347));
}
