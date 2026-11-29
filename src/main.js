import { createFaceSwap, KNOWN_SHA256 } from '../vendor/browser-inswapper/src/index.ts';
import './style.css';

const $ = (id) => document.getElementById(id);
const consent = $('consent');
const referenceInput = $('reference');
const startBtn = $('startBtn');
const stopBtn = $('stopBtn');
const resultVideo = $('resultVideo');
const emptyState = $('emptyState');
const message = $('message');
const progress = $('modelProgress');
const progressLabel = $('progressLabel');
const progressPct = $('progressPct');
const liveBadge = $('liveBadge');

let referenceUrl = null;
let cameraStream = null;
let swapEngine = null;
let swappedTrack = null;
let sessionStarting = false;
let outputFpsCallback = null;
let outputFpsFrames = 0;
let outputFpsWindowStart = 0;

const MODEL_BASE = 'https://huggingface.co/';
const models = {
  swapperFp16: {
    url: MODEL_BASE + 'facefusion/models-3.0.0/resolve/main/inswapper_128_fp16.onnx',
    sha256: KNOWN_SHA256.swapperFp16
  },
  swapperFp32: {
    url: MODEL_BASE + 'facefusion/models-3.0.0/resolve/main/inswapper_128.onnx',
    sha256: KNOWN_SHA256.swapperFp32
  },
  arcface: {
    url: MODEL_BASE + 'public-data/insightface/resolve/main/models/buffalo_l/w600k_r50.onnx',
    sha256: KNOWN_SHA256.arcface
  },
  landmarker: {
    url: 'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task',
    sha256: KNOWN_SHA256.landmarker
  }
};

function say(text) { message.textContent = text; }
function setBusy(value) {
  sessionStarting = value;
  startBtn.disabled = value || !consent.checked || !referenceInput.files?.length;
  stopBtn.disabled = !cameraStream && !swapEngine;
}
function updateStartState() {
  startBtn.disabled = sessionStarting || !consent.checked || !referenceInput.files?.length;
}
function startOutputFpsMeter() {
  stopOutputFpsMeter();
  if (typeof resultVideo.requestVideoFrameCallback !== 'function') {
    $('outputFpsStat').textContent = 'Unavailable';
    return;
  }
  outputFpsFrames = 0;
  outputFpsWindowStart = performance.now();
  const onVideoFrame = (now) => {
    outputFpsFrames++;
    const elapsed = now - outputFpsWindowStart;
    if (elapsed >= 1000) {
      $('outputFpsStat').textContent = (outputFpsFrames * 1000 / elapsed).toFixed(1);
      outputFpsFrames = 0;
      outputFpsWindowStart = now;
    }
    outputFpsCallback = resultVideo.requestVideoFrameCallback(onVideoFrame);
  };
  outputFpsCallback = resultVideo.requestVideoFrameCallback(onVideoFrame);
}
function stopOutputFpsMeter() {
  if (outputFpsCallback !== null && typeof resultVideo.cancelVideoFrameCallback === 'function') {
    resultVideo.cancelVideoFrameCallback(outputFpsCallback);
  }
  outputFpsCallback = null;
  outputFpsFrames = 0;
}

consent.addEventListener('change', updateStartState);
referenceInput.addEventListener('change', () => {
  const file = referenceInput.files?.[0];
  if (referenceUrl) URL.revokeObjectURL(referenceUrl);
  referenceUrl = file ? URL.createObjectURL(file) : null;
  const preview = $('referencePreview');
  preview.replaceChildren();
  if (referenceUrl) {
    const img = document.createElement('img');
    img.src = referenceUrl;
    img.alt = 'Selected face reference';
    preview.append(img);
  } else {
    preview.textContent = 'No reference selected';
  }
  updateStartState();
});

function onProgress(p) {
  const total = p.total || 1;
  progress.value = Math.min(100, p.loaded / total * 100);
  progressLabel.textContent = 'Downloading ' + p.model;
  progressPct.textContent = Math.round(progress.value) + '%';
}

async function startSession() {
  if (sessionStarting || !consent.checked || !referenceInput.files?.[0]) return;
  setBusy(true);
  progress.value = 0;
  progressLabel.textContent = 'Requesting camera';
  say('Allow camera access when your browser asks.');
  try {
    cameraStream = await navigator.mediaDevices.getUserMedia({
      audio: false,
      video: {
        facingMode: 'user',
        width: { ideal: 640 },
        height: { ideal: 480 }
      }
    });

    progressLabel.textContent = 'Loading face-swap engine';
    say('Loading the browser engine and model files. The first download is large; please wait.');
    swapEngine = await createFaceSwap({
      models,
      backend: 'auto',
      tracking: 'CPU',
      occlusion: false,
      onProgress,
      onStats: (stats) => {
        $('backendStat').textContent = String(stats.backend).toUpperCase();
        $('engineFpsStat').textContent = Number(stats.fps).toFixed(1);
        $('swapFpsStat').textContent = Number(stats.swapFps).toFixed(2);
        $('modelStat').textContent = Math.round(stats.modelMs) + ' ms';
        $('pipelineStat').textContent = Math.round(stats.inferMs) + ' ms';
        $('latencyStat').textContent = Number.isFinite(Number(stats.latencyMs)) ? Math.round(Number(stats.latencyMs)) + ' ms' : 'Unavailable';
        liveBadge.textContent = 'Live · ' + String(stats.backend).toUpperCase();
        liveBadge.classList.add('active');
      },
      onLog: (entry) => console.info('[LiveAvatar engine]', entry)
    });

    say('Checking the reference photo for a face…');
    const faces = await swapEngine.findFaces(referenceUrl);
    if (!faces.length) throw new Error('No face was detected in the reference photo. Choose a clear, front-facing photo and try again.');
    await swapEngine.setIdentity({ image: referenceUrl, face: faces[0] });

    say('Starting the actual face replacement…');
    swappedTrack = swapEngine.process(cameraStream.getVideoTracks()[0]);
    resultVideo.srcObject = new MediaStream([swappedTrack]);
    await resultVideo.play();
    startOutputFpsMeter();
    emptyState.hidden = true;
    liveBadge.textContent = 'Live · ' + String(swapEngine.backend).toUpperCase();
    liveBadge.classList.add('active');
    progressLabel.textContent = 'Face swap running';
    progressPct.textContent = '';
    say('Face replacement is running. Check the Face Swap Result panel above.');
    stopBtn.disabled = false;
  } catch (err) {
    console.error(err);
    say(err?.message || 'Unable to start the face-swap session.');
    await stopSession(false);
  } finally {
    setBusy(false);
    updateStartState();
  }
}

async function stopSession(showMessage = true) {
  stopOutputFpsMeter();
  try { swappedTrack?.stop(); } catch {}
  swappedTrack = null;
  try { swapEngine?.dispose(); } catch {}
  swapEngine = null;
  if (cameraStream) {
    for (const track of cameraStream.getTracks()) track.stop();
    cameraStream = null;
  }
  resultVideo.pause();
  resultVideo.srcObject = null;
  emptyState.hidden = false;
  liveBadge.textContent = 'Not running';
  liveBadge.classList.remove('active');
  $('backendStat').textContent = '—';
  $('outputFpsStat').textContent = '—';
  $('engineFpsStat').textContent = '—';
  $('swapFpsStat').textContent = '—';
  $('modelStat').textContent = '—';
  $('pipelineStat').textContent = '—';
  $('latencyStat').textContent = '—';
  stopBtn.disabled = true;
  if (showMessage) say('Session stopped. Camera and processing tracks have been released.');
}

startBtn.addEventListener('click', startSession);
stopBtn.addEventListener('click', () => stopSession());
window.addEventListener('beforeunload', () => {
  stopOutputFpsMeter();
  try { swappedTrack?.stop(); } catch {}
  try { swapEngine?.dispose(); } catch {}
  cameraStream?.getTracks().forEach((track) => track.stop());
});
