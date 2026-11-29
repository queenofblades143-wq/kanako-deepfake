# LiveAvatar Studio

A free, local-first Windows desktop prototype for animating a user-authorized, AI-generated avatar from the user's own webcam performance.

## Project goals

- Run locally on Windows 11 without paid APIs or cloud GPU services.
- Use the user's own webcam and microphone as live input.
- Track facial landmarks, head pose, blinking, and expression signals.
- Use an AI-generated avatar image supplied by the user as the visual identity reference.
- Provide a virtual-camera workflow for OBS Studio.

## Important scope and safety

This project is intended for an original, user-authorized avatar. It must not be used to impersonate another real person or mislead viewers about a person's identity. Clearly disclose synthetic/altered video where appropriate.

## Current status

**Phase 0 — repository and architecture scaffold.** No face replacement or live avatar rendering is implemented yet.

## Hardware target

- OS: Windows 11
- GPU: AMD integrated graphics
- Acceleration: optional; CPU-compatible fallback is required.

## Planned stack

- Python 3.11+
- OpenCV for webcam capture and preview
- MediaPipe Tasks for face landmark tracking (subject to package/model compatibility)
- Tkinter for the initial desktop UI
- OBS Studio for streaming output

## Local setup (planned)

1. Install Python 3.11 or a compatible supported version.
2. Create a virtual environment: `py -3.11 -m venv .venv`
3. Activate it: `.venv\\Scripts\\activate`
4. Install dependencies: `python -m pip install -r requirements.txt`
5. Start the prototype: `python -m liveavatar`

See `docs/` for the development plan. Dependency versions and setup commands will be verified as implementation progresses.
