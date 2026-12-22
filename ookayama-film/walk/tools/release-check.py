"""Read the camera, decoded frame, packet and sound checks together."""
from pathlib import Path
import json, os, sys
os.chdir(Path(__file__).resolve().parents[1])
qa=Path('work/qa')
def load(p):
 return json.loads(p.read_text(encoding='utf8'))

def inspect(name,n,chapters):
 movie=Path(name+'.mp4')
 def read(suffix):
  p=qa/(name+suffix+'.json')
  assert p.stat().st_mtime>=movie.stat().st_mtime,('stale report',p)
  return load(p)
 packet=read('-pictures')
 view=read('-motion')
 decoded=read('')
 mix=read('-audio')
 assert packet['frames']==packet['matches']==decoded['frames']==view['count']==mix['expectedFrames']==n
 assert view['fps']==60 and decoded['intervals']=={'1000':n-1}
 assert decoded['start']==0 and decoded['last']==1000*(n-1)
 assert len(view['areas'])==len(packet['chapters'])==chapters
 assert view['cuts']==[p['start'] for p in packet['chapters'][1:]]
 assert not view['inspect'],(name,view['inspect'])
 assert mix['truePeak']<0 and mix['snr']>12 and mix['minCorrelation'][1]>.89 and not mix['quiet']
 seen=set()
 for area,section in zip(view['areas'],packet['chapters']):
  assert area['id']==section['id'] and area['n']==section['frames']
  assert area['roll'] not in seen and area['sameFrames']==0
  assert not area['rhythm']['review'],(area['id'],area['rhythm'])
  seen.add(area['roll'])
 return (name+'.mp4',f"{n:,} コマ　{chapters} 場面　{mix['integrated']:.1f} LUFS　最大 {mix['truePeak']:.1f} dBTP",view['areas'])

def screenings():
 items=[
 ('全編の冒頭　1440p　62秒','release-main-title-full-62'),
 ('全編の冒頭　1440p　62秒　別の画面幅','release-main-title-full-62-1536'),
 ('全編の冒頭　720p　62秒　別の画面幅','release-main-title-lite-62-1536'),
 ('全編の駅　1440p　44秒','release-main-arrival-full-44'),
 ('全編の駅　720p　44秒','release-main-arrival-lite-44'),
 ('5分版の駅　1440p　44秒','release-short-arrival-full-44'),
 ('駅だけの試写　1080p　44秒','release-train-arrival-lite-44'),
 ('持ち運び版の駅　720p　44秒','portable-main-arrival-lite-44')
 ]
 if not all((qa/('prime-'+k+'.json')).is_file() for _,k in items):return []
 out=['','このPCでの再生テスト','',
  'Chrome のヘッドレスモードで、地図を表示して「準備して再生」を押したときの測定です。',
  '静止画を表示している準備時間を除き、再生中に Chrome が報告した表示落ちを数えました。',
  '画面の更新頻度やパソコンの負荷、ブラウザーによって値が変わります。','']
 for label,k in items:
  f=qa/('prime-'+k+'.json')
  page=Path('work/share') if 'portable-' in k else Path('.')
  page=page/('5分版.html' if 'short-' in k else 'preview/05-From-The-Train.html' if 'train-' in k else '寄り道日和.html')
  if f.stat().st_mtime<page.stat().st_mtime:return []
  s=load(f)
  assert abs(s['end']-s['actual'])<.12 and s['corrupt']==0 and not s['fail']
  note='　再生開始から '+ '、'.join(f'{at:.2f} 秒' for _,at in s['drops'][:6]) if s['drops'] else ''
  out.append(f"{label}　　表示落ち {s['dropped']} コマ"+note)
 return out

def run():
 films=[]
 for stem,n,chapters in [('Ookayama-Campus-Walk',107694,32),('Ookayama-Five-Minutes',18000,17)]:
  full,lite=[inspect(stem+x,n,chapters) for x in ('','-720p')]
  assert [(p['id'],p['first'],p['last']) for p in full[2]]==[(p['id'],p['first'],p['last']) for p in lite[2]]
  films.extend([full,lite])
 out=['寄り道日和。　キャンパス散歩編　／　上映ファイルの検査記録','']
 for name,summary,_ in films:out.extend([name,'  '+summary,''])
 out.extend(['各ファイルとも映像の表示間隔は全コマで 1/60 秒です。','各場面の書き出しと、上映ファイル内の同じ位置の映像データを全コマ照合しました。',
  '場面内では縮小した映像の明るさの変化も調べ、同じ絵の連続、急な飛び、周期的な停止の候補はありませんでした。',
  '音声は 48 kHz、ステレオです。2秒ずつ区切って、圧縮前の音と再生位置が合うことを確認しました。',
  'この検査はファイルに対するものです。視聴機器の処理速度や画面の更新頻度によって再生時の見え方は変わります。','',
  '全編の撮影区間　　開始時刻　／　撮影コマ数　／　場面',''])
 cuts=qa/'browser-cuts.json'
 assert cuts.stat().st_mtime>=max(Path(name).stat().st_mtime for name,_,_ in films)
 rows=load(cuts)
 assert len(rows)==len(films)==4
 checked=0
 for (movie,_,areas),item in zip(films,rows):
  assert item['format']==('lite' if '720p' in movie else 'full')
  assert item['file']==('5分版.html' if 'Five' in movie else '寄り道日和.html')
  assert not item['bad']
  expected=[]
  for before,after in zip(areas,areas[1:]):
   expected.extend([(before['last'],before['id']),(after['first'],after['id'])])
  assert [(r['decoded'],r['selected']) for r in item['rows']]==expected
  checked+=len(expected)
 assert checked==188
 out.insert(-2,f'Chrome の上映ページでは全ての切り替え位置の直前と直後、計 {checked} コマを表示し、コマ番号と案内中の場所を照合しました。')
 out.insert(-2,'')
 route=load(qa/'camera-motion.json')
 assert len(route)==32 and all(m['recorded'] for m in route)
 for i,(a,m) in enumerate(zip(films[0][2],route)):
  receipt=load(Path('work/takes')/(a['roll']+'.json'))
  assert m['id']==a['id'] and m['frames']==a['n']==receipt['n'] and receipt['validated']
  if receipt.get('audit'):
   assert not receipt['audit']['bitmapHolds'] and not receipt['audit']['staticMatrix']
  minute,frame=divmod(a['first'],3600)
  out.append(f"{i:02}　{minute:02}:{frame/60:04.1f}　{a['n']:>5,}　"+('大岡山の朝' if not i else a['title']))
 out+=['',f"場所を切り替えたのは {len(route)-1} 回です。前の終点と次の始点が最も近い箇所で、直線距離は {min(c['gap'] for c in route[1:]):.1f} m です。"]
 out.extend(['','駅と駅前の動き',''])
 for file,event,frames in [('arrival','降車',241),('home','乗車',2412)]:
  d=load(qa/(file+'-train.json'))
  assert d['displayFrames']==frames and d['through']>0
  dest=d.get('train',d.get('to'))
  assert dest==('武蔵小杉' if file=='arrival' else '大井町')
  out.append(f"大岡山駅 {d['platform']} 番線　{event}時に車両とホームの間を通る {d['through']} コマは、車両のドアとホームドアがともに全開です。")
  out.append(f"車両の行先表示に渡した文字を {frames:,} コマ分調べ、ダイヤ上の行先「{dest}」と照合しました。")
 crossing=load(qa/'crossing-signal.json')
 assert crossing['frames']==crossing['checked']==next(a['n'] for a in films[0][2] if a['id']=='square')
 assert 0<crossing['start']<crossing['end'] and crossing['dx']<2.36
 out.append(f"駅前広場の信号を {crossing['checked']:,} コマすべてで確認しました。場面内の {crossing['start']:.2f}〜{crossing['end']:.2f} 秒の横断中は、歩行者信号が青です。")
 out.extend(['','読み込みの確認',''])
 capacities=[]
 for area in films[0][2]:
  a=load(Path('work/takes')/(area['roll']+'.json'))['assets']
  assert a['tiles'] and a['trees'] and a['compiled'] and a['applied']
  assert not any(a['assets'][k] for k in ['waiting','ready','failed'])
  capacities.append((len(a['hosts']),a['floors'],a['assets']['compiled'],a['assets']['stamps']))
 hosts,floors,programs,stamps=map(min,zip(*capacities))
 out.append(f"全32場面の撮影記録で、建物 {hosts} 棟、床面 {floors} 面、描画プログラム {programs} 種、掲示や素材 {stamps} 枚以上がそろい、地形タイルの読み込みが完了したことを確認しました。")
 out.extend(screenings())
 report=qa/'上映ファイルの検査記録.txt'
 report.write_text('\n'.join(out)+'\n',encoding='utf-8-sig')
 print(report,'checked',len(films),'files',flush=True)
if __name__=='__main__':run()
