// Generate only synthetic material samples. No image or map inputs.
// Run once after altering the grain equations, never on the request path.
import { mkdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import { fillGrain, grainNames, grainSize } from "../campus-sns/campus3dPromenadeGrain.js";

const folder=new URL("../public/map-3d/paving/openair/",import.meta.url);
await mkdir(folder,{recursive:true});
for(const name of grainNames) {
  const width=grainSize(name);
  const pixels=Buffer.alloc(4*width*width);
  fillGrain(name,pixels);
  const file=fileURLToPath(new URL(name+".png",folder));
  const info=await sharp(pixels,{raw:{width,height:width,channels:4}})
    .png({palette:true,colours:128,dither:0,compressionLevel:9,effort:5}).toFile(file);
  console.log(name,width,info.size);
}
