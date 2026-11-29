# LiveAvatar Studio

A free-first LiveAvatar Studio project for Windows 11. Development is being staged in the browser first; local installation is intentionally postponed until the browser prototype and engine path have been evaluated.

## Project goals

- Use the user's webcam as live input.
- Use a face reference only when the person has explicitly authorized its use.
- Display the actual transformed live output (not a duplicate camera preview or landmark-only overlay).
- Track facial landmarks, head pose, blinking, and expression signals.
- Target Windows 11 with AMD integrated graphics; keep a CPU-compatible fallback where practical.
- Avoid paid APIs and cloud GPU services.
- Later provide a local Windows workflow and optional OBS virtual-camera output.

## Important scope and safety

Use only a face reference whose owner has explicitly consented to this use. Do not impersonate, deceive, harass, or create sexual content involving a person without consent. Clearly disclose synthetic or altered video when appropriate.

The initial project concept also supports original AI-generated avatars. A real person's likeness must not be used without their explicit permission.

## Current status

- **Repository scaffold:** present.
- **Browser-first evaluation:** in progress on the `browser-face-swap-engine` branch.
- **Face tracking:** the user reports that the earlier browser tracking test worked.
- **Browser face-swap interface:** added on `browser-face-swap-engine` with the `browser-inswapper` engine wired to a live result video element.
- **Actual face replacement on the user's computer:** not yet verified; browser build/deployment and camera test are still required.
- **Windows installation:** intentionally deferred.

Do not describe the project as a working face-swap application until the transformed live output has been tested end-to-end.

## Browser prototype

The branch now contains a Vite browser app (`index.html`, `src/main.js`, `src/style.css`) that requests camera permission, checks an explicitly authorized reference photo, initializes the in-browser swap engine, and sends the returned transformed `MediaStreamTrack` to the **Face Swap Result** video element. It displays backend, fresh-swap FPS, inference time, and latency. The Stop button releases the camera and engine. No server-side video upload is implemented.

The app has not yet passed a production build or a live browser test on the user's Windows 11 machine. Do not claim it is working until those checks pass. The Vercel preview is not configured yet.

## Browser engine evaluation

The current candidate is [browser-inswapper](https://github.com/robert-schmidt/browser-inswapper), which exposes a browser API that accepts a camera `MediaStreamTrack`, an authorized identity image, and returns a swapped `MediaStreamTrack`.

Important constraints:

- The project code is licensed PolyForm Noncommercial 1.0.0.
- Its InsightFace `inswapper_128` and ArcFace model weights have separate non-commercial research-use terms. Check the model terms before any redistribution or commercial use.
- The first browser run downloads approximately 300 MB of model assets.
- The upstream README estimates around one fresh face replacement per second on Intel/AMD integrated graphics. This is an estimate, not a measurement on this computer.
- The browser demo is an evaluation target, not yet an embedded or integrated part of this repository.

See [Browser engine evaluation](docs/BROWSER_ENGINE_EVALUATION.md) for the staged plan and acceptance criteria.

## Hardware target

- OS: Windows 11
- GPU: AMD integrated graphics
- Browser target: current Chrome or Edge
- Acceleration: WebGPU if available; CPU fallback is for compatibility, not assumed to be real-time.

## Deferred local setup

No Python, Node.js, model runtime, or desktop dependencies should be installed during the browser-first evaluation. Installation instructions will be added only after the browser engine path is validated and the user approves moving to local testing.
