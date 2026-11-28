#pragma once

#include <string_view>

namespace papagedon {

enum class ShowMode { Open, Trance, Badman, Dev3pack, Proparty };

constexpr ShowMode ShowModeForTheme(std::string_view id) noexcept {
    return id == "trance" ? ShowMode::Trance
         : id == "badman" ? ShowMode::Badman
         : id == "dev3pack" ? ShowMode::Dev3pack
         : id == "private-proparty" ? ShowMode::Proparty
         : ShowMode::Open;
}

constexpr bool SceneAllowed(ShowMode section, ShowMode scene) noexcept {
    return section == ShowMode::Open || section == scene;
}

// How long auto-shader and AutoDirector hold a visualizer before the next one.
// Drops and beats must not cut earlier. Change this one value to retune the show.
constexpr double kVisualizerHoldSeconds = 20.0;

} // namespace papagedon
