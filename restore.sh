#!/usr/bin/env bash
set -e
DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ORBIT_SRC="$HOME/.local/share/orbit/Orbit"
if [ ! -d "$ORBIT_SRC" ]; then
    echo "Ошибка: не найден модуль Orbit в $ORBIT_SRC. Сначала установите OrbitLauncher."
    exit 1
fi
mkdir -p "$HOME/.config/orbit/planets" "$HOME/.config/quickshell/orbit-corona" "$HOME/.local/bin"
cp "$DIR/planets/"* "$HOME/.config/orbit/planets/"
rm -rf "$HOME/.config/quickshell/orbit-corona/Orbit"
cp -r "$ORBIT_SRC" "$HOME/.config/quickshell/orbit-corona/Orbit"
cp "$DIR/orbit-corona/"* "$HOME/.config/quickshell/orbit-corona/"
cp "$DIR/orbit-corona/corona.frag.qsb" "$HOME/.config/quickshell/orbit-corona/Orbit/corona.frag.qsb"
sed -i 's/width: root.orbitR \* 2/width: root.orbitR * 2\n        ShaderEffect { id: coronaEffect; visible: !root.softwareRender \&\& root.config.resolvedPlanet === "blue_sun"; anchors.centerIn: parent; width: parent.width * 1.0303; height: parent.height * 1.0303; fragmentShader: Qt.resolvedUrl("corona.frag.qsb"); property real time: 0; NumberAnimation on time { running: coronaEffect.visible \&\& root.active; from: 0; to: 6283.18; duration: 450000; loops: Animation.Infinite } }/' "$HOME/.config/quickshell/orbit-corona/Orbit/OrbitSphere.qml"
sed "s|\$HOME|$HOME|g" "$DIR/orbit.conf" > "$HOME/.config/orbit/orbit.conf"
cp "$DIR/orbit-toggle" "$HOME/.local/bin/orbit-toggle"
chmod +x "$HOME/.local/bin/orbit-toggle"
pkill -9 -f "[q]uickshell -p.*orbit-corona" 2>/dev/null || true
pkill -9 -x "orbit" 2>/dev/null || true
echo "Установка завершена."
