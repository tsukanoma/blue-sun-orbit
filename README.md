

https://github.com/user-attachments/assets/4be7c480-3283-4dae-985d-678738483256


# 🌌 Blue Sun for Orbit Launcher

A custom blue star theme with live animated GLSL rays for **[Orbit Launcher](https://github.com/SunqdXX/OrbitLauncher)**.

## 📦 Dependencies & Base Setup (Arch Linux)

1. **Install required system packages:**
   ```bash
   sudo pacman -S --needed base-devel cmake git qt6-base qt6-declarative qt6-svg qt6-wayland layer-shell-qt quickshell assimp qt6-quick3d qt6-shadertools qt6-5compat
   ```

2. **Install Orbit Launcher:**
   ```bash
   git clone https://github.com/SunqdXX/OrbitLauncher
   cd OrbitLauncher
   ./install.sh
   ```

## 🚀 Theme Installation

1. **Clone this repository and run the setup script:**
   ```bash
   git clone https://github.com/tsukanoma/blue-sun-orbit
   cd blue-sun-orbit
   ./restore.sh
   ```

2. **Update your compositor config:**
   Replace your current launcher keybind command with:
   ```text
   ~/.local/bin/orbit-toggle
   ```

## 💡 Note
> The animated rays are enabled automatically when `planet = blue_sun` is set in `~/.config/orbit/orbit.conf`. For other planets, the launcher opens in standard mode.


## Переключение планет

Команда `orbit-planet` предназначена для смены планет.
