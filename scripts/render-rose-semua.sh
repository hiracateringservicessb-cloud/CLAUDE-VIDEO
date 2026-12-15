#!/usr/bin/env bash
# Render the combined "all packages" cuts of Pakej Rose (1080x1920, 30 fps):
#   out/rose-premium-semua-pakej.mp4  — 22 s visual + music (RosePremium-semua)
#   out/rose-host-semua-pakej.mp4     — ±38 s presenter + voice (RoseHost-semua)
# Usage: bash scripts/render-rose-semua.sh [premium|host]
set -euo pipefail
cd "$(dirname "$0")/../remotion"
mkdir -p out
WHICH="${1:-both}"
OPTS=(--codec=h264 --crf=16 --pixel-format=yuv420p --audio-codec=aac --audio-bitrate=192k --log=error)
if [ "$WHICH" != "host" ]; then
  npx remotion render RosePremium-semua out/rose-premium-semua-pakej.mp4 "${OPTS[@]}"
  echo "✓ out/rose-premium-semua-pakej.mp4"
fi
if [ "$WHICH" != "premium" ]; then
  npx remotion render RoseHost-semua out/rose-host-semua-pakej.mp4 "${OPTS[@]}"
  echo "✓ out/rose-host-semua-pakej.mp4"
fi
