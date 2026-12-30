"""V117: reloads cut from real recordings (CC0, OpenGameArt).
python3 art/build_v117_audio.py   (needs ffmpeg)
Sources and licences: art/audio/recarga-cc0/FUENTES.md. Nothing is synthesised;
pieces are cut, resampled a little and laid on the moments of each reload.
"""
import subprocess,wave
from pathlib import Path
import numpy as np
from scipy.signal import butter,sosfilt,resample
R=32000;root=Path(__file__).resolve().parent;out=root.parent/'dist/extraction/audio';src=root/'audio/recarga-cc0';cache={}
files=dict(rifle='assaultriflereload1_0.wav',slide='reload.wav',soft='gunreload1.wav',clip='clipload1.wav',clip2='clipload2.wav',bullet='singlebullet1.wav',click='equipment_clicks3.wav',pump='zip/ShotgunSounds/Rack.mp3',shell='zip/ShotgunSounds/Shell in Chamber.mp3',tube='zip/ShotgunSounds/Subsequent Shells.mp3')
def cut(name,a,b,speed=1,g=1):
    if name not in cache:
        x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',str(src/files[name]),'-ac','1','-ar',str(R),'-f','f32le','-'],capture_output=True,check=True).stdout,'<f4').astype(float)
        cache[name]=sosfilt(butter(2,110,'highpass',fs=R,output='sos'),x)
    x=cache[name][int(a*R):int(b*R)].copy();x=resample(x,int(len(x)/speed)) if speed!=1 else x
    i=min(len(x)//6,int(.004*R));o=min(len(x)//2,int(.045*R));x[:i]*=np.linspace(0,1,i);x[-o:]*=np.linspace(1,0,o)**2
    return g*x/np.abs(x).max()
def work(name,peak,*parts):
    x=np.zeros(max(int(at*R)+len(y) for at,y in parts))
    for at,y in parts:x[int(at*R):int(at*R)+len(y)]+=y
    x=x*peak/np.abs(x).max()
    with wave.open(str(out/('work-'+name+'.wav')),'wb') as w:w.setnchannels(1);w.setsampwidth(2);w.setframerate(R);w.writeframes((x*32767).astype('<i2').tobytes())
work('grab',.20,(0,cut('soft',.67,.87)))
work('magout',.42,(0,cut('rifle',.13,.40)))
work('magin',.55,(0,cut('slide',.565,.84)))
work('charge',.56,(0,cut('rifle',1.03,1.50)))
work('gripin',.46,(0,cut('clip',.02,.25)))
work('rack',.40,(0,cut('slide',1.025,1.42)))
work('shell',.52,(0,cut('shell',.685,.93)))
work('bolt',.36,(0,cut('click',.84,1.10,1,.55)),(.13,cut('pump',.60,.83,.92,.75)),(.38,cut('pump',.825,1.08,1,1)),(.60,cut('click',2.70,3.06,1,.7)))
work('open',.48,(0,cut('clip2',.03,.206,.92)))
work('cases',.34,*[(at,cut('bullet',.125,.21,v,g)) for at,v,g in((0,1.25,.7),(.05,1.42,.9),(.10,1.18,.6),(.17,1.36,.7),(.25,1.5,.4),(.33,1.3,.3))])
work('loader',.50,(0,cut('bullet',.03,.24,1,.7)),(.10,cut('clip2',.06,.206,1.05,1)))
work('close',.42,(0,cut('clip',.07,.25,.84)))
work('dry',.32,(0,cut('clip2',.068,.10,1.1)),(.02,cut('bullet',.13,.20,1.2,.3)))
work('lock',.34,(0,cut('slide',1.095,1.18,.95)))
work('case',.17,(0,cut('bullet',.125,.24,1.5)),(.09,cut('bullet',.128,.22,1.62,.42)),(.15,cut('bullet',.128,.20,1.55,.18)))
work('hull',.22,(0,cut('shell',.695,.80,.9)),(.10,cut('shell',.695,.77,1.05,.4)))
work('break',.44,(0,cut('shell',.50,.67,.85,.8)),(.12,cut('clip',.07,.25,.72,1)))
work('snap',.50,(0,cut('clip',.085,.25,.70,1)),(.004,cut('pump',.87,1.08,.82,.55)))
