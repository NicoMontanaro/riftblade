"""V124: hooves and voice of the horse, cut from CC0 recordings.
python3 art/build_v124_audio.py   (needs ffmpeg)  Sources: art/audio/caballo-cc0/FUENTES.md
"""
import subprocess,wave
from pathlib import Path
import numpy as np
from scipy.signal import butter,sosfilt
R=32000;root=Path(__file__).resolve().parent;out=root.parent/'dist/extraction/audio';src=root/'audio/caballo-cc0';cache={}
def load(n):
    if n not in cache:cache[n]=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',str(src/(n+'.ogg')),'-ac','1','-ar',str(R),'-f','f32le','-'],capture_output=True,check=True).stdout,'<f4').astype(float)
    return cache[n]
def band(x,lo,hi):return sosfilt(butter(2,[lo,hi],'bandpass',fs=R,output='sos'),x)
def cut(n,a,b,fade=.05):
    x=load(n)[int(a*R):int(b*R)].copy();i=int(.004*R);o=min(len(x)//2,int(fade*R));x[:i]*=np.linspace(0,1,i);x[-o:]*=np.linspace(1,0,o)**2;return x/np.abs(x).max()
def save(name,x,peak):
    x=x*peak/np.abs(x).max()
    with wave.open(str(out/(name+'.wav')),'wb') as w:w.setnchannels(1);w.setsampwidth(2);w.setframerate(R);w.writeframes((x*32767).astype('<i2').tobytes())
def onset(n,t):
    x=np.abs(load(n)[int((t-.03)*R):int((t+.05)*R)]);return t-.03+np.argmax(x>.3*x.max())/R-.006
# Hard ground: single beats of the trot. On grass the click is gone and only the
# weight is left, with the brush of the stems from the gallop in tall grass.
beats=[.51,.90,1.26,2.72,3.46,5.62];brush=[1.03,3.45,4.23,8.72,9.58,10.64]
for i,(t,g) in enumerate(zip(beats,brush)):
    a=onset('0610',t);x=cut('0610',a,a+.24);save('step-hoof-%d'%i,band(x,70,5200),.62)
    low=band(x,55,620);low/=np.abs(low).max();y=cut('1850',g-.02,g+.24,.12)[:len(low)];y=band(y,500,6500);y/=np.abs(y).max();z=low.copy();z[:len(y)]+=.30*y;save('step-turf-%d'%i,z,.60)
for name,n,peak in [('neigh','0863',.62),('whinny','1541',.55),('snort','0286',.42),('nicker','1212',.40)]:
    x=load(n);e=np.abs(x);on=np.nonzero(e>.03*e.max())[0];save('work-'+name,cut(n,on[0]/R,min(len(x)-1,on[-1]+800)/R,.12),peak)
