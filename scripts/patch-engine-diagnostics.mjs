import { readFile, writeFile } from 'node:fs/promises';

const root = 'vendor/browser-inswapper/src';

async function patch(path, replacements) {
  const file = `${root}/${path}`;
  let source = await readFile(file, 'utf8');
  for (const [before, after] of replacements) {
    if (!source.includes(before)) throw new Error(`Expected source marker not found in ${path}: ${before.slice(0, 90)}`);
    source = source.replace(before, after);
  }
  await writeFile(file, source);
}

await patch('protocol.ts', [[
  "| { type: 'stats'; fps: number; inferMs: number; backend: Backend; maskAgeMs: number | null }",
  "| { type: 'stats'; fps: number; swapFps: number; inferMs: number; modelMs: number; backend: Backend; maskAgeMs: number | null }"
]]);

await patch('index.ts', [[
  'export type Stats = { fps: number; inferMs: number; backend: Backend; latencyMs: number; maskAgeMs: number | null };',
  'export type Stats = { fps: number; swapFps: number; inferMs: number; modelMs: number; backend: Backend; latencyMs: number; maskAgeMs: number | null };'
]]);

await patch('worker.ts', [
  [
    'const timings: number[] = [];\\nlet frames = 0, lastStats = 0;',
    'const timings: number[] = []; // full face-swap pipeline, including CPU preparation/compositing\\nconst modelTimings: number[] = []; // ONNX model execution only\\nlet frames = 0, swaps = 0, lastStats = 0;'
  ],
  [
    '  const o = await exclusive(() => swapper!.run(toFloats(original, 0, 255), latent));',
    '  const input = toFloats(original, 0, 255);\\n  const o = await exclusive(async () => {\\n    const modelStart = performance.now();\\n    const result = await swapper!.run(input, latent);\\n    modelTimings.push(performance.now() - modelStart);\\n    if (modelTimings.length > 30) modelTimings.shift();\\n    return result;\\n  });'
  ],
  [
    "  const { image, uv } = await swapAt(liveRegion, local, latent, 'live', mask && { mask, w, h, ride });\\n  faceCtx.putImageData(image, 0, 0);",
    "  const { image, uv } = await swapAt(liveRegion, local, latent, 'live', mask && { mask, w, h, ride });\\n  swaps++; // count only a completed face replacement, not every camera frame\\n  faceCtx.putImageData(image, 0, 0);"
  ],
  [
    "  frames++;\\n  const now = performance.now();\\n  if (now - lastStats > 1000) {\\n    post({ type: 'stats', fps: (frames * 1000) / (now - lastStats || 1), inferMs: timings.length ? timings.reduce((a, b) => a + b, 0) / timings.length : 0, backend, maskAgeMs: maskFrames ? Math.round(maskAge / maskFrames) : null });\\n    frames = 0; lastStats = now; maskAge = 0; maskFrames = 0;\\n  }",
    "  frames++;\\n  const now = performance.now();\\n  if (!lastStats) lastStats = now;\\n  if (now - lastStats > 1000) {\\n    const elapsed = now - lastStats;\\n    post({ type: 'stats', fps: (frames * 1000) / elapsed, swapFps: (swaps * 1000) / elapsed, inferMs: timings.length ? timings.reduce((a, b) => a + b, 0) / timings.length : 0, modelMs: modelTimings.length ? modelTimings.reduce((a, b) => a + b, 0) / modelTimings.length : 0, backend, maskAgeMs: maskFrames ? Math.round(maskAge / maskFrames) : null });\\n    frames = 0; swaps = 0; lastStats = now; maskAge = 0; maskFrames = 0;\\n  }"
  ]
]);

console.log('Patched browser-inswapper with output frame FPS, completed swaps/sec, ONNX execution time, and full swap pipeline timing.');
