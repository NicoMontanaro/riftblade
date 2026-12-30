"""V114: a side-by-side breaking open and snapping shut. All generated.
python3 art/build_v114_audio.py
Kept apart from build_v113_audio.py so that the approved shots do not change.
"""
import wave
from pathlib import Path
import numpy as np
from scipy.signal import butter,sosfilt
R=32000;out=Path(__file__).resolve().parent.parent/'dist/extraction/audio';rng=np.random.default_rng(114)
def filt(x,kind,f):return sosfilt(butter(2,f,kind,fs=R,output='sos'),x)
def hit(f,d,scrape,n=.2):
    T=np.arange(int(n*R))/R;x=np.zeros(len(T))
    for m,g in((1,1),(1.52,.7),(2.31,.5),(3.17,.35)):x+=g*np.sin(2*np.pi*f*m*rng.uniform(.97,1.03)*T+rng.uniform(0,6))*np.exp(-T/(d/m**.6))
    return x/2.2+scrape*filt(rng.standard_normal(len(T)),'highpass',1500)*np.exp(-T/(d*.35))
def work(name,length,parts,peak):
    x=np.zeros(int(length*R))
    for at,y,g in parts:i=int(at*R);n=min(len(y),len(x)-i);x[i:i+n]+=y[:n]*g
    x[-1200:]*=np.linspace(1,0,1200)**2;x*=peak/np.abs(x).max()
    with wave.open(str(out/f'work-{name}.wav'),'wb') as w:w.setnchannels(1);w.setsampwidth(2);w.setframerate(R);w.writeframes((x*32767).astype('<i2').tobytes())
work('break',.36,[(0,hit(1900,.014,.8),.6),(.07,hit(520,.040,.7),1),(.16,hit(350,.050,.4),.55)],.56)
work('snap',.30,[(0,hit(390,.050,1),1.1),(.012,hit(1250,.026,.9),.8),(.05,hit(2300,.012,.6),.35)],.68)
