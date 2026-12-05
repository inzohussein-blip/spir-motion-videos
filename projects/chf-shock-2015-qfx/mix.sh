#!/usr/bin/env bash
# VO (offset 0.5s) + music ducked under VO + SFX, normalized to -14 LUFS, muxed with the frames.
set -euo pipefail
cd "$(dirname "$0")"
ffmpeg -v error -y \
  -i ../chf-shock-2015/audio/vo.mp3 -i ../chf-shock-2015/audio/music.wav -i ../chf-shock-2015/audio/sfx.wav \
  -filter_complex "\
[0:a]aresample=44100,adelay=500|500,apad,atrim=0:45,asplit=2[vo][key];\
[1:a]volume=0.5[mu];\
[mu][key]sidechaincompress=threshold=0.03:ratio=6:attack=20:release=350[duck];\
[2:a]volume=0.8[fx];\
[vo][duck][fx]amix=inputs=3:normalize=0,loudnorm=I=-14:TP=-1.5:LRA=11[out]" \
  -map "[out]" -ar 44100 -ac 2 build/mix.wav
ffmpeg -v error -y -framerate 30 -i build/frames/f%05d.jpg -i build/mix.wav \
  -c:v libx264 -preset slow -crf 18 -pix_fmt yuv420p -c:a aac -b:a 192k -ar 44100 -shortest -movflags +faststart \
  ../../videos/chf-shock-2015-qfx.mp4
echo done
