import QtQuick
import Quickshell
import Quickshell.Wayland
import Quickshell.Io
PanelWindow {
    id: win
    anchors { top: true; bottom: true; left: true; right: true }
    color: "transparent"
    WlrLayershell.layer: WlrLayer.Overlay
    WlrLayershell.namespace: "orbit-corona"
    WlrLayershell.keyboardFocus: WlrKeyboardFocus.None
    exclusionMode: ExclusionMode.Ignore
    mask: Region {
        item: fullScreenRect
        Region {
            item: orbitHole
            shape: RegionShape.Ellipse
            intersection: Intersection.Subtract
        }
        Region {
            item: searchHole
            intersection: Intersection.Subtract
        }
    }
    Item { id: fullScreenRect; anchors.fill: parent }
    Item {
        id: orbitHole
        anchors.horizontalCenter: parent.horizontalCenter
        anchors.verticalCenter: parent.verticalCenter
        anchors.verticalCenterOffset: -27
        width: 780
        height: 780
    }
    Item {
        id: searchHole
        anchors.horizontalCenter: parent.horizontalCenter
        anchors.verticalCenter: parent.verticalCenter
        anchors.verticalCenterOffset: 385
        width: 560
        height: 80
    }
    MouseArea {
        anchors.fill: parent
        onPressed: {
            coronaShader.opacity = 0
            closeProc.running = true
        }
    }
    Process {
        id: closeProc
        command: ["bash", "-c", "pkill -x orbit; pkill -9 -f \"[q]uickshell -p.*orbit-corona\""]
    }
    ShaderEffect {
        id: coronaShader
        anchors.horizontalCenter: parent.horizontalCenter
        anchors.verticalCenter: parent.verticalCenter
        anchors.verticalCenterOffset: -27
        width: 675
        height: 675
        opacity: 0
        scale: 0.93
        Timer {
            interval: 30
            running: true
            onTriggered: { coronaShader.opacity = 1.0; coronaShader.scale = 1.0 }
        }
        Behavior on opacity { NumberAnimation { duration: 420; easing.type: Easing.OutQuart } }
        Behavior on scale { NumberAnimation { duration: 450; easing.type: Easing.OutQuart } }
        fragmentShader: Qt.resolvedUrl("corona.frag.qsb")
        property real time: 0
        NumberAnimation on time {
            running: true
            from: 0; to: 6283.18; duration: 450000; loops: Animation.Infinite
        }
    }
}
