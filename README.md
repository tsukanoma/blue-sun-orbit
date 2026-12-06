

https://github.com/user-attachments/assets/7cc407c8-8536-4f23-8537-64667fe1cf68



# Blue Sun for Orbit Launcher

A custom blue star theme with live animated GLSL rays for **Orbit Launcher**.

## Dependencies & Installation (Arch Linux)

1. Install required system packages:

```bash
sudo pacman -S --needed base-devel cmake git qt6-base qt6-declarative qt6-svg qt6-wayland layer-shell-qt quickshell assimp qt6-quick3d qt6-shadertools qt6-5compat

git clone https://github.com/SunqdXX/OrbitLauncher
cd OrbitLauncher
./install.sh


## Installation

1. Clone the repository and run the installer:
```bash
git clone https://github.com/tsukanoma/blue-sun-orbit
cd blue-sun-orbit
./restore.sh
```

2. Replace your launcher command in your compositor configuration with `~/.local/bin/orbit-toggle`.

## Note
The animated rays are enabled automatically when `planet = blue_sun` is set in `~/.config/orbit/orbit.conf`. For other planets, the launcher opens in standard mode.
