# 「寄り道日和。」を再編集する

このページのコマンドは、アプリ直下の `ookayama-film/walk` で PowerShell から実行します。動画を見るだけなら [上映ページ](../寄り道日和.html) を開いてください。

## 撮影の準備

制作環境は Windows、Chrome、Node.js 24、Python 3.12 です。アプリの React、Puppeteer、sharp と `ookayama-3d-gemini/node_modules` の esbuild、ローカルの MapLibre と地図データを使います。文字組みには游明朝、游ゴシック、Noto Serif JP、Noto Sans JP、Georgia、Segoe UI を使います。Python は NumPy、SciPy、SoundFile、imageio-ffmpeg が必要です。音響用のモジュールは `../after-class/work/lib` も参照します。

音源フォルダーは `upright_piano_kw` や `accurate_salamander` が並ぶ `dl` を指定します。音源ファイルは上映用の ZIP には入っていません。移動した場合は、PowerShell で `$env:OOKAYAMA_SOUNDS` にそのフォルダーの絶対パスを設定します。

```powershell
node tools/prepare.cjs
node tools/route.cjs
node --no-warnings tools/trains.mjs
node tools/check-transport.cjs
node tools/check-buffer.cjs
node ../after-class/studio.cjs --roam --order ../walk/work/shot-list.json
```

- `tools/route.cjs` に並ぶ32の場所と、`chapters/<id>.cjs` の各経路が撮影台本です。1か所につき始点から終点まで1回だけ撮ります。歩行中の方向、階段、ドア、車両、足の接地は `tools/locomotion.cjs` が 60 Hz の時計で進めます。
- `prepare.cjs` は指定した場所だけの台本も作れます。例えば `node tools/prepare.cjs ridge courts` の後に同じ撮影コマンドを実行すると、石川台の最初の2場面を撮ります。続けて全編を作るには引数なしで台本を作り直します。
- 検査済みの原版と記録がそろっている場所は飛ばします。撮り直す場合は必要な原版を退避してから、`work/shot-list.json` の対象の項目に `"force": true` を追加します。経路を変更したときは効果音や場面案内のタイミングも確認してください。
- `--roam` は全62棟分の内部モデルを保持します。カメラは228床面、18系統の描画プログラム、69枚以上の掲示や素材、地形タイルと立体モデルがそろうまで同じ時刻で待ちます。地図が変わり数が変化した場合は、`tools/rooms.cjs`、`camera.cjs`、`develop.py`、`continuity.py` と撮影側の条件を照合してください。
- `work/takes` 内の MP4 は字幕を付ける前の 2560 × 1440、60 fps、4:4:4 原版です。再生用 MP4 より多くのディスク容量が必要です。各 JSON は実際のカメラの高さ、読み込みと検査の記録です。通常はソフトウェアで原版を圧縮します。この PC では同一画角の比較を通した後に、描画と画像保存の並行処理と NVENC も使用しました。設定ファイルは PC 固有です。

## 音楽と効果音

```powershell
$places = (node tools/edit.cjs route | ConvertFrom-Json).id
python tools/field.py @places
python tools/musicbook.py
node tools/sleeve.cjs
python tools/album.py
```

`field.py` は歩行音、扉、電車、屋内と屋外の環境音を `work/mix` に書きます。1場面のみの修正も `python tools/field.py home` のように指定できます。`musicbook.py` は `work/music` の既存の曲を使います。作曲ファイルを変更した後は `python tools/musicbook.py ticket --force` のように曲を指定して録音し直します。`programme.py` の `music` が曲の順序、開始点、音量です。48 kHz ステレオの音声では、1フレームは左右各800サンプルです。

## 現像と書き出し

```powershell
node tools/edit.cjs plates
python tools/develop.py
python tools/programme.py release
python tools/short.py plates
python tools/short.py render
python tools/short.py release
```

`tools/edit.cjs` は全編の地名、見出し、写真の基本時刻を管理します。写真だけ差し替えるときは、`tools/viewer.cjs` の `guideTime` で原版の秒数を指定し、`node tools/guide.cjs` と `python tools/edition.py stage` でしおりと上映ページを更新します。5分版でも、その場面の採用範囲に入る写真を指定してください。`trailer.cjs` は5分版の採用区間をフレームに換算してから、各原版から1区間ずつ抜き出します。全編と同じ速度です。字幕のみを修正した場合、例えば `python tools/develop.py south --force`、5分版は `python tools/short.py plates` の後に `python tools/short.py render ridge --force` で再現像します。その後、該当する `release` を再実行します。

1地域だけを音付きで試写する場合の例です。すでに撮影した経路を、指定した順に上映します。

```powershell
python tools/develop.py east south window slope
python tools/programme.py East-South east south window slope
python tools/continuity.py preview/East-South.mp4 east south window slope
node --no-warnings tools/atlas.mjs
node tools/viewer.cjs East-South east south window slope
node tools/screen-test.cjs preview/East-South.html check 6.55 96.64 118.74 170.4
```

## 検査と上映用ファイル

```powershell
node tools/movement.cjs
node --no-warnings tools/board.mjs
node --no-warnings tools/crosswalk.mjs
python tools/continuity.py Ookayama-Campus-Walk.mp4
python tools/continuity.py Ookayama-Campus-Walk-720p.mp4
python tools/fidelity.py walk arrival square window field north home
python tools/fidelity.py short arrival square home
python tools/check-print.py walk
python tools/check-print.py short
python tools/audio-test.py Ookayama-Campus-Walk.mp4 Ookayama-Campus-Walk-720p.mp4 Ookayama-Five-Minutes.mp4 Ookayama-Five-Minutes-720p.mp4
node --no-warnings tools/atlas.mjs
node tools/guide.cjs
python tools/edition.py stage
node tools/screen-release.cjs . release
node tools/screen-release.cjs work/share portable
node tools/screen-overview.cjs 寄り道日和.html long-map
node tools/screen-overview.cjs 5分版.html short-map
node tools/screen-boundaries.cjs
node tools/screen-cancel.cjs
node tools/screen-prepared.cjs release main-title-full-62 main-arrival-full-44 main-arrival-lite-44 short-arrival-full-44 train-arrival-lite-44
node tools/screen-prepared.cjs portable main-arrival-lite-44
node tools/screen-prepared.cjs release main-title-full-62-1536 main-title-lite-62-1536
python tools/release-check.py
python tools/edition.py pack
```

`board.mjs` は列車のダイヤを車内の扉上と先頭車両の行き先表示に照らし合わせます。朝は急行武蔵小杉行き、帰りは各停大井町行きです。描画中に車両へ渡した行き先も `boards` に保存します。行きの1番線と帰りの3番線で、視点が車両の扉とホームドアの間を通る全コマについて、開閉状態と扉までの距離を検査します。駅前では、撮影用の時計でマップの信号を進めます。`crosswalk.mjs` は画面に使った信号の状態とマップの時刻を照らし合わせ、横断中に歩行者信号が青で、視点が横断歩道の幅に収まることを検査します。

`continuity.py` はデコード後の表示時刻を全コマ比較し、1/60000 秒単位で1000ずつ進むことを確認します。さらに場面内で画が止まったり急変したりする候補を `work/qa/*-motion.json` の `inspect` に記録します。5分版では書き出し中に同じ検査が走ります。`fidelity.py` は字幕を除いた領域を原版の当該コマとその前後のコマに照らし、フレームのずれを調べます。

`check-print.py` は章ごとの書き出しと上映用の完成ファイルで、同じ時刻の映像データが1コマずつ一致することを調べます。色や章のメタデータは除き、H.264 の画像部分を使います。`audio-test.py` は2秒ごとにステレオ音声を非圧縮のミックスと照合し、音量とピークを測ります。

`screen-boundaries.cjs` は2つの上映ページで 1440p と 720p の映像を切り替え、全場面の境界の直前・直後に移動します。Chrome が実際に選んだ映像の時刻と、地図の案内が示す場面を突き合わせます。

`start-control.js` の「準備して再生」は、操作を受けた時だけ同じ動画の同じ再生位置を使って再生を準備します。起動直後の描画負荷が下がるまで約1.5秒間、表示を固定して音声をミュートします。準備後は元の位置に戻し、ミュート状態を復元してから上映を開始します。`screen-prepared.cjs` は操作後の待ち時間と上映中の再生統計を分けて記録します。`screen-cancel.cjs` は中止、音量の保持、画質や場所の切り替えを確認します。

`release-check.py` は4本の上映ファイルと各検査記録を照合します。書き出し直した後は、映像、音声、撮影経路の検査を更新してから実行してください。集計結果は `work/qa/上映ファイルの検査記録.txt` に書き出します。

上映ページの経路は撮影時の視点と向きを毎秒4回記録し、その間を補間して描きます。`viewer.cjs` が階の切り替えと詳細図を割り当て、`short-details.cjs` が短い場面の案内を整えます。`edition.py stage` は `tour-map.cjs` で散歩地図を描き、上映ページ、しおりへのリンクを含む README と作品情報を生成します。`node tools/screen-rate.cjs 寄り道日和.html arrival 0 44 full map 2000 normal` で駅の場面の再生中にブラウザーが落としたコマと地図の描画時間も計測できます。測定結果は並行して動いている処理やビデオドライバーの影響を受けます。配布用ファイルの作成時には MP4 の一致と ZIP 内の各項目を検査します。
