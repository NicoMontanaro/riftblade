"""V115: the two firearms of the south and the paddle in the water.
python3 art/build_v115_audio.py
Uses the recipe of build_v113_audio.py with its own list, so that not one of
the approved shots is written again.
"""
from pathlib import Path
here=Path(__file__).resolve();src=(here.parent/'build_v113_audio.py').read_text()
head,rest=src.split('guns={',1);loop=rest[rest.index('for name,(src'):];loop=loop[:loop.index('.93*min(1,want/loud(z)))')+len('.93*min(1,want/loud(z)))')]
new="""guns={
 'sower':('shot',1.06,(80,9600),(126,55,.055,.52),.46,(2150,.046),.200,.46),
 'caulker':('shot',.61,(36,7000),(100,30,.090,.86),.70,None,.280,.60)}
"""
exec(compile(head.replace('default_rng(113)','default_rng(115)')+new+loop,'v113','exec'))
# The blade goes in, pulls the water along and comes out dripping.
for i in range(3):
    n=int(.95*R);x=np.zeros(n);k=int(.05*R)
    add(x,filt(noise(k*2),'lowpass',900)*np.exp(-t(k*2)/.018),.02,.55)
    pull=slide(.55,330+40*i,760+60*i);add(x,pull/np.abs(pull).max(),.06,.75)
    for _ in range(5):
        f=rng.uniform(700,1500);m=int(.05*R);add(x,np.sin(2*np.pi*f*t(m)*(1+3*t(m)))*np.exp(-t(m)/.010),rng.uniform(.55,.86),rng.uniform(.08,.22))
    write(f'work-paddle{i}',x,.42)
