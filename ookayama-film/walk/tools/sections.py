"""Small combinations of musicians from VSCO Community Edition."""
from phrasing import *
class Band(Session):
 seats={
 'horn':('FHornSus',-.296,.162,.326,34),
 'reed':('OboeSusNV',.06,.117,.207,39),
 'bassoon':('BassoonSus',.27,.09,.213,41),
 'bshort':('BassoonStac',.262,.006,.115,30),
 'trio':('ViolinEnsSusVib-Quiet',-.372,.223,.366,39),
 'viola':('ViolaEnsSusVib-Quiet',.299,.183,.326,36),
 'vbass':('CelloEnsSusVib-Quiet',.294,.248,.41,36),
 'pluck':('ViolinEnsPizz',-.218,.005,.147,30),
 'low':('ContrabassPizz',.133,.004,.417,38),
 'bell':('TubularBells',-.13,.003,.648,34),
 'chime':('Glockenspiel',.174,.002,.43,35),
 'mute':('TrumpetHarmonMuteSus',-.19,.069,.167,35),
 'express':('SViolinVib-Quiet',.22,.129,.244,36),
 'shortfl':('FluteStac',.245,.006,.072,38),
 'vpl':('ViolaEnsPizz',-.11,.004,.136,38),
 'vst':('SViolinSpic',-.227,.005,.101,38),
 'cst':('CelloEnsSpic',.394,.006,.134,38),
 'picc':('PiccoloSus',-.114,.114,.196,33)
 }
 def line(self,which,txt,trim=0,delay=0):
  name,p,attack,tail,vel=self.seats[which]
  for line in txt.strip().splitlines():
   for event in line.split('//')[0].strip().split('|'):
    if not event.strip():continue
    a=event.split()
    time=float(a[0])+delay
    dur=float(a[3]) if len(a)>3 else 1.642
    self.tone(name,time,a[1],dur,float(a[2])+trim,min(attack,dur*.228),min(tail,dur*.29),int(a[4]) if len(a)>4 else vel,p)
  return self
