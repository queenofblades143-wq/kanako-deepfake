# Browser Engine Evaluation

## Objective

Evaluate a real live face-replacement engine in the browser before installing a local development stack. The output must be the transformed camera feed. A tracking overlay, placeholder, or copied camera preview does not satisfy this milestone.

## Candidate

[robert-schmidt/browser-inswapper](https://github.com/robert-schmidt/browser-inswapper)

The upstream library documents this browser flow:

1. Create the face-swap engine with model locations and progress/stat callbacks.
2. Start the user's camera and obtain its video track.
3. Select a face from an authorized reference image.
4. Set that image as the target identity.
5. Call `process(cameraTrack)` to obtain a transformed `MediaStreamTrack`.
6. Display the returned track in the Face Swap Result video element.
7. Report backend, fresh-swap FPS, inference time, and latency.

The upstream hosted demo is available at https://robert-schmidt.github.io/browser-inswapper/ . It is useful for hardware evaluation, but it is not yet integrated into this repository.

## Browser-first test sequence

1. Open the upstream hosted demo in Chrome or Edge.
2. Choose the camera and grant permission.
3. Upload only a reference image whose owner explicitly consented.
4. Start the swap and confirm that the result visibly changes the live camera face.
5. Record the displayed backend, swap FPS, inference time, latency, browser version, and any errors.
6. Repeat after a page reload to check model caching and startup.
7. Do not proceed to local installation until the user approves it.

The upstream demo downloads about 300 MB of model files on first use and caches them in the browser. This is not a paid API, but it does require internet for the first download.

## Hardware expectations

The upstream README estimates approximately 600–1,000 ms per swap (about one fresh replacement per second) on Intel/AMD integrated graphics using WebGPU. It also notes that CPU-only inference is not suitable for live use on its measured reference hardware. These are upstream estimates, not measurements of the user's exact AMD iGPU.

The output video may continue rendering at camera frame rate while the replacement identity refreshes more slowly. Therefore, smooth video playback does not necessarily mean low-latency face replacement. Report both output FPS and fresh-swap FPS.

## Acceptance criteria

- [ ] Actual transformed face is visible in the result panel.
- [ ] No fake or simulated replacement output.
- [ ] Reference identity comes from an explicitly consenting person or an original AI-generated avatar.
- [ ] Head movement and expressions remain acceptably aligned.
- [ ] Backend is reported accurately (WebGPU / WebNN / WASM).
- [ ] Fresh-swap FPS, inference time, and latency are visible.
- [ ] No sustained freezing or runaway frame queue.
- [ ] Camera can be stopped and released cleanly.
- [ ] First-run model download and later cached startup are both tested.
- [ ] License and model-weight terms are compatible with the intended use.

## Licensing gate

The upstream browser-inswapper code is PolyForm Noncommercial 1.0.0. The upstream README separately identifies the InsightFace swapper and ArcFace model weights as non-commercial research-use only. Do not assume that free download means unrestricted use. Do not redistribute the model weights or use the engine commercially without the required permissions.

## Current status

This document records an evaluation plan only. It does not claim that the engine has been integrated into LiveAvatar Studio or tested on the user's Windows computer.
