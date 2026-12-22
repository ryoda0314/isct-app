"""手書きの独奏譜。長さ、打鍵、間、ペダル、録音距離はすべて映像の時刻に従う。"""
from acoustics import *
class Piece:
 def __init__(self,dur):
  self.dur=dur;self.notes=[];self.peds=[]
 def line(self,s,offset=0,v=0,stretch=1):
  for event in s.split():
   t,name,vel,dur=event.split(':')
   self.notes.append((offset+float(t)*stretch,key(name),int(vel)+v,float(dur)*stretch))
 def pedal(self,*ranges):
  self.peds.extend(ranges)
 def performance(self,instrument='kw',room=.17,rt=1.32):
  out=blank(self.dur)
  fingers=blank(self.dur)
  attacks=sorted(self.notes)
  for i,(t,k,v,d) in enumerate(attacks):
   vic=(v/64)**1.53
   under=1 if k>=53 else .85
   rel=t+d
   lifted=next((r[1] for r in sorted(self.peds) if r[0]<rel<=r[1]),rel)
   lifted=min(lifted,next((ev[0] for ev in attacks[i+1:] if ev[1]==k),1000))
   up=lifted-t
   amp=.089*vic*under*2**(-max(0,k-64)/38)
   if instrument=='kw':
    a=felt(k,v>79)
    if v<53:a=eq(a,0,3350+v*36)
    late=.004
   else:
    a=sal(k,vel(v))
    late=.018
   rt60=.49+max(-.20,.018*(61-k))+min(.3,.19*(lifted-rel))
   n=min(len(a),frames(up+late+rt60))
   y=a[:n].copy()
   if n>frames(up+late):
    u=frames(up+late);y[u:]*=np.exp(-6.908*np.arange(n-u,dtype='float32')[:,None]/frames(rt60))
   y=stereo(fade(y,0,.035),.83,np.clip((k-61)/67,-.42,.46))
   place(out,y,t-late,amp)
   if k<=83:
    place(fingers,stereo(damper(k),.86,(k-60)/102),lifted-.014,.00146*(.28+vic)*(1 if lifted==rel else .57))
  for i,(dn,up) in enumerate(self.peds):
   place(fingers,foot('D'+str(i%2+1)),dn-.038,.00326*(.82+.16*math.sin(i*7.5)))
   place(fingers,foot('U'+str(i%2+1)),up-.035,.00208*(.89+.14*math.cos(i*3.7)))
  out=eq(out+fingers,40,14400)
  return fade(space(out,rt=rt,wet=room),.01,.22)
 def document(self):
  return {'keys':sorted(self.notes),'pedals':sorted(self.peds)}
# The first phrase belongs to the elder sister. Left and right hands freely displace the pulse.
letter=Piece(9.75)
letter.line("""
 .473:Ab4:49:.392  .944:C5:57:.354 1.362:Eb5:66:.802
 2.284:Db5:58:.318 2.612:C5:49:.29 2.994:Ab4:51:.72
 3.919:F4:42:.38 4.42:Ab4:51:.287 4.783:Bb4:65:.69
 5.751:Ab4:47:.244 6.081:F4:50:.46 6.688:Eb4:51:.747
 7.724:Ab4:47:.241 8.126:C5:51:.486
""")
letter.line("""
 1.279:Db3:39:.632 1.733:Ab3:31:.364 2.112:F4:36:.588
 2.949:C3:36:.44 3.273:Ab3:33:.389 3.588:Eb4:31:.342
 4.71:Bb2:43:.694 5.142:F3:36:.523 5.471:Db4:32:.563
 6.583:Ab2:35:.61 7.024:Eb3:32:.419 7.422:Bb3:29:.664
""")
letter.pedal((.285,1.197),(1.31,2.871),(2.978,4.48),(4.78,6.426),(6.711,8.923))
def memo():
 a=letter.performance('kw',.213)
 b=letter.performance('sal',.195)
 save("work/kw.wav",a,top=-2)
 save("work/sal.wav",b,top=-2)
 m=eq(stereo(a,.16,.07),252,5900,3)
 m=np.tanh(m*3.4)*.34
 m=fade(space(m,rt=.62,wet=.064,bright=4400),.026,.138)
 save("audio/letter.wav",m,top=-3)
if __name__=='__main__' and (len(sys.argv)==1 or 'memo' in sys.argv):memo()

# The younger sister tries a note, waits, then finishes the childhood melody.
# Timing is in seconds from the bench shot, without a click track.
answer=Piece(45.5)
answer.line("""
  .868:Ab4:41:.367
  2.714:Ab4:46:.375    3.223:C5:54:.331   3.673:Eb5:63:.673
  4.516:Db5:53:.335    4.881:C5:46:.297   5.253:Ab4:51:.719
  6.128:F4:41:.324     6.576:Ab4:48:.313  6.946:Bb4:61:.676
  7.826:Ab4:52:.229    8.16:F4:47:.407    8.692:Eb4:46:.635
  9.754:Ab4:43:.291   10.169:C5:53:.321
 10.761:Db5:60:.832   11.823:Ab4:47:.228  12.167:Gb4:44:.267
 12.492:F4:48:.363    12.987:Db4:40:.632  13.85:F4:48:.31
 14.244:Eb4:46:.25    14.625:Db4:40:.281  14.984:Eb4:48:.43
 15.595:Gb4:52:.23    15.89:Bb4:57:.381   16.41:Ab4:50:.565
 17.14:Eb4:43:.49     17.884:F4:44:.915
 19.133:F4:45:.205    19.483:Ab4:55:.273  19.836:Db5:62:.472
 20.55:C5:51:.203     20.883:Bb4:47:.293  21.26:Ab4:51:.32
 21.678:F4:41:.275    22.045:Gb4:46:.223  22.384:Ab4:51:.247
 22.725:C5:56:.443    23.304:Db5:59:.277  23.617:Eb5:63:.428
 24.203:F5:69:.421    24.81:Eb5:55:.224   25.16:Db5:53:.251
 25.494:Bb4:54:.317   25.87:Ab4:48:.224   26.174:F4:44:.181
 26.442:Ab4:51:.161   26.657:Bb4:54:.145  26.853:Db5:60:.167
 27.058:Eb5:67:.181   27.316:F5:63:.176   27.587:Ab5:73:.646
 28.479:Gb5:55:.294   28.902:F5:50:.217  29.271:Eb5:56:.538
 30.023:Db5:46:.21    30.352:C5:48:.299   30.888:Ab4:43:.543
 31.89:Eb5:51:.682    32.806:Db5:47:.297  33.24:C5:42:.277
 33.669:Ab4:46:.684   34.681:F4:37:.338   35.229:Ab4:42:.277
 35.668:Bb4:48:.682   36.798:Ab4:41:.302  37.296:F4:42:.372
 37.97:Eb4:47:.95     39.62:Ab4:37:.335  40.232:C5:38:.491
 41.381:Db5:45:1.46
""")
answer.line("""
  3.588:Db3:39:.6      3.971:Ab3:29:.349    4.388:F4:35:.453
  5.188:C3:37:.42      5.541:Ab3:32:.348    5.873:Eb4:29:.375
  6.817:Bb2:42:.605    7.191:F3:35:.437     7.528:Db4:34:.492
  8.614:Ab2:37:.543    9.023:Eb3:31:.429    9.431:Bb3:30:.646
 10.564:Gb2:41:.456   10.989:Db3:37:.423   11.36:Bb3:36:.529
 11.719:Db4:34:.331   12.375:F2:35:.447    12.761:C3:32:.361
 13.067:Ab3:33:.443   13.51:C4:31:.335     13.851:Ab3:29:.264
 14.166:Eb2:35:.366   14.53:Bb2:29:.391    14.903:Gb3:34:.361
 15.226:Bb3:33:.373   15.6:Db4:37:.28      16.314:Ab2:39:.467
 16.668:Eb3:32:.407   17.013:C4:33:.593    17.778:Db3:39:.626
 18.181:Ab3:32:.622   18.645:Eb4:29:.341
 19.724:Bb2:41:.462   20.053:F3:35:.309    20.363:Db4:35:.334
 20.69:F4:32:.373     21.18:Ab2:43:.413    21.47:Eb3:37:.265
 21.767:C4:35:.374    22.117:Eb4:31:.368   22.575:Gb2:46:.498
 22.965:Db3:38:.372   23.257:Ab3:39:.34    23.623:Bb3:35:.276
 23.999:Db3:42:.301   24.312:Ab3:39:.297   24.649:Eb4:42:.431
 25.42:Eb3:46:.413    25.755:Bb3:38:.322   26.112:Db4:37:.273
 26.576:Gb3:36:.253   26.996:Ab2:45:.421   27.334:Eb3:39:.307
 27.651:Bb3:43:.385   27.96:C4:40:.438     28.432:Eb3:36:.397
 29.136:Gb2:42:.524   29.6:Db3:34:.35     29.964:Bb3:32:.52
 30.679:Ab2:38:.58    31.004:Ab3:31:.479   31.359:C4:31:.542
 31.753:Db3:37:.764   32.269:Ab3:32:.38    32.754:F4:33:.648
 33.518:C3:34:.595    34.017:Ab3:29:.454   34.416:Eb4:29:.377
 35.513:Gb2:37:.561   35.998:Db3:33:.488   36.465:Bb3:30:.631
 37.796:Ab2:34:.581   38.404:Eb3:30:.523   39.026:Bb3:26:.73
 40.99:Db2:37:.647    41.158:Ab2:31:.614   41.312:F3:30:.859
""")
# Voicings taken by the thumb of the singing hand.
answer.line("""10.824:F4:32:.686 16.45:Db4:29:.366 19.902:F4:34:.32
  22.743:Eb4:31:.358 24.23:Ab4:40:.421 27.624:C5:43:.507
  29.285:Gb4:33:.426 31.925:F4:31:.573 35.736:Db4:28:.61 41.338:Ab4:30:1.323""")
answer.pedal((2.411,3.43),(3.642,5.118),(5.237,6.689),(6.904,8.533),(8.663,10.485),
 (10.687,12.249),(12.455,14.058),(14.231,16.23),(16.392,17.646),(17.835,19.517),
 (19.844,21.087),(21.287,22.493),(22.646,23.954),(24.087,25.357),(25.506,26.853),
 (27.072,29.09),(29.246,30.576),(30.748,31.697),(31.839,33.46),(33.641,35.389),
 (35.604,37.633),(37.923,40.804),(41.164,44.436))
def play():
 json.dump(dict(answer.document(),parts=[answer.notes[:72],answer.notes[72:149],answer.notes[149:]]),open('work/keys.json','w'))
 for sound in ['kw','sal']:
  a=answer.performance(sound,.214,1.466)
  save('work/reply-'+sound+'.wav',a,top=-2)
if __name__=='__main__' and (len(sys.argv)==1 or 'answer' in sys.argv):play()
def premix():
 # The near mics stay on the upright. The second set of samples drives only room response.
 dry=file('work/reply-kw.wav')
 far=file('work/reply-sal.wav')
 air=eq(far,152,6800)
 air=space(air,1.292,.75,.032,682)-air
 dry=eq(dry,40,13650)
 bright=eq(dry,1250,6300)
 z=dry-.196*bright+.255*air
 z=fade(z,0,.416)
 save('audio/After-Class-piano.wav',z,top=-1.9)
 song=env(file('audio/letter.wav'),62)
 m=env(z[frames(2.244):frames(44.219)],62)
 json.dump({'memo':song,'reply':m},open('work/waves.json','w'))
if __name__=='__main__' and (len(sys.argv)==1 or 'premix' in sys.argv):premix()

def interlude():
 # Short recollections over the map and the walk. A much softer part, almost under one's breath.
 light=Piece(26.88)
 light.line("""
 .634:F4:42:.632 1.54:Ab4:40:.329 2.01:Bb4:46:.613
 2.97:Ab4:38:.288 3.525:Eb4:40:.92 5.043:Db4:34:.658
 6.305:F4:41:.327 6.782:Ab4:48:.328 7.287:C5:54:.684
 8.436:Db5:47:.359 8.911:Eb5:56:.957 10.061:C5:38:.321
 10.453:Ab4:43:.662 11.503:F4:37:.322 11.903:Eb4:38:.371
 12.452:F4:43:.614 13.355:Bb4:47:.94 14.47:Ab4:44:.298
 14.89:F4:39:.327 15.302:Eb4:41:.732 16.721:Db4:34:.756
 17.966:Ab3:37:.65 19.478:Db4:35:.35 20.26:Eb4:40:.419
 21.375:Ab4:35:.512 22.467:F4:39:1.53
 """)
 light.line("""
 .561:Db3:31:.583 1.337:Ab3:28:.462 2.906:C3:31:.55
 3.814:Ab3:27:.569 4.981:Bb2:32:.714 5.625:F3:29:.434
 6.161:C4:30:.52 7.133:Gb2:37:.672 7.712:Db3:32:.43
 8.204:Bb3:30:.449 8.844:Ab2:35:.735 9.345:Eb3:29:.573
 9.936:Gb3:28:.623 10.384:F2:33:.47 10.914:C3:30:.431
 11.359:Ab3:34:.423 11.874:Bb2:33:.678 12.387:F3:28:.483
 12.857:Db4:30:.569 13.239:Eb3:35:.458 13.654:Bb3:28:.517
 14.291:Gb3:31:.5 15.217:Ab2:37:.731 15.837:Eb3:31:.666
 16.541:Bb3:28:.638 17.83:Gb2:27:.613 18.608:Db3:28:.463
 19.352:Bb3:27:.566 20.136:Ab2:31:.812 20.779:Eb3:25:.583
 22.216:Db3:29:1.2 22.327:Ab3:28:1.11 22.484:Eb4:24:.993
 """)
 light.pedal((.41,2.783),(2.975,4.821),(5.094,6.964),(7.24,8.724),(8.876,10.273),(10.472,11.789),(11.923,13.174),(13.32,15.156),(15.263,17.729),(17.908,20.054),(20.205,22.061),(22.303,25.57))
 save('audio/spring.wav',light.performance('sal',.274,1.711),top=-2)
 call=Piece(14.33)
 call.line(""".617:Ab4:34:.471 1.493:C5:40:.505 2.362:Eb5:46:1.347
  4.41:Eb4:29:.739 5.421:Ab4:35:.747 6.56:Bb4:44:.65 7.912:Gb4:33:.46 8.571:F4:33:.606 9.61:Eb4:37:.852
  11.309:Ab4:27:1.14""")
 call.line("""2.15:Db3:28:1.361 2.928:Ab3:26:1.136 5.298:C3:27:.79
  6.512:Bb2:33:.966 7.689:F3:26:.68 9.413:Ab2:29:.938 10.26:Eb3:27:.569 11.21:Bb3:24:.597""")
 call.pedal((.454,2.021),(2.204,5.149),(5.422,6.427),(6.651,9.318),(9.474,12.77))
 save('audio/steps.wav',call.performance('kw',.372,1.915),top=-3)
 end=Piece(13.04)
 end.line(""" .547:Ab4:34:.364 1.016:C5:40:.435 1.62:Eb5:47:.91 2.744:Db5:44:.33 3.192:C5:38:.307 3.652:Ab4:42:.65
   4.722:F4:38:.44 5.42:Ab4:42:.388 6.07:Db5:47:.78 7.308:Eb5:38:.49 8.793:F5:39:1.09 """)
 end.line("""1.464:Gb2:33:.835 2.19:Db3:28:.683 2.694:Bb3:26:.481 3.525:Ab2:35:.74 4.11:Eb3:31:.471 4.665:C4:29:.6
   5.968:Db3:37:.948 6.726:Ab3:33:.713 7.231:F4:31:.73 8.524:Ab4:28:1.143 8.622:Eb4:25:.847 8.749:Db5:28:.851""")
 end.pedal((.256,1.37),(1.49,3.448),(3.698,5.875),(6.122,11.835))
 save('audio/goodnight.wav',end.performance('sal',.269,1.76),top=-2)
if __name__=='__main__' and (len(sys.argv)==1 or 'interlude' in sys.argv):interlude()