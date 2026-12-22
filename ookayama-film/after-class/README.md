# つづきは、大岡山で。

[上映ページ](index.html)　｜　[本編](Ookayama-After-Class.mp4)　｜　[軽量版](Ookayama-After-Class-720p.mp4)　｜　[ピアノ独奏](Ookayama-Piano.mp4)　｜　[ポスター](Ookayama-After-Class.jpg)

四月、初めての通学路。卒業したばかりの姉から、十秒の録音が届いた。ふたりで作った曲の続きを弾くために、姉が弾いたピアノを探して歩く。

## 観る

同じフォルダーの `index.html` を Chrome か Edge で開きます。画質を変えても再生位置を引き継ぎます。各章の名前を押すとその場面から再生されます。別の端末で見るときは `Ookayama-Screening.zip` を展開してください。

| ファイル | 内容 |
| --- | --- |
| `Ookayama-After-Class.mp4` | 3分22秒、1920 × 1080、60fps、10章、ステレオ |
| `Ookayama-After-Class-720p.mp4` | 同じ本編の1280 × 720版、60fps |
| `Ookayama-Piano.mp4` | 45.5秒、1920 × 1080、60fps。試し弾きから手を離すまでの一人称ワンカット |
| `Ookayama-After-Class.jpg` | 桜並木のポスター、2560 × 1440 |
| `Ookayama-After-Class.ja.srt`、`.en.srt` | 日本語の音の説明と劇中の文字、英語訳。どちらの画質にも対応 |
| `audio/After-Class-piano.wav` | ピアノ独奏、48kHz、24bit、ステレオ |
| `audio/After-Class-piano.mid` | 159音の発音時刻、長さ、打鍵の強さ、23回のペダル操作。音色は再生環境に依存 |
| `audio/Master.wav` | 本編の音声マスター、48kHz、24bit、ステレオ |

### 見どころ

| 開始 | 場面 |
| --- | --- |
| 00:00.000 | 四月、大岡山駅。電車を降りて中央改札へ |
| 00:27.900 | 姉からの十秒 |
| 00:44.600 | 正門から本館へ。上空の地図から桜並木の目線へ |
| 01:16.400 | ガイダンスのあとで |
| 01:29.600 | 図書館の向かい。Taki Plaza の地下1階入口から地下2階へ |
| 02:03.600 | 見つけたピアノ |
| 02:13.800 | ここからは、私の番。 |
| 02:59.000 | 姉への返信 |
| 03:09.600 | 帰り道 |
| 03:14.867 | 大岡山 3Dマップ |

## 制作メモ

- 既存の映像を参照せず、今回のために脚本、カメラ、曲、アニメーションを作成した。姉妹とメッセージはフィクション。施設の利用可否や当日の時刻表を案内するものではない。
- 建物、駅、ホームドア、改札、エスカレーター、道路と室内は ScienceTokyo App の3Dデータ。正門から本館までの264mと経路座標は `computeRoute` が出力した値。検索表示や案内線、スマホ、ICカード、手元と鍵盤は演出用に制作した。
- 電車を降りた後は右を向き、中央改札の案内に従う。地下の撮影時に地形タイル側面がホーム上へ突き出ないよう、撮影カメラにも地下での地形非表示を適用した。エスカレーターは描画の実時間から切り離し、映像の時刻で毎秒0.5m進める。
- アプリ本体の変更は `campus-sns/campus3dDoors.js` のIC改札。カードをかざした側から遠ざかる向きを開き始めに決め、通過後も羽の向きを保持する。両方向・各レーンの頂点座標を `scripts/test-campus-ookayama-station.mjs` で検査する。公開操作は含めない。
- 人物にはユーザーの `Desktop/v/deliverables/ScienceTokyo-Roomwear90.vrm` から爪とその輪郭だけを外したローカルの別ファイルを使用。元のモデルは変更していない。視線、まばたき、歩行、手の位置と呼吸を調整し、同じカメラで地図背景と人物を描画した。演奏、スマホ、ICカードの手と鍵盤蓋への反射もすべて爪なし。VRMは上映セットに含めない。
- 手元のアップ用に袖とリボンを合わせた専用の3Dモデルを制作。片手21自由度を曲全体で解き、指先の接点、骨長、速度、加速度、加速度の変化、両手の間隔を調整した。関節と皮膚の対応を全フレームで固定。手が速く移るときは露光中の動きを複数回立体描画する。ペダルと音源は同じ演奏時刻を共有する。
- 鍵盤蓋の映り込みは、黒い塗装面の傾きに合わせた反射カメラで撮影。各露光の時点で指と袖、動く鍵盤を再描画し、板からの距離と視線の角度で鮮明さと反射の強さを調整した。最後の音を弾いた後も、両手が膝に戻る動きを描いている。
- 曲は今回書いたノート列と、指定フォルダーのピアノの単音録音で組んだ。姉から届く最初の十秒はスマホの狭い音域で再生し、同じ旋律をピアノの前でステレオに広げる。足音はカメラの歩幅から生成した接地時刻に合わせた。
- 素材とクレジットは [上映について](上映について.txt) に記載。地図とピアノ、環境音の出典は本編の最後にも表示する。

## 再制作

このフォルダーは元プロジェクトの `ookayama-film/after-class` に置いたまま使用する。Node.js 24、Python 3、Chrome、WebGL 2、親リポジトリの依存関係、`ookayama-3d-gemini/node_modules/esbuild`、アバタープロジェクトの Three.js と three-vrm を使用。フォントは Windows の Noto Sans JP、Noto Serif JP、Bahnschrift。Python は numpy、scipy、soundfile、imageio-ffmpeg、Pillow を使用した。

`OOKAYAMA_SOUNDS` は指定された `music2/dl`、`OOKAYAMA_ACTOR` はアバターのプロジェクトルート。省略時の参照先は `acoustics.py` と `actor.cjs` にある。元素材が一時フォルダーから移動した場合は環境変数で場所を指定する。動画の再生には元素材は不要。

以下は素材から作り直す場合の順序。中間データは `work` に保存する。撮影済みのフレームは通常再利用するため、カメラやモデルの変更後は古い作業フォルダーを別名で保存してから撮影する。

```powershell
New-Item -ItemType Directory -Force -Path work, preview, audio
node --no-warnings routes.mjs
python music.py
python sound.py 193.6
python master.py
python score-midi.py
python technique.py
node check-playing.cjs
node check-reflection.cjs
node --no-warnings check-escalator.mjs
node studio.cjs --film
node studio.cjs --half
node studio.cjs --order refinement.json
node use-pickups.cjs
node studio.cjs --order continuity.json
node use-pickups.cjs continuity.json
node grip.cjs take
node grip.cjs between
node pass.cjs take
node pass.cjs between
node pianist.cjs expose 0 45.2 --force
node pianist.cjs bench
python round-avatar.py
node actor.cjs film
node actor.cjs keyart
node print.cjs cover poster 50.933
Copy-Item -LiteralPath 'preview/poster-50.933.jpg' -Destination 'Ookayama-After-Class.jpg'
python captions.py
node print.cjs check
python pair-report.py
node print.cjs movie
python deliver.py
python review.py 60 Ookayama-After-Class.mp4 Ookayama-After-Class-720p.mp4
node test-player.cjs
python archive.py
```

撮影時刻は `timeline.cjs` で管理し、本編の再生時刻は撮影時刻に8.4秒を足す。地図は偶数コマと奇数コマをそれぞれ3D描画する。`refinement.json` は図書館前、`continuity.json` は本館の入口、廊下と桜並木の撮影設定。桜並木では歩道の中央へ降りながら、最大11回の露光で手前の枝の動きを描く。本館の入口は歩行時と同じ近距離のカメラ設定を使用。`node print.cjs ink` で案内表示を先に用意できる。上映用の合成では使用ファイルの署名を調べ、変更された表示を描き直す。

`check-reflection.cjs` は本編と独奏のカメラから見た指先と鍵盤の鏡像を幾何学的に求め、塗装面に投影した位置と照合する。`review.py` は完成MP4の全コマと左右の音声を復号し、時間、コマ数、各章の開始・終了時刻、音の抜け、想定外の暗転や静止、輝度の交互変化、ラウドネスを調べる。各章とマスター音声、演奏シーンと独奏のWAVの同期も確認する。`deliver.py piano` は独奏映像を全コマ復号し、音をWAVと照合する。結果は `work/*.review.json` に保存する。

