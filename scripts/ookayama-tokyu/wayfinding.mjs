import { market, placed, item } from "./frame.mjs";

export function wayfinding() {
  const out=[];
  // The sign in the household aisle at 274-276 s is perpendicular to
  // the aisle. Boards 5-7 and 10-14 are skewed. The near and far top
  // corners of #6 are (41.57,4.12,2.68) and (41.04,4.97,2.68).
  // #2 faces the checkout and is inferred from the other three.
  for(const [n,u,v,turn] of [
    [1,19.426,8.957,180],[2,19.426,11.355,180],
    [3,33.867,8.914,0],[4,33.911,11.384,0],
    [5,38.723,4.512,30],[6,41.379,4.532,30],[7,44.101,4.518,30],
    [8,46.93,7.906,90],[9,49.749,7.942,270],
    [10,49.688,12.994,210],[11,46.948,12.978,210],[12,44.184,13.026,210],
    [13,41.465,13.014,210],[14,38.871,13.046,210]
  ]) {
    out.push(item("market",placed(u,v,1.039,.061,turn),2.376,3.074,{style:"detail",stock:"aisle"+n}));
  }
  out.push(market("detail","frozenPanel",[36.479,13.527,36.512,14.031,"back"],2.368,1.996));
  // Vertical category tabs on the lip of each shelf. A tab takes up
  // only the depth of its shelf edge. Both sides can be read.
  const tab=(a,b,turn,category,top=1.88)=>out.push(
    item("market",placed(a,b,.134,.02,turn),top-.592,top,{style:"detail",stock:"tab_"+category}));
  for(const [u,v,category] of [
    [21.64,8.321,"brush"],[24.199,8.334,"toiletries"],[27.882,8.328,"cleaner"],
    [29.624,8.328,"detergent"],[31.18,8.328,"wrap"],[33.327,8.328,"cat"],
    [20.95,10.749,"snack"],[24.12,10.749,"chocolate"],[29.62,10.748,"chocolate"],
    [23.32,12.092,"snack"]
  ])tab(u,v,0,category);
  for(const [u,v,category] of [
    [39.368,11.572,"stock"],[39.362,8.772,"sauce"],[38.157,7.475,"kelp"],
    [40.599,5.93,"dressing"],[40.599,8.43,"fruitTin"],[40.599,10.82,"canned"],
    [42.018,8.91,"china"],[42.018,11.75,"miso"],[43.367,6.744,"soup"],
    [44.788,5.827,"spice"],[44.788,8.385,"ketchup"],[44.788,10.978,"curry"],
    [46.169,9.609,"coffee"],[46.169,11.946,"tea"],
    [47.655,9.396,"cup"],[47.655,11.664,"ramen"],
    [49.104,11.6,"wine"],[50.49,8.839,"spirits"],[50.49,10.894,"shochu"],
    [50.49,12.504,"sake"]
  ])tab(u,v,90,category);
  return out;
}
