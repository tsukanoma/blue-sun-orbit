import QtQuick
import QtQuick3D
import "deathstar_model"

View3D {
    id: view
    property real yaw: 0
    property real pitch: 0
    property real modelScale: 2.85
    property bool active: true
    property bool hitCluster: false
    property vector2d targetScreenPos: Qt.vector2d(0, 0)
    readonly property real exact3DBeamLen: {
        if (!dsModel.laserOriginNode || !dsModel.laserTipNode) return 52.0;
        var p0 = view.mapFrom3DScene(dsModel.laserOriginNode.scenePosition);
        var p1 = view.mapFrom3DScene(dsModel.laserTipNode.scenePosition);
        var pxPer175 = Math.hypot(p1.x - p0.x, p1.y - p0.y);
        var pxToIcon = Math.hypot(targetScreenPos.x - p0.x, targetScreenPos.y - p0.y);
        return pxPer175 > 1.0 ? Math.max(12.0, (pxToIcon / pxPer175) * 175.0) : 52.0;
    }
    property real subBeamGrow: 0
    property real coreGlow: 0
    property real mainBeamPower: 0
    property real uTime: 0
    property vector2d hitPoint2D: Qt.vector2d(width * 0.35, height * 0.35)
    function updateHitPoint() {
        if (!dsModel.laserOriginNode || !dsModel.laserTipNode) return;
        var o3 = dsModel.laserOriginNode.scenePosition;
        var t3 = dsModel.laserTipNode.scenePosition;
        var p0 = view.mapFrom3DScene(o3);
        var p1 = view.mapFrom3DScene(t3);
        var dx = p1.x - p0.x;
        var dy = p1.y - p0.y;
        var len = Math.hypot(dx, dy);
        if (len > 5.0) {
            var dist = len * 0.72;
            hitPoint2D = Qt.vector2d(p0.x + (dx / len) * dist, p0.y + (dy / len) * dist);
        }
    }
    Timer {
        interval: 60
        running: view.active
        repeat: true
        onTriggered: view.updateHitPoint()
    }
    NumberAnimation on uTime { running: view.active; from: 0; to: 1000; duration: 1000000; loops: Animation.Infinite }

    environment: SceneEnvironment {
        backgroundMode: SceneEnvironment.Transparent
        depthTestEnabled: true
        depthPrePassEnabled: true
        antialiasingMode: SceneEnvironment.MSAA
        antialiasingQuality: SceneEnvironment.High
    }

    PerspectiveCamera {
        id: cam
        position: Qt.vector3d(0, 0, 930)
        clipNear: 1
        clipFar: 2000
    }

    DirectionalLight {
        eulerRotation.x: -22
        eulerRotation.y: -52
        brightness: 2.35
        color: "#f2f6ff"
    }

    DirectionalLight {
        eulerRotation.x: 32
        eulerRotation.y: 145
        brightness: 0.16
        color: "#4a6b8c"
    }

    SequentialAnimation {
        running: view.active
        PauseAnimation { duration: 1800 }
        NumberAnimation { target: view; property: "subBeamGrow"; from: 0; to: 1.0; duration: 1100; easing.type: Easing.InOutQuad }
        NumberAnimation { target: view; property: "coreGlow"; from: 0; to: 1.0; duration: 420; easing.type: Easing.OutQuad }
        PauseAnimation { duration: 450 }
        NumberAnimation { target: view; property: "mainBeamPower"; from: 0; to: 1.0; duration: 360; easing.type: Easing.OutExpo }
        PauseAnimation { duration: 950 }
        ParallelAnimation {
            NumberAnimation { target: view; property: "mainBeamPower"; to: 0; duration: 1100; easing.type: Easing.OutQuad }
            NumberAnimation { target: view; property: "coreGlow"; to: 0; duration: 1100; easing.type: Easing.OutQuad }
            NumberAnimation { target: view; property: "subBeamGrow"; to: 0; duration: 1100; easing.type: Easing.OutQuad }
        }
        SequentialAnimation {
            loops: Animation.Infinite
            PauseAnimation { duration: 15000 }
            NumberAnimation { target: view; property: "subBeamGrow"; from: 0; to: 1.0; duration: 1400; easing.type: Easing.InOutQuad }
            NumberAnimation { target: view; property: "coreGlow"; from: 0; to: 1.0; duration: 550; easing.type: Easing.OutQuad }
            PauseAnimation { duration: 650 }
            NumberAnimation { target: view; property: "mainBeamPower"; from: 0; to: 1.0; duration: 420; easing.type: Easing.OutExpo }
            PauseAnimation { duration: 1100 }
            ParallelAnimation {
                NumberAnimation { target: view; property: "mainBeamPower"; to: 0; duration: 1200; easing.type: Easing.OutQuad }
                NumberAnimation { target: view; property: "coreGlow"; to: 0; duration: 1200; easing.type: Easing.OutQuad }
                NumberAnimation { target: view; property: "subBeamGrow"; to: 0; duration: 1200; easing.type: Easing.OutQuad }
            }
        }
    }

    Node {
        id: stationHolder
        eulerRotation.x: (view.pitch * 180 / Math.PI) + 10
        eulerRotation.y: (view.yaw * 180 / Math.PI) - 25
        eulerRotation.z: -8

        Death_star___star_wars {
            id: dsModel
            subBeamGrow: view.subBeamGrow
            coreGlow: view.coreGlow
            mainBeamPower: view.mainBeamPower
            hitCluster: view.hitCluster
            exactBeamLen: view.exact3DBeamLen
            uTime: view.uTime
            scale: Qt.vector3d(view.modelScale, view.modelScale, view.modelScale)
        }

    }
}
