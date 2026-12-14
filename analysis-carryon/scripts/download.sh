#!/bin/bash
# Muat turun kelima-lima slaid karusel pin 638174209743200938 ke ./ref
# (yt-dlp tidak menyokong pin karusel; URL diambil terus dari HTML pin).
set -e
mkdir -p ref && cd ref
curl -s -A 'Mozilla/5.0' 'https://www.pinterest.com/pin/638174209743200938/' -o page.html
curl -s -o s1.mp4 https://v1.pinimg.com/videos/iht/expMp4/a8/b6/9a/a8b69af284ccc8f093943919bf10f762_720w.mp4
curl -s -o s2.jpg https://i.pinimg.com/originals/28/c3/50/28c350d9bb6217ee0ef92e8976682ea4.jpg
curl -s -o s3.jpg https://i.pinimg.com/originals/fe/67/d2/fe67d250f497533eb845f5f9872e896c.jpg
curl -s -o s4.mp4 https://v1.pinimg.com/videos/iht/expMp4/73/2e/3e/732e3e11684f75e8b530e8286c63ca0d_720w.mp4
curl -s -o s5.mp4 https://v1.pinimg.com/videos/iht/expMp4/68/39/47/683947ebcb6ca7682d4c0b6f9404edd9_720w.mp4
for v in s1 s4 s5; do mkdir -p $v && ffmpeg -v error -i $v.mp4 -vsync 0 $v/f%03d.png; done
echo "siap: ref/s1 ref/s4 ref/s5 (frame PNG), ref/s2.jpg ref/s3.jpg"
