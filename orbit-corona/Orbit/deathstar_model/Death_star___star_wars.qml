import QtQuick
import QtQuick3D

Node {
    id: root
    readonly property alias laserOriginNode: autoLaser
    readonly property alias laserTipNode: beamTipMarker
        property real uTime: 0
    property real subBeamGrow: 0
    property real coreGlow: 0
    property real mainBeamPower: 0
    property bool hitCluster: false
    property real exactBeamLen: 52.0
    readonly property real beamLen: hitCluster ? exactBeamLen : 720.0
    objectName: "Root"

    // Resources
    property url textureData: "maps/textureData.png"
    property url textureData25: "maps/textureData25.png"
    property url textureData23: "maps/textureData23.png"
    property url textureData21: "maps/textureData21.jpg"
    property url textureData13: "maps/textureData13.png"
    property url textureData11: "maps/textureData11.png"
    property url textureData9: "maps/textureData9.jpg"
    Texture {
        id: _2_texture
        generateMipmaps: true
        mipFilter: Texture.Linear
        source: root.textureData13
    }
    Texture {
        id: _1_texture
        generateMipmaps: true
        mipFilter: Texture.Linear
        source: root.textureData11
    }
    Texture {
        id: _3_texture
        generateMipmaps: true
        mipFilter: Texture.Linear
        source: root.textureData
    }
    Texture {
        id: _4_texture
        generateMipmaps: true
        mipFilter: Texture.Linear
        source: root.textureData21
    }
    Texture {
        id: _5_texture
        generateMipmaps: true
        mipFilter: Texture.Linear
        source: root.textureData23
    }
    Texture {
        id: _0_texture
        generateMipmaps: true
        mipFilter: Texture.Linear
        source: root.textureData9
    }
    Texture {
        id: _6_texture
        generateMipmaps: true
        mipFilter: Texture.Linear
        source: root.textureData25
    }
    PrincipledMaterial {
        id: material_1_material
        objectName: "material_1"
        baseColorMap: _4_texture
        metalnessMap: _5_texture
        roughnessMap: _5_texture
        metalness: 1
        roughness: 1
        normalMap: _6_texture
        normalStrength: 2.2
        occlusionMap: _5_texture
        occlusionAmount: 1.0
        cullMode: PrincipledMaterial.NoCulling
        alphaMode: PrincipledMaterial.Opaque
    }
    PrincipledMaterial {
        id: material_material
        objectName: "material"
        baseColorMap: _0_texture
        metalnessMap: _1_texture
        roughnessMap: _1_texture
        metalness: 1
        roughness: 1
        normalMap: _2_texture
        normalStrength: 2.2
        occlusionMap: _1_texture
        occlusionAmount: 1.0
        emissiveMap: _3_texture
        emissiveFactor: Qt.vector3d(1.15, 1.25, 1.45)
        cullMode: PrincipledMaterial.NoCulling
        alphaMode: PrincipledMaterial.Opaque
    }

    // Nodes:
    Node {
        id: sketchfab_model
        objectName: "Sketchfab_model"
        rotation: Qt.quaternion(0.707107, -0.707107, 0, 0)
        Node {
            id: node9fb606eea19e48a5820249806d88aaa0_fbx
            objectName: "9fb606eea19e48a5820249806d88aaa0.fbx"
            rotation: Qt.quaternion(0.707107, 0.707107, 0, 0)
            Node {
                id: rootNode
                objectName: "RootNode"
                Node {
                    id: deathStar001
                    objectName: "DeathStar001"
                    rotation: Qt.quaternion(0.707107, -0.707107, 0, 0)
                    Model {
                        id: deathStar001_1_0
                        objectName: "DeathStar001_1_0"
                        source: "meshes/deathStar001_1_0_mesh.mesh"
                        materials: [
                            material_material
                        ]
                    }
                }
                Node {
                    id: deathStar_misa001
                    objectName: "DeathStar_misa001"
                    rotation: Qt.quaternion(0.707107, -0.707107, 0, 0)
                    Model {
                        id: deathStar_misa001_2_0
                        objectName: "DeathStar_misa001_2_0"
                        source: "meshes/deathStar_misa001_2_0_mesh.mesh"
                        materials: [
                            material_1_material
                        ]
                    }
                }                Node {
                    id: autoLaser
                    visible: true
                    readonly property vector3d pMin: deathStar_misa001.mapPositionToNode(rootNode, deathStar_misa001_2_0.bounds.minimum)
                    readonly property vector3d pMax: deathStar_misa001.mapPositionToNode(rootNode, deathStar_misa001_2_0.bounds.maximum)
                    readonly property vector3d dishCenter: pMin.plus(pMax).times(0.5)
                    readonly property vector3d shootDir: dishCenter.normalized()
                    position: dishCenter.plus(shootDir.times(2.0))
                    rotation: Quaternion.lookAt(Qt.vector3d(0,0,0), shootDir.times(-1), Qt.vector3d(0,1,0))
                    CustomMaterial {
                        id: subBeamMat
                        shadingMode: CustomMaterial.Unshaded
                        sourceBlend: CustomMaterial.SrcAlpha
                        destinationBlend: CustomMaterial.One
                        cullMode: Material.NoCulling
                        depthDrawMode: Material.NeverDepthDraw
                        property real uTime: root.uTime
                        property real uIntensity: 1.45
                        property real uAlpha: 0.94
                        vertexShader: "superlaser_beam.vert"
                        fragmentShader: "superlaser_beam.frag"
                    }
                    CustomMaterial {
                        id: mainBeamMat
                        shadingMode: CustomMaterial.Unshaded
                        sourceBlend: CustomMaterial.SrcAlpha
                        destinationBlend: CustomMaterial.One
                        cullMode: Material.NoCulling
                        depthDrawMode: Material.NeverDepthDraw
                        property real uTime: root.uTime
                        property real uIntensity: 1.95
                        property real uAlpha: 0.98
                        vertexShader: "superlaser_beam.vert"
                        fragmentShader: "superlaser_beam.frag"
                    }
                    Node {
                        eulerRotation.x: 180
                        Node { id: beamTipMarker; position: Qt.vector3d(0, 175, 0) }
                        PointLight {
                            visible: (root.subBeamGrow > 0 || root.coreGlow > 0 || root.mainBeamPower > 0)
                            position: Qt.vector3d(0, 9.0, 0)
                            color: "#22ff66"
                            brightness: (root.subBeamGrow * 14.0 + root.coreGlow * 26.0 + root.mainBeamPower * 30.0)
                            quadraticFade: 0.0010
                        }
                        Repeater3D {
                            model: 4
                            Node {
                                required property int index
                                eulerRotation.y: index * 90 + 45
                                Node {
                                    position: Qt.vector3d(18.20, -6.85, 0)
                                    eulerRotation.z: 48.95
                                    Model {
                                        visible: root.subBeamGrow > 0
                                        source: "#Cylinder"
                                        position: Qt.vector3d(0, 12.07 * root.subBeamGrow, 0)
                                        scale: Qt.vector3d(0.0085 * root.subBeamGrow, 0.2413 * root.subBeamGrow, 0.0085 * root.subBeamGrow)
                                        materials: [ subBeamMat ]
                                    }
                                    Repeater3D {
                                        model: 4
                                        Model {
                                            required property int index
                                            source: "#Cylinder"
                                            property real tPos: ((root.uTime * 3.8 + index * 0.25) % 1.0)
                                            visible: root.subBeamGrow > 0.35 && tPos <= root.subBeamGrow
                                            position: Qt.vector3d(0, 24.13 * tPos, 0)
                                            scale: Qt.vector3d(0.0165, 0.0035, 0.0165)
                                            materials: [ mainBeamMat ]
                                        }
                                    }
                                }
                            }
                        }
                        Model {
                            visible: root.coreGlow > 0
                            source: "#Sphere"
                            position: Qt.vector3d(0, 9.0, 0)
                            property real sc: root.coreGlow * 0.019
                            scale: Qt.vector3d(sc, sc, sc)
                            materials: [ mainBeamMat ]
                        }
                        Model {
                            visible: root.mainBeamPower > 0
                            source: "#Cylinder"
                            position: Qt.vector3d(0, 9.0 + (root.beamLen * 0.5) * root.mainBeamPower, 0)
                            scale: Qt.vector3d(0.015 * root.mainBeamPower, (root.beamLen / 100.0) * root.mainBeamPower, 0.015 * root.mainBeamPower)
                            materials: [ mainBeamMat ]
                        }
                        Model {
                            visible: root.mainBeamPower > 0
                            source: "#Cylinder"
                            position: Qt.vector3d(0, 9.0 + (root.beamLen * 0.5) * root.mainBeamPower, 0)
                            scale: Qt.vector3d(0.036 * root.mainBeamPower, (root.beamLen / 100.0) * root.mainBeamPower, 0.036 * root.mainBeamPower)
                            materials: [ subBeamMat ]
                        }
                        Repeater3D {
                            model: 14
                            Model {
                                required property int index
                                source: "#Cylinder"
                                property real mPos: ((root.uTime * 2.6 + index / 14.0) % 1.0)
                                visible: root.mainBeamPower > 0.1 && mPos <= root.mainBeamPower
                                position: Qt.vector3d(0, 9.0 + root.beamLen * mPos, 0)
                                scale: Qt.vector3d(0.048 * root.mainBeamPower, 0.007 * root.mainBeamPower, 0.048 * root.mainBeamPower)
                                materials: [ mainBeamMat ]
                            }
                        }
                    }
                }
            }
        }
    }

    // Animations:
}
