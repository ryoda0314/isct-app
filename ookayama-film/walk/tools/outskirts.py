"""Listening across the east alley, the southern gates and Ishikawadai."""
from acoustics import *
from listen import sounds

class Outskirts:
 def city(self,a,b,d=-39.3,p=.217,offset=7.8,ramp=2.697,cut=2894):
  self.bed('city_daytime',a,b,d,p,1.053,(90,cut),ramp,offset)
 def garden(self,a,b,d=-42.409,p=-.32,offset=8.1,ramp=3.146,cut=3348):
  self.bed('quiet-residential-area2',a,b,d,p,.977,(183,cut),ramp,offset)
 def trees(self,a,b,d=-48.621,p=.18,offset=11.407,ramp=3.63):
  self.bed('plants-swaying1',a,b,d,p,1.128,(204,5366),ramp,offset)
 def birds(self,a,b,d=-42.618,p=.272,offset=19.421,ramp=3.49):
  self.bed('sparrow-morning1',a,b,d,p,.891,(985,8548),ramp,offset)
 def voices(self,a,b,d=-45.167,p=.253,offset=103.55,ramp=2.839):
  self.bed('employee_cafeteria3',a,b,d,p,.867,(244,2137),ramp,offset)
 def pass_by(self,name,t,skip,length,peakdb,x0,x1,lo=160,hi=5137,wide=.742,rate=1):
  # Change the balance of the original microphones while we cross the sound.
  x=eq(file(sounds[name],skip,length*rate,rate),lo,hi)
  q=np.linspace(0,1,len(x),dtype=np.float32)[:,None]
  a=.5-.5*np.cos(np.pi*q)
  x=stereo(x,wide,x0)*(1-a)+stereo(x,wide,x1)*a
  self.add(x,t,peakdb,(length*.291,length*.334))
  self.cues.append([name,t,length,peakdb,'pan',x0,x1])
 def east(self):
  self.outside(0,38.88,-37.563,-.238,5.781)
  self.voices(0,12.526,-44.234,.387,147.025)
  self.garden(3.461,21.35,-44.26,-.263,1.49)
  self.fx('Jpn_white_eye1',8.168,-33.478,2.816,.514,.551,.779,(1620,8748),(.174,.662),rate=.951)
  self.trees(13.384,34.396,-48.045,.24,1.898)
  self.pass_by('walk-asphalt1',16.896,3.557,3.693,-31.483,-.468,-.73,210,5569,.42,1.117)
  self.city(25.837,self.t,-37.674,-.226,24.697,6.314)
  self.birds(31.704,42.363,-44.345,.418,13.336)
  self.bed('kan_ge_school01',34.63,47.482,-40.24,-.25,.816,(264,1684),3.541,13.878)
  self.voices(43.272,self.t,-41.92,.31,193.388)
  self.pass_by('walk-leather-shoes1',50.026,1.364,4.326,-32.316,.34,.72,234,3246,.56,.922)
 def south(self):
  self.city(0,22.468,-37.083,.244,1.713)
  self.voices(0,14.76,-43.937,-.287,237.057)
  self.fx('walk-school1',4.86,-32.106,5.36,3.142,.53,.62,(237,5327),(.776,1.057),rate=.874,room=(.917,.21))
  self.outside(9.47,43.571,-37.815,-.302,12.308)
  self.trees(12.21,28.046,-48.319,.314,20.331)
  self.bird(15.148,-.402,-31.479,2.921)
  self.garden(21.76,37.842,-43.553,-.216,39.681)
  self.city(32.525,self.t,-38.841,.343,25.682,3.973,3297)
  self.voices(38.577,self.t,-44.351,-.325,72.672)
  self.fx('passer-montanus-cry1',43.546,-31.223,2.238,8.725,.438,.671,(1463,9624),(.427,.481))
 def slope(self):
  self.garden(0,23.684,-41.649,-.433,20.429)
  self.city(0,17.911,-37.085,.159,16.381)
  self.trees(1.057,16.755,-48.163,.257,4.268)
  self.fx('hypsipetes-amaurotis-cry4',6.672,-35.072,1.751,.13,-.611,.74,(1018,9714),(.036,.327))
  self.outside(11.47,40.429,-37.855,.086,22.441,4.491)
  self.voices(18.793,28.883,-45.672,.437,242.823)
  self.birds(24.473,35.476,-44.672,-.238,11.387)
  self.city(28.845,57.492,-36.018,-.21,23.745,5.148,5826)
  self.bed('morning_city',35.832,50.44,-41.731,.229,1.124,(95,4867),2.826,.61)
  self.pass_by('city_daytime',38.523,26.327,5.823,-24.871,-.754,.628,103,6737,.8,.989)
  self.garden(45.269,self.t,-42.227,.27,27.552)
  self.outside(50.148,self.t,-37.362,-.18,10.171)
  self.fx('Jpn_white_eye1',53.367,-31.862,3.183,2.728,.351,.72,(1018,9041),(.284,.396))
 def ridge(self):
  self.city(0,16.742,-36.714,-.31,37.31)
  self.outside(0,28.322,-38.467,.337,17.072)
  self.pass_by('walk-leather-shoes1',7.146,1.572,4.275,-33.772,.806,.158,207,2998,.548,.978)
  self.garden(12.612,39.513,-42.681,-.317,27.014)
  self.trees(14.117,24.76,-46.436,.446,16.638)
  self.fx('warbler3',18.447,-31.263,3.91,33.265,.418,.729,(950,10991),(.677,.768))
  self.city(24.511,51.425,-39.122,.176,22.097,5.088,2147)
  self.voices(32.513,44.627,-45.31,-.527,258.1)
  self.outside(41.987,self.t,-37.223,-.326,6.149)
  self.birds(47.517,self.t,-44.551,.267,35.113)
  self.trees(52.219,self.t,-48.116,.317,12.75)
 def courts(self):
  self.outside(0,31.932,-37.426,.244,19.187)
  self.birds(0,13.993,-45.43,.156,19.835)
  self.pass_by('walk-asphalt1',4.676,1.513,4.719,-32.851,.713,.365,183,3198,.483,1.041)
  self.city(9.648,22.837,-40.214,-.37,17.332)
  self.garden(19.125,45.653,-42.285,.226,3.283,4.873)
  self.fx('passer-montanus-cry1',23.512,-33.622,3.316,6.914,-.543,.855,(1422,7613),(.912,.467))
  self.voices(26.673,38.085,-45.319,-.253,51.362)
  self.outside(33.073,self.t,-37.453,.096,5.835,4.295)
  self.trees(37.884,51.442,-47.654,-.381,5.442)
  self.bed('kan_ge_school01',45.429,self.t,-41.194,.218,.928,(152,2274),2.956,26.819)
  self.fx('horornis-diphone-twitter1',50.638,-35.614,1.465,.003,.413,.854,(977,9753),(.119,.391))
 def portico(self):
  self.city(0,self.t,-39.841,.435,27.351,1.543)
  self.outside(0,self.t,-37.165,-.296,36.052,1.948)
  self.pass_by('walk-school1',5.69,.85,4.284,-34.31,-.285,-.79,223,3620,.533,.847)
  self.voices(7.725,self.t,-42.171,.277,82.76)
 def residence(self):
  self.outside(0,26.555,-37.037,.149,11.436)
  self.city(0,17.646,-41.192,-.366,36.294,3.475,2320)
  self.fx('Jpn_white_eye1',1.517,-37.27,2.78,2.965,.524,.617,(1079,9244),(.28,.433),rate=.934)
  self.voices(7.557,18.519,-45.499,-.307,79.835)
  self.garden(13.258,self.t,-40.237,-.281,21.337)
  self.bed('quiet-residential-area1',18.207,self.t,-38.229,.218,1.088,(198,2471),4.341,35.27)
  self.trees(22.662,self.t,-47.163,-.164,13.62)
  self.fx('warbler3',28.748,-33.171,5.612,29.69,.493,.8,(957,8813),(.314,.631))
