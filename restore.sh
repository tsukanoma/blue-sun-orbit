#!/usr/bin/env bash
set -euo pipefail

REPO_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

mkdir -p ~/.config/quickshell/orbit-corona ~/.config/orbit/planets ~/.local/bin

cp -rf "$REPO_DIR/orbit-corona/"* ~/.config/quickshell/orbit-corona/
cp -f "$REPO_DIR/planets/blue_sun.png" ~/.config/orbit/planets/
cp -f "$REPO_DIR/orbit.conf" ~/.config/orbit/orbit.conf
cp -f "$REPO_DIR/orbit-toggle" ~/.local/bin/orbit-toggle
chmod +x ~/.local/bin/orbit-toggle

pkill -9 -f "[q]uickshell -p.*orbit-corona" 2>/dev/null || true
sleep 0.2
nohup quickshell -p ~/.config/quickshell/orbit-corona >/dev/null 2>&1 &

echo "Установка завершена."

cp -f "$(dirname "$(readlink -f "$0")")/orbit-planet" ~/.local/bin/orbit-planet && chmod +x ~/.local/bin/orbit-planet

rm -rf ~/.config/orbit/planets && mkdir -p ~/.config/orbit && cp -rf "$(dirname "$(readlink -f "$0")")/planets" ~/.config/orbit/planets
