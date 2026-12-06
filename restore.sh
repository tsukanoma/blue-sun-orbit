#!/usr/bin/env bash
set -e
DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
mkdir -p "$HOME/.config/orbit/planets" "$HOME/.config/quickshell/orbit-corona" "$HOME/.local/bin"
cp "$DIR/planets/"* "$HOME/.config/orbit/planets/"
cp "$DIR/orbit-corona/"* "$HOME/.config/quickshell/orbit-corona/"
sed "s|\$HOME|$HOME|g" "$DIR/orbit.conf" > "$HOME/.config/orbit/orbit.conf"
cp "$DIR/orbit-toggle" "$HOME/.local/bin/orbit-toggle"
chmod +x "$HOME/.local/bin/orbit-toggle"
echo "Готово! Привяжите запуск $HOME/.local/bin/orbit-toggle на нужную клавишу (например, Mod+Space) в конфиге Niri/Hyprland."
