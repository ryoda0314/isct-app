import { shadeRaster } from "./campus3dShadeRaster.js";

const raster=shadeRaster((version,atlas)=>{
  self.postMessage({version,atlas},atlas ? [atlas.data.buffer] : []);
});

self.onmessage=({data})=>{
  try {
    if(data.frame)raster.setFrame(data.frame,data.scene);
    else if(data.clear)raster.clear();
    else {
      const image=raster.tile(data.url);
      self.postMessage({id:data.id,image},image ? [image.data.buffer] : []);
    }
  } catch(error) {
    self.postMessage({error:error?.message || "shade raster unavailable"});
  }
};
