// キャンパスナビの3D表示に手で足す構造物（平地・坂道・階段・壁・橋・建物の通り抜け）と路面（道路・路面・白線・横断歩道）のデータと、形の計算。
// データ: public/map-3d/features.json（/editor/3d で編集する）。座標は [経度, 緯度]、長さ・高さは m。
//   { id, type, name, coords: [[lng, lat], ...], osm?（取り込んだ OSM の way）, from?・until?（あった期間：日本時間の "YYYY-MM-DD"。
//   from の日の 0 時から until の日の 0 時の前まで。なければいつでも。世界の時計の日付で描く・歩くものが決まる＝タイムスリップ） } に、種類ごとに
//   terrace : coords は囲む範囲（3点以上、閉じない）。elev（平らにする標高。null は中の元の地面の平均）, side（ふちの斜面の幅。0 は垂直に切って壁）,
//             deckRim（土台の各辺から板や笠木の外端までの幅 m。隣の床に突き合わせる辺は 0）、
//             tunnelLane（天井のある車道の床に引く黄色の中心線。坑口を結ぶ座標列）、
//             faces（辺ごとの壁の面の見た目。辺 i は点 i → 点 i+1、最後は最後の点 → 最初の点。null はふつうの壁）：
//             { glass（低いほうの地面からこの高さまでガラス。m）, base（ガラスの下の端。同じく m、なければ 0）, frost（すりガラス）,
//             pitch（縦の桟の間隔 m）, rows（横の桟の高さ。低いほうの地面から m）, doors（扉：[[始まり, 終わり], ...]。辺の上の位置 0〜1）,
//             auto（true なら扉は自動ドア＝近づくと開くガラスの引き戸。campus3dDoors.js）,
//             brick（ガラスの上＝ガラスがなければ面ぜんぶをれんが積みに）, deck（ウッドデッキの縁：上の DECK_FASCIA m は木の板、
//             その下は奥の暗いすき間と、DECK_POST m おきの灰色の束（つか））, wall（true なら天井のある平地のこの辺は壁＝口にしない。
//             外の地面で決められない短い辺。地下 1 階の玄関の通路の西の壁） }。段差の低いほうに向く面に描く（掘り下げなら中、盛りなら外）,
//             beams（くぼみの上を渡る梁。8本まで）：[{ coords（両端の2点）, width, depth（梁の下までの深さ）, top（上の高さ。平らにした
//             地面から m。なければ両端の外の地面） }],
//             wallTop（壁の上の面の色：なしは自動＝壁の外の高い側の路面の色、"wall" は壁の色、ほかは路面の種類 SURFACE_KIND_KEYS）,
//             ceiling（天井の高さ。平らにした地面から m）：まわりの地面の下に掘った部屋（地下の玄関の穴など）。外の地面が天井より高い辺は
//             床から天井までの壁（faces の面つき）、ほか（明かり取り・踊り場に面した辺）は開いた口。上はまわりの地面の続きのふた（terraceLid）
//   slope   : 坂道。width, z（各点の高さ。平地を入れた地面から ±m、null は自動）, side（両わきの斜面の幅。0 は垂直な壁）,
//             flat（区間ごとの踊り場＝平らにするか）, corner（曲がり角を幅のぶん平らにして踊り場にするか）,
//             base（土台の横幅＝両わきの壁・路肩を含む。なければ自動：壁なら 幅＋WALL_T×2、斜面なら幅）,
//             widths（各点の横幅。null は、両端なら width、途中は前後の決まった点のあいだを距離で直線に結ぶ＝だんだん広がる）,
//             shifts（各点の帯の中心のずれ。中心線から左へ m、右はマイナス。null は widths と同じ決まりで、両端は 0。
//             上底を横にずらした台形など、中心線に対して左右が同じでない形）,
//             walls（false なら両わき・両端に壁を立てない。平地の中に置いて、平地の壁を両わきの壁にするときなど）,
//             material（坂だけ：両わき・両端の壁の色＝STAIRS_MATERIALS。芝生を渡る木の歩道の縁など。なしはコンクリート）
//   stairs  : slope と同じ（width, z, side, flat, corner, base）に riser（一段の高さ）, rails（手すりの位置。段の幅に対する割合で、
//             0 が左の端・1 が右の端（点1から点2を見て）。0 未満・1 より大は土台の上）。坂の面にそって riser ごとに段を刻む。
//             steps（区間ごとの段数）があれば、段数は手で決めたもの。蹴上げはどの段も同じ（高さの差 ÷ 段数の合計）。
//             段数は蹴上げの数。踊り場につながる流れは両端が蹴上げで、踏面は 段数−1 枚（stairFlights）。material（段の材質：wood 木 / stone 石 / brick 灰色のれんが / oak / granite 御影石 / nonslip すべり止めの線のコンクリート /
//             checker 灰色と白の市松のタイル＝踏面に 0.15m 角の濃い灰色を互い違い、踊り場は濃・中・明のまざり（西1号館の前の階段。2026-11-17）。なしはコンクリート）,
//             fences（縦の格子の手すり＝ステンレスの柵の位置。rails と同じ割合で 0〜1。段の角をなぞる線から 1.1m）, wallMaterial（両わきの壁の材質＝BUILDING_MATERIALS）,
//             railsFlight（true なら rails は流れ＝段の区間だけ。踊り場・上下の平らなところには立てない）
//   wall    : height（高いほうの地面から）, thickness, kind（hedge 生け垣 / fence 縦の格子の柵 / rail ガードパイプ＝柱と横の管 2 本 /
//             glass ガラスの手すり＝ガラスの板と上の細い手すり / slant 斜めの格子＝ステンレスの丸棒の柵（正門）。断面は三角形：
//             足もとの幅は thickness、上は 1 本の手すり。両側の面の棒を上で合わせた「Λ」の並び（柵の向きに傾ける）。
//             upright（slant の鉛直な面："left" 左 / "right" 右＝点1から点2を見て。上の手すりはその側の足の真上で、断面は直角三角形。
//             なしは二等辺の A）。
//             leans（slant の棒の柵の向きの傾き：点ごとの度。点のあいだは距離で直線に。0 は柵に直角な面の中））,
//             xbrace クロスの柵＝柱と上下の横の棒、柱のあいだに X の筋交い（柱は bay m おき。なしは 1.8m） /
//             chain 菱形金網の柵＝亜鉛めっきの柱と平たい手すり、ひし形の網（足もとの少し下まで垂らす） /
//             mesh 溶接の格子の網の柵＝濃い灰色の柱と上下の枠、縦横の格子の網（chain・mesh の柱は bay m おき。なしは 2m。
//             base があれば、地面からその高さ（段・台の上）に立てる） /
//             bench ベンチ＝木の座面（高さ height、奥行き thickness）と木の脚。点の並びに沿って（閉じれば木のまわりを囲むベンチ））,
//             curb（glass・slant の下の石の縁石の高さ m。幅 curbWidth。ガラス・棒はその上から height まで）,
//             rim（fence・rail・xbrace・chain・mesh・hedge を、両わき RAIL_REACH m の高いほうの地面から立てる：掘り下げた平地のふちの壁の上・
//             盛った平地のふちの壁の上（壁の帯の上）に立つ柵。glass はいつも）
//   bridge  : width, z（床の高さ。groundRef があればその共通基準点から、なければ各点の真下から）, thickness, railing, piers,
//             steps（直線の外階段の蹴上げ数。段の下は斜めのスラブで、その下を通れる）, surface（walk / street / rail / deck / checkerplate）,
//             bars（true なら手すりは板でなく縦の格子＝亜鉛めっきの鋼の柵。サークル棟2 から西5号館へのスロープ。2026-11-16）
//   tree    : 木。coords は幹の 1 点。height, crown（枝の広がりの直径 m）, kind（broad 枝の広がる木 / round 丸い木 / ginkgo イチョウ /
//             conifer 針葉樹 / cherry サクラ＝低いところで太い枝に分かれ、横に広い平たい傘の形 /
//             cedar ヒマラヤスギ＝高い幹から横に張り出す枝の層 / palm シュロ＝細くまっすぐな幹の先から、柄の長い扇の葉が四方へ放射して垂れる）
//             grate（幹のまわりの正方形の保護蓋。[一辺の長さ m, 向き °]）
//   passage : width, height（天井の高さ）。建物の外から外へ引いた中心線に沿って、建物に穴をあける
//   building : 建物の形を変える（地図の建物を置きかえる・新しく足す）。coords は建物の形（囲む範囲）、height（屋上の高さ。地面から m）、
//             cuts（屋根を斜めに切る面。6つまで）：[{ slope: [[lng, lat], [lng, lat]], low }]。面ごとに点1で low m・点2で height m、
//             そのあいだは平らな斜面で、点1より手前は low、点2より先は height のまま（low が 0 なら点1の線で地面まで切れる）。
//             屋根はどの面よりも低いところ：向かい合う2面で横から見て台形、4面で寄棟。以前の slope・low（1面）も読む。
//             rotLow・rotHigh（度）：「低」の線・「高」の線をそれぞれ回す（0 は下がる向きに直角、左回りが＋）。平行でなければ、
//             あいだは2本の線を結ぶねじれた斜面（傾きは場所で変わる）
//             arch（かまぼこ形の屋根）：{ coords（棟の線の 2 点）, half（棟から軒までの水平の距離 m）, rise（軒から棟までの高さ m）,
//             n（描く帯の数。片側ぶん、なしは 16） }。断面は円弧で、棟は height、棟の線から half m のところが height − rise（西5号館）
//             dome（浅い球の屋根）：{ coords（頂の 1 点 [[lng, lat]]）, half（頂から軒までの水平の距離 m）, rise（軒から頂までの高さ m）,
//             n（輪の数。なしは 8）, m（向きの数。なしは 32） }。頂は height、頂から half m のところが height − rise、あいだは球
//             （半径 (half² + rise²) / 2rise）。面は輪と向きで区切った台形の平面（西9号館のディジタル多目的ホール）
//             carves（くり抜き＝ベランダ・テラス。8つまで）：[{ coords（囲む範囲。建物と重なるところだけ）, bottom（床の高さ。地面から m）,
//             top（天井の高さ。null なら上まで抜く＝屋上テラス）, rail（床のふちの手すり壁 1.1m）,
//             floors・ceils（点ごとの床・天井の高さ。null の点は bottom・top。点のあいだは連続した斜めの面＝上辺と下辺が平行でなくてよい）,
//             lit（true なら照明のある屋内：天井と奥の壁を外の光の陰にせず明るく。駅のコンコースなど）,
//             glow（lit と一緒に true なら店の明かり：天井・奥の壁・床を光を受けない明るい色で＝夜もガラスの奥が明るく光る。コンビニなど） }]
//             glass（地面からこの高さまでガラス張り）, glassSides（辺ごとにガラスにするか。辺 i は点 i → 点 i+1。なければ全部）,
//             glassTops（辺ごとのガラスの上の端：数＝水平、[始点, 終点]＝辺に沿って斜め、null は glass。地面から m）,
//             glassPitch（縦の桟の間隔 m。辺ごとに等間隔。なければ 1.5）, glassFrame（"light" 細い明るい枠）, glassFrit（白い点の模様のガラス）,
//             glassRows（床の高さの横の桟。地面から m、地下の階はマイナス）, glassBase（ガラスはこの高さから。下はふつうの壁＝1 階に店先や
//             入口があるビル）, indoor（true なら屋内に置いた小さなもの＝改札機・券売機など：外の光の陰にせず、明るく描く。glow も true なら店の明かりの中の物＝昼の色のまま夜も明るい）,
//             roof（"green" 屋上の緑 / "deck" 木の床 / "red" 赤い金属の板）, eave（軒の出 m）, eaveSides（辺ごとに軒を出すか。なければ全部）,
//             boards（屋根の板。800 枚まで）：[{ coords（板の形）, top（板の上の高さ。地面から m）, kind（"green" は植え込み）,
//             tops（傾いた板：点ごとの上面の高さ。上面はその点を通る平面） }]。
//             あれば屋根の高さは「その点にある板のいちばん高い上面」（板のないところは斜めの屋根から BOARD_BASE_DROP 下＝板のあいだの暗いすき間）。
//             板は厚さ BOARD_T の板として描き、建物の形の外へ出ていれば張り出し（下をくぐれる）。
//             groundRef（[lng, lat]。高さを測る地面の点。なければ形の点の平均の位置）：つながった建物（建物とスロープ・テラスなど）で
//             同じ点にすると、まわりの地面の高さがちがっても高さがそろう
//             windows（壁の窓・扉。200 まで）：[{ coords（壁ぞいの両端の2点。いちばん近い壁＝建物のふちか、くり抜きの奥の壁に描く）,
//             bottom・top（地面から m）, kind（glass ガラス / dark 奥の暗いガラス / grille 格子 / door 扉 / glassdoor ガラスの扉 / frost すりガラス /
//             autodoor 自動ドア＝壁とガラスの帯に口をあけ、近づくと開くガラスの引き戸。campus3dDoors.js /
//             opening 口だけ＝中の見える殻の壁に穴をあけ、ガラスも枠も描かない（中の階の壁がガラスを持つところ。2 階のテラスの東のガラス）),
//             panes（縦に分ける数）, rows（横の桟の高さ。地面から m）, louver（扉の上のがらり。m） }]
//             （recess があれば奥まった窓：ガラス・枠・桟を面から recess m 奥に下げ、口のまわりに両わきと上の見込み、下に窓台（sill m 面から出す）。
//             壁には口の穴をあける。西3号館の深い窓。top2・round とは一緒に使わない）
//             （top2 があれば窓の上の端は斜め：1 点目で top・2 点目で top2。frame "light" は明るい枠。round が true なら丸窓＝両端の2点と
//             bottom・top の四角に内接する円のガラスと輪の枠（地球生命研究所棟の講義室の壁）。top2 とは一緒に使わない）
//             （arch があれば上の端はアーチ：両端の上の角から arch m 上がる円弧（幅の半分と同じなら半円）で、いちばん上が top。
//             ガラス・枠・桟・奥まった窓の見込みと壁の穴も弧に沿う。西1号館の 2 階の窓・西の端の扉。top2・round とは一緒に使わない）
//             lombard（ロンバルド帯＝壁の上の端のテラコッタの小さなアーチの列。西1号館）：{ z（帯の下の端。地面から m）, h（帯の高さ）,
//             depth（壁からの出）, pitch（アーチの間隔）, sides（辺ごとに描くか。なければ全部） }。上の 4 割は出た帯、下はアーチの列と持ち送り
//             clocks（壁の時計。4 つまで）：[{ coords（壁ぞいの両端の2点＝文字盤の直径）, z（中心の高さ。地面から m）, hour・minute（針の時刻。
//             なければ 10 時 10 分） }]。黒い輪・棒の目盛り・針（西1号館の正面）
//             canopies（小さなひさし。20 まで）：[{ coords（壁ぞいの両端の2点）, z（上の高さ。地面から m）, depth（出）, thickness }]
//             vaults（上が平らで下が半円の筒＝屋根の高さに横たわるステンレスの胴。4 つまで）：[{ coords（筒の軸の折れ線。2〜6 点。
//             折れ目は留め継ぎ）, width（幅＝半円の直径 m）, top（上の平らな面の高さ。地面から m）, glass（両端の面の窓。端ごとに
//             { top・bottom（上の端・下の端。筒の上の面から下へ m。下の端が半円より深ければ丸みに沿う）, lens（true なら下の端は
//             上の端の両はしを通る弧＝レンズの形）, panes（縦に分ける数） } か null）, balcony（端の面の下に吊った
//             格子の床の台：{ end（0 か 1）, from・to（軸から左へ m。軸の向きに見て左が +）, depth（端の面から外へ m）, z（床の高さ。
//             地面から m） }） }]。建物の形の外へ出たところが張り出し（建物の中は壁と屋根に隠れる）
//             material（壁と屋根の材質：rust さびた鉄 / perforated 穴あきの金属板 / steel ステンレス / darkbrick こげ茶のれんが /
//             stone 白っぽい石 / green 壁面緑化＝植物で覆った壁（大岡山駅） / red 赤く塗った板（屋上の看板の塔など） /
//             concrete 打ち放しのコンクリート（灰色） / glazed 白い施釉れんが（附属図書館の東の箱） /
//             granite 灰色の御影石（本館の車寄せ） / tile クリーム色がかった白いタイル（本館） / brick 赤れんが（南4号館の 1 階） /
//             terracotta 赤茶の塗り壁（地球生命研究所棟の南の小屋） / darkgranite 暗い御影石（手島精一像の台座） /
//             bronze ブロンズ（銅像：手島精一像） / taupe 灰色がかった茶のタイル（西7号館。2026-11-16） / blue 青い塗装の板（本館の西の面の自販機。2026-11-16） / rose 桃色がかったベージュのパネル（サークル棟2。2026-11-16） /
//             beige ベージュの二丁掛けのタイル（西1号館の前の階段。2026-11-17） / yellow 黄色く塗った鉄（大岡山駅前の CENTURY 21 の階段。2026-11-18） /
//             charcoal 黒に近い灰色の鉄骨・板（同じ建物の上の骨組み。2026-11-18）。なしは地図の建物の色）,
//             tiles（外の壁のタイルの目地：[段の高さ, タイルの長さ] m。横の目地は標高で段の高さごと、縦の目地は段ごとに半分ずらす＝れんが積み）,
//             joints（外の壁のパネルの目地：[横の間隔, 縦の間隔, 横の目地の基準の高さ]。縦の目地は辺ごとに等間隔、窓の奥に隠れる）
//             frame（true なら壁でなく鉄骨の外階段：角と辺の柱、levels（踊り場の高さ。地面から m）ごとの床と手すり、そのあいだの段の板）
//             roof "glass"（ガラスの屋根。縦の桟は斜面の向きに glassPitch m ごと） / "solar"（太陽光パネル。ふちに白い笠木）
//             base（宙に浮いた建物：外の壁の下の端の高さ。地面から m。下はピロティ）, keel（船底の傾き：base の下の面は、壁の下の端から
//             中へ keel の傾きで下がる面（keelSides の辺ごと。なければ全部）の組み＝いちばん高い面。0 か なしは平らな下の面）
//             keelMin（船底の下の面の下限：地面から m。幅の広いところは平らに）, soffitJoints（下の面のパネルの目地：[辺に沿った間隔, 辺から内への間隔] m。船底の面ごとにその辺に平行・直角。平らな下の面は 1 本目の辺）,
//             soffit（"wood" なら下の面は木の色＝薄い屋根の裏の木の板、"white" は白い天井（ひさしの裏）。なしは建物の色を暗く）
//             fins（縦のルーバー。10 まで）：[{ coords（壁ぞいの両端の2点）, pitch（間隔 m）, depth（出 m）, width（厚さ m） }]。壁の下の端から上まで。
//             南を向く面は太陽光パネル（暗い色）
//             members（白い鋼の柱・梁＝V 字の柱など。40 まで）：[{ coords（点の並び）, zs（点ごとの高さ。地面から m）, size（太さ m）,
//             kind（"dark" は暗い鋼＝ひさしの骨組み・筋かい、"indoor" は屋内の白い鋼＝明かりの中で夜も白い。なしは白い鋼） }]
//             shells（ねじれた面＝白い施釉れんがの円すいの面。4 つまで）：[{ apex（頂点の 1 点＝箱の角の足もと）, z（頂点の高さ。地面から m）,
//             rim（外のふちの点の並び。60 点まで。頂点から見て順に回る）, tops（ふちの点ごとの高さ。地面から m）,
//             inner（面が地面に入る内のふちの点の並び。頂点から。なければ頂点まで面） }]。rim・inner は点を通るなめらかな曲線にして使う
//             （smoothPath）。面は頂点から rim の各点へ引いた母線で張った円すい（法線は点ごと）、れんがの段は頂点を中心にした弧、内のふちで切る。
//             地面は面の下を下げ、内のふちの奥（花壇）は内のふちで面のすぐ下、ふちの外はふちの高さへ寄せる（prepareShellBurns）
//             panels（空中の平らな板：ひさし・穴あきの衝立・ガラスの箱の面・V 字の柱など。40 まで）：[{ coords（点の位置。40 点まで）,
//             zs（点ごとの高さ。地面から m）, kind（PANEL_KINDS：perforated 穴あきの金属板 / glass ガラス / steel ステンレス / dark 暗い鋼 /
//             wall 建物の色 / white 白い鋼 / red 赤い板＝店の日よけなど / brick 赤れんが / granite 暗い御影石＝建物の腰の石 / ashlar 御影石の切石積み /
//             clear 透明なガラス / tinted 青みのある透明ガラス）, thickness（m） }]。点は同じ平面の上（凸でない形も可。点の順に囲む）。
//             立った板は、歩いて見るときにぶつかる（panelSlices）
//             domes（屋根の丸い天窓。20 まで）：[{ coords（中心の 1 点）, r（半径 m）, z（台の上の高さ。地面から m。なければ屋根の高さ） }]
//             letters（壁の文字＝ステンレスの切り文字。12 行まで）：[{ coords（壁の面の上の 2 点＝行の左端と右端。文字はこの 2 点を結ぶ線に
//             並び、幅に合わせて字のあいだが決まる。外向きはいちばん近い壁の向き）, z（文字の下の端。地面から m）, size（大文字の高さ m）, text（A〜Z・0〜9・& - . と空白）,
//             line（true なら文字の下の端に行の幅の横線）, color（"red" なら赤い文字＝店の看板の切り文字。なしはステンレス）,
//             front（true なら外向きを壁から決めず、2 点が左端・右端に読める側へ向ける。建物の中の看板など） }]
//             trellis（壁の前の鋼の格子のスクリーン。12 まで）：[{ coords（壁ぞいの両端の 2 点）, bottom・top（地面から m）, depth（壁から外へ m）,
//             pitch（縦の柱の間隔 m）, rows（横の材の高さ。地面から m）, planters（つる草のプランターを掛ける高さ。地面から m）,
//             vines（つるが上の段までのぼる割合 0〜1。なしは 0.6） }]
//             step（段の高さ m）：斜めに切った屋根を step m ごとの水平な段にする（段の境目は斜面の同じ高さの線＝線を回した面なら
//             扇のように開く段）。段の板は軒の出（eave）だけ、段の向きに壁の外へ張り出す（斜めに交わる壁ではのこぎりの歯のように）
//             地図の建物のうち、中心がこの形の中にあるものは描かず（replacedBuildings）、campus3dMesh.js が代わりに描く
//   road    : 道路。coords は中心線。width（車道の幅）, lanes（車線の数。偶数ならまん中が中央線）, center（中央線：dashed 白の破線 /
//             solid 白線 / yellow 黄線 / none）, edge（外側線＝車道のふちの内側の白線）, walk（[左, 右] の歩道の幅。0 はなし。点1から点2を見て）,
//             radius（[左, 右] の車道のふちが作る交差点の角の丸みの半径 m。null は既定の CORNER_R＝3m）。
//             交差点（車道を重ねて角を丸める・標示を切る）は campus3dPaint.js が自動で作る
//   surface : 路面の塗り。coords は囲む範囲。kind（road 車道 / walk 歩道 / plaza 広場 / tile 石畳 / deck 木の床 / red カラー舗装 / green 植え込み / zebra 導流帯 /
//             gravel 黒い砂利 / stones 白い砂利 / brick 灰色のれんが / darkbrick こげ茶のれんが / wood 古い木の床 /
//             lawn 芝生＝地図の公園と同じ色でいちばん下に描く（下の地図の通路の帯を隠し、その通路には街灯を立てない） /
//             slab 敷石（飛び石）＝いちばん上に描く / soil 木の根もとの土 / blue 青いタイル（百年記念館のひさしの下） /
//             shrubs こんもりした低木の植え込み＝範囲に低木の塊を並べて立体に描く（campus3dMesh.js の addShrubs） / redbrick 赤茶のれんが（南4号館のまわり・通り抜け） /
//             turf 人工芝（グラウンド。冬も枯れ色にしない））,
//             angle（導流帯の縞の向き、度）, boards（板の目地：[板の幅 m, 板の向き＝北から右回りの度]。目地は寄って見たときだけ描く）。
//             地面に貼って描く（campus3dPaint.js）
//   marking : 白線。coords は折れ線。kind（solid 白線 / dashed 白の破線 / stop 停止線 / yellow 黄線 / wide 太い白線 / tactile 点字ブロック（黄 30cm） /
//             arrow 路面の矢印＝折れ線の終わりが矢の先（軸 0.3m、先は幅 0.9m・長さ 1.2m。曲がる矢印は折れ線を曲げる） / orange オレンジの線（駐輪・駐車禁止の枠と斜めの線） /
//             thin 細い白線 10cm（駐車ます・駐輪場の区画）。2026-11-17 /
//             text 路面の文字：coords は車の進む向きの 2 点（手前 → 奥）。text（止・ま・れ だけ）を奥から手前へ並べ、字の上は進む向き。size は字の幅 m（なしは 1.8）。2026-11-18）
//   crosswalk : 横断歩道。coords は渡る向きの2点（歩道から歩道へ）、width（横断歩道の幅＝縞の長さ）
//   signal  : 信号機。coords は柱の足もとの 1 点。height（柱の高さ＝腕の高さ m）, arm（腕の長さ m。0 は腕なし）, bearing（腕の向き。北から右回りの度）,
//             face（車の信号の向き＝信号の面が向く方位。null は車の信号なし。腕の先に吊る）, peds（歩行者の信号の向き：方位の並び。柱に付ける）。
//             大岡山駅前は表示と歩行用に8柱に分け、時間で灯火を切り替える（junctionPlan）
//   sign    : 看板（立て看板・柵に付けた銘板）。coords は板の下の端のまん中の真下の地面の 1 点。bearing（面が向く方位）, width・height（板の幅・高さ m）,
//             thickness（板の厚さ m）, z（板の下の端の高さ。地面から m）, tilt（後ろへ倒す角度。度）, style（steel ステンレスの箱に暗い文字 /
//             white 白い板に薄い灰色の文字 / notice 白い板の上に緑の帯（帯の中の行は白、ほかは暗い文字） / dark 黒い板に白い文字（店の看板） / red 赤い板に白い文字 /
//             cream クリーム色の板に赤い字（中華料理店の看板） / green 緑の板に白い字（のぼり） / seven 白い板にオレンジ・緑・赤の 3 本の帯
//             （セブン-イレブンの店先の看板） / sevenstand セブン-イレブンの立て看板＝白い板の上に印、下に緑と赤の帯（帯の中の行は白い字）、上のふちにオレンジの灯 /
//             hazard 黄色と黒の斜めの縞（地下通路の口の高さ制限の棒など。字は黒））,
//             legs（脚の数。0 は柵などに付けた板）,
//             lines（文字の行：[{ text（A〜Z・0〜9・& - . ' 空白・矢印 < > と、漢字 東京科学大岡山駅中央改札急病院南北口前交番四川屋台華菜房指圧鍼灸酒銀行最短分・ひらがな あんの）, x・y（行の左下。板の左下の角から m）, size（字の高さ m） }]。8 行まで）,
//             rules（細い線：[[x0, y0, x1, y1]]。区切りの縦線など）, logo（印：[左下の x, y, 高さ] は校章＝Science Tokyo のシンボルマーク（幅は高さの 0.72 倍）。[x, y, 高さ, 種類] の種類は
//             mcd マクドナルドの M（幅は高さの 1.18 倍）/ tokyu 東急の赤い丸 / tokyustore 東急ストアの赤い四角 / seven セブン-イレブンの 7 と ELEVEn（白い四角）。なしは null）
//   floor   : 詳細モード（建物の中）の 1 つの階。ふだんは描かず、詳細モードで host（建物の id）の代わりに描く（campus3dInterior.js）。
//             coords は床の形、level（階の名前 "B2" "1F" など）, order（階の順。地下 2 階 −2・1 階 0・2 階 1…）, z（床の上の面の高さ。
//             groundRef の地面＝掘る前の地面から m。地下はマイナス）, height（次の階の床まで m。壁はここまで）, slab（床の厚さ）,
//             finish（床の仕上げ FLOOR_FINISHES）, holes（床の穴＝吹き抜け・階段の口：[{ coords, ceil（false ならこの階の天井には穴をあけない＝
//             下の階へだけ抜ける階段の口。なしはふつうどおり天井にも穴） }]）,
//             rooms（部屋：[{ coords, finish（床の色）, name（部屋の名前。詳細モードで床の上に出す）, at（名前を出す点） }]）,
//             walls（壁・ガラス・手すり：[{ coords（折れ線）, kind（FLOOR_WALL_KINDS：wall 白い壁 / ext 外の壁（厚い） / glass ガラス /
//             curtain 外のガラスの壁（太い枠） / mesh 白い格子の手すり / rail 手すり / low 腰の高さの壁）, t（厚さ）, h（高さ。床から）,
//             z0（下の端。床から）, h2・z02（斜めの壁：折れ線の終わりの点での高さ・下の端。あいだは線形）, auto（true なら扉は自動ドア）,
//             doors（扉・口：[[始まり, 終わり], ...]。折れ線の始めからの m）,
//             wins（壁の窓：[[始まり, 終わり, 下, 上], ...]。始まり・終わりは折れ線の始めからの m、下・上は床から m。
//             5 つ目があればアーチの窓＝上の端は両端の上の角からその m 上がる円弧で、いちばん上が「上」。外の壁 ext だけ） }]）,
//             items（家具など：[{ coords（形）, z0・z1（床からの下と上 m）, kind（FLOOR_ITEM_KINDS。tube 横向きの筒＝白い筒の先に暗い穴 / disc 壁に掛けた丸い絵：
//             どちらも形の 1 点目 → 2 点目の向きが筒の軸、直径は z1 − z0 / lift エレベーター：1 本目の辺が扉の面、hall（乗り場の壁の外の面までの出 m）・
//             panel（"strip" 縦長の乗り場の操作盤）） }]）, under（床の下の面＝下の階の天井の色。FLOOR_FINISHES。なしは白）,
//             stairs（階段：[{ coords（下の端のまん中 → 上の端のまん中）, width, rise（上がる高さ m）, z0（下の端の高さ。床から）,
//             kind（wood 木 / white 白 / stone 石）, rails（[左, 右]：mesh 白い格子 / rail 手すり / glass ガラス / null）,
//             skew（上るにつれて段の帯が左へずれる量 m/m：平行四辺形の階段＝段の線は上る向きに直角のまま、両わきが斜め。小数 4 桁）,
//             steps（蹴上げの数。なければ rise ÷ 0.17 の四捨五入）, flush（true なら上の端は蹴上げで終わり、その先は上の階の床：
//             踏面は steps − 1 枚。外の階段の流れ（両端が蹴上げ）と同じ段の割り。なしは一番上の踏面が上の階の高さで、帯の中に描く） }]。
//             上の階の床には階段の口の穴を）, lids（地面の高さの床：地下の階の上のうち建物の外＝広場・通路の下を覆う。[{ coords }]）,
//             hides（詳細モードで描かないほかの構造物の id）。z が 0 より下の階（地下）の下の地面は、詳細モードのあいだ掘る（dig）
// z が null の点は、両端なら地面の高さ、途中なら前後の決まった点のあいだを距離で直線に結ぶ。
// 地面は「元の地面 → 平地 → 坂道・階段」の順に重ねて作る（坂道・階段の高さは平地を入れたあとの地面から）
// DOM も MapLibre も使わない（3D表示・エディタ・テストから共通で使う）
import earcut from "earcut";
import { openNorthPortal } from "./campus3dPortal.js";
import { ishikawadaiLounge } from "./campus3dIshikawadaiEight.js";
import { mainGate } from "./campus3dGatePlan.js";
import { promenadePlan } from "./campus3dPromenadePlan.js";
import { avenueLanding, southWalk } from "./campus3dSouthWalk.js";
import { plazaFloorPlan } from "./campus3dTakiPlan.js";
import { patioAnchor, patioDate, patioPlan } from "./campus3dTakiPatioPlan.js";
import { foyerPlan, honkanPortal, landingSection } from "./campus3dHonkanFoyerPlan.js";
import { carriagePorch } from "./campus3dHonkanPorchPlan.js";
import { auditoriumFloor, lobbyPlan } from "./campus3dAuditoriumPlan.js";
import { honkanClassPlan } from "./campus3dHonkanClassPlan.js";
import { galleryPlan } from "./campus3dHonkanCorridors.js";
import { matchWellWindows } from "./campus3dHonkanLowerWings.js";
import { diningLoggia } from "./campus3dHonkanLoggia.js";
import { lowerHallPlan } from "./campus3dHonkanBasement.js";
import { courtPlan } from "./campus3dHonkanCourt.js";
import { readingPlan, libraryStreetPlan } from "./campus3dLibraryPlan.js";
import { ridgePlan } from "./campus3dRidgePlan.js";
import { diningShell, tsubamePlan } from "./campus3dTsubamePlan.js";
import { supperSurvey } from "./campus3dTsubameTables.js";
import { diningDeck } from "./campus3dTsubameDeck.js";
import { circleWest } from "./campus3dCircle2West.js";
import { westCourts } from "./campus3dWestCourts.js";
import { forecourtPlan } from "./campus3dTsubameForecourt.js";
import { gardenLevel } from "./campus3dLibraryHillPlan.js";
import { libraryApproach } from "./campus3dLibraryApproach.js";
import { plazaShell, plazaRecess } from "./campus3dTakiLayout.js";
import { wellExterior, wellSiteIds, layWellFill, wellStairRecess } from "./campus3dTakiWellPlan.js";
import { southLabPlanting } from "./campus3dSouthLab.js";
import { stationLobby } from "./campus3dTicketHall.js";
import { mountTrackName, platformPlan, stationDisplays } from "./campus3dPlatform.js";
import { stationTerraces, aboveStationCut, overStationTracks } from "./campus3dStationVolume.js";
import { junctionPlan } from "./campus3dJunctionPlan.js";
import { junctionStreet } from "./campus3dJunctionStreet.js";
import { STREET_SHOPS } from "./campus3dStreetCatalog.js";
import { avenueFixtures } from "./campus3dAvenueFixtures.js";
import { toXY, toLngLat } from "./campusCoordinates.js";
import { i1Approach, i1Forecourt } from "./campus3dIshikawadaiPlan.js";
import { internationalDrive, serviceRoad } from "./campus3dEntrancePlan.js";
import { residenceSite } from "./campus3dIshikawadaiResidenceSite.js";
import { pairCourtEntrances } from "./campus3dIshikawadaiCourtPlan.js";
import { fiveApproach } from "./campus3dIshikawadaiFivePlan.js";
import { eightApproach } from "./campus3dIshikawadaiEightPlan.js";
import { threeApproach } from "./campus3dIshikawadaiThreePlan.js";
import { lectureApproach } from "./campus3dSouthLecturePlan.js";
import { southFivePlan } from "./campus3dSouthFivePlan.js";
import { sevenApproach } from "./campus3dIshikawadaiSevenPlan.js";
import { southStore } from "./campus3dSouthStorePlan.js";
export { toXY, toLngLat, lngOfX, latOfY } from "./campusCoordinates.js";
import { tsubameMenuLayout } from "./campus3dTsubameMenu.js";
import { SHOP_PRINTS, SHOP_STOCK } from "./campus3dShop.js";
import { MARKET_STYLES } from "./campus3dMarket.js";
import { MARKET_ART } from "./campus3dMarketSigns.js";

// アーチの窓の上の端の高さ（2026-11-15、西1号館）：幅 L・いちばん上 top・両端の上の角からの上がり rise（幅の半分まで＝半円）の円弧の、
// 左端から s のところ。窓の枠・ガラス・壁の穴（campus3dMesh）と中の階の外の壁の窓（campus3dInterior）で同じ弧にする
export function archTop(s, L, rise, top) {
  const R = L / 2;
  const r = Math.min(rise, R);
  if (!(R > 1e-6) || !(r > 1e-6)) return top;
  const rho = (R * R + r * r) / (2 * r);
  const d = Math.min(Math.abs(s - R), R);
  return top - r + Math.sqrt(Math.max(0, rho * rho - d * d)) - (rho - r);
}

export const FEATURES_URL = "/map-3d/features.json";
export const CANDIDATES_URL = "/map-3d/osm-candidates.json";
export const FEATURE_TYPES = ["terrace", "slope", "stairs", "wall", "bridge", "passage", "building", "road", "crosswalk", "marking", "surface", "tree", "signal", "sign"];
// 詳細モード（建物の中）だけで描く種類。エディタの「描く道具」には出さない（FEATURE_TYPES に入れない）が、読み込み・保存では残す
// track（2026-11-11、大岡山駅の地下ホーム）：駅の中の線路の中心線。電車（campus3dTrains.js）の走る線と高さ・止まる位置をここで上書きし、
// レールとまくらぎを描く（campus3dMesh.js の addTrack）。エディタの描く道具には出さない
export const DETAIL_TYPES = ["floor", "track"];
// checker：市松のタイル（床の grid の向き・大きさ。駅のホーム）、ballast：線路の砂利（暗い灰）
// tile2：1 階のベージュのタイル（近い 2 つの色の市松。grid の大きさ）、brown：赤茶のタイル（1 階のベンチの前の丸い床）。2026-11-12
// tactile：点字ブロックの黄色（部屋の床の色。ホームのふち・誘導の線。2026-11-12 に足した：前は落ちていて描かれなかった）
// IMG_1077：書架通路の平滑な灰色の床は rubber、閲覧席と学習棟の丸い凸模様は studdedRubber。
// herring＝灰色の濃淡のれんがの杉綾敷き（図書館の 1 階のロビー・地下 1 階の入口ホール。grid＝[V の並ぶ向き（度。+x から反時計回り）, れんがの幅 m]。
// 長さは幅の HERRING_K 倍。部屋（rooms）にも grid を書ける。なければ階の grid、それもなければ [0, 0.1]。2026-11-13）
// stone2＝灰色の石のタイル（2 つの近い灰色の市松。grid は checker と同じ、なければ [0, 0.6]。本館の廊下。2026-11-15）
// rose・tan（2026-11-16、本館の地下 1 階。ユーザーの動画 IMG_1381 の 6 分 22 秒〜7 分 30 秒）：生協のつやのあるピンクがかったベージュの床・
// 第2食堂の茶色のタイル（目地の見える 0.45m の市松）
// cvs（2026-11-17、南4号館のセブン-イレブン。ユーザーの動画 IMG_1393）：クリーム色の大きなタイル（2 つの近い色の市松と暗い目地。grid の大きさ、なければ 0.6m）
export const FLOOR_FINISHES = ["paleoak", "oak", "concrete", "takiConcrete", "tile", "grayTile", "carpet", "stone", "white", "plaza", "gravel", "darkgravel", "dark", "checker", "ballast", "tile2", "brown", "tactile", "rubber", "studdedRubber", "herring", "stone2", "ivory", "rose", "tan", "cvs", "navy", "deckwood", "groovedwood", "speckle", "terraceBoards", "marketPlanks", "marketVinyl", "marketTile", "stationHallTile", "stationPlatformTile"];
// psd：ホームドア（固定の箱と、doors の口の引き戸。style "mg" 白にオレンジの帯・オレンジの戸、"om" 窓のある白）、bars：鋼の縦の格子の柵、
// tiles：大きなタイルの市松の壁（下は暗い腰）、dark：暗い壁（トンネル・天井のふちの幕板）
// 2026-11-12（大岡山駅の階段・エスカレーターのまわりと 1 階）：mtile 小さなベージュのタイルの壁（目地・白っぽい縦の帯。階段の壁）、
// wains 腰まで小さなタイル・上は明るい壁（th：タイルの高さ m。1 階）、slat 木の縦の格子（暗い板の前に細い木の棒）、maroon ローソンの
// えんじ色の板、wtile 白いタイルの壁（エレベーターの前の壁）
// conc 打ち放しのコンクリート（P コンの穴）、wbrick 白いれんが（附属図書館の地下。2026-11-13）
// hboard（2026-11-15、西5号館の 4 階の製図室）：明るい木の横板張り（板の継ぎ目の暗い溝 0.16m おき）
// rbrick（2026-11-15、西1号館の玄関ホール・廊下。写真 w1ent4・w1AED1）：茶色のれんがの腰壁（th：れんがの高さ m。なしは 2.4）、上は白いしっくい
export const FLOOR_WALL_KINDS = ["wall", "ext", "glass", "curtain", "mesh", "rail", "low", "psd", "bars", "tiles", "dark", "mtile", "wains", "slat", "maroon", "wtile", "conc", "wbrick", "hboard", "rbrick", "bstone", "vboard", "lattice"];
// vboard・lattice（2026-11-18、70周年記念講堂の客席）：vboard あたたかい色の木の縦板張り（0.14 m おきの継ぎ目）、lattice 白い格子（0.24 m の升目）
// tentsofa（2026-11-10、ユーザー「ソファー違いすぎ」）：両側に座れる低いソファー。4 点の四角の 1 本目の辺が長さ（背のてっぺんの線）、
// 両側に座面、まん中に 2 枚の背もたれがもたれ合ったテントの形（z1 がてっぺん）、細い金属の脚（Taki の 1 階のラウンジ・写真 S__47226944）
// column（駅のホームの丸柱：4 点の四角に内接する円。下から赤茶・オレンジと黄の市松の帯・クリーム色のタイル、上に白い丸い笠）、
// bench（オレンジの座面が並ぶベンチ。1 本目の辺の左が前）、board（吊り下げの発車標：暗い箱に 2 段の光る字の帯。1 本目の辺の左が表）、
// light（天井の照明の帯：白く光る板）
// 2026-11-12（大岡山駅の階段の上・1 階）：soffit 段々の天井の箱（下の面に丸い照明）、sdoor 壁の鉄の扉（1 本目の辺の面が表）、
// gate 自動改札機（長い辺が通る向き。color は横の板：ピンク・銀）、cyl 丸い柱（4 点の四角に内接。color・split より上は color2）、
// locker コインロッカー、machine 機械（券売機・精算機。color の箱、1 本目の辺の面に画面）、arrow 床の矢印（暗い四角に color の矢印。
// 1 点目 → 2 点目の向き）、poster 額の広告（1 本目の辺の面。color 中・color2 額）、dlight 天井の丸い照明、hatch 天井の点検口、
// hydrant 消火栓の箱（白い箱に赤い灯）、rack パンフレットの棚（1 本目の辺の面に色とりどりの冊子）
// 2026-11-12（Taki Plaza 2 階の学習スペース。ユーザー「6,7,8,9,10 の机。数がおかしい」）：椅子とソファー。どれも 4 点の四角の 1 本目の辺が背、
// z1 が背のてっぺん。chair 殻の椅子（座面と背が color の一枚・脚は color2 の細い金属）、woodchair 木の枠の椅子（color2 の枠・脚・背の横木、
// color の座面＝編んだ座など）、lounge ソファー・ひじ掛けいす（color の布の台・座・背・ひじ掛け、color2 の短い脚。長い四角ならソファー）
// 2026-11-12（Taki Plaza 地下 2 階のキッチンとイベントスペース。動画 IMG_1063）：どれも 4 点の四角の 1 本目の辺が前。microwave 電子レンジ、
// drinks 自販機（前に商品の窓）、stool 背のない高い椅子（楕円の座 color・木の脚 color2）、tatamibox 畳の台（合板の側面・2 枚の畳。color は畳）、
// wboard 移動式のホワイトボード（1 本目の辺が板の面）、bincab ゴミ箱の棚（0.6m ごとの区画）、aframe A 型の看板、louver 黒いがらり
// 2026-11-13（附属図書館の入口・動画 IMG_1077）：flapgate フラップゲート（4 点の四角の長い向きが通る向き。ステンレスの台・暗いガラスの天板・
// 青い灯・たたんだガラスの羽。z1 は台の高さ）、secgate 防犯ゲート（白い枠の板。長い向きが板の幅、z1 が高さ）、
// wedge 斜めの板の屋根（附属図書館 地下 1 階の三角の階段の口のコンクリートの斜めの屋根：zs＝形の点ごとの上の面の高さ（床から m。平らな面）、
// thick 板の厚さ、open 側の面を描かない辺の番号（口）。側の面は z0 から上の面まで。歩くときは上れない・側の面は壁）
// 2026-11-15（西5号館の食堂つばめテラス・動画 IMG_1078）：globe 吊り下げの白い球の照明（形のまん中に直径 z1 − z0 の球、上の天井までのコード）、
// duct 天井のむき出しの丸いダクト（亜鉛めっきの銀色。1 点目 → 2 点目の向きが軸、直径は z1 − z0、両はしは閉じる）、cassette 天井の空調の
// カセット（白い四角の板に灰色の吸い込みの格子。上の面が z1）、belt ポールとベルトの仕切り（4 点の細長い四角の 1 本目の辺の両はしに
// 銀色のポール、あいだに青いベルト。高さ z1）、tray 天井のはしご形の白いケーブルラック（4 点の細長い四角の長い向きに両わきの板・0.3m ごとの横木。
// 板の高さ z1 − z0）。table の color2 は脚、color3 は 1 本脚の足もとの丸い台。woodchair の color3 は背の板
// 2026-11-15（西5号館の 4 階の製図室・JIA の写真 07-01_W5_77）：cabinet 作り付けの木の収納（1 本目の辺が前。扉の継ぎ目の線 n 枚・足もとの
// 暗い台・取っ手。色は color）。4 点の table の color3 は天板のふちの帯（白い天板に木のふち）

export const FLOOR_ITEM_KINDS = ["box", "wood", "white", "dark", "grey", "sofa", "seat", "green", "screen", "glow", "counter", "layered", "platform", "table", "shelf", "kitchen", "vending", "piano", "red", "orange", "art", "core", "lift", "toilet", "tube", "disc", "slats", "walnut", "chalk", "lamp", "bentwood", "mat", "tatami", "steel", "liftdoor", "tentsofa", "column", "bench", "board", "light", "soffit", "sdoor", "gate", "cyl", "locker", "machine", "arrow", "poster", "dlight", "hatch", "hydrant", "rack", "tvm", "chair", "woodchair", "lounge", "microwave", "drinks", "stool", "tatamibox", "wboard", "bincab", "aframe", "louver", "cubeshelf", "openshelf", "mathclock", "woodcut", "woodsign", "note", "stars", "stack", "flapgate", "secgate", "wedge", "globe", "duct", "cassette", "belt", "tray", "cabinet", "cooler", "chiller", "freezer", "register", "coffee", "atm", "crates", "hotcase", "tseat", "glazedleaf", "glassart", "servery", "helmetRack", "noticeboard", "sash", "market"];
// tseat（2026-11-18、70周年記念講堂）：劇場の椅子。4 点の四角の 1 本目の辺が背、z1 が背のてっぺん。color 布・color2 袖（ひじ掛け）・color3 背の木の板
// 2026-11-17（南4号館のセブン-イレブン。ユーザーの動画 IMG_1393）：どれも 4 点の四角の 1 本目の辺が前。cooler 飲み物の冷蔵ケース（ガラスの扉 n 枚・
// 中の棚とボトル・上の帯 color）、chiller 多段のオープンケース（おにぎり・弁当。low なら腰の高さの平台）、freezer 平型の冷凍ケース、register レジ、
// coffee コーヒーマシン（color の箱）、atm ATM、crates 番重・コンテナの山（color・n 段）、hotcase レジの上のホットケース（campus3dInterior の addStoreItem）
// 板を重ねた切り抜き（woodcut）の形（campus3dInterior の WOODCUT_SHAPES）
export const WOODCUT_SHAPE_KEYS = ["man", "woman", "bldg", "lift", "world"];
const FLOOR_ITEM_STYLES = {
  gate: ["stationGate"],
  tvm: ["stationTicket", "stationCharge"],
  machine: ["stationFare", "stationTicketPanel"],
  bench: ["stationSeat", "waitingSeat"],
  locker: ["stationLocker"],
  layered: ["serviceDesk", "cafeBar", "cafeCupboard"],
  tube: ["jetDiffuser"],
  art: ["picody", "ceramicRelief", "galleryPlaster", "acousticShell", "stageWing", "auditoriumSpeaker"],
  board: ["picodyDisplay", "reliefPlaque", "caseCaption", "plazaDirectory", "cafeName", "cafeDoorName"],
  market: Object.keys(MARKET_STYLES),
  table: ["slab", "branchSlab", "seminar", "study", "railCounter", "tripod", "readingLamp", "carrel", "groupStudy", "marketStand", "plazaModel", "lobbyShowcase", "bistro", "cafeSquare", "cafePedestal", "cafeHigh", "lobbyLow"],
  chair: ["seminar", "swivel", "readingShell", "bucket", "cafeSlat"],
  tseat: ["auditorium"],
  stack: ["books", "journals", "wallShelf"],
  light: ["suspended", "galleryTrack", "stageBatten", "cafePendant", "brassBell"],
  woodchair: ["webbed", "plywood", "bentShell", "paddedArms", "cafeHoop", "cafeBow"],
  lounge: ["wrap", "folded"],
  toilet: ["tank", "bowl", "urinal", "vanity"],
  steel: ["mirror", "stationBin"],
  white: ["stallDoor", "stationBoard", "cafeTimber", "foldedGate"],
  aframe: ["cafeMenu", "cafeLunch"],
  woodsign: ["slats", "fascia", "hangingLetters"],
  drinks: ["lit", "takiVending"],
  bincab: ["openBin", "takiSorting", "takiLinedBin"],
  soffit: ["plain"],
  hatch: ["grille", "floorDiffuser", "waitingCanopy", "stationWayfinding", "stationTicketBank"],
  hydrant: ["flush"],
  sdoor: ["staff", "swingWindow"],
  openshelf: ["printer"],
  box: ["rock"],
  screen: ["kiosk"],
  poster: ["flowers", "exit", "stationTicketNotices"],
  mat: ["studs", "queue", "arcadePavers", "plazaDrain", "entryRib", "vestibuleGrate"],
  hotcase: ["pastryGlass"],
  crates: ["baskets", "cartons"],
  stool: ["chromeRing"],
  register: ["storePOS"],
  atm: ["sevenBank"],
  coffee: ["sevenCafe", "espressoBar"],
  noticeboard: ["whiteboard"],
};
// escalator：エスカレーター（黒い段に黄色い線・ステンレスの側板）、oak：オークの段に段の鼻のステンレスの帯（2026-11-12。外の階段の
// 材質 oak と同じ見え方：Taki の明かり取りの大階段はガラスの外と中で一続き）
// rubber：黒いゴムの踏面に明るい灰の段鼻（附属図書館。2026-11-13）、glass：暗い鉄の枠にすりガラスの踏面（附属図書館の地下 2 階から
// 地下 1 階への東の階段。動画 IMG_1077 の 570〜584 秒）
export const FLOOR_STAIR_KINDS = ["wood", "white", "stone", "escalator", "oak", "paleoak", "rubber", "glass"];
export const FLOOR_RAIL_KINDS = ["mesh", "rail", "glass", "expanded"];
export const TYPE_LABEL = { terrace: "平地", slope: "坂道", stairs: "階段", wall: "壁", bridge: "橋", passage: "通り抜け", building: "建物", road: "道路", surface: "路面", marking: "白線", crosswalk: "横断歩道", tree: "木", signal: "信号機", sign: "看板", floor: "階（建物の中）", track: "線路（駅の中）" };
// 路面と白線の種類（色・幅は campus3dPaint.js）
export const SURFACE_KIND_KEYS = ["road", "darkAsphalt", "walk", "plaza", "tile", "deck", "red", "green", "zebra", "gravel", "stones", "brick", "darkbrick", "redbrick", "wood", "lawn", "slab", "soil", "blue", "shrubs", "turf", "grove", "yard", "court", "courtApron", "pond"];
export const MARKING_KIND_KEYS = ["solid", "dashed", "stop", "yellow", "wide", "tactile", "tactileWarning", "groove", "arrow", "orange", "thin", "text"];
// 壁の種類（なしは壁）：生け垣・縦の格子の柵・ガードパイプ
export const WALL_KIND_KEYS = ["hedge", "fence", "rail", "glass", "slant", "xbrace", "bench", "chain", "mesh", "bollards"];
export const CENTER_KIND_KEYS = ["dashed", "solid", "yellow", "none"];
// 木の形（campus3dMesh.js の addTree）：枝の広がる木（ケヤキなど）・丸い木（クスノキ・サクラなど）・イチョウ・針葉樹
export const TREE_KIND_KEYS = ["broad", "round", "ginkgo", "conifer", "cherry", "cedar", "palm"];
// 階段の段の材質・坂の両わきの壁の材質（campus3dMesh.js の色）。なしはコンクリート
// oak（2026-11-12、ユーザー「階段の材質は基本は木だけど縁が金属」＋写真 S__47366149：Taki Plaza の明かり取りの大階段）：明るいオークの段に、
// 段の鼻（下の段との境）のステンレスの帯（踏面のふち 4.5cm と蹴上げの上 3.5cm）。wood は外の木のデッキの古びた段（灰がかった色）のまま
// granite は御影石（桃色がかった灰の踏面・赤茶の蹴上げ・鼻に 2 本のすべり止めの線）、nonslip はコンクリートの段の鼻に 2 本のすべり止めの線（2026-11-16、
// 動画 IMG_1382 の西8号館・西1号館の前の階段）
export const STAIRS_MATERIALS = ["wood", "stone", "brick", "oak", "granite", "nonslip", "checker", "clayMosaic", "castLog"];
export const STAIRS_MATERIAL_LABEL = { "": "コンクリート", wood: "木", stone: "石", brick: "れんが", oak: "オーク（縁が金属）", granite: "御影石（赤茶の蹴上げ）", nonslip: "コンクリート（すべり止めの線）", clayMosaic: "素焼き色のモザイクタイル", castLog: "擬木の丸太と杭" };
// 建物の窓・扉の種類（campus3dMesh.js の addWindows）：ガラス・奥の暗いガラス・格子・扉・ガラスの扉
export const WINDOW_KINDS = ["glass", "dark", "grille", "door", "glassdoor", "frost", "autodoor", "opening"];
// 建物の壁と屋根の材質（campus3dMesh.js の色）：さびた鉄・穴あきの金属板・ステンレス。なしは地図の建物の色
export const BUILDING_MATERIALS = ["rust", "perforated", "steel", "darkbrick", "stone", "green", "red", "concrete", "glazed", "granite", "tile", "brick", "terracotta", "darkgranite", "bronze", "taupe", "blue", "rose", "beige", "yellow", "charcoal"];
// 空中の板（panels）の見た目：穴あきの金属板・ガラス・ステンレス・暗い鋼・建物の色
export const PANEL_KINDS = ["perforated", "glass", "steel", "dark", "wall", "white", "red", "brick", "granite", "clear", "tinted", "pickets", "ashlar", "timber", "frost", "castArch", "formwork", "clayScreen", "foldedSash", "faceBrick", "boardForm"];
export const CURB_W = 0.32; // ガラスの手すり（wall の glass）の下の石の縁石の幅 m
// 縁石の幅：斜めの格子は足もとの幅より 0.15m 広く（少なくとも CURB_W）
export const curbWidth = (f) => (f.kind === "slant" ? Math.max(CURB_W, f.thickness + 0.15) : CURB_W);
export const RAIL_REACH = 1.5; // ガラスの手すり・rim の柵の足もとの高さを測る、線から両わきへの距離 m（railGround。盛った平地の壁の帯 WALL_T より広く）
export const DECK_FASCIA = 0.15; // ウッドデッキの縁（平地の面の deck）の木の板の高さ m
export const DECK_POST = 1.2; // ウッドデッキの縁の下の束の間隔 m
// 地面に貼る塗り（道路・路面・白線・横断歩道）
export const isPaint = (type) => type === "road" || type === "surface" || type === "marking" || type === "crosswalk";
// redtile（2026-11-15、西3号館の 3 階の玄関へ渡る橋）：赤茶の床タイル
export const SURFACE_LABEL = { walk: "歩道", street: "車道", rail: "線路", deck: "木の床", redtile: "赤茶のタイル", checkerplate:"縞鋼板" };
// 地面の形を変える（標高タイルに焼き込む）種類（ねじれた面のある建物も、面の下とふちの外の地面を変える）
export const burnsGround = (f) => f.type === "terrace" || f.type === "slope" || f.type === "stairs" || f.type === "dig" || (f.type === "surface" && !!f.grade) || (f.type === "building" && Array.isArray(f.shells) && f.shells.length > 0);
// 帯（中心線と幅）でなく、囲む範囲（多角形）の種類
export const isArea = (type) => type === "terrace" || type === "surface" || type === "building" || type === "floor";
// 点1つで置く種類
export const isPoint = (type) => type === "tree" || type === "signal" || type === "sign";
// 形に要る点の数
export const minPoints = (type) => (isArea(type) ? 3 : isPoint(type) ? 1 : 2);

// 種類ごとの既定値（m）
export const DEFAULTS = {
  terrace: { elev: null, side: 0 },
  slope: { width: 4, side: 0, corner: false },
  stairs: { width: 2, side: 0, riser: 0.16, rails: [0, 1], corner: true },
  wall: { height: 1.2, thickness: 0.3 },
  bridge: { width: 4, thickness: 0.8, railing: true, piers: false, surface: "walk" },
  passage: { width: 4, height: 3 },
  building: { height: 10 },
  road: { width: 7, lanes: 2, center: "dashed", edge: true, walk: [2.5, 2.5] },
  surface: { kind: "plaza" },
  marking: { kind: "solid" },
  crosswalk: { width: 4 },
  tree: { height: 10, crown: 8, kind: "broad" },
  signal: { height: 5.5, arm: 3.5, bearing: 90, face: 180, peds: [] },
  sign: { bearing: 0, width: 2, height: 0.5, thickness: 0.15, z: 0.5, tilt: 0, style: "steel", legs: 2, lines: [], rules: [], logo: null },
  floor: { level: "1F", order: 0, z: 0, height: 3.5, slab: 0.3, finish: "oak" },
  track: { blend: 60 },
};
// bronze：青さびのブロンズの銘板（浮き出た暗い字と縁。東工大時代の正門の「東京工業大學」。2026-11-16）
export const SIGN_STYLES = ["steel", "white", "notice", "dark", "red", "cream", "green", "seven", "sevenstand", "hazard", "bronze"];
// 立体地図で文字・図形・階平面から描く案内板。以前の保存データの名前は変えない。
export const SIGN_PRINTS = new Set(["libraryGuide","tsubameNotice","takiCafeLunch","takiCafeDrinks"]);
export const SURFACE_PRINT_IMAGES = {
  ivoryStackTile: "/map-3d/w9-ivory-tile.webp",
  sandStackTile: "/map-3d/w9-sand-tile.webp",
  slottedSoffit: "/map-3d/w9-slotted-soffit.webp",
  sevenShop: "/map-3d/seven-shop.webp",
  ochreBrick: "/map-3d/seven-brick.webp",
};
// 看板の絵（icons の種類。campus3dSignText の SVG の形）：man 男・woman 女・wheel 車いす・baby おむつ替え・ostomy オストメイト・esc エスカレーター・
// lift エレベーター・exit 非常口の人・arrow 矢印（右向き。rotate は種類の名前 arrowL / arrowU / arrowD / arrowUL / arrowDL / arrowUR / arrowDR）・
// uturn 戻る矢印・drink 飲み物・onigiri おにぎり・sandwich サンドイッチ・cigarette たばこ
export const SIGN_ICONS = ["man", "woman", "wheel", "baby", "ostomy", "esc", "lift", "exit", "arrow", "arrowL", "arrowU", "arrowD", "arrowUL", "arrowDL", "arrowUR", "arrowDR", "uturn", "drink", "onigiri", "sandwich", "cigarette", "tokyu"];
// 看板の文字に使える字（campus3dMesh.js の GLYPHS にある字）
export const SIGN_CHARS = /[A-Z0-9&.'\- <>東京科学大岡山駅中央改札急病院南北口前交番四川屋台華菜房あんの指圧鍼灸酒銀行最短分工業學]/;
export const LOGO_KINDS = ["isct", "mcd", "tokyu", "tokyustore", "seven"];
// 入力できる範囲（m）
export const RANGE = {
  height: [0.1, 40], thickness: [0.05, 5], width: [0.5, 60], side: [0, 30], riser: [0.08, 0.4], z: [-30, 60], elev: [-50, 200], base: [0.5, 80], shift: [-30, 30],
  crosswalk: [1, 12], angle: [0, 180], lanes: [1, 8], walk: [0, 15], bheight: [0.1, 250], theight: [1, 40], crown: [1, 30], eave: [0, 10], step: [0.1, 5],
};
const clampTo = (v, [lo, hi], dflt) => (Number.isFinite(+v) ? Math.min(hi, Math.max(lo, +v)) : dflt);

const DEG = Math.PI / 180;

// ── データの読み込み・書き出し ──
const round7 = (v) => Math.round(v * 1e7) / 1e7;
const round2 = (v) => Math.round(v * 100) / 100;
export const newId = (type) => `${type[0]}${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;

// 平地の辺の面の見た目（faces の1つ）を整える。ガラスもれんがもなければ null
function normalizeFace(fc) {
  if (!fc || typeof fc !== "object") return null;
  const ok = (v) => v != null && v !== "" && Number.isFinite(+v);
  const out = {};
  if (ok(fc.glass) && +fc.glass > 0) {
    out.glass = round2(clampTo(fc.glass, [0.3, 60], 3));
    if (ok(fc.base) && +fc.base > 0) out.base = round2(clampTo(fc.base, [0, out.glass - 0.3], 0));
    if (fc.frost) out.frost = true;
    if (ok(fc.pitch)) out.pitch = round2(clampTo(fc.pitch, [0.3, 10], 1.5));
    const rows = (Array.isArray(fc.rows) ? fc.rows : []).filter(ok).map((v) => round2(+v)).filter((v) => v > (out.base || 0) && v < out.glass).sort((a, b) => a - b);
    if (rows.length) out.rows = rows.slice(0, 8);
    const doors = (Array.isArray(fc.doors) ? fc.doors : []).filter((d) => Array.isArray(d) && d.length === 2 && d.every(ok))
      .map((d) => [Math.min(+d[0], +d[1]), Math.max(+d[0], +d[1])].map((v) => Math.round(clampTo(v, [0, 1], 0) * 1000) / 1000))
      .filter((d) => d[1] > d[0]);
    if (doors.length) out.doors = doors.slice(0, 8);
    if (doors.length && fc.auto === true) out.auto = true; // 扉は自動ドア（campus3dDoors.js：近づくと開くガラスの引き戸）
    if (out.auto && fc.swing === true) out.swing = true; // 縦の引手を持つ両開き戸
  }
  if (fc.brick) out.brick = true;
  if (fc.deck) {
    out.deck = true;
    if (ok(fc.postPitch)) out.postPitch = round2(clampTo(fc.postPitch, [0.3, 3], DECK_POST));
  }
  if (fc.wall === true) out.wall = true;
  return Object.keys(out).length ? out : null;
}

// 平地の辺ごとの面（faces）を、点を足す・消すのに合わせる（扉の位置は辺の上の割合なので、分けた・つないだ辺の上の位置に直す）。
// 足す：辺 i をまん中で2つに（どちらも元の面）。消す：点 v の前後の辺を1つに（前の辺に面があればその面、なければ後ろの辺の面。
// 扉は両方から）。lens は消す前の辺の長さ
const withDoors = (fc, doors) => {
  const { doors: _, ...rest } = fc;
  return doors.length ? { ...rest, doors } : rest;
};
export function facesInsert(faces, i) {
  if (!faces) return faces;
  const fc = faces[i];
  const half = (lo) => (!fc ? fc : withDoors(fc, (fc.doors || []).map(([a, b]) => [Math.max(a, lo), Math.min(b, lo + 0.5)]).filter(([a, b]) => b - a > 1e-3).map(([a, b]) => [(a - lo) * 2, (b - lo) * 2])));
  return [...faces.slice(0, i), half(0), half(0.5), ...faces.slice(i + 1)];
}
export function facesDelete(faces, v, lens) {
  if (!faces) return faces;
  const n = faces.length;
  const a = (v - 1 + n) % n;
  const [A, B] = [faces[a], faces[v]];
  const L = lens[a] + lens[v] || 1;
  const doors = [...(A?.doors || []).map((d) => d.map((t) => (t * lens[a]) / L)), ...(B?.doors || []).map((d) => d.map((t) => (lens[a] + t * lens[v]) / L))];
  const merged = A || B ? withDoors(A || B, doors) : null;
  return v === 0 ? [...faces.slice(1, n - 1), merged] : [...faces.slice(0, v - 1), merged, ...faces.slice(v + 1)];
}

// 1つの構造物を整える（足りない値は既定値、範囲外は範囲内に）。使えないものは null
export function normalizeFeature(f) {
  if (!f || !(FEATURE_TYPES.includes(f.type) || DETAIL_TYPES.includes(f.type)) || !Array.isArray(f.coords)) return null;
  const coords = f.coords
    .filter((c) => Array.isArray(c) && Number.isFinite(+c[0]) && Number.isFinite(+c[1]))
    .map((c) => [round7(+c[0]), round7(+c[1])]);
  // 範囲は閉じずに持つ（最後の点が最初と同じなら外す）
  if (isArea(f.type) && coords.length > 1 && coords[0][0] === coords[coords.length - 1][0] && coords[0][1] === coords[coords.length - 1][1]) coords.pop();
  if (coords.length < minPoints(f.type)) return null;
  const d = DEFAULTS[f.type];
  const out = { id: typeof f.id === "string" && f.id ? f.id : newId(f.type), type: f.type, name: typeof f.name === "string" ? f.name.slice(0, 80) : "", coords };
  if (f.osm) out.osm = String(f.osm);
  // いつからいつまであるか（タイムスリップ。from・until は日本時間の "YYYY-MM-DD"。featuresAt）
  const fromDay = normDay(f.from);
  const untilDay = normDay(f.until);
  if (fromDay) out.from = fromDay;
  if (untilDay && !(fromDay && untilDay <= fromDay)) out.until = untilDay;
  if (f.type === "terrace") {
    out.elev = f.elev != null && Number.isFinite(+f.elev) ? round2(clampTo(f.elev, RANGE.elev, 0)) : null;
    out.side = round2(clampTo(f.side, RANGE.side, d.side));
    // 土台の各辺から板の外端までの張り出し。隣の床やスロープ上端に接する辺は 0m。
    if (Array.isArray(f.deckRim) && f.deckRim.length === coords.length && f.deckRim.every(Number.isFinite)) {
      out.deckRim = f.deckRim.map(d => round2(Math.max(0, Math.min(WALL_T, d))));
    }
    // 辺ごとの面の見た目（ガラス・れんが）。どの辺もふつうの壁ならなし
    const faces = Array.isArray(f.faces) ? coords.map((_, i) => normalizeFace(f.faces[i])) : [];
    if (faces.some(Boolean)) out.faces = faces;
    const beams = (Array.isArray(f.beams) ? f.beams : []).map((b) => {
      const bc = Array.isArray(b?.coords) ? b.coords.filter((q) => Array.isArray(q) && Number.isFinite(+q[0]) && Number.isFinite(+q[1])).map((q) => [round7(+q[0]), round7(+q[1])]) : [];
      if (bc.length !== 2 || (bc[0][0] === bc[1][0] && bc[0][1] === bc[1][1])) return null;
      const ob = { coords: bc, width: round2(clampTo(b.width, [0.1, 5], 0.5)), depth: round2(clampTo(b.depth, [0.1, 10], 1)) };
      if (b.top != null && b.top !== "" && Number.isFinite(+b.top)) ob.top = round2(clampTo(b.top, [0, 60], 0));
      return ob;
    }).filter(Boolean).slice(0, 8);
    if (beams.length) out.beams = beams;
    if (f.ceiling != null && f.ceiling !== "" && Number.isFinite(+f.ceiling) && +f.ceiling > 0) out.ceiling = round2(clampTo(f.ceiling, [1, 30], 3));
    if (out.ceiling && Array.isArray(f.tunnelLane)) {
      const lane = ptsOf(f.tunnelLane, 40);
      if (lane.length >= 2) out.tunnelLane = lane;
    }
    // 壁の上の面の色：なしは自動（壁の外の高い側の路面の色。路面がなければ壁の色）、"wall" は壁の色、ほかは路面の種類の色
    if (f.wallTop === "wall" || SURFACE_KIND_KEYS.includes(f.wallTop)) out.wallTop = f.wallTop;
  } else if (f.type === "wall") {
    out.height = round2(clampTo(f.height, RANGE.height, d.height));
    out.thickness = round2(clampTo(f.thickness, RANGE.thickness, d.thickness));
    if (WALL_KIND_KEYS.includes(f.kind)) out.kind = f.kind; // 生け垣（緑で、上がでこぼこ）・柵（縦の格子。向こうが透ける）・ガードパイプ
    if (out.kind === "rail" && f.style === "return") out.style = "return";
    if (out.kind === "rail" && f.bars === 3) out.bars = 3;
    if (out.kind === "chain" && f.style === "tubular") out.style = "tubular";
    if (out.kind === "chain" && f.style === "cableNet") out.style = "cableNet";
    if (out.kind === "mesh" && f.coating === "white") out.coating = "white";
    if (!out.kind && Number.isFinite(f.crest)) out.crest = round2(clampTo(f.crest, RANGE.elev, 0));
    if (out.kind === "bench" && coords.length === 2 && f.style === "cantilever") out.style = f.style;
    if (out.kind === "bench" && f.style === "treeSeat" && coords.length >= 4 &&
        coords[0][0] === coords.at(-1)[0] && coords[0][1] === coords.at(-1)[1]) out.style = f.style;
    // ガラスの手すり・斜めの格子の下の石の縁石（ガラス・棒が 0.2m は残る高さまで）
    if ((out.kind === "glass" || out.kind === "slant") && f.curb != null && f.curb !== "" && Number.isFinite(+f.curb) && +f.curb > 0) out.curb = round2(clampTo(f.curb, [0.05, Math.max(0.05, Math.min(1.5, out.height - 0.2))], 0.3));
    if (["fence", "rail", "xbrace", "chain", "mesh", "hedge"].includes(out.kind) && f.rim) out.rim = true;
    if (["xbrace", "chain", "mesh"].includes(out.kind) && Number.isFinite(+f.bay) && f.bay != null && f.bay !== "") out.bay = round2(clampTo(f.bay, [0.5, 6], out.kind === "xbrace" ? 1.8 : 2));
    if (["chain", "mesh", "rail"].includes(out.kind) && Number.isFinite(+f.base) && +f.base > 0) out.base = round2(clampTo(f.base, [0, 20], 0));
    // テラス上の柵は建物と同じ基準点から高さを測る。
    if ((out.base || out.kind === "rail") && Array.isArray(f.groundRef) && f.groundRef.length === 2 && f.groundRef.every(Number.isFinite)) out.groundRef = f.groundRef.map(round7);
    if (out.kind === "slant" && (f.upright === "left" || f.upright === "right")) out.upright = f.upright;
    // 斜めの格子の棒の傾き（点ごと。なければ 10 度）
    if (out.kind === "slant" && Array.isArray(f.leans) && f.leans.some((v) => v != null && v !== "" && Number.isFinite(+v))) {
      out.leans = coords.map((_, i) => (f.leans[i] != null && f.leans[i] !== "" && Number.isFinite(+f.leans[i]) ? round2(clampTo(f.leans[i], [0, 60], 10)) : 10));
    }
  } else if (f.type === "signal") {
    out.coords = coords.slice(0, 1);
    out.height = round2(clampTo(f.height, [2.5, 12], d.height));
    out.arm = round2(clampTo(f.arm, [0, 12], d.arm));
    const deg = (v) => Math.round((((+v % 360) + 360) % 360) * 10) / 10;
    out.bearing = Number.isFinite(+f.bearing) && f.bearing !== null && f.bearing !== "" ? deg(f.bearing) : d.bearing;
    out.face = f.face === null || f.face === "" ? null : Number.isFinite(+f.face) && f.face !== undefined ? deg(f.face) : d.face;
    out.peds = (Array.isArray(f.peds) ? f.peds : []).filter((v) => v !== null && v !== "" && Number.isFinite(+v)).map(deg).slice(0, 4);
  } else if (f.type === "sign") {
    out.coords = coords.slice(0, 1);
    const deg = (v) => Math.round((((+v % 360) + 360) % 360) * 10) / 10;
    out.bearing = Number.isFinite(+f.bearing) && f.bearing !== null && f.bearing !== "" ? deg(f.bearing) : d.bearing;
    out.width = round2(clampTo(f.width, [0.2, 12], d.width));
    out.height = round2(clampTo(f.height, [0.1, 5], d.height));
    out.thickness = round2(clampTo(f.thickness, [0.01, 1], d.thickness));
    out.z = round2(clampTo(f.z, [0, 40], d.z)); // 屋上の看板も
    // 地下の看板（駅のホーム。2026-11-11）：elev は z の基準の標高（なければ置いた点の地面）、lit は照明のある屋内の色（光を受けない）
    if (f.elev != null && f.elev !== "" && Number.isFinite(+f.elev)) out.elev = round2(clampTo(f.elev, [-50, 200], 0));
    if (f.lit === true) out.lit = true;
    out.tilt = round2(clampTo(f.tilt, [-30, 80], d.tilt));
    out.style = SIGN_STYLES.includes(f.style) ? f.style : d.style;
    if (out.style === "notice" && f.bandColor === "blue") out.bandColor = "blue";
    out.legs = Math.round(clampTo(f.legs, [0, 4], d.legs));
    const W = out.width, H = out.height;
    out.lines = (Array.isArray(f.lines) ? f.lines : []).map((l) => {
      const text = typeof l?.text === "string" ? [...l.text.toUpperCase()].filter((ch) => SIGN_CHARS.test(ch)).join("").slice(0, 40) : "";
      if (!text.trim()) return null;
      const o = { text, x: round2(clampTo(l.x, [0, W], 0)), y: round2(clampTo(l.y, [0, H], 0)), size: round2(clampTo(l.size, [0.01, H], Math.min(0.2, H))) };
      // kx：字の横の縮め（1 より小さいと縦長の字。銘板の鋳物の字）
      if (l.kx != null && l.kx !== "" && Number.isFinite(+l.kx) && Math.abs(+l.kx - 1) > 0.005) o.kx = round2(clampTo(l.kx, [0.3, 2], 1));
      return o;
    }).filter(Boolean).slice(0, 8);
    out.rules = (Array.isArray(f.rules) ? f.rules : []).filter((r) => Array.isArray(r) && r.length === 4 && r.every((v) => Number.isFinite(+v)))
      .map((r) => [round2(clampTo(r[0], [0, W], 0)), round2(clampTo(r[1], [0, H], 0)), round2(clampTo(r[2], [0, W], 0)), round2(clampTo(r[3], [0, H], 0))]).slice(0, 8);
    const lg = f.logo;
    const lk = Array.isArray(lg) && lg.length === 4 && LOGO_KINDS.includes(lg[3]) && lg[3] !== "isct" ? lg[3] : null;
    out.logo = Array.isArray(lg) && (lg.length === 3 || lk) && lg.slice(0, 3).every((v) => Number.isFinite(+v)) && +lg[2] > 0
      ? [round2(clampTo(lg[0], [0, W], 0)), round2(clampTo(lg[1], [0, H], 0)), round2(clampTo(lg[2], [0.02, H], 0.2)), ...(lk ? [lk] : [])] : null;
    // 2026-11-12（大岡山駅の 1 階・階段の上の広告）：texts（日本語も描ける字：[{ t（字）, x・y（左下・まん中・右下。板の左下の角から m）,
    // h（字の高さ m）, c（色 #rrggbb）, w（あれば横をこの m に詰める）, b（太さ 100〜900）, a（そろえ "l" / "c" / "r"）, led（光る点の粗い字） }]。
    // 画面の字（canvas）を升目にして描く。canvas のないところ（テスト）では描かない）、panels（色の四角：[[x, y, w, h, 色]]）、
    // icons（絵：[[種類, x, y, h, 色]]。SIGN_ICONS）、back（後ろの面にも同じものを左右を入れかえて＝吊り看板の両面）、face（板の色 #rrggbb）、
    // wrap（丸い柱に巻いた看板の半径 m：板は描かず、字・四角を円柱の面に）
    const hx = (v) => (typeof v === "string" && /^#[0-9a-fA-F]{6}$/.test(v) ? v.toLowerCase() : null);
    const texts = (Array.isArray(f.texts) ? f.texts : []).map((t) => {
      const s = typeof t?.t === "string" ? t.t.replace(/[\u0000-\u001f]/g, "").slice(0, 60) : "";
      if (!s.trim() || !hx(t.c)) return null;
      const o = { t: s, x: round2(clampTo(t.x, [0, W], 0)), y: round2(clampTo(t.y, [-0.5, H], 0)), h: round2(clampTo(t.h, [0.01, H + 0.5], 0.1)), c: hx(t.c) };
      const w = numOr(t.w, [0.02, W], W);
      if (w != null) o.w = w;
      if (Number.isFinite(+t.b)) o.b = Math.round(clampTo(t.b, [100, 900], 700) / 100) * 100;
      if (t.a === "c" || t.a === "r") o.a = t.a;
      if (t.led === true) o.led = true;
      return o;
    }).filter(Boolean).slice(0, 40);
    if (texts.length) out.texts = texts;
    const panels = (Array.isArray(f.panels) ? f.panels : []).filter((p) => Array.isArray(p) && p.length === 5 && p.slice(0, 4).every((v) => Number.isFinite(+v)) && hx(p[4]))
      .map((p) => [round2(clampTo(p[0], [0, W], 0)), round2(clampTo(p[1], [0, H], 0)), round2(clampTo(p[2], [0.005, W], 0.1)), round2(clampTo(p[3], [0.005, H], 0.1)), hx(p[4])]).slice(0, 40);
    if (panels.length) out.panels = panels;
    const icons = (Array.isArray(f.icons) ? f.icons : []).filter((p) => Array.isArray(p) && p.length === 5 && SIGN_ICONS.includes(p[0]) && p.slice(1, 4).every((v) => Number.isFinite(+v)) && hx(p[4]))
      .map((p) => [p[0], round2(clampTo(p[1], [0, W], 0)), round2(clampTo(p[2], [0, H], 0)), round2(clampTo(p[3], [0.02, H], 0.2)), hx(p[4])]).slice(0, 24);
    if (icons.length) out.icons = icons;
    if (f.back === true) out.back = true;
    if (hx(f.face)) out.face = hx(f.face);
    if (!f.wrap && MARKET_ART.has(f.relief ?? f.print)) out.relief = f.relief ?? f.print;
    if (!f.wrap && (SIGN_PRINTS.has(f.print) || Object.hasOwn(SHOP_PRINTS, f.print) || tsubameMenuLayout(f.print))) out.print = f.print;
    const wrap = numOr(f.wrap, [0.1, 3], 0);
    if (wrap) out.wrap = wrap;
    // 発車標（2026-11-12）：dep＝[[番線, x, y, 幅]]：その番線の次の 2 本（種別・行き先・時刻）を、時刻表（public/map-3d/departures.json）から
    // 光る字で（campus3dDepartures）。x・y は 1 段目の左下（2 段目は 0.21m 下）
    const dep = (Array.isArray(f.dep) ? f.dep : []).filter((d) => Array.isArray(d) && d.length === 4 && d.every((v) => v !== null && v !== "" && Number.isFinite(+v)))
      .map((d) => [Math.round(clampTo(d[0], [1, 9], 1)), round2(clampTo(d[1], [0, W], 0)), round2(clampTo(d[2], [0, H], 0)), round2(clampTo(d[3], [0.1, W], 1))]).slice(0, 4);
    if (dep.length) out.dep = dep;
    // 東急の発車標の作り（2026-11-18、大岡山駅。campus3dDepartures）：led = { size（字の高さ m）, row（段の間隔 m）,
    // clock（[x, y, 字の高さ]：いまの時刻）, scroll（[x, y, 幅, 字の高さ]：下の段を流れる案内） }。あれば種別は色の札に白い字
    if (dep.length && f.led && typeof f.led === "object") {
      const L = {};
      const fin = (v, lo, hi) => (v !== null && v !== "" && Number.isFinite(+v) ? round2(Math.min(hi, Math.max(lo, +v))) : null);
      const sz = fin(f.led.size, 0.04, 0.4), rw = fin(f.led.row, 0.04, 0.5);
      if (sz) L.size = sz;
      if (rw) L.row = rw;
      const arr = (a, n) => (Array.isArray(a) && a.length === n && a.every((v) => v !== null && v !== "" && Number.isFinite(+v)) ? a.map((v) => round2(+v)) : null);
      const ck = arr(f.led.clock, 3), sc = arr(f.led.scroll, 4);
      if (ck) L.clock = ck;
      if (sc) L.scroll = sc;
      out.led = L;
    }
  } else if (f.type === "tree") {
    out.coords = coords.slice(0, 1);
    out.height = round2(clampTo(f.height, RANGE.theight, d.height));
    out.crown = round2(clampTo(f.crown, RANGE.crown, d.crown)); // 枝の広がり（直径）
    if (Array.isArray(f.grate) && f.grate.length === 2 && f.grate.every(Number.isFinite)) {
      out.grate = [round2(clampTo(f.grate[0], [1.4, 4], 2.2)), round2(f.grate[1] % 180)];
    }
    out.kind = TREE_KIND_KEYS.includes(f.kind) ? f.kind : d.kind;
    if (Number.isFinite(f.trunkDiameter)) out.trunkDiameter = round2(clampTo(f.trunkDiameter, [0.08, 2], 0.6));
    if (out.kind === "cherry" && Number.isFinite(f.forkHeight)) out.forkHeight = round2(clampTo(f.forkHeight, [0.4, out.height * 0.7], 1.6));
    if (f.staked === true) out.staked = true;
  } else if (f.type === "passage") {
    out.width = round2(clampTo(f.width, RANGE.width, d.width));
    out.height = round2(clampTo(f.height, RANGE.height, d.height));
  } else if (f.type === "building") {
    out.height = round2(clampTo(f.height, RANGE.bheight, d.height));
    if (Array.isArray(f.shopfronts)) {
      const fronts = [];
      for (const front of f.shopfronts) {
        if (!STREET_SHOPS.has(front?.shop) || !Array.isArray(front.coords) || front.coords.length !== 2) continue;
        if (!front.coords.every((p) => Array.isArray(p) && p.length === 2 && p.every(Number.isFinite))) continue;
        const coords = front.coords.map((p) => p.map(round7));
        if (coords[0].every((n, i) => n === coords[1][i])) continue;
        const side = { shop: front.shop, coords };
        if (front.returnWall === true) side.returnWall = true;
        fronts.push(side);
      }
      if (fronts.length) out.shopfronts = fronts;
    }
    if (Array.isArray(f.groundRef) && f.groundRef.length === 2 && f.groundRef.every((v) => v !== null && v !== "" && Number.isFinite(+v))) out.groundRef = [round7(+f.groundRef[0]), round7(+f.groundRef[1])];
    const cuts =(Array.isArray(f.cuts) ? f.cuts : f.slope ? [{ slope: f.slope, low: f.low }] : []).map((c) => {
      const sp = Array.isArray(c?.slope) ? c.slope.filter((q) => Array.isArray(q) && Number.isFinite(+q[0]) && Number.isFinite(+q[1])).map((q) => [round7(+q[0]), round7(+q[1])]) : [];
      if (sp.length !== 2 || (sp[0][0] === sp[1][0] && sp[0][1] === sp[1][1])) return null;
      const cut = { slope: sp, low: round2(clampTo(c.low, [0, out.height], 0)) };
      for (const k of ["rotLow", "rotHigh"]) {
        const v = Number.isFinite(+c[k]) ? Math.round(clampTo(c[k], [-75, 75], 0) * 10) / 10 : 0;
        if (v) cut[k] = v;
      }
      return cut;
    }).filter(Boolean).slice(0, 6);
    if (cuts.length) out.cuts = cuts;
    // かまぼこ形の屋根（arch。2026-11-15、西5号館の製図室の円弧の屋根）：棟の線（coords の 2 点。線の向きは問わない）から左右へ
    // half m のところが軒（height − rise）、あいだは円弧（半径 (half² + rise²) / 2rise）。n は描くときの帯の数（棟から軒までの片側ぶん）
    if (f.arch && typeof f.arch === "object") {
      const ac = Array.isArray(f.arch.coords) ? f.arch.coords.filter((q) => Array.isArray(q) && Number.isFinite(+q[0]) && Number.isFinite(+q[1])).map((q) => [round7(+q[0]), round7(+q[1])]) : [];
      if (ac.length === 2 && (ac[0][0] !== ac[1][0] || ac[0][1] !== ac[1][1]) && Number.isFinite(+f.arch.half) && +f.arch.half > 0 && Number.isFinite(+f.arch.rise) && +f.arch.rise > 0) {
        const half = round2(clampTo(f.arch.half, [0.5, 80], 10));
        out.arch = { coords: ac, half, rise: round2(clampTo(f.arch.rise, [0.05, Math.min(half, out.height)], 1)) };
        if (Number.isFinite(+f.arch.n) && +f.arch.n >= 2) out.arch.n = Math.round(clampTo(f.arch.n, [2, 40], 16));
        if (Number.isFinite(f.arch.seamPitch)) out.arch.seamPitch = round2(clampTo(f.arch.seamPitch,[.25,2],.52));
      }
    }
    // ドーム屋根（dome。2026-11-15、西9号館のディジタル多目的ホールの浅い球の屋根）：頂（coords の 1 点）から half m のところが軒
    // （height − rise）、あいだは球。n は輪の数、m は向きの数（描くときの台形の面の数）
    if (f.dome && typeof f.dome === "object") {
      const dc = Array.isArray(f.dome.coords) ? f.dome.coords.filter((q) => Array.isArray(q) && Number.isFinite(+q[0]) && Number.isFinite(+q[1])).map((q) => [round7(+q[0]), round7(+q[1])]) : [];
      if (dc.length >= 1 && Number.isFinite(+f.dome.half) && +f.dome.half > 0 && Number.isFinite(+f.dome.rise) && +f.dome.rise > 0) {
        const half = round2(clampTo(f.dome.half, [0.1, 80], 10));
        out.dome = { coords: [dc[0]], half, rise: round2(clampTo(f.dome.rise, [0.05, Math.min(half, out.height)], 1)) };
        if (Number.isFinite(+f.dome.n) && +f.dome.n >= 1) out.dome.n = Math.round(clampTo(f.dome.n, [1, 24], 8));
        if (Number.isFinite(+f.dome.m) && +f.dome.m >= 3) out.dome.m = Math.round(clampTo(f.dome.m, [3, 96], 32));
      }
    }
    const carves = (Array.isArray(f.carves) ? f.carves : []).map((cv) => {
      const cs = Array.isArray(cv?.coords) ? cv.coords.filter((q) => Array.isArray(q) && Number.isFinite(+q[0]) && Number.isFinite(+q[1])).map((q) => [round7(+q[0]), round7(+q[1])]) : [];
      if (cs.length > 1 && cs[0][0] === cs[cs.length - 1][0] && cs[0][1] === cs[cs.length - 1][1]) cs.pop();
      if (cs.length < 3) return null;
      const bottom = round2(clampTo(cv.bottom, [0, RANGE.bheight[1]], 3));
      const top = cv.top == null || cv.top === "" || !Number.isFinite(+cv.top) ? null : round2(clampTo(cv.top, [bottom + 0.5, RANGE.bheight[1]], bottom + 3));
      const ok = (v) => v != null && v !== "" && Number.isFinite(+v);
      const perPoint = (arr) => (Array.isArray(arr) && arr.some(ok) ? cs.map((_, i) => (ok(arr[i]) ? round2(clampTo(arr[i], [0, RANGE.bheight[1]], 0)) : null)) : null);
      const out2 = { coords: cs, bottom, top, rail: cv.rail !== false };
      if (cv.finish === "takiCourtDeck") out2.finish = cv.finish;
      if (Number.isInteger(cv.plasterCorner) && cv.plasterCorner >= 0 && cv.plasterCorner < cs.length) out2.plasterCorner = cv.plasterCorner;
      if (cv.boardEaves === true && top == null) out2.boardEaves = true;
      if (cv.lit === true) out2.lit = true;
      if (cv.lit === true && cv.glow === true) out2.glow = true; // 店の明かり：夜も明るい（天井・奥の壁・床が光を受けない明るい色）
      const floors = perPoint(cv.floors);
      const ceils = top == null ? null : perPoint(cv.ceils);
      if (floors) out2.floors = floors;
      if (ceils) out2.ceils = ceils;
      return out2;
    }).filter(Boolean).slice(0, 8);
    if (carves.length) out.carves = carves;
    // 見た目：地面からこの高さまでガラス張り（窓の桟つき）・屋上（緑 / 木の床）・軒（壁から外へ出る屋根の幅）
    if (Number.isFinite(+f.glass) && +f.glass > 0) out.glass = round2(clampTo(f.glass, [0.5, out.height], 3));
    // ガラスにする辺（辺 i は点 i → 点 i+1、最後は最後の点 → 最初の点）。ないか全部なら、どの辺もガラス
    if (out.glass && Array.isArray(f.glassSides) && coords.some((_, i) => f.glassSides[i] === false)) out.glassSides = coords.map((_, i) => f.glassSides[i] !== false);
    // 辺ごとのガラスの上の端（地面から m。数＝水平、[始点, 終点]＝辺に沿ってまっすぐ斜め、null はほかの辺と同じ glass）
    if (out.glass && Array.isArray(f.glassTops) && f.glassTops.some((v) => v != null && v !== "")) {
      const one = (v) => (v != null && v !== "" && Number.isFinite(+v) ? round2(clampTo(v, [-30, out.glass], out.glass)) : null);
      const tops = coords.map((_, i) => {
        const v = f.glassTops[i];
        if (Array.isArray(v) && v.length === 2) {
          const a = one(v[0]);
          const b = one(v[1]);
          return a == null || b == null ? null : a === b ? a : [a, b];
        }
        return one(v);
      });
      if (tops.some((v) => v != null)) out.glassTops = tops;
    }
    // ガラスの縦の桟の間隔（辺ごとに等間隔）・枠の色（light 細い明るい枠）・床の高さの横の桟（地面から m。地下の階はマイナス）
    if (out.glass && Number.isFinite(+f.glassPitch) && +f.glassPitch > 0) out.glassPitch = round2(clampTo(f.glassPitch, [0.5, 6], 1.5));
    if (out.glass && f.glassFrame === "light") out.glassFrame = "light";
    if (out.glass && Number.isFinite(+f.glassBase) && +f.glassBase > 0) out.glassBase = round2(clampTo(f.glassBase, [0, out.glass], 0));
    if (["hishoBase","hisho"].includes(f.sculpture)) out.sculpture = f.sculpture;
    if (coords.length === 4 && (f.streetFixture === "plazaDirectory" || Object.hasOwn(avenueFixtures, f.streetFixture))) {
      out.streetFixture = f.streetFixture;
    }
    if (f.indoor === true) out.indoor = true;
    if (f.indoor === true && f.glow === true) out.glow = true; // 明かりのある店の中の物：昼の色のまま光を受けない（夜も明るい）
    if (out.glass && f.glassFrit) out.glassFrit = true; // ガラスに白いセラミックの点の模様（明るく見える）
    const gRows = out.glass && Array.isArray(f.glassRows) ? f.glassRows.filter((v) => v != null && v !== "" && Number.isFinite(+v) && +v < out.glass).map((v) => round2(Math.max(-30, +v))) : [];
    if (gRows.length) out.glassRows = [...new Set(gRows)].sort((x, y) => x - y).slice(0, 6);
    if (["green", "deck", "glass", "solar", "red", "paving", "planter"].includes(f.roof)) out.roof = f.roof;
    if (out.roof === "deck" && ["terraceBoards", "terraceGrooves"].includes(f.deckFinish)) out.deckFinish = f.deckFinish;
    if ((out.roof === "deck" || out.roof === "paving") && Array.isArray(f.deckGrid) && f.deckGrid.length === 2 && f.deckGrid.every(Number.isFinite) && f.deckGrid[1] > 0) {
      out.deckGrid = [round2((f.deckGrid[0] % 360 + 360) % 360), round2(clampTo(f.deckGrid[1], [0.05, out.roof === "paving" ? 8 : 1], 0.14))];
    }
    if (Number.isFinite(+f.base) && +f.base > 0) {
      out.base = round2(clampTo(f.base, [0.5, out.height - 0.1], 3));
      const gallery = f.lectureArcade;
      if (coords.length === 4 && ["west", "east"].includes(gallery?.side) && Array.isArray(gallery.entrances)) {
        const a = toXY(coords[0]), b = toXY(coords[3]), length = Math.hypot(b[0]-a[0], b[1]-a[1]);
        const entrances = [...new Set(gallery.entrances.filter(s => Number.isFinite(s) && s > .9 && s < length-.9).map(round2))].sort((a,b) => a-b);
        if (entrances.length) out.lectureArcade = { side:gallery.side, entrances, floor:round2(clampTo(gallery.floor, [0, out.base-.2], .13)), edge:round2(clampTo(gallery.edge, [.6, 8], 2.5)) };
      }
      if (Number.isFinite(+f.keel) && +f.keel > 0) out.keel = round2(clampTo(f.keel, [0.01, 3], 0.2));
      if (f.soffit === "wood") out.soffit = "wood"; // 下の面は木（正門わきのガラスの建物の屋根の裏）
      if (f.soffit === "slotted") out.soffit = "slotted"; // 金属の有孔天井
      if (f.soffit === "white") out.soffit = "white"; // 下の面は白い天井（西5号館の 2 階の通路の上のひさし。2026-11-15）
      if (out.keel && Array.isArray(f.keelSides) && coords.some((_, i) => f.keelSides[i] === false)) out.keelSides = coords.map((_, i) => f.keelSides[i] !== false);
      // keelMin：船底の下の面はこの高さ（地面から m）より下がらない（附属図書館の学習棟：幅の広い北の部分は 1 階のロビーの平らな天井。2026-11-13）
      if (out.keel && Number.isFinite(+f.keelMin) && +f.keelMin > 0) out.keelMin = round2(clampTo(f.keelMin, [0.3, out.base], out.base));
      if (Array.isArray(f.soffitJoints) && f.soffitJoints.length === 2 && f.soffitJoints.every((v) => v != null && v !== "" && Number.isFinite(+v) && +v > 0)) out.soffitJoints = f.soffitJoints.map((v) => round2(clampTo(v, [0.3, 20], 1.5)));
    }
    if (BUILDING_MATERIALS.includes(f.material)) out.material = f.material;
    if (out.material === "brick" && f.bond === "ochreRunning") out.bond = f.bond;
    if (out.material === "tile" && f.bond === "ivoryStackTile") out.bond = f.bond;
    if (out.material === "beige" && f.bond === "sandStackTile") out.bond = f.bond;
    // くり抜き（lit）の中の壁・天井の材質（2026-11-11、大岡山駅：壁面緑化の塔の中の改札の中が緑の壁になっていた）。なしは建物の色
    if (BUILDING_MATERIALS.includes(f.inner)) out.inner = f.inner;
    // 外の壁のパネルの目地：[横の間隔, 縦の間隔, 横の目地の基準の高さ（地面から m。なしは 0）]
    if (Array.isArray(f.joints) && f.joints.length >= 2 && f.joints.slice(0, 3).every((v) => Number.isFinite(+v))) {
      out.joints = [round2(clampTo(f.joints[0], [0.3, 5], 1)), round2(clampTo(f.joints[1], [0.3, 5], 2))];
      if (f.joints.length > 2 && +f.joints[2]) out.joints.push(round2(clampTo(f.joints[2], [-5, out.height], 0)));
    }
    // 外の壁のタイルの目地（tiles。2026-11-17、西1号館の前の階段のベージュの二丁掛けのタイル）：[段の高さ, タイルの長さ] m。
    // 横の目地は標高の段の高さごと（となりの建物とそろう）、縦の目地は段ごとに半分ずらす（れんが積み）
    if (Array.isArray(f.tiles) && f.tiles.length >= 2 && f.tiles.slice(0, 2).every((v) => v != null && v !== "" && Number.isFinite(+v) && +v > 0)) {
      out.tiles = [round2(clampTo(f.tiles[0], [0.05, 1], 0.15)), round2(clampTo(f.tiles[1], [0.1, 3], 0.45))];
    }
    if (f.frame === true) {
      out.frame = true;
      const lv = (Array.isArray(f.levels) ? f.levels : []).filter((v) => v != null && v !== "" && Number.isFinite(+v) && +v > 0.3 && +v <= out.height).map((v) => round2(+v));
      if (lv.length) out.levels = [...new Set(lv)].sort((x, y) => x - y).slice(0, 12);
    }
    if (Number.isFinite(+f.eave) && +f.eave > 0) out.eave = round2(clampTo(f.eave, RANGE.eave, 0));
    // 軒を出す辺（glassSides と同じ。ないか全部なら、どの辺も）
    if (out.eave && Array.isArray(f.eaveSides) && coords.some((_, i) => f.eaveSides[i] === false)) out.eaveSides = coords.map((_, i) => f.eaveSides[i] !== false);
    // 段々の屋根（斜めに切った屋根を、この高さごとの水平な段に）
    if (Number.isFinite(+f.step) && +f.step > 0) out.step = round2(clampTo(f.step, RANGE.step, 0.4));
    // 屋根の板（1枚ずつの形と高さ。植え込みは kind "green"）
    const boards = (Array.isArray(f.boards) ? f.boards : []).map((b) => {
      const bc = Array.isArray(b?.coords) ? b.coords.filter((q) => Array.isArray(q) && Number.isFinite(+q[0]) && Number.isFinite(+q[1])).map((q) => [round7(+q[0]), round7(+q[1])]) : [];
      if (bc.length < 3 || !Number.isFinite(+b.top)) return null;
      const ob = { coords: bc.slice(0, 16), top: round2(clampTo(b.top, [0, out.height + 5], 0)) };
      if (b.kind === "green") ob.kind = "green";
      if (b.crossBeams === true && b.kind !== "green") ob.crossBeams = true;
      if (b.canopy === true) ob.canopy = true;
      // 傾いた板（点ごとの上面の高さ。板の上面はその点を通る平面）
      if (Array.isArray(b.tops) && b.tops.length === bc.length && b.tops.every((v) => Number.isFinite(+v))) ob.tops = b.tops.slice(0, 16).map((v) => round2(clampTo(v, [0, out.height + 5], 0)));
      return ob;
    }).filter(Boolean).slice(0, 800);
    if (boards.length) out.boards = boards;
    if (boards.length && f.boardStyle === "openFrame") out.boardStyle = f.boardStyle;
    // 屋根の下の骨組み（天井の梁。2026-11-10、ユーザー「なんでこんなに天井がゆがんでるの？規則的にしたんじゃないの？」）：建物の向きの座標
    // （origin＝[lng, lat] の点が a = b = 0、+a の向きは東から反時計回りに angle 度、+b はそれに直角に左）で、大梁は a = girders の
    // 直線（b の向き）、小梁は b = c + d·a の直線（ribs [[c, d], ...]。d が 0 なら a の向きに平行、ちがえば扇）。天井は格子の点の RC の面の
    // 高さを結んだ面になり、梁は点と点のあいだでまっすぐ（設計事務所のアイソメ図の骨組み：大梁 500×1000・小梁 220×700）
    if (out.boards && f.roofFrame && typeof f.roofFrame === "object") {
      const rf = f.roofFrame;
      const r4 = (v) => Math.round(+v * 1e4) / 1e4;
      const o = Array.isArray(rf.origin) && rf.origin.length === 2 && rf.origin.every((v) => Number.isFinite(+v)) ? [round7(+rf.origin[0]), round7(+rf.origin[1])] : null;
      const girders = [...new Set((Array.isArray(rf.girders) ? rf.girders : []).filter((v) => v != null && v !== "" && Number.isFinite(+v)).map((v) => round2(+v)))].sort((x, y) => x - y).slice(0, 40);
      const ribs = (Array.isArray(rf.ribs) ? rf.ribs : []).filter((r) => Array.isArray(r) && r.length === 2 && r.every((v) => v != null && v !== "" && Number.isFinite(+v))).map((r) => [r4(r[0]), r4(r[1])]).slice(0, 160);
      if (o && Number.isFinite(+rf.angle) && girders.length && ribs.length >= 2) {
        out.roofFrame = { origin: o, angle: r4(rf.angle), girders, ribs };
        if (typeof rf.soffitColor === "string" && /^#[0-9a-f]{6}$/i.test(rf.soffitColor)) out.roofFrame.soffitColor = rf.soffitColor;
      }
    }
    const twoPts = (c) => {
      const cs = Array.isArray(c) ? c.filter((q) => Array.isArray(q) && Number.isFinite(+q[0]) && Number.isFinite(+q[1])).map((q) => [round7(+q[0]), round7(+q[1])]) : [];
      return cs.length === 2 && (cs[0][0] !== cs[1][0] || cs[0][1] !== cs[1][1]) ? cs : null;
    };
    const windows = (Array.isArray(f.windows) ? f.windows : []).map((w) => {
      const cs = twoPts(w?.coords);
      if (!cs || !Number.isFinite(+w.bottom) || !Number.isFinite(+w.top)) return null;
      const bottom = round2(clampTo(w.bottom, [-10, out.height + 5], 0));
      const top = round2(clampTo(w.top, [bottom + 0.1, out.height + 5], bottom + 1));
      const ow = { coords: cs, bottom, top, kind: WINDOW_KINDS.includes(w.kind) ? w.kind : "glass" };
      if (ow.kind === "glassdoor" && typeof w.leafFloor === "string" && w.leafFloor) ow.leafFloor = w.leafFloor.slice(0, 60);
      if (ow.kind === "autodoor" && w.shutter === "swallow") ow.shutter = w.shutter;
      if (ow.kind === "glassdoor" && w.pull === "vertical") ow.pull = w.pull;
      if (Number.isFinite(+w.panes) && +w.panes > 1) ow.panes = Math.round(clampTo(w.panes, [1, 40], 1));
      const rows = (Array.isArray(w.rows) ? w.rows : []).filter((v) => v != null && v !== "" && Number.isFinite(+v)).map((v) => round2(+v)).filter((v) => v > bottom && v < top).sort((x, y) => x - y);
      if (rows.length) ow.rows = rows.slice(0, 6);
      if (Number.isFinite(+w.louver) && +w.louver > 0) ow.louver = round2(clampTo(w.louver, [0.1, top - bottom], 0.4));
      if (w.top2 != null && w.top2 !== "" && Number.isFinite(+w.top2) && round2(+w.top2) !== top) {
        const minTop = ow.kind === "opening" ? bottom : bottom + 0.1;
        ow.top2 = round2(clampTo(w.top2, [minTop, out.height + 5], top));
      }
      if (w.frame === "light") ow.frame = "light"; // 明るい枠（白いアルミ）
      if (ow.kind === "grille" && w.grille === "condenser") ow.grille = w.grille;
      if (w.kind === "glass" && w.frame === "silverSash") ow.frame = "silverSash";
      if (w.kind === "frost" && w.frame === "bronzeSash") ow.frame = w.frame;
      if (w.round === true && ow.top2 == null) ow.round = true; // 丸窓（四角に内接する円）
      // 奥まった窓（2026-11-15、西3号館の深い窓）：recess＝ガラス・枠を面から m 奥に（口のまわりに見込み）、sill＝窓台を面から m 出す
      if (ow.top2 == null && !ow.round && Number.isFinite(+w.recess) && +w.recess > 0) ow.recess = round2(clampTo(w.recess, [0.02, 1.5], 0.3));
      if (ow.recess && Number.isFinite(+w.sill) && +w.sill > 0) ow.sill = round2(clampTo(w.sill, [0.01, 0.5], 0.05));
      // アーチの窓（2026-11-15、西1号館）：上の端は両端の上の角から arch m 上がる円弧（いちばん上が top）
      if (ow.top2 == null && !ow.round && Number.isFinite(+w.arch) && +w.arch > 0) ow.arch = round2(clampTo(w.arch, [0.05, top - bottom - 0.05], 0.5));
      // ガラスの内側の見える奥行き (m)。換気窓は各サッシのブラインドの降下割合も持つ。
      if (ow.kind === "glass" && w.glazing === "smoked") ow.glazing = "smoked";
      if (ow.kind === "glass" && ow.recess && !ow.arch && Number.isFinite(+w.pocket) && +w.pocket > 0) {
        ow.pocket = round2(clampTo(w.pocket, [0.25, 4], 1));
        if (w.sash === "vented") {
          ow.sash = "vented";
          if (Array.isArray(w.blinds)) ow.blinds = w.blinds.slice(0, ow.panes || 1).map(v => round2(clampTo(v, [0, 1], 0)));
        }
      }
      return ow;
    }).filter(Boolean).slice(0, 200);
    if (windows.length) out.windows = windows;
    // ロンバルド帯（2026-11-15、西1号館）：壁の上の端のテラコッタの小さなアーチの列
    const lb = f.lombard;
    if (lb && typeof lb === "object" && Number.isFinite(+lb.z) && Number.isFinite(+lb.h) && +lb.h > 0) {
      const ol = { z: round2(clampTo(lb.z, [0, out.height + 10], 0)), h: round2(clampTo(lb.h, [0.1, 3], 0.6)), depth: round2(clampTo(lb.depth, [0.02, 0.6], 0.12)), pitch: round2(clampTo(lb.pitch, [0.2, 3], 0.5)) };
      if (Array.isArray(lb.sides) && coords.some((_, i) => lb.sides[i] === false)) ol.sides = coords.map((_, i) => lb.sides[i] !== false);
      out.lombard = ol;
    }
    // 壁の時計（2026-11-15、西1号館の正面）：壁ぞいの 2 点が文字盤の直径
    const clocks = (Array.isArray(f.clocks) ? f.clocks : []).map((c) => {
      const cs = twoPts(c?.coords);
      if (!cs || !Number.isFinite(+c.z)) return null;
      const oc = { coords: cs, z: round2(clampTo(c.z, [0, out.height + 10], 1)) };
      if (Number.isFinite(+c.hour)) oc.hour = Math.round(clampTo(c.hour, [0, 23], 10));
      if (Number.isFinite(+c.minute)) oc.minute = Math.round(clampTo(c.minute, [0, 59], 10));
      return oc;
    }).filter(Boolean).slice(0, 4);
    if (clocks.length) out.clocks = clocks;
    const vaults = (Array.isArray(f.vaults) ? f.vaults : []).map((v) => {
      const cs = Array.isArray(v?.coords) ? v.coords.filter((q) => Array.isArray(q) && Number.isFinite(+q[0]) && Number.isFinite(+q[1])).map((q) => [round7(+q[0]), round7(+q[1])]) : [];
      if (cs.length < 2 || !Number.isFinite(+v.width) || !Number.isFinite(+v.top)) return null;
      const ov = { coords: cs.slice(0, 6), width: round2(clampTo(v.width, [1, 30], 8)), top: round2(clampTo(v.top, [1, out.height + 10], out.height)) };
      const R = ov.width / 2;
      const glass = [0, 1].map((k) => {
        const g = Array.isArray(v.glass) ? v.glass[k] : null;
        if (!g || !Number.isFinite(+g.top) || !Number.isFinite(+g.bottom)) return null;
        const top = round2(clampTo(g.top, [0, R - 0.3], 0.8));
        const og = { top, bottom: round2(clampTo(g.bottom, [top + 0.2, R], R)) };
        if (g.lens) og.lens = true;
        if (Number.isFinite(+g.panes) && +g.panes > 1) og.panes = Math.round(clampTo(g.panes, [1, 20], 1));
        return og;
      });
      if (glass.some(Boolean)) ov.glass = glass;
      const bc = v.balcony;
      if (bc && [bc.from, bc.to, bc.depth, bc.z].every((x) => Number.isFinite(+x)) && +bc.to !== +bc.from) {
        const [lo, hi] = [+bc.from, +bc.to].sort((x, y) => x - y).map((x) => round2(clampTo(x, [-R, R], 0)));
        ov.balcony = { end: bc.end === 0 ? 0 : 1, from: lo, to: hi, depth: round2(clampTo(bc.depth, [0.3, 5], 1.5)), z: round2(clampTo(bc.z, [0, ov.top], ov.top - R)) };
      }
      return ov;
    }).filter(Boolean).slice(0, 4);
    if (vaults.length) out.vaults = vaults;
    const panels = (Array.isArray(f.panels) ? f.panels : []).map((p) => {
      const ok = Array.isArray(p?.coords) && Array.isArray(p.zs) && p.coords.length === p.zs.length && p.coords.length >= 3;
      if (!ok || !p.coords.every((q) => Array.isArray(q) && Number.isFinite(+q[0]) && Number.isFinite(+q[1])) || !p.zs.every((z) => Number.isFinite(+z))) return null;
      const op = { coords: p.coords.slice(0, 40).map((q) => [round7(+q[0]), round7(+q[1])]), zs: p.zs.slice(0, 40).map((z) => round2(clampTo(z, [-10, out.height + 10], 0))), kind: PANEL_KINDS.includes(p.kind) ? p.kind : "wall" };
      op.thickness = round2(clampTo(p.thickness, [0.01, 1], 0.05));
      if (op.kind === "steel" && p.louver === true && op.coords.length === 4) op.louver = true;
      if ((op.kind === "clayScreen" || op.kind === "foldedSash") && op.coords.length === 4) {
        op.bays = Math.round(clampTo(p.bays, [1, 80], 12));
        op.fold = round2(clampTo(p.fold, [.05, 1], .38));
      }
      return op;
    }).filter(Boolean).slice(0, 40);
    if (panels.length) out.panels = panels;
    const domes = (Array.isArray(f.domes) ? f.domes : []).map((d) => {
      const c = Array.isArray(d?.coords) && d.coords.length === 2 && d.coords.every((v) => Number.isFinite(+v)) ? [round7(+d.coords[0]), round7(+d.coords[1])] : null;
      if (!c || !Number.isFinite(+d.r)) return null;
      const od = { coords: c, r: round2(clampTo(d.r, [0.2, 5], 1)) };
      if (d.z != null && d.z !== "" && Number.isFinite(+d.z)) od.z = round2(clampTo(d.z, [0, out.height + 10], out.height));
      return od;
    }).filter(Boolean).slice(0, 20);
    if (domes.length) out.domes = domes;
    const letters = (Array.isArray(f.letters) ? f.letters : []).map((l) => {
      const cs = twoPts(l?.coords);
      const text = typeof l?.text === "string" ? l.text.toUpperCase().replace(/[^A-Z0-9&.\- ]/g, "").slice(0, 60) : "";
      if (!cs || !text.trim() || !Number.isFinite(+l.z) || !Number.isFinite(+l.size)) return null;
      const ol = { coords: cs, z: round2(clampTo(l.z, [-10, out.height + 5], 1)), size: round2(clampTo(l.size, [0.05, 5], 0.5)), text };
      if (l.line) ol.line = true;
      if (["red", "dark", "white"].includes(l.color)) ol.color = l.color;
      if (l.font === "serif") ol.font = l.font;
      if (l.front) ol.front = true;
      return ol;
    }).filter(Boolean).slice(0, 12);
    if (letters.length) out.letters = letters;
    const trellis = (Array.isArray(f.trellis) ? f.trellis : []).map((t) => {
      const cs = twoPts(t?.coords);
      if (!cs || !Number.isFinite(+t.bottom) || !Number.isFinite(+t.top) || +t.top <= +t.bottom) return null;
      const nums = (a) => (Array.isArray(a) ? a : []).map(Number).filter(Number.isFinite).map(round2).slice(0, 12);
      const o = {
        coords: cs, bottom: round2(clampTo(t.bottom, [-10, out.height + 5], 0)), top: round2(clampTo(t.top, [-10, out.height + 10], 1)),
        depth: round2(clampTo(t.depth, [0, 4], 0.8)), pitch: round2(clampTo(t.pitch, [0.4, 12], 3)), rows: nums(t.rows),
      };
      const pl = nums(t.planters);
      if (pl.length) o.planters = pl;
      if (t.vines != null && t.vines !== "" && Number.isFinite(+t.vines)) o.vines = round2(clampTo(t.vines, [0, 1], 0.6));
      return o;
    }).filter(Boolean).slice(0, 12);
    if (trellis.length) out.trellis = trellis;
    const fins = (Array.isArray(f.fins) ? f.fins : []).map((r) => {
      const cs = twoPts(r?.coords);
      if (!cs) return null;
      return { coords: cs, pitch: round2(clampTo(r.pitch, [0.2, 10], 1)), depth: round2(clampTo(r.depth, [0.05, 3], 0.5)), width: round2(clampTo(r.width, [0.02, 1], 0.1)) };
    }).filter(Boolean).slice(0, 10);
    if (fins.length) out.fins = fins;
    const members = (Array.isArray(f.members) ? f.members : []).map((r) => {
      const ok = Array.isArray(r?.coords) && Array.isArray(r.zs) && r.coords.length === r.zs.length && r.coords.length >= 2;
      if (!ok || !r.coords.every((q) => Array.isArray(q) && Number.isFinite(+q[0]) && Number.isFinite(+q[1])) || !r.zs.every((z) => Number.isFinite(+z))) return null;
      const om = { coords: r.coords.slice(0, 40).map((q) => [round7(+q[0]), round7(+q[1])]), zs: r.zs.slice(0, 40).map((z) => round2(clampTo(z, [-10, out.height + 10], 0))), size: round2(clampTo(r.size, [0.02, 3], 0.4)) };
      if (r.kind === "dark") om.kind = "dark";
      else if (r.kind === "pipe") om.kind = "pipe";
      else if (r.kind === "plazaColumn") om.kind = "plazaColumn";
      else if (r.kind === "downlight" && om.coords.length === 2 && om.coords[0].every((v,i)=>v===om.coords[1][i]) && om.zs[1]>om.zs[0]) om.kind = "downlight";
      else if (r.kind === "weatheredI" && out.lectureArcade && om.coords.length === 2 && om.coords[0].every((v,i) => v === om.coords[1][i]) && om.zs[1] > om.zs[0]) om.kind = "weatheredI";
      else if (r.kind === "indoor") om.kind = "indoor"; // 屋内の白い鋼（明かりの中で光を受けない。西5号館の食堂の斜めの柱。2026-11-15）
      return om;
    }).filter(Boolean).slice(0, 40);
    if (members.length) out.members = members;
    const onePt = (c) => (Array.isArray(c) && c.length === 2 && c.every((v) => Number.isFinite(+v)) ? [round7(+c[0]), round7(+c[1])] : null);
    const ptsOf = (a, max) => (Array.isArray(a) ? a.map(onePt).filter(Boolean).slice(0, max) : []);
    const shells = (Array.isArray(f.shells) ? f.shells : []).map((s) => {
      const apex = onePt(s?.apex);
      const rim = ptsOf(s?.rim, 60);
      const tops = Array.isArray(s?.tops) ? s.tops.slice(0, 60) : [];
      if (!apex || rim.length < 2 || tops.length !== rim.length || !tops.every((z) => z !== "" && z != null && Number.isFinite(+z))) return null;
      const os = { apex, z: round2(clampTo(s.z, [-10, 30], 0)), rim, tops: tops.map((z) => round2(clampTo(z, [-10, out.height + 10], 0))) };
      const inner = ptsOf(s?.inner, 60);
      if (inner.length >= 2) os.inner = inner;
      return os;
    }).filter(Boolean).slice(0, 4);
    if (shells.length) out.shells = shells;
    const canopies = (Array.isArray(f.canopies) ? f.canopies : []).map((c) => {
      const cs = twoPts(c?.coords);
      if (!cs || !Number.isFinite(+c.z)) return null;
      return { coords: cs, z: round2(clampTo(c.z, [0.5, out.height + 5], 3)), depth: round2(clampTo(c.depth, [0.1, 5], 0.8)), thickness: round2(clampTo(c.thickness, [0.02, 1], 0.12)) };
    }).filter(Boolean).slice(0, 20);
    if (canopies.length) out.canopies = canopies;
  } else if (f.type === "road") {
    if (f.shoppingStreet === true) out.shoppingStreet = true;
    out.width = round2(clampTo(f.width, RANGE.width, d.width));
    out.lanes = Math.round(clampTo(f.lanes, RANGE.lanes, d.lanes));
    out.center = CENTER_KIND_KEYS.includes(f.center) ? f.center : d.center;
    out.edge = f.edge == null ? d.edge : !!f.edge;
    const w = Array.isArray(f.walk) ? f.walk : d.walk;
    out.walk = [0, 1].map((i) => round2(clampTo(w[i], RANGE.walk, d.walk[i])));
    const rad = Array.isArray(f.radius) ? [0, 1].map((i) => (f.radius[i] != null && f.radius[i] !== "" && Number.isFinite(+f.radius[i]) ? round2(clampTo(f.radius[i], [0.5, 20], 3)) : null)) : null;
    if (rad && rad.some((v) => v != null)) out.radius = rad;
  } else if (f.type === "surface") {
    out.kind = SURFACE_KIND_KEYS.includes(f.kind) ? f.kind : d.kind;
    if (out.kind === "shrubs" && Number.isFinite(f.height) && f.height > 0)
      out.height = round2(clampTo(f.height, [.10, 3], .84));
    if (out.kind === "stones" && Number.isFinite(f.stoneSize) && f.stoneSize > 0) out.stoneSize = round2(clampTo(f.stoneSize, [0.08, 0.4], 0.16));
    if (["asphalt", "running", "herring", "granite", "plazaBlock", "stationSetts", "blueTile", "groundcover", "aggregate", "grass", "basketweave", "roughStone", "deckComposite", "deckTimber", "apronConcrete", "courtGravel", "gateAshlar", "walkBond", "avenueHerring", "clayHerring", "lawnBrick", "memorialBrick", "campusAsphalt", "roseFlags", "exposedFlags", "arcadeBrick", "lightDeck"].includes(f.paving)) out.paving = f.paving;
    if (out.kind === "slab" && coords.length === 4 && ["grate", "ironCover", "paverHatch", "graniteCourse", "slotDrain"].includes(f.roadInset)) out.roadInset = f.roadInset;
    if (out.kind === "slab" && out.paving === "campusAsphalt" && f.roadInset === "resurfacing") out.roadInset = f.roadInset;
    if (out.kind === "slab" && out.paving === "campusAsphalt" && f.roadInset === "oxideAsphalt") out.roadInset = f.roadInset;
    if (out.kind === "soil" && f.paving === "rootBed") out.paving = f.paving;
    if (out.kind === "slab" && out.paving === "walkBond" && f.roadInset === "borderCourse") out.roadInset = f.roadInset;
    if (out.paving && Number.isFinite(f.pavingBearing)) out.pavingBearing = ((f.pavingBearing % 180) + 180) % 180;
    if (out.paving && !f.grade && typeof f.pavingHost === "string" && f.pavingHost) {
      out.pavingHost = f.pavingHost.slice(0,120);
      if (Number.isFinite(f.pavingLift)) out.pavingLift = clampTo(f.pavingLift, [.002, .12], .015);
    }
    if (out.kind === "tile" && f.plazaCourses === true && coords.length === 4) out.plazaCourses = true;
    // grade は舗装の各頂点の仕上がり標高 (m)。決まった勾配の舗装を地形タイルの補間から独立させる。
    if (Array.isArray(f.grade) && f.grade.length === coords.length && f.grade.every(Number.isFinite)) {
      out.grade = f.grade.map(z => round2(clampTo(z, RANGE.elev, 0)));
      // 横断測線の両端を、片側は順に、反対側は逆順に並べた帯。
      if (f.sections === true && coords.length >= 4 && coords.length % 2 === 0) out.sections = true;
      // この面が地盤そのものの実測値なら、外周から指定幅 (m) で周囲の地面へ戻す。
      if (Number.isFinite(f.groundBlend) && f.groundBlend >= 0) out.groundBlend = round2(Math.min(12, f.groundBlend));
      // A bare-earth survey shapes the terrain beneath the existing road paint.
      if (out.groundBlend != null && f.terrainOnly === true) out.terrainOnly = true;
      // An excavation limits the top of a bank. Never fill in a lower
      // pedestrian passage just because a rail bed crosses above it.
      if (out.terrainOnly && f.cutOnly === true) out.cutOnly = true;
      if (f.riserFinish === "castConcrete") out.riserFinish = f.riserFinish;
      if (out.paving && out.pavingBearing == null) out.pavingBearing = 90;
    }
    if (out.paving && Array.isArray(f.pavingHoles)) {
      const holes = f.pavingHoles.map(ring => ptsOf(ring, 256, true)).filter(ring => ring.length >= 3);
      if (holes.length) out.pavingHoles = holes;
    }
    if (out.kind === "zebra" && f.angle != null && Number.isFinite(+f.angle)) out.angle = Math.round(clampTo(f.angle, RANGE.angle, 45));
    // 板の目地：[板の幅, 板の向き]
    if (Array.isArray(f.boards) && f.boards.length === 2 && f.boards.every((v) => v != null && v !== "" && Number.isFinite(+v))) {
      out.boards = [round2(clampTo(f.boards[0], [0.05, 1], 0.15)), Math.round((((+f.boards[1] % 180) + 180) % 180) * 10) / 10];
    }
    // 飛び石の列 [歩く方位, 一枚の奥行き, 芝の目地幅]。寸法は m。
    if (out.kind === "slab" && Array.isArray(f.stepping) && f.stepping.length === 3 && f.stepping.every(Number.isFinite)) {
      const [bearing, depth, gap] = f.stepping;
      out.stepping = [((bearing % 180) + 180) % 180, round2(clampTo(depth, [0.15, 2], 0.48)), round2(clampTo(gap, [0.03, 1], 0.07))];
    }
    if (out.kind === "slab" && out.paving === "roughStone" && Number.isFinite(f.stoneLip)) out.stoneLip = round2(clampTo(f.stoneLip, [.01, .05], .02));
  } else if (f.type === "marking") {
    out.kind = MARKING_KIND_KEYS.includes(f.kind) ? f.kind : d.kind;
    if (Number.isFinite(f.width) && f.width > 0) out.width = round2(clampTo(f.width, [0.02, 5], 0.15));
    if ((out.kind === "tactile" || out.kind === "tactileWarning") && ["stone", "ochre", "sand"].includes(f.finish)) out.finish = f.finish;
    if (["solid", "dashed", "stop", "wide", "thin", "text"].includes(out.kind) && f.finish === "block") out.finish = f.finish;
    if (["solid", "text", "yellow"].includes(out.kind) && f.finish === "faded") out.finish = f.finish;
    if (out.kind === "text") { out.text = String(f.text || "").slice(0, 8); if (Number.isFinite(+f.size)) out.size = round2(clampTo(f.size, [0.3, 4], 1.8)); }
  } else if (f.type === "crosswalk") {
    out.coords = coords.slice(0, 2);
    out.width = round2(clampTo(f.width, RANGE.crosswalk, d.width));
    if (["block", "weathered"].includes(f.finish)) out.finish = f.finish;
  } else if (f.type === "floor") {
    normalizeFloor(f, out, d);
  } else if (f.type === "track") {
    normalizeTrack(f, out, d);
  } else {
    out.width = round2(clampTo(f.width, RANGE.width, d.width));
    out.z = coords.map((_, i) => (f.z && f.z[i] != null && Number.isFinite(+f.z[i]) ? round2(clampTo(f.z[i], RANGE.z, 0)) : null));
    if (burnsGround(f)) {
      // 以前の形（edge: "wall" / "blend" と blend）も読む
      const side = f.side != null ? f.side : f.edge === "wall" ? 0 : f.blend;
      out.side = round2(clampTo(side, RANGE.side, d.side));
      out.flat = coords.slice(1).map((_, i) => !!(f.flat && f.flat[i]));
      out.corner = f.corner == null ? d.corner : !!f.corner;
      // 土台の横幅（帯の幅より狭くはしない）。空なら自動
      if (f.base != null && f.base !== "" && Number.isFinite(+f.base)) out.base = round2(clampTo(f.base, [out.width, RANGE.base[1]], out.width));
      // 各点の横幅（どれかに数があるときだけ持つ）
      const wOk = (v) => v != null && v !== "" && Number.isFinite(+v);
      if (Array.isArray(f.widths) && f.widths.some(wOk)) out.widths = coords.map((_, i) => (wOk(f.widths[i]) ? round2(clampTo(f.widths[i], RANGE.width, out.width)) : null));
      // 壁を立てないとき（既定は立てる）
      if (f.walls === false) out.walls = false;
      // 坂の両わきの壁の材質（階段は段の材質。下）
      if (f.type === "slope" && STAIRS_MATERIALS.includes(f.material)) out.material = f.material;
      // 両わきの壁の材質（建物の材質＝BUILDING_MATERIALS。坂・階段どちらも。2026-11-16）
      if (BUILDING_MATERIALS.includes(f.wallMaterial)) out.wallMaterial = f.wallMaterial;
      // 各点の中心のずれ（どれかに数があるときだけ持つ）
      if (Array.isArray(f.shifts) && f.shifts.some(wOk)) out.shifts = coords.map((_, i) => (wOk(f.shifts[i]) ? round2(clampTo(f.shifts[i], RANGE.shift, 0)) : null));
      if (f.type === "stairs") {
        out.riser = round2(clampTo(f.riser, RANGE.riser, d.riser));
        // 手すり（以前の railing: true/false も読む）。12本まで。並べ替えない（エディタで入力中の行がずれないように）
        const rails = Array.isArray(f.rails) ? f.rails : f.railing === false ? [] : d.rails;
        out.rails = rails.map((r) => +r).filter(Number.isFinite).map((r) => Math.round(Math.min(3, Math.max(-2, r)) * 1000) / 1000).slice(0, 12);
        // 縦の格子の手すり（ステンレスの柵）の位置（rails と同じ割合、段の帯の中。2026-11-16）と、両わきの壁の材質（BUILDING_MATERIALS）
        const fences = Array.isArray(f.fences) ? f.fences.map((r) => +r).filter(Number.isFinite).map((r) => Math.round(Math.min(1, Math.max(0, r)) * 1000) / 1000).slice(0, 6) : [];
        if (fences.length) out.fences = fences;
        if (f.railsFlight === true) out.railsFlight = true; // 手すりは流れ（段の区間）だけ
        if (f.walkTreads === true) out.walkTreads = true;
        // 段の材質（wood 木 / stone 石 / brick れんが / oak オークに金属の縁。なければコンクリート）
        if (STAIRS_MATERIALS.includes(f.material)) out.material = f.material;
        if (Array.isArray(f.treadFinishes)) {
          const finishes = coords.slice(1).map((_, i) => ["oak", "paleoak", "deckwood", "groovedwood"].includes(f.treadFinishes[i]) ? f.treadFinishes[i] : null);
          if (finishes.some(Boolean)) out.treadFinishes = finishes;
        }
        // 段数を手で決めたとき：段の区間は 1〜200 段、踊り場は null
        if (Array.isArray(f.steps) && f.steps.some((v) => +v >= 1)) {
          out.steps = coords.slice(1).map((_, i) => (out.flat[i] || !(+f.steps[i] >= 1) ? null : Math.min(200, Math.round(+f.steps[i]))));
        }
      }
    } else {
      out.thickness = round2(clampTo(f.thickness, RANGE.thickness, d.thickness));
      out.railing = f.railing == null ? d.railing : !!f.railing;
      out.piers = f.piers == null ? d.piers : !!f.piers;
      out.surface = SURFACE_LABEL[f.surface] ? f.surface : d.surface;
      // 地面から離れた外階段。steps は上下の踊り場の間の蹴上げ数。
      if (coords.length === 2 && Number.isInteger(f.steps) && f.steps >= 2) out.steps = Math.min(200, f.steps);
      if (Array.isArray(f.groundRef) && f.groundRef.length === 2 && f.groundRef.every(Number.isFinite)) out.groundRef = f.groundRef.map(round7);
      if (out.railing && f.bars === true) out.bars = true; // 手すりを縦の格子に（2026-11-16）
      if (out.railing && f.handrail === "round") out.handrail = "round";
      if (out.railing && f.handrail === "pickets") out.handrail = "pickets";
      if (["roseFlags", "apronConcrete"].includes(f.paving)) {
        out.paving = f.paving;
        if (Number.isFinite(f.pavingBearing)) out.pavingBearing = f.pavingBearing;
      }
    }
  }
  if (f.plant === "goldenrod" && (out.kind === "shrubs" || out.kind === "hedge")) out.plant = f.plant;
  return out;
}

// ── 詳細モード（建物の中）──
// 点の並び（[lng, lat]）。閉じた形（ring）なら最後の点が最初と同じとき外す
const ptsOf = (a, max, ring = false) => {
  const out = (Array.isArray(a) ? a : []).filter((q) => Array.isArray(q) && Number.isFinite(+q[0]) && Number.isFinite(+q[1])).map((q) => [round7(+q[0]), round7(+q[1])]);
  if (ring && out.length > 1 && out[0][0] === out[out.length - 1][0] && out[0][1] === out[out.length - 1][1]) out.pop();
  return out.slice(0, max);
};
const numOr = (v, range, dflt) => (v != null && v !== "" && Number.isFinite(+v) ? round2(clampTo(v, range, dflt)) : null);
// 駅の中の線路（type "track"、2026-11-11）：coords は中心線（2〜400 点）、routes はこの線を走る電車の路線（trains.json の routes[].key）、
// z は点ごとのレールの上の面の標高 m（null の点は前後の点から距離で直線に。全部 null なら電車の高さは変えない）、blend は線の両端の外で
// もとの高さへなめらかにつなぐ長さ m、stop は { name（駅の名前）, at（[lng, lat]：1 号車の外の端＝東の端をここに合わせて止める）,
// side（"left" / "right"：点の並びの向きに見てホームのある側＝扉の開く側） }、
// bed が false ならレール・まくらぎを描かない
function normalizeTrack(f, out, d) {
  out.coords = out.coords.slice(0, 400);
  out.routes = (Array.isArray(f.routes) ? f.routes : []).filter((k) => typeof k === "string" && k).map((k) => k.slice(0, 40)).slice(0, 8);
  const zs = out.coords.map((_, i) => numOr(Array.isArray(f.z) ? f.z[i] : null, [-50, 200], 0));
  if (zs.some((v) => v != null)) out.z = zs;
  out.blend = round2(clampTo(f.blend, [0, 600], d.blend));
  const st = f.stop;
  const at = Array.isArray(st?.at) && st.at.length === 2 && st.at.every((v) => v !== null && v !== "" && Number.isFinite(+v)) ? [round7(+st.at[0]), round7(+st.at[1])] : null;
  // side：track の点の並びの向きに見て、ホームのある側（"left" / "right"）＝扉の開く側
  if (st && typeof st.name === "string" && st.name.trim() && at) out.stop = { name: st.name.trim().slice(0, 20), at, ...(st.side === "left" || st.side === "right" ? { side: st.side } : {}) };
  if (f.bed === false) out.bed = false;
}
// 駅の中の線路（type "track"）の点ごとのレールの上の面の標高（z の null は前後の決まった点から、線に沿った長さで直線に）。z がなければ null
export function trackZs(f) {
  if (!f.z) return null;
  const pts = f.coords.map(toXY);
  const cum = [0];
  for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const known = f.z.map((v, i) => (v != null ? i : -1)).filter((i) => i >= 0);
  if (!known.length) return null;
  return f.z.map((v, i) => {
    if (v != null) return v;
    const lo = [...known].reverse().find((k) => k < i), hi = known.find((k) => k > i);
    if (lo == null) return f.z[hi];
    if (hi == null) return f.z[lo];
    return f.z[lo] + ((f.z[hi] - f.z[lo]) * (cum[i] - cum[lo])) / (cum[hi] - cum[lo] || 1);
  });
}
function normalizeFloor(f, out, d) {
  out.host = typeof f.host === "string" ? f.host.slice(0, 60) : "";
  // hosts：ほかにこの階が中にある建物（2026-11-15 本館：棟・階段の塔・中央の棟など 50 ほどの部品にまたがる階。どれも中の見える殻になる）
  const more = (Array.isArray(f.hosts) ? f.hosts : []).filter((s) => typeof s === "string" && s && s !== out.host).map((s) => s.slice(0, 60));
  if (more.length) out.hosts = [...new Set(more)].slice(0, 120);
  out.level = typeof f.level === "string" && f.level.trim() ? f.level.trim().slice(0, 6) : d.level;
  out.order = Math.round(clampTo(f.order, [-9, 60], d.order));
  out.z = round2(clampTo(f.z, [-60, 200], d.z));
  out.height = round2(clampTo(f.height, [1.5, 40], d.height));
  out.slab = round2(clampTo(f.slab, [0.05, 2], d.slab));
  if (Array.isArray(f.groundRef) && f.groundRef.length === 2 && f.groundRef.every((v) => v !== null && v !== "" && Number.isFinite(+v))) out.groundRef = [round7(+f.groundRef[0]), round7(+f.groundRef[1])];
  out.finish = FLOOR_FINISHES.includes(f.finish) ? f.finish : d.finish;
  if (f.lit === true) out.lit = true;
  if (FLOOR_FINISHES.includes(f.under)) out.under = f.under;
  // trim（2026-11-15、本館の廊下）：壁（kind wall）の暗い見切りの帯・幅木・扉の木の枠 { base（幅木の高さ m）, band（[下, 上]：床から m）,
  // frame（扉の口の枠の幅 m） }（campus3dInterior の addTrim。歩くときの当たりは変えない）
  if (f.trim && typeof f.trim === "object") {
    const tr = {};
    const base = numOr(f.trim.base, [0.03, 0.4], null);
    if (base != null) tr.base = base;
    const bandOf = (b) => {
      if (!Array.isArray(b) || b.length !== 2) return null;
      const b0 = numOr(b[0], [0.3, 6], null), b1 = numOr(b[1], [0.31, 6.2], null);
      return b0 != null && b1 != null && b1 > b0 + 0.01 ? [b0, b1] : null;
    };
    const band = bandOf(f.trim.band);
    if (band) tr.band = band;
    // 2026-11-16（本館の廊下。ユーザーの動画 IMG_1380・IMG_1381）：bands（ほかの帯：[[下, 上], …] 4 本まで。腰の帯と扉の上の帯の 2 本など）、
    // col・baseCol・frameCol（帯・幅木・扉の枠の色 #rrggbb）、transom（扉の口の上の欄間のガラス：[下, 上]＝床から m）
    const bands = (Array.isArray(f.trim.bands) ? f.trim.bands : []).map(bandOf).filter(Boolean).slice(0, 4);
    if (bands.length) tr.bands = bands;
    for (const k of ["col", "baseCol", "frameCol"]) if (typeof f.trim[k] === "string" && /^#[0-9a-fA-F]{6}$/.test(f.trim[k])) tr[k] = f.trim[k].toLowerCase();
    const tsom = bandOf(f.trim.transom);
    if (tsom) tr.transom = tsom;
    const fr = numOr(f.trim.frame, [0.02, 0.2], null);
    if (fr != null) tr.frame = fr;
    if (Object.keys(tr).length) out.trim = tr;
  }
  // 2026-11-11（大岡山駅の地下ホーム）：grid＝市松のタイル（checker）の [向き（度。+x から反時計回り）, 目の大きさ m]、
  // ceiling＝床の形の上の天井 { z（床から m）, kind（slats 白い細い板の天井 / plain 白 / dark 暗い構造の天井）, holes（天井の穴） }、
  // digMode "cut"＝この地下の階の下の地面は、詳細モードで地下の階を切り取って見るときだけ掘る（ふだんは地面をそのまま＝道路の塗りを守る。
  // 歩いて見るときはカメラが地面の下に入れる）、digs＝いつも掘る形（エスカレーターの口など。深さはこの階の床の下）
  if (Array.isArray(f.grid) && f.grid.length === 2 && f.grid.every((v) => v !== null && v !== "" && Number.isFinite(+v)) && +f.grid[1] > 0) {
    out.grid = [Math.round(((+f.grid[0] % 360) + 360) % 360 * 100) / 100, round2(clampTo(f.grid[1], [0.1, 5], 0.6))];
  }
  if (f.ceiling && typeof f.ceiling === "object" && Number.isFinite(+f.ceiling.z)) {
    const c = { z: round2(clampTo(f.ceiling.z, [0.5, 30], 3)), kind: ["slats", "plain", "dark"].includes(f.ceiling.kind) ? f.ceiling.kind : "plain" };
    const ch = (Array.isArray(f.ceiling.holes) ? f.ceiling.holes : []).map((h) => ptsOf(h?.coords, 80, true)).filter((q) => q.length >= 3).slice(0, 20).map((coords) => ({ coords }));
    if (ch.length) c.holes = ch;
    const sections = (Array.isArray(f.ceiling.sections) ? f.ceiling.sections : []).flatMap(s => {
      const coords = ptsOf(s?.coords, 160, true), z = numOr(s?.z, [0.5, 30], null);
      if (coords.length < 3 || z == null) return [];
      const slope = ptsOf(s.slope, 2), z2 = numOr(s.z2, [0.5, 30], null);
      const section = { coords, z };
      if (slope.length === 2 && z2 != null) Object.assign(section,{slope,z2});
      if (s.finish === "frosted" || s.finish === "daylit") section.finish = s.finish;
      return [section];
    }).slice(0, 40);
    if (sections.length) c.sections = sections;
    out.ceiling = c;
  }
  // vault（2026-11-15、西5号館の 4 階の製図室。JIA の写真 07-01_W5_77）：かまぼこ形の天井。coords＝頂部の線の 2 点（天井の長さの両はし）、
  // half＝頂部の線から立ち上がり（壁）までの横の m、z0・z1＝立ち上がり・頂部の高さ（床から m。そのあいだは円弧）。木の細い板を頂部の線に
  // 平行に pitch m おき（幅 slat・厚さ depth、裏の暗い面から drop 下）、col・back＝板・裏の色。sky＝頂部の天窓 { half（口の半分の幅）,
  // z（上のガラスの面の高さ。床から m）, pitch・slat（口の上にも続く細い板の間隔・幅）, bar（ガラスの横の枠の間隔 m） }、lights＝四角い
  // 照明の線 [{ v（頂部の線から横の m。1 点目→2 点目に見て左が +）, step（線に沿った間隔 m）, s0（1 点目からの最初の m） }]、
  // slots＝板の裏の黒い吹き出し口 [{ v, w（横の幅 m）, len, step, s0 }]、ends＝円弧の壁（立ち上がりより上）[{ s（1 点目からの m）,
  // wins（窓 [[v0, v1, z0, z1]]：床から m） }]
  if (f.vault && typeof f.vault === "object") {
    const V = f.vault;
    const vc = ptsOf(V.coords, 2);
    const half = numOr(V.half, [0.5, 40], null), vz0 = numOr(V.z0, [0.3, 30], null), vz1 = numOr(V.z1, [0.5, 40], null);
    if (vc.length === 2 && (vc[0][0] !== vc[1][0] || vc[0][1] !== vc[1][1]) && half != null && vz0 != null && vz1 != null && vz1 > vz0 + 0.1) {
      const o = { coords: vc, half, z0: vz0, z1: vz1 };
      const pitch = numOr(V.pitch, [0.04, 1], null);
      if (pitch != null) o.pitch = pitch;
      const slat = numOr(V.slat, [0.01, 0.9], null);
      if (slat != null) o.slat = slat;
      const depth = numOr(V.depth, [0.005, 0.3], null);
      if (depth != null) o.depth = depth;
      const drop = numOr(V.drop, [0, 0.5], null);
      if (drop != null) o.drop = drop;
      const hx = (v) => (typeof v === "string" && /^#[0-9a-fA-F]{6}$/.test(v) ? v.toLowerCase() : null);
      if (hx(V.col)) o.col = hx(V.col);
      if (hx(V.back)) o.back = hx(V.back);
      if (V.sky && typeof V.sky === "object" && Number.isFinite(+V.sky.half) && +V.sky.half > 0) {
        const sk = { half: round2(clampTo(V.sky.half, [0.1, half - 0.2], 0.8)), z: round2(clampTo(V.sky.z, [vz1, vz1 + 10], vz1 + 1)) };
        for (const [k, rg] of [["pitch", [0.04, 2]], ["slat", [0.01, 1]], ["bar", [0.2, 10]]]) {
          const v = numOr(V.sky[k], rg, null);
          if (v != null) sk[k] = v;
        }
        o.sky = sk;
      }
      const line = (q, len) => {
        if (!q || typeof q !== "object" || !Number.isFinite(+q.v) || !(+q.step > 0)) return null;
        const r = { v: round2(clampTo(q.v, [-half, half], 0)), step: round2(clampTo(q.step, [0.3, 100], 3)), s0: round2(clampTo(q.s0, [0, 1000], 0)) };
        if (!len && ["lampBank", "roundVent"].includes(q.fixture)) r.fixture = q.fixture;
        if (len) {
          r.len = round2(clampTo(q.len, [0.1, 20], 1));
          const w = numOr(q.w, [0.05, 4], null);
          if (w != null) r.w = w;
        }
        return r;
      };
      const lights = (Array.isArray(V.lights) ? V.lights : []).map((q) => line(q, false)).filter(Boolean).slice(0, 40);
      if (lights.length) o.lights = lights;
      const slots = (Array.isArray(V.slots) ? V.slots : []).map((q) => line(q, true)).filter(Boolean).slice(0, 40);
      if (slots.length) o.slots = slots;
      const ends = (Array.isArray(V.ends) ? V.ends : []).filter((e) => e && Number.isFinite(+e.s)).map((e) => {
        const r = { s: round2(clampTo(e.s, [0, 1000], 0)) };
        const wins = (Array.isArray(e.wins) ? e.wins : []).filter((p) => Array.isArray(p) && p.length === 4 && p.every((v) => Number.isFinite(+v)) && +p[1] > +p[0] && +p[3] > +p[2]).map((p) => p.map((v) => round2(+v))).slice(0, 8);
        if (wins.length) r.wins = wins;
        return r;
      }).slice(0, 8);
      if (ends.length) o.ends = ends;
      out.vault = o;
    }
  }
  if (f.digMode === "cut") out.digMode = "cut";
  const extraDigs = (Array.isArray(f.digs) ? f.digs : []).map((h) => ptsOf(h?.coords, 80, true)).filter((q) => q.length >= 3).slice(0, 12).map((coords) => ({ coords }));
  if (extraDigs.length) out.digs = extraDigs;
  // ceil: false＝この階の天井には穴をあけない（下の階へだけ抜ける口。2026-11-13 附属図書館の地下 1 階の階段の口）
  const holes = (Array.isArray(f.holes) ? f.holes : []).map((h) => ({ coords: ptsOf(h?.coords, 80, true), noCeil: h?.ceil === false })).filter((h) => h.coords.length >= 3).slice(0, 40).map((h) => (h.noCeil ? { coords: h.coords, ceil: false } : { coords: h.coords }));
  if (holes.length) out.holes = holes;
  const rooms = (Array.isArray(f.rooms) ? f.rooms : []).map((r) => {
    // 点は 240 まで（2026-11-12：80 までだと、長い点字ブロックの帯が途中で切られて斜めの大きな三角になった）
    const coords = ptsOf(r?.coords, 240, true);
    if (coords.length < 3) return null;
    const o = { coords };
    if (FLOOR_FINISHES.includes(r.finish)) o.finish = r.finish;
    // 部屋の床の模様の向き・大きさ（herring の杉綾。階の grid と同じ形。2026-11-13）
    if (Array.isArray(r.grid) && r.grid.length === 2 && r.grid.every((v) => v !== null && v !== "" && Number.isFinite(+v)) && +r.grid[1] > 0) {
      o.grid = [Math.round((((+r.grid[0] % 360) + 360) % 360) * 100) / 100, round2(clampTo(r.grid[1], [0.05, 5], 0.1))];
    }
    // over：床の穴（平地の床が見える穴）の上にも模様を描く（附属図書館の入口の踊り場＝地下 1 階の床の穴の中の平地。2026-11-13）
    if (r.over === true) o.over = true;
    if (typeof r.name === "string" && r.name.trim()) o.name = r.name.trim().slice(0, 40);
    const at = ptsOf([r.at], 1);
    if (at.length) o.at = at[0];
    return o;
  }).filter(Boolean).slice(0, 80);
  if (rooms.length) out.rooms = rooms;
  const walls = (Array.isArray(f.walls) ? f.walls : []).map((w) => {
    // 点は 240 まで（部屋と同じ。2026-11-14：80 までだと、附属図書館の地下の外まわりの壁（118・125 点の 1 本）の後ろが切られ、南の面に壁がなく外が透けて見えた）
    const coords = ptsOf(w?.coords, 240);
    if (coords.length < 2) return null;
    const o = { coords, kind: FLOOR_WALL_KINDS.includes(w.kind) ? w.kind : "wall" };
    if ((o.kind === "wall" || o.kind === "glass" && w.auto) && Number.isFinite(w.doorHeight)) o.doorHeight = round2(clampTo(w.doorHeight,[1.8,6],2.1));
    if ((o.kind === "wall" || o.kind === "glass") && w.shellGlazing === true) o.shellGlazing = true;
    if (o.kind === "mesh" && w.style === "expanded") {
      o.style = w.style;
      if (w.handrail === false) o.handrail = false;
    }
    // 一枚ガラスは途中の桟がなく、三角窓では終点で上枠と下枠が合う。
    if ((o.kind === "glass" || o.kind === "curtain") && w.pane === true) o.pane = true;
    const t = numOr(w.t, [0.02, 3], 0.15);
    if (t != null) o.t = t;
    const h = numOr(w.h, [0.1, 40], 3);
    if (h != null) o.h = h;
    if (o.kind === "rail" && Number.isInteger(w.crossbars)) o.crossbars = Math.max(1,Math.min(5,w.crossbars));
    const z0 = numOr(w.z0, [-5, 40], 0);
    if (z0 != null && z0 !== 0) o.z0 = z0;
    // 斜めの壁：折れ線の終わりの点での高さ h2・下の端 z02（始まりは h・z0、あいだは線形）
    const h2 = numOr(w.h2, [o.pane ? 0 : 0.1, 40], 3);
    if (h2 != null) o.h2 = h2;
    const z02 = numOr(w.z02, [-5, 40], 0);
    if (z02 != null) o.z02 = z02;
    // 開口 [始点, 終点]。室内の開き戸は、壁の進行方向に対して開く側を 3 つ目に持つ。
    const doors = (Array.isArray(w.doors) ? w.doors : []).filter(p => Array.isArray(p) &&
      (p.length === 2 || ((p.length === 3 || (p.length === 4 && w.doorFinish === "glass" && /^M-B\d{3}$/.test(p[3]))) && (p[2] === "left" || p[2] === "right"))) &&
      Number.isFinite(+p[0]) && Number.isFinite(+p[1]) && +p[1] > +p[0])
      .map(([a, b, side, code]) => [round2(+a), round2(+b), ...(side ? [side] : []), ...(code ? [code] : [])]).slice(0, 64);
    if (doors.length) o.doors = doors;
    if (["glass", "timber"].includes(w.doorFinish) && doors.some(d => d[2])) o.doorFinish = w.doorFinish;
    if (o.doorFinish === "glass" && w.hardware === "bronzeDiagonal") o.hardware = w.hardware;
    if (o.doorFinish === "glass" && w.kind === "ext" && Number.isFinite(w.transomTop)) o.transomTop = round2(clampTo(w.transomTop, [2.2, 5], 2.95));
    // 5 つ目があればアーチの窓（上の端は両端から arch m 上がる円弧。2026-11-15、西1号館の外の壁 ext）
    const wins = (Array.isArray(w.wins) ? w.wins : []).filter((p) => Array.isArray(p) && (p.length === 4 || p.length === 5) && p.every((v) => Number.isFinite(+v)) && +p[1] > +p[0] && +p[3] > +p[2]).map((p) => {
      const q = p.slice(0, 4).map((v) => round2(+v));
      if (p.length === 5 && +p[4] > 0) q.push(round2(Math.min(+p[4], q[3] - q[2] - 0.05)));
      return q;
    }).slice(0, 60);
    if (wins.length) o.wins = wins;
    if (doors.length && w.auto === true) o.auto = true; // 扉は自動ドア（campus3dDoors.js）
    if (o.auto && o.kind === "glass" && w.motif === "storeStripe") o.motif = w.motif;
    if (o.auto && w.kind === "curtain" && w.swing === true) o.swing = true;
    // 黒い枠（frame "dark"。石川台8号館のラウンジのガラスの仕切り。2026-11-17）
    if ((o.kind === "glass" || o.kind === "curtain") && ["dark", "recessed", "aluminum", "buttJoint"].includes(w.frame)) o.frame = w.frame;
    // すりガラスの菱形の模様の帯（glass）：band＝[下, 上]（壁の下の端から m）か [下, 上, 大きさの倍率]（附属図書館の学習棟：3 階のグループ研究室の
    // ガラスは 1、外まわりの窓のフリットは大きめ。2026-11-13）
    if (o.kind === "glass" && Array.isArray(w.band) && (w.band.length === 2 || w.band.length === 3) && w.band.every((v) => v != null && v !== "" && Number.isFinite(+v)) && +w.band[1] > +w.band[0]) {
      o.band = [round2(clampTo(w.band[0], [0, 5], 0.5)), round2(clampTo(w.band[1], [0.1, 6], 1.4))];
      if (w.band.length === 3 && +w.band[2] !== 1) o.band.push(round2(clampTo(w.band[2], [0.5, 4], 1)));
    }
    // ホームドア（psd）：style（"mg" 白い箱にオレンジの帯・オレンジの戸 / "om" 窓のある白い箱と戸）、track（この線路 track に電車が
    // 止まっているあいだ戸が開く。track の id）。doors は戸の口（折れ線の始めからの m）
    if (o.kind === "psd") {
      o.style = w.style === "om" ? "om" : "mg";
      if (typeof w.track === "string" && w.track) o.track = w.track.slice(0, 60);
    }
    if (o.kind === "bars" && w.style === "picket") o.style = "picket";
    // 腰のタイルの高さ（wains）・れんがの腰壁の高さ（rbrick）
    if (o.kind === "wains" || o.kind === "rbrick") {
      const th = numOr(w.th, [0.2, 4], o.kind === "rbrick" ? 2.4 : 1.3);
      if (th != null) o.th = th;
    }
    // れんがの腰壁の色（rbrick）：col＝れんが、col2＝目地（#rrggbb。なしは茶色のれんが。2026-11-16、本館の地下の通り抜けのクリーム色のれんが）
    if (o.kind === "rbrick") {
      for (const k of ["col", "col2"]) if (typeof w[k] === "string" && /^#[0-9a-fA-F]{6}$/.test(w[k])) o[k] = w[k].toLowerCase();
    }
    return o;
  }).filter(Boolean).slice(0, 3000); // 本館の 1 つの階は 1,800 本ほど（図面の柱・間仕切り・扉のまぐさ。2026-11-15）
  if (walls.length) out.walls = walls;
  const items = (Array.isArray(f.items) ? f.items : []).map((it) => {
    const coords = ptsOf(it?.coords, 40, true);
    if (coords.length < 3) return null;
    const z0 = round2(clampTo(it.z0, [-5, 40], 0));
    const z1 = round2(clampTo(it.z1, [z0 + 0.01, 45], z0 + 0.75));
    const o = { coords, z0, z1, kind: FLOOR_ITEM_KINDS.includes(it.kind) ? it.kind : "box" };
    if (it.mount === "ceiling" && ["white","column","glow","light","dlight"].includes(o.kind)) o.mount = "ceiling";
    if (o.kind === "stack" && (it.bookSide === 0 || it.bookSide === 1)) o.bookSide = it.bookSide;
    // 板を重ねた壁（slats）：壁の厚さ w・下で内へ入る量 lean・壁のない区間 gaps・平らな壁の区間 plain（ふちに沿った距離 [s0, s1]）
    if (o.kind === "slats") {
      const w = numOr(it.w, [0.05, 2], 0.45);
      if (w != null) o.w = w;
      const lean = numOr(it.lean, [-1, 1.5], 0);
      if (lean != null && lean !== 0) o.lean = lean;
      const spans = (a) => (Array.isArray(a) ? a : []).filter((q) => Array.isArray(q) && q.length === 2 && q.every((v) => Number.isFinite(+v)) && +q[1] > +q[0]).map((q) => [round2(+q[0]), round2(+q[1])]).slice(0, 12);
      const gaps = spans(it.gaps);
      if (gaps.length) o.gaps = gaps;
      const plain = spans(it.plain);
      if (plain.length) o.plain = plain;
    }
    // 色（2026-11-12）：color・color2（#rrggbb）、split（cyl の色の変わる高さ。床から m）
    const hx = (v) => (typeof v === "string" && /^#[0-9a-fA-F]{6}$/.test(v) ? v.toLowerCase() : null);
    if (hx(it.color)) o.color = hx(it.color);
    if (hx(it.color2)) o.color2 = hx(it.color2);
    if (FLOOR_ITEM_STYLES[o.kind]?.includes(it.style)) o.style = it.style;
    if (o.kind === "tvm" && Number.isInteger(it.machineNo) && it.machineNo >= 1 && it.machineNo <= 99) o.machineNo = it.machineNo;
    if (o.kind === "poster" && (SIGN_PRINTS.has(it.print) || Object.hasOwn(SHOP_PRINTS, it.print))) o.print = it.print;
    if ((o.kind === "poster" || o.kind === "mat") && MARKET_ART.has(it.relief ?? it.print)) o.relief = it.relief ?? it.print;
    if (o.kind === "market") {
      o.style ??= "gondola";
      const assortment = MARKET_STYLES[o.style];
      if (assortment.length) o.stock = assortment.includes(it.stock) ? it.stock : assortment[0];
      if (o.style === "gondola" && assortment.includes(it.stock2)) o.stock2 = it.stock2;
      if (o.style === "gondola" && it.endShelves === false) o.endShelves = false;
      if ((o.style === "selfCheckout" || o.style === "payment") && Number.isInteger(it.n)) o.n = Math.max(1, Math.min(99, it.n));
    }
    if (SHOP_STOCK[o.kind]?.includes(it.stock)) o.stock = it.stock;
    // つばめテラス。配膳台の最初の辺は客側、z1 はガラスカバーの上端。
    if (o.kind === "servery" && ["salad", "buffet"].includes(it.service)) o.service = it.service;
    if ((o.kind === "chair" || o.kind === "table") && it.slatted === true && coords.length === 4) o.slatted = true;
    if (o.kind === "platform" && FLOOR_FINISHES.includes(it.finish)) o.finish = it.finish;
    if (o.kind === "woodchair" && it.folding === true) o.folding = true;
    if (o.kind === "box" && it.pillow === true) o.pillow = true;
    if (o.kind === "white" && it.flowers === true) o.flowers = true;
    if (o.kind === "openshelf" && it.brochures === true) o.brochures = true;
    // color3（2026-11-15、西5号館の食堂）：table の 1 本脚の足もとの丸い台、woodchair の背の板の色
    if (o.kind === "globe" && it.stand === true) { o.stand = true; if (hx(it.color)) o.color = hx(it.color); } // 置いた地球儀（2026-11-18）
    if (o.kind === "wboard" && it.clear === true) o.clear = true; // 透明のついたて（板なし。2026-11-18）
    if (hx(it.color3) && (o.kind === "table" || o.kind === "woodchair" || o.kind === "poster" || o.kind === "tseat")) o.color3 = hx(it.color3); // poster は紙の上の図の色（2026-11-15）
    const split = numOr(it.split, [0, 40], 0);
    if (split != null && o.kind === "cyl") o.split = split;
    // 踊り場の台（platform）の手すり：辺ごと（辺 i は点 i → 点 i+1）の "glass" / "mesh" / "rail" か null（2026-11-14、学習棟の階段の踊り場）
    const RAILK = FLOOR_RAIL_KINDS;
    if (o.kind === "platform" && Array.isArray(it.rails) && it.rails.some((k) => RAILK.includes(k))) o.rails = coords.map((_, i) => (RAILK.includes(it.rails[i]) ? it.rails[i] : null));
    // ゴミ箱の棚の区画の数（bincab。なければ 0.6m ごと）
    if ((o.kind === "bincab" || o.kind === "cabinet") && Number.isFinite(+it.n) && +it.n >= 1) o.n = Math.min(12, Math.round(+it.n)); // 木の収納（cabinet）の扉の枚数も
    // 冷蔵ケース（cooler）の扉の枚数・コンテナの山（crates）の段の数、オープンケースの平台（chiller の low）。2026-11-17、セブン-イレブン
    if ((o.kind === "cooler" || o.kind === "crates") && Number.isFinite(+it.n) && +it.n >= 1) o.n = Math.min(24, Math.round(+it.n));
    if (o.kind === "chiller" && it.low === true) o.low = true;
    // 棚（2026-11-13）：列・段の数、本の割合（cubeshelf）、下の引き出しの段の数・両面・木の天板（openshelf）
    if (o.kind === "cubeshelf" || o.kind === "openshelf") {
      if (Number.isFinite(+it.cols) && +it.cols >= 1) o.cols = Math.min(20, Math.round(+it.cols));
      if (Number.isFinite(+it.rows) && +it.rows >= 1) o.rows = Math.min(12, Math.round(+it.rows));
      if (o.kind === "cubeshelf" && Number.isFinite(+it.books) && +it.books > 0) o.books = Math.round(Math.min(1, +it.books) * 100) / 100;
      if (o.kind === "openshelf") {
        if (Number.isFinite(+it.drawers) && +it.drawers >= 1) o.drawers = Math.min(12, Math.round(+it.drawers));
        if (it.double === true) o.double = true;
        if (it.top === "wood") o.top = "wood";
      }
    }
    // 斜めの板の屋根（wedge）：点ごとの上の面の高さ zs（床から m）・板の厚さ thick・口の辺 open（2026-11-13）
    if (o.kind === "wedge") {
      const zs = Array.isArray(it.zs) && it.zs.length === coords.length && it.zs.every((v) => Number.isFinite(+v)) ? it.zs.map((v) => round2(clampTo(v, [z0, 45], z0))) : null;
      if (!zs) return null;
      o.zs = zs;
      o.z1 = Math.max(o.z1, ...zs);
      const th = numOr(it.thick, [0.05, 2], 0.3);
      if (th != null) o.thick = th;
      // 閉じた辺の側の壁の厚さ（なしは板の厚さ。2026-11-14）
      const wt = numOr(it.wallT, [0.05, 2], null);
      if (wt != null) o.wallT = wt;
      const open = (Array.isArray(it.open) ? it.open : []).filter((k) => Number.isInteger(k) && k >= 0 && k < coords.length);
      if (open.length) o.open = [...new Set(open)];
    }
    // 図書館の書架（stack）：段の数・本の割合（2026-11-13）
    if (o.kind === "stack") {
      if (Number.isFinite(+it.rows) && +it.rows >= 1) o.rows = Math.min(12, Math.round(+it.rows));
      if (Number.isFinite(+it.books) && +it.books >= 0) o.books = Math.round(Math.min(1, +it.books) * 100) / 100;
      // goods：本でなく店の商品（色とりどりの小さな箱。本館の地下の生協のゴンドラの棚。2026-11-16）
      if (it.goods === true) o.goods = true;
      else if (it.goods === "food") o.goods = "food"; // 食べ物の色（パン・カップ麺。2026-11-17、セブン-イレブン）
    }
    // 板を重ねた切り抜きの形（woodcut）・木の板の表示の字（woodsign。英字・数字・空白 24 字まで）
    if (o.kind === "woodcut" && WOODCUT_SHAPE_KEYS.includes(it.shape)) o.shape = it.shape;
    if (o.kind === "woodsign" && typeof it.text === "string") {
      const tx = it.text.replace(/[^A-Za-z0-9 &'.:-]/g, "").slice(0, o.style === "fascia" ? 48 : 24);
      if (tx) o.text = tx;
    }
    // エレベーター（lift）の乗り場（2026-11-13、附属図書館）：hall＝乗り場の壁の外の面が扉の面（1 本目の辺）からどれだけ外か（m。厚い打ち放しの
    // 壁の奥の扉。呼びボタンはこの面に付く）、panel "strip"＝縦長のステンレスの操作盤（表示・上下・車いす用のボタン）。なしは Taki の細いボタン
    if (o.kind === "lift") {
      const hall = numOr(it.hall, [0, 1.5], 0);
      if (hall != null && hall > 0) o.hall = hall;
      if (it.panel === "strip") o.panel = "strip";
    }
    return o;
  }).filter(Boolean).slice(0, 1400);
  if (items.length) out.items = items;
  const stairs = (Array.isArray(f.stairs) ? f.stairs : []).map((s) => {
    const coords = ptsOf(s?.coords, 2);
    if (coords.length < 2 || (coords[0][0] === coords[1][0] && coords[0][1] === coords[1][1])) return null;
    const o = { coords, width: round2(clampTo(s.width, [0.4, 30], 1.5)), rise: round2(clampTo(s.rise, [-30, 30], 3)), kind: FLOOR_STAIR_KINDS.includes(s.kind) ? s.kind : "white" };
    const z0 = numOr(s.z0, [-30, 40], 0);
    if (z0 != null && z0 !== 0) o.z0 = z0;
    // skew は小数 4 桁（長い階段で両わきをガラスなどの線に平行に保つ。2 桁だと 9m で 2〜3cm ずれる）
    const skew = s.skew != null && s.skew !== "" && Number.isFinite(+s.skew) ? Math.round(clampTo(s.skew, [-3, 3], 0) * 1e4) / 1e4 : null;
    if (skew != null && skew !== 0) o.skew = skew;
    const steps = s.steps != null && Number.isFinite(+s.steps) ? Math.round(clampTo(s.steps, [1, 200], 1)) : null;
    if (steps != null) o.steps = steps;
    if (s.flush === true && (steps == null || steps >= 2)) o.flush = true;
    // スロープは描画・歩行ともに両端を結ぶ斜面。
    if (s.ramp === true) o.ramp = true;
    const rails = (Array.isArray(s.rails) ? s.rails : [s.rails, s.rails]).slice(0, 2).map((k) => (FLOOR_RAIL_KINDS.includes(k) ? k : null));
    if (rails.some(Boolean)) o.rails = [rails[0] ?? null, rails[1] ?? null];
    return o;
  }).filter(Boolean).slice(0, 40);
  if (stairs.length) out.stairs = stairs;
  // 2026-11-12（大岡山駅、ユーザー「階段とエスカレーター周辺がダメすぎ。既存のものを流用するのではなくしっかり再現するためにないものは
  // 新しく作って。エスカレーターは動かさないと」）：
  // escalators（エスカレーター：[{ coords（下のくし → 上のくしのまん中の線）, rise（上がる高さ m）, z0（下の床。この階の床から m）,
  // width（段の幅 m）, flats（[下, 上]：くしから斜めの始まりまでの平らなところ m）, dir（"up" 上り / "down" 下り / "stop" 止まっている）,
  // speed（段の速さ m/s）, newel（欄干がくしの外へ出る長さ m）, panel（欄干の板 "glass" / "steel"） }]。段は campus3dEscalator が動かす）
  const escalators = (Array.isArray(f.escalators) ? f.escalators : []).map((e) => {
    const coords = ptsOf(e?.coords, 2);
    if (coords.length < 2 || (coords[0][0] === coords[1][0] && coords[0][1] === coords[1][1])) return null;
    const o = { coords, rise: round2(clampTo(e.rise, [0.2, 30], 3)), width: round2(clampTo(e.width, [0.5, 1.4], 1)) };
    const z0 = numOr(e.z0, [-30, 40], 0);
    if (z0) o.z0 = z0;
    if (Array.isArray(e.flats) && e.flats.length === 2 && e.flats.every((v) => Number.isFinite(+v))) o.flats = e.flats.map((v) => round2(clampTo(v, [0.3, 5], 1.2)));
    o.dir = ["up", "down", "stop"].includes(e.dir) ? e.dir : "up";
    o.speed = round2(clampTo(e.speed, [0, 1.5], 0.5));
    o.newel = round2(clampTo(e.newel, [0.3, 2], 0.9));
    o.panel = e.panel === "steel" ? "steel" : "glass";
    return o;
  }).filter(Boolean).slice(0, 12);
  if (escalators.length) out.escalators = escalators;
  // flights（踊り場のある石の階段：[{ coords（いちばん下の蹴上げのまん中 → いちばん上の段の角＝上の階の床のふちのまん中）, width, rise, z0,
  // runs（下からの流れごとの蹴上げの数）, landings（流れのあいだの踊り場の長さ m）, marks（段の角の両はしの黄と赤の印）,
  // bands（ピンクの帯の蹴上げ：[[下からの蹴上げの番号（0 から）, 左, 右]]。左右は幅の割合 0〜1、上る向きに見て左から）,
  // rails（[左, 右]：wall2 壁の 2 段の手すり / frost すりガラスの仕切りと手すり / null）,
  // arrows（踊り場の床の矢印：[[踊り場の番号, 横の位置（割合）, 向き 1 上り / −1 下り]]）, tactile（上と下の点字ブロック） }]）
  const flights = (Array.isArray(f.flights) ? f.flights : []).map((s) => {
    const coords = ptsOf(s?.coords, 2);
    if (coords.length < 2 || (coords[0][0] === coords[1][0] && coords[0][1] === coords[1][1])) return null;
    const runs = (Array.isArray(s.runs) ? s.runs : []).map((v) => Math.round(clampTo(v, [1, 40], 10))).slice(0, 6);
    const o = { coords, width: round2(clampTo(s.width, [0.6, 12], 2)), rise: round2(clampTo(s.rise, [0.1, 30], 3)), runs: runs.length ? runs : [Math.max(1, Math.round(clampTo(s.rise, [0.1, 30], 3) / 0.17))] };
    const z0 = numOr(s.z0, [-30, 40], 0);
    if (z0) o.z0 = z0;
    o.landings = o.runs.slice(1).map((_, i) => round2(clampTo(Array.isArray(s.landings) ? s.landings[i] : s.landings, [0.6, 8], 1.5)));
    if (s.marks === true) o.marks = true;
    if (s.tactile === true) o.tactile = true;
    const nR = o.runs.reduce((a, b) => a + b, 0);
    const bands = (Array.isArray(s.bands) ? s.bands : []).filter((b) => Array.isArray(b) && b.length === 3 && b.every((v) => Number.isFinite(+v))).map((b) => [Math.round(clampTo(b[0], [0, nR - 1], 0)), round2(clampTo(b[1], [0, 1], 0)), round2(clampTo(b[2], [0, 1], 1))]).filter((b) => b[2] > b[1]).slice(0, 80);
    if (bands.length) o.bands = bands;
    const rails = (Array.isArray(s.rails) ? s.rails : []).slice(0, 2).map((k) => (k === "wall2" || k === "frost" ? k : null));
    if (rails.some(Boolean)) o.rails = [rails[0] ?? null, rails[1] ?? null];
    const arrows = (Array.isArray(s.arrows) ? s.arrows : []).filter((a) => Array.isArray(a) && a.length === 3 && a.every((v) => Number.isFinite(+v))).map((a) => [Math.round(clampTo(a[0], [0, 5], 0)), round2(clampTo(a[1], [0, 1], 0.5)), +a[2] < 0 ? -1 : 1]).slice(0, 12);
    if (arrows.length) o.arrows = arrows;
    return o;
  }).filter(Boolean).slice(0, 12);
  if (flights.length) out.flights = flights;
  const lids =(Array.isArray(f.lids) ? f.lids : []).map((l) => ptsOf(l?.coords, 80, true)).filter((c) => c.length >= 3).slice(0, 12).map((coords) => ({ coords }));
  if (lids.length) out.lids = lids;
  const hides = (Array.isArray(f.hides) ? f.hides : []).filter((s) => typeof s === "string" && s).map((s) => s.slice(0, 60)).slice(0, 60);
  if (hides.length) out.hides = hides;
  // cutHides：階を切り取って見るあいだだけ描かない構造物（2026-11-15 本館：宙に浮いた時計塔の上の段・車寄せの屋根。上から階を見るとき
  // 玄関ホールの上にかぶさっていた。歩いて見る・ふだんは描く）
  const cutHides = (Array.isArray(f.cutHides) ? f.cutHides : []).filter((s) => typeof s === "string" && s).map((s) => s.slice(0, 60)).slice(0, 60);
  if (cutHides.length) out.cutHides = cutHides;
}

// 詳細モードで使う構造物の並び（描く・歩く・焼き込む）。detail が false（ふだん）は level "all" と同じ（外の窓から中が見える）。
// 階のある建物（host）は、level が "all"（全部の階＝ふだん・歩いて見るとき）なら外から見える殻（detailShell。中からは見えない・
// 歩くと屋根の板と屋根だけ・ガラスは透ける）、ほかの level（order の数）なら描かない（切り取った階を上から見る）。階は order が level 以下のもの（"all" なら全部）。
// 地下の階（z < 0）の下の地面を掘る dig は、level によらず全部の地下の階から（階を切りかえても地面を焼き直さない）。
// 階の hides の構造物は、詳細モードのあいだ描かない。地図の建物を置きかえる（replacedBuildings）のは、ふだんの並びのまま
// 階が中にある建物の id（host と hosts）
export const floorHosts = (f) => (f.hosts?.length ? [f.host, ...f.hosts] : [f.host]);
export function detailView(features, { detail = false, level = "all" } = {}) {
  features=lobbyPlan(features,toXY,toLngLat,foldedScreenBays);
  features=honkanPortal(features,toXY,toLngLat);
  features=carriagePorch(features,toXY,toLngLat);
  features=openNorthPortal(features,toXY,toLngLat);
  features=diningLoggia(features,toXY,toLngLat);
  features=lowerHallPlan(features,toXY,toLngLat);
  features=courtPlan(features,toXY,toLngLat);
  features=southLabPlanting(features,toXY,toLngLat);
  features=stationTerraces(features,toXY,toLngLat);
  features=libraryApproach(libraryStreetPlan(features));
  features=ridgePlan(features);
  // Walking also streams the interior in the default campus view.
  // Its envelope, signs and deck must follow the same survey as 2F.
  features=diningDeck(features);
  features=forecourtPlan(features,preparePaving);
  features=westCourts(circleWest(features));
  features=mainGate(features,toXY,toLngLat);
  features=promenadePlan(features);
  features=junctionStreet(junctionPlan(features),offsetLine);
  features=southWalk(features);
  features=i1Forecourt(features.map(i1Approach));
  features=serviceRoad(features);
  features=internationalDrive(features);
  features=residenceSite(features);
  features=pairCourtEntrances(features);
  features=threeApproach(features);
  features=fiveApproach(features);
  features=eightApproach(features);
  features=sevenApproach(features);
  features=southFivePlan(lectureApproach(features));
  features=avenueLanding(southStore(features));
  features=patioPlan(features);
  const floors = features.filter((f) => f.type === "floor" && f.host);
  if (!floors.length) return features;
  const hosts = new Set(floors.flatMap(floorHosts));
  const floorIds = new Set(floors.map(f => f.id));
  const hasFloorLeaf = w => w.leafFloor && floorIds.has(w.leafFloor);
  const hostById = new Map(features.filter((f) => f.type === "building" && hosts.has(f.id)).map((f) => [f.id, f]));
  const hides = new Set(floors.flatMap((f) => f.hides || []));
  const all = !detail || level === "all";
  const cutHides = all ? null : new Set(floors.flatMap((f) => f.cutHides || []));
  const stationCut=!all && hosts.has("stn-under") && features.some(f=>f.stationBase);
  const overTracks=stationCut ? overStationTracks(features,level,toXY,pointInRing) : null;
  const trackBed=floors.find(f=>f.id==="stnb1-bed");
  const out = [];
  for (const f of features) {
    if(stationCut && (aboveStationCut(f,level) || overTracks?.(f)))continue;
    if(wellSiteIds.has(f.id) && floorIds.has("taki-int-b2")){
      out.push(wellExterior(f));
      continue;
    }
    if(f.id==="lw-b1-recess" && floorIds.has("taki-int-b1")){
      out.push(plazaRecess(f));
      continue;
    }
    if (f.type === "floor") {
      // hostRef：建物（屋根の下の天井の高さ。campus3dMesh.js）
      // noLid：地下の階を見るときは、地面の高さの床（lids）を描かない（上から地下の階が見えるように）
      // hostRefs：hosts もあるとき、全部の建物（点の上の屋根の高さは、その点を含む建物から。campus3dMesh.js）
      if (f.host && (all || f.order <= level)) {
        let floor=plazaFloorPlan(platformPlan(stationLobby(f,toXY,toLngLat),toXY,toLngLat,features));
        // One plan for streaming, collisions, seat picks and cutaways.
        if (f.id.startsWith("lib-int-")) floor=readingPlan(floor);
        if (f.id==="w5-2f-floor") floor=tsubamePlan(floor);
        if (f.id==="hon-int-1f" || f.id==="hon-int-2f" || f.id==="hon-int-3f" || f.id==="hon-int-b1") floor=landingSection(floor,toXY,toLngLat);
        if (f.id==="hon-int-1f" || f.id==="hon-int-1f-ent") floor=foyerPlan(floor,toXY,toLngLat);
        if (/^hon-int-[123]f$/.test(f.id) || floor.lowerHall) floor=galleryPlan(floor,toXY,toLngLat);
        if (f.id==="hon-int-b1" || f.id==="hon-lect-int") floor=honkanClassPlan(floor,toXY,toLngLat);
        if (f.id==="k70-int-hall" || f.id==="k70-int-hall-rear") floor=auditoriumFloor(floor,toXY,toLngLat);
        if(f.id==="i8-int-1f-e")floor=ishikawadaiLounge(floor,toXY,toLngLat);
        const o = { ...floor, cut: !all && f.order === level, noLid: !all && level < 0, hostRef: hostById.get(f.host) || null };
        if (all && o.hostRef?.windows?.some(w => w.frame === "silverSash")) o.hostSashes = true;
        if (f.hosts?.length) o.hostRefs = floorHosts(f).map((id) => hostById.get(id)).filter(Boolean);
        out.push(o);
      }
      continue;
    }
    if (detail && hides.has(f.id)) continue;
    if (cutHides?.has(f.id)) continue;
    if ((f.circleSteel || f.sevenSteel || f.labSteel || f.oneSteel) && !all) {
      if(level>=0)out.push({...f,steelCut:level});
      continue;
    }
    if(trackBed && f.type==="sign" && f.id.startsWith("stnb1-name-")){
      out.push(mountTrackName(f,trackBed,toXY,toLngLat));
      continue;
    }
    if(f.type==="sign" && f.led && f.dep){
      const displays=stationDisplays(f,signFrame(f),toLngLat);
      if(displays){
        out.push(...displays);
        continue;
      }
    }
    if (f.type === "building" && hosts.has(f.id)) {
      if (all) {
        const shell = { ...(f.id==="bmvj4e1wfjq0s"?plazaShell(f):f.id==="w5-2f"?diningShell(f):f), detailShell: true };
        // 階の開き戸が動く開口は、外殻の固定ガラスと中桟を重ねない。
        if (f.windows?.some(hasFloorLeaf)) {
          shell.windows = f.windows.map(w => hasFloorLeaf(w) ? { ...w, kind: "opening" } : w);
        }
        out.push(shell);
      }
      continue;
    }
    out.push(f);
  }
  if(all && floorIds.has("hon-int-b1"))matchWellWindows(out,toXY,toLngLat);
  // digMode "cut" の地下の階（大岡山駅の地下ホーム：広場・道路の下）は、詳細モードで地下の階を切り取って見るときだけ掘る（ふだんは
  // 地面をそのまま＝道路・横断歩道の塗りを守る。歩いて見るときは CampusMap3D がカメラを地面の下へ入れる）。digs（エスカレーターの口・
  // 改札の中の床の下など）はいつも掘る。帯（band: false）は描かない：ふちの壁は階の壁で作る
  if(floorIds.has("taki-int-b2")){
    layWellFill(out);
    // The exterior curtain used to extend nine metres down behind the
    // separately framed B2 court. Clip only that part of the host, and
    // only if its replacement actually made it into the displayed floor.
    if(all && out.some(f=>f.dryGarden)){
      const t=out.find(f=>f.id==="bmvj4e1wfjq0s" && f.shellReturns?.[8]);
      if(t)t.curtainBases={6:[.666,1,-4.524],7:[0,1,-4.524],8:[0,t.shellReturns[8].end,-4.524]};
    }
    // The six-stool kitchen carries the lettering on the wall itself.
    // Keep the stand-alone sign if the original room was edited.
    if(out.some(f=>f.kitchenIsland)){
      const i=out.findIndex(f=>f.id==="taki-b2-kitchen-sign" && f.type==="sign" &&
        f.z===1.82 && f.width===.9 && f.texts?.[0]?.t==="KITCHEN");
      if(i!==-1)out.splice(i,1);
    }
  }
  const cutBasement = detail && level !== "all" && level < 0;
  for (const f of floors) {
    if (!(f.z < -0.5)) continue;
    const depth = round2(f.z - f.slab - 0.35);
    if (f.digMode !== "cut" || cutBasement) {
      const dig={ id: `dig:${f.id}`, type: "dig", coords: f.coords, holes: f.holes, groundRef: f.groundRef, depth };
      // A covered pocket shares the slab above, not the basement wall's
      // soil skirt. The latter must end inside the pocket's side lining.
      if(f.id==="taki-int-b2"){
        const bay=features.find(t=>t.id==="lw-b2-sw" && t.ceiling>0);
        if(bay)dig.bandRecess=bay.coords.map(toXY);
      }
      if(f.id==="taki-int-b1" && features.some(t=>t.id==="smv8u1f9u5xbl"))
        dig.bandRecess=wellStairRecess(f);
      out.push(dig);
    }
    (f.digs || []).forEach((d, i) => out.push({ id: `dig:${f.id}:${i}`, type: "dig", coords: d.coords, groundRef: f.groundRef, depth, band: false }));
  }
  return out;
}
// 地下の階（z が −0.5 より下の floor）の形：[{ ring, holes }]（平面の m）。平地の垂直なふちの外（帯の側）がここなら、そこは土でなく
// 建物の中：平地の壁は土の帯（WALL_T + WALL_CAP）でなく薄い壁（WALL_IN）、透明なガラスの面（clearGlassFace）はガラスの上の端から
// 上だけの梁で、ガラスは半透明（向こうの建物の中が見える。campus3dMesh の addTerraceWalls・addCovered、歩く当たりは campus3dWalk）。
// 中の見える建物の殻（detailShell）の壁も、外がここなら地面の少し下まで（地下の階の中へ殻の壁を下ろさない。地下は階の壁）
export const WALL_IN = 0.3;

// These strips replace the old *surface* after the Taki light court
// was moved. The retaining walls belong to taki-pit. Extruding the fills
// down to the lower DEM samples would wall off both ends of the B1 walk
// from the meeting rooms to the Global Lounge (0723, 372–388 seconds).
export function courtFillBase(f){
  return (f.id==="taki-move-fill-6" || f.id==="taki-move-fill-7") && Number.isFinite(f.elev)
    ? f.elev-.36 : -Infinity;
}
// エレベーター（階の物 kind "lift"：4 点の四角の昇降路。1 本目の辺が扉の面）の扉の口の幅・高さと、昇降路の壁の厚さ（m）
export const LIFT_DOOR_W = 0.9;
export const LIFT_DOOR_H = 2.1;
export const LIFT_WALL = 0.12;
export function basementRegions(features, { walk = false } = {}) {
  // 掘らない地下の階（digMode "cut" で、いまの並びに掘る dig がない）は、上の地面が土のまま：平地の壁は土の帯のまま。
  // 歩く世界（walk）では digMode "cut" の地下の階も地下（歩く人は地面の下へ入る。附属図書館の入口の穴の自動ドアから地下 1 階へ。2026-11-13）
  const dug = new Set(features.filter((f) => f.type === "dig").map((f) => f.id));
  return features
    .filter((f) => f.type === "floor" && f.host && f.z < -0.5 && f.coords?.length > 2 && (walk || f.digMode !== "cut" || dug.has(`dig:${f.id}`)))
    .map((f) => ({ ring: f.coords.map(toXY), holes: (f.holes || []).map((h) => (h.coords || h).map(toXY)) }));
}
export const inBasement = (regions, p) => regions.some((r) => pointInRing(p[0], p[1], r.ring) && !r.holes.some((h) => pointInRing(p[0], p[1], h)));
// 平地の面（faces の 1 つ）が、向こうの見えるガラス（すりガラスでない）か
export const clearGlassFace = (fc) => !!(fc && fc.glass > 0 && !fc.frost);
// 階の並び（詳細モードの階を選ぶボタン）：[{ order, level }]（order の順。同じ order は最初の名前）
export function floorLevels(features) {
  const m = new Map();
  for (const f of features) if (f.type === "floor" && f.host && !m.has(f.order)) m.set(f.order, f.level);
  return [...m.entries()].sort((a, b) => a[0] - b[0]).map(([order, level]) => ({ order, level }));
}
// 地下の階の下を掘る（詳細モード）：形の中（穴の中は除く）の地面を、groundRef の地面 + depth まで下げる（下げるだけ）。
// ふちの外は WALL_T の帯の中で段差（掘った地面のにじみを帯が隠す。campus3dInterior.js の addDigBand）。groundAt は掘る前の地面
export function prepareDig(f, groundAt) {
  const ring = f.coords.map(toXY);
  if (ring.length < 3) return null;
  const holes = (f.holes || []).map((h) => h.coords.map(toXY)).filter((h) => h.length > 2);
  const mean = ring.reduce((a, p) => [a[0] + p[0] / ring.length, a[1] + p[1] / ring.length], [0, 0]);
  const g0 = groundAt(f.groundRef || toLngLat(mean));
  if (!Number.isFinite(g0)) return null;
  const level = g0 + f.depth;
  const box = bboxOf(ring, WALL_T + 1);
  // A surveyed, fenced light well can border a stair. Its retaining
  // wall is narrower than the default cut around a basement floor.
  const margin = f.burnMargin ?? WALL_T * .75;
  const burn = (x, y, v) => {
    if (!(level < v) || !inBox(box, x, y)) return v;
    if (holes.some((h) => pointInRing(x, y, h))) return v;
    if (pointInRing(x, y, ring)) return level;
    return distToRing(x, y, ring) < margin ? level : v;
  };
  return { f, ring, holes, level, g0, box, burn };
}

// ── タイムスリップ（2026-11-16）：どの feature にも from・until（日本時間の "YYYY-MM-DD"）をつけられる ──
// from はその日の 0 時から、until はその日の 0 時の前まで（until の日にはもうない）。どちらもなければいつでもある。
// 地図は世界の時計（campus3dClock）の日付にあるものだけを描く・歩く（CampusMap3D）
const DAY_RE = /^(\d{4})-(\d{2})-(\d{2})$/;
export function normDay(v) {
  if (typeof v !== "string") return null;
  const s = v.trim();
  const m = DAY_RE.exec(s);
  if (!m) return null;
  const d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
  return d.getUTCFullYear() === +m[1] && d.getUTCMonth() === +m[2] - 1 && d.getUTCDate() === +m[3] ? s : null;
}
export const isDated = (f) => !!(f && (f.from || f.until));
export const aliveOn = (f, day) => !day || ((!f.from || f.from <= day) && (!f.until || day < f.until));
// Only the filmed date has the earlier table and queue arrangement.
// Pass it on the floor so mesh, collision and seat builds use the same plan.
const supperOn = (features, day) => day===supperSurvey && features.some(f=>f.id==="w5-2f-floor");
const storedOn = (features, day) => day===patioDate && features.some(f=>f.id===patioAnchor);
export function featuresAt(features, day, stored=storedOn(features,day)) {
  let current = day && features.some(isDated) ? features.filter(f=>aliveOn(f,day)) : features;
  if(stored)current=current.map(f=>f.id===patioAnchor?{...f,patioStored:true}:f);
  return supperOn(current,day)
    ? current.map(f=>f.id==="w5-2f-floor"?{...f,supperSurvey:true}:f)
    : current;
}
// その日にある「日付のついた feature」の id（これが変わったときだけ描き直す）
export const eraKey = (features, day, stored=storedOn(features,day)) => features.filter((f) => isDated(f) && aliveOn(f, day)).map((f) => f.id).join("|")+
  (supperOn(features,day)?"|w5-supper":"")+(stored?"|taki-stored":"");

export function parseFeatures(json) {
  const list = Array.isArray(json) ? json : json && Array.isArray(json.features) ? json.features : [];
  const seen = new Set();
  return list.map(normalizeFeature).filter((f) => f && !seen.has(f.id) && seen.add(f.id));
}
export const serializeFeatures = (features) => `${JSON.stringify({ version: 1, features: features.map(normalizeFeature).filter(Boolean) }, null, 1)}\n`;

// 新しく描いた構造物（座標だけ）を既定値で作る
export const createFeature = (type, coords, extra = {}) => normalizeFeature({ type, coords, ...DEFAULTS[type], ...extra, id: newId(type) });

// ── 折れ線の計算（平面の m 座標）──
export function cumulative(xy) {
  const c = [0];
  for (let i = 1; i < xy.length; i++) c.push(c[i - 1] + Math.hypot(xy[i][0] - xy[i - 1][0], xy[i][1] - xy[i - 1][1]));
  return c;
}

// 距離 s の位置の値（vals は頂点ごとの値）
export function lerpAlong(cum, vals, s) {
  const n = cum.length;
  if (s <= 0) return vals[0];
  if (s >= cum[n - 1]) return vals[n - 1];
  let i = 1;
  while (cum[i] < s) i++;
  const k = (s - cum[i - 1]) / (cum[i] - cum[i - 1] || 1);
  return vals[i - 1] + (vals[i] - vals[i - 1]) * k;
}

// 頂点ごとの高さ（標高 m）。z[i] が数なら「その点の地面 + z[i]」、空なら
// 両端は地面、途中は前後の決まった点のあいだを距離で直線に結ぶ
export function vertexElevations(coords, z, groundAt) {
  const n = coords.length;
  const cum = cumulative(coords.map(toXY));
  const E = new Array(n).fill(null);
  for (let i = 0; i < n; i++) {
    if (z && typeof z[i] === "number") E[i] = groundAt(coords[i]) + z[i];
    else if (i === 0 || i === n - 1) E[i] = groundAt(coords[i]);
  }
  for (let i = 1; i < n - 1; i++) {
    if (E[i] != null) continue;
    let b = i + 1;
    while (E[b] == null) b++;
    E[i] = E[i - 1] + ((E[b] - E[i - 1]) * (cum[i] - cum[i - 1])) / (cum[b] - cum[i - 1] || 1);
  }
  return { cum, elev: E };
}

/**
 * 坂道・階段（と橋）の高さの折れ線。頂点に加えて、曲がり角の踊り場のふち（角から ±半幅）にも点を置く。
 * 踊り場（flat の区間と、corner なら曲がり角）は平らにし、決まった点どうしの高さの差は、残りの区間に長さの割合で割り振る
 * （どの段の区間も同じ勾配になる）。決まった点は、z のある頂点（地面 + z）と両端（地面）
 * @returns { xy, cum（頂点の中心線に沿った距離）, s・e（折れ線の点の距離と標高）, flat（折れ線の区間ごとに平らか）, elev（頂点の標高） }
 */
export function pathProfile(f, groundAt) {
  const xy = f.coords.map(toXY);
  const cum = cumulative(xy);
  const n = xy.length;
  // The landings of stairs inside an excavation share the measured
  // levels of the adjoining terraces, independent of the grade above.
  const fixed = f.fixedHeights || f.coords.map((c, i) => (f.z && typeof f.z[i] === "number" ? groundAt(c) + f.z[i] : i === 0 || i === n - 1 ? groundAt(c) : null));
  const knots = cum.map((s, v) => ({ s, v }));
  const zones = []; // 曲がり角の踊り場 [s0, s1]
  if (f.corner && f.width) {
    const wv = vertexWidths(f);
    const cv = vertexShifts(f);
    for (let i = 1; i < n - 1; i++) {
      const ax = xy[i][0] - xy[i - 1][0];
      const ay = xy[i][1] - xy[i - 1][1];
      const bx = xy[i + 1][0] - xy[i][0];
      const by = xy[i + 1][1] - xy[i][1];
      const la = Math.hypot(ax, ay);
      const lb = Math.hypot(bx, by);
      if (!la || !lb || (ax * bx + ay * by) / (la * lb) > Math.cos(25 * DEG)) continue; // ほぼまっすぐなら角ではない
      const d0 = Math.min(wv[i] / 2 + Math.abs(cv[i]), la * 0.4);
      const d1 = Math.min(wv[i] / 2 + Math.abs(cv[i]), lb * 0.4);
      knots.push({ s: cum[i] - d0 }, { s: cum[i] + d1 });
      zones.push([cum[i] - d0, cum[i] + d1]);
    }
  }
  knots.sort((p, q) => p.s - q.s);
  const S = knots.map((k) => k.s);
  const segOf = (s) => {
    let i = 0;
    while (i < n - 2 && cum[i + 1] <= s) i++;
    return i;
  };
  const seg = S.slice(0, -1).map((s0, k) => segOf((s0 + S[k + 1]) / 2)); // 折れ線の区間が中心線のどの辺か
  const flat = seg.map((g, k) => {
    const m = (S[k] + S[k + 1]) / 2;
    return !!(f.flat && f.flat[g]) || zones.some(([a, b]) => m > a && m < b);
  });
  // 辺ごとの、平らでない長さ
  const segRun = new Array(Math.max(1, n - 1)).fill(0);
  seg.forEach((g, k) => { if (!flat[k]) segRun[g] += S[k + 1] - S[k]; });
  // 高さの差の割り振り方：ふつうは長さの割合（どこも同じ勾配）。階段で段数を手で決めたときは段数の割合（どの段も同じ蹴上げ）
  const steps = f.type === "stairs" && Array.isArray(f.steps) && f.steps.some((v) => v >= 1) ? f.steps : null;
  const weight = (k) => {
    if (flat[k]) return 0;
    const len = S[k + 1] - S[k];
    return steps ? (len / (segRun[seg[k]] || 1)) * (steps[seg[k]] || segRun[seg[k]] / 0.3) : len;
  };
  const E = knots.map((k) => (k.v != null ? fixed[k.v] : null));
  for (let a = 0, j = 1; j < S.length; j++) {
    if (E[j] == null) continue;
    let run = 0;
    for (let k = a; k < j; k++) run += weight(k);
    const total = S[j] - S[a] || 1;
    let acc = 0;
    for (let k = a; k < j - 1; k++) {
      acc += run > 1e-9 ? weight(k) / run : (S[k + 1] - S[k]) / total; // ぜんぶ平らなのに高さが違うときは、まっすぐ結ぶ
      E[k + 1] = E[a] + (E[j] - E[a]) * acc;
    }
    a = j;
  }
  const elev = cum.map((_, v) => E[knots.findIndex((k) => k.v === v)]);
  return { xy, cum, s: S, e: E, flat, seg, segRun, steps, elev };
}

// 辺 i の長さを L m にする：その辺の向きのまま、うしろの点をまとめてずらす
export function withSegmentLength(coords, i, L) {
  const xy = coords.map(toXY);
  const dx = xy[i + 1][0] - xy[i][0];
  const dy = xy[i + 1][1] - xy[i][1];
  const cur = Math.hypot(dx, dy);
  if (!(cur > 1e-6) || !(L > 0)) return coords;
  const mx = (dx / cur) * (L - cur);
  const my = (dy / cur) * (L - cur);
  return coords.map((c, k) => (k <= i ? c : toLngLat([xy[k][0] + mx, xy[k][1] + my])));
}

/**
 * 段（坂）の区間のうち、高さの差が everyRise m を超えるものを同じ高さずつに分け、あいだに長さ len m の踊り場を入れた形を返す
 * （踊り場は区間の長さの半分まで）。頂点の z・横幅は残し、足した点は自動（高さも横幅も前後のあいだを結ぶ）
 */
export function withLandings(f, groundAt, everyRise, len) {
  const P = pathProfile({ ...f, corner: false }, groundAt);
  const coords = [f.coords[0]];
  const z = [f.z?.[0] ?? null];
  const flat = [];
  const widths = f.widths ? [f.widths[0] ?? null] : null; // 足した点の横幅・ずれは空き（前後のあいだを結ぶ）
  const shifts = f.shifts ? [f.shifts[0] ?? null] : null;
  let added = 0;
  for (let i = 0; i < f.coords.length - 1; i++) {
    const L = P.cum[i + 1] - P.cum[i];
    const k = f.flat?.[i] ? 1 : Math.ceil(Math.abs(P.elev[i + 1] - P.elev[i]) / everyRise - 0.01); // ちょうど割り切れるときに1つ多くならないよう少し余裕
    if (k > 1 && L > 0) {
      const d = Math.min(len, (L * 0.5) / (k - 1));
      const fl = (L - d * (k - 1)) / k;
      const [ax, ay] = P.xy[i];
      const [bx, by] = P.xy[i + 1];
      const at = (s) => toLngLat([ax + ((bx - ax) * s) / L, ay + ((by - ay) * s) / L]);
      for (let j = 1, pos = 0; j < k; j++) {
        pos += fl;
        coords.push(at(pos)); z.push(null); flat.push(false); widths?.push(null); shifts?.push(null); // ここまで段
        pos += d;
        coords.push(at(pos)); z.push(null); flat.push(true); widths?.push(null); shifts?.push(null); // ここまで踊り場
        added++;
      }
    }
    coords.push(f.coords[i + 1]);
    z.push(f.z?.[i + 1] ?? null);
    flat.push(!!f.flat?.[i]);
    widths?.push(f.widths[i + 1] ?? null);
    shifts?.push(f.shifts[i + 1] ?? null);
  }
  return { coords, z, flat, added, widths, shifts };
}

// 点を細かく足す（各辺を maxStep m 以下に）。元の頂点は残し、各点の距離 s も返す
export function densify(xy, maxStep) {
  const pts = [xy[0]];
  const s = [0];
  for (let i = 1; i < xy.length; i++) {
    const [ax, ay] = xy[i - 1];
    const [bx, by] = xy[i];
    const L = Math.hypot(bx - ax, by - ay);
    const n = Math.max(1, Math.ceil(L / maxStep));
    for (let k = 1; k <= n; k++) {
      pts.push([ax + ((bx - ax) * k) / n, ay + ((by - ay) * k) / n]);
      s.push(s[s.length - 1] + L / n);
    }
  }
  return { pts, s };
}

// 点ごとの値：arr の数か、両端は endValue、途中の空きは前後の決まった点のあいだを距離で直線に結ぶ
function perVertex(f, arr, endValue) {
  const n = f.coords.length;
  const V = f.coords.map((_, i) => (arr && typeof arr[i] === "number" ? arr[i] : i === 0 || i === n - 1 ? endValue : null));
  if (!V.some((v) => v == null)) return V;
  const cum = cumulative(f.coords.map(toXY));
  for (let i = 1; i < n - 1; i++) {
    if (V[i] != null) continue;
    let b = i + 1;
    while (V[b] == null) b++;
    V[i] = V[i - 1] + ((V[b] - V[i - 1]) * (cum[i] - cum[i - 1])) / (cum[b] - cum[i - 1] || 1);
  }
  return V;
}
// 坂道・階段の各点の横幅（空きは両端なら width）と、帯の中心のずれ（中心線から左へ m。空きは両端なら 0）
export const vertexWidths = (f) => perVertex(f, f.widths, f.width);
export const vertexShifts = (f) => perVertex(f, f.shifts, 0);

// 折れ線を左（進む向きの左）へ d m ずらした線（d は数か、点ごとの数の並び）。角は留め継ぎ（とがりすぎたら抑える）
export function offsetLine(xy, d) {
  const dd = Array.isArray(d) ? (i) => d[i] : () => d;
  const n = xy.length;
  const nrm = [];
  for (let i = 0; i < n - 1; i++) {
    const dx = xy[i + 1][0] - xy[i][0];
    const dy = xy[i + 1][1] - xy[i][1];
    const L = Math.hypot(dx, dy) || 1;
    nrm.push([-dy / L, dx / L]);
  }
  return xy.map((p, i) => {
    const a = nrm[Math.max(0, i - 1)];
    const b = nrm[Math.min(n - 2, i)];
    let mx = a[0] + b[0];
    let my = a[1] + b[1];
    const ml = Math.hypot(mx, my);
    if (ml < 1e-6) return [p[0] + a[0] * dd(i), p[1] + a[1] * dd(i)];
    mx /= ml;
    my /= ml;
    const k = Math.min(3, 1 / Math.max(1e-3, mx * a[0] + my * a[1])); // 留め継ぎの長さ（3倍まで）
    return [p[0] + mx * dd(i) * k, p[1] + my * dd(i) * k];
  });
}

// 帯（中心線 xy・半幅 hw・中心のずれ ctr）の外側までの距離 D と、中心線に沿った位置 s、そこでの半幅 hw と帯の横の範囲 lo〜hi
// （中心線から左へ m）。帯の中なら D=0。hw・ctr は数か、点ごとの並び（だんだん広がる帯・横にずれた帯）。
// 両端は平らに切り、途中の角は丸く見る。角の丸みは、角の外側のすき間（前の辺の終わりより先で、次の辺の始まりより手前）だけに使う。
// ほかでは、その点を横に見る辺（まっすぐの距離）で決める（丸みを広く使うと、最初・最後の辺が半幅より短いときに帯が端の先へ
// はみ出し、点ごとに幅が違うと広い点の丸みがせまい辺の横へはみ出して、帯が描いた形より太くなる）
export function stripDistance(xy, cum, hw, p, ctr = 0) {
  let best = null;
  const at = (arr, i, tc) => (Array.isArray(arr) ? arr[i] + (arr[i + 1] - arr[i]) * tc : arr);
  const last = xy.length - 2;
  // 辺ごとの、点の位置（辺の始まり 0〜終わり 1）。長さのない辺は null
  const T = [];
  for (let i = 0; i <= last; i++) {
    const dx = xy[i + 1][0] - xy[i][0];
    const dy = xy[i + 1][1] - xy[i][1];
    const L2 = dx * dx + dy * dy;
    T.push(L2 < 1e-9 ? null : ((p[0] - xy[i][0]) * dx + (p[1] - xy[i][1]) * dy) / L2);
  }
  const prevT = (i) => { for (let k = i - 1; k >= 0; k--) if (T[k] != null) return T[k]; return null; };
  const nextT = (i) => { for (let k = i + 1; k <= last; k++) if (T[k] != null) return T[k]; return null; };
  let first = 0;
  while (first < last && T[first] == null) first++;
  let end = last;
  while (end > 0 && T[end] == null) end--;
  for (let i = 0; i <= last; i++) {
    const t = T[i];
    if (t == null) continue;
    const [ax, ay] = xy[i];
    const dx = xy[i + 1][0] - ax;
    const dy = xy[i + 1][1] - ay;
    const L = Math.hypot(dx, dy);
    const tc = Math.min(1, Math.max(0, t));
    const h = at(hw, i, tc);
    const c = at(ctr, i, tc);
    const lat = (dx * (p[1] - ay) - dy * (p[0] - ax)) / L; // 中心線から左へ（右はマイナス）
    let D;
    let raw;
    if ((i === first && t < 0) || (i === end && t > 1)) {
      const over = t < 0 ? -t * L : (t - 1) * L;
      D = Math.hypot(Math.max(0, lat - (c + h), c - h - lat), over);
      raw = Math.abs(lat) + over;
    } else if (t >= 0 && t <= 1) {
      D = Math.max(0, lat - (c + h), c - h - lat);
      raw = Math.abs(lat);
    } else {
      // 角の丸みは、角の外側のすき間だけ。丸みの半径は、その側のふちまで
      if (t < 0 && !(prevT(i) > 1)) continue;
      if (t > 1 && !(nextT(i) < 0)) continue;
      const dist = Math.hypot(p[0] - (ax + dx * tc), p[1] - (ay + dy * tc));
      D = Math.max(0, dist - (lat >= 0 ? c + h : h - c));
      raw = dist;
    }
    if (!best || D < best.D - 1e-9 || (Math.abs(D - best.D) <= 1e-9 && raw < best.raw)) {
      best = { D, raw, s: cum[i] + tc * L, hw: h, lo: c - h, hi: c + h };
    }
  }
  if (!best && T.some((t) => t != null)) {
    // どの決まりにも当たらない点（念のため）：いちばん近い辺の上の点から
    for (let i = 0; i <= last; i++) {
      if (T[i] == null) continue;
      const tc = Math.min(1, Math.max(0, T[i]));
      const [ax, ay] = xy[i];
      const dx = xy[i + 1][0] - ax;
      const dy = xy[i + 1][1] - ay;
      const lateral = Math.hypot(p[0] - (ax + dx * tc), p[1] - (ay + dy * tc));
      const h = at(hw, i, tc);
      const c = at(ctr, i, tc);
      if (!best || lateral < best.raw) best = { D: Math.max(0, lateral - h - Math.abs(c)), raw: lateral, s: cum[i] + tc * Math.hypot(dx, dy), hw: h, lo: c - h, hi: c + h };
    }
  }
  const h0 = Array.isArray(hw) ? hw[0] : hw;
  const c0 = Array.isArray(ctr) ? ctr[0] : ctr;
  return best || { D: Infinity, raw: Infinity, s: 0, hw: h0, lo: c0 - h0, hi: c0 + h0 };
}

const bboxOf = (xy, pad) => {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const [x, y] of xy) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
  return [x0 - pad, y0 - pad, x1 + pad, y1 + pad];
};
const inBox = (b, x, y) => x >= b[0] && x <= b[2] && y >= b[1] && y <= b[3];

// すべての構造物を囲む範囲 [西, 南, 東, 北]（読み込む標高タイルを決めるため）。pad は m
export function featuresBounds(features, pad = 40) {
  const xy = features.flatMap((f) => f.coords.map(toXY));
  if (!xy.length) return null;
  const [x0, y0, x1, y1] = bboxOf(xy, pad);
  const [w, s] = toLngLat([x0, y0]);
  const [e, n] = toLngLat([x1, y1]);
  return [w, s, e, n];
}

// 垂直に切るとき（side 0）の壁の厚さ（m）。地面の段差は壁の中（ふちから外へ 0〜WALL_T）に置いて隠す。
// ふちちょうどに置くと、標高タイルの升目に沿ってぎざぎざになり、地形の補間（前後 0.5〜0.7m）で壁の外へはみ出して見える
export const WALL_T = 1.2;
// 壁を高い側へ広げる幅（m）：表示の地面（ズーム 18 の px の中心どうしの補間）で、段差のへこみが壁の外へ出るのは 0.4m まで
export const WALL_CAP = 0.5;
// 帯・範囲のふちからの距離 d での高さ：inner（中の高さ）から v（外の地面）へ。band が 0 なら壁（厚さ wt）の中で段差にする。
// 補間で高い地面が低い側へはみ出すので、段差は高い側の面に寄せる（中が高ければふち寄り、外が高ければ外寄り）。
// 逆に低い地面が高い側の壁の外へ少しへこんで出るので、壁は高い側へ WALL_CAP ぶん広く描く（campus3dMesh の addTerraceWalls）
const edgeBlend = (d, inner, v, band, wt = WALL_T) => {
  if (band > 0) return d >= band ? v : v + (inner - v) * (1 - d / band);
  return d < wt * (inner > v ? 0.25 : 0.75) ? inner : v;
};

// 坂道・階段の土台の横幅（両わきの壁・路肩を含む）。壁（side 0）は既定で両わきに WALL_T ずつ、いちばん細くて 0.1m ずつ。
// 斜面（side > 0）は既定で帯と同じ（路肩なし）
export function baseWidth(f) {
  if (f.walls === false && !(f.side > 0)) return f.width; // 壁を立てない
  if (f.side > 0) return Math.max(f.width, f.base ?? f.width);
  return Math.max(f.width + 0.2, f.base ?? f.width + 2 * WALL_T);
}
// 両わきの壁の厚さ（斜面なら 0）
export const wallThickness = (f) => (f.side > 0 ? 0 : (baseWidth(f) - f.width) / 2);

// ── 壁を立てない階段（walls: false）と平地のふち ──
// 平地のふちのうち、壁なしの階段が横切るところ（帯の中で、両わきのふちの線に沿っていない）は「開いている」：
// 平地はそこに壁を立てず（campus3dMesh.js）、ふちの外も掘らない（地面の段差は階段の段が隠す）。
// 両わきのふちの線から WALL_T 以内で向きが 30°以内なら「沿っている」：平地の壁がそのまま階段の両わきの壁になる
export const isOpenStairs = (f) => f.type === "stairs" && f.walls === false && !(f.side > 0);
const ALONG = Math.cos((30 * Math.PI) / 180);
// 平面の形だけ（高さはいらないので、平地より先に作れる）
export function stairsOpening(f) {
  const xy = f.coords.map(toXY);
  const hwv = vertexWidths(f).map((w) => w / 2);
  const cv = vertexShifts(f);
  return {
    xy, cum: cumulative(xy), hwv, cv,
    sides: [1, -1].map((sg) => offsetLine(xy, hwv.map((h, i) => cv[i] + sg * h))), // 左と右のふちの線
    box: bboxOf(xy, Math.max(...hwv.map((h, i) => h + Math.abs(cv[i]))) + WALL_T),
  };
}
// 点 p（向き dir のふちの上）が、どれかの線に沿っているか
function alongLines(lines, p, dir) {
  return lines.some((ln) => ln.some((a, k) => {
    const b = ln[k + 1];
    if (!b) return false;
    const dx = b[0] - a[0];
    const dy = b[1] - a[1];
    const l2 = dx * dx + dy * dy;
    if (l2 < 1e-9) return false;
    const t = Math.min(1, Math.max(0, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / l2));
    if (Math.hypot(p[0] - a[0] - dx * t, p[1] - a[1] - dy * t) > WALL_T) return false;
    return Math.abs(dx * dir[0] + dy * dir[1]) / Math.sqrt(l2) >= ALONG;
  }));
}
// 両わきとも、垂直に切った平地のふちに沿っている（7割以上の長さで、1.2m 以内・30°以内）階段は、壁なしの階段
// （walls: false）として扱う：平地の壁がそのまま両わきの壁になる。階段の壁も立てると、平地の壁と上端の高さを測る
// 場所がずれて段違いになり（角・端で 0.5〜0.8m）、平地のふちとのすき間の段差も壁の外に出てガタガタに見える。
// 自動で切り替えたものは autoOpen: true（エディタで知らせる）
export function withAutoOpenStairs(features) {
  const rings = features.filter((f) => f.type === "terrace" && !(f.side > 0) && f.coords.length >= 3).map((f) => {
    const r = f.coords.map(toXY);
    return [...r, r[0]];
  });
  if (!rings.length) return features;
  return features.map((f) => {
    if (f.type !== "stairs" || f.walls === false || f.side > 0 || f.coords.length < 2) return f;
    const along = stairsOpening(f).sides.every((side) => {
      const { pts } = densify(side, 1);
      let ok = 0;
      pts.forEach((p, i) => {
        const a = pts[Math.max(0, i - 1)];
        const b = pts[Math.min(pts.length - 1, i + 1)];
        const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
        if (alongLines(rings, p, [(b[0] - a[0]) / l, (b[1] - a[1]) / l])) ok++;
      });
      return ok >= 0.7 * pts.length;
    });
    return along ? { ...f, walls: false, autoOpen: true } : f;
  });
}
// ふちの点 p（ふちの向き dir）が、壁なしの階段の通り道で開いているか（opens は stairsOpening の並び）
export function edgeOpen(opens, p, dir) {
  return opens.some((o) => inBox(o.box, p[0], p[1]) && stripDistance(o.xy, o.cum, o.hwv, p, o.cv).D <= 0.01 && !alongLines(o.sides, p, dir));
}

// ── 坂・階段：標高タイルに「焼き込む」形 ──
// baseAt([lng,lat]) は元の地面の高さ。返す burn(x, y, v) は地面の高さ v をその点の坂の高さにする。
// 帯の外は side m かけて元の地面へ戻す（0 なら両わきの壁の厚さ wt のぶんでつなぎ、壁は campus3dMesh.js が立てる）。
// 土台が帯より広く、斜面のとき（side > 0）は、帯と斜面のあいだが平らな路肩になる
export function prepareSlope(f, baseAt) {
  const P = pathProfile(f, baseAt);
  if (!P.e.every(Number.isFinite)) return null;
  const { xy, cum, elev } = P;
  const prof = { s: P.s, e: P.e, flat: P.flat, seg: P.seg, segRun: P.segRun, steps: P.steps }; // 高さの折れ線（踊り場の区切りを含む）
  const side = f.side;
  const hwv = vertexWidths(f).map((w) => w / 2); // 点ごとの半幅（だんだん広がる帯）
  const wt = wallThickness(f); // 両わきの壁の厚さ（斜面なら 0）。幅が変わっても同じ
  const edge = (baseWidth(f) - f.width) / 2; // 帯のふちから土台のふちまで（壁の厚さか路肩の幅）
  const hbv = hwv.map((h) => h + edge); // 点ごとの土台の半幅
  const cv = vertexShifts(f); // 点ごとの帯の中心のずれ（左へ m）
  const hw = Math.max(...hwv.map((h, i) => h + Math.abs(cv[i]))); // 中心線からいちばん遠いふちまで
  const hb = Math.max(...hbv.map((h, i) => h + Math.abs(cv[i])));
  const box = bboxOf(xy, hb + side + 1);
  // 焼き込む地面：坂道は坂の面、階段は段の下（stairGround）。rise は階段のいちばん高い蹴上げ（段の角をなぞる線の高さ）
  let under = prof;
  let rise = 0;
  if (f.type === "stairs") {
    const fls = stairFlights(prof, f.riser, cum);
    const g = stairGround(fls);
    if (g.s.length >= 2) under = g;
    rise = Math.max(0, ...fls.map((fl) => fl.rise || 0)) || f.riser;
  }
  // 壁で囲った階段は削るだけ：まわりより高いところは元の地面のまま（段と壁で隠れる）。地面の段差が壁の外に出ないので、壁を細くできる
  const cutOnly = f.type === "stairs" && side === 0;
  // 壁なしの階段は、高いほうの端から WALL_T のあいだだけ盛りもする：地面の段差を端の外（段のない所）でなく段の下に置く。
  // 低いほうの端は盛らない（下の段は床のすぐ上にあり、段の角に触れる下の地面が表示の地面の補間で段の上に出る）
  const fillEnds = isOpenStairs(f) && !f.fanOverhang ? WALL_T : 0;
  const hiStart = under.e[0] >= under.e[under.e.length - 1];
  const hEnd = hiStart ? under.e[0] : under.e[under.e.length - 1]; // 高いほうの端の、段の下の地面（いちばん上の段の高さ）
  const len = cum[cum.length - 1];
  const sw = side > 0 ? edge : 0; // 路肩の幅
  // 路肩の高さ：坂道は坂の面、階段は段の下の地面より下（坂の面から一段下）
  const shoulder = (s) => lerpAlong(prof.s, prof.e, s) - (f.type === "stairs" ? rise + 0.02 : 0);
  return {
    f, xy, cum, elev, prof, under, rise, hw, hb, hwv, hbv, cv, wt, side, box, walls: f.walls !== false,
    burn(x, y, v) {
      if (!inBox(box, x, y)) return v;
      const { D, s } = stripDistance(xy, cum, hwv, [x, y], cv);
      const h = lerpAlong(under.s, under.e, s);
      if (cutOnly) {
        // I6 and South 3 have level landing tiles adjoining a separate ramp.
        // The generic 3 cm stair-edge cut would lower both across the join.
        if ((f.courtTreads || f.threeTreads) && D > 0) return v;
        // 盛るところは段の下の地面より一段＋0.08m 下：表示の地面は標高タイルの px の値を px の角に置いて補間する（＝焼き込んだ位置から
        // 東と南へ半 px＝0.24m ずれる）ので、段の角にちょうど触れる地面は、ずれた先で段の上の面より上に出て白い筋になる
        if (D <= 0) return (s < fillEnds && hiStart) || (s > len - fillEnds && !hiStart) ? Math.max(Math.min(h, v), h - rise - 0.08) : Math.min(h, v);
        // 高いほうの端の外（段の続きの地面）と、端から 1m までの両わきは、いちばん上の段より 0.03m 下（ずれて、上の段の上に出ないように。
        // 両わきは平地の壁の帯の下。壁なしの階段は壁の厚さ wt が 0 なので、平地の壁の厚さの 3/4 まで）
        if (fillEnds && D < WALL_T * 0.75 && (hiStart ? s <= 1 : s >= len - 1)) return Math.min(v, hEnd - 0.03);
        return h < v && D < wt * 0.75 ? h : v; // 掘ったところの段差は壁の中（外の面寄り）
      }
      if (D <= 0) return h;
      if (side === 0) return edgeBlend(D, h, v, 0, wt);
      if (sw <= 0) return edgeBlend(D, h, v, side); // 斜面はまっすぐに
      const hs = shoulder(s);
      return D <= sw ? hs : edgeBlend(D - sw, hs, v, side);
    },
  };
}

// ── 平地：囲んだ範囲を平らにする ──
// 多角形 ring（平面の m 座標、閉じない）の中か
// 点を分割代入で読まない（[xi, yi] = ring[i] は最適化される前のコードで反復子を作る。歩くあいだ毎フレーム何千回も呼ばれ、
// スマホで歩いた 150 秒に 1.6 GB の一時的な物を作っていた。2026-11-28）
export function pointInRing(x, y, ring) {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const pi = ring[i], pj = ring[j];
    const xi = pi[0], yi = pi[1], xj = pj[0], yj = pj[1];
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

// 杉綾（ヘリンボーン）敷きのれんが（2026-11-13、附属図書館の 1 階のロビー・地下 1 階の入口ホール・入口の踊り場：動画 IMG_1077 の 612・654・870 秒。
// 灰色の濃淡の細長いれんが 0.3 × 0.1m）：幅 w・長さ HERRING_K × w のれんがを、run（杉綾の V が並ぶ向き。平面の単位ベクトル）から ±45° の 2 つの向きに
// 互い違いに（階段状の列を (k, −k) ずつずらして敷きつめる）。形 ring の中・穴 holes の外に 4 隅が入るれんがだけ（ふちは下の目地の色のまま）。
// gap は目地の幅（れんがを内へ gap/2 ずつ縮める）。返すのは [{ q: 4 点（平面の m）, tone: 0〜3（濃さ。位置で決まる：明るい 30%・中 35%・濃い 25%・いちばん濃い 10%） }]
export const HERRING_K = 3;
export function herringboneBricks(ring, holes, run, w, gap = 0.006, k = HERRING_K) {
  const r = Math.hypot(run[0], run[1]) || 1;
  const ru = [run[0] / r, run[1] / r];
  const c = Math.SQRT1_2;
  const e1 = [(ru[0] + ru[1]) * c, (ru[1] - ru[0]) * c]; // run を −45° 回した向き
  const e2 = [(ru[0] - ru[1]) * c, (ru[0] + ru[1]) * c]; // run を +45° 回した向き
  const loc = ring.map((p) => [(p[0] * e1[0] + p[1] * e1[1]) / w, (p[0] * e2[0] + p[1] * e2[1]) / w]);
  const xs = loc.map((q) => q[0]), ys = loc.map((q) => q[1]);
  const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  // 横のれんが H(s, n)：x [n + sk, n + sk + k]・y [n − sk, n − sk + 1]、縦のれんが V(s, n)：x [n + sk + k, n + sk + k + 1]・y [n − sk + 1 − k, n − sk + 1]
  // 範囲に触れうる a = n + sk ∈ [x0 − k − 1, x1]・b = n − sk ∈ [y0 − 1, y1 + k − 1] から n・s の範囲（1 ずつ余分に）
  const n0 = Math.floor((x0 + y0 - k - 3) / 2), n1 = Math.ceil((x1 + y1 + k + 1) / 2);
  const s0 = Math.floor((x0 - y1 - 2 * k - 2) / (2 * k)), s1 = Math.ceil((x1 - y0 + 2) / (2 * k));
  if ((n1 - n0) * (s1 - s0) > 600000) return [];
  const g = gap / 2 / w;
  const P = (x, y) => [(x * e1[0] + y * e2[0]) * w, (x * e1[1] + y * e2[1]) * w];
  const ok = (p) => pointInRing(p[0], p[1], ring) && !holes.some((h) => pointInRing(p[0], p[1], h));
  const toneOf = (s, n, t) => {
    let h = (Math.imul(s, 73856093) ^ Math.imul(n, 19349663) ^ Math.imul(t + 1, 83492791)) >>> 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
    const v = (h % 1000) / 1000;
    return v < 0.3 ? 0 : v < 0.65 ? 1 : v < 0.9 ? 2 : 3;
  };
  const out = [];
  for (let s = s0; s <= s1; s++) {
    for (let n = n0; n <= n1; n++) {
      const a = n + s * k, b = n - s * k;
      for (const [t, xa, xb, ya, yb] of [[0, a, a + k, b, b + 1], [1, a + k, a + k + 1, b + 1 - k, b + 1]]) {
        const q = [P(xa + g, ya + g), P(xb - g, ya + g), P(xb - g, yb - g), P(xa + g, yb - g)];
        if (q.every(ok)) out.push({ q, tone: toneOf(s, n, t) });
      }
    }
  }
  return out;
}
// 多角形のふちまでの距離
export function distToRing(x, y, ring) {
  let best = Infinity;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [ax, ay] = ring[j];
    const dx = ring[i][0] - ax;
    const dy = ring[i][1] - ay;
    const L2 = dx * dx + dy * dy || 1e-9;
    const t = Math.min(1, Math.max(0, ((x - ax) * dx + (y - ay) * dy) / L2));
    best = Math.min(best, Math.hypot(x - (ax + dx * t), y - (ay + dy * t)));
  }
  return best;
}
// 多角形のふちのいちばん近い辺 k（ring[k] から次の点へ）とその上の位置 t、距離 d
function nearestOnRing(x, y, ring) {
  let best = { d: Infinity, k: 0, t: 0 };
  for (let k = 0; k < ring.length; k++) {
    const [ax, ay] = ring[k];
    const b = ring[(k + 1) % ring.length];
    const dx = b[0] - ax;
    const dy = b[1] - ay;
    const L2 = dx * dx + dy * dy || 1e-9;
    const t = Math.min(1, Math.max(0, ((x - ax) * dx + (y - ay) * dy) / L2));
    const d = Math.hypot(x - (ax + dx * t), y - (ay + dy * t));
    if (d < best.d) best = { d, k, t };
  }
  return best;
}
const ringDir = (ring, k) => {
  const a = ring[(k + ring.length) % ring.length];
  const b = ring[(k + 1 + ring.length) % ring.length];
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  return [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
};

// 多角形の面積（左回りなら正）
export const ringArea = (ring) => ring.reduce((a, p, i) => { const q = ring[(i + 1) % ring.length]; return a + (p[0] * q[1] - q[0] * p[1]) / 2; }, 0);

// baseAt は元の地面。中の地面を 1m おき（広いときは間引く）に調べて、最低・平均・最高を出し、平らにする高さを決める。
// opens（stairsOpening の並び）：壁なしの階段が横切るふちの外は掘らない（そこには壁を立てないので、掘ると溝が見える）
// 辺ごとに外へ d[i] m ずらした多角形（点 i は、辺 i−1 と辺 i をずらした線の交わり。平行ならずらした点）
export function offsetRingBy(ring, d) {
  const n = ring.length;
  const out = ringArea(ring) > 0 ? 1 : -1; // 左回りなら外は辺の右
  const lines = ring.map((a, i) => {
    const b = ring[(i + 1) % n];
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L];
    return { p: [a[0] + u[1] * out * d[i], a[1] - u[0] * out * d[i]], u };
  });
  return ring.map((_, i) => {
    const A = lines[(i - 1 + n) % n];
    const B = lines[i];
    const den = A.u[0] * B.u[1] - A.u[1] * B.u[0];
    if (Math.abs(den) < 1e-9) return B.p;
    const t = ((B.p[0] - A.p[0]) * B.u[1] - (B.p[1] - A.p[1]) * B.u[0]) / den;
    const q = [A.p[0] + A.u[0] * t, A.p[1] + A.u[1] * t];
    // ずらす量のちがう、ほとんど平行な辺の角は、交わりがとても遠くへ飛ぶ：ずらす量の 4 倍より遠ければ平行のときと同じ点に
    // （2026-11-16、isct-45：附属図書館の入口の踊り場 lib-entr-porch のふたの形がキャンパスを 390m 横切り、その中の柵・網が歩く人を止めなかった）
    const dA = d[(i - 1 + n) % n], dB = d[i];
    if (dA !== dB && Math.hypot(q[0] - ring[i][0], q[1] - ring[i][1]) > 4 * Math.max(Math.abs(dA), Math.abs(dB), 0.05)) return B.p;
    return q;
  });
}

// The edge of the opening sits a short way inside the seat, with deck boards under the legs.
export function treeBedRing(ring, thickness) {
  return offsetRingBy(ring, ring.map(() => -thickness / 2 - 0.14));
}

// 天井のある平地（ceiling）の形：辺ごとに、外の地面（掘った帯の外）が天井より高ければ壁の辺、ほかは開いた辺（明かり取りや踊り場に
// 面した口）。ふた（上の地面の続き）は壁の辺を外へ WALL_T + WALL_CAP 広げた形（地面の段差の補間のへこみを隠す）で、開いた辺は
// そのまま（となりの平地の壁の面の線）。床は開いた辺を 0.05m 外へ（踊り場とのすき間をふさぐ）。ground(x, y) は平面の m の地面
// @returns { walls（辺ごとに壁か）, under（天井の標高）, top（ふたの上＝まわりの地面）, poly（ふたの形）, floor（床の形） }
export function terraceLid(f, ring, elev, ground) {
  if (!(f.ceiling > 0) || !Number.isFinite(elev) || ring.length < 3) return null;
  const n = ring.length;
  const out = ringArea(ring) > 0 ? 1 : -1;
  const reach = WALL_T + WALL_CAP + 0.9;
  const under = elev + f.ceiling;
  let top = -Infinity;
  const walls = ring.map((a, i) => {
    const b = ring[(i + 1) % n];
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const nn = [((b[1] - a[1]) / L) * out, (-(b[0] - a[0]) / L) * out];
    let g = -Infinity;
    for (const t of [0.25, 0.5, 0.75]) {
      const v = ground(a[0] + (b[0] - a[0]) * t + nn[0] * reach, a[1] + (b[1] - a[1]) * t + nn[1] * reach);
      if (Number.isFinite(v)) g = Math.max(g, v);
    }
    // 面の wall（外の地面で決められない短い辺）は外が低くても壁
    if (!(g > under)) return f.faces?.[i]?.wall === true;
    top = Math.max(top, g);
    return true;
  });
  if (!Number.isFinite(top)) return null;
  const caps = walls.map((w,i) => w ? (f.faces?.[i]?.returnDepth ?? WALL_T + WALL_CAP) : 0);
  // At the entrance the opening lies on a straight lintel between
  // two short, almost collinear wall ends. Extending the ends by
  // WALL_CAP would slice across the headroom over the first steps.
  if (f.libraryPorch) {
    caps[0]=caps[2]=0;
    // The high sample near the trees must not lift the whole plaza
    // or leave a step through the 1F doorway. The lobby walk surface
    // follows the actual ramp from this grade to the raised sill.
    top=Math.min(top,33.88);
  }
  return { walls, under, top, poly: offsetRingBy(ring, caps), floor: offsetRingBy(ring, walls.map((w) => (w ? 0 : 0.05))) };
}

export function prepareTerrace(f, baseAt, opens = []) {
  const ring = f.coords.map(toXY);
  const b0 = bboxOf(ring, 0);
  const step = Math.max(1, Math.sqrt(((b0[2] - b0[0]) * (b0[3] - b0[1])) / 2500));
  let sum = 0;
  let n = 0;
  let min = Infinity;
  let max = -Infinity;
  for (let x = b0[0] + step / 2; x < b0[2]; x += step) {
    for (let y = b0[1] + step / 2; y < b0[3]; y += step) {
      if (!pointInRing(x, y, ring)) continue;
      const v = baseAt(toLngLat([x, y]));
      if (!Number.isFinite(v)) continue;
      sum += v;
      n++;
      min = Math.min(min, v);
      max = Math.max(max, v);
    }
  }
  if (!n) {
    // 細すぎて升目に当たらないときは、頂点の地面で
    f.coords.forEach((c) => { const v = baseAt(c); if (Number.isFinite(v)) { sum += v; n++; min = Math.min(min, v); max = Math.max(max, v); } });
  }
  const mean = n ? sum / n : NaN;
  const elev = f.elev != null ? f.elev : mean;
  if (!Number.isFinite(elev)) return null;
  const side = f.side;
  const box = bboxOf(ring, Math.max(side, WALL_T) + 1);
  const deckRing = f.deckRim && offsetRingBy(ring, f.deckRim);
  const deck = deckRing && { ring: deckRing, box: bboxOf(deckRing, 0), elev };
  const near = side > 0 ? [] : opens.filter((o) => !(o.box[2] < box[0] || o.box[0] > box[2] || o.box[3] < box[1] || o.box[1] > box[3]));
  // 坂道・階段の高さの基準にする地面：開いていてもふちの外を掘る（ふちちょうどに置いた点の地面が、1cm の丸めで
  // 平地の高さと外の地面のあいだを飛ばないように）
  const level = (x, y, v) => {
    if (!inBox(box, x, y)) return v;
    const top = f.libraryGarden ? gardenLevel(x, y) : elev;
    return pointInRing(x, y, ring) ? top : edgeBlend(distToRing(x, y, ring), top, v, side);
  };
  return {
    f, ring, elev, side, box, deck, stats: { min, mean, max }, level,
    // 表示する地面
    burn: !near.length ? level : (x, y, v) => {
      if (!inBox(box, x, y)) return v;
      if (pointInRing(x, y, ring)) return elev;
      const { d, k, t } = nearestOnRing(x, y, ring);
      if (d < WALL_T) {
        const a = ring[k];
        const b = ring[(k + 1) % ring.length];
        const p = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
        // 角に近いなら両側の辺の向きで見る（どちらかで開いていれば掘らない）
        const dirs = t < 1e-6 ? [ringDir(ring, k - 1), ringDir(ring, k)] : t > 1 - 1e-6 ? [ringDir(ring, k), ringDir(ring, k + 1)] : [ringDir(ring, k)];
        if (dirs.some((dir) => edgeOpen(near, p, dir))) return v;
      }
      return edgeBlend(d, elev, v, side);
    },
  };
}

// 階段の流れ：高さの折れ線（prepareSlope の prof）の区間ごとに、段数 n（蹴上げの数）を決める。段数は手で決めた数か、
// 高さの差を一段の高さで割った数。踊り場と、高さがほとんど変わらない区間は平ら（flat）。seg は中心線のどの辺か（cum は頂点の距離）。
// 流れの中の踏面はふつう n−1 枚で、両端が蹴上げ（踊り場は描いた長さのまま見える）。
// ただし高いほうの端が踊り場でない流れ（階段の端で上の地面につながる・次の流れに直接つながる）は、上がりきった一段
// （上の高さの踏面）も流れの中に含めて n 枚（top）。上の地面との段差を流れの端に作ると、標高タイルの補間で地面が段の上に出るため
export function stairFlights(prof, riser, cum) {
  const K = prof.s.length - 1;
  const out = [];
  for (let k = 0; k < K; k++) {
    const s0 = prof.s[k];
    const s1 = prof.s[k + 1];
    const L = s1 - s0;
    let seg = 0;
    while (seg < cum.length - 2 && cum[seg + 1] <= (s0 + s1) / 2) seg++;
    const e0 = prof.e[k];
    const e1 = prof.e[k + 1];
    const manual = prof.steps && prof.steps[seg] >= 1 ? Math.max(1, Math.round((prof.steps[seg] * L) / (prof.segRun?.[seg] || L))) : 0;
    const tiny = L < 0.05;
    const flat = tiny || !!prof.flat[k] || (!manual && Math.abs(e1 - e0) < riser / 2);
    out.push({ k, seg, s0, s1, e0, e1, tiny, flat, n: flat ? 0 : manual || Math.max(1, Math.round(Math.abs(e1 - e0) / riser)) });
  }
  // 高いほうの端のとなり（ごく短い区間はとばす）が踊り場でなければ top
  const near = (k, d) => { let j = k + d; while (out[j] && out[j].tiny) j += d; return out[j]; };
  out.forEach((fl) => {
    if (fl.flat) return;
    const nb = near(fl.k, fl.e1 > fl.e0 ? 1 : -1);
    fl.top = !nb || !nb.flat;
    fl.rise = Math.abs(fl.e1 - fl.e0) / fl.n; // 蹴上げ
    fl.treads = fl.top ? fl.n : fl.n - 1; // 流れの長さに並ぶ踏面の数
  });
  return out;
}

// 階段の段：流れごとの踏面の箱。s0〜s1 は中心線に沿った距離、top は段の上の標高、seg は中心線のどの辺か。踊り場は平ら（flat）
export function stairSteps(prof, riser, cum) {
  const out = [];
  for (const fl of stairFlights(prof, riser, cum)) {
    const { s0, s1, e0, e1, n, seg } = fl;
    const L = s1 - s0;
    const dh = e1 - e0;
    if (fl.tiny) continue;
    if (fl.flat) out.push({ s0, s1, top: e0 + dh / 2, seg, flat: true });
    else if (fl.top) {
      // 上がりきった一段も含めて n 枚。上りなら1段目から一段ぶん上がり、下りなら1段目は上の高さのまま
      for (let i = 0; i < n; i++) out.push({ s0: s0 + (L * i) / n, s1: s0 + (L * (i + 1)) / n, top: e0 + (dh * (dh > 0 ? i + 1 : i)) / n, seg });
    } else if (n === 1) {
      out.push({ s0, s1, top: Math.min(e0, e1), seg }); // 一段だけ：低いほうの高さのまま進み、高いほうの端で上がる
    } else {
      // n−1 枚。両端が蹴上げ
      for (let j = 0; j < n - 1; j++) out.push({ s0: s0 + (L * j) / (n - 1), s1: s0 + (L * (j + 1)) / (n - 1), top: e0 + (dh * (j + 1)) / n, seg });
    }
  }
  return out;
}

// 階段の下の地面（標高タイルに焼き込む高さの折れ線 { s, e }）。段の上に地面が出ないよう、段の内側の角を結ぶ線にする：
// 両端が蹴上げの流れは高いほうの端で一段ぶん低く、そこにつながる踊り場も一段ぶん下げる（段差は踊り場の箱の下に隠れる）。
// 階段の両端の高さは prof と同じ（まわりの地面とのあいだに段差を作らない）
export function stairGround(flights) {
  const S = [];
  const E = [];
  const put = (s, e) => {
    S.push(S.length && s <= S[S.length - 1] ? S[S.length - 1] + 1e-4 : s);
    E.push(e);
  };
  const real = flights.filter((fl) => !fl.tiny);
  // 両端が蹴上げの流れの、高いほうの端が踊り場にあるときの下げ幅
  const dropAt = (fl, end) => (fl && !fl.flat && !fl.top && (end === 1) === fl.e1 > fl.e0 ? fl.rise : 0);
  real.forEach((fl, i) => {
    const { s0, s1, e0, e1 } = fl;
    if (fl.flat) {
      const e = (e0 + e1) / 2;
      const d0 = dropAt(real[i - 1], 1); // 前の流れの高い端がここ
      const d1 = dropAt(real[i + 1], 0); // 次の流れの高い端がここ
      const half = Math.min(1.2, (s1 - s0) / 2);
      if (i === 0 && d1) { put(s0, e); put(s1 - half, e); put(s1 - half, e - d1); put(s1, e - d1); } // 階段の端の踊り場：端は元の高さ
      else if (i === real.length - 1 && d0) { put(s0, e - d0); put(s0 + half, e - d0); put(s0 + half, e); put(s1, e); }
      else { const d = Math.max(d0, d1); put(s0, e - d); put(s1, e - d); }
    } else if (fl.top) {
      put(s0, e0); put(s1, e1);
    } else if (e1 > e0) {
      put(s0, e0); put(s1, e1 - fl.rise);
    } else {
      put(s0, e0 - fl.rise); put(s1, e1);
    }
  });
  // 段の角にちょうど触れるところがあるので、両端の点のほかは少しだけ下げる（標高の丸めで地面が段の上に出ないように）
  for (let i = 1; i < E.length - 1; i++) E[i] -= 0.02;
  return { s: S, e: E };
}

// ── 線を持ち上げる面（橋の床・階段の段の上）：その上を通る線の見分け ──
// hwv は点ごとの半幅（なければ f.width の半分で一定）、cv は点ごとの帯の中心のずれ（なければ 0）
function pathOf(f, xy, cum, deckAt, hwv = null, cv = null) {
  const hv = hwv || xy.map(() => f.width / 2);
  const cc = cv || xy.map(() => 0);
  const segs = [];
  for (let i = 0; i < xy.length - 1; i++) {
    const dx = xy[i + 1][0] - xy[i][0];
    const dy = xy[i + 1][1] - xy[i][1];
    const L = Math.hypot(dx, dy);
    // 辺の横の範囲（中心線から左へ m）
    if (L > 1e-6) segs.push({ a: xy[i], ux: dx / L, uy: dy / L, L, lo: Math.min(cc[i] - hv[i], cc[i + 1] - hv[i + 1]), hi: Math.max(cc[i] + hv[i], cc[i + 1] + hv[i + 1]) });
  }
  const hw = Math.max(...hv.map((h, i) => h + Math.abs(cc[i])));
  return { f, xy, cum, hw, hwv: hv, cv: cc, segs, box: bboxOf(xy, hw + 1), deckAt };
}
export function prepareBridge(f, groundAt) {
  // Level aprons can extend past the bends of a route (W5 switchback).
  const profile = f.profile || f;
  const xy = profile.coords.map(toXY);
  const datum = f.groundRef && groundAt(f.groundRef);
  const { cum, elev } = vertexElevations(profile.coords, profile.z, f.groundRef ? () => datum : groundAt);
  if (elev.some((v) => !Number.isFinite(v))) return null;
  const path = { ...pathOf(f, xy, cum, s => lerpAlong(cum, elev, s)), elev };
  if (!f.steps || xy.length !== 2 || !cum[1] || elev[0] === elev[1]) return path;
  const reversed = elev[0] > elev[1], A = xy[reversed ? 1 : 0], B = xy[reversed ? 0 : 1];
  const length = cum[1], ux = (B[0] - A[0])/length, uy = (B[1] - A[1])/length;
  const low = Math.min(...elev), rise = Math.abs(elev[1] - elev[0]);
  const riser = rise / f.steps, tread = length / (f.steps - 1);
  const at = (s, v) => [A[0] + ux*s - uy*v, A[1] + uy*s + ux*v];
  const run = (x, y) => Math.max(0, Math.min(length, (x-A[0])*ux + (y-A[1])*uy));
  const slope = s => low + rise*s/length;
  const top = s => low + riser * Math.max(1, Math.min(f.steps, 1 + Math.floor(s/tread + 1e-8)));
  const under = s => slope(s) - f.thickness;
  const steel = f.surface === "checkerplate";
  const cheek = Math.min(f.width/8, steel ? .056 : .155);
  const across = (x,y) => (y-A[1])*ux - (x-A[0])*uy;
  const fold = Math.min(.045, riser);
  const bottom = (s,v) => steel && Math.abs(v) < f.width/2-cheek ? top(s)-fold : under(s);
  path.flight = { length, low, rise, riser, tread, cheek, fold, at, run, across, top, slope, under, bottom };
  path.treadAt = s => top(reversed ? length-s : s);
  path.step = tread;
  return path;
}
// 階段の上のルートの通り道：手すりのあいだでいちばん広いところのまん中（中心線から左へ m）。
// 手すりが段の両端だけならまん中。まん中に手すりがあるときに、ルートが手すりの支柱に隠れて途切れないように
// 手すりの位置は幅に対する割合なので、通り道も割合で決まる（幅が変わる階段でも、同じ割合の位置を通る）
const laneRatio = (f) => {
  const xs = [0, ...(f.rails || []).filter((r) => r > 0.02 && r < 0.98), 1].sort((a, b) => a - b);
  let best = null;
  for (let i = 0; i < xs.length - 1; i++) {
    const gap = xs[i + 1] - xs[i];
    const mid = (xs[i] + xs[i + 1]) / 2;
    if (!best || gap > best.gap + 1e-6 || (Math.abs(gap - best.gap) <= 1e-6 && Math.abs(mid - 0.5) < Math.abs(best.mid - 0.5) - 1e-6)) best = { gap, mid };
  }
  return best.mid;
};
export const stairsLane = (f) => f.width * (0.5 - laneRatio(f));
// 階段の上を通る線は、段の角をなぞる高さ（坂の面 + 一段）より少し上（STAIRS_CLEAR）に、手すりのあいだの通り道（lane）へ寄せて描く。
// 段の角とほとんど同じ高さだと、画面での線の太さのぶん、手前の段の蹴上げに隠れて点線のように途切れる。
// 踊り場の前後で高さの折れ目があるので、点は 0.5m ごと。sl は prepareSlope の結果
export const STAIRS_CLEAR = 0.15;
export const stairsPath = (sl) => {
  const k = 1 - 2 * laneRatio(sl.f); // 通り道 = 半幅 × k（中心線から左へ）
  return {
    ...pathOf(sl.f, sl.xy, sl.cum, (s) => lerpAlong(sl.prof.s, sl.prof.e, s) + (sl.rise || sl.f.riser) + STAIRS_CLEAR, sl.hwv, sl.cv),
    elev: sl.elev,
    // 板張りに接する階段は、足を実際に描く踏面の高さに置く。
    treadAt: sl.treads?.length ? s => (sl.treads.find(t => s < t.s1) || sl.treads.at(-1)).top : null,
    laneAt: (s) => lerpAlong(sl.cum, sl.cv, s) + lerpAlong(sl.cum, sl.hwv, s) * k,
    step: 0.5,
  };
};

const ALIGN = Math.cos(35 * DEG); // 線の向きと橋の向きがこの角度以内なら「橋の上を通る線」

// 線分 A→B のうち、橋 br の上にある範囲 [t0, t1]（0〜1）。橋と向きがそろっていなければ null（橋の下をくぐる線）。
// margin は橋の両端から先へ、side は床のふちから外へ、どこまで「橋の上」とみなすか（m）
function onBridgeRange(A, B, br, margin, side) {
  const vx = B[0] - A[0];
  const vy = B[1] - A[1];
  const vl = Math.hypot(vx, vy);
  if (vl < 1e-6) return null;
  const ranges = [];
  for (const sg of br.segs) {
    if (Math.abs((vx * sg.ux + vy * sg.uy) / vl) < ALIGN) continue;
    let t0 = 0;
    let t1 = 1;
    // 橋の向き（0〜L）と横（±半幅）の4つの条件で切る
    const ax = A[0] - sg.a[0];
    const ay = A[1] - sg.a[1];
    const conds = [
      [ax * sg.ux + ay * sg.uy, vx * sg.ux + vy * sg.uy, -margin, sg.L + margin],
      [-ax * sg.uy + ay * sg.ux, -vx * sg.uy + vy * sg.ux, (sg.lo ?? -br.hw) - side, (sg.hi ?? br.hw) + side],
    ];
    let ok = true;
    for (const [p0, dp, lo, hi] of conds) {
      if (Math.abs(dp) < 1e-9) {
        if (p0 < lo || p0 > hi) { ok = false; break; }
        continue;
      }
      let ta = (lo - p0) / dp;
      let tb = (hi - p0) / dp;
      if (ta > tb) [ta, tb] = [tb, ta];
      t0 = Math.max(t0, ta);
      t1 = Math.min(t1, tb);
      if (t0 >= t1) { ok = false; break; }
    }
    if (ok && t1 - t0 > 1e-6) ranges.push([t0, t1]);
  }
  return ranges;
}

const mergeRanges = (rs) => {
  rs.sort((a, b) => a[0] - b[0]);
  const out = [];
  for (const r of rs) {
    if (out.length && r[0] <= out[out.length - 1][1] + 1e-9) out[out.length - 1][1] = Math.max(out[out.length - 1][1], r[1]);
    else out.push([r[0], r[1]]);
  }
  return out;
};

// 中心線に沿って距離 s の点・向き・横向き（平面の m 座標）
function centerAt(br, s) {
  let i = 1;
  while (i < br.cum.length - 1 && br.cum[i] < s) i++;
  const a = br.xy[i - 1];
  const b = br.xy[i];
  const L = br.cum[i] - br.cum[i - 1] || 1;
  const t = (s - br.cum[i - 1]) / L;
  const u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L];
  return { p: [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], u, n: [-u[1], u[0]] };
}

// 階段の通り道（lane）へ寄せた点の並びを、両端の LANE_EASE m で元の位置からなめらかに寄せる（端で横に折れ曲がらないように）。
// 寄せる前の位置（p.free）を持たない点（地面の線とのつなぎ）はそのまま
const LANE_EASE = 1.5;
function easeIntoLane(pts) {
  const idx = pts.map((p, i) => (p.free ? i : -1)).filter((i) => i >= 0);
  if (idx.length < 2) return;
  const xy = idx.map((i) => toXY(pts[i]));
  const d = [0];
  for (let k = 1; k < xy.length; k++) d.push(d[k - 1] + Math.hypot(xy[k][0] - xy[k - 1][0], xy[k][1] - xy[k - 1][1]));
  const total = d[d.length - 1];
  idx.forEach((i, k) => {
    const w = Math.min(1, d[k] / LANE_EASE, (total - d[k]) / LANE_EASE);
    if (w >= 1) return;
    const f = toXY(pts[i].free);
    const ll = toLngLat([f[0] + (xy[k][0] - f[0]) * w, f[1] + (xy[k][1] - f[1]) * w]);
    pts[i][0] = ll[0];
    pts[i][1] = ll[1];
  });
}

// ルートや経路の線を橋の上に乗せるときの決まり：橋と向きがそろっていれば、床のふちから 2.5m 外まで橋の上とみなし、床の上へ寄せて描く
// （経路の線は手で引いたものなので、OSM の橋などとは数m ずれていることがある）
export const ROUTE_ON_BRIDGE = { side: 2.5, toDeck: true };

/**
 * 線（[[lat, lng], ...]）を、地面を通る部分と橋の上を通る部分に分ける。
 * 返す ground は地図に貼って描く線、onBridge は橋の上の線（[lng, lat, 床の標高] の点の並び）。
 * opts: margin（橋の両端から先へ m）, side（床のふちから外へ m）, toDeck（橋の上の点を床の上へ寄せる）
 */
export function splitByBridges(lines, bridges, { margin = 0.6, side = 0.6, toDeck = false } = {}) {
  if (!bridges.length) return { ground: lines, onBridge: [] };
  const ground = [];
  const onBridge = [];
  for (const line of lines) {
    if (line.length < 2) continue;
    const xy = line.map(([lat, lng]) => toXY([lng, lat]));
    let run = null; // 続いている区間 { br（地面なら null）, pts, tail（床へ寄せる前の終わりの点） }
    const close = () => {
      if (run && run.br && run.br.laneAt) easeIntoLane(run.pts);
      if (run && run.tail) run.pts.push(run.tail); // 床へ寄せた線を、地面の線の続きへつなぎ戻す
      if (run && run.pts.length > 1) (run.br ? onBridge : ground).push(run.pts);
      run = null;
    };
    for (let i = 0; i < xy.length - 1; i++) {
      const A = xy[i];
      const B = xy[i + 1];
      const at = (t) => [A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t];
      const latLngAt = (t) => {
        if (t <= 0) return line[i];
        if (t >= 1) return line[i + 1];
        const [lng, lat] = toLngLat(at(t));
        return [lat, lng];
      };
      // 橋の上の点 [lng, lat, 床の標高]。toDeck なら、中心線からの横のずれを床の内側（ふちから 0.4m）までに抑える。
      // 通り道（lane：階段の手すりのあいだ）があれば、そこへ寄せる
      const deckPoint = (br, t, raw = false) => {
        const q = at(t);
        const { s, lo, hi } = stripDistance(br.xy, br.cum, br.hwv || br.hw, q, br.cv || 0);
        const z = br.flight ? br.treadAt(s) + STAIRS_CLEAR : br.deckAt(s);
        if (!toDeck || raw) return [...toLngLat(q), z];
        const c = centerAt(br, s);
        const off = (q[0] - c.p[0]) * c.n[0] + (q[1] - c.p[1]) * c.n[1];
        // 床の内側（ふちから 0.4m）までに抑える。床がせまければまん中
        const free = (lo + 0.4 <= hi - 0.4 ? Math.max(lo + 0.4, Math.min(hi - 0.4, off)) : (lo + hi) / 2) - off;
        const o = br.laneAt ? br.laneAt(s) - off : free;
        const p = [...toLngLat([q[0] + c.n[0] * o, q[1] + c.n[1] * o]), z];
        if (br.laneAt) p.free = toLngLat([q[0] + c.n[0] * free, q[1] + c.n[1] * free]); // 通り道へ寄せる前の位置（両端でなめらかに寄せる）
        return p;
      };
      const moved = (a, b) => Math.hypot(...toXY(a).map((v, k) => v - toXY(b)[k])) > 0.3;
      const hits = [];
      for (const br of bridges) {
        if (!segBoxHit(br.box, A, B, side)) continue;
        for (const r of onBridgeRange(A, B, br, margin, side) || []) hits.push({ r, br });
      }
      // この線分を「地面」と「橋の上」の区間に分ける。重なった橋は、中心線にいちばん近いものにする
      const parts = [];
      let t = 0;
      for (const [t0, t1] of mergeRanges(hits.map((h) => h.r))) {
        if (t0 > t) parts.push([t, t0, null]);
        const tm = (t0 + t1) / 2;
        const mid = at(tm);
        const br = hits
          .filter((h) => h.r[0] <= tm && h.r[1] >= tm)
          .map((h) => h.br)
          .sort((a, b) => stripDistance(a.xy, a.cum, a.hwv || a.hw, mid, a.cv || 0).raw - stripDistance(b.xy, b.cum, b.hwv || b.hw, mid, b.cv || 0).raw)[0];
        parts.push([t0, t1, br]);
        t = t1;
      }
      if (t < 1) parts.push([t, 1, null]);
      for (const [ta, tb, br] of parts) {
        if (tb - ta < 1e-9) continue;
        if (!run || run.br !== br) {
          close();
          if (br) {
            // 床へ寄せたときは、地面の線の終わりの点から床の上へつなぐ
            const raw = deckPoint(br, ta, true);
            const p = deckPoint(br, ta);
            run = { br, pts: moved(raw, p) ? [raw, p] : [p] };
          } else run = { br, pts: [latLngAt(ta)] };
        }
        if (!br) {
          run.pts.push(latLngAt(tb));
          continue;
        }
        // 橋の上は 2m（階段は 0.5m）ごとに点を置き、それぞれに床の高さを付ける
        const len = (tb - ta) * Math.hypot(B[0] - A[0], B[1] - A[1]);
        const steps = Math.max(1, Math.ceil(len / (br.step || 2)));
        for (let k = 1; k <= steps; k++) run.pts.push(deckPoint(br, ta + ((tb - ta) * k) / steps));
        const raw = deckPoint(br, tb, true);
        run.tail = moved(raw, run.pts[run.pts.length - 1]) ? raw : null;
      }
    }
    close();
  }
  return { ground, onBridge };
}

function segBoxHit(b, A, B, pad = 0) {
  return !(Math.max(A[0], B[0]) < b[0] - pad || Math.min(A[0], B[0]) > b[2] + pad || Math.max(A[1], B[1]) < b[1] - pad || Math.min(A[1], B[1]) > b[3] + pad);
}

// ── 通り抜け：建物にあける穴の形（中心線を幅で太らせた多角形の集まり。平面の m 座標）──
export function passageFootprint(f) {
  const xy = f.coords.map(toXY);
  const hw = f.width / 2;
  const L = offsetLine(xy, hw);
  const R = offsetLine(xy, -hw);
  const polys = [];
  for (let i = 0; i < xy.length - 1; i++) polys.push([[L[i], L[i + 1], R[i + 1], R[i], L[i]]]);
  return polys;
}

// 通り抜けの線（平面の点）の両端が建物の中で、その先 max m 以内に建物の外があれば、外（＋0.5m）までのばす。
// 端が壁の少し手前で止まっていると、穴の奥が薄い壁でふさがってくぐれない。buildings は建物ごとの [外の輪, 中庭の輪...]（平面）
const inBuilding = (x, y, rings) => pointInRing(x, y, rings[0]) && !rings.slice(1).some((h) => pointInRing(x, y, h));
export function reachPassageEnds(xy, buildings, max = 4) {
  const out = xy.map((p) => [...p]);
  const reach = (i, j) => {
    const p = out[i];
    const L = Math.hypot(p[0] - out[j][0], p[1] - out[j][1]);
    if (L < 1e-6) return;
    const ux = (p[0] - out[j][0]) / L;
    const uy = (p[1] - out[j][1]) / L;
    const b = buildings.find((rings) => inBuilding(p[0], p[1], rings));
    if (!b) return;
    for (let t = 0.25; t <= max; t += 0.25) {
      if (!inBuilding(p[0] + ux * t, p[1] + uy * t, b)) {
        out[i] = [p[0] + ux * (t + 0.5), p[1] + uy * (t + 0.5)];
        return;
      }
    }
  };
  if (out.length > 1) {
    reach(out.length - 1, out.length - 2);
    reach(0, 1);
  }
  return out;
}

// 手で足した建物にあく口：くり抜きと、建物を通る通り抜け（地面から通り抜けの高さまでのくり抜きとして。passage: true）。
// 通り抜けは地図の建物にしか穴をあけない（campus3dBuildings.js）ので、置きかえた建物は形を描くときにここで同じ穴をあける
export function buildingOpenings(f, features) {
  const ring = (f.coords || []).map(toXY);
  const out = [...(f.carves || [])];
  if (ring.length < 3) return out;
  let minX=Infinity,minY=Infinity,maxX=-Infinity,maxY=-Infinity;
  for(const [x,y] of ring){
    minX=Math.min(minX,x); minY=Math.min(minY,y);
    maxX=Math.max(maxX,x); maxY=Math.max(maxY,y);
  }
  for (const p of features) {
    if (p.type !== "passage" || !(p.coords?.length > 1)) continue;
    // 宙に浮いた建物（base）は、天井が下の端より低い通り抜けには穴をあけない（下をくぐるだけ。浮いた建物のくり抜きは壁が地面から立つ。
    // 2026-11-15、西8号館：1・2 階の腰の殻と 3 階から上の殻を重ね、1 階のピロティの通り抜けが上の殻にも縦のすき間をあけていた）
    if (f.base > 0 && p.height <= f.base) continue;
    const xy = p.coords.map(toXY);
    if(xy.every(q=>q[0]<minX)||xy.every(q=>q[0]>maxX)||xy.every(q=>q[1]<minY)||xy.every(q=>q[1]>maxY)) continue;
    const L = cumulative(xy).at(-1);
    let crosses = false;
    for (let s = 0; s <= L && !crosses; s += 0.5) {
      const [x, y] = lerpPoint(xy, s);
      crosses = pointInRing(x, y, ring);
    }
    if (!crosses) continue;
    const coords = reachPassageEnds(xy, [[ring]]).map(toLngLat);
    for (const poly of passageFootprint({ ...p, coords })) {
      out.push({ coords: poly[0].slice(0, -1).map(toLngLat), bottom: 0, top: p.height, rail: false, passage: true });
    }
  }
  return out;
}
// 折れ線の上の距離 s の点
function lerpPoint(xy, s) {
  let rest = s;
  for (let i = 1; i < xy.length; i++) {
    const L = Math.hypot(xy[i][0] - xy[i - 1][0], xy[i][1] - xy[i - 1][1]);
    if (rest <= L || i === xy.length - 1) {
      const t = L ? Math.min(1, rest / L) : 0;
      return [xy[i - 1][0] + (xy[i][0] - xy[i - 1][0]) * t, xy[i - 1][1] + (xy[i][1] - xy[i - 1][1]) * t];
    }
    rest -= L;
  }
  return xy[0];
}

// ── OSM の候補を構造物にする ──
export function candidateToFeature(c) {
  const extra = { name: c.name || "", osm: c.osm };
  if (c.type === "bridge") Object.assign(extra, { width: c.width, surface: c.surface, z: c.z });
  if (c.type === "stairs") Object.assign(extra, { width: c.width });
  if (c.type === "passage") Object.assign(extra, { width: c.width, height: c.height });
  if (c.type === "wall") Object.assign(extra, { height: c.height });
  return createFeature(c.type, c.coords, extra);
}

// ── 建物（地図の建物の置きかえ）──
// 斜めに切る面（以前の slope・low の1面も）
export const buildingCuts = (f) => f.cuts || (f.slope ? [{ slope: f.slope, low: f.low ?? 0 }] : []);
// 屋根の高さ（地面から m）。面ごとに点1→点2の向きに low から height へ（外はそれぞれの高さのまま）、屋根はどの面よりも低いところ。
// cuts は面ごとの { A, B, L, u, low, t（点1で 0・点2で 1）, ramp（斜面の高さ。平面の式 [a, b, c]：a·x + b·y + c） }
// 線を回したとき（rotLow・rotHigh）は warped：「低」の線より外（sLo < 0）は low、「高」の線より外（sHi < 0）は height、あいだは
// 2本の線からの距離の比で low → height（ねじれた斜面。同じ高さの線は2本の線の交わる点 X から放射状に出る。線が近いところほど急）。
// 2本が平行なら平らな斜面（plane）。vl・vh は「低」「高」の線の向き、sectors は X からの扇（描くときに細かく分ける）
const WARP_N = 24;
export function buildingRoof(f) {
  const H = f.height;
  const cuts = buildingCuts(f).map((c) => {
    const A = toXY(c.slope[0]);
    const B = toXY(c.slope[1]);
    const L = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1;
    const u = [(B[0] - A[0]) / L, (B[1] - A[1]) / L];
    const low = Math.min(c.low ?? 0, H);
    const k = (H - low) / L;
    const perp = [-u[1], u[0]];
    const rot = (d) => [perp[0] * Math.cos(d * DEG) - perp[1] * Math.sin(d * DEG), perp[0] * Math.sin(d * DEG) + perp[1] * Math.cos(d * DEG)];
    const vl = rot(c.rotLow || 0);
    const vh = rot(c.rotHigh || 0);
    const base = { A, B, L, u, low, vl, vh, t: (p) => ((p[0] - A[0]) * u[0] + (p[1] - A[1]) * u[1]) / L, ramp: [u[0] * k, u[1] * k, low - k * (A[0] * u[0] + A[1] * u[1])] };
    if (!c.rotLow && !c.rotHigh) return base;
    // 線から相手の側へ向く法線と、そちらへの距離
    const toward = (v, from, to) => { const n = [-v[1], v[0]]; return (to[0] - from[0]) * n[0] + (to[1] - from[1]) * n[1] >= 0 ? n : [-n[0], -n[1]]; };
    const nl = toward(vl, A, B);
    const nh = toward(vh, B, A);
    const sLo = (p) => (p[0] - A[0]) * nl[0] + (p[1] - A[1]) * nl[1];
    const sHi = (p) => (p[0] - B[0]) * nh[0] + (p[1] - B[1]) * nh[1];
    const value = (p) => {
      const lo = sLo(p);
      const hi = sHi(p);
      if (lo <= 0) return low;
      if (hi <= 0) return H;
      return low + ((H - low) * lo) / (lo + hi);
    };
    const cr = vl[0] * vh[1] - vl[1] * vh[0];
    if (Math.abs(cr) < 1e-6) {
      // 平行：あいだは平らな斜面
      const D = sLo(B) || 1;
      const k2 = (H - low) / D;
      return { ...base, warped: true, sLo, sHi, value, plane: [nl[0] * k2, nl[1] * k2, low - k2 * (A[0] * nl[0] + A[1] * nl[1])] };
    }
    // 2本の線の交わる点 X と、あいだ（sLo ≥ 0・sHi ≥ 0）の扇の両はしの向き（「低」の線の上と「高」の線の上）
    const tX = ((B[0] - A[0]) * vh[1] - (B[1] - A[1]) * vh[0]) / cr;
    const X = [A[0] + vl[0] * tX, A[1] + vl[1] * tX];
    const d1 = vl[0] * nh[0] + vl[1] * nh[1] >= 0 ? vl : [-vl[0], -vl[1]];
    const d2 = vh[0] * nl[0] + vh[1] * nl[1] >= 0 ? vh : [-vh[0], -vh[1]];
    const a1 = Math.atan2(d1[1], d1[0]);
    let da = Math.atan2(d2[1], d2[0]) - a1;
    while (da > Math.PI) da -= 2 * Math.PI;
    while (da < -Math.PI) da += 2 * Math.PI;
    const rays = Array.from({ length: WARP_N + 1 }, (_, i) => [Math.cos(a1 + (da * i) / WARP_N), Math.sin(a1 + (da * i) / WARP_N)]);
    const sg = da >= 0 ? 1 : -1;
    // 扇 i：ray i と ray i+1 のあいだ（X からの半平面2つ）
    // 扇 i の、まん中の向きの高さ（X そのものは高さが決まらないので、その扇の X にはこの高さを使う）
    const sectors = rays.slice(0, -1).map((r0, i) => {
      const r1 = rays[i + 1];
      const m = [r0[0] + r1[0], r0[1] + r1[1]];
      const ml = Math.hypot(m[0], m[1]) || 1;
      return { f1: (p) => sg * (r0[0] * (p[1] - X[1]) - r0[1] * (p[0] - X[0])), f2: (p) => sg * ((p[0] - X[0]) * r1[1] - (p[1] - X[1]) * r1[0]), hX: value([X[0] + m[0] / ml, X[1] + m[1] / ml]) };
    });
    return { ...base, warped: true, sLo, sHi, value, X, sectors };
  });
  const cutAt = (c, p) => (c.warped ? c.value(p) : c.low + (H - c.low) * Math.min(1, Math.max(0, c.t(p))));
  // かまぼこ形の屋根（arch）：その点の帯の弦の高さ（描く面と同じ）。斜めに切る面とあわせて低いほう
  const arch = archGeom(f);
  // ドーム屋根（dome）：その点の台形の面の高さ（描く面と同じ）
  const dome = domeGeom(f);
  const smooth = (p) => cuts.reduce((h, c) => Math.min(h, cutAt(c, p)), Math.min(arch ? Math.min(H, arch.at(p)) : H, dome ? dome.at(p) : H));
  // 段々の屋根（step）：高さを step m ごとにそろえる（四捨五入。いちばん高いところ H はそのまま）。hSmooth は段にする前の斜面
  const step = cuts.length && f.step > 0 ? f.step : 0;
  const level = (h) => (!step ? h : h >= H - 1e-6 ? H : Math.min(H, Math.round(Math.round(h / step) * step * 1000) / 1000));
  const shaped = step ? (p) => level(smooth(p)) : smooth;
  // 屋根の板があれば：その点の板のいちばん高い上面、なければ斜めの屋根から BOARD_BASE_DROP 下
  const bd = roofBoards(f);
  const hAt = !bd.list.length ? shaped : (p) => {
    const t = bd.topAt(p);
    if(t!=null)return t;
    if(f.boardStyle==="openFrame" && f.roofFrame){
      // Small joints in the measured fan of timber boards can be entirely
      // over the lobby. The old cutting plane reached the *floor* through
      // some of these. Span hairline joints, otherwise use the same RC slab
      // that the player actually sees. Do not bridge a change in storey.
      const [x,y]=p;
      for(const [dx,dy] of [[.026,0],[0,.026]]) {
        const a=bd.topAt([x-dx,y-dy]),b=bd.topAt([x+dx,y+dy]);
        if(a!=null && b!=null && Math.abs(a-b)<.36)return Math.min(a,b);
      }
      const slab=roofSlab(f);
      const z=slab?.at(p) ?? slab?.atC(p);
      if(Number.isFinite(z))return z;
    }
    return Math.max(0,smooth(p)-BOARD_BASE_DROP);
  };
  return { H, cuts, arch, dome, sloped: cuts.length > 0 || !!arch || !!dome, step, level, hSmooth: smooth, hAt, boards: bd };
}

// ドーム屋根（dome）の形：頂 C、輪 k（半径 half·k/n）と向き j（角度 2π·j/m）で区切った面。向き j・輪 k の面は、内と外の輪の弦
// （どちらも向きのまん中 u に直角な水平の線）を通る平面＝台形（k = 0 は頂を通る三角形）。高さは u の向きの距離 (p − C)·u で直線。
// 外の輪より外は外の輪の面を延ばす。at(p)：その点の面の高さ（地面から m）、face(p)：その点の [j, k]、plane(j, k)：[a, b, c]（高さ = a·x + b·y + c）
function domeGeom(f) {
  const d = f.dome;
  if (!d || !Array.isArray(d.coords) || !d.coords.length || !(d.half > 0) || !(d.rise > 0)) return null;
  const C = toXY(d.coords[0]);
  const H = f.height;
  const half = d.half;
  const rise = Math.min(d.rise, half, H);
  const R = (half * half + rise * rise) / (2 * rise);
  const n = d.n || 8;
  const m = d.m || 32;
  const dth = (2 * Math.PI) / m;
  const cosH = Math.cos(dth / 2);
  const rk = Array.from({ length: n + 1 }, (_, k) => (half * k) / n);
  const zk = rk.map((r) => H - (R - Math.sqrt(Math.max(0, R * R - r * r))));
  const dk = rk.map((r) => r * cosH); // 弦の u の向きの距離
  const us = Array.from({ length: m }, (_, j) => [Math.cos((j + 0.5) * dth), Math.sin((j + 0.5) * dth)]);
  const planes = us.map((u) => rk.slice(0, -1).map((_, k) => {
    const s = (zk[k + 1] - zk[k]) / (dk[k + 1] - dk[k]);
    return [u[0] * s, u[1] * s, zk[k] - s * (C[0] * u[0] + C[1] * u[1] + dk[k])];
  }));
  const face = (p) => {
    let a = Math.atan2(p[1] - C[1], p[0] - C[0]);
    if (a < 0) a += 2 * Math.PI;
    const j = Math.min(m - 1, Math.floor(a / dth));
    const u = us[j];
    const x = (p[0] - C[0]) * u[0] + (p[1] - C[1]) * u[1];
    let k = 0;
    while (k < n - 1 && x > dk[k + 1]) k++;
    return [j, k];
  };
  const at = (p) => {
    const [j, k] = face(p);
    const fn = planes[j][k];
    return fn[0] * p[0] + fn[1] * p[1] + fn[2];
  };
  return { C, half, rise, R, n, m, dth, dk, us, planes, face, at };
}

// かまぼこ形の屋根（arch）の形：棟の線からの符号つきの距離 d（棟の線の左が +）、帯の境目 ds（−half〜half を 2n 等分）、帯ごとの
// 弦の平面 planes（[a, b, c]：高さ = a·x + b·y + c。地面から m）、点の高さ at（その点の帯の弦。軒より外は外の帯の弦を延ばす）。
// 円弧は弦で折れ線にする（帯の幅は half / n。n 16 なら 21m の幅で 0.67m ごと＝となりの帯との折れは 2〜3 度で、なめらかに見える）
function archGeom(f) {
  const a = f.arch;
  if (!a || !Array.isArray(a.coords) || a.coords.length !== 2) return null;
  const A = toXY(a.coords[0]);
  const B = toXY(a.coords[1]);
  const L = Math.hypot(B[0] - A[0], B[1] - A[1]);
  if (!(L > 1e-6) || !(a.half > 0) || !(a.rise > 0)) return null;
  const w = [-(B[1] - A[1]) / L, (B[0] - A[0]) / L];
  const H = f.height;
  const half = a.half;
  const rise = Math.min(a.rise, half, H);
  const R = (half * half + rise * rise) / (2 * rise);
  const n = a.n || 16;
  const c0 = -(A[0] * w[0] + A[1] * w[1]);
  const d = (p) => p[0] * w[0] + p[1] * w[1] + c0;
  const zOf = (x) => H - (R - Math.sqrt(Math.max(0, R * R - x * x)));
  const ds = Array.from({ length: 2 * n + 1 }, (_, i) => -half + (half * i) / n);
  const planes = ds.slice(0, -1).map((x0, i) => {
    const x1 = ds[i + 1];
    const k = (zOf(x1) - zOf(x0)) / (x1 - x0);
    return [w[0] * k, w[1] * k, k * c0 + zOf(x0) - k * x0];
  });
  const at = (p) => {
    const i = Math.min(planes.length - 1, Math.max(0, Math.floor(((d(p) + half) / (2 * half)) * planes.length)));
    const fn = planes[i];
    return fn[0] * p[0] + fn[1] * p[1] + fn[2];
  };
  return { d, ds, planes, at, half, rise, R };
}

// 屋根の板（平面の m に直したものと、2m の升目の索引）。同じ f には同じものを返す
export const BOARD_T = 0.25;
export const BOARD_BASE_DROP = 0.8;
const boardCache = new WeakMap();
export function roofBoards(f) {
  const hit = boardCache.get(f);
  if (hit) return hit;
  // 板の上面の平面 [a, b, c]（高さ = a·x + b·y + c）。tops があれば点を通る平面（最小二乗）、なければ水平
  const planeFit = (ring, tops) => {
    if (!tops) return null;
    let sx = 0, sy = 0, sz = 0;
    ring.forEach((p, i) => { sx += p[0]; sy += p[1]; sz += tops[i]; });
    const n = ring.length;
    const mx = sx / n, my = sy / n, mz = sz / n;
    let xx = 0, xy = 0, yy = 0, xz = 0, yz = 0;
    ring.forEach((p, i) => {
      const dx = p[0] - mx, dy = p[1] - my, dz = tops[i] - mz;
      xx += dx * dx; xy += dx * dy; yy += dy * dy; xz += dx * dz; yz += dy * dz;
    });
    const det = xx * yy - xy * xy;
    if (Math.abs(det) < 1e-9) return [0, 0, mz];
    const a = (xz * yy - yz * xy) / det;
    const b = (yz * xx - xz * xy) / det;
    return [a, b, mz - a * mx - b * my];
  };
  const list = (f.boards || []).map((b) => {
    const ring = b.coords.map(toXY);
    const fn = planeFit(ring, b.tops) || [0, 0, b.top];
    return { ring, top: b.top, fn, zAt: (p) => fn[0] * p[0] + fn[1] * p[1] + fn[2], kind: b.kind || "deck", crossBeams: b.crossBeams === true };
  });
  const CELL = 2;
  const grid = new Map();
  list.forEach((b, i) => {
    const xs = b.ring.map((p) => p[0]);
    const ys = b.ring.map((p) => p[1]);
    b.box = [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
    for (let gx = Math.floor(b.box[0] / CELL); gx <= Math.floor(b.box[2] / CELL); gx++) {
      for (let gy = Math.floor(b.box[1] / CELL); gy <= Math.floor(b.box[3] / CELL); gy++) {
        const k = `${gx},${gy}`;
        if (!grid.has(k)) grid.set(k, []);
        grid.get(k).push(i);
      }
    }
  });
  // p にある板（上面がいちばん高いもの）。なければ null
  const at = (p) => {
    let best = null;
    let bz = -Infinity;
    for (const i of grid.get(`${Math.floor(p[0] / CELL)},${Math.floor(p[1] / CELL)}`) || []) {
      const b = list[i];
      if (p[0] < b.box[0] || p[0] > b.box[2] || p[1] < b.box[1] || p[1] > b.box[3]) continue;
      const z = b.zAt(p);
      if (z > bz && pointInRing(p[0], p[1], b.ring)) {
        best = b;
        bz = z;
      }
    }
    return best;
  };
  const out = { list, at, topAt: (p) => at(p)?.zAt(p) ?? null };
  boardCache.set(f, out);
  return out;
}

// 屋根の板の下の RC の屋根（スラブ）の上の面（建物の地面から m）。アイソメ図の骨組みと天井の写真（2026-11-09）：屋根は斜めの RC の面
// （大梁が斜面の向き、小梁がそれに直角に等間隔）で、木の板はその上に段々に浮いている。外の壁の上の端もこの面（板とのあいだは暗いすき間）。
// 板の上面（いちばん高い板）を SLAB_CELL m の升目に取り、ガウス（σ SLAB_SIGMA m）で板のあるところだけを平均して段をなめらかな斜面にし、
// ROOF_SLAB_DROP 下げる。板の上面より SLAB_CLEAR 下を超えるところ（段の急なところで角が丸まる）は、超えた分を広げてならして下げ、
// 最後に上限で切る（へこみがなめらか）。板から遠いところ（まわり 3σ に板がない）は null。
// { at(p), grad(p)（上り坂の向きの傾き [dz/dx, dz/dy]）, atC(p)・gradC(p)（σ SLAB_SIGMA_C で大きくならした面：梁の並びと向き用）}。
// 同じ板の並びには同じもの
export const ROOF_SLAB_DROP = 0.6;
const SLAB_CELL = 0.5;
const SLAB_SIGMA = 1.2;
const SLAB_SIGMA_C = 3;
const SLAB_CLEAR = 0.05;
const slabCache = new WeakMap();
export function roofSlab(f) {
  if (!f.boards?.length) return null;
  const hit = slabCache.get(f.boards);
  if (hit) return hit;
  // An independent canopy can sit several floors below the roof at the same
  // facade. Sampling it here pulled the edge of the concrete roof down to 2F.
  const roof = f.boards.filter(b => !b.canopy);
  if (!roof.length) return null;
  const bd = roofBoards(roof.length === f.boards.length ? f : { ...f, boards:roof });
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const b of bd.list) {
    x0 = Math.min(x0, b.box[0]);
    y0 = Math.min(y0, b.box[1]);
    x1 = Math.max(x1, b.box[2]);
    y1 = Math.max(y1, b.box[3]);
  }
  for (const p of f.coords.map(toXY)) {
    x0 = Math.min(x0, p[0]);
    y0 = Math.min(y0, p[1]);
    x1 = Math.max(x1, p[0]);
    y1 = Math.max(y1, p[1]);
  }
  const C = SLAB_CELL;
  const R = Math.ceil((3 * SLAB_SIGMA_C) / C);
  x0 -= R * C;
  y0 -= R * C;
  const nx = Math.ceil((x1 + R * C - x0) / C) + 1;
  const ny = Math.ceil((y1 + R * C - y0) / C) + 1;
  const n = nx * ny;
  // 升目の点 (x0 + i·C, y0 + j·C) の板の上面（T）と、板があるか（M）
  const T = new Float64Array(n);
  const M = new Float64Array(n);
  const top = new Float64Array(n).fill(Infinity); // その点のまわり（±C/2）の板の上面のいちばん低いところ（ならした面の上限。点のあいだも越えない）
  for (let j = 0; j < ny; j++) {
    for (let i = 0; i < nx; i++) {
      const x = x0 + i * C;
      const y = y0 + j * C;
      const t = bd.topAt([x, y]);
      if (t == null) continue;
      T[j * nx + i] = t;
      M[j * nx + i] = 1;
      let lo = t;
      for (const dx of [-C / 2, 0, C / 2]) {
        for (const dy of [-C / 2, 0, C / 2]) {
          if (!dx && !dy) continue;
          const u = bd.topAt([x + dx, y + dy]);
          if (u != null && u < lo) lo = u;
        }
      }
      top[j * nx + i] = lo;
    }
  }
  // ガウスの重み（横 → 縦の順に。升の外は 0）
  const blur = (src, sig) => {
    const r = Math.ceil((3 * sig) / C);
    const w = Array.from({ length: 2 * r + 1 }, (_, k) => Math.exp(-(((k - r) * C) ** 2) / (2 * sig * sig)));
    const tmp = new Float64Array(n);
    const out = new Float64Array(n);
    for (let j = 0; j < ny; j++) {
      for (let i = 0; i < nx; i++) {
        let s = 0;
        for (let k = -r; k <= r; k++) {
          const ii = i + k;
          if (ii >= 0 && ii < nx) s += w[k + r] * src[j * nx + ii];
        }
        tmp[j * nx + i] = s;
      }
    }
    for (let j = 0; j < ny; j++) {
      for (let i = 0; i < nx; i++) {
        let s = 0;
        for (let k = -r; k <= r; k++) {
          const jj = j + k;
          if (jj >= 0 && jj < ny) s += w[k + r] * tmp[jj * nx + i];
        }
        out[j * nx + i] = s;
      }
    }
    return { out, wsum: w.reduce((a, v) => a + v, 0) ** 2 };
  };
  // 板のあるところだけの平均（まわりの重みが 5% 未満なら NaN）
  const smooth = (sig) => {
    const { out: TM, wsum } = blur(T, sig);
    const { out: MM } = blur(M, sig);
    const S = new Float64Array(n).fill(NaN);
    for (let k = 0; k < n; k++) if (MM[k] >= 0.05 * wsum) S[k] = TM[k] / MM[k] - ROOF_SLAB_DROP;
    return S;
  };
  const S = smooth(SLAB_SIGMA);
  // 上限（板の上面 − SLAB_CLEAR）を超えた分：まわり 1m のいちばん大きい値に広げてならし、それだけ下げる。残りは上限で切る
  const over = new Float64Array(n);
  for (let k = 0; k < n; k++) if (Number.isFinite(S[k])) over[k] = Math.max(0, S[k] - (top[k] - SLAB_CLEAR));
  if (over.some((v) => v > 0)) {
    const RD = Math.round(1 / C);
    const dil = new Float64Array(n);
    for (let j = 0; j < ny; j++) {
      for (let i = 0; i < nx; i++) {
        let mx = 0;
        for (let dj = -RD; dj <= RD; dj++) {
          const jj = j + dj;
          if (jj < 0 || jj >= ny) continue;
          for (let di = -RD; di <= RD; di++) {
            const ii = i + di;
            if (ii >= 0 && ii < nx && di * di + dj * dj <= RD * RD) mx = Math.max(mx, over[jj * nx + ii]);
          }
        }
        dil[j * nx + i] = mx;
      }
    }
    const { out: sm, wsum } = blur(dil, 0.6);
    for (let k = 0; k < n; k++) if (Number.isFinite(S[k])) S[k] = Math.min(S[k] - sm[k] / wsum, top[k] - SLAB_CLEAR);
  }
  // 升の点のあいだ（C/2 おき）でも板の上面 − SLAB_CLEAR を越えないよう、越えたぶん升の 4 隅を下げる（2 回）
  for (let it = 0; it < 2; it++) {
    const drop = new Float64Array(n);
    let any = false;
    for (let j = 0; j + 1 < ny; j++) {
      for (let i = 0; i + 1 < nx; i++) {
        const ks = [j * nx + i, j * nx + i + 1, (j + 1) * nx + i, (j + 1) * nx + i + 1];
        if (!ks.every((k) => Number.isFinite(S[k]))) continue;
        for (const [u, v] of [[0.5, 0], [0, 0.5], [0.5, 0.5], [1, 0.5], [0.5, 1]]) {
          const t = bd.topAt([x0 + (i + u) * C, y0 + (j + v) * C]);
          if (t == null) continue;
          const z = S[ks[0]] * (1 - u) * (1 - v) + S[ks[1]] * u * (1 - v) + S[ks[2]] * (1 - u) * v + S[ks[3]] * u * v;
          const over2 = z - (t - SLAB_CLEAR);
          if (over2 <= 0) continue;
          any = true;
          for (const k of ks) drop[k] = Math.max(drop[k], over2);
        }
      }
    }
    if (!any) break;
    for (let k = 0; k < n; k++) S[k] -= drop[k];
  }
  const SC = smooth(SLAB_SIGMA_C);
  const sample = (G) => {
    const val = (i, j) => (i >= 0 && j >= 0 && i < nx && j < ny ? G[j * nx + i] : NaN);
    return (p) => {
      const fx = (p[0] - x0) / C;
      const fy = (p[1] - y0) / C;
      const i = Math.floor(fx);
      const j = Math.floor(fy);
      const u = fx - i;
      const v = fy - j;
      let s = 0;
      let ws = 0;
      for (const [z, wt] of [[val(i, j), (1 - u) * (1 - v)], [val(i + 1, j), u * (1 - v)], [val(i, j + 1), (1 - u) * v], [val(i + 1, j + 1), u * v]]) {
        if (!Number.isFinite(z)) continue;
        s += z * wt;
        ws += wt;
      }
      return ws > 1e-6 ? s / ws : null;
    };
  };
  const gradOf = (at) => (p) => {
    const e = C;
    const zx1 = at([p[0] + e, p[1]]), zx0 = at([p[0] - e, p[1]]);
    const zy1 = at([p[0], p[1] + e]), zy0 = at([p[0], p[1] - e]);
    if (zx1 == null || zx0 == null || zy1 == null || zy0 == null) return null;
    return [(zx1 - zx0) / (2 * e), (zy1 - zy0) / (2 * e)];
  };
  const at = sample(S);
  const atC = sample(SC);
  // 升目そのもの（等高線を引く用）：{ x0, y0, cell, nx, ny, coarse（Float64Array、NaN は板から遠い）}
  const out = { at, grad: gradOf(at), atC, gradC: gradOf(atC), grid: { x0, y0, cell: C, nx, ny, coarse: SC } };
  slabCache.set(f.boards, out);
  return out;
}

// 同じ三角面で描画・足場・標高タイルの下地を決める。共通辺もその面に含める。
export function preparePaving(f) {
  if (f.type !== "surface" || !f.grade || f.grade.length !== f.coords.length) return null;
  const ring = f.coords.map(toXY), box = bboxOf(ring, 0);
  const indices = [];
  if (f.sections) {
    for (let i = 0, j = ring.length - 1; i + 1 < j - 1; i++, j--) indices.push(i, i + 1, j - 1, i, j - 1, j);
  } else indices.push(...earcut(ring.flat()));
  const pieces = [];
  for (let i = 0; i < indices.length; i += 3) {
    const ids = indices.slice(i, i + 3);
    const [a, b, c] = ids.map(k => ring[k]);
    const cross = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
    if (Math.abs(cross) < 1e-8) continue;
    if (cross < 0) [ids[1], ids[2]] = [ids[2], ids[1]];
    const tri = ids.map(k => ring[k]);
    const plane = planeOf(ids.map(k => [...ring[k], f.grade[k]]));
    const at = ([x, y]) => plane[0] * x + plane[1] * y + plane[2];
    pieces.push({ ring: tri, at, box: bboxOf(tri, 0) });
  }
  const heightAt = (x, y) => {
    if (!inBox(box, x, y)) return null;
    for (const piece of pieces) {
      if (!inBox(piece.box, x, y)) continue;
      if (piece.ring.every((a, i, tri) => {
        const b = tri[(i + 1) % 3];
        return (b[0] - a[0]) * (y - a[1]) - (b[1] - a[1]) * (x - a[0]) >= -1e-8;
      })) return piece.at([x, y]);
    }
    return null;
  };
  const burn = (x, y, ground) => {
    const z = heightAt(x, y);
    if (z == null) return ground;
    // 同じ高さの舗装が続くところでは下地をわずかに離すだけにする。
    // 一律に深く下げると、標高タイルの補間が外側までへこみ、継ぎ目に架空の段鼻が見える。
    const clearance = Math.min(0.22, 0.012 + Math.max(0, ground - z));
    return Math.min(ground, z - clearance);
  };
  return { f, ring, box, pieces, heightAt, burn };
}

// 地面として測った舗装・法面を一続きに扱う。境目では面上の高さを優先し、外側だけを補間する。
// 検索は 8 m 区画単位。地形タイルの各画素や歩行のたびに全測線を走査しない。
export function prepareSurveyGround(plates) {
  if (!plates.some(p=>p.f.cutOnly)) return surveySheet(plates);
  const earth=surveySheet(plates.filter(p=>!p.f.cutOnly));
  const limit=surveySheet(plates.filter(p=>p.f.cutOnly));
  if(!limit)return earth;
  const b=limit.box,a=earth?.box||b;
  const clipped=method=>(x,y,base)=>{
    const h=earth ? earth[method](x,y,base) : base;
    return inBox(b,x,y) ? Math.min(h,limit[method](x,y,h)) : h;
  };
  return {box:[Math.min(a[0],b[0]),Math.min(a[1],b[1]),Math.max(a[2],b[2]),Math.max(a[3],b[3])],
    at:clipped("at"),burn:clipped("burn"),
    crossesRim:(...args)=>!!(earth?.crossesRim(...args)||limit.crossesRim(...args))};
}
function surveySheet(plates) {
  const surveys = plates.filter(p => p.f.groundBlend != null);
  if (!surveys.length) return null;
  const cell = 8, bins = new Map(), box = [Infinity, Infinity, -Infinity, -Infinity];
  for (const p of surveys) {
    const b = bboxOf(p.ring, p.f.groundBlend);
    box[0] = Math.min(box[0], b[0]); box[1] = Math.min(box[1], b[1]);
    box[2] = Math.max(box[2], b[2]); box[3] = Math.max(box[3], b[3]);
    for (let i = Math.floor(b[0]/cell); i <= Math.floor(b[2]/cell); i++) {
      for (let j = Math.floor(b[1]/cell); j <= Math.floor(b[3]/cell); j++) {
        const key = i + "," + j;
        if (!bins.has(key)) bins.set(key, []);
        bins.get(key).push(p);
      }
    }
  }
  const nearby = (x, y) => inBox(box, x, y) && bins.get(Math.floor(x/cell) + "," + Math.floor(y/cell));
  const surfaceHeight = (x, y, local, clearance = 0) => {
    let pavement = -Infinity, earth = -Infinity;
    for (const p of local) {
      const z = p.heightAt(x, y);
      if (z == null) continue;
      if (p.f.terrainOnly) earth = Math.max(earth, z);
      else pavement = Math.max(pavement, z);
    }
    if (!Number.isFinite(pavement)) return earth;
    // The bare-earth strip extends under the last section of a modelled road.
    // Leave only a small recess there so the adjoining exposed terrain meets its lip.
    return pavement - (Number.isFinite(earth) ? Math.min(clearance, .035) : clearance);
  };
  const sample = (x, y, base, clearance) => {
    const local = nearby(x, y);
    if (!local) return base;
    const top = surfaceHeight(x, y, local, clearance);
    if (Number.isFinite(top)) return top;
    let best = 1, edgeZ = base;
    for (const { f, ring } of local) {
      const width = f.groundBlend;
      if (!width) continue;
      for (let i = 0; i < ring.length; i++) {
        const j = (i + 1) % ring.length, a = ring[i], b = ring[j];
        if (x < Math.min(a[0], b[0]) - width || x > Math.max(a[0], b[0]) + width ||
            y < Math.min(a[1], b[1]) - width || y > Math.max(a[1], b[1]) + width) continue;
        const dx = b[0] - a[0], dy = b[1] - a[1];
        const t = Math.max(0, Math.min(1, ((x - a[0])*dx + (y - a[1])*dy) / (dx*dx + dy*dy || 1)));
        const ratio = Math.hypot(x - a[0] - t*dx, y - a[1] - t*dy) / width;
        if (ratio >= best) continue;
        best = ratio;
        edgeZ = f.grade[i] + t * (f.grade[j] - f.grade[i]) - (f.terrainOnly ? 0 : clearance);
      }
    }
    if (best === 1) return base;
    const blend = best * best * (3 - 2 * best);
    return edgeZ + (base - edgeZ) * blend;
  };
  // 平地の古い輪郭を実測面が横切る区間では、そこに擁壁や歩行を止める柵を作らない。
  const covers = (x, y) => {
    const local = nearby(x, y);
    return local && Number.isFinite(surfaceHeight(x, y, local));
  };
  const crossesRim = (x, y, nx, ny) => {
    if (covers(x,y) && covers(x-.4*nx,y-.4*ny) && covers(x+.4*nx,y+.4*ny)) return true;
    // An apron that terminates against a modelled wall cannot extend
    // 40 cm into the room. Check the exterior side of that same plate
    // instead, so both the visible rim and its collision end at the wall.
    const local = nearby(x,y);
    return !!local && local.some(p => p.f.atWall && !p.f.terrainOnly &&
      p.heightAt(x+.04*nx,y+.04*ny)!=null && p.heightAt(x+.4*nx,y+.4*ny)!=null);
  };
  // タイルの粗い三角形が狭い谷の上に張っても、上に描く実測メッシュを突き抜けにくくする。
  return { box, crossesRim, at: (x, y, base) => sample(x, y, base, 0), burn: (x, y, base) => sample(x, y, base, .45) };
}

// 地下外壁の上端も舗装の下地に接する。建物や玄関の高さの基準には使わない。
export function pavingSubgrade(plates, groundAt) {
  if (!plates.length) return groundAt;
  const bounds = bboxOf(plates.flatMap(p => p.ring), 0);
  return ll => {
    let ground = groundAt(ll);
    const [x, y] = toXY(ll);
    if (inBox(bounds, x, y)) {
      for (const plate of plates) {
        const z = plate.heightAt(x, y);
        if (z != null) ground = Math.min(ground, z - 0.22);
      }
    }
    return ground;
  };
}

// 3点（xy と高さ）を通る平面の式 [a, b, c]
function planeOf(P) {
  const [p, q, r] = P;
  const d = (q[0] - p[0]) * (r[1] - p[1]) - (r[0] - p[0]) * (q[1] - p[1]);
  if (Math.abs(d) < 1e-12) return [0, 0, (p[2] + q[2] + r[2]) / 3];
  const a = ((q[2] - p[2]) * (r[1] - p[1]) - (r[2] - p[2]) * (q[1] - p[1])) / d;
  const b = ((q[0] - p[0]) * (r[2] - p[2]) - (r[0] - p[0]) * (q[2] - p[2])) / d;
  return [a, b, p[2] - a * p[0] - b * p[1]];
}
// 多角形を三角形に（凸でなくてもよいよう耳を切る。点は 3〜数十）
function triangulate(poly) {
  const pts = poly.slice();
  const ccw = ringArea(pts) > 0;
  const out = [];
  const cross = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
  const inside = (p, a, b, c) => { const s1 = cross(a, b, p), s2 = cross(b, c, p), s3 = cross(c, a, p); return ccw ? s1 > 1e-12 && s2 > 1e-12 && s3 > 1e-12 : s1 < -1e-12 && s2 < -1e-12 && s3 < -1e-12; };
  let guard = 0;
  while (pts.length > 3 && guard++ < 500) {
    let cut = false;
    for (let i = 0; i < pts.length; i++) {
      const a = pts[(i - 1 + pts.length) % pts.length], b = pts[i], c = pts[(i + 1) % pts.length];
      const cv = cross(a, b, c);
      if (ccw ? cv <= 1e-12 : cv >= -1e-12) continue;
      if (pts.some((p) => p !== a && p !== b && p !== c && inside(p, a, b, c))) continue;
      out.push([a, b, c]);
      pts.splice(i, 1);
      cut = true;
      break;
    }
    if (!cut) break;
  }
  if (pts.length === 3) out.push(pts);
  else for (let i = 1; i + 1 < pts.length; i++) out.push([pts[0], pts[i], pts[i + 1]]);
  return out;
}

// 屋根を平面ごとの多角形に分ける（どの面よりも低いところ）：[{ poly: xy の輪, fn: [a, b, c]（高さ = a·x + b·y + c） }]。
// 高さがほぼ 0 のところ（地面まで切れたところ）は除く。段々の屋根（step）なら段ごとの水平な多角形（fn は [0, 0, 段の高さ]、
// src は段にする前の斜面の式＝段の向き）。smooth なら段にする前の斜面のまま
export function roofPieces(f, ring, { smooth = false } = {}) {
  const r = buildingRoof(f);
  const val = (fn, p) => fn[0] * p[0] + fn[1] * p[1] + fn[2];
  const diff = (g, fn) => (p) => val(g, p) - val(fn, p); // >= 0 なら fn のほうが低い
  let pieces = [{ poly: ring, fn: [0, 0, r.H] }];
  for (const c of r.cuts) {
    const lowFn = [0, 0, c.low];
    const next = [];
    for (const pc of pieces) {
      // 線を回した面：「高」の線より外は効かない、「低」の線より外は low、あいだは（平行なら平らな斜面、でなければ扇ごとに
      // 三角形に分けて、頂点の高さを通る平面）といまの高さの低いほう
      if (c.warped) {
        const hiW = clipHalf(pc.poly, (p) => -c.sHi(p));
        if (hiW.length >= 3) next.push({ poly: hiW, fn: pc.fn });
        const between = clipHalf(clipHalf(pc.poly, c.sLo), c.sHi);
        const regions = [[clipHalf(pc.poly, (p) => -c.sLo(p)), lowFn]];
        if (between.length >= 3) {
          if (c.plane) regions.push([between, c.plane]);
          else {
            for (const { f1, f2, hX } of c.sectors) {
              const sec = clipHalf(clipHalf(between, f1), f2);
              if (sec.length < 3 || Math.abs(ringArea(sec)) < 1e-6) continue;
              const hv = (q) => (Math.hypot(q[0] - c.X[0], q[1] - c.X[1]) < 1e-4 ? hX : c.value(q));
              for (const tri of triangulate(sec)) regions.push([tri, planeOf(tri.map((q) => [q[0], q[1], hv(q)]))]);
            }
          }
        }
        for (const [poly, g] of regions) {
          if (poly.length < 3) continue;
          const keep = clipHalf(poly, diff(g, pc.fn));
          if (keep.length >= 3) next.push({ poly: keep, fn: pc.fn });
          const cut = clipHalf(poly, diff(pc.fn, g));
          if (cut.length >= 3) next.push({ poly: cut, fn: g });
        }
        continue;
      }
      // 面の高い側（点2より先）：この面は効かない
      const hi = clipHalf(pc.poly, (p) => c.t(p) - 1);
      if (hi.length >= 3) next.push({ poly: hi, fn: pc.fn });
      // 斜面（点1〜点2）と、低い側（点1より手前）：いまの高さとこの面の低いほう
      const mid = clipHalf(clipHalf(pc.poly, (p) => c.t(p)), (p) => 1 - c.t(p));
      const lo = clipHalf(pc.poly, (p) => -c.t(p));
      for (const [poly, g] of [[mid, c.ramp], [lo, lowFn]]) {
        if (poly.length < 3) continue;
        const keep = clipHalf(poly, diff(g, pc.fn));
        if (keep.length >= 3) next.push({ poly: keep, fn: pc.fn });
        const cut = clipHalf(poly, diff(pc.fn, g));
        if (cut.length >= 3) next.push({ poly: cut, fn: g });
      }
    }
    pieces = next.filter(({ poly }) => Math.abs(ringArea(poly)) > 1e-4);
  }
  // かまぼこ形の屋根（arch）：棟に平行な帯ごとに弦の平面で切り、いまの高さとの低いほう（帯の境目の点は外の壁のふちにも乗るので、
  // 妻の壁の上の端は弦の折れ線になる）
  if (r.arch) {
    const { ds, planes, d } = r.arch;
    const next = [];
    for (const pc of pieces) {
      planes.forEach((g, i) => {
        let poly = pc.poly;
        if (i > 0) poly = clipHalf(poly, (p) => d(p) - ds[i]);
        if (i < planes.length - 1 && poly.length >= 3) poly = clipHalf(poly, (p) => ds[i + 1] - d(p));
        if (poly.length < 3 || Math.abs(ringArea(poly)) < 1e-4) return;
        const keep = clipHalf(poly, diff(g, pc.fn));
        if (keep.length >= 3) next.push({ poly: keep, fn: pc.fn });
        const cut = clipHalf(poly, diff(pc.fn, g));
        if (cut.length >= 3) next.push({ poly: cut, fn: g });
      });
    }
    pieces = next.filter(({ poly }) => Math.abs(ringArea(poly)) > 1e-4);
  }
  // ドーム屋根（dome）：向きの扇（頂からの 2 本の半直線のあいだ）と輪の帯（弦の線のあいだ。外の輪は外へ延ばす）で切った台形ごとに、
  // その面といまの高さの低いほう
  if (r.dome) {
    const { C, n, m, dth, dk, us, planes } = r.dome;
    const cr = (a, p) => a[0] * (p[1] - C[1]) - a[1] * (p[0] - C[0]); // 向き a の半直線の左が +
    const rays = Array.from({ length: m + 1 }, (_, j) => [Math.cos(j * dth), Math.sin(j * dth)]);
    const next = [];
    for (const pc of pieces) {
      for (let j = 0; j < m; j++) {
        let sec = clipHalf(pc.poly, (p) => cr(rays[j], p));
        if (sec.length >= 3) sec = clipHalf(sec, (p) => -cr(rays[j + 1], p));
        if (sec.length < 3 || Math.abs(ringArea(sec)) < 1e-4) continue;
        const u = us[j];
        const x = (p) => (p[0] - C[0]) * u[0] + (p[1] - C[1]) * u[1];
        for (let k = 0; k < n; k++) {
          let poly = sec;
          if (k > 0) poly = clipHalf(poly, (p) => x(p) - dk[k]);
          if (k < n - 1 && poly.length >= 3) poly = clipHalf(poly, (p) => dk[k + 1] - x(p));
          if (poly.length < 3 || Math.abs(ringArea(poly)) < 1e-4) continue;
          const g = planes[j][k];
          const keep = clipHalf(poly, diff(g, pc.fn));
          if (keep.length >= 3) next.push({ poly: keep, fn: pc.fn });
          const cut = clipHalf(poly, diff(pc.fn, g));
          if (cut.length >= 3) next.push({ poly: cut, fn: g });
        }
      }
    }
    pieces = next.filter(({ poly }) => Math.abs(ringArea(poly)) > 1e-4);
  }
  return (r.step && !smooth ? stepPieces(pieces, r) : pieces).filter(({ poly, fn }) => poly.some((p) => val(fn, p) > 0.05));
}

// 段々の屋根：斜面の多角形を高さ (k ± 0.5)·step の線で切って、それぞれ水平な段（高さ level(k·step)）にする
function stepPieces(pieces, r) {
  const val = (fn, p) => fn[0] * p[0] + fn[1] * p[1] + fn[2];
  const out = [];
  for (const { poly, fn } of pieces) {
    const vs = poly.map((p) => val(fn, p));
    const lo = Math.min(...vs);
    const hi = Math.max(...vs);
    if (hi - lo < 1e-6) {
      out.push({ poly, fn: [0, 0, r.level(lo)], src: fn });
      continue;
    }
    const k0 = Math.round(lo / r.step);
    const k1 = Math.round(hi / r.step);
    for (let k = k0; k <= k1; k++) {
      let pg = poly;
      if (k > k0) pg = clipHalf(pg, (p) => val(fn, p) - (k - 0.5) * r.step);
      if (k < k1 && pg.length >= 3) pg = clipHalf(pg, (p) => (k + 0.5) * r.step - val(fn, p));
      if (pg.length < 3 || Math.abs(ringArea(pg)) < 1e-4) continue;
      out.push({ poly: pg, fn: [0, 0, r.level(k * r.step)], src: fn });
    }
  }
  return out;
}

// 段々の屋根の蹴上げ（段の境目の縦の面）：[{ a, b, lo, hi, n }]。a→b の線の上で、地面から lo m〜hi m、n は低い段の側への向き。
// 段の境目は斜面の高さ (k + 0.5)·step の線（斜面の多角形ごとにまっすぐ。となりの多角形とはつながる）
export function roofRisers(f, ring) {
  const r = buildingRoof(f);
  if (!r.step) return [];
  const val = (fn, p) => fn[0] * p[0] + fn[1] * p[1] + fn[2];
  const out = [];
  for (const { poly, fn } of roofPieces(f, ring, { smooth: true })) {
    const g = Math.hypot(fn[0], fn[1]);
    if (g < 1e-9) continue;
    const vs = poly.map((p) => val(fn, p));
    const lo = Math.min(...vs);
    const hi = Math.max(...vs);
    const n = [-fn[0] / g, -fn[1] / g];
    for (let k = Math.round(lo / r.step); (k + 0.5) * r.step < hi; k++) {
      const t = (k + 0.5) * r.step;
      if (t <= lo) continue;
      const zLo = r.level(k * r.step);
      const zHi = r.level((k + 1) * r.step);
      if (zHi - zLo < 1e-3) continue;
      const pg = clipHalf(poly, (p) => val(fn, p) - t);
      const on = (p) => Math.abs(val(fn, p) - t) < 1e-6;
      pg.forEach((a, i) => {
        const b = pg[(i + 1) % pg.length];
        if (on(a) && on(b) && Math.hypot(b[0] - a[0], b[1] - a[1]) > 1e-4) out.push({ a, b, lo: zLo, hi: zHi, n });
      });
    }
  }
  return out;
}

// 多角形 ring（xy）の、f(p) >= 0 のほうだけを残す（直線で切る。凹んだ形でも描くのに困らない程度に）
export function clipHalf(ring, f) {
  const out = [];
  for (let i = 0; i < ring.length; i++) {
    const p = ring[i];
    const q = ring[(i + 1) % ring.length];
    const fp = f(p);
    const fq = f(q);
    if (fp >= 0) out.push(p);
    if ((fp >= 0) !== (fq >= 0)) {
      const k = fp / (fp - fq);
      out.push([p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k]);
    }
  }
  return out;
}

// ガラスの手すり（wall の glass）の足もとの高さ：点 p（平面 m）と、向き n（単位。線に直角）の両わき RAIL_REACH m の地面のうち
// いちばん高いもの（壁の高さは高いほうの地面から）。掘り下げた平地のふち（壁の上の面。下の地面は壁の厚さぶん掘ってある）に立つ手すりも、上の面に立つ
export function railGround(groundAt, p, n) {
  const g = [p, [p[0] + n[0] * RAIL_REACH, p[1] + n[1] * RAIL_REACH], [p[0] - n[0] * RAIL_REACH, p[1] - n[1] * RAIL_REACH]].map((q) => groundAt(toLngLat(q))).filter(Number.isFinite);
  return g.length ? Math.max(...g) : NaN;
}

// 天井のある平地のふた（lids：terraceLid の並び）の上では、地面はふたの上（lid.top）：焼き込んだ地面は下の部屋の床なので、
// ふたの上に立つ柵・壁の足もとはこれで測る（通路の下へ続く部屋の上の柵が、部屋の床から立たないように）
export function overLids(groundAt, lids) {
  if (!lids.length) return groundAt;
  return (ll) => {
    const g = groundAt(ll);
    const [x, y] = toXY(ll);
    for (const L of lids) if (pointInRing(x, y, L.poly)) return Number.isFinite(g) ? Math.max(g, L.top) : L.top;
    return g;
  };
}

// 看板（sign）の板の向き：o（板の前の面の左下の角。平面 m）と地面からの高さ z0、ex（板の幅の向き＝前から見て右。水平）、
// ey（板の上の向き：[水平のずれ, 上]。後ろへ倒すと水平のずれは奥へ）、en（前の面の外向き：[水平, 上]）、n（面の向きの水平の単位ベクトル）。
// 点は o + ex·x + n·(ey[0]·y + en[0]·d)、高さ z0 + ey[1]·y + en[1]·d（x は幅の向き、y は板の上の向き、d は面から外へ）
export function signFrame(f) {
  const p = toXY(f.coords[0]);
  const b = f.bearing * DEG;
  const n = [Math.sin(b), Math.cos(b)];
  const ex = [-n[1], n[0]]; // 面に向かって立つと右（面が北を向けば西）
  const t = (f.tilt || 0) * DEG;
  const ey = [-Math.sin(t), Math.cos(t)];
  const en = [Math.cos(t), Math.sin(t)];
  const o = [p[0] - (ex[0] * f.width) / 2, p[1] - (ex[1] * f.width) / 2];
  const at = (x, y, dd = 0) => {
    const h = ey[0] * y + en[0] * dd;
    return [[o[0] + ex[0] * x + n[0] * h, o[1] + ex[1] * x + n[1] * h], f.z + ey[1] * y + en[1] * dd];
  };
  return { o, z0: f.z, ex, ey, en, n, at };
}

// 雁行する外壁の一折りごとに、始点、奥の折れ角、次の始点を描画と歩行へ同じ順で返す。
export function foldedScreenBays(p) {
  const [a,b] = p.coords.slice(0,2).map(toXY);
  const dx = b[0]-a[0], dy = b[1]-a[1], length = Math.hypot(dx,dy);
  if (length < .05) return [];
  const at = i => [a[0]+dx*i/p.bays, a[1]+dy*i/p.bays];
  return Array.from({length:p.bays}, (_,i) => {
    const end = at(i+1);
    return [at(i), [end[0]-dy*p.fold/length, end[1]+dx*p.fold/length], end];
  });
}

// 立った板の水平区間と、各区間で板が占める高さを返す。傾きが大きい板は対象外。
export function panelSlices(p, step = 0.25) {
  if (p.bays && (p.kind === "clayScreen" || p.kind === "foldedSash")) {
    const spans = [[Math.min(...p.zs),Math.max(...p.zs)]];
    return foldedScreenBays(p).flatMap(([a,b,c]) => [{a,b,spans},{a:b,b:c,spans}]);
  }
  const P = p.coords.map(toXY);
  const Z = p.zs;
  const k = P.length;
  let nx = 0, ny = 0, nz = 0;
  for (let i = 0; i < k; i++) {
    const j = (i + 1) % k;
    nx += (P[i][1] - P[j][1]) * (Z[i] + Z[j]);
    ny += (Z[i] - Z[j]) * (P[i][0] + P[j][0]);
    nz += (P[i][0] - P[j][0]) * (P[i][1] + P[j][1]);
  }
  const nl = Math.hypot(nx, ny, nz);
  if (nl < 1e-9 || Math.abs(nz) / nl > 0.5) return [];
  const hl = Math.hypot(nx, ny);
  const e = [-ny / hl, nx / hl]; // 地面の上の線の向き（板の点はみなこの線の上）
  const u = P.map((q) => (q[0] - P[0][0]) * e[0] + (q[1] - P[0][1]) * e[1]);
  const [lo, hi] = [Math.min(...u), Math.max(...u)];
  const at = (s) => [P[0][0] + e[0] * s, P[0][1] + e[1] * s];
  const out = [];
  for (let s = lo; s < hi - 1e-6; s += step) {
    const s1 = Math.min(hi, s + step);
    const sm = (s + s1) / 2;
    const zs = [];
    for (let i = 0; i < k; i++) {
      const j = (i + 1) % k;
      if ((u[i] <= sm && sm < u[j]) || (u[j] <= sm && sm < u[i])) zs.push(Z[i] + ((Z[j] - Z[i]) * (sm - u[i])) / (u[j] - u[i]));
    }
    zs.sort((x, y) => x - y);
    const spans = [];
    for (let i = 0; i + 1 < zs.length; i += 2) spans.push([zs[i], zs[i + 1]]);
    if (spans.length) out.push({ a: at(s), b: at(s1), spans });
  }
  return out;
}

// 宙に浮いた建物（base）の下の面（地面から m）。keel があれば、keelSides の辺ごとの面（壁の下の端 base から中へ keel の傾きで下がる）の
// いちばん高いもの＝いちばん近い辺の面（船底の形）。ring は平面 m の形。浮いていなければ null。
// at(p)：その点の下の面の高さ、pieces：面ごとの多角形と面の式 fn（z = fn[0]·x + fn[1]·y + fn[2]）と、
// 船底の面ならその辺の番号 i（平らな下の面は i なし）
export function buildingSoffit(f, ring) {
  if (!(f.base > 0) || ring.length < 3) return null;
  const n = ring.length;
  const ccw = ringArea(ring) > 0;
  const planes = [];
  if (f.keel > 0) {
    ring.forEach((a, i) => {
      if (f.keelSides && f.keelSides[i] === false) return;
      const b = ring[(i + 1) % n];
      const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (L < 1e-6) return;
      const nin = ccw ? [-(b[1] - a[1]) / L, (b[0] - a[0]) / L] : [(b[1] - a[1]) / L, -(b[0] - a[0]) / L]; // 中向き
      const d0 = nin[0] * a[0] + nin[1] * a[1];
      planes.push({ i, fn: [-f.keel * nin[0], -f.keel * nin[1], f.base + f.keel * d0] });
    });
  }
  // 船底の下の面の下限（keelMin）：水平な面を足す（いちばん高い面の組みなので、それより下がらない）
  if (planes.length && f.keelMin > 0 && f.keelMin < f.base) planes.push({ i: undefined, fn: [0, 0, f.keelMin] });
  const val = (fn, p) => fn[0] * p[0] + fn[1] * p[1] + fn[2];
  if (!planes.length) return { at: () => f.base, pieces: [{ poly: ring, fn: [0, 0, f.base] }], planes: [] };
  const at = (p) => Math.max(...planes.map((pl) => val(pl.fn, p)));
  const pieces = planes.map((pl) => {
    let poly = ring;
    for (const o of planes) if (o !== pl && poly.length >= 3) poly = clipHalf(poly, (p) => val(pl.fn, p) - val(o.fn, p));
    return poly.length >= 3 && Math.abs(ringArea(poly)) > 1e-4 ? { poly, fn: pl.fn, i: pl.i } : null;
  }).filter(Boolean);
  return { at, pieces, planes };
}

// 点の並び [[x, y, z]...] を通るなめらかな曲線（centripetal Catmull-Rom。点のあいだの長さは平面で測る）の上に、平面で step m ほどおきの
// 点を取り直す（両端の点は通る。端の外は鏡に映した点を足す）
export function smoothPath(pts, step) {
  const n = pts.length;
  if (n < 2) return pts.map((p) => p.slice());
  const P = (i) => (i < 0 ? pts[0].map((v, k) => 2 * v - pts[1][k]) : i >= n ? pts[n - 1].map((v, k) => 2 * v - pts[n - 2][k]) : pts[i]);
  const knot = (a, b) => Math.max(1e-4, Math.sqrt(Math.hypot(b[0] - a[0], b[1] - a[1])));
  const lerp = (a, b, ta, tb, t) => a.map((v, k) => (tb - ta < 1e-9 ? v : ((tb - t) * v + (t - ta) * b[k]) / (tb - ta)));
  const out = [pts[0].slice()];
  for (let i = 0; i + 1 < n; i++) {
    const [p0, p1, p2, p3] = [P(i - 1), P(i), P(i + 1), P(i + 2)];
    const t0 = 0, t1 = t0 + knot(p0, p1), t2 = t1 + knot(p1, p2), t3 = t2 + knot(p2, p3);
    const k = Math.max(1, Math.ceil(Math.hypot(p2[0] - p1[0], p2[1] - p1[1]) / step));
    for (let j = 1; j <= k; j++) {
      const t = t1 + ((t2 - t1) * j) / k;
      const a1 = lerp(p0, p1, t0, t1, t), a2 = lerp(p1, p2, t1, t2, t), a3 = lerp(p2, p3, t2, t3, t);
      const b1 = lerp(a1, a2, t0, t2, t), b2 = lerp(a2, a3, t1, t3, t);
      out.push(j === k ? p2.slice() : lerp(b1, b2, t1, t2, t));
    }
  }
  return out;
}

// ねじれた面（建物の shells）の形を平面 m と標高に（g0 は建物の地面の標高）。rim・inner の点は、点を通るなめらかな曲線の上に
// SHELL_STEP m おきに取り直す（点のあいだを直線で結ぶと、母線の折れ目が面に筋になって見える）：A（頂点）・zA・R（ふちの点）・
// Z（ふちの標高）・inner（内のふちの点）、fan（頂点とふちで囲む多角形）、band（inner があれば頂点からふちを回って inner を戻る多角形
// ＝面が見えるところ。なければ fan）、coneAt(p)（平面の点 p の面の標高：頂点から p へ向かう母線がふちと交わる点の高さを、頂点からの
// 距離で比例に。ふちより外は null）
export const SHELL_STEP = 0.2;
export function shellGeom(s, g0) {
  const A = toXY(s.apex);
  const zA = g0 + (s.z || 0);
  const rim = smoothPath(s.rim.map((c, i) => [...toXY(c), g0 + s.tops[i]]), SHELL_STEP);
  const R = rim.map((p) => [p[0], p[1]]);
  const Z = rim.map((p) => p[2]);
  const fan = [A, ...R];
  const inner = smoothPath((s.inner || []).map((c) => [...toXY(c), 0]), SHELL_STEP).map((p) => [p[0], p[1]]).filter((p) => Math.hypot(p[0] - A[0], p[1] - A[1]) > 1e-3);
  const band = inner.length ? [A, ...R, ...inner.slice().reverse()] : fan;
  const coneAt = (p) => {
    const d = [p[0] - A[0], p[1] - A[1]];
    if (Math.hypot(d[0], d[1]) < 1e-6) return zA;
    for (let i = 0; i + 1 < R.length; i++) {
      // A + sv·d = R[i] + t·(R[i+1] − R[i])
      const e = [R[i + 1][0] - R[i][0], R[i + 1][1] - R[i][1]];
      const den = d[0] * e[1] - d[1] * e[0];
      if (Math.abs(den) < 1e-12) continue;
      const w = [R[i][0] - A[0], R[i][1] - A[1]];
      const sv = (w[0] * e[1] - w[1] * e[0]) / den;
      const t = (w[0] * d[1] - w[1] * d[0]) / den;
      if (t < -1e-9 || t > 1 + 1e-9 || sv <= 1e-9) continue;
      if (sv < 1 - 1e-9) return null;
      return zA + (Z[i] + (Z[i + 1] - Z[i]) * t - zA) / sv;
    }
    return null;
  };
  return { A, zA, R, Z, inner, fan, band, coneAt };
}

// ねじれた面の地面（表示の地面は標高タイルの px の角に置いた値の補間で、半 px ずれる。面の上に地面が出ないように）：
// - 面の下（band の中）：面より SHELL_UNDER＋面の傾き × SHELL_UNDER_SLOPE 下げる（急なところほどずれで地面が面より上に出る）
// - 内のふちの奥（fan の中で band の外＝花壇の土）：内のふちでは面のすぐ下（面のふちが土からきれいに出る）、SHELL_BED m かけて元の地面へ
// - ふちの外（SHELL_SHOULDER m まで）：ふちのすぐ外はふちの高さ（丘の土がふちの裏に来る）。外の地面がふちより低ければ外へ下がる盛り、
//   高ければふちへ下りる斜面（丘の土がふちの笠木にかぶらない）
// levelAt は平地まで入れた地面（建物の地面 g0 を測る）。焼き込みの並び（Dem の shells）を返す
export const SHELL_UNDER = 0.08;
const SHELL_UNDER_SLOPE = 0.2;
const SHELL_SHOULDER = 4;
const SHELL_COPING = 0.3; // ふちの笠木の幅（この外から地面がふちの高さを離れる）
const SHELL_BED = 1.2;
const smooth01 = (t) => { const u = Math.min(1, Math.max(0, t)); return u * u * (3 - 2 * u); };
const distToPolyline = (p, line) => {
  let best = Infinity;
  for (let i = 0; i + 1 < line.length; i++) {
    const a = line[i];
    const dx = line[i + 1][0] - a[0];
    const dy = line[i + 1][1] - a[1];
    const t = Math.min(1, Math.max(0, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy || 1e-9)));
    best = Math.min(best, Math.hypot(p[0] - a[0] - dx * t, p[1] - a[1] - dy * t));
  }
  return best;
};
export function prepareShellBurns(f, levelAt) {
  if (f.type !== "building" || !Array.isArray(f.shells) || !f.shells.length || f.coords.length < 3) return [];
  const ring = f.coords.map(toXY);
  const mean = ring.reduce((a, p) => [a[0] + p[0] / ring.length, a[1] + p[1] / ring.length], [0, 0]);
  const g0 = levelAt(f.groundRef || toLngLat(mean));
  if (!Number.isFinite(g0)) return [];
  return f.shells.map((s) => {
    const sg = shellGeom(s, g0);
    const box = bboxOf([...sg.fan, ...sg.band], SHELL_SHOULDER + 1);
    const innerLine = [sg.A, ...sg.inner];
    // 面の傾き（平面 1m あたりの高さの差）
    const slopeAt = (p, z) => {
      const h = 0.1;
      let g = 0;
      for (const [dx, dy] of [[h, 0], [0, h]]) {
        const a = sg.coneAt([p[0] + dx, p[1] + dy]);
        const b = sg.coneAt([p[0] - dx, p[1] - dy]);
        const d = a != null && b != null ? (a - b) / (2 * h) : a != null ? (a - z) / h : b != null ? (z - b) / h : 0;
        g += d * d;
      }
      return Math.sqrt(g);
    };
    const burn = (x, y, v) => {
      if (!inBox(box, x, y)) return v;
      const p = [x, y];
      if (pointInRing(x, y, sg.band)) {
        const z = sg.coneAt(p);
        return z == null ? v : Math.min(v, z - SHELL_UNDER - Math.min(0.6, SHELL_UNDER_SLOPE * slopeAt(p, z)));
      }
      if (pointInRing(x, y, sg.fan)) {
        const z = sg.coneAt(p);
        if (z == null || !innerLine.length) return v;
        const lo = z - 0.02;
        return lo + (v - lo) * smooth01(distToPolyline(p, innerLine) / SHELL_BED);
      }
      // 建物（箱）の中は変えない：ふちの外の盛りが箱の中の面のすぐ裏に来ると、標高タイルの補間で面の外へにじむ（東の面の足もとのとげ）
      if (pointInRing(x, y, ring)) return v;
      // いちばん近いふちの辺（ふちの両端の点がいちばん近いなら変えない：箱の角の外・面の終わりの先）
      let best = null;
      for (let i = 0; i + 1 < sg.R.length; i++) {
        const a = sg.R[i];
        const dx = sg.R[i + 1][0] - a[0];
        const dy = sg.R[i + 1][1] - a[1];
        const L2 = dx * dx + dy * dy || 1e-9;
        const t = Math.min(1, Math.max(0, ((x - a[0]) * dx + (y - a[1]) * dy) / L2));
        const d = Math.hypot(x - (a[0] + dx * t), y - (a[1] + dy * t));
        if (!best || d < best.d) best = { d, i, t };
      }
      if (!best || best.d > SHELL_SHOULDER || (best.i === 0 && best.t < 1e-6) || (best.i === sg.R.length - 2 && best.t > 1 - 1e-6)) return v;
      const zr = sg.Z[best.i] + (sg.Z[best.i + 1] - sg.Z[best.i]) * best.t - 0.04;
      // 頂点（箱の角）のそばは変えない：標高タイルの補間で、角の外（通路）へにじむ（角のそばは建物が覆う）
      const k = Math.min(1, Math.max(0, (Math.hypot(x - sg.A[0], y - sg.A[1]) - 1.0) / 1.5));
      if (k <= 0) return v;
      const zt = v >= zr ? zr + (v - zr) * smooth01((best.d - SHELL_COPING) / (SHELL_SHOULDER - SHELL_COPING)) : Math.max(v, zr - 0.3 * Math.max(0, best.d - SHELL_COPING));
      return v + (zt - v) * k;
    };
    return { f, box, burn };
  });
}

// 屋根を斜めに切るときの、最初の2点：形のいちばん長い辺の向きに、端から端まで（点1の側が低い）
export function defaultSlope(coords) {
  const xy = coords.map(toXY);
  let best = null;
  xy.forEach((a, i) => {
    const b = xy[(i + 1) % xy.length];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (!best || l > best.l) best = { l, u: [(b[0] - a[0]) / (l || 1), (b[1] - a[1]) / (l || 1)] };
  });
  const c = xy.reduce((m, p) => [m[0] + p[0] / xy.length, m[1] + p[1] / xy.length], [0, 0]);
  const pr = xy.map((p) => (p[0] - c[0]) * best.u[0] + (p[1] - c[1]) * best.u[1]);
  const lo = Math.min(...pr);
  const hi = Math.max(...pr);
  return [toLngLat([c[0] + best.u[0] * lo, c[1] + best.u[1] * lo]), toLngLat([c[0] + best.u[0] * hi, c[1] + best.u[1] * hi])];
}

// 置きかえる地図の建物（BASEMAP.buildings の番号）：中心 c（[緯度, 経度]）が、どれかの「建物」の形の中にあるもの。
// 返すのは 番号 → 置きかえた建物または測量で確認した舗装。描画と歩行で同じ対応を使う。
export function replacedBuildings(features, buildings, view = features) {
  const out = new Map();
  const blds = features.filter((f) => f.type === "building" && f.coords.length >= 3).map((f) => ({ f, ring: f.coords.map(toXY) }));
  // A surveyed open pad can replace an anonymous outline only when its
  // original centre AND radius still match. A real building takes priority.
  const pads = view.filter(f => f.type === "surface" && f.basemapPad &&
    f.coords.length >= 3 && f.grade?.length === f.coords.length);
  if (!blds.length && !pads.length) return out;
  buildings.forEach((b, i) => {
    if (!b.c) return;
    const [x, y] = toXY([b.c[1], b.c[0]]);
    const hit = blds.find(({ ring }) => pointInRing(x, y, ring));
    if (hit) out.set(i, hit.f);
    else if (pads.length && !b.s && !b.n && !b.l && b.z == null && b.p?.length === 4) {
      const pad = pads.find(f => {
        const [lat, lng, r] = f.basemapPad;
        return lat === b.c[0] && lng === b.c[1] && r === b.r && pointInRing(x, y, f.coords.map(toXY));
      });
      if (pad) out.set(i, { ...pad, height: 0 });
    }
  });
  return out;
}

// 屋根を斜めに切る向き：低くなる向きの方位（度。北 0・東 90・南 180・西 270）
export function slopeAzimuth(f) {
  if (!f.slope) return null;
  const A = toXY(f.slope[0]);
  const B = toXY(f.slope[1]);
  return ((Math.atan2(A[0] - B[0], A[1] - B[1]) / DEG) + 360) % 360;
}
// 屋根の傾き（度）
export function slopePitch(f) {
  if (!f.slope) return null;
  const A = toXY(f.slope[0]);
  const B = toXY(f.slope[1]);
  return Math.atan2(f.height - (f.low ?? 0), Math.hypot(B[0] - A[0], B[1] - A[1])) / DEG;
}
// 低くなる向きを az 度にした2点。低い側（点1）は建物のいちばん低い側の端に置き、斜面の長さ（＝傾き）はそのまま。
// fit なら建物の端から端まで（点2が高い側の端）、len があればその長さ。f は面（slope・low）と建物（coords・height）を合わせたもの
export function aimSlope(f, az, fit = false, len = null) {
  const xy = f.coords.map(toXY);
  const u = [-Math.sin(az * DEG), -Math.cos(az * DEG)]; // 上る向き
  const c = xy.reduce((m, p) => [m[0] + p[0] / xy.length, m[1] + p[1] / xy.length], [0, 0]);
  const pr = xy.map((p) => (p[0] - c[0]) * u[0] + (p[1] - c[1]) * u[1]);
  const hi = Math.max(...pr);
  const lo = Math.min(...pr);
  const A = [c[0] + u[0] * lo, c[1] + u[1] * lo];
  let L = hi - lo;
  if (len != null) L = len;
  else if (!fit && f.slope) {
    const A0 = toXY(f.slope[0]);
    const B0 = toXY(f.slope[1]);
    L = Math.hypot(B0[0] - A0[0], B0[1] - A0[1]);
  }
  L = Math.max(0.5, L);
  return [toLngLat(A), toLngLat([A[0] + u[0] * L, A[1] + u[1] * L])];
}
// 傾きを deg 度にした2点：低い側（点1）と向きはそのまま、「高」の線（点2）を動かす（急にするほど斜面が短く、上の平らなところが広い）
export function pitchSlope(f, deg) {
  if (!f.slope) return f.slope;
  const A = toXY(f.slope[0]);
  const B = toXY(f.slope[1]);
  const L0 = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1;
  const u = [(B[0] - A[0]) / L0, (B[1] - A[1]) / L0];
  const dh = f.height - (f.low ?? 0);
  if (dh <= 0.01) return f.slope;
  const L = Math.max(0.5, dh / Math.tan(Math.min(89, Math.max(1, deg)) * DEG));
  return [f.slope[0], toLngLat([A[0] + u[0] * L, A[1] + u[1] * L])];
}
// 建物の向き az に沿った長さ（端から端まで）
export function extentAlong(coords, az) {
  const u = [Math.sin(az * DEG), Math.cos(az * DEG)];
  const pr = coords.map(toXY).map((p) => p[0] * u[0] + p[1] * u[1]);
  return Math.max(...pr) - Math.min(...pr);
}
// 建物の辺ごとの、外へ向く方位（度）と長さ：その辺へ向かって低くする（辺に沿って切る）ときの向き
export function edgeAzimuths(coords) {
  const xy = coords.map(toXY);
  const ccw = ringArea(xy) > 0;
  return xy.map((a, i) => {
    const b = xy[(i + 1) % xy.length];
    const dx = b[0] - a[0];
    const dy = b[1] - a[1];
    const n = ccw ? [dy, -dx] : [-dy, dx]; // 外向き
    return { i, len: Math.hypot(dx, dy), az: ((Math.atan2(n[0], n[1]) / DEG) + 360) % 360 };
  });
}
// 方位（度）の名前（8方位）
export const azimuthName = (az) => ["北", "北東", "東", "南東", "南", "南西", "西", "北西"][Math.round(((az % 360) + 360) % 360 / 45) % 8];

// くり抜きを描いて足すときの高さ：2階の床（3.5m）から1階分。建物が低ければ1階から、上が近ければ上まで抜く
export function defaultCarve(f, coords) {
  const bottom = f.height > 4.5 ? 3.5 : 0;
  return { coords, bottom, top: bottom + 3.5 < f.height - 0.5 ? bottom + 3.5 : null, rail: bottom > 0 };
}
