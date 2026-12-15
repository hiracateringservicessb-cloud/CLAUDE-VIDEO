#!/usr/bin/env bash
# Render the three Pakej Rose premium variants (1080x1920, 30 fps, 15 s).
# Usage: bash scripts/render-rose.sh [300 500 1000]
set -euo pipefail
cd "$(dirname "$0")/../remotion"
if [ $# -gt 0 ]; then VARIANTS=("$@"); else VARIANTS=(300 500 1000); fi
mkdir -p out
for p in "${VARIANTS[@]}"; do
  [ "$p" = "500" ] && echo "⚠️  500 pax: harga perlu SEMAK SEMULA dengan rujukan asal sebelum dimuat naik."
  npx remotion render RosePremium "out/rose-premium-${p}pax.mp4" \
    --props="{\"paxVariant\":\"${p}\"}" \
    --codec=h264 --crf=16 --pixel-format=yuv420p --log=error
  echo "✓ out/rose-premium-${p}pax.mp4"
done
