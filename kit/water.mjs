// Water in one pass: the scene is drawn into a picture with depth, then every pixel is asked how much water lies in front of it.
//
//   const sea = water(THREE, stage, { colour: 0x2f6f6a, clear: 2.5, depth: 1.2, wind: 0.3 });
//   sea.touch(x, z, 0.8);  sea.stir(0.6, x, z);      something falls in, something moves on the ground
//   sea.step(dt);  sea.draw({ life, breath });       in the page's own draw(), in place of stage.render()
//
// The surface lies at y = 0, the ground at y = -depth. Ground, walls and things are yours: put them into stage.scene.
// Metres and seconds, so that waves run at their true speed. A bath tub is `length: 0.15`, a lake `length: 3`.
// For a cut through the water, as behind glass, give `box: { x: [-2, 2], z: [-3, 1] }` and look at it from outside, from any side.
// Silt lies on the ground, rises where it is stirred, and sinks grain by grain when left alone. It remembers, so it is stepped:
// the same calls and the same number of steps give the same picture. `settle(steps)` does that for the stand and for stills.
//
// The functions fresnelDielectric and causticLace, and the wave speed for a given depth, come from shader-skills by gokayfem, MIT,
// https://github.com/gokayfem/shader-skills (skills/shader-art-coding/glsl/water.glsl). Put its licence file into the site.
import { clamp, dice, mix, smooth, span } from "./motion.mjs";

const [WAVES, RINGS, TICK, TAU] = [7, 6, 1 / 30, Math.PI * 2];
const [NX, NY, NZ] = [32, 12, 20]; // the silt grid: coarse, the shader adds the fine part
const COLOURS = ["colour", "siltColour", "sky", "horizon", "sunColour"];

const FRAGMENT = /* glsl */ `precision highp sampler3D; varying vec2 vUv;
const float TAU = 6.28318530718;
uniform sampler2D tWorld, tDepth; uniform sampler3D tSilt, tCloud; uniform vec2 nearFar, res;
uniform mat4 seen, turn; uniform vec4 lens; uniform vec3 eye, boxLo, boxHi, siltLo, siltHi;
uniform vec3 colour, siltColour, absorb, sky, horizon, sun, sunColour; uniform float life, lace, ownSky;
uniform vec4 wave[${WAVES}]; uniform vec4 ring[${RINGS}]; // wave: kx, kz, height, phase now   ring: x, z, age, force
// height, slope x, slope z. foot: the size of a pixel on the water. Waves smaller than that are left out: they would only sparkle like sand.
vec4 surface(vec2 p, float foot) {
  vec3 w = vec3(0.0); float lost = 0.0;
  float gust = 0.45 + 1.1 * texture(tCloud, vec3(p * 0.09 + life * 0.012, 0.5)).r; // wind comes in patches
  vec2 bow = (texture(tCloud, vec3(p * 0.21, 0.3)).gb - 0.5) * 0.5; // no wave is straight: parallel lines read as cloth
  for (int i = 0; i < ${WAVES}; i++) {
    vec2 k = wave[i].xy; float size = length(k), keep = smoothstep(2.0, 6.0, TAU / size / foot), a = wave[i].z * (i > 1 ? gust : 1.0);
    float ph = dot(k, p + bow * min(1.0, 5.0 / size)) + wave[i].w;
    w += keep * vec3(a * sin(ph), a * cos(ph) * k); lost += (1.0 - keep) * a * size;
  }
  for (int i = 0; i < ${RINGS}; i++) {
    float t = ring[i].z; if (ring[i].w <= 0.0 || t > 5.0) continue;
    vec2 d = p - ring[i].xy; float r = length(d) + 1e-4, q = r - 0.40 * t, wide = 0.055 + 0.075 * t, k = TAU / (0.085 + 0.035 * t);
    float a = ring[i].w * 0.021 * exp(-q * q / (wide * wide) - 0.6 * t) / (1.0 + 1.6 * r) * smoothstep(1.5, 4.0, TAU / k / foot);
    w += vec3(a * cos(k * q), (-a * k * sin(k * q) - 2.0 * q / (wide * wide) * a * cos(k * q)) * d / r);
  }
  return vec4(w, lost);
}
float fresnelDielectric(float cosIncident, float ei, float et) {
  float ci = clamp(abs(cosIncident), 0.0, 1.0), sinT2 = (ei * ei) / (et * et) * max(0.0, 1.0 - ci * ci);
  if (sinT2 >= 1.0) return 1.0; float ct = sqrt(max(0.0, 1.0 - sinT2));
  float rs = (ei * ci - et * ct) / max(ei * ci + et * ct, 1e-6), rp = (et * ci - ei * ct) / max(et * ci + ei * ct, 1e-6);
  return clamp(0.5 * (rs * rs + rp * rp), 0.0, 1.0);
}
float causticLace(vec2 p, float time, float footprint) {
  vec2 q = p + 0.22 * vec2(sin(1.7 * p.y + time), cos(1.3 * p.x - 0.7 * time));
  float f = sin(2.9 * q.x + q.y) + 0.80 * sin(2.6 * q.y - 1.2 * q.x), width = clamp(2.0 * footprint, 0.015, 0.30);
  return mix(1.0 - smoothstep(0.055, 0.055 + width, abs(f)), 0.085, smoothstep(0.08, 0.32, footprint));
}
float dither(vec2 p) { return fract(52.9829189 * fract(dot(p, vec2(0.06711056, 0.00583715)))); }
float deepAt(vec2 uv) { float d = texture2D(tDepth, uv).r; return nearFar.x * nearFar.y / (nearFar.y - d * (nearFar.y - nearFar.x)); }
vec3 skyAt(vec3 d) { return mix(horizon, sky, sqrt(clamp(d.y, 0.0, 1.0))) + sunColour * 0.22 * pow(max(dot(d, sun), 0.0), 24.0); }
// What stands on the shore, seen in the surface: walk along the mirrored ray until it is behind something, then look closer.
float behind(vec3 p, out vec2 uv) {
  vec4 q = seen * vec4(p, 1.0); uv = q.xy / q.w * 0.5 + 0.5;
  return q.w <= 0.0 || any(notEqual(uv, clamp(uv, 0.0, 1.0))) ? -1e3 : q.w - deepAt(uv);
}
vec3 mirrored(vec3 at, vec3 r, vec3 miss) {
  float s = 0.03, before = 0.0; vec2 uv;
  for (int i = 0; i < 18; i++) {
    float gap = behind(at + r * s, uv); if (gap < -9e2) break;
    if (gap > 0.0 && gap < 0.1 + (s - before) * 1.4) {
      for (int j = 0; j < 5; j++) { float half_ = 0.5 * (before + s); if (behind(at + r * half_, uv) > 0.0) s = half_; else before = half_; }
      if (behind(at + r * s, uv) > 0.15 + s * 0.05) return miss;
      vec2 edge = smoothstep(vec2(0.0), vec2(0.08), uv) * smoothstep(vec2(0.0), vec2(0.08), 1.0 - uv);
      return mix(miss, texture2D(tWorld, uv).rgb, edge.x * edge.y);
    }
    before = s; s *= 1.45;
  }
  return miss;
}
// Silt at a point, per metre. It hangs in flat layers, thin at the top: no curls, curls are what smoke does.
float siltAt(vec3 p) {
  float body = texture(tSilt, (p - siltLo) / (siltHi - siltLo)).r;
  float layers = texture(tCloud, vec3(p.x * 0.16, p.y * 0.85, p.z * 0.16) + vec3(life * 0.004, 0.0, 0.0)).r;
  float puff = texture(tCloud, p * vec3(0.7, 1.1, 0.7) + 0.37).g, grain = texture(tCloud, p * 6.0).b;
  return 7.0 * body * mix(0.15, 1.7, smoothstep(0.3, 0.7, 0.6 * layers + 0.4 * puff)) * (0.45 + 1.1 * grain);
}
vec3 lightAt(vec3 p) {
  float down = max(-p.y, 0.0), above = siltAt(p + vec3(0.0, 0.16, 0.0));
  float beam = texture(tCloud, vec3((p.xz - sun.xz / max(sun.y, 0.3) * p.y) * 0.8, life * 0.02)).g;
  vec3 day = 0.45 * mix(horizon, sky, 0.5) + 0.75 * sunColour * mix(1.0, 0.35 + 1.3 * beam, exp(-down * 0.8) * 0.7);
  return day * exp(-absorb * down * 0.8 - 0.16 * above);
}
// From a point in the water along a ray: what is left of the thing behind, plus the light the water itself throws back.
vec3 through(vec3 from, vec3 d, float far, vec3 last) {
  vec3 left = vec3(1.0), sum = vec3(0.0); float jitter = dither(gl_FragCoord.yx + 3.0), before = 0.0;
  for (int i = 0; i < 9; i++) {
    float a = float(i + 1) / 9.0, next = far * a * mix(a, 1.0, 0.35), step_ = next - before;
    vec3 p = from + d * (before + step_ * jitter);
    float s = siltAt(p); vec3 out_ = absorb + s, keep = exp(-out_ * step_);
    sum += left * (1.0 - keep) * mix(colour, siltColour, s / (s + absorb.g)) * lightAt(p);
    left *= keep; before = next;
  }
  return sum + left * last;
}
// Things under water get less light, red goes first, and the waves write bright lines on them.
vec3 sunk(vec3 c, vec3 hit, float foot) {
  float down = max(-hit.y, 0.0); vec2 p = (hit.xz - sun.xz / max(sun.y, 0.3) * hit.y) * 3.2;
  float net = causticLace(p, life * 0.8, 0.06 + foot * 3.2) + 0.5 * causticLace(p.yx * 1.31 + 4.0, life * 0.67, 0.08 + foot * 4.2);
  net *= 0.3 + 1.5 * texture(tCloud, vec3(p * 0.13, life * 0.03)).g;
  float shade = exp(-0.3 * siltAt(hit + vec3(0.0, 0.2, 0.0)));
  return c * exp(-absorb * down * 0.7) * (1.0 + sunColour * lace * shade * (net - 0.18) * smoothstep(0.0, 0.25, down) * exp(-down * 0.5));
}
void main() {
  vec3 dir = mat3(turn) * vec3((vUv * 2.0 - 1.0 + lens.zw) / lens.xy, -1.0); // eye + dir * depth is a point in the world
  float len = length(dir), leave = deepAt(vUv), perPixel = 2.0 / (lens.y * res.y);
  vec3 d = dir / len, c = ownSky > 0.5 && leave > nearFar.y * 0.98 ? skyAt(d) : texture2D(tWorld, vUv).rgb;
  vec3 way = mix(dir, vec3(1e-5), lessThan(abs(dir), vec3(1e-5))), a = (boxLo - eye) / way, b = (boxHi - eye) / way, lo = min(a, b), hi = max(a, b);
  float enter = max(max(max(lo.x, lo.y), lo.z), 0.0), end = min(min(min(hi.x, hi.y), hi.z), leave);
  if (enter < end) {
    vec3 face = eye + dir * enter;
    float px = max(perPixel * enter, 1e-5), under = surface(face.xz, px).x - face.y;
    if (under < px && dir.y < 0.0) { // through the air first, then onto the surface
      float at = max(-eye.y / dir.y, enter);
      for (int i = 0; i < 2; i++) at = mix(at, max((surface((eye + dir * at).xz, perPixel * at * 2.0).x - eye.y) / dir.y, enter), 0.8);
      if (at < end) {
        vec3 p = eye + dir * at; vec4 w = surface(p.xz, perPixel * at / sqrt(max(-d.y, 0.02)));
        vec3 n = normalize(vec3(-w.y, 1.0, -w.z)), r = reflect(d, n);
        r.y = abs(r.y) + 0.35 * w.w; r = normalize(r); // waves too small to see still tilt the mirror towards the sky
        // The ground is seen through a bent window. Where the bend would show something above the water, look straight.
        vec2 bent = vUv + ((n - vec3(0.0, 1.0, 0.0)) * mat3(turn)).xy * lens.xy * 0.12 * min((leave - at) * len, 1.2) / max(at, 0.2);
        float there = deepAt(bent);
        vec3 bdir = mat3(turn) * vec3((bent * 2.0 - 1.0 + lens.zw) / lens.xy, -1.0);
        if (there < at || (eye + bdir * there).y > -0.01) { bent = vUv; there = leave; bdir = dir; }
        vec3 below = there < nearFar.y * 0.9 ? sunk(texture2D(tWorld, bent).rgb, eye + bdir * there, perPixel * there) : colour * 0.3;
        below = through(p, normalize(mix(d, vec3(0.0, -1.0, 0.0), 0.15)), clamp((min(there, end + 0.3) - at) * len, 0.0, 12.0), below);
        float f = fresnelDielectric(dot(n, -d), 1.0, 1.333);
        float spark = pow(max(dot(r, sun), 0.0), mix(1400.0, 160.0, clamp(w.w * 6.0, 0.0, 1.0)));
        c = mix(below, mirrored(p, r, skyAt(r)), f) + sunColour * spark * 5.0 * f;
      }
    }
    if (under > -px) { // straight into the water, through the cut
      float far = end - enter; vec3 q = eye + dir * end;
      vec3 back = leave <= end + 0.001 && leave < nearFar.y * 0.9 ? sunk(c, q, perPixel * end) : colour * lightAt(q);
      if (dir.y > 0.0) { // the surface from below: a window straight up, a mirror of the deep at a flat angle
        float up = -face.y / dir.y;
        if (up < far) {
          vec3 p = face + dir * up; vec4 w = surface(p.xz, perPixel * (enter + up) / sqrt(max(d.y, 0.02)));
          vec3 n = normalize(vec3(w.y, -1.0, w.z)), out_ = refract(d, n, 1.333), r = reflect(d, n);
          float f = fresnelDielectric(dot(n, -d), 1.333, 1.0);
          back = mix(skyAt(out_), mirrored(p, r, colour * lightAt(p - vec3(0.0, 0.25, 0.0)) * 0.8), f);
          far = up;
        }
      }
      vec3 wet = through(face, d, min(far * len, 12.0), back);
      // Where water meets glass there is one thin bright line, about two pixels, and nothing else: a wider one becomes a hem.
      float off = (under - px) / (px * 0.9 + 0.0012), line = exp(-off * off);
      c = mix(c, mix(wet, horizon, 0.6 * line), smoothstep(-px, px, under));
    }
  }
  gl_FragColor = vec4(c, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  gl_FragColor.rgb += (dither(gl_FragCoord.xy) - 0.5) / 200.0;
}`;

// A block of soft noise that repeats on all sides: three independent fields, from large to small.
function clouds(THREE, size = 40) {
  const data = new Uint8Array(size ** 3 * 4);
  for (const [channel, large] of [4, 5, 10].entries()) {
    const sum = new Float32Array(size ** 3);
    for (const cells of [large, large * 2]) {
      const grid = Float32Array.from({ length: cells ** 3 }, dice(97 * (channel + 1) + cells));
      const at = (x, y, z) => grid[(x % cells) + cells * ((y % cells) + cells * (z % cells))];
      const axis = Array.from({ length: size }, (_, i) => [Math.floor((i / size) * cells), smooth(((i / size) * cells) % 1)]);
      let i = 0;
      for (const [z, c] of axis)
        for (const [y, b] of axis)
          for (const [x, a] of axis) {
            const flat = (k) => mix(mix(at(x, y, k), at(x + 1, y, k), a), mix(at(x, y + 1, k), at(x + 1, y + 1, k), a), b);
            sum[i++] += mix(flat(z), flat(z + 1), c) * (cells > large ? 0.35 : 0.65);
          }
    }
    for (let i = 0; i < sum.length; i++) data[i * 4 + channel] = 255 * span(sum[i], 0.15, 0.85);
  }
  return block(THREE, data, [size, size, size], THREE.RGBAFormat, THREE.RepeatWrapping);
}
function block(THREE, data, sides, format, wrap) {
  const t = new THREE.Data3DTexture(data, ...sides);
  Object.assign(t, { format, wrapS: wrap, wrapT: wrap, wrapR: wrap, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter });
  t.unpackAlignment = 1;
  t.needsUpdate = true;
  return t;
}

const calm = (breath) => mix(0.3, 1, breath); // how high the waves stay when nobody is there

export function water(THREE, stage, options = {}) {
  const set = {
    colour: 0x3f716c, // what a deep place looks like
    clear: 2.5, // metres one can see through it: 0.3 a pool after rain, 2.5 a lake, 15 a reef
    depth: 1.2,
    wind: 0.3, // 0 a mirror, 1 as rough as it gets without foam
    from: 0.5, // where the wind blows to, in radians
    length: 1.1, // the longest wave, in metres
    silt: 0.6, // how much lies on the ground and can be stirred up; 0 for clean stone
    siltColour: 0x94856c,
    fall: 0.09, // metres a second. True silt needs hours: this is a slow film played fast
    sky: 0x7fa6bd,
    horizon: 0xdfe6e2,
    sun: [0.5, 0.7, -0.4], // towards the sun
    sunColour: 0xffe9c4,
    lace: 0.8, // bright lines on the ground
    box: null,
    area: null, // where silt lies: { x: [-4, 4], z: [-4, 4] }. Without it: the box, or four metres around the middle
    seed: 7,
    ...options,
  };
  const { renderer, scene, camera } = stage;
  const { depth, box, silt, seed } = set;
  const { x, z } = set.area ?? box ?? { x: [-4, 4], z: [-4, 4] };
  const size = new THREE.Vector2();
  const world = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4, depthTexture: new THREE.DepthTexture(4, 4) });

  // Silt: how much hangs in every cell, how much lies under it, and how strongly the water there is moving.
  const [hang, bed, force] = [NX * NY * NZ, NX * NZ, NX * NZ].map((n) => new Float32Array(n));
  const bytes = new Uint8Array(hang.length);
  const tSilt = block(THREE, bytes, [NX, NY, NZ], THREE.RedFormat, THREE.ClampToEdgeWrapping);
  const rings = Array.from({ length: RINGS }, () => ({ x: 0, z: 0, born: -99, force: 0 }));
  let [ticks, rest, turn, changed, asleep] = [0, 0, 0, true, true];
  const clock = () => ticks * TICK + rest;

  const u = { life: 0, lace: 0, ownSky: 0, tSilt, tCloud: clouds(THREE), tWorld: world.texture, tDepth: world.depthTexture, res: size };
  for (const n of ["eye", "boxLo", "boxHi", "siltLo", "siltHi", "absorb", "sun"]) u[n] = new THREE.Vector3();
  for (const n of COLOURS) u[n] = new THREE.Color();
  for (const n of ["seen", "turn"]) u[n] = new THREE.Matrix4();
  const fours = (length) => Array.from({ length }, () => new THREE.Vector4());
  Object.assign(u, { wave: fours(WAVES), ring: fours(RINGS), lens: new THREE.Vector4(), nearFar: new THREE.Vector2() });
  u.boxLo.set(box?.x[0] ?? -1e4, -depth - 0.5, box?.z[0] ?? -1e4);
  u.boxHi.set(box?.x[1] ?? 1e4, 1e4, box?.z[1] ?? 1e4);
  u.siltLo.set(x[0], -depth, z[0]);
  u.siltHi.set(x[1], 0, z[1]);
  const uniforms = Object.fromEntries(Object.entries(u).map(([k, value]) => [k, { value }]));
  const vertexShader = "varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }";
  const pass = new THREE.ShaderMaterial({ uniforms, vertexShader, fragmentShader: FRAGMENT, depthTest: false, depthWrite: false });
  const sheet = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), pass);
  const flat = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

  // The grains one can see one by one. They live in the scene, so things hide them and the water dims them.
  const many = Math.round(3600 * clamp(silt));
  const [place, tints, pace] = [many * 3, many * 3, many].map((n) => new Float32Array(n));
  const dots = new THREE.PointsMaterial({ size: 0.017, vertexColors: true });
  const grains = new THREE.Points(new THREE.BufferGeometry(), dots);
  grains.geometry.setAttribute("position", new THREE.BufferAttribute(place, 3)).setAttribute("color", new THREE.BufferAttribute(tints, 3));
  grains.frustumCulled = sheet.frustumCulled = false;
  scene.add(grains);

  // Waves run roughly with the wind, each shorter than the last; long ones need more wind. Phases never depend on the wind.
  let waves = [];
  function change(next = {}) {
    Object.assign(set, next);
    const roll = dice(seed);
    waves = Array.from({ length: WAVES }, (_, i) => {
      const k = TAU / (set.length * 0.63 ** i * (0.92 + 0.16 * roll()));
      const way = set.from + (i % 2 ? 1 : -1) * (0.2 + 1.1 * roll());
      const high = ((0.1 * 0.87 ** i) / k) * Math.min(1, set.wind * (0.8 + 0.3 * i)) * (0.35 + 0.65 * set.wind);
      return { kx: k * Math.cos(way), kz: k * Math.sin(way), high, speed: Math.sqrt(9.81 * k * Math.tanh(k * depth)), start: roll() * TAU };
    });
    for (const name of COLOURS) u[name].set(set[name]);
    u.sun.fromArray(set.sun).normalize();
    const parts = u.colour.toArray();
    // Water takes the colours it does not have; a little of every colour is lost on the way.
    u.absorb.fromArray(parts.map((c) => ((1.3 - Math.sqrt(c / Math.max(...parts, 0.01))) * 1.9) / set.clear));
    uniforms.lace.value = set.lace;
  }
  function reset() {
    const roll = dice(seed + 1);
    const tint = u.siltColour.toArray();
    ticks = rest = turn = 0;
    asleep = changed = true;
    hang.fill(0);
    force.fill(0);
    bed.fill(silt);
    for (const r of rings) r.force = 0;
    for (let i = 0; i < many; i++) {
      place.set([mix(...x, roll()), 0.004 - depth, mix(...z, roll())], i * 3);
      pace[i] = 0.4 + 1.2 * roll() ** 2;
      const bright = 0.5 + 1.6 * roll();
      for (let c = 0; c < 3; c++) tints[i * 3 + c] = tint[c] * bright;
    }
  }

  // Every cell trades with its neighbour: `share` of the difference moves over.
  const trade = (i, j, share) => {
    const flow = (hang[i] - hang[j]) * share;
    hang[i] -= flow;
    hang[j] += flow;
  };
  const cell = (v, [a, b], n) => clamp(Math.floor(((v - a) / (b - a)) * n), 0, n - 1);
  function tick() {
    ticks++;
    if (asleep) return; // nothing hangs, nothing moves: a page at rest pays nothing for its silt
    asleep = changed = true;
    const sink = Math.min(0.9, (set.fall * TICK * NY) / depth);
    for (let f = 0; f < force.length; f++) {
      force[f] *= 1 - TICK / 0.9;
      const up = Math.min(0.45, force[f] * TICK * 13);
      const lift = bed[f] * Math.min(0.5, force[f] * TICK * 1.8);
      const ground = (f % NX) + NX * NY * Math.floor(f / NX);
      bed[f] -= lift;
      hang[ground] += lift;
      if (force[f] > 0.01 || hang[ground] > 0.004) asleep = false;
      for (let y = 0, i = ground; y < NY; y++, i += NX) {
        const drop = hang[i] * sink;
        hang[i] -= drop;
        if (y) hang[i - NX] += drop;
        else bed[f] += drop;
        if (y < NY - 1) trade(i, i + NX, up);
        if (f % NX < NX - 1) trade(i, i + 1, 0.01 + up * 0.25);
      }
    }
    for (let i = 0, k = 0; i < many; i++, k += 3) {
      const e = force[cell(place[k], x, NX) + NX * cell(place[k + 2], z, NZ)];
      const own = Math.sin(ticks * TICK * (0.9 + pace[i]) + i * 2.4);
      const y = place[k + 1] + (e * (0.8 + 0.6 * own) - set.fall * (0.5 + pace[i])) * TICK;
      const loose = y > 0.01 - depth ? (0.04 + e * 0.35) * TICK : 0;
      if (loose) asleep = false;
      place[k] = clamp(place[k] + loose * own, ...x);
      place[k + 1] = clamp(y, 0.004 - depth, -0.02);
      place[k + 2] = clamp(place[k + 2] + loose * Math.cos(ticks * TICK * 1.3 + i * 1.7), ...z);
    }
  }

  change();
  reset();
  const api = {
    // New conditions, as often as you like: wind, clear, colour, sky, horizon, sun, sunColour, lace. Scroll sets these, never the time.
    set: change,
    reset,
    grains, // hide them when two waters share one scene
    target: world, // what the scene is drawn into first: kit/warm.mjs asks for it
    // The water moves near the ground at px, pz (everywhere without them). 1 is a foot in the mud, 0.2 a passing fish.
    stir(amount, px, pz, wide = 0.5) {
      asleep = false;
      for (let f = 0; f < force.length; f++) {
        const [cx, cz] = [mix(...x, ((f % NX) + 0.5) / NX), mix(...z, (Math.floor(f / NX) + 0.5) / NZ)];
        const far = px === undefined ? 0 : Math.hypot(cx - px, cz - pz) / wide;
        force[f] = Math.min(1.5, force[f] + amount * Math.exp(-far * far));
      }
    },
    // Something meets the surface: one ring runs out and is gone after about four seconds.
    touch(px, pz, amount = 0.6) {
      rings[turn++ % RINGS] = { x: px, z: pz, born: clock(), force: clamp(amount, 0, 1.5) };
    },
    step(dt) {
      for (rest += Math.min(dt, TICK * 3); rest >= TICK; rest -= TICK) tick();
    },
    settle(steps) {
      for (let i = 0; i < steps; i++) tick();
    },
    // How high the water stands at a point, for things that float. Give it the same breath as draw(), so that a boat calms with
    // the water. Close enough: gusts and rings are left out.
    height: (px, pz, life, breath = 1) =>
      calm(breath) * waves.reduce((h, w) => h + w.high * Math.sin(w.kx * px + w.kz * pz + w.start - w.speed * life), 0),
    // True when no ring runs and nothing hangs in the water any more: the page may stop drawing.
    get resting() {
      return asleep && rings.every((r) => !r.force || clock() - r.born > 5);
    },
    // breath from kit/story.mjs: the waves lie down when nobody is there, and stand again when somebody comes.
    draw({ life = 0, breath = 1 } = {}) {
      renderer.getDrawingBufferSize(size);
      if (world.width !== size.x || world.height !== size.y) world.setSize(size.x, size.y);
      if (changed) {
        for (let i = 0; i < bytes.length; i++) bytes[i] = 255 * Math.min(1, hang[i] * NY * 0.5);
        tSilt.needsUpdate = grains.geometry.attributes.position.needsUpdate = true;
        changed = false;
      }
      for (const [i, w] of waves.entries()) u.wave[i].set(w.kx, w.kz, w.high * calm(breath), (w.start - w.speed * life) % TAU);
      for (const [i, r] of rings.entries()) u.ring[i].set(r.x, r.z, clock() - r.born, r.force);
      camera.updateMatrixWorld();
      const e = camera.projectionMatrix.elements;
      u.lens.set(e[0], e[5], e[8], e[9]);
      u.turn.copy(camera.matrixWorld);
      u.eye.setFromMatrixPosition(camera.matrixWorld);
      u.seen.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
      u.nearFar.set(camera.near, camera.far);
      uniforms.life.value = life;
      uniforms.ownSky.value = scene.background ? 0 : 1;
      renderer.setRenderTarget(world);
      renderer.render(scene, camera);
      renderer.setRenderTarget(null);
      renderer.render(sheet, flat);
    },
    // For readers who want less motion, and for the picture without 3D: settled water at one good moment. cloud: silt left hanging, 0 to 1.
    still({ life = 8, cloud = 0 } = {}) {
      reset();
      api.stir(cloud);
      api.settle(45);
      force.fill(0);
      api.draw({ life, breath: 0.6 });
    },
    dispose() {
      scene.remove(grains);
      for (const it of [world, u.tCloud, tSilt, pass, sheet.geometry, grains.geometry, dots]) it.dispose();
    },
  };
  return api;
}
