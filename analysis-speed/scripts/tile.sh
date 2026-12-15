#!/bin/bash
# tile.sh <video> <start_s> <nframes> <out.jpg> [w] [cols] [crop]
v=$1; s=$2; n=$3; o=$4; w=${5:-384}; c=${6:-6}; crop=${7:-}
r=$(( (n + c - 1) / c ))
vf="${crop:+$crop,}scale=$w:-2,drawtext=text='%{eif\:n+$(python3 -c "print(round($s*24000/1001))")\:d}':x=3:y=3:fontsize=16:fontcolor=yellow:box=1:boxcolor=black@0.7,tile=${c}x${r}"
ffmpeg -v error -y -ss $s -i "$v" -vf "select='lt(n\,$n)',$vf" -frames:v 1 -q:v 3 "$o"
