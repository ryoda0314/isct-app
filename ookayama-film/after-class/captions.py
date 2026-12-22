"""Optional SDH and translated captions. Times are relative to the first movie frame."""
from pathlib import Path
import json,os,re
os.chdir(Path(__file__).resolve().parent)

# The film has no voice-over. Brackets describe sounds, while text messages
# explicitly identify the sender so the story also works on a small screen.
captions=[
 (.34,2.24,'［大岡山駅のホームのざわめき］','[Platform sounds at Ookayama Station]'),
 (2.36,5.38,'三月、姉が大学を卒業した。','My sister graduated in March.'),
 (5.53,8.35,'［背後でドアが閉まり、電車が動き出す］','[Doors close behind me. The train pulls away.]'),
 (8.55,11.49,'四月、私は同じ駅で降りた。','In April, I got off at the same station.'),
 (11.72,15.92,'［エスカレーターの隣で、階段を上る足音］','[Footsteps up the stairs beside a humming escalator]'),
 (16.81,19.10,'［中央改札に近づく］','[Approaching the Central Gate]'),
 (19.31,21.35,'［改札の電子音が二度鳴る］','[The ticket gate beeps twice.]'),
 (23.12,26.39,'［表通りを行き交う車の音］','[Traffic on the street outside]'),
 (27.45,28.70,'［通知音］','[Message alert]'),
 (28.74,31.48,'姉「入学おめでとう！　これ、覚えてる？」','Sis › Congrats on getting in!\nRemember this?'),
 (31.56,34.48,'［スマホから10秒のピアノ録音が流れる］','[A ten-second piano clip plays on the phone.]'),
 (34.59,36.78,'私「ふたりで作った曲だ！」','Me › It’s the song we wrote together!'),
 (36.87,39.19,'私「どこで弾いたの？」','Me › Where did you play it?'),
 (40.39,43.94,'本館って、どっちだろう。','Which way is the Main Building?'),
 (44.60,47.23,'キャンパスナビ　正門から本館へ　264 m','Campus navigation\nMain Gate to Main Building · 264 m'),
 (47.37,51.29,'［桜並木へ。ピアノに鳥の声が重なる］','[Birdsong mingles with the piano\nalong the cherry walk.]'),
 (52.74,58.52,'つづきは、大岡山で。','To Be Continued in Ookayama'),
 (59.39,62.28,'［足音が時計塔に近づく］','[Footsteps approach the clock tower.]'),
 (63.56,68.88,'ガイダンスには、間に合った。','I made it to orientation in time.'),
 (69.91,72.66,'［廊下に足音が響く］','[Footsteps echo down a hallway.]'),
 (73.36,76.20,'［教室のざわめき。紙をめくる音］','[Classroom chatter. Pages turning.]'),
 (76.73,79.56,'姉「図書館の向かいだよ。Taki Plazaの地下２階！」','Sis › Across from the library.\nTaki Plaza, level B2!'),
 (79.65,82.63,'姉「続き、まだ弾ける？」','Sis › Can you still play the rest?'),
 (84.76,88.97,'［風に揺れる木々。あの旋律が遠くで響く］','[Leaves rustle. The tune returns, faintly.]'),
 (89.63,92.70,'キャンパスナビ　図書館の向かい、Taki Plaza 地下２階','Campus navigation\nTaki Plaza · B2, across from the library'),
 (93.21,96.68,'地下１階入口から、もう１階下へ。','Enter on B1 and go down one more floor.'),
 (100.62,104.67,'［外階段を一段ずつ下りる足音］','[Footsteps down the outdoor stairs]'),
 (106.39,111.62,'［二重の自動ドアが開き、外の音が遠のく］','[Two sliding doors open in turn.\nThe sounds of the street fade.]'),
 (112.64,118.15,'［階段の吹き抜けに足音が響く］','[Footsteps echo in the stairwell.]'),
 (119.22,121.97,'［地下の話し声。足音が止まる］','[Distant voices. The footsteps stop.]'),
 (122.47,126.18,'あった。','There it is.'),
 (129.01,132.61,'［椅子がきしみ、ペダルがかすかに鳴る］','[A bench creaks. A pedal shifts.]'),
 (134.63,135.99,'［試しに一音］','[A single piano note]'),
 (136.15,138.72,'［録音開始。姉の送ってくれた旋律を弾く］','[Recording starts.\nI play the tune my sister sent.]'),
 (138.91,144.02,'姉が弾くのは、いつもここまで。','This is where my sister always stops.'),
 (144.56,148.53,'ここからは、私の番。','Now it’s my turn.'),
 (150.04,154.28,'［ピアノの旋律が続く］','[The melody continues.]'),
 (156.39,161.48,'［右手が高音へ駆け上がる］','[The piano climbs into a higher register.]'),
 (166.18,170.19,'［冒頭の旋律が静かに戻ってくる］','[The opening phrase returns, softer now.]'),
 (175.17,178.75,'［最後の和音がゆっくり消えていく］','[The last chord rings out.]'),
 (180.51,183.06,'［42秒の録音を姉に送信］','[I send my sister a 42-second recording.]'),
 (183.19,185.01,'姉「最後の音、昔のままだ。」','Sis › That last note. Just like before.'),
 (185.09,187.05,'姉「今度は連弾しよ。」','Sis › Let’s play a duet next time.'),
 (187.13,189.48,'私「うん、ここで。」','Me › Yes. Right here.'),
 (190.06,194.49,'明日は、どこを歩こう。','Where shall I walk tomorrow?'),
 (195.62,201.17,'ScienceTokyo App　大岡山 3Dマップ\nキャンパスナビ → 3D → 歩いて見る','ScienceTokyo App · Ookayama 3D Map\nCampus navigation → 3D → Walk'),
]
def stamp(t):
 s,ms=divmod(round(t*1000),1000)
 hours,s=divmod(s,3600);minutes,s=divmod(s,60)
 return f'{hours:02d}:{minutes:02d}:{s:02d},{ms:03d}'
def build():
 stamps=re.findall(r'START=(\d+)\s+END=(\d+)\s+title=(.+)',Path('chapters.ffmeta').read_text(encoding='utf8'))
 assert len(stamps)==10 and int(stamps[0][0])==0 and int(stamps[-1][1])==202000
 assert all(a[1]==b[0] for a,b in zip(stamps,stamps[1:]))
 chapters=[(int(a)/1000,name) for a,b,name in stamps]
 assert all(0<=a<b<=202 and ja.strip() and en.strip() for a,b,ja,en in captions)
 assert all(a[1]<b[0] for a,b in zip(captions,captions[1:]))
 for col,lang in enumerate(('ja','en'),2):
  s='\n\n'.join(f'{i}\n{stamp(c[0])} --> {stamp(c[1])}\n{c[col]}' for i,c in enumerate(captions,1))+'\n\n'
  Path('Ookayama-After-Class.'+lang+'.srt').write_text(s,encoding='utf-8-sig')
 data={'chapters':chapters,'cues':captions}
 # Local file playback in a browser does not require CORS or a web server.
 Path('captions.js').write_text('window.FILM_DATA='+json.dumps(data,ensure_ascii=False,indent=1)+';\n',encoding='utf8')
 print('chapters',len(chapters),'caption pairs',len(captions))
if __name__=='__main__':build()
