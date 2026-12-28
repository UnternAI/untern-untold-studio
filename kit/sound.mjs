// Sound made in code: a few sources that write into plain samples, a mixer with safe levels, one switch.
//
//   const sound = soundSwitch(button, (context, out) => mixer(context, { marble, pan }, out));
//   sound.mix?.follow({ at, breath });        in the page's draw(): beds rise and fall with their scene, cues fire on their moment
//   sound.mix?.hit("marble", { force: 0.4 }); when a hand or the picture strikes something
//
// A sound is { make(rate, seed), takes }: a function that returns samples, and how many different takes to prepare.
// A bed is { make, bed: true }: it goes round without a seam and is silent until it is given an amount.
// Both can be tied to the scroll: `scenes: [2, 3]` for a bed, `cue: 2.5` for a single sound. The numbers are `at` of kit/story.mjs.
// The same seed gives the same samples, also in Node, so a sound can be measured without a browser.
//
// recipe() and filter() are shorter versions, in plain JavaScript, of the synthesizer in plinkfx by Maximilian Feix, MIT,
// https://github.com/maximilianfeix/plinkfx (src/core/synth.ts). Put its licence file into the site.
import { clamp, dice, during, mix } from "./motion.mjs";

const TAU = Math.PI * 2;
const { sin, tan, exp, abs, min, max, round, ceil } = Math;
export const db = (x) => 10 ** (x / 20);
export const silence = (rate, seconds) => new Float32Array(ceil(rate * seconds));

// ── Sources. They add to `out`; times in seconds, `gain` 1 is full. ──

// A mode that rings: one tone of a struck thing. `fall`: seconds until a third is left. Rule of thumb: fall = t / f with t about 3 for
// wood, 12 for metal held in a hand, 130 for glass, 450 for free steel. `soft`: how long the two things touch; longer is duller.
export function ring(out, rate, { at = 0, f, fall, gain = 1, soft = 0.0004, phase = 0 }) {
  if (f > rate * 0.45) return;
  const from = round(at * rate);
  const until = min(out.length, from + ceil(fall * rate * 8));
  for (let i = from; i < until; i++) {
    const t = (i - from) / rate;
    out[i] += sin(TAU * f * t + phase) * exp(-t / fall) * gain * min(1, t / soft);
  }
}

// Noise through a band: air, breath, scraping, rain, the click of a contact. `f` may move to `to`. `env`: loudness at a time.
export function band(out, rate, { at = 0, long, f, to = f, q = 0.8, gain = 1, env = (t) => exp(-t / (long / 6)), roll }) {
  const pass = filter(rate, q, 1);
  const from = round(at * rate);
  const n = min(out.length - from, ceil(long * rate));
  for (let j = 0, e = 0; j < n; j++) {
    if (j % 16 === 0 || long < 0.2) e = env(j / rate);
    out[from + j] += pass(roll() * 2 - 1, f * (to / f) ** (j / n)) * gain * e;
  }
}

// A bubble: a short tone that climbs while it dies. Size is pitch: 3 mm is about 1100 Hz, 1 cm about 330 Hz. `wrap` for beds.
export function bubble(out, rate, { at = 0, f, fall = 0.012 + 10 / f, rise = 3, gain = 1, wrap = false }) {
  const from = round(at * rate);
  for (let j = 0, phase = 0, n = ceil(fall * 7 * rate); j < n; j++) {
    const i = wrap ? (from + j) % out.length : from + j;
    if (i >= out.length) return;
    const t = j / rate;
    phase += (TAU * f * (1 + rise * t)) / rate;
    out[i] += sin(phase) * exp(-t / fall) * gain * min(1, t / 0.0012);
  }
}

// A knock: a hard thing meets a body. `modes`: [ratio, fall, gain] of the body. A harder blow is louder and also brighter.
export function knock(out, rate, { at = 0, f, modes, force = 1, click = 0.4, roll }) {
  for (const [k, [ratio, fall, gain]] of modes.entries()) {
    const own = 1 + 0.01 * (roll() - 0.5); // never struck twice on the same spot
    const spot = 0.75 + 0.5 * roll();
    ring(out, rate, {
      at,
      f: f * ratio * own,
      fall,
      gain: gain * spot * force ** (1 + k * 0.25),
      soft: 0.0003 / max(force, 0.1),
      phase: roll(),
    });
  }
  band(out, rate, { at, long: 0.012, f: min(f * 3, 6000), gain: click * force ** 1.6, roll });
}

// A list of layers as plinkfx writes them (its folder library/ holds many): { wave, freq, to, a, h, d, shape, lp, bp, hp, … }.
// Not here: square, saw, metal and crunch waves, arp, fm, formant (these stop with an error); bits, echo, verb and gain of a sound are ignored.
export function recipe({ layers, vary = 0.4 }, rate, seed = 0) {
  const chance = dice(seed * 7919 + 17);
  const pitch = seed ? 2 ** (((chance() * 2 - 1) * vary) / 12) : 1;
  const long = (l) => (l.at ?? 0) + (l.a ?? 0.002) + (l.h ?? 0) + (l.d ?? 0.2);
  const out = silence(rate, max(...layers.map(long)) + 0.02);
  for (const [n, l] of layers.entries()) layer(l, out, rate, pitch, dice(seed * 1009 + n * 31 + 7));
  return out;
}
function layer(l, out, rate, pitch, roll) {
  const { wave = "sine", freq = 440, to = freq, curve = 1, h = 0, d = 0.2, shape = 2, q = Math.SQRT1_2, gain = 1, drive = 0 } = l;
  const { vib = [0, 0], damp = 0.998, blend = 0.5, modes = [1, 2.756, 5.404, 8.933] } = l;
  if (!["sine", "triangle", "noise", "pink", "brown", "modal", "pluck"].includes(wave))
    throw new Error(`recipe: wave "${wave}" is not here`);
  for (const k of ["arp", "fm", "formant"]) if (l[k]) throw new Error(`recipe: "${k}" is not here`);
  const a = max(l.a ?? 0.002, 0.001);
  const all = a + h + d;
  const from = round((l.at ?? 0) * rate);
  const n = min(round(all * rate), out.length - from);
  const passes = ["lp", "bp", "hp"].flatMap((k, mode) => (l[k] ? [[filter(rate, q, mode), l[k], l[`${k}To`] ?? l[k]]] : []));
  const string = new Float32Array(wave === "pluck" ? n + 1 : 0);
  const phases = modes.map(() => roll());
  let [phase, b0, b1, b2, brown] = [0, 0, 0, 0, 0];
  for (let i = 0; i < n; i++) {
    const t = i / rate;
    const f =
      freq * pitch * (to / freq) ** (1 - (1 - min(t / (l.sweep ?? all), 1)) ** curve) * 2 ** ((vib[1] * sin(TAU * vib[0] * t)) / 12);
    const w = roll() * 2 - 1;
    let s = w;
    if (wave === "sine") s = sin(TAU * phase);
    else if (wave === "triangle") s = 1 - 4 * abs(((phase + 0.25) % 1) - 0.5);
    else if (wave === "modal")
      s = modes.reduce((sum, m, j) => sum + (sin(TAU * (phases[j] + f * m * t)) * exp((-t * m * 4) / d)) / (j + 1), 0);
    else if (wave === "pink") {
      b0 = 0.99765 * b0 + w * 0.099046;
      b1 = 0.963 * b1 + w * 0.2965164;
      b2 = 0.57 * b2 + w * 1.0526913;
      s = (b0 + b1 + b2 + w * 0.1848) * 0.25;
    } else if (wave === "pluck") {
      const k = i - rate / f; // a burst of noise sent round a line one period long
      const j = Math.floor(k);
      if (j >= 1) s = blend * mix(string[j] + string[j - 1], string[j + 1] + string[j], k - j) * damp;
      string[i] = s;
    }
    brown = (brown + 0.02 * w) / 1.02;
    if (wave === "brown") s = 3.5 * brown;
    phase = (phase + f / rate) % 1;
    for (const [pass, start, end] of passes) s = pass(s, start * (end / start) ** (i / n));
    const x = (t - a - h) / d;
    s *= t < a ? t / a : x < 0 ? 1 : shape < 0 ? (exp(shape * x) - exp(shape)) / (1 - exp(shape)) : max(0, 1 - x) ** shape;
    out[from + i] += (drive ? Math.tanh(s * (1 + drive)) / Math.tanh(1 + drive) : s) * gain;
  }
}

// A two-pole filter that may move while it runs. mode 0 lets the low part through, 1 the band, 2 the high part.
function filter(rate, q, mode) {
  let [s1, s2] = [0, 0];
  return (x, f) => {
    const g = tan((Math.PI * clamp(f, 10, rate * 0.45)) / rate);
    const v1 = (s1 + g * (x - s2)) / (1 + g * (g + 1 / q));
    const v2 = s2 + g * v1;
    s1 = 2 * v1 - s1;
    s2 = 2 * v2 - s2;
    return mode === 0 ? v2 : mode === 1 ? v1 / q : x - v1 / q - v2;
  };
}

// ── The last step of every sound. ──

// One stroke: loudest point at `peak` dB, the end faded to nothing.
export function finish(out, rate, peak = -9) {
  const most = out.reduce((m, v) => max(m, abs(v)), 1e-9);
  const fade = rate * 0.03;
  return out.map((v, i) => (v / most) * db(peak) * min(1, (out.length - 1 - i) / fade));
}

// A bed without a seam: draw() writes one second more than needed, and that second is laid over the start.
// Bubbles and knocks go in afterwards, with `wrap`. Twelve seconds or more, or the ear finds the pattern.
export function endless(rate, seconds, draw) {
  const [n, over] = [round(rate * seconds), round(rate)];
  const long = new Float32Array(n + over);
  draw(long);
  return long.slice(0, n).map((v, i) => (i < over ? v * Math.sqrt(i / over) + long[n + i] * Math.sqrt(1 - i / over) : v));
}

// The end of every bed: evened out, so that no single swell jumps out, with the loudest point at 0.8.
export function even(out) {
  const power = Math.sqrt(out.reduce((sum, v) => sum + v * v, 0) / out.length) || 1;
  const pressed = out.map((v) => Math.tanh((v * 0.3) / power));
  const most = pressed.reduce((m, v) => max(m, abs(v)), 1e-9);
  return pressed.map((v) => (v * 0.8) / most);
}

// Uneven hills that close over the length of a bed: gusts, swells, the breathing of a machine. Use it as `env`.
export function swells(seconds, every, low, roll) {
  const hills = [];
  for (let t = 0; t < seconds; t += every * (0.55 + 0.9 * roll())) hills.push([t, 0.35 + 0.65 * roll(), every * (0.22 + 0.2 * roll())]);
  return (t) =>
    hills.reduce((sum, [middle, high, wide]) => {
      const off = abs((t % seconds) - middle);
      return sum + high * exp(-((min(off, seconds - off) / wide) ** 2) / 2);
    }, low);
}

// ── Playing. ──

const OFFLINE = (context) => typeof OfflineAudioContext !== "undefined" && context instanceof OfflineAudioContext;

// Levels: a sound may reach -6 dB, a bed lies `bedLevel` under it, and whatever comes together, nothing leaves louder than 0.9.
export function mixer(context, sounds, out = context.destination, { voices = 4, bedLevel = -14 } = {}) {
  const node = (to, gain) => {
    const g = new GainNode(context, { gain });
    g.connect(to);
    return g;
  };
  const curve = Float32Array.from({ length: 1025 }, (_, i) => {
    const x = i / 512 - 1;
    return abs(x) < 0.6 ? x : Math.sign(x) * (0.6 + 0.3 * Math.tanh((abs(x) - 0.6) / 0.3));
  });
  const guard = new WaveShaperNode(context, { curve });
  guard.connect(out);
  const takes = new Map();
  const beds = new Map();
  const last = Object.fromEntries(Object.keys(sounds).map((name) => [name, { at: -9, take: -1, spent: false }]));
  let live = [];
  let before = null;

  const buffer = (name, take) => {
    const key = `${name} ${take}`;
    if (!takes.has(key)) {
      const { make, bed, rate = bed ? 22050 : context.sampleRate } = sounds[name];
      const samples = make(rate, take + 1);
      const b = context.createBuffer(1, samples.length, rate);
      b.copyToChannel(samples, 0);
      takes.set(key, b);
    }
    return takes.get(key);
  };
  // Prepared one at a time, so that the click on the switch does not freeze the page.
  if (!OFFLINE(context)) {
    const jobs = Object.entries(sounds).flatMap(([name, s]) => Array.from({ length: s.bed ? 1 : (s.takes ?? 3) }, (_, i) => [name, i]));
    const next = () => {
      if (!jobs.length) return;
      buffer(...jobs.shift());
      setTimeout(next, 30);
    };
    setTimeout(next, 0);
  }

  const api = {
    // One stroke. Another take each time, never two within 60 ms, at most `voices` at once. A soft one is also duller.
    hit(name, { force = 1, at = context.currentTime } = {}) {
      const mine = last[name];
      if (at - mine.at < 0.06) return;
      mine.at = at;
      mine.take = (mine.take + 1) % (sounds[name].takes ?? 3);
      live = live.filter((v) => v.end > at);
      if (live.length >= voices) {
        const old = live.shift();
        old.gain.gain.setTargetAtTime(0, at, 0.02);
        old.source.stop(at + 0.15);
      }
      const gain = node(guard, clamp(force, 0, 1.2));
      const dull = new BiquadFilterNode(context, { type: "lowpass", frequency: mix(900, 18000, clamp(force) ** 1.5) });
      const source = new AudioBufferSourceNode(context, { buffer: buffer(name, mine.take) });
      source.connect(dull).connect(gain);
      source.start(at);
      live.push({ source, gain, end: at + source.buffer.duration });
    },
    // How present a bed is, 0 to 1. Call it as often as you like: it comes quickly and goes slowly, and it opens as it gets louder.
    bed(name, amount, { at = context.currentTime, slow } = {}) {
      if (!beds.has(name)) {
        if (amount <= 0) return;
        const gain = node(guard, 0);
        const tone = new BiquadFilterNode(context, { type: "lowpass", frequency: 600, Q: 0.4 });
        const source = new AudioBufferSourceNode(context, { buffer: buffer(name, 0), loop: true });
        source.connect(tone).connect(gain);
        source.start(at);
        beds.set(name, { gain, tone, amount: 0 });
      }
      const b = beds.get(name);
      if (amount === b.amount || (abs(amount - b.amount) < 0.01 && amount !== 0)) return;
      const pace = slow ?? (amount > b.amount ? 0.2 : 0.6);
      b.amount = amount;
      b.gain.gain.setTargetAtTime(db(bedLevel) * clamp(amount) ** 1.3, at, pace);
      b.tone.frequency.setTargetAtTime(mix(600, 9000, clamp(amount)), at, pace);
    },
    // Ties the sounds to the scroll. Beds follow their scenes and go quiet with `breath`. A cue fires once when the story passes it
    // in either direction, and not again before the reader has left that moment. Jumps over several scenes stay silent.
    follow({ at, breath = 1 }) {
      for (const [name, { bed, scenes, cue }] of Object.entries(sounds)) {
        if (bed && scenes) api.bed(name, during(at, scenes[0], scenes[1], 0.4) * breath);
        if (cue === undefined) continue;
        const mine = last[name];
        if (abs(at - cue) > 0.45) mine.spent = false;
        const passed = before !== null && abs(at - before) < 0.5 && (before - cue) * (at - cue) <= 0 && at !== before;
        if (passed && !mine.spent) {
          mine.spent = true;
          api.hit(name);
        }
      }
      before = at;
    },
  };
  return api;
}

// The one switch of the page, a real button. Off on every visit: before the first click there is no audio at all.
// `mix` is what start() returned while the sound is on, and null while it is off or the tab is hidden.
export function soundSwitch(button, start) {
  let [context, out, made, on] = [null, null, null, false];
  const settle = () => (on && !document.hidden ? context.resume() : context.suspend());
  button.setAttribute("aria-pressed", "false");
  button.addEventListener("click", () => {
    on = !on;
    button.setAttribute("aria-pressed", String(on));
    if (!context) {
      context = new AudioContext(); // only here, inside the click: browsers refuse it anywhere else
      out = new GainNode(context, { gain: 0 });
      out.connect(context.destination);
      made = start(context, out);
    }
    if (on) settle();
    out.gain.setTargetAtTime(on ? 1 : 0, context.currentTime, 0.1);
    if (!on) setTimeout(settle, 600); // fade first, then stop the machine
  });
  document.addEventListener("visibilitychange", () => context && settle());
  return {
    get mix() {
      return on && !document.hidden ? made : null;
    },
  };
}
