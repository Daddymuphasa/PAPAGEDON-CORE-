#pragma once

namespace papagedon {

class DoubleTap final {
public:
    bool Press(double now) noexcept {
        const bool twice = last_ >= 0.0 && now >= last_ && now - last_ <= 0.45;
        last_ = twice ? -1.0 : now;
        return twice;
    }
private:
    double last_ = -1.0;
};

// A press becomes Single only after kWindow with no follow-up. A second press
// inside the window is Double and cancels that single, so the single action
// never runs for a double tap.
class DeferredTap final {
public:
    static constexpr double kWindow = 0.40;
    enum class Kind { None, Single, Double };

    Kind Advance(double now, bool rising) noexcept {
        Kind kind = Kind::None;
        if (armed_ >= 0.0 && now - armed_ > kWindow) {
            armed_ = -1.0;
            kind = Kind::Single;
        }
        if (!rising) {
            return kind;
        }
        if (kind == Kind::None && armed_ >= 0.0 && now >= armed_ && now - armed_ <= kWindow) {
            armed_ = -1.0;
            return Kind::Double;
        }
        armed_ = now;
        return kind;
    }

    void Cancel() noexcept { armed_ = -1.0; }

private:
    double armed_ = -1.0;
};

} // namespace papagedon
