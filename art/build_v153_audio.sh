#!/bin/sh
# Guitar and children for the freed places (V153). Sources, all CC0: art/audio/pueblo-cc0.
# usage: sh art/build_v153_audio.sh   (needs ffmpeg)
cd "$(dirname "$0")/.." && S=art/audio/pueblo-cc0 O=dist/extraction/audio
# One hand-played tune of two parts, A and B, arranged as A A B B A.
ffmpeg -v error -y -i $S/exploration-johnclark.wav -filter_complex "[0]aformat=channel_layouts=mono,asplit=5[a][b][c][d][e];\
[a]atrim=0.11:9.14,asetpts=N/SR/TB[A];[b]atrim=0.11:9.14,asetpts=N/SR/TB[B];[c]atrim=9.12:21.37,asetpts=N/SR/TB[C];[d]atrim=9.12:21.37,asetpts=N/SR/TB[D];[e]atrim=0.11:9.3,asetpts=N/SR/TB,afade=t=out:st=7.6:d=1.55[E];\
[A][B]acrossfade=d=0.02[1];[1][C]acrossfade=d=0.02[2];[2][D]acrossfade=d=0.05[3];[3][E]acrossfade=d=0.05,highpass=f=70,volume=2.2,alimiter=limit=0.9" -c:a aac -b:a 96k $O/guitarra.m4a
# Children far away in a garden, without the hum of the place.
ffmpeg -v error -y -ss 39 -t 34 -i $S/1003.ogg -af "highpass=f=420,highpass=f=420,lowpass=f=6500,afftdn=nr=18:nf=-38,volume=3dB,alimiter=limit=0.8" -ac 1 -ar 32000 -c:a aac -b:a 64k $O/chicos.m4a
ffmpeg -v error -y -ss 0.05 -t 3.9 -i $S/1660.ogg -af "highpass=f=250,afade=t=in:d=0.03,afade=t=out:st=3.3:d=0.6" -ac 1 -ar 32000 -c:a aac -b:a 64k $O/risa.m4a
