"""V113: one voice per firearm, plus the sounds of working it.
python3 art/build_v113_audio.py
Layers the CC0 recordings already in dist/extraction/audio (shot, smg, pistol)
with generated thump, crack, breech and tails. Same output on every run.
"""
import wave
from pathlib import Path
import numpy as np
from scipy.signal import butter,sosfilt,resample
R=32000;out=Path(__file__).resolve().parent.parent/'dist/extraction/audio';rng=np.random.default_rng(113)
def read(n):
    with wave.open(str(out/(n+'.wav'))) as w:return np.frombuffer(w.readframes(w.getnframes()),'<i2')/32768
def filt(x,kind,f):return sosfilt(butter(2,f,kind,fs=R,output='sos'),x)
def t(n):return np.arange(n)/R
def noise(n):return rng.standard_normal(n)
def write(name,x,peak):
    x=x-np.mean(x);x[:16]*=np.linspace(0,1,16);k=min(len(x)//3,int(.05*R));x[-k:]*=np.linspace(1,0,k)**2;x=x*peak/np.abs(x).max()
    with wave.open(str(out/(name+'.wav')),'wb') as w:w.setnchannels(1);w.setsampwidth(2);w.setframerate(R);w.writeframes((x*32767).astype('<i2').tobytes())
def loud(x):k=int(.05*R);return np.sqrt(np.convolve(x*x,np.ones(k)/k,'same').max())
def add(x,y,at=0,g=1):
    i=int(at*R);n=min(len(y),len(x)-i)
    if n>0:x[i:i+n]+=y[:n]*g
# A small piece of metal struck: a few uneven modes and the scrape of contact.
def hit(f,d=.03,scrape=.5,n=.16):
    T=t(int(n*R));x=np.zeros(len(T))
    for m,g in((1,1),(1.52,.7),(2.31,.5),(3.17,.35),(4.6,.2)):x+=g*np.sin(2*np.pi*f*m*rng.uniform(.97,1.03)*T+rng.uniform(0,6))*np.exp(-T/(d/m**.6))
    return x/2.2+scrape*filt(noise(len(T)),'highpass',1800)*np.exp(-T/(d*.35))
def slide(n,f0,f1,g=1):
    N=int(n*R);x=noise(N);a=filt(x,'bandpass',[f0*.7,f0*1.4]);b=filt(x,'bandpass',[f1*.7,f1*1.4]);k=np.linspace(0,1,N);return g*(a*(1-k)+b*k)*np.sin(np.pi*k)**.7
# base recording, speed, band kept, thump (from Hz, to Hz, seconds, level), crack level, breech pitch and moment, loudness, length
guns={
 'standard':('shot',1.00,(70,9000),(120,52,.060,.55),.40,(1900,.050),.200,.50),
 'vanguard':('shot',1.13,(95,11000),(140,64,.045,.42),.58,(2500,.040),.195,.42),
 'deed':('shot',.94,(60,7600),(108,46,.075,.70),.32,(1550,.055),.215,.55),
 'sentinel':('shot',.86,(55,10000),(98,42,.085,.78),.62,(1700,.075),.235,.62),
 'bellringer':('shot',.76,(45,8200),(86,36,.110,.95),.50,(1200,.085),.255,.70),
 'smg':('smg',1.00,(110,9500),(165,85,.034,.38),.34,(2700,.034),.165,.32),
 'dockhand':('smg',.84,(80,6800),(138,66,.045,.62),.22,(1750,.036),.180,.36),
 'heiress':('smg',1.17,(140,11500),(185,98,.028,.30),.50,(3300,.038),.155,.30),
 'twins':('pistol',1.06,(110,10500),(170,82,.036,.42),.46,(3000,.042),.175,.36),
 'duet':('pistol',1.19,(130,12000),(195,94,.030,.36),.60,(3700,.038),.170,.34),
 'revolver':('pistol',.74,(50,9000),(118,44,.095,.92),.66,None,.250,.60),
 'carpincho':('shot',.68,(38,6200),(92,33,.105,.80),.55,None,.275,.72),
 'yaguarete':('shot',.80,(48,12000),(102,38,.100,.86),.92,None,.265,.78)}
for name,(src,speed,band,(f0,f1,d,g),crack,breech,want,length) in guns.items():
    for i in range(3):
        n=int(length*R);y=read(f'{src}-{i}');y=resample(y,int(len(y)/speed/rng.uniform(.98,1.02)));y=y/np.abs(y).max();s=max(0,int(np.argmax(np.abs(y)>.12))-32)
        x=np.zeros(n);add(x,filt(filt(y[s:],'highpass',band[0]),'lowpass',band[1]))
        T=t(n);x*=np.minimum(1,np.exp(-(T-length*.45)/(length*.22)))
        sweep=f1+(f0-f1)*np.exp(-T/(d*.5));add(x,np.sin(2*np.pi*np.cumsum(sweep)/R)*np.exp(-T/d),.001,g)
        add(x,filt(noise(n),'highpass',2600)*np.exp(-T/.0045),0,crack*.55)
        add(x,filt(noise(n),'lowpass',500+900/max(.3,g))*np.exp(-T/(d*1.3)),.002,.30*g)
        if breech:add(x,hit(breech[0]*rng.uniform(.97,1.03),.016,.5,.07),breech[1],.085)
        # Pressed until every take of a gun is as loud as intended.
        x/=np.abs(x).max();lo,hi=.2,14
        for _ in range(26):
            k=(lo+hi)/2;z=np.tanh(x*k);z*=.93/np.abs(z).max()
            if loud(z)<want:lo=k
            else:hi=k
        write(f'gun-{name}-{i}',z,.93*min(1,want/loud(z)))
# What the place gives back.
def tail(length,cut,echoes,decay):
    n=int(length*R);T=t(n);x=np.zeros(n)
    for at,g in echoes:m=n-int(at*R);add(x,filt(noise(m),'lowpass',cut*(1-.5*at/length))*np.exp(-t(m)/decay)*np.minimum(1,t(m)/.012),at,g)
    return filt(x,'highpass',70)*np.exp(-T/(length*.42))
write('tail-open',tail(1.25,1500,[(.03,.35),(.16,.55),(.27,.42),(.46,.34),(.70,.20)],.13),.42)
write('tail-room',tail(.42,3600,[(.006,.9),(.019,.75),(.034,.6),(.058,.45),(.09,.3)],.055),.46)
write('far-light',tail(.75,900,[(0,1),(.10,.45),(.24,.35),(.41,.2)],.045),.62)
write('far-heavy',tail(1.35,520,[(0,1.1),(.13,.55),(.31,.45),(.58,.3)],.085),.80)
x=tail(1.5,420,[(0,1.4),(.09,.6),(.25,.4)],.20);T=t(len(x));x+=np.sin(2*np.pi*np.cumsum(28+70*np.exp(-T/.07))/R)*np.exp(-T/.22)*np.abs(x).max()*1.1;x+=filt(noise(len(x)),'highpass',900)*np.exp(-T/.03)*.25;write('boom',np.tanh(x/np.abs(x).max()*2.6),.93)
# Working the weapon: (moment, piece, level).
def work(name,length,parts,peak):
    x=np.zeros(int(length*R))
    for at,y,g in parts:add(x,y,at,g)
    write('work-'+name,x,peak)
work('grab',.16,[(0,slide(.12,900,1500),.5),(.05,hit(900,.012,.7),.3)],.22)
work('magout',.26,[(0,hit(2300,.012,.8),.7),(.03,slide(.13,1500,800),.55),(.15,hit(620,.022,.5),.35)],.42)
work('magin',.26,[(0,slide(.09,800,1500),.5),(.085,hit(980,.026,.9),1),(.115,hit(2600,.012,.6),.55)],.55)
work('charge',.34,[(0,slide(.09,1300,2400),.55),(.085,hit(1500,.02,.8),.6),(.17,slide(.05,2600,1500),.5),(.21,hit(1150,.032,1),1)],.58)
work('gripin',.20,[(0,slide(.06,1200,2100),.4),(.055,hit(1650,.016,.9),1),(.08,hit(3600,.008,.6),.4)],.46)
work('rack',.24,[(0,slide(.07,2100,3300),.5),(.065,hit(2500,.014,.8),.6),(.13,hit(1900,.022,1),1)],.50)
work('shell',.24,[(0,slide(.09,1400,900),.55),(.085,hit(700,.018,.8),.8),(.12,hit(2200,.010,.6),.45)],.46)
work('bolt',.86,[(0,hit(1700,.018,.8),.7),(.17,slide(.13,1500,900),.7),(.29,hit(760,.034,.9),.9),(.41,slide(.14,900,1700),.7),(.54,hit(980,.03,1),.8),(.68,hit(1450,.026,1),1)],.60)
work('open',.20,[(0,hit(2800,.010,.6),.6),(.05,hit(1200,.030,.5),.8)],.42)
work('cases',.50,[(a,hit(f,.045,.15,.2),g) for a,f,g in((0,3900,.5),(.05,4400,.8),(.09,4100,.6),(.16,4700,.7),(.23,4250,.5),(.31,4550,.35))],.34)
work('loader',.30,[(0,slide(.06,1500,2200),.4),(.05,hit(1700,.016,.7),.8),(.09,hit(2050,.014,.6),.6),(.19,hit(2900,.010,.7),.5)],.44)
work('close',.18,[(0,hit(880,.030,1),1),(.02,hit(2400,.012,.6),.5)],.55)
work('dry',.10,[(0,hit(2700,.009,.7,.08),1)],.36)
work('lock',.14,[(0,hit(1350,.020,.8),1)],.34)
work('case',.32,[(0,hit(4600,.050,.1,.22),1),(.085,hit(4900,.040,.1,.2),.5),(.15,hit(4700,.03,.1,.15),.25)],.26)
work('hull',.26,[(0,hit(1050,.014,.5),1),(.09,hit(1200,.012,.4),.5),(.15,hit(1120,.010,.4),.25)],.24)
