"""V126: strokes of the paddle, cut from CC0 recordings.
python3 art/build_v126_audio.py   (needs ffmpeg)  Sources: art/audio/canoa-cc0/FUENTES.md
"""
import subprocess,wave
from pathlib import Path
import numpy as np
from scipy.signal import butter,sosfilt,sosfiltfilt
R=32000;root=Path(__file__).resolve().parent;out=root.parent/'dist/extraction/audio';src=root/'audio/canoa-cc0'
def load(n):return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',str(src/(n+'.ogg')),'-ac','1','-ar',str(R),'-f','f32le','-'],capture_output=True,check=True).stdout,'<f4').astype(float)
def save(name,x,peak):
    # Same loudness for every stroke, so none jumps out.
    x=x/np.sqrt(np.mean(x*x))*.085;x=np.tanh(x/peak)*peak
    with wave.open(str(out/(name+'.wav')),'wb') as w:w.setnchannels(1);w.setsampwidth(2);w.setframerate(R);w.writeframes((x*32767).astype('<i2').tobytes())
k=0
for n,times,length in [('1513',[4.7,7.1,9.5,14.7,21.2],1.35),('1514',[5.3,30.0,46.4],1.55)]:
    x=sosfilt(butter(2,[90,9000],'bandpass',fs=R,output='sos'),load(n));e=np.sqrt(sosfiltfilt(butter(2,14,fs=R,output='sos'),x*x).clip(0))
    for t in times:
        w=e[int((t-.3)*R):int((t+1.3)*R)];a=int((t-.3)*R)+int(np.argmax(w>.22*w.max()))-int(.03*R);a=max(0,a);y=x[a:a+int(length*R)].copy()
        i=int(.02*R);o=int(.45*R);y[:i]*=np.linspace(0,1,i);y[-o:]*=np.linspace(1,0,o)**2;save('work-paddle%d'%k,y,.62);k+=1
