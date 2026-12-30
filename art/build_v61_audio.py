"""Cut the CC0 OpenGameArt recordings used by V61 into short mono WAVs.
python3 art/build_v61_audio.py SOURCE_DIR
SOURCE_DIR holds steps/*.ogg, sword/, clash/, rpg/ and gunx/ (see art/FREE-ASSETS.md).
"""
import json,subprocess,sys,wave
from pathlib import Path
import numpy as np
RATE=32000
src=Path(sys.argv[1]);out=Path(__file__).resolve().parent.parent/'dist/extraction/audio'
def read(path,rate):
    raw=subprocess.run(['ffmpeg','-v','error','-i',str(path),'-ac','1','-ar',str(rate),'-f','f32le','-'],check=True,capture_output=True).stdout
    return np.frombuffer(raw,'<f4').astype(float)
def cut(name,path,length,peak,rate=RATE,lead=.002,onset=.12):
    x=read(path,rate);level=np.abs(x).max()
    start=max(0,int(np.argmax(np.abs(x)>level*onset)-lead*rate));y=x[start:start+int(length*rate)].copy()
    fade=min(len(y)//2,int(rate*min(.18,length*.4)))
    y[-fade:]*=np.linspace(1,0,fade)**2;y[:int(.001*rate)]*=np.linspace(0,1,int(.001*rate))
    y*=peak/np.abs(y).max()
    with wave.open(str(out/(name+'.wav')),'wb') as w:
        w.setnchannels(1);w.setsampwidth(2);w.setframerate(rate);w.writeframes((y*32767).astype('<i2').tobytes())
    print(f'{name}: {len(y)/rate:.3f}s inicio {start/rate:.3f}s')
def one(pattern):
    found=sorted(p for p in src.glob(pattern) if '__MACOSX' not in str(p))
    if not found:raise SystemExit('Falta '+pattern)
    return found[0]
for i,f in enumerate(['D_24P','D_32P']):cut(f'shot-{i}',one(f'gunx/*/AR-15/{f}.wav'),.62,.85)
for i,n in enumerate([1,3,5,8]):cut(f'slash-{i}',one(f'sword/*/sword.{n}.ogg'),.42,.6)
for i,n in enumerate([1,4,7,10]):cut(f'clash-{i}',one(f'clash/sword_clash.{n}.ogg'),.5,.6)
cut('draw-0',one('rpg/*/battle/sword-unsheathe2.wav'),.36,.5)
steps=[]
for i,p in enumerate(sorted((src/'steps').glob('*.ogg'))):cut(f'step-concrete-{i}',p,.2,.37,24000,.004,.45);steps.append(f'step-concrete-{i}.wav')
(out/'footsteps.json').write_text(json.dumps({'version':61,'files':steps,'source':'GboxMikeFozzy, Footsteps, CC0','url':'https://opengameart.org/content/footsteps-0'},indent=2)+'\n')
