// The same row has different numbers at the two ends. The four legends
// are grouped by sightline, not alphabetical. Layout follows 55, 90,
// 237, 274, 290 and 307-366 s in the store walk.
import { paint, rotateFrom } from "./campus3dTokyuIllustration.js";

const panels = {
  1:["衣料洗剤","化粧品・サニタリー","ペーパー","ハミガキ・ハブラシ"],
  2:["米菓","スナック","キャンディ","ビスケット"],
  3:["ペットフード","ビスケット","キッチン雑貨","スナック"],
  4:["ジャム・はちみつ","パン","チョコレート","和菓子"],
  5:["しょうゆ・つゆ","のり・ふりかけ","だし・酢","削り節・椎茸・ごま"],
  6:["砂糖・塩","みそ","製菓材料","粉・油"],
  7:["シリアル","カレー・シチュー","スープ","香辛料"],
  8:["コーヒー・紅茶","袋麺","緑茶","カップ麺"],
  9:["日本酒・焼酎","ワイン","洋酒","ドライフルーツ"],
  10:["ドライフルーツ","ワイン","洋酒","日本酒・焼酎"],
  11:["カップ麺","緑茶","袋麺","コーヒー・紅茶"],
  12:["ソース・たれ","パスタ・パスタソース","香辛料","スープ"],
  13:["中華材料","マヨネーズ・ドレッシング","粉・油","缶詰"],
  14:["削り節・椎茸・ごま","しょうゆ・つゆ","のり・ふりかけ","だし・酢"]
};
const reverse={
  5:["削り節・椎茸・ごま","乾麺","のり・ふりかけ","しょうゆ・つゆ"],
  6:["みそ","砂糖・塩","中華材料","粉・油"],
  7:["ソース・たれ","パスタ・パスタソース","香辛料","スープ"],
  13:["砂糖・塩","粉・油","缶詰","中華材料"]
};
const charcoal="#312d30", white="#fffff2", brass="#d6c59a", blue="#373662";
function aisle(m,key) {
  const n=+key;
  // Two fine wires, a brass frame with a raised blue number blade and
  // separate charcoal inserts, printed on each side of the panel.
  for(const x of [-.351,.351]){
    m.turned(x,0,[[.336,.002],[.718,.002]],"#9f9f99",5);
    m.box(x,0,.709,.032,.037,.009,charcoal);
  }
  m.box(0,0,.006,1.028,.024,.334,brass);
  const centered=n<5||n===8||n===9;
  for(let j=0;j<2;j++){
    const start=m.v.length;
    const flip= j===1;
    const [a,b,c,d]=panels[key];
    const legends=flip?reverse[key]||[d,c,b,a]:panels[key];
    const shift=centered?0:(flip?-.055:.055);
    for(let i=0;i<4;i++){
      const x=(i%2?1:-1)*(centered?.287:.237)-shift;
      const z=i<2?.18:.036;
      const legend=legends[i];
      m.box(x,-.015,z,.453,.014,.132,charcoal);
      if(m.detail || legend.length<=5) {
        m.text(legend,x,-.024,z+.037,.395,.063,white,0);
      } else {
        // A single ink stroke at distances where this line is subpixel.
        m.box(x,-.024,z+.057,.333,.003,.015,"#ddd3bf");
      }
    }
    const x=centered?0:(flip?-.462:.462);
    m.box(x,-.018,0,.114,.019,.346,blue);
    m.text(key,x,-.03,.17,n>=10?.097:.078,.132,white,0);
    if(!centered) {
      const t=flip?-1:1;
      paint(m,-.031,x,.081).polygon([[-.024*t,-.045],[-.024*t,.045],[.029*t,0]],white);
    }
    if(flip)rotateFrom(m,start,Math.PI);
  }
}

function projecting(m,label){
  m.box(0,0,.011,.137,.012,.596,"#383436");
  const lh=Math.min(.091,.54/label.length);
  for(const dir of [0,Math.PI]){
    const start=m.v.length;
    const z=.3+(label.length-1)*lh*.5;
    for (const [i,ch] of [...label].entries()){
      m.text(ch,0,-.008,z-i*lh-.031,.111,lh*.74,white,0);
    }
    rotateFrom(m,start,dir);
  }
}
function frozenPanel(m){
  m.box(0,0,0,.627,.016,.426,"#2e2a29");
  for(const side of [0,Math.PI]){
    const first=m.v.length;
    m.text("冷凍食品",0,-.012,.137,.512,.108,white,0);
    rotateFrom(m,first,side);
  }
  m.tube([[.294,0,.018],[.294,0,.513],[.303,0,.533],[.371,0,.533]],.014,"#434448");
}
const tabs={
  kelp:"のり", dressing:"ドレッシング", canned:"缶詰", fruitTin:"果物缶",
  stock:"だし", sauce:"しょうゆ・つゆ", spice:"香辛料", china:"中華ソース", salt:"砂糖・塩",
  miso:"みそ", oil:"油", curry:"カレー・シチュー", ketchup:"ソース・ケチャップ",
  pasta:"パスタ", tea:"緑茶", coffee:"コーヒー", soup:"スープ", cup:"カップ麺",
  ramen:"袋麺", rice:"米", detergent:"台所洗剤", wrap:"ラップ・ホイル", cat:"ペット用品",
  toiletries:"洗面用品", cleaner:"住居用洗剤", chocolate:"チョコレート", snack:"スナック", wine:"ワイン",
  spirits:"洋酒", shochu:"焼酎", sake:"日本酒", baby:"ベビーフード", brush:"ハブラシ"
};
const table=(keys,prefix,size,fn)=>Object.fromEntries(Object.keys(keys)
  .map(k=>[prefix+k,{size,draw:m=>fn(m,k)}]));
export const wayfindingModels={
  ...table(panels,"aisle",[1.03,.061,.719],aisle),
  ...table(tabs,"tab_",[.139,.016,.61],(m,k)=>projecting(m,tabs[k])),
  frozenPanel:{size:[.627,.027,.543],draw:frozenPanel}
};
