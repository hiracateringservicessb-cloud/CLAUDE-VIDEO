#!/bin/bash
# cmp.sh <refdir> <minedir> <frames...> -> side-by-side sheet
ref=$1; mine=$2; out=$3; shift 3
args=(); filt=""; i=0
for f in "$@"; do
  r=$(printf "%s/f%03d.png" $ref $((f+1))); m=$(printf "%s/f%03d.png" $mine $f)
  args+=(-i $r -i $m)
  filt+="[$((2*i))]scale=240:320,drawtext=text='ref $f':x=4:y=4:fontsize=14:fontcolor=white[a$i];[$((2*i+1))]scale=240:320,drawtext=text='mine $f':x=4:y=4:fontsize=14:fontcolor=yellow[b$i];[a$i][b$i]vstack[c$i];"
  i=$((i+1))
done
ins=""; for ((k=0;k<i;k++)); do ins+="[c$k]"; done
ffmpeg -v error -y "${args[@]}" -filter_complex "${filt}${ins}hstack=inputs=$i" $out
