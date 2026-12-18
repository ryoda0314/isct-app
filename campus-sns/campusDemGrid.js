// Display DEM tiles above the source zoom. The padded patch contains
// the neighbouring texels on all four sides. Reading it once keeps the
// interpolation bit-identical to Dem._bilinear, including NaN edges.
export function oversampleTile(x,y,factor,px) {
  const width=256/factor+2;
  const x0=x*256/factor-1,y0=y*256/factor-1;
  const grid=new Float32Array(width*width);
  for(let i=0;i<width;i++)for(let j=0;j<width;j++)grid[i*width+j]=px(x0+j,y0+i);
  const index=new Uint16Array(256),fraction=new Float64Array(256);
  for(let j=0;j<256;j++){
    const p=(j+.5)/factor+.5;
    index[j]=Math.floor(p);
    fraction[j]=p-index[j];
  }
  const result=new Float32Array(256*256);
  for(let i=0;i<256;i++){
    const start=index[i]*width,fy=fraction[i];
    for(let j=0;j<256;j++){
      const k=start+index[j],fx=fraction[j];
      const a=grid[k]*(1-fx)+grid[k+1]*fx;
      const b=grid[k+width]*(1-fx)+grid[k+width+1]*fx;
      result[i*256+j]=a*(1-fy)+b*fy;
    }
  }
  return result;
}

// xs increase eastward, ys decrease southward. Restrict each operation
// to its own known extent; keep the original layer order at every pixel.
// Use doubles until the end of the row, as in the former per-pixel loop.
export function burnTileRows(vals,xs,ys,slopes) {
  const spans=[];
  for(const layer of slopes){
    const [west,south,east,north]=layer.box;
    let first=0,last=255;
    while(first<=last && xs[first]<west)first++;
    while(last>=first && xs[last]>east)last--;
    if(first<=last)spans.push({layer,first,last,south,north});
  }
  const row=new Float64Array(256);
  for(let i=0;i<256;i++){
    const y=ys[i];
    let dirty=false;
    for(const {layer,first,last,south,north} of spans){
      if(y<south || y>north)continue;
      if(!dirty){
        row.set(vals.subarray(i*256,i*256+256));
        dirty=true;
      }
      for(let j=first;j<=last;j++)row[j]=layer.burn(xs[j],y,row[j]);
    }
    if(dirty)vals.set(row,i*256);
  }
  return vals;
}
