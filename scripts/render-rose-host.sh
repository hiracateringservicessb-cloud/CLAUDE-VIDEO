#!/usr/bin/env bash
# Render the 30 s presenter versions of Pakej Rose (1080x1920, 30 fps).
# Before rendering: voice files in remotion/public/rose/voice/rose-host-<pax>.mp3,
# then   python3 scripts/align-voice.py && python3 scripts/compose-rose-music.py host <pax>
# Usage: bash scripts/render-rose-host.sh [300 500 1000]
set -euo pipefail
cd "$(dirname "$0")/../remotion"
if [ $# -gt 0 ]; then VARIANTS=("$@"); else VARIANTS=(300 500 1000); fi
mkdir -p out
for p in "${VARIANTS[@]}"; do
  if [ ! -f "public/rose/voice/rose-host-${p}.mp3" ]; then
    echo "⚠️  ${p} pax: belum ada fail suara — render pratonton tanpa suara (masa anggaran)."
  fi
  npx remotion render "RoseHost-${p}pax" "out/rose-host-${p}pax.mp4" \
    --codec=h264 --crf=16 --pixel-format=yuv420p --audio-codec=aac --audio-bitrate=192k --log=error
  echo "✓ out/rose-host-${p}pax.mp4"
done
