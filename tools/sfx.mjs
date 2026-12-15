// Synthesizes Clapy's sound effects from scratch into public/sfx/*.wav (48 kHz, 16-bit stereo).
// Nothing is sampled, so the sounds are free to use anywhere. Deterministic: same output every run.
//   node tools/sfx.mjs
import fs from "node:fs";
import path from "node:path";

const SR = 48000;
const OUT = path.resolve("public/sfx");
fs.mkdirSync(OUT, { recursive: true });

function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const len = (sec) => Math.round(sec * SR);
const stereo = (sec) => [new Float32Array(len(sec)), new Float32Array(len(sec))];

/** RBJ biquad with a cutoff that can change over time: f(tSeconds). */
function biquad(input, type, fAt, q = 0.9) {
  const out = new Float32Array(input.length);
  let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
  let b0 = 0, b1 = 0, b2 = 0, a1 = 0, a2 = 0;
  for (let i = 0; i < input.length; i++) {
    if (i % 32 === 0) {
      const f = Math.min(SR * 0.45, Math.max(20, fAt(i / SR)));
      const w = (2 * Math.PI * f) / SR;
      const cos = Math.cos(w);
      const alpha = Math.sin(w) / (2 * q);
      let nb0, nb1, nb2;
      if (type === "lowpass") {
        nb0 = (1 - cos) / 2; nb1 = 1 - cos; nb2 = (1 - cos) / 2;
      } else if (type === "highpass") {
        nb0 = (1 + cos) / 2; nb1 = -(1 + cos); nb2 = (1 + cos) / 2;
      } else {
        nb0 = alpha; nb1 = 0; nb2 = -alpha;
      }
      const a0 = 1 + alpha;
      b0 = nb0 / a0; b1 = nb1 / a0; b2 = nb2 / a0;
      a1 = (-2 * cos) / a0; a2 = (1 - alpha) / a0;
    }
    const x = input[i];
    const y = b0 * x + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2;
    x2 = x1; x1 = x; y2 = y1; y1 = y;
    out[i] = y;
  }
  return out;
}

function noise(sec, seed) {
  const r = rng(seed);
  const n = new Float32Array(len(sec));
  for (let i = 0; i < n.length; i++) n[i] = r() * 2 - 1;
  return n;
}

/** Sine whose frequency follows fAt(t); returns samples. */
function sweepSine(sec, fAt, shape = "sine") {
  const n = new Float32Array(len(sec));
  let ph = 0;
  for (let i = 0; i < n.length; i++) {
    ph += (2 * Math.PI * fAt(i / SR)) / SR;
    if (shape === "sine") n[i] = Math.sin(ph);
    else if (shape === "saw") n[i] = ((ph / (2 * Math.PI)) % 1) * 2 - 1;
    else n[i] = Math.sin(ph) >= 0 ? 1 : -1;
  }
  return n;
}

const expDecay = (t, tau) => Math.exp(-t / tau);
const expSweep = (a, b, T) => (t) => a * Math.pow(b / a, Math.min(1, t / T));

function mixInto([L, R], mono, { at = 0, gain = 1, pan = 0, envAt = () => 1, panAt = null } = {}) {
  const start = len(at);
  for (let i = 0; i < mono.length && start + i < L.length; i++) {
    const t = i / SR;
    const p = panAt ? panAt(t) : pan;
    const g = gain * envAt(t);
    const l = Math.cos(((p + 1) / 4) * Math.PI);
    const r = Math.sin(((p + 1) / 4) * Math.PI);
    L[start + i] += mono[i] * g * l;
    R[start + i] += mono[i] * g * r;
  }
}

function fadeEdges([L, R], inSec = 0.002, outSec = 0.01) {
  const a = len(inSec), b = len(outSec);
  for (const ch of [L, R]) {
    for (let i = 0; i < a && i < ch.length; i++) ch[i] *= i / a;
    for (let i = 0; i < b && i < ch.length; i++) ch[ch.length - 1 - i] *= i / b;
  }
}

function writeWav(name, buf, peakDb = -3, dir = OUT) {
  fadeEdges(buf);
  const [L, R] = buf;
  let peak = 0;
  for (const ch of [L, R]) for (const v of ch) peak = Math.max(peak, Math.abs(v));
  const gain = peak > 0 ? Math.pow(10, peakDb / 20) / peak : 1;
  const n = L.length;
  const data = Buffer.alloc(44 + n * 4);
  data.write("RIFF", 0); data.writeUInt32LE(36 + n * 4, 4); data.write("WAVE", 8);
  data.write("fmt ", 12); data.writeUInt32LE(16, 16); data.writeUInt16LE(1, 20); data.writeUInt16LE(2, 22);
  data.writeUInt32LE(SR, 24); data.writeUInt32LE(SR * 4, 28); data.writeUInt16LE(4, 32); data.writeUInt16LE(16, 34);
  data.write("data", 36); data.writeUInt32LE(n * 4, 40);
  for (let i = 0; i < n; i++) {
    data.writeInt16LE(Math.round(Math.max(-1, Math.min(1, L[i] * gain)) * 32767), 44 + i * 4);
    data.writeInt16LE(Math.round(Math.max(-1, Math.min(1, R[i] * gain)) * 32767), 46 + i * 4);
  }
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, `${name}.wav`), data);
  console.log(`${path.relative("public", path.join(dir, name))}.wav  ${(n / SR).toFixed(2)} s`);
}

const sat = (x, k = 1.5) => Math.tanh(k * x) / Math.tanh(k);

// ---------------------------------------------------------------------------------------------

function whoosh(T = 1.0, f0 = 300, f1 = 2600, seed = 1) {
  const buf = stereo(T);
  const n = biquad(noise(T, seed), "bandpass", expSweep(f0, f1, T * 0.75), 1.1);
  const peakAt = 0.62 * T;
  const envAt = (t) => (t < peakAt ? Math.pow(t / peakAt, 2.2) : Math.exp(-(t - peakAt) / (0.12 * T)));
  mixInto(buf, n, { envAt, panAt: (t) => -0.7 + 1.4 * (t / T) });
  return buf;
}

function hitMono(T, f0, f1, tau) {
  const body = sweepSine(T, expSweep(f0, f1, 0.16));
  const click = biquad(noise(0.012, 7), "highpass", () => 2500, 0.7);
  const out = new Float32Array(len(T));
  for (let i = 0; i < out.length; i++) out[i] = sat(body[i] * expDecay(i / SR, tau), 2);
  for (let i = 0; i < click.length; i++) out[i] += click[i] * 0.6 * expDecay(i / SR, 0.003);
  return out;
}

const sounds = {
  whoosh: () => [whoosh(), -3],
  "whoosh-reverse": () => {
    const [L, R] = whoosh(1.0, 300, 2600, 2);
    return [[L.reverse(), R.reverse()], -3];
  },
  swoosh: () => [whoosh(0.45, 800, 5200, 3), -3],
  "swish-up": () => {
    const T = 0.6;
    const buf = stereo(T);
    const n = biquad(noise(T, 4), "bandpass", expSweep(1500, 8500, T), 1.4);
    mixInto(buf, n, { envAt: (t) => Math.pow(t / T, 1.6) * (t > T - 0.04 ? (T - t) / 0.04 : 1), panAt: (t) => 0.4 - 0.8 * (t / T) });
    return [buf, -4];
  },
  hit: () => {
    const T = 0.9;
    const buf = stereo(T);
    mixInto(buf, hitMono(T, 125, 42, 0.22));
    return [buf, -1];
  },
  impact: () => {
    const T = 1.4;
    const buf = stereo(T);
    mixInto(buf, hitMono(T, 95, 34, 0.35));
    const crush = biquad(noise(T, 5), "lowpass", expSweep(2200, 160, 0.5), 0.8);
    mixInto(buf, crush, { gain: 0.5, envAt: (t) => expDecay(t, 0.18) });
    return [buf, -1];
  },
  "bass-drop": () => {
    const T = 1.8;
    const buf = stereo(T);
    const s = sweepSine(T, expSweep(92, 28, 1.3));
    mixInto(buf, s.map((v, i) => sat(v * expDecay(i / SR, 0.7), 1.8)));
    return [buf, -1.5];
  },
  tick: () => {
    const T = 0.07;
    const buf = stereo(T);
    mixInto(buf, sweepSine(T, () => 3200), { envAt: (t) => expDecay(t, 0.012) });
    mixInto(buf, biquad(noise(T, 6), "highpass", () => 4000), { gain: 0.3, envAt: (t) => expDecay(t, 0.004) });
    return [buf, -6];
  },
  click: () => {
    const T = 0.04;
    const buf = stereo(T);
    mixInto(buf, biquad(noise(T, 8), "bandpass", () => 3200, 0.8), { envAt: (t) => expDecay(t, 0.006) });
    return [buf, -6];
  },
  pop: () => {
    const T = 0.2;
    const buf = stereo(T);
    mixInto(buf, sweepSine(T, expSweep(950, 260, 0.08)), { envAt: (t) => expDecay(t, 0.05) });
    return [buf, -4];
  },
  ding: () => {
    const T = 1.5;
    const buf = stereo(T);
    for (const [f, g, tau] of [[1318.5, 1, 0.5], [2637, 0.35, 0.3], [3955.5, 0.12, 0.2], [5274, 0.06, 0.12]]) {
      mixInto(buf, sweepSine(T, () => f), { gain: g, envAt: (t) => Math.min(1, t / 0.003) * expDecay(t, tau) });
    }
    return [buf, -4];
  },
  sparkle: () => {
    const T = 1.0;
    const buf = stereo(T);
    const r = rng(9);
    for (let k = 0; k < 16; k++) {
      const f = 3000 + r() * 4500;
      mixInto(buf, sweepSine(0.15, () => f), { at: r() * 0.8, gain: 0.3 + r() * 0.5, pan: r() * 1.6 - 0.8, envAt: (t) => Math.min(1, t / 0.002) * expDecay(t, 0.05) });
    }
    return [buf, -5];
  },
  glitch: () => {
    const T = 0.6;
    const buf = stereo(T);
    const r = rng(11);
    let t = 0;
    while (t < T - 0.03) {
      const d = 0.02 + r() * 0.035;
      const f = 80 + r() * 1400;
      const sq = sweepSine(d, () => f, "square").map((v) => Math.round(v * 3) / 3);
      if (r() > 0.2) mixInto(buf, sq, { at: t, gain: 0.5 + r() * 0.5, pan: r() * 1.4 - 0.7 });
      if (r() > 0.55) mixInto(buf, noise(d, Math.floor(r() * 1e6)).map((v) => Math.round(v * 2) / 2), { at: t, gain: 0.35 });
      t += d;
    }
    return [buf, -4];
  },
  riser: () => {
    const T = 2.2;
    const buf = stereo(T);
    const envAt = (t) => Math.pow(t / T, 2.4) * (t > T - 0.05 ? (T - t) / 0.05 : 1);
    mixInto(buf, biquad(noise(T, 12), "bandpass", expSweep(200, 4200, T), 1.3), { envAt });
    mixInto(buf, biquad(sweepSine(T, expSweep(110, 880, T), "saw"), "lowpass", expSweep(600, 5000, T)), { gain: 0.35, envAt });
    return [buf, -3];
  },
  shutter: () => {
    const T = 0.3;
    const buf = stereo(T);
    for (const at of [0, 0.075]) {
      mixInto(buf, biquad(noise(0.03, 13 + at * 100), "bandpass", () => 2600, 0.9), { at, envAt: (t) => expDecay(t, 0.006) });
      mixInto(buf, sweepSine(0.05, () => 180), { at, gain: 0.4, envAt: (t) => expDecay(t, 0.012) });
    }
    return [buf, -4];
  },
  type: () => {
    const T = 1.2;
    const buf = stereo(T);
    const r = rng(17);
    let t = 0.02;
    while (t < T - 0.05) {
      mixInto(buf, biquad(noise(0.04, Math.floor(r() * 1e6)), "bandpass", () => 2200 + r() * 1800, 1.2), { at: t, gain: 0.7, pan: r() * 0.6 - 0.3, envAt: (x) => expDecay(x, 0.008) });
      mixInto(buf, sweepSine(0.05, () => 170 + r() * 40), { at: t, gain: 0.35, envAt: (x) => expDecay(x, 0.015) });
      t += 0.07 + r() * 0.09;
    }
    return [buf, -6];
  },
};

for (const [name, make] of Object.entries(sounds)) {
  const [buf, peak] = make();
  writeWav(name, buf, peak);
}

// A demo beat for audio-reactive elements: 8 s at 120 BPM (kick, hats, bass line).
{
  const T = 8;
  const buf = stereo(T);
  const beat = 0.5;
  const kick = hitMono(0.45, 140, 45, 0.12);
  const r = rng(21);
  const bassNotes = [55, 55, 65.4, 49, 55, 73.4, 65.4, 49];
  for (let b = 0; b < T / beat; b++) {
    const at = b * beat;
    mixInto(buf, kick, { at, gain: b % 4 === 0 ? 1 : 0.85 });
    mixInto(buf, biquad(noise(0.06, 100 + b), "highpass", () => 7000), { at: at + beat / 2, gain: 0.25, pan: r() * 0.6 - 0.3, envAt: (t) => expDecay(t, 0.02) });
    if (b % 2 === 1) mixInto(buf, biquad(noise(0.2, 200 + b), "bandpass", () => 1800, 0.7), { at, gain: 0.45, envAt: (t) => expDecay(t, 0.06) });
    const f = bassNotes[b % bassNotes.length];
    mixInto(buf, biquad(sweepSine(beat * 0.9, () => f, "saw"), "lowpass", () => 400), { at, gain: 0.35, envAt: (t) => Math.min(1, t / 0.01) * expDecay(t, 0.25) });
  }
  writeWav("demo-beat", buf, -2, path.resolve("public/audio"));
}
