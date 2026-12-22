# 大岡山 3Dマップのプロモーション映像

## 寄り道日和。　キャンパス散歩編

桜の上から時計塔を望み、朝の大岡山駅へ。電車を降りたら、図書館、講堂、石川台の中庭、西地区の渡り廊下、ひょうたん池、緑が丘の緑道を巡ります。帰りの電車が動き始めるまで、32の場面をそれぞれワンカットで撮影しました。

[地図と見る全編（29分55秒）](./walk/寄り道日和.html)　｜　[5分版](./walk/5分版.html)　｜　[場面を選ぶ](./walk/寄り道日和.html#map)　｜　[本編MP4](./walk/Ookayama-Campus-Walk.mp4)　｜　[上映用ZIP](./walk/Ookayama-Campus-Walk-Screening.zip)　｜　[音楽](./walk/Ookayama-Soundtrack.m4a)　｜　[作品と制作資料](./walk/README.md)

## つづきは、大岡山で。

姉からの十秒の録音を手がかりに大岡山を歩く、3分22秒の物語編です。

[上映ページ](./after-class/index.html)　｜　[フルHD本編](./after-class/Ookayama-After-Class.mp4)　｜　[ピアノ独奏](./after-class/Ookayama-Piano.mp4)　｜　[上映用ZIP](./after-class/Ookayama-Screening.zip)　｜　[作品と制作資料](./after-class/README.md)

## 地図の中を、歩こう。

ScienceTokyo App の大岡山3Dマップを紹介する、40秒のオリジナル映像です。

- [フルHD本編](./Ookayama-3D-Map.mp4) は横長の1920 × 1080、30 fps、H.264、AACステレオです。
- [軽量版](./Ookayama-3D-Map-mobile.mp4) は1280 × 720で、内容は本編と同じです。
- [サムネイル](./Ookayama-cover.jpg) と [場面一覧](./Ookayama-scenes.jpg) も用意しました。
- [オリジナル曲](./audio/score.wav) は「Skyline in D」です。120 BPM、20小節、48 kHz、24ビットで制作しました。

### 構成

| 経過秒 | 画面 |
| --- | --- |
| 0–4 | 正門から本館へ向かう平面図とタイトル |
| 4–14 | 上空から桜並木へ降りる連続ショット |
| 14–19 | 本館時計塔とTaki Plazaの外観 |
| 19–28 | Taki Plazaのロビー、大岡山図書館の書架と閲覧席、創立70周年記念講堂 |
| 28–36 | 本館の日中から日没後までの変化、夜のキャンパス |
| 36–40 | アプリ名と「キャンパスナビ → 3D → 歩いて見る」の案内 |

この制作フォルダーから上の階層にある現行アプリの描画部品、地形、建築、植生、アプリアイコンを使用しました。空撮の動き、オレンジの経路、地名のラベル、時刻の数字は映像用の演出です。春の景観を選び、日中と夕方以降の4つの時刻で同じカメラ軌道をレンダリングして光をつなぎました。

地図データは © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright)、標高データは国土地理院です。特定の教室までの道案内や実際の開館時刻を示すものではありません。

### 再編集

アプリ本体には変更を加えません。撮影時のみ、メモリ上にバンドルした `CampusMap3D` にカメラと時刻の制御を追加します。動画はローカルで作成します。

- `paths.cjs` は各カットと仮想カメラです。距離の単位はメートルで、高さは標高、真北が方位0度、水平がピッチ90度です。
- `cartography/map.js` と `cartography/atlas.js` が冒頭の平面図です。`extract.cjs` は地図のデータを更新したときに同じディレクトリで実行します。
- `design.js` でコピー、経路、時刻、施設名の位置を変更できます。`grade.js` は色調とカットの切り替え、`cover.js` はサムネイルです。
- `audio/score.py` は作曲と音作りのソースです。曲を変更する場合は `audio` 内で `python score.py` を実行します。

#### このPCで再出力する場合

このフォルダーをアプリ直下に置いた状態で、PowerShellをここで開いて実行します。現行のNode.js、プロジェクトのPuppeteerとReact、`ookayama-3d-gemini/node_modules` のesbuild、Windows版Chrome、Noto Sans JPとBahnschrift、PythonのNumPy、Pillow、imageio-ffmpegを使います。

```powershell
node camera.cjs --fresh
node finish.cjs movie 0 1200 Ookayama-3D-Map
node finish.cjs cover d0338
python verify.py
```

撮影時に `work/rushes` へ約2.1 GBの中間素材を生成します。カメラと地図が変わらず中間素材が残っていれば、最初のコマンドを省略できます。撮影の中断後は `node camera.cjs` で不足分だけを補えます。映像ファイルは同名で再出力されます。確認用の静止画は `node finish.cjs 5.8 11.2 20.3 31.6` のように秒数を指定すると `preview` に保存されます。
