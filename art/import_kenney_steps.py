"""Import ONLY footstep Foley from the official free Kenney Impact Sounds ZIP.
python3 art/import_kenney_steps.py ~/Downloads/kenney_impact-sounds.zip
Download: https://kenney.nl/assets/impact-sounds (CC0). No music is imported.
"""
import argparse,json,re,shutil,subprocess,zipfile
from pathlib import Path

def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('zip',type=Path)
    args=parser.parse_args()
    ffmpeg=shutil.which('ffmpeg')
    if not ffmpeg:raise SystemExit('Se necesita ffmpeg para convertir OGG a WAV compatible con los navegadores.')
    root=Path(__file__).resolve().parent.parent
    original=root/'art/audio/kenney-impact-sounds';original.mkdir(parents=True,exist_ok=True)
    output=root/'dist/extraction/audio'
    with zipfile.ZipFile(args.zip) as archive:
        licenses=[n for n in archive.namelist() if Path(n).name.lower()=='license.txt']
        if not licenses:raise SystemExit('No se encontró License.txt en el paquete.')
        license_text=archive.read(licenses[0]).decode('utf-8-sig')
        if 'CC0' not in license_text:raise SystemExit('El paquete no identifica licencia CC0; no se importa.')
        names=sorted(n for n in archive.namelist() if re.fullmatch(r'footstep_concrete_00[0-4]\.ogg',Path(n).name))
        if not names:raise SystemExit('No se encontraron los pasos de concreto esperados.')
        files=[]
        for i,name in enumerate(names):
            source=original/Path(name).name;source.write_bytes(archive.read(name))
            filename=f'step-concrete-{i}.wav'
            subprocess.run([ffmpeg,'-v','error','-y','-i',str(source),'-t','0.22','-ac','1','-ar','24000',
                '-af','highpass=f=60,afade=t=in:d=0.003,afade=t=out:st=0.19:d=0.03','-c:a','pcm_s16le',str(output/filename)],check=True)
            files.append(filename)
        (original/'License.txt').write_text(license_text)
        (output/'footsteps.json').write_text(json.dumps({'version':60,'files':files,'source':'Kenney Impact Sounds, CC0','url':'https://kenney.nl/assets/impact-sounds'},indent=2)+'\n')
        (original/'SOURCE.md').write_text('Kenney Impact Sounds (CC0), pasos de concreto.\nhttps://kenney.nl/assets/impact-sounds\nOriginales conservados; derivados WAV recortados, mono 24 kHz, con fundidos.\n')
        print(f'Importadas {len(files)} variantes. Recargá el juego para usar el banco.')

if __name__=='__main__':main()
