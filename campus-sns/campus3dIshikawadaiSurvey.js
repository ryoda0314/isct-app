// Distinguish the surveyed baseline from subsequent editor changes. Names and
// transient loader fields do not affect geometry.
export const featureKey=f=>{
  const text=JSON.stringify(f,(k,v)=>{
    if(k==="name"||k==="id"||k==="pavingBearing"||k[0]==="_")return;
    if(!v || Array.isArray(v) || typeof v!=="object")return v;
    const rec={};
    for(const name of Object.keys(v).sort())rec[name]=v[name];
    return rec;
  });
  let key=0;
  for(let i=0;i<text.length;i++)key=(Math.imul(key,31)+text.charCodeAt(i))|0;
  return key;
};
