#include "Renderer.h"

#include "backends/OpenGLRenderer.h"

namespace papagedon {

Renderer::Renderer()
    : backend_{std::make_unique<OpenGLRenderer>()} {}

Renderer::~Renderer() {
    Shutdown();
}

void Renderer::Configure(bool fullscreen, bool vsync) {
    if (backend_ != nullptr) {
        backend_->Configure(fullscreen, vsync);
    }
}

void Renderer::SetMasterControls(float brightness, float glow, float exposure) {
    if (backend_ != nullptr) {
        backend_->SetMasterControls(brightness, glow, exposure);
    }
}

void Renderer::SetDemoMode(bool enabled) {
    if (backend_ != nullptr) {
        backend_->SetDemoMode(enabled);
    }
}

void Renderer::SetDebugOverlay(bool visible) {
    if (backend_ != nullptr) {
        backend_->SetDebugOverlay(visible);
    }
}

void Renderer::PresentSplash(const std::string& status, float progress) {
    if (backend_ != nullptr) {
        backend_->PresentSplash(status, progress);
    }
}

const char* Renderer::BackendName() const noexcept {
    return backend_ != nullptr ? backend_->BackendName() : "None";
}

bool Renderer::Initialize() {
    return backend_ != nullptr && backend_->Initialize();
}

void Renderer::BeginFrame() {
    if (backend_ != nullptr) {
        backend_->BeginFrame();
    }
}

void Renderer::Render(
    const SceneState&     state,
    const DebugState&     debugState,
    const audio::ExperienceSignals& signals,
    const ExperiencePreset& preset,
    const visual::Theme& theme) {

    if (backend_ != nullptr) {
        backend_->Render(state, debugState, signals, preset, theme);
    }
}

bool Renderer::EndFrame() {
    return backend_ != nullptr && backend_->EndFrame();
}

int Renderer::ConsumeThemeRequest() noexcept {
    return backend_ != nullptr ? backend_->ConsumeThemeRequest() : -1;
}

bool Renderer::ConsumeTranceRequest() noexcept {
    return backend_ != nullptr && backend_->ConsumeTranceRequest();
}

bool Renderer::ConsumeBadmanRequest() noexcept {
    return backend_ != nullptr && backend_->ConsumeBadmanRequest();
}

bool Renderer::ConsumeGeneralEnter() noexcept {
    return backend_ != nullptr && backend_->ConsumeGeneralEnter();
}

bool Renderer::ConsumeGeneralExit() noexcept {
    return backend_ != nullptr && backend_->ConsumeGeneralExit();
}

bool Renderer::ConsumeGeneral3DEnter() noexcept {
    return backend_ != nullptr && backend_->ConsumeGeneral3DEnter();
}

bool Renderer::ConsumeGeneral3DExit() noexcept {
    return backend_ != nullptr && backend_->ConsumeGeneral3DExit();
}

bool Renderer::ConsumeDev3packRequest() noexcept {
    return backend_ != nullptr && backend_->ConsumeDev3packRequest();
}

bool Renderer::ConsumePropartyEnter() noexcept {
    return backend_ != nullptr && backend_->ConsumePropartyEnter();
}

bool Renderer::ConsumePropartyExit() noexcept {
    return backend_ != nullptr && backend_->ConsumePropartyExit();
}

bool Renderer::ConsumeMemoryPresetRequest() noexcept {
    return backend_ != nullptr && backend_->ConsumeMemoryPresetRequest();
}

bool Renderer::ConsumeInputSwitchRequest() noexcept {
    return backend_ != nullptr && backend_->ConsumeInputSwitchRequest();
}

bool Renderer::ConsumePlayPauseToggle() noexcept {
    return backend_ != nullptr && backend_->ConsumePlayPauseToggle();
}

bool Renderer::ConsumeReloadRequest() noexcept {
    return backend_ != nullptr && backend_->ConsumeReloadRequest();
}

bool Renderer::ConsumeAutoToggle() noexcept {
    return backend_ != nullptr && backend_->ConsumeAutoToggle();
}

std::string Renderer::ConsumeDroppedFile() noexcept {
    return backend_ != nullptr ? backend_->ConsumeDroppedFile() : std::string{};
}

void Renderer::Shutdown() noexcept {
    if (backend_ != nullptr) {
        backend_->Shutdown();
    }
}

} // namespace papagedon
