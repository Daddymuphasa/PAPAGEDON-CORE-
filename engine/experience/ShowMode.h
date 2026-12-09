#pragma once

#include <string_view>

namespace papagedon {

enum class ShowMode { Open, Trance, Badman, Dev3pack, Proparty, General, General3D };

constexpr ShowMode ShowModeForTheme(std::string_view id) noexcept {
    return id == "trance" ? ShowMode::Trance
         : id == "badman" ? ShowMode::Badman
         : id == "dev3pack" ? ShowMode::Dev3pack
         : id == "private-proparty" ? ShowMode::Proparty
         : id == "general" ? ShowMode::General
         : id == "3d-general" ? ShowMode::General3D
         : ShowMode::Open;
}

constexpr bool SceneAllowed(ShowMode section, ShowMode scene) noexcept {
    if (section == ShowMode::Open) return true;
    // GENERAL plays every pack that is not locked to a branded section.
    if (section == ShowMode::General) return scene == ShowMode::Open;
    return section == scene;
}

// How long auto-shader and AutoDirector hold a visualizer before the next one.
// Drops and beats must not cut earlier. Change this one value to retune the show.
constexpr double kVisualizerHoldSeconds = 20.0;

} // namespace papagedon
