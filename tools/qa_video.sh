#!/usr/bin/env bash
# File gate from CLAUDE.md §4: size, fps, audio track, duration, loudness.
# Usage: tools/qa_video.sh videos/name.mp4 [min_s] [max_s]
set -uo pipefail
f="$1"; min="${2:-0}"; max="${3:-9999}"; ok=1
read -r w h fps < <(ffprobe -v error -select_streams v:0 -show_entries stream=width,height,r_frame_rate -of csv=p=0 "$f" | tr ',' ' ')
dur=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$f")
aud=$(ffprobe -v error -select_streams a -show_entries stream=codec_name -of csv=p=0 "$f")
lufs=$(ffmpeg -nostats -i "$f" -af ebur128 -f null - 2>&1 | awk '/Integrated loudness/{f=1} f&&/I:/{print $2; exit}')
chk(){ if eval "$2"; then echo "PASS  $1"; else echo "FAIL  $1"; ok=0; fi; }
chk "size ${w}x${h} = 1080x1920" '[ "$w" = 1080 ] && [ "$h" = 1920 ]'
chk "fps $fps = 30/1" '[ "$fps" = "30/1" ]'
chk "audio track: ${aud:-none}" '[ -n "$aud" ]'
chk "duration ${dur}s in [$min, $max]" 'awk -v d="$dur" -v a="$min" -v b="$max" "BEGIN{exit !(d>=a && d<=b)}"'
chk "loudness ${lufs} LUFS ≈ -14 (±1)" 'awk -v l="$lufs" "BEGIN{exit !(l>=-15 && l<=-13)}"'
[ $ok = 1 ] && echo "ALL PASS" || { echo "GATE FAILED"; exit 1; }
