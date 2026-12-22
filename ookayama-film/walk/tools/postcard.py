"""Copy a single developed camera take for review without retiming it."""
from develop import *
def review(key,name,big=False):
 c=areas([key])[0]
 seg=d/(key+('' if big else '-720')+'.mp4')
 wav=Path('work/mix')/(key+'.wav')
 assert json.loads((d/(key+'.json')).read_text(encoding='utf-8'))['frames']==c['frames']
 t=c['duration']
 p=Path('preview')/(name+'.mp4')
 tmp=d/(name+'.part.mp4')
 sp.run(cmd('-i',seg,'-i',wav,'-map','0:v:0','-map','1:a:0','-c:v','copy','-bsf:v','h264_metadata=colour_primaries=1:transfer_characteristics=1:matrix_coefficients=1:video_full_range_flag=0','-color_primaries','bt709','-color_trc','bt709','-colorspace','bt709','-c:a','aac','-b:a','256k','-ar',48000,'-af',f'volume=3dB,afade=t=in:d=0.2,afade=t=out:st={t-.42:.4f}:d=.42'.replace('d=.42','d=0.42'),'-metadata','title='+c['title'],'-movflags','+faststart',tmp),check=True)
 assert imageio_ffmpeg.count_frames_and_secs(str(tmp))[0]==c['frames']
 tmp.replace(p)
 print(p,c['frames'],round(p.stat().st_size/1e6,2))
if __name__=='__main__':review(*sys.argv[1:])
