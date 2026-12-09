#include <papagedon/runtime/Runtime.h>

#include <papagedon/utilities/Logger.h>
#include "../../rendering/DebugState.h"

#include <AudioCapture.h>

#include <span>
#include <algorithm>
#include <cctype>
#include <cstddef>
#include <cstdlib>
#include <iostream>
#include <string>

namespace papagedon::runtime {

namespace {

std::string LowerCopy(std::string text) {
    for (char& ch : text) {
        ch = static_cast<char>(std::tolower(static_cast<unsigned char>(ch)));
    }
    return text;
}

// Lower rank is a better AUX match. 100 means the name is not an input we want.
int AuxCaptureRank(const std::string& name) {
    const std::string n = LowerCopy(name);
    if (n.find("line in") != std::string::npos ||
        n.find("line-in") != std::string::npos ||
        n.find("line input") != std::string::npos) return 0;
    if (n.find("aux") != std::string::npos) return 1;
    if (n.find("line") != std::string::npos) return 2;
    if (n.find("analog") != std::string::npos) return 3;
    if (n.find("stereo mix") != std::string::npos ||
        n.find("what u hear") != std::string::npos ||
        n.find("wave out") != std::string::npos) return 4;
    return 100;
}

const audio::AudioCapture::DeviceInfo* BestAuxInput(
    const std::vector<audio::AudioCapture::DeviceInfo>& devices) {
    const audio::AudioCapture::DeviceInfo* best = nullptr;
    int rank = 100;
    for (const auto& device : devices) {
        if (!device.isCapture) continue;
        const int next = AuxCaptureRank(device.name);
        if (next < rank) {
            rank = next;
            best = &device;
        }
    }
    return rank < 100 ? best : nullptr;
}

} // namespace

Runtime::Runtime(utilities::Logger& logger)
    : logger_{logger} {}

bool Runtime::Initialize(const std::string& audioPath) {
    if (initialized_) {
        return true;
    }

    logger_.INFO("PAPAGEDON engine starting up.");

    // ── Configuration ───────────────────────────────────────────────────────────
    if (const char* const cfgEnv = std::getenv("PAPAGEDON_CONFIG")) {
        configPath_ = cfgEnv;
    }
    if (config_.Load(configPath_)) {
        logger_.INFO("Loaded demo config '" + configPath_ + "'.");
    } else {
        logger_.INFO("No demo config at '" + configPath_ + "' — using defaults.");
    }
    if (std::getenv("PAPAGEDON_VSYNC") != nullptr) {
        config_.vsync = std::getenv("PAPAGEDON_VSYNC")[0] != '0';
    }

    // ── Renderer first, so a splash can show while the rest initializes ──────────
    // Renderer failure (window/context/shader) is the one unrecoverable error for
    // a visualizer; log it clearly and exit cleanly rather than crash.
    renderer_.Configure(config_.fullscreen, config_.vsync);
    if (!renderer_.Initialize()) {
        logger_.ERROR("Renderer initialization failed (window / GL context / shader "
                      "compilation). Cannot continue.");
        return false;
    }
    logger_.INFO("Renderer initialized: " + std::string(renderer_.BackendName()) +
                 ". Shaders compiled.");

    const auto splashStart = std::chrono::steady_clock::now();
    const auto splash = [&](const std::string& message, float progress) {
        logger_.INFO(message);
        renderer_.PresentSplash(message, progress);
    };
    splash("Initializing engine...", 0.15F);

    // ── Scene DNA (non-fatal) ────────────────────────────────────────────────────
    if (!sceneDNA_.Initialize()) {
        logger_.ERROR("Scene DNA failed to initialize — continuing with defaults.");
    } else {
        splash("Scene DNA ready...", 0.30F);
    }

    // ── Themes ───────────────────────────────────────────────────────────────────
    {
        const char* const dirEnv = std::getenv("PAPAGEDON_THEME_DIR");
        const std::string themeDir = (dirEnv != nullptr) ? std::string(dirEnv)
                                                         : std::string("themes");
        if (const std::size_t loaded = themeManager_.LoadThemesFromDirectory(themeDir);
            loaded > 0) {
            logger_.INFO("Loaded " + std::to_string(loaded) + " theme file(s) from '" +
                         themeDir + "'.");
        } else {
            logger_.INFO("No theme files in '" + themeDir + "' — using built-in themes.");
        }
        themeManager_.LoadTheme(
            "engine/rendering/shaders/TranceExperiencePack/trance-theme.json");
        themeManager_.LoadTheme(
            "engine/rendering/shaders/BadmanExperiencePack/badman-theme.json");
    }
    {   // Select the configured theme (PAPAGEDON_THEME overrides the config value).
        std::string themeId = config_.theme;
        if (const char* const themeEnv = std::getenv("PAPAGEDON_THEME")) {
            themeId = themeEnv;
        }
        if (!themeId.empty() && !themeManager_.SetTheme(themeId)) {
            logger_.INFO("Unknown theme id '" + themeId + "' — keeping '" +
                         themeManager_.CurrentTheme().name + "'.");
        }
        splash("Theme: " + themeManager_.CurrentTheme().name, 0.50F);
    }

    // ── Audio source selection ─────────────────────────────────────────────────
    // In fullscreen / demo mode the console is hidden behind the GL window, so
    // the interactive menu would hang the app.  Auto-select from config, but
    // honour PAPAGEDON_AUDIO / PAPAGEDON_CAPTURE_DEVICE env vars so the source
    // can be switched at the venue without editing JSON.
    std::string audioSource = config_.audioSource;
    int captureDevice = config_.captureDevice;
    if (const char* const envSrc = std::getenv("PAPAGEDON_AUDIO")) {
        audioSource = envSrc;
        if (const char* const envDev = std::getenv("PAPAGEDON_CAPTURE_DEVICE")) {
            captureDevice = std::atoi(envDev);
        }
        logger_.INFO("Env override — audio source: " + audioSource +
                     ", device: " + std::to_string(captureDevice) + ".");
    } else if (!config_.fullscreen && !config_.demoMode) {
        const AudioSelection selection = SelectAudioSource(audioSource, captureDevice);
        audioSource   = selection.source;
        captureDevice = selection.deviceIndex;
    } else {
        logger_.INFO("Fullscreen — auto-selecting audio from config (" + audioSource + ").");
    }
    if (audioSource == "input" && std::getenv("PAPAGEDON_CAPTURE_DEVICE") == nullptr) {
        try {
            const auto devices = audio::AudioCapture::EnumerateDevices();
            if (const auto* aux = BestAuxInput(devices)) {
                captureDevice = aux->index;
                logger_.INFO("AUX input selected: " + aux->name + ".");
            } else {
                logger_.INFO("No AUX/line input found — using the configured default.");
            }
        } catch (...) {
            logger_.INFO("Audio device scan failed — using the configured default.");
        }
    }
    audioSource_ = audioSource;
    captureDevice_ = captureDevice;

    if (audioSource == "input" || audioSource == "loopback") {
        const bool loopback = (audioSource == "loopback");
        try {
            if (audioCapture_.Initialize(captureDevice, loopback) && audioCapture_.Start()) {
                liveAudio_     = true;
                audioReady_    = true;
                audioFileName_ = "LIVE - " + audioCapture_.DeviceName();
                logger_.INFO("Live audio input: " + audioCapture_.DeviceName() + " @ " +
                             std::to_string(audioCapture_.SampleRate()) + " Hz, " +
                             std::to_string(audioCapture_.Channels()) + " ch.");
                splash("Live audio: " + audioCapture_.DeviceName(), 0.90F);
            } else {
                logger_.ERROR("Could not open live audio (" + audioSource +
                              ") — falling back to file.");
            }
        } catch (...) {
            logger_.ERROR("Audio driver error (" + audioSource +
                          ") — falling back to file.");
        }
    }

    // ── Audio file (used unless a live source is active) ─────────────────────────
    if (!liveAudio_) {
        // Precedence: explicit CLI path > config audioFile > none.
        std::string clip = !audioPath.empty() ? audioPath : config_.audioFile;
        if (clip.empty()) {
            logger_.INFO("No audio file configured — running visuals without audio.");
        } else if (!audioInput_.Load(clip)) {
            logger_.ERROR("Could not load audio file '" + clip + "' — running without audio.");
            clip.clear();
        } else {
            audioFileName_ = clip;
            logger_.INFO("Loaded audio file '" + clip + "'.");
            splash("Loaded audio: " + clip, 0.70F);
        }

        if (!audioPlayer_.Initialize()) {
            logger_.ERROR("Audio device unavailable — running visuals without playback.");
            audioReady_ = false;
        } else {
            audioPlayer_.Load(&audioInput_);
            audioReady_ = !clip.empty();
            logger_.INFO("Audio device ready.");
            splash("Audio device ready...", 0.90F);
        }
    }

    // ── Apply demo settings ──────────────────────────────────────────────────────
    renderer_.SetMasterControls(config_.masterBrightness, config_.masterGlow,
                                config_.masterExposure);
    renderer_.SetDebugOverlay(config_.showDebugOverlay);
    renderer_.SetDemoMode(config_.demoMode);

    if (const char* const cycle = std::getenv("PAPAGEDON_DEMO_CYCLE")) {
        demoCycleSeconds_ = std::atof(cycle);
        if (demoCycleSeconds_ > 0.0) {
            logger_.INFO("Demo preset auto-cycle enabled.");
        }
    }
    if (std::getenv("PAPAGEDON_AUTOVJ") != nullptr) {
        autoMode_ = true;
        logger_.INFO("Auto-VJ enabled at startup.");
    }

    // Hold the splash briefly so it is actually seen before the show begins.
    using namespace std::chrono_literals;
    while (std::chrono::steady_clock::now() - splashStart < 1200ms) {
        renderer_.PresentSplash("Ready", 1.0F);
    }

    initialized_ = true;
    logger_.INFO("Runtime initialized — starting show.");
    return true;
}

void Runtime::Run() {
    if (!initialized_) {
        logger_.ERROR("Runtime must be initialized before it can run.");
        return;
    }

    running_.store(true, std::memory_order_release);
    auto previousFrameTime = std::chrono::steady_clock::now();
    logger_.INFO("Runtime loop started.");

    if (liveAudio_) {
        logger_.INFO("Live capture active — reacting to the booth.");
    } else {
        audioPlayer_.Play();
        if (audioReady_) {
            logger_.INFO("Playback started.");
        }
    }

    while (running_.load(std::memory_order_acquire)) {
        const auto currentFrameTime = std::chrono::steady_clock::now();
        const FrameDuration deltaTime = currentFrameTime - previousFrameTime;
        previousFrameTime = currentFrameTime;

        Update(deltaTime);
    }

    logger_.INFO("Runtime loop stopped.");
}

void Runtime::Shutdown() noexcept {
    if (!initialized_) {
        return;
    }
    RequestStop();

    // Persist the last selected theme / audio so the next launch restores them.
    try {
        config_.theme = std::string(themeManager_.CurrentId());
        config_.audioSource = audioSource_;
        config_.captureDevice = captureDevice_;
        if (!liveAudio_) {
            config_.audioFile = audioFileName_;  // don't overwrite with a live device name
        }
        if (config_.Save(configPath_)) {
            logger_.INFO("Saved demo config '" + configPath_ + "'.");
        }
    } catch (...) {
        // Persisting config is best-effort; never let it break shutdown.
    }

    audioCapture_.Shutdown();
    audioPlayer_.Shutdown();
    audioInput_.Close();
    renderer_.Shutdown();
    sceneDNA_.Shutdown();
    initialized_ = false;
    logger_.INFO("Runtime shut down.");
}

void Runtime::RequestStop() noexcept {
    running_.store(false, std::memory_order_release);
}

bool Runtime::IsRunning() const noexcept {
    return running_.load(std::memory_order_acquire);
}

// ──────────────────────────────────────────────────────────────────────────────
// Runtime::Update
//
// Drives the full Stage 5.0 pipeline each frame in order:
//
//   AudioInput (placeholder)
//       ↓
//   AudioAnalyzer  →  ExperienceSignals
//       ↓
//   ExperienceGraph  →  ExperienceGraphOutput
//       ↓
//   SceneDNA  →  SceneState
//       ↓
//   Renderer
//
// deltaTime is available for future frame-rate-independent interpolation.
// ──────────────────────────────────────────────────────────────────────────────
void Runtime::Update(const FrameDuration deltaTime) noexcept {
    // ── 0. Live controls (Task 7) ──────────────────────────────────────────────
    // Space: play / pause the audio (the AudioPlayer owns the device).
    if (renderer_.ConsumePlayPauseToggle()) {
        audioPlayer_.TogglePlayPause();
        logger_.INFO(audioPlayer_.IsPlaying() ? "Playback resumed." : "Playback paused.");
    }

    // F1..F7: switch theme instantly — same music, a new visual identity.
    if (const int themeSlot = renderer_.ConsumeThemeRequest(); themeSlot >= 0) {
        if (themeManager_.SetThemeByIndex(static_cast<std::size_t>(themeSlot))) {
            logger_.INFO("Theme: " + themeManager_.CurrentTheme().name + ".");
        }
    }

    // Section keys arm both directors so the whole show follows the selection.
    if (renderer_.ConsumeTranceRequest()) {
        if (themeManager_.SetTheme("trance")) {
            autoMode_ = true;
            memoryLock_ = false;
            autoDirector_.SetMode(ShowMode::Trance);
            logger_.INFO("Theme: " + themeManager_.CurrentTheme().name + ".");
        }
    }

    if (renderer_.ConsumeBadmanRequest()) {
        if (themeManager_.SetTheme("badman")) {
            autoMode_ = true;
            memoryLock_ = false;
            autoDirector_.SetMode(ShowMode::Badman);
            logger_.INFO("Theme: " + themeManager_.CurrentTheme().name +
                         " (Amapiano after party).");
        } else {
            logger_.INFO("Badman theme is unavailable; keeping the current palette.");
        }
    }

    if (renderer_.ConsumeGeneralExit()) {
        const std::string back = generalReturnTheme_.empty()
            ? std::string("cyberpunk") : generalReturnTheme_;
        generalReturnTheme_.clear();
        if (themeManager_.SetTheme(back)) {
            autoDirector_.SetMode(ShowModeForTheme(themeManager_.CurrentId()));
            logger_.INFO("Left GENERAL.");
        }
    }

    if (renderer_.ConsumeGeneralEnter()) {
        if (themeManager_.CurrentId() != "general") {
            generalReturnTheme_ = themeManager_.CurrentId();
        }
        memoryLock_ = false;
        if (themeManager_.SetTheme("general")) {
            autoMode_ = true;
            autoDirector_.SetMode(ShowMode::General);
            logger_.INFO("Theme: " + themeManager_.CurrentTheme().name +
                         " (green, open library).");
        } else {
            logger_.INFO("GENERAL theme is unavailable; keeping the current palette.");
        }
    }

    if (renderer_.ConsumeGeneral3DExit()) {
        const std::string back = general3dReturnTheme_.empty()
            ? std::string("cyberpunk") : general3dReturnTheme_;
        general3dReturnTheme_.clear();
        if (themeManager_.SetTheme(back)) {
            autoDirector_.SetMode(ShowModeForTheme(themeManager_.CurrentId()));
            logger_.INFO("Left 3D GENERAL.");
        }
    }

    if (renderer_.ConsumeGeneral3DEnter()) {
        if (themeManager_.CurrentId() != "3d-general") {
            general3dReturnTheme_ = themeManager_.CurrentId();
        }
        memoryLock_ = false;
        if (themeManager_.SetTheme("3d-general")) {
            autoMode_ = true;
            autoDirector_.SetMode(ShowMode::General3D);
            logger_.INFO("Theme: " + themeManager_.CurrentTheme().name +
                         " (portfolio 3D & generative scenes).");
        } else {
            logger_.INFO("3D GENERAL theme is unavailable; keeping the current palette.");
        }
    }

    if (renderer_.ConsumeDev3packRequest()) {
        memoryLock_ = false;
        if (themeManager_.SetTheme("dev3pack")) {
            autoMode_ = true;
            autoDirector_.SetMode(ShowMode::Dev3pack);
            logger_.INFO("Theme: " + themeManager_.CurrentTheme().name +
                         " (build station).");
        } else {
            logger_.INFO("DEV3PACK theme is unavailable; keeping the current palette.");
        }
    }

    if (renderer_.ConsumePropartyExit()) {
        const std::string back = propartyReturnTheme_.empty()
            ? std::string("cyberpunk") : propartyReturnTheme_;
        propartyReturnTheme_.clear();
        if (themeManager_.SetTheme(back)) {
            autoDirector_.SetMode(ShowModeForTheme(themeManager_.CurrentId()));
            logger_.INFO("Left PRIVATE PRO-PARTY.");
        }
    }

    if (renderer_.ConsumePropartyEnter()) {
        if (themeManager_.CurrentId() != "private-proparty") {
            propartyReturnTheme_ = themeManager_.CurrentId();
        }
        memoryLock_ = false;
        if (themeManager_.SetTheme("private-proparty")) {
            autoMode_ = true;
            autoDirector_.SetMode(ShowMode::Proparty);
            logger_.INFO("Theme: " + themeManager_.CurrentTheme().name + ".");
        } else {
            logger_.INFO("PRIVATE PRO-PARTY theme is unavailable; keeping the current palette.");
        }
    }

    if (renderer_.ConsumeMemoryPresetRequest()) {
        static constexpr PresetId kMemoryPresets[] = {
            PresetId::TrailHold,
            PresetId::BuildZoom,
            PresetId::MemoryWarp,
        };
        autoMode_ = false;
        memoryLock_ = true;
        memoryIndex_ = (memoryIndex_ + 1) % 3;
        presetManager_.SetPreset(kMemoryPresets[memoryIndex_]);
        logger_.INFO(std::string("Feedback memory: ") +
                     presetManager_.CurrentPreset().name + ".");
    }

    if (renderer_.ConsumeInputSwitchRequest()) {
        std::vector<audio::AudioCapture::DeviceInfo> devices;
        try {
            devices = audio::AudioCapture::EnumerateDevices();
        } catch (...) {
            logger_.INFO("Audio device scan failed; input unchanged.");
        }
        if (devices.empty()) {
            logger_.INFO("No live audio devices found.");
        } else {
            std::vector<audio::AudioCapture::DeviceInfo> liveDevices;
            for (const auto& device : devices) {
                liveDevices.push_back(device);
            }
            std::stable_partition(liveDevices.begin(), liveDevices.end(),
                [](const auto& device) { return device.isCapture; });
            const auto current = std::find_if(liveDevices.begin(), liveDevices.end(),
                [&](const auto& device) {
                    return (device.isCapture ? "input" : "loopback") == audioSource_ &&
                           (device.index == captureDevice_ ||
                            (captureDevice_ < 0 && device.isDefault));
                });
            std::size_t next = current == liveDevices.end()
                ? 0u
                : (static_cast<std::size_t>(current - liveDevices.begin()) + 1u) % liveDevices.size();
            const std::string previousSource = audioSource_;
            const int previousDevice = captureDevice_;
            const bool wasLiveAudio = liveAudio_;
            if (wasLiveAudio) {
                audioCapture_.Stop();
                audioCapture_.Shutdown();
                liveAudio_ = false;
            }
            const auto openDevice = [&](const audio::AudioCapture::DeviceInfo& device) {
                const std::string source = device.isCapture ? "input" : "loopback";
                if (audioCapture_.Initialize(device.index, !device.isCapture) &&
                    audioCapture_.Start()) {
                    audioSource_ = source;
                    captureDevice_ = device.index;
                    if (!wasLiveAudio) {
                        audioPlayer_.Stop();
                    }
                    liveAudio_ = true;
                    audioReady_ = true;
                    audioFileName_ = "LIVE - " + audioCapture_.DeviceName();
                    config_.audioSource = audioSource_;
                    config_.captureDevice = captureDevice_;
                    logger_.INFO("Live audio input: " + audioCapture_.DeviceName() + ".");
                    return true;
                }
                audioCapture_.Shutdown();
                return false;
            };
            bool switched = openDevice(liveDevices[next]);
            if (!switched && wasLiveAudio) {
                if (previousSource == "input" || previousSource == "loopback") {
                    for (const auto& device : liveDevices) {
                        if (device.index == previousDevice &&
                            (device.isCapture ? "input" : "loopback") == previousSource) {
                            switched = openDevice(device);
                            break;
                        }
                    }
                }
            }
            if (!switched) {
                if (wasLiveAudio) {
                    audioReady_ = false;
                    audioFileName_.clear();
                    audioSource_ = "file";
                    captureDevice_ = -1;
                }
                logger_.INFO("Could not open selected audio device; input switch failed.");
            }
        }
    }

    // R: reload the current theme's JSON from disk, live.
    if (renderer_.ConsumeReloadRequest()) {
        std::string reloadError;
        if (themeManager_.ReloadTheme(&reloadError)) {
            logger_.INFO("Reloaded theme '" + themeManager_.CurrentTheme().name + "'.");
        } else {
            logger_.INFO("Theme reload skipped: " + reloadError);
        }
    }

    // A: toggle Auto-VJ (automatic preset/form selection).
    if (renderer_.ConsumeAutoToggle()) {
        autoMode_ = !autoMode_;
        if (autoMode_) {
            memoryLock_ = false;
        }
        logger_.INFO(autoMode_ ? "Auto-VJ enabled." : "Auto-VJ disabled.");
    }

    // Drag-and-drop: swap the audio source to a new file at runtime.
    if (std::string droppedFile = renderer_.ConsumeDroppedFile(); !droppedFile.empty()) {
        logger_.INFO("File dropped: " + droppedFile);
        if (liveAudio_) {
            audioCapture_.Stop();
            audioCapture_.Shutdown();
            liveAudio_ = false;
            logger_.INFO("Stopped live capture — switching to file.");
        }
        audioPlayer_.Stop();
        audioInput_.Close();
        if (audioInput_.Load(droppedFile)) {
            audioPlayer_.Load(&audioInput_);
            audioPlayer_.Play();
            audioFileName_ = droppedFile;
            audioReady_ = true;
            logger_.INFO("Now playing: " + droppedFile);
        } else {
            audioReady_ = false;
            audioFileName_.clear();
            logger_.ERROR("Could not decode dropped file: " + droppedFile);
        }
    }

    // Optional demo auto-cycle: step presets on a fixed interval (off in Auto-VJ).
    if (!autoMode_ && demoCycleSeconds_ > 0.0) {
        demoCycleElapsed_ += deltaTime.count();
        if (demoCycleElapsed_ >= demoCycleSeconds_) {
            presetManager_.NextPreset();
            demoCycleElapsed_ = 0.0;
        }
    }

    // ── 1. AudioPlayer (file mode only) ────────────────────────────────────────
    if (!liveAudio_) {
        audioPlayer_.Update();
    }

    // ── 2. Audio window → AudioAnalyzer ────────────────────────────────────────
    audio::AudioFrame audioFrame{};

    if (liveAudio_) {
        // Live: the most recent window captured from the DJ booth / interface.
        const uint32_t channels = audioCapture_.Channels();
        const uint32_t sampleRate = audioCapture_.SampleRate();
        inputLatency_.Update(audioCapture_.Timing(), static_cast<float>(sampleRate),
                             static_cast<float>(deltaTime.count()));
        audioCapture_.ReadLatest(captureBuffer_, 1024);
        if (channels > 0 && !captureBuffer_.empty() && !inputLatency_.Stalled()) {
            audioFrame.samples          = std::span<const float>(captureBuffer_.data(), captureBuffer_.size());
            audioFrame.sampleRate       = sampleRate;
            audioFrame.channelCount     = channels;
            audioFrame.timestampSeconds = audioCapture_.CapturedSeconds();
        }
    } else {
        // File: read the window at the current playback position.
        inputLatency_.Reset();
        const uint64_t currentFrame = audioPlayer_.GetPlaybackPositionInFrames();
        const uint32_t channels = audioInput_.Channels();
        const uint32_t sampleRate = audioInput_.SampleRate();
        const uint64_t totalFrames = audioInput_.FrameCount();

        if (sampleRate > 0 && totalFrames > 0 && currentFrame < totalFrames) {
            const uint64_t framesToRead = std::min<uint64_t>(1024, totalFrames - currentFrame);
            const std::span<const float> samples = audioInput_.GetSamples();
            const float* src = samples.data() + (currentFrame * channels);

            audioFrame.samples = std::span<const float>(src, framesToRead * channels);
            audioFrame.sampleRate = sampleRate;
            audioFrame.channelCount = channels;
            // Audio-clock timestamp of this window; keeps tempo/beat timing
            // independent of the render frame rate.
            audioFrame.timestampSeconds =
                static_cast<double>(currentFrame) / static_cast<double>(sampleRate);
        }
    }

    autoDirector_.SetMode(ShowModeForTheme(themeManager_.CurrentId()));
    const audio::ExperienceSignals signals = audioAnalyzer_.Update(audioFrame);

    // ── 3. ExperienceGraph ────────────────────────────────────────────────────
    const ExperienceGraphOutput graphOutput = experienceGraph_.Update(signals);

    // ── 3.5 Auto-VJ ───────────────────────────────────────────────────────────
    // When enabled, the director picks the preset from the live experience.
    if (autoMode_) {
        presetManager_.SetPreset(
            autoDirector_.Update(graphOutput, static_cast<float>(deltaTime.count())));
    }

    // DEV3PACK keeps the previous frame as the material.  Phrase state picks
    // the feedback preset unless the operator locked one with P.
    if (!memoryLock_ && themeManager_.CurrentId() == "dev3pack") {
        const PresetId memory =
            (graphOutput.event == ExperienceEvent::Drop ||
             graphOutput.state == ExperienceState::Drop) ? PresetId::TrailHold
            : graphOutput.state == ExperienceState::BuildUp ? PresetId::BuildZoom
            : PresetId::MemoryWarp;
        presetManager_.SetPreset(memory);
    }

    // ── 4. SceneDNA ───────────────────────────────────────────────────────────
    sceneDNA_.Update(graphOutput);

    // ── 5. Renderer ───────────────────────────────────────────────────────────
    const SceneState& currentScene = sceneDNA_.GetCurrentScene();
    const ExperiencePreset& activePreset = presetManager_.CurrentPreset();
    const visual::Theme& activeTheme = themeManager_.CurrentTheme();

    DebugState debugState{};
    debugState.bpm                = signals.bpm;
    debugState.energy             = signals.energy;
    debugState.intensity          = signals.intensity;
    debugState.bass               = signals.bass;
    debugState.mid                = signals.mid;
    debugState.treble             = signals.treble;
    debugState.beat               = signals.beat;
    debugState.liveInput          = liveAudio_;
    debugState.inputLatencyMs     = inputLatency_.EstimatedMs();
    debugState.latencyConfidence  = inputLatency_.Confidence();
    debugState.audioAttackRate    = inputLatency_.AttackRate();
    debugState.currentExperience  = ToString(graphOutput.state);
    debugState.currentScene       = currentScene.activeProfile
                                        ? currentScene.activeProfile->sceneId.c_str()
                                        : "None";
    debugState.currentPreset      = activePreset.name;
    debugState.currentTheme       = activeTheme.name.c_str();
    debugState.currentAudioFile   = audioReady_ ? audioFileName_.c_str() : "none";
    debugState.autoMode           = autoMode_;
    debugState.transitionProgress = currentScene.transitionProgress;

    renderer_.BeginFrame();
    renderer_.Render(currentScene, debugState, signals, activePreset, activeTheme);
    if (!renderer_.EndFrame()) {
        RequestStop();
    }
}

// ──────────────────────────────────────────────────────────────────────────────
// SelectAudioSource — console device selector shown at startup
// ──────────────────────────────────────────────────────────────────────────────
Runtime::AudioSelection Runtime::SelectAudioSource(
    const std::string& currentSource, const int currentDevice) {

    AudioSelection result;
    result.source      = "file";
    result.deviceIndex = -1;

    // PAPAGEDON_AUDIO env overrides → auto-select without prompting (backward compat).
    if (const char* const src = std::getenv("PAPAGEDON_AUDIO")) {
        result.source     = src;
        result.deviceIndex = currentDevice;
        if (const char* const dev = std::getenv("PAPAGEDON_CAPTURE_DEVICE")) {
            result.deviceIndex = std::atoi(dev);
        }
        result.isLoopback = (result.source == "loopback");
        return result;
    }

    // Enumerate all audio devices (protected against driver crashes).
    std::vector<audio::AudioCapture::DeviceInfo> devices;
    try {
        devices = audio::AudioCapture::EnumerateDevices();
    } catch (...) {
        logger_.INFO("Audio device enumeration failed — defaulting to file mode.");
        return result;
    }

    struct MenuEntry {
        std::string label;
        std::string source;
        int         deviceIndex;
        bool        isLoopback;
    };
    std::vector<MenuEntry> menu;
    int number = 1;

    std::printf("\n");
    std::printf("  +==============================================+\n");
    std::printf("  |      PAPAGEDON - Audio Source Setup           |\n");
    std::printf("  +==============================================+\n\n");

    // Category 1: LIVE SPEAKER (system loopback).
    std::printf("  LIVE SPEAKER (system audio loopback)\n");
    std::printf("  ------------------------------------\n");
    bool anyLoopback = false;
    for (const auto& dev : devices) {
        if (dev.isCapture) continue;
        std::printf("    [%d] %s%s\n", number, dev.name.c_str(),
                    dev.isDefault ? "  (default)" : "");
        menu.push_back({dev.name, "loopback", dev.index, true});
        ++number;
        anyLoopback = true;
    }
    if (!anyLoopback) {
        std::printf("    (none detected)\n");
    }

    // Category 2: AUX INPUT (capture / input devices).
    std::printf("\n  AUX INPUT (audio interfaces, microphones)\n");
    std::printf("  ------------------------------------------\n");
    bool anyCapture = false;
    for (const auto& dev : devices) {
        if (!dev.isCapture) continue;
        std::printf("    [%d] %s%s\n", number, dev.name.c_str(),
                    dev.isDefault ? "  (default)" : "");
        menu.push_back({dev.name, "input", dev.index, false});
        ++number;
        anyCapture = true;
    }
    if (!anyCapture) {
        std::printf("    (none detected)\n");
    }

    // Category 3: AUDIO FILE.
    std::printf("\n  AUDIO FILE\n");
    std::printf("  ----------\n");
    std::printf("    [%d] Drag and drop a file onto the window, or pass via CLI\n", number);
    menu.push_back({"Audio file (drag-and-drop / CLI)", "file", -1, false});
    ++number;

    std::printf("\n  Select audio source [1-%d]: ", number - 1);
    std::fflush(stdout);

    std::string line;
    if (!std::getline(std::cin, line) || line.empty()) {
        logger_.INFO("No selection — defaulting to audio file mode.");
        return result;
    }

    int choice = 0;
    try { choice = std::stoi(line); } catch (...) { choice = 0; }

    if (choice < 1 || choice > static_cast<int>(menu.size())) {
        logger_.INFO("Invalid selection — defaulting to audio file mode.");
        return result;
    }

    const auto& selected = menu[static_cast<std::size_t>(choice - 1)];
    result.source      = selected.source;
    result.deviceIndex = selected.deviceIndex;
    result.isLoopback  = selected.isLoopback;
    logger_.INFO("Audio source: " + selected.label + ".");
    return result;
}

} // namespace papagedon::runtime
