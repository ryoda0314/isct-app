// For the separate offline plan only. The running map does not load
// the evidence index. Ranges refer to seconds within IMG_1077.MOV.
const movie=(title,note,range)=>[title,note,"IMG_1077　"+range+" 秒"];
const legacy=(title,note)=>[title,note,"3Dマップの既存配置。個別の映像照合は未了です。"];
export const zone={
  east2:movie("長い窓側","三角形の先端から階段側へ採番。白い斜材と黒い消火器ケースを目印に数え、机の端側に7脚を配置。","706.8–727.53"),
  west2:movie("テラス側の窓","先端から出口に向かう列。途中の柱で天板を分け、出口手前の区間を4脚としました。","727.53–745.2"),
  pentagon:movie("五角形の机","17卓。卓を逆向きの映像でも照合しました。椅子は1卓に2脚または3脚。隠れた側は推定を含みます。","714–741"),
  bench:movie("L字のベンチ","長辺と短辺を別々に選べます。人数や独立した椅子の数には換算していません。","720.63–722、732.93–734.47"),
  east3:movie("長い窓側","前後の映像で同一の椅子を照合。三角形の先端に1脚、その隣の斜材下は広く空いています。","787.57–808.4"),
  west3:movie("階段正面の窓","先端から階段へ向かう順に採番。階段正面の4脚に、曲がると見える柱脇の1脚を加えています。","768.8–789.13"),
  terminal:movie("教育用端末","机の両側に椅子を各8脚。パソコンは両側合わせて8台。見切れた側は既存配置も参照しています。","783.7–786.57、791.5–793.47"),
  studio:movie("ガラス張りの学習室","4室。室番号は照合用です。廊下から見える机、ボード、出入口を合わせ、椅子数は既存の配置を採用したため推定です。","775–786、793.47–802.7"),
  white:movie("先が細い白い机","両側に4脚ずつ、幅の広い端に2脚。細い端に椅子はありません。","249.7–256.7、365.77"),
  elbow:movie("L字の閲覧机","13組を柱と机の向きで識別。通常は長辺・短辺に各2脚、北東の長い1組は5脚です。","195–202、244–259、357–381、588–592"),
  atriumPair:movie("北東の4人席","平面図で小机に見える位置に、動画では幅約1.6mの天板があり、両側に2脚ずつを配置しました。","359.3–361.5"),
  square:movie("独立した小机","L字机の間にある小机。奥の椅子の向きは推定です。","195–202、244–259、359–379"),
  media:movie("視聴席","奥にハイバック2脚。視聴用の机では壁側に3脚、棚側に2脚。端末の数は2台です。","249、362–366"),
  northDesk:movie("北側のカウンター","東から順に11区画。長い8区画に各3脚、両端に各2脚、消火器の脇に1脚。踏み台と、その先の作業台の椅子は含みません。","278.6–293.4、305.5–314.5"),
  copy:movie("作業台の前","左右に1脚ずつ。中央を空けた状態です。","179.6–182.2"),
  high:movie("受付前","高い椅子2脚。受付の内側は別集計です。","184.33–188"),
  find:movie("検索端末","受付に近い机は端末4台で椅子2脚。可動ディスプレイ側は端末2台で椅子2脚。白いキャスターの位置を見比べました。","190.62–192、382–384、594–596"),
  south:movie("南側の閲覧席","壁側と通路側の2列。東から順に採番し、いちばん西の2卓は片側に2脚ずつとしました。","151.57–165.33"),
  pair:movie("東側の対面席","北から順に10卓。卓の中央に照明と透明板があり、南北それぞれ2脚。ゲートの近くは間隔が変わります。","203.4–224.67、227.43–243.6"),
  edge:movie("吹き抜け沿い","北から順に採番。長い区間を4席、入館ゲートを挟んだ南の短い区間を3席としました。","147.77–150.07、203.4–224.27、227.43–242.47"),
  wall:movie("西壁の閲覧席","南から順に採番。3席ずつ4区画。間に設備扉があり、いちばん奥の作業台前の2席は別集計です。","165.33–179.4"),
  service:movie("集密書架脇の机","洗面台のある角を曲がった壁際。木の机と奥の緑の台車の手前で、金属脚を確認できた椅子を1脚置きました。","293.36–294.5"),
  entryPC:movie("入口脇の端末","改札脇のくぼみに端末と椅子が2組。手前の可動スクリーンは座席数に含みません。","384.27、599–600.57"),
  files:movie("書架前の対面机","書架と平行な4卓。L字の机より奥の2列です。柱や利用者で隠れる席には既存の配置を使いました。","189.5、245.13、369.97–370.7"),
  old:legacy("その他の既存席","受付の内側や離れた書架脇など。元の座標を引き継いでいます。"),
  aisle:movie("雑誌書架沿い","6席分の対面机が10列。2列目の先で間隔が広がります。往復の映像で背の縁や金属脚の位置を確認し、見えない席は周囲から推定しました。","457.6–483.4、552.4–564"),
  screen:movie("仕切りのある小机","浅い天板3列。中央と両端の椅子は互い違いに配置。遠い列の間隔は推定です。","473–483.4、552.4–555"),
  end:movie("端の対面机","灰色の間仕切りの奥の2卓。見えている端部と既存の区画から、両側に各3席を仮置きしています。","455.8–458"),
  well:movie("吹き抜け下の机","南から正方形の机5卓。両側に各2席。柱と足元の電源コードを手掛かりに、天板下に入っている深さを見比べました。","563.17–568.4"),
  west:movie("西側のカウンター","北から2区画、設備扉を挟んで5区画。各3脚、合計21脚。背の外側は濃紺、内側は青色です。","423.8–439.9"),
  glass:movie("ガラス沿いの席","南から6区画。中央の区画はT字照明1本につき椅子2脚。短い両端と、柱や上着に隠れた部分は推定を含みます。","563.77–571.21"),
  north:movie("北側の机","斜めの通路に沿った一列。奥の端は上着で隠れ、位置に推定を含みます。","486.7–491.1、494–506"),
  private:movie("個人ブース","床材の境目を基準に、半透明の仕切りと机に沿って配置。","486.7–491.1"),
  booth:movie("独立したブース","見えない側は既存配置の向きと数を参照。","481–491.1"),
  remote:movie("書架の両端","通路の先は既存資料を補助に配置。各席を机に向けています。","486.7–506"),
  refresh:movie("リフレッシュルーム","独立した6卓に各4脚。白、赤、水色などが混じり、一部の座面色は推定です。","509.87–522.71"),
  refreshBar:movie("休憩室の丸い椅子","カウンターごとに区切りました。奥の壁沿いには1脚分の空きを残した復元案です。","508.53、513.7、516.7、519–522"),
  lecture:movie("レクチャースペース","青い椅子を2脚または3脚ずつ配置。2人列の机には中央に継ぎ目が見えます。3人列の天板は両端で支える復元案です。","417.66–420.34、529.7–531.43"),
  pod:movie("階段のそばのソファ","斜めに置かれた2対。床の点検口と通風口を目印にしました。","545.63–550.37"),
  catalogue:movie("案内台のソファ","色が見えるのは一部。動画内の館内図から6か所と推定しています。","411.17–412.47、515.5–517.67、538.47"),
};

function windowSource(f,w,x) {
  // Local intervals, including the reverse side of the turn. Do not
  // imply that a seat is visible in every frame of an interval.
  const cuts=f==="2F"?(w?
    [[12.5,"727.53–728.87"],[18.7,"728.87–732.04"],[24.8,"730.97–738.4"],[32,"738.4–742.83"],[38,"742.83–745.2"]]:
    [[9.5,"726.47–727.53"],[15,"724.1–727.3"],[21,"717.93–724.1"],[27,"713.5–719.2"],[33,"710.37–715.93"],[35,"709.56–711.03"],[42,"706.8–709.56"]]):
    w?[[11.3,"786.57–788.77"],[18,"783.7–788.27"],[24.9,"777.53–783.7"],[29,"775.63–779.3"],[32.2,"772.77–776.87"],[38,"768.8–773.97"]]:
    [[11.3,"787.57–789.37"],[15,"789.13–791.5"],[21,"791.5–795.7"],[25.7,"794.63–799.73"],[30,"799.33–803.5"],[34.8,"801.77–806.83"],[42,"805.4–808.4"]];
  return "IMG_1077　"+cuts.find(([to])=>x<=to)[1]+" 秒";
}

const edges=["203.4–204.63、241.3–242.47","204.23–206.5、239.1–241.3","205.53–208.5、237.33–239.97",
  "207.47–209.97、235.37–238.1","208.8–212.53、233.03–235.37","211.1–214.97、231.67–234.03",
  "213.7–217.47、229.33–232.2","216.67–222.03、227.43–230.57","147.77–150.07、221.47–223.63","222.03–224.27"];
const cross=["151.57–155","153.5–156.83","155–158.97","157.83–161.4","159.87–163.37","162.23–165.33"];
const alcoves=["165.33–167.37","167.37–168.5","172.33–176.23","175.67–179.4"];
function gallery(it) {
  const {readingBay:k,index:j,slot:s,estimated}=it;
  let range=edges[j],unit="卓"+(j+1);
  if(k==="pair"){
    range=["203.4–205.23、240.43–243.6","204.37–207.97、238.1–241.3","206.23–210.43、236.27–239.1",
      "208.8–212.53、234.03–237.33","211.8–214.97、232.2–235.37","213.7–216.67、229.33–233.03",
      "215.77–219.63、227.43–231.67","218.63–222.03、227.43–229.33","221.47–224.27","222.03–224.67"][j];
  }else if(k==="south"){
    range=cross[Math.floor(j/2)];
    unit=(j%2?"壁側":"通路側")+(1+Math.floor(j/2));
  }else if(k==="wall"){
    unit="区画"+(j+1);
    range=alcoves[j];
  }else unit="区間"+(j+1);
  const side=k==="pair"?(s<2?"北側":"南側"):k==="south"?(s<2?"西側":"東側"):"";
  const explain=zone[k][1]+" "+(estimated?"この席は重なりや見切れがあるため、数や位置を周囲の席から補いました。":"背もたれ、座面、脚元のいずれかを映像で照合した席です。位置や角度には誤差があります。");
  return {unit,source:"IMG_1077　"+range+" 秒",explain,side};
}

const timber="#dfb257";
const cloth={ivory:"#f1ecde",rose:"#cf7a73",lime:"#a7c45b",yellow:"#e8c74e",cocoa:"#84644a"};
const dark="#292831";
export function describe(f,it,x,y){
  const {style,bank,slot,index,desk}=it;
  const entry=(area,label,estimated=false,colour=it.color,extra={})=>
    ({area,label,estimated,colour,status:"pick",...extra});
  if(it.windowSide!=null){
    const side=it.windowSide?"west":"east";
    const floor=f.level;
    const point=it.station.toFixed(1);
    return entry(side+floor[0],"成形合板の椅子",it.uncertain,timber,{
      source:windowSource(floor,it.windowSide,it.station),
      explain:"先端から窓に沿って約"+point+" m。"+(it.uncertain?"映像の見切れや重なりがあり、位置は推定です。":"背もたれや脚元の位置を目印にした復元です。"),
    });
  }
  if(style==="libraryCaster"){
    const uncertain=[9,12,15].includes(desk);
    return entry("pentagon","キャスター椅子",uncertain,"#352820",{unit:"卓"+(desk+1)});
  }
  if(style==="readingPad")return entry("bench","座面",false,"#ededde",{status:"area"});
  if(it.terminalSide)return entry("terminal","成形合板の椅子",true,timber,{unit:it.terminalSide>0?"窓側":"裏側"});
  if(it.room)return entry("studio","成形合板の椅子",true,timber,{unit:"室"+it.room});
  if(f.level==="B1"){
    if(it.aisleSeat==="service"||it.aisleSeat==="entryPC")return entry(it.aisleSeat,"成形合板の椅子",false,"#cb9e4c");
    if(it.aisleSeat==="files")return entry("files","成形合板の椅子",it.estimated,dark,{
      unit:"卓"+(it.index+1),tintGuess:true,
      source:"IMG_1077　"+(it.index<2?"189.5、369.97–370.23":"244.77–245.4、370.13–370.7")+" 秒",
    });
    if(it.readingBay){
      const {side,...details}=gallery(it);
      return entry(it.readingBay,"成形合板の椅子"+(side?"・"+side:""),it.estimated,"#cb9e4c",details);
    }
    if(style==="counterHigh")return entry("high","高い椅子",false,"#383b3b");
    if(style==="searchShell")return entry("find","白い背・黒い座面の回転椅子",it.estimated,"#363638",{
      unit:it.terminal==="A"?"受付寄り":"可動ディスプレイ側",
      source:"IMG_1077　"+it.sighting+" 秒付近",
      explain:it.estimated?"ディスプレイの奥に黒い座面と脚が一部だけ見えます。向きと位置は推定です。":
        it.terminal==="A"?"机の下にある白い脚と黒いキャスターを手掛かりにしました。奥行きや座面の色に推定を含みます。":
        "3分11秒と6分23秒の同じ椅子。低い白い背、黒い座面、背の下の横長の穴を確認しました。",
      tintGuess:it.terminal==="A"||it.estimated});
    if(desk==="whiteTaper")return entry("white","白い椅子",false,"#fcf9e8");
    if(desk==="atriumPair"){
      const place=["南側・西","南側・東","北側・西","北側・東"][slot];
      const note=["人の後ろに隠れているので位置は推定です。","向かいのL字机の明るい背と、この席の黒い背が並びます。","木目の背と、座面から続く黒い内側が見えます。","上着の下に座面と脚が見えます。"][slot];
      return entry("atriumPair","木目の背・黒い座面／"+place,!it.sighting,dark,{
        unit:"4人席",source:it.sighting?"IMG_1077　"+it.sighting+" 秒付近":zone.atriumPair[2],
        explain:note+" 動画で確認した天板の幅を優先しました。内部の継ぎ目は分かりません。"});
    }
    if(desk?.startsWith("elbow-")||desk?.startsWith("square-")){
      const j=Number(desk.split("-")[1]),key=desk.startsWith("elbow-")?"elbow":"square";
      const part=key==="square"?"":slot<2||slot===4?"・長辺":"・短辺";
      const why=it.sighting?(j===11&&key==="elbow"?"壁側の長辺に3脚、短辺に2脚。奥の2脚は362～364秒にかけて順に見えます。":
        "木目の背、黒い座面、金属の脚などで位置を判断しました。向きと引き出し量には誤差があります。"):
        "重なりや画面外のため椅子の位置を特定できません。机の形と、ほかの席の並びから推定しました。";
      return entry(key,"木目の背・黒い座面"+part,!it.sighting,dark,{
        unit:"卓"+(j+1),source:it.sighting?"IMG_1077　"+it.sighting+" 秒付近":zone[key][2],explain:why});
    }
    if(desk==="media"||desk==="mediaRear"){
      const rear=desk==="mediaRear";
      const t=it.sighting;
      return entry("media",rear?"ハイバック":"木目の背・黒い座面",!t,rear?timber:dark,{
        unit:rear?"奥の机":x>24?"視聴机・壁側":"視聴机・棚側",
        source:t?"IMG_1077　"+t+" 秒付近":"図書館の視聴覚ブース紹介写真とIMG_1077　362–366 秒",
        explain:rear?"離れた位置から2脚の上縁と木目の背を確認。机との間隔は推定です。":
          t?"机の端の金属脚と椅子の背、床に接する脚を照合しました。奥行きに誤差があります。":
          "手前の棚で隠れます。図書館の紹介写真に写る背とヘッドホンの位置から推定した席です。"});
    }
    if(it.northDesk!=null){
      const keys=[3617,3362,3046,2731,2415,2100,1868,-110,-426,-742,-996];
      const j=keys.indexOf(it.northDesk),edge=j===0||j===10;
      const length=edge?2:j===6?1:3;
      const why=edge?(j===0?"上着と荷物のある手前の椅子と、その隣の椅子の木の背を確認。":"奥の脚は手前の椅子とは別の位置で床に接しています。"):
        j===6?"消火器の手前に1脚。曲がった先の作業台とは区別しています。":
        it.estimated?"座面の縁が見えますが、上着や荷物に脚が隠れます。位置と向きは推定です。":
        "背の縁や金属脚を前後のコマで比べました。椅子を引く量は撮影時の目安です。";
      return entry("northDesk","成形合板の椅子",it.estimated,timber,{
        unit:"区画"+(j+1),source:"IMG_1077　"+it.sighting+" 秒付近",
        explain:"映像で手前から"+(length-slot)+"脚目。"+why});
    }
    if(x> -4.55 && x< -4.4 && y>5 && y<8)return entry("copy","成形合板の椅子");
    return entry("old","既存の配置",false,it.color,{status:"old",tintGuess:true});
  }
  if(style==="journalPod"){
    const approx=it.row==="catalogue";
    return entry(approx?"catalogue":"pod","ソファ",approx,cloth[it.cloth],{tintGuess:approx});
  }
  const unit="卓"+(index+1);
  if(bank==="lecture"){
    const t=it.sighting;
    const block=it.group<8?"時計側":it.group<16?"中央":"カーテン側";
    return entry(bank,"青い椅子・"+(slot+1)+"脚目",!t,it.color,{
      unit:block+"の"+(1+it.group%8)+"列目",source:t?"IMG_1077　"+t+" 秒付近":zone.lecture[2],
      explain:!t?"手前の列や利用者に隠れているため、既存資料の席数と机の幅から補っています。":
        it.group===7?"最後列の2脚は側面から金属脚と車輪を照合しました。背もたれに上着が掛かっており、位置には誤差があります。":
        it.group>=16?"カーテン際に少し斜めに並ぶ2組です。天板の継ぎ目と青い背もたれの位置を別々に照合しました。":
        "往復の映像に見える青い背もたれを、周囲の机や椅子と照合しました。椅子の向きと引き出し量は推定です。"
    });
  }
  if(bank==="refresh"||bank==="refreshBar"){
    const t=it.sighting,bar=bank==="refreshBar";
    const side=bar?(index<5?"ガラス側":"壁側"):(slot<2?"通路側":"雑誌棚側");
    return entry(bank,bar?"丸いスツール":"シェルチェア",!t,it.color,{
      unit:(bar?"台":"卓")+(index+1),side,tintGuess:!t,
      source:t?"IMG_1077　"+t+" 秒付近":bar&&index>=5?"図書館セルフツアー（2024年）と既存の配置":zone[bank][2],
      explain:t?bar?"丸い座面と金属脚を映像で照合し、台の脚とガラスに沿う床の縁から位置を推定しました。":
        "背もたれの色や向きを映像で照合しました。天板の縁からの距離と角度には誤差があります。":
        bar&&index>=5?"壁側は手前の机に隠れます。館内写真の端に写る列と既存の位置を参考にした推定です。":
        "利用者や柱などに隠れ、椅子の全体を追えません。位置と色を周囲の席から補いました。"
    });
  }
  if(bank==="westEnd"||bank==="eastEnd")return entry("remote","成形合板の椅子",true,timber,{unit:bank==="eastEnd"?"東":"西"});
  if(bank==="glass"||bank==="well"){
    const window=bank==="glass",t=it.sighting;
    const label=window?"北から"+(slot+1)+"脚目":(it.side>0?"北側":"南側")+"・"+(slot?"窓側":"通路側");
    const note=window?"柱、机上の照明とブラインドを目印にしました。":"天板の角や、透明な仕切りの位置を基準にしました。";
    return entry(bank,"成形合板の椅子・"+label,!t,timber,{unit:window?"区画"+(index+1):unit,
      source:t?"IMG_1077　"+t+" 秒付近":zone[bank][2],
      explain:t?note+"映像では背板や脚などが見えます。椅子の角度と奥行きは推定です。":
        "柱や手前の机、利用者などに隠れて識別できないため、周囲の並びと既存配置をもとに補いました。"});
  }
  if(bank==="screen"){
    const t=it.sighting,which=["通路側","中央・反対向き","窓側"][slot];
    return entry(bank,"成形合板の椅子・"+which,!t,timber,{unit,
      source:t?"IMG_1077　"+t+" 秒付近":zone.screen[2],
      explain:t?index===2?"空いた席の背板、金属脚と天板の重なりが見えます。":"往復の映像で確認。仕切りの向きと背板や金属脚の見え方から椅子の位置を推定しました。":
        "奥の席は直接識別できません。仕切りの向きと左右の間隔から推定した配置です。"});
  }
  if(bank==="booth")return entry(bank,"成形合板の椅子",true,timber,{unit});
  if(bank==="aisle"){
    const side=it.side===1?"北側":"南側";
    const label="濃紺の椅子・"+side+"・"+["通路側","中央","窓側"][slot];
    const t=it.sighting;
    return entry(bank,label,!t,it.color,{unit,source:t?"IMG_1077　"+t+" 秒付近":zone.aisle[2],
      explain:t?"映像で背もたれの縁や脚などを確認した席です。机の端との位置関係から引き出し量や向きを推定しています。":
        "手前の机や荷物などに隠れ、椅子の位置を確定できません。隣の席や向かい側の並びをもとに補いました。"});
  }
  if(bank==="west"){
    const order=[4,3,1,0,-1,-2,-3].indexOf(index)+1;
    return entry(bank,"濃紺の椅子・"+["南端","中央","北端"][slot],!it.sighting,it.color,{
      unit:"区画"+order,
      source:"IMG_1077　"+it.sighting+" 秒付近",
      explain:"7区画のうち、北から"+order+"番目。背の縁や金属脚が見える映像を使って、机の下に入っている深さと角度を推定しました。"
    });
  }
  if(bank==="north")return entry(bank,"濃紺の椅子・"+["左","中央","右"][slot],!it.sighting,it.color,{
    unit:"窓"+(index+1),source:"IMG_1077　"+it.sighting+" 秒付近",
    explain:"リフレッシュルーム側から3区画、各3脚です。"+(index===0&&slot===0?"上着の陰から別の背もたれと脚が見えます。":
      "座席の位置は背もたれや脚から判別しました。")+"角度と引き出し量は推定です。"
  });
  if(bank==="private")return entry(bank,"濃紺の椅子",!it.sighting,it.color,{
    unit:"ブース"+(it.index+1),source:it.sighting?"IMG_1077　489.17 秒付近":zone.private[2],
    explain:it.sighting?"端から2番目。開口から前後の金属脚が見えます。":"木の仕切りと柱で隠れるため、確認できた区画と既存配置を参考に補った席です。"
  });
  if(bank==="end"){
    const t=it.sighting;
    const side=it.side===1?"北側":"南側";
    const label="濃紺の椅子・"+side+"・"+["出入口側","中央","奥側"][slot];
    const explain=t?(index===0?"上着のかかった背もたれと金属の脚が見えます。仕切りの縁を基準に向きと引き出し量を推定しました。":
      "天板の端に、荷物の外側へ張り出した背の角が見えます。机の端との位置関係から置き方を推定しました。"):
      index===1&&it.side===1&&slot===1?"机に向かって座っている人が見えます。椅子本体の輪郭は判別しにくく、位置は推定です。":
      "仕切りや手前の家具で見えないため、既存配置と隣の対面机の間隔を参考に補った席です。";
    return entry(bank,label,!t,it.color,{unit,source:t?"IMG_1077　"+t+" 秒付近":zone.end[2],explain});
  }
  throw Error("Unclassified item "+f.level+" "+style+" "+bank+" "+slot);
}
