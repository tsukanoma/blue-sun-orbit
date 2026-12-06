#!/usr/bin/env bash
set -e

REPO_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
DEST_DIR="$HOME/.config/quickshell/orbit-corona"
ORBIT_SRC="$HOME/.local/share/orbit"

if [ ! -d "$ORBIT_SRC/Orbit" ]; then
    echo "Orbit Launcher modules not found in $ORBIT_SRC/Orbit"
    echo "Please install Orbit Launcher first."
    exit 1
fi

mkdir -p "$DEST_DIR" "$HOME/.config/orbit/planets"
cp -r "$ORBIT_SRC"/* "$DEST_DIR/"
cp "$REPO_DIR/orbit-corona/corona.frag" "$DEST_DIR/Orbit/"
cp "$REPO_DIR/orbit-corona/corona.frag.qsb" "$DEST_DIR/Orbit/"
cp "$REPO_DIR/orbit-corona/corona.frag.qsb" "$DEST_DIR/"
cp "$REPO_DIR/orbit-corona/blue_sun_sphere.frag" "$DEST_DIR/Orbit/"
cp "$REPO_DIR/orbit-corona/blue_sun_sphere.frag.qsb" "$DEST_DIR/Orbit/"
cp "$REPO_DIR/orbit-corona/search_glow.frag" "$DEST_DIR/Orbit/"
cp "$REPO_DIR/orbit-corona/search_glow.frag.qsb" "$DEST_DIR/Orbit/"
cp -n "$REPO_DIR/orbit.conf" "$HOME/.config/orbit/orbit.conf" 2>/dev/null || true
cp -r "$REPO_DIR/planets/"* "$HOME/.config/orbit/planets/" 2>/dev/null || true

printf "%s\n" ' \
import os
'
"p_sphere = os.path.expanduser(\"~/.config/quickshell/orbit-corona/Orbit/OrbitSphere.qml\")" ' \
code = open(p_sphere, encoding="utf-8").read()
'
"target = \"    // The planet: back-hemisphere icons (z < 0) stack behind it, front ones in front\n    Item {\n        z: 0\n        x: root.cx - root.orbitR\n        y: root.cy - root.orbitR\n        width: root.orbitR * 2\n        height: root.orbitR * 2\n\"" ' \
shaders = target + """        ShaderEffect {
'
"            id: coronaEffect" ' \
            visible: !root.softwareRender && root.config.resolvedPlanet === \"blue_sun\"
'
"            anchors.centerIn: parent" ' \
            width: parent.width * 1.09
'
"            height: parent.height * 1.09" ' \
            fragmentShader: Qt.resolvedUrl(\"corona.frag.qsb\")
'
"            property real time: 0" ' \
            NumberAnimation on time {
'
"                running: coronaEffect.visible && root.active" ' \
                from: 0; to: 6283.18; duration: 450000; loops: Animation.Infinite
'
"            }" ' \
        }
'
"        ShaderEffect {" ' \
            id: blueSunSphere
'
"            visible: !root.softwareRender && root.config.resolvedPlanet === \\"blue_sun\\"" ' \
            anchors.centerIn: parent
'
"            width: parent.width * 0.858" ' \
            height: parent.height * 0.858
'
"            fragmentShader: Qt.resolvedUrl(\\"blue_sun_sphere.frag.qsb\\")" ' \
            property real time: 0
'
"            property real yaw: root.yaw" ' \
            property real pitch: root.pitch
'
"            NumberAnimation on time {" ' \
                running: blueSunSphere.visible && root.active
'
"                from: 0; to: 6283.18; duration: 900000; loops: Animation.Infinite" ' \
            }
'
"        }\n\"\"\"" ' \
if "blueSunSphere" not in code:
'
"    code = code.replace(target, shaders, 1)" ' \
me_idx = code.find("MultiEffect {")
'
"if me_idx != -1:" ' \
    vis_idx = code.find("visible: !root.softwareRender", me_idx)
'
"    if vis_idx != -1 and \"blue_sun\" not in code[vis_idx:code.find(\"\n\", vis_idx)]:" ' \
        end_line = code.find("\n", vis_idx)
'
"        code = code[:end_line] + \" && root.config.resolvedPlanet !== \\"blue_sun\\"\" + code[end_line:]" ' \
code = code.replace("Qt.alpha(root.config.cTile, app.highlighted ? 1 : root.config.tileOpacity)", "\"transparent\"")
'
"code = code.replace(\"border.width: app.highlighted ? 2 : 0\", \"border.width: 0\")" ' \
open(p_sphere, "w", encoding="utf-8").write(code)
'
"p_view = os.path.expanduser(\"~/.config/quickshell/orbit-corona/Orbit/OrbitView.qml\")" ' \
vcode = open(p_view, encoding="utf-8").read()
'
"vtarget = \"    Rectangle {\n        id: searchWrapper\n\n        color: root.config.cSearch\n        radius: height / 2\"" ' \
vrepl = """    Rectangle {
'
"        id: searchWrapper" ' \

'
"        color: root.config.resolvedPlanet === \\"blue_sun\\" ? \\"transparent\\" : root.config.cSearch" ' \
        radius: height / 2
'
"" ' \
        ShaderEffect {
'
"            id: searchGlowEffect" ' \
            visible: root.config.resolvedPlanet === \"blue_sun\"
'
"            anchors.fill: parent" ' \
            fragmentShader: Qt.resolvedUrl(\"search_glow.frag.qsb\")
'
"            property real time: 0" ' \
            property real boxW: parent.width
'
"            property real boxH: parent.height" ' \
            property real typing: search.text.length > 0 ? 1.0 : 0.0
'
"            Behavior on typing { NumberAnimation { duration: 220 } }" ' \
            NumberAnimation on time {
'
"                running: searchGlowEffect.visible && root.visible" ' \
                from: 0; to: 6283.18; duration: 450000; loops: Animation.Infinite
'
"            }" ' \
        }"""
'
"if \"searchGlowEffect\" not in vcode and vtarget in vcode:" ' \
    vcode = vcode.replace(vtarget, vrepl, 1)
'
"    open(p_view, \"w\", encoding=\"utf-8\").write(vcode)" | python3

echo "Blue Sun 3D shader, corona, and search glow installed successfully!"
