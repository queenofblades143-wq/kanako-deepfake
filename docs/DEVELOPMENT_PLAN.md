# Development Plan

## Phase 0 — repository and webcam foundation

- [x] Create Python package structure.
- [x] Add a minimal Tkinter desktop window.
- [x] Add local webcam start/stop and preview.
- [ ] Verify setup and camera access on the target Windows 11 machine.

## Phase 1 — face tracking

- Add face landmark tracking with a maintained, Windows-compatible package.
- Display diagnostic landmarks and expression signals.
- Track head pose, eye blink, and mouth opening where supported.
- Keep a CPU-compatible fallback for AMD integrated graphics.

## Phase 2 — authorized avatar rendering

- Load an original AI-generated avatar image supplied by the user.
- Prototype expression transfer and mouth/eye animation.
- Evaluate visual quality, latency, and memory use before selecting a rendering approach.
- Do not use another person's likeness without permission; do not design the app for deceptive impersonation.

## Phase 3 — audio and streaming

- Capture microphone audio locally.
- Synchronize mouth animation with the user's own speech.
- Provide a virtual-camera output compatible with OBS Studio.
- Add a clear synthetic-avatar disclosure option for stream overlays or scene labels.

## Phase 4 — optimization and packaging

- Measure frame rate, latency, CPU/GPU load, and RAM use.
- Tune resolution and model complexity for integrated graphics.
- Package a Windows desktop build only after repeatable local tests.

## Free-only constraints

- No paid API, hosted inference, cloud GPU, subscription, or mandatory cloud account.
- Prefer open-source dependencies with licenses compatible with the intended use.
- Check model-weight licenses separately; a free code repository does not automatically mean model weights are free for commercial use.
- Never download or bundle model weights without recording their source, version, and license.

## Current limitations

The current prototype is only a webcam preview. It does not yet load an avatar, replace a face, animate a face, capture microphone audio, or create a virtual camera. Those features must be implemented and tested in later phases.
