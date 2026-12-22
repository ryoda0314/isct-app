"""Create a lightweight copy, decode both films end-to-end, and export a scene strip."""
from pathlib import Path
import imageio_ffmpeg as ffmpeg
import subprocess, sys, os, re, json
import numpy as np
from PIL import Image
os.chdir(Path(__file__).resolve().parent)
ff = ffmpeg.get_ffmpeg_exe()
main = Path("Ookayama-3D-Map.mp4")
small = Path("Ookayama-3D-Map-mobile.mp4")
def export():
    # No second audio encode.
    subprocess.run([ff,'-loglevel','error','-y','-i',str(main),'-vf','scale=1280:720:flags=lanczos','-pix_fmt','yuv420p','-c:v','libx264','-preset','fast','-b:v','3400k','-maxrate','4600k','-bufsize','6800k','-threads','6','-c:a','copy','-movflags','+faststart',str(small)],check=True)
def verify(file):
    report=subprocess.run([ff,'-hide_banner','-nostats','-i',str(file),'-map','0:a','-af','ebur128=peak=true:framelog=verbose','-f','null','-'],stderr=subprocess.PIPE,check=True).stderr.decode('utf-8','replace')
    assert '00:00:40.00' in report and '48000 Hz, stereo' in report and '30 fps' in report
    assert ('1920x1080' if file==main else '1280x720') in report
    data={'file':str(file),'bytes':file.stat().st_size,'streams':[s.strip() for s in report.splitlines() if 'Stream #0:' in s and '(und)' in s][:2]}
    data['loudness_LUFS']=float(re.findall(r'I:\s*([-0-9.]+) LUFS',report)[-1])
    data['peak_dBTP']=float(re.findall(r'Peak:\s*([-0-9.]+) dBFS',report)[-1])
    assert -19<data['loudness_LUFS']<-13 and data['peak_dBTP']<-.5
    w,h=480,270
    contact=[59,175,237,333,441,515,610,686,752,811,887,953,993,1030,1141]
    sheet=Image.new("RGB",(w*3,h*5))
    prev=None; black=[]; diff=[]; still=0; max_still=0
    proc=subprocess.Popen([ff,'-loglevel','error','-xerror','-i',str(file),'-an','-vf',f'scale={w}:{h}:flags=area','-pix_fmt','rgb24','-f','rawvideo','-'],stdout=subprocess.PIPE)
    i=0
    while True:
        buf=proc.stdout.read(w*h*3)
        if len(buf)==0:break
        assert len(buf)==w*h*3
        ar=np.frombuffer(buf,np.uint8).reshape(h,w,3)
        if i in contact:
            u=contact.index(i);sheet.paste(Image.fromarray(ar),((u%3)*w,(u//3)*h))
        gray=ar[::3,::3].astype('int16')
        if gray.std()<3 or gray.mean()<8:black.append(i)
        if prev is not None:
            delta=float(np.mean(np.abs(gray-prev)))
            still=still+1 if delta<.04 else 0
            max_still=max(max_still,still);diff.append((i,round(delta,2)))
        prev=gray;i+=1
    assert proc.wait()==0 and i==1200 and not black
    data.update(frames=i,empty_frames=black,longest_still=max_still,largest_changes=sorted(diff,key=lambda x:-x[1])[:12])
    if file==main:sheet.save('Ookayama-scenes.jpg',quality=95,subsampling=0)
    print(json.dumps(data,ensure_ascii=False),flush=True)
    return data
if __name__=='__main__':
    if '--check' not in sys.argv:export()
    results=[verify(main),verify(small)]
    Path('work').mkdir(exist_ok=True)
    Path('work/validation.json').write_text(json.dumps(results,indent=2,ensure_ascii=False),encoding='utf8')
