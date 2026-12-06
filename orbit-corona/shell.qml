import QtQuick
import Quickshell
import "Orbit"
ShellRoot { OrbitWindow { ipcTarget: "orbit"; config.source: Quickshell.env("HOME") + "/.config/orbit/orbit.conf" } }
