"""Pasos en pasto y agua, y fuego: recortes de BigSoundBank (Joseph Sardin, CC0)
0690 Shoes in the Water, 1024 Steps in the tall grass, 1843 Running in the Tall
Grass, 0987 Big Branching Fire #1. Uso: python3 -I build_v144_audio.py <wav 22050 mono> <audio> <site-packages>"""
import sys
from pathlib import Path
sys.path.append(sys.argv[3])
import numpy as np,scipy.io.wavfile as w,scipy.signal as sg
src,out=Path(sys.argv[1]),Path(sys.argv[2]);R=22050
def load(n):
    r,x=w.read(src/f'{n}.wav');assert r==R;return sg.sosfiltfilt(sg.butter(3,95,'hp',fs=R,output='sos'),x/32768)
def cuts(n,name,count,pre,post,level,lo,hi,gap):
    x=load(n);k=441;e=np.sqrt(np.convolve(x**2,np.ones(882)/882,'same'))[::k];win=int(gap*R/k);c=[]
    for i in range(win,len(e)-win):
        if e[i]==e[i-win:i+win+1].max():c.append((e[i]/(np.percentile(e[i-win:i+win],15)+1e-4),e[i],i))
    v=np.array([q[1] for q in c]);a,b=np.quantile(v,[lo,hi]);c=sorted([q for q in c if a<=q[1]<=b],reverse=True)[:count]
    assert len(c)==count,(name,len(c))
    for j,(snr,_,i) in enumerate(sorted(c,key=lambda q:q[2])):
        s=max(0,i*k-int(pre*R));y=x[s:s+int((pre+post)*R)].copy();f=int(.02*R);t=int(post*.55*R);y[:f]*=np.linspace(0,1,f)**2;y[-t:]*=np.linspace(1,0,t)**1.6
        rms=np.sqrt(np.convolve(y**2,np.ones(1100)/1100,'same')).max();y*=level/rms;p=abs(y).max()
        if p>.9:y=np.tanh(y/p*1.5)/np.tanh(1.5)*.9
        w.write(out/f'step-{name}-{j}.wav',R,(y*32767).astype('int16'));print(name,j,round(i*k/R,2),'relación',round(snr,1),'pico',round(abs(y).max(),2))
cuts('1024','grass',6,.12,.26,.085,.35,1,.30)
cuts('1843','grassrun',6,.10,.24,.10,.35,1,.24)
cuts('0690','wet',6,.09,.36,.10,.05,.55,.40)
cuts('0690','wade',6,.14,.52,.13,.55,1,.45)
x=load('0987')[int(1*R):int(23*R)];x*=.12/np.sqrt((x**2).mean());x=np.tanh(x*1.1)*.8;w.write(src/'fire.wav',R,(x*32767).astype('int16'))
