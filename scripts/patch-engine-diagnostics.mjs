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
  "| { type: 'stats'; fps: number; inferMs: number; backend: Backend }",
  "| { type: 'stats'; fps: number; swapFps: number; inferMs: number; modelMs: number; backend: Backend }"
]]);

await patch('index.ts', [[
  'export type Stats = { fps: number; inferMs: number; backend: Backend; latencyMs: number };',
  'export type Stats = { fps: number; swapFps: number; inferMs: number; modelMs: number; backend: Backend; latencyMs: number };'
]]);

await patch('worker.ts', [
  [
    'const timings: number[] = [];',
    `const timings: number[] = []; // full face-swap pipeline, including CPU preparation/compositing
const modelTimings: number[] = []; // ONNX model execution only`
  ],
  [
    'let frames = 0, lastStats = 0;',
    'let frames = 0, swaps = 0, lastStats = 0;'
  ],
  [
    '  const o = await exclusive(() => swapper!.run(toFloats(original, 0, 255), latent));',
    `  const input = toFloats(original, 0, 255);
  const o = await exclusive(async () => {
    const modelStart = performance.now();
    const result = await swapper!.run(input, latent);
    modelTimings.push(performance.now() - modelStart);
    if (modelTimings.length > 30) modelTimings.shift();
    return result;
  });`
  ],
  [
    '  const { image, uv } = await swapAt(liveRegion, local, latent, \'live\', latestMask && { mask: latestMask, w, h });',
    `  const { image, uv } = await swapAt(liveRegion, local, latent, 'live', latestMask && { mask: latestMask, w, h });
  swaps++; // count only completed face replacements, not camera frames`
  ],
  [
    '  if (now - lastStats > 1000) {',
    '  if (!lastStats) lastStats = now;\n  if (now - lastStats > 1000) {'
  ],
  [
    "    post({ type: 'stats', fps: (frames * 1000) / (now - lastStats || 1), inferMs: timings.length ? timings.reduce((a, b) => a + b, 0) / timings.length : 0, backend });",
    "    const elapsed = now - lastStats;\n    post({ type: 'stats', fps: (frames * 1000) / elapsed, swapFps: (swaps * 1000) / elapsed, inferMs: timings.length ? timings.reduce((a, b) => a + b, 0) / timings.length : 0, modelMs: modelTimings.length ? modelTimings.reduce((a, b) => a + b, 0) / modelTimings.length : 0, backend });"
  ],
  [
    '    frames = 0; lastStats = now;',
    '    frames = 0; swaps = 0; lastStats = now;'
  ]
]);

console.log('Patched pinned browser-inswapper with output frame FPS, completed swaps/sec, ONNX execution time, and full swap pipeline timing.');
