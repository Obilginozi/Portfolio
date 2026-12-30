/*
 * Things in the house that move or can be used: doors, the turning bed, the film screen, places to
 * lie or sit, the tennis wall, fire and steam. home.js draws the rooms and handles the walking.
 */
import * as T from "./three.min.js";

export const PART = 60; // zones from this number on are parts that move, in the order of house.dyn
const SUN = [-0.585, -0.682, 0.439];
const ease = (k) => k * k * (3 - 2 * k), clamp = (v, a, b) => Math.max(a, Math.min(b, v));

export function makeParts(list) {
  return list.map((d) => {
    const part = { angle: 0, ...d, open: d.kind === "door" && !d.shut ? 1 : 0, uniforms: { uHinge: { value: [...(d.hinge || [0, 0]), 0, 1] }, uShift: { value: [0, 0] }, uStretch: { value: [d.x0 || 0, 1] }, uPivot: { value: d.pivot || [0, 0, 0] }, uSway: { value: [...(d.way || [1, 0]), 0, 1] } } };
    part.goal = part.open;
    part.reach = d.kind === "curtain" ? 5 : d.kind === "slide" ? 2 : 1.1;
    return part;
  });
}

function setPart(part) {
  const k = ease(part.open), u = part.uniforms;
  if (part.kind === "slide") {
    u.uShift.value[part.ax] = part.by * k;
    part.glass.forEach((m) => m.material.uniforms.uOrigin.value.set(u.uShift.value[0], u.uShift.value[1], 0));
  } else if (part.kind === "swing") {
    u.uSway.value[2] = Math.sin(part.angle);
    u.uSway.value[3] = Math.cos(part.angle);
  } else if (part.kind === "curtain") u.uStretch.value[1] = 1 + (part.s[1] - 1) * k;
  else {
    part.angle = part.kind === "bed" ? Math.PI * k : (-part.ang * Math.PI / 180) * (1 - k);
    u.uHinge.value[2] = Math.sin(part.angle);
    u.uHinge.value[3] = Math.cos(part.angle);
  }
}

/* ---------------------------------------------------------------- shaders */

const VERTEX = (common) => /* glsl */ `
  ${common}
  in vec3 p; in vec3 u; out vec3 vP, vU;
  void main() { vP = p; vU = u; gl_Position = projectionMatrix * viewMatrix * vec4(p.x, p.z * uRise, -p.y, 1.0); }
`;
// A picture that turns its face to the visitor but stays upright; u.xy is the corner, u.z the number of the picture
const BILLBOARD = (common) => /* glsl */ `
  ${common}
  uniform vec3 uAt; uniform vec2 uSize;
  in vec3 p; in vec3 u; out vec3 vP, vU;
  void main() {
    vec2 side = normalize(vec2(uAt.y - uEye.y, uEye.x - uAt.x) + 1e-5);
    vP = uAt + p + vec3(side * u.x * uSize.x, u.y * uSize.y); vU = u;
    gl_Position = projectionMatrix * viewMatrix * vec4(vP.x, vP.z, -vP.y, 1.0);
  }
`;
const END = /* glsl */ `
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
`;
const FRAGMENT = (common, sky, output, main) => /* glsl */ `
  ${common}
  ${sky}
  uniform float uTime, uPower;
  in vec3 vP, vU;
  ${output}
  void main() { ${main} }
`;

const FLAME = /* glsl */ `
  vec2 q = vU.xy; float t = uTime * 1.5 + vU.z * 7.3, h = q.y;
  // The blur along the flames comes from three moments drawn over each other
  float heat = 0.0;
  for (int i = 0; i < 3; i++) {
    float s = t - float(i) * 0.035;
    float bend = (value(vec2(q.x * 1.5 + vU.z, h * 1.6 - s * 1.3)) - 0.5) * 0.7 * h, x = q.x + bend;
    float tongues = value(vec2(x * 3.2 + vU.z * 5.0, h * 1.5 - s * 1.9)) * 0.62 + value(vec2(x * 7.0, h * 3.6 - s * 3.1)) * 0.38;
    float body = (1.0 - x * x * 1.25) * (1.0 - h * 0.98);
    heat += smoothstep(0.16, 0.62, body * 1.25 - (1.0 - tongues) * (0.32 + 0.72 * h)) / 3.0;
  }
  heat *= smoothstep(0.0, 0.07, h) * uPower;
  vec3 color = mix(vec3(1.0, 0.16, 0.015), vec3(1.0, 0.62, 0.16), smoothstep(0.25, 0.9, heat)) * heat * (1.4 + 2.2 * heat);
  gl_FragColor = vec4(color * mix(1.0, 0.3, uNight), 1.0);
  ${END}
  gl_FragColor = vec4(gl_FragColor.rgb * smoothstep(0.0, 0.12, heat), 0.0);
`;
const HALO = /* glsl */ `
  float d = length(vU.xy), k = exp(-d * d * 3.4) * smoothstep(1.0, 0.6, d);
  k *= 0.8 + 0.2 * value(vec2(uTime * 3.0, vU.z)) ;
  k *= 0.8 + 0.4 * fbm(vP.xz * 2.0 + vec2(0.0, -uTime * 0.25));
  gl_FragColor = vec4(vec3(1.0, 0.42, 0.13) * k * uPower * mix(0.05, 0.3, uNight), 0.0);
`;
const STEAM = /* glsl */ `
  vec2 q = vU.xy; float h = q.y, t = uTime * 0.42;
  float x = q.x + (value(vec2(h * 2.4 - t * 1.4, 3.0)) - 0.5) * 0.9 * h;
  float k = smoothstep(0.55 * h + 0.24, 0.0, abs(x)) * smoothstep(0.0, 0.12, h) * smoothstep(1.0, 0.35, h) * smoothstep(0.28, 0.8, fbm(vec2(x * 2.2, h * 2.6 - t * 1.6)) * 1.35);
  gl_FragColor = vec4(vec3(0.8, 0.82, 0.85), 1.0) * k * 0.2 * mix(1.0, 0.55, uNight);
`;
// Sunlight in the air under the roof light and behind the tall windows
const SHAFT = /* glsl */ `
  float edge = smoothstep(0.0, 0.12, vU.x) * smoothstep(1.0, 0.88, vU.x), dust = 0.55 + 0.75 * fbm(vP.xy * 1.3 + vP.z * 0.9 + uTime * vec2(0.03, 0.02));
  float away = smoothstep(0.3, 1.6, distance(vP, uEye));
  gl_FragColor = vec4(vec3(1.0, 0.9, 0.72) * edge * dust * away * smoothstep(1.0, 0.1, vU.y) * vU.z * (1.0 - uNight), 0.0);
`;
const BEAM = /* glsl */ `
  float dust = 0.5 + 0.8 * fbm(vP.yz * 2.6 + uTime * vec2(0.05, 0.08));
  gl_FragColor = vec4(vec3(0.62, 0.72, 0.9) * dust * uPower * 0.045 * (1.0 - vU.y * 0.6), 0.0);
`;
// The film: a small boat at sunset, drawn here so it needs no file and no licence
const FILM = /* glsl */ `
  vec2 q = vU.xy; float band = step(abs(q.y - 0.5), 0.38), t = uTime;
  vec2 s = vec2((q.x - 0.5) * 1.78, (q.y - 0.5) * 1.0);
  s *= 0.94 + 0.05 * sin(t * 0.05); s.x += 0.05 * sin(t * 0.037);
  vec2 sun = vec2(0.2, 0.045); float horizon = -0.02, d = distance(s, sun);
  float up = max(s.y - horizon, 0.0);
  vec3 c = mix(vec3(1.0, 0.42, 0.12), vec3(0.16, 0.12, 0.32), smoothstep(0.0, 0.42, up));
  c = mix(c, vec3(0.95, 0.3, 0.2), 0.75 * smoothstep(0.5, 0.75, fbm(vec2(s.x * 2.2 + t * 0.012, s.y * 9.0))) * smoothstep(0.4, 0.04, up));
  c += vec3(1.0, 0.6, 0.25) * exp(-d * 9.0) * 0.9; c = mix(c, vec3(1.0, 0.9, 0.62), smoothstep(0.056, 0.052, d));
  float ridge = horizon + 0.05 * fbm(vec2(s.x * 2.6 + 3.0, 1.0)) * smoothstep(0.1, -0.75, s.x) * 2.0; c = mix(c, vec3(0.12, 0.07, 0.16), step(s.y, ridge) * step(horizon, s.y));
  if (s.y < horizon) {
    float far = 0.06 / (horizon - s.y + 0.012), wave = value(vec2(s.x * far * 9.0, far * 13.0 - t * 1.1)) * 0.6 + value(vec2(s.x * far * 22.0 + 5.0, far * 31.0 - t * 1.9)) * 0.4;
    c = mix(vec3(0.42, 0.14, 0.12), vec3(0.03, 0.035, 0.09), smoothstep(0.0, 0.36, horizon - s.y)) * (0.7 + 0.6 * wave);
    c += vec3(1.0, 0.62, 0.25) * smoothstep(0.62, 0.86, wave) * exp(-pow((s.x - sun.x) / (0.05 + 0.45 * (horizon - s.y)), 2.0)) * 1.5;
  }
  vec2 b = (s - vec2(-0.38 + t * 0.0035, horizon - 0.012 + 0.0035 * sin(t * 0.9))) / 0.17; b.x += b.y * 0.05 * sin(t * 0.9);
  float hull = step(abs(b.x), 0.32 + 0.35 * b.y + 0.05) * step(-0.09, b.y) * step(b.y, 0.02), mast = step(abs(b.x), 0.008) * step(0.0, b.y) * step(b.y, 0.92);
  float sail = step(0.02, b.x) * step(b.x, 0.36 * (1.0 - b.y / 0.86)) * step(0.1, b.y) + step(b.x, -0.02) * step(-0.24 * (1.0 - b.y / 0.72), b.x) * step(0.12, b.y);
  c = mix(c, vec3(0.07, 0.035, 0.05), max(hull, mast)); c = mix(c, vec3(0.98, 0.62, 0.36) * (0.72 + 0.3 * b.y), clamp(sail, 0.0, 1.0));
  c *= band * (0.985 + 0.03 * hash(q * 700.0 + fract(t)));
  gl_FragColor = vec4(c * mix(0.3, 0.2, uNight) * uPower, uPower);
  ${END}
  gl_FragColor.a = uPower;
`;
const SOLID = /* glsl */ `
  vec3 N = normalize(cross(dFdx(vP), dFdy(vP))); if (dot(N, uEye - vP) < 0.0) N = -N;
  float sun = max(dot(N, vec3(${SUN.join(", ")})), 0.0);
  gl_FragColor = vec4(vU * mix(1.1 + 2.2 * sun, 0.05 + 0.03 * N.z, uNight), 1.0);
  ${END}
  gl_FragColor.rgb = punch(gl_FragColor.rgb);
`;
const SHADOW = /* glsl */ `gl_FragColor = vec4(0.0, 0.0, 0.0, smoothstep(1.0, 0.2, length(vU.xy)) * 0.45);`;

/* ---------------------------------------------------------------- everything together */

export default function life(ctx) {
  const { t, phone, calm, scene, shared, house, eye, parts, glass, wake, nearest, say } = ctx;
  const extras = [], time = { value: 0 };

  function mesh(p, u, index, main, { vertex = VERTEX, blend = "add", order = 4, uniforms = {} } = {}) {
    const geometry = new T.BufferGeometry();
    geometry.setAttribute("p", new T.BufferAttribute(new Float32Array(p), 3));
    geometry.setAttribute("u", new T.BufferAttribute(new Float32Array(u), 3));
    geometry.setIndex(index);
    const modes = { add: [T.OneFactor, T.OneFactor], mix: [T.OneFactor, T.OneMinusSrcAlphaFactor], solid: [T.OneFactor, T.ZeroFactor] }[blend];
    const m = new T.Mesh(geometry, new T.ShaderMaterial({
      glslVersion: T.GLSL3, side: T.DoubleSide, transparent: true, depthWrite: blend === "solid", vertexShader: vertex(ctx.glsl.common), fragmentShader: FRAGMENT(ctx.glsl.common, ctx.glsl.sky, ctx.glsl.output, main),
      blending: T.CustomBlending, blendSrc: modes[0], blendDst: modes[1], uniforms: { ...shared.common, uTime: time, uPower: { value: 1 }, ...uniforms },
    }));
    m.frustumCulled = false;
    m.matrixAutoUpdate = false;
    m.renderOrder = order;
    scene.add(m);
    extras.push(m);
    return m;
  }
  const quads = (n) => Array.from({ length: n }, (_, i) => [i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3]).flat();

  /* ---- glass in the sliding doors */
  parts.filter((p) => p.pane).forEach((part) => {
    const [x0, y0, z0, x1, y1, z1] = part.pane, along = part.ax ? [127, 0, 0, 0] : [0, 127, 0, 0], geometry = new T.BufferGeometry();
    geometry.setAttribute("p", new T.BufferAttribute(new Float32Array([x0, y0, z0, x1, y1, z0, x1, y1, z1, x0, y0, z1]), 3));
    geometry.setAttribute("n", new T.BufferAttribute(new Int8Array([...along, ...along, ...along, ...along]), 4, true));
    geometry.setAttribute("c", new T.BufferAttribute(new Uint8Array([0, 1, 2, 3].flatMap(() => [240, 246, 243, 9])), 4, true));
    geometry.setIndex([0, 1, 2, 0, 2, 3]);
    part.glass = glass.slice(0, 2).map((like) => {
      const material = like.material.clone(), m = new T.Mesh(geometry, material);
      material.uniforms = { ...like.material.uniforms, uScale: { value: new T.Vector3(1, 1, 1) }, uOrigin: { value: new T.Vector3() }, uEnv: { value: null }, uReflect: { value: 0 }, uProbe: { value: null }, uBox0: { value: null }, uBox1: { value: null } };
      m.frustumCulled = false;
      m.renderOrder = like.renderOrder + 0.1;
      scene.add(m);
      glass.push(m);
      return m;
    });
  });
  parts.forEach(setPart);

  /* ---- fire, steam, sunlight in the air */
  const fires = house.fire.map((f, i) => {
    const p = [], u = [], n = 3, z = [0, 0, 0];
    for (let k = 0; k < n; k++) for (const [x, y] of [[-1, 0], [1, 0], [1, 1], [-1, 1]]) { p.push((k - 1) * f.w * 0.22, (k % 2 ? 0.09 : -0.07) * f.d, 0); u.push(x, y, k + i * 5); }
    const flame = mesh(p, u, quads(n), FLAME, { vertex: BILLBOARD, uniforms: { uAt: { value: new T.Vector3(f.x, f.y, f.z) }, uSize: { value: [f.w * 0.36, f.h] } } });
    const halo = mesh([...z, ...z, ...z, ...z], [-1, -1, i, 1, -1, i, 1, 1, i, -1, 1, i], quads(1), HALO, { vertex: BILLBOARD, order: 6, uniforms: { uAt: { value: new T.Vector3(f.x, f.y, f.z + f.h * 0.4) }, uSize: { value: [f.w * 2.1, f.w * 1.7] } } });
    // Sparks: each flies its own way up and starts again
    const sp = [], su = [], count = i ? 26 : 9;
    for (let k = 0; k < count; k++) for (const [x, y] of [[-1, 0], [1, 0], [1, 1], [-1, 1]]) { sp.push(0, 0, 0); su.push(x, y, k + 1); }
    const sparks = mesh(sp, su, quads(count), /* glsl */ `gl_FragColor = vec4(vec3(1.0, 0.5, 0.14) * smoothstep(1.0, 0.0, length(vec2(vU.x, vU.y * 2.0 - 1.0))) * vP.x * mix(0.7, 1.0, uNight), 0.0);`, {
      vertex: (common) => /* glsl */ `
        ${common}
        uniform vec3 uAt; uniform vec2 uSize; uniform float uTime;
        in vec3 p; in vec3 u; out vec3 vP, vU;
        float rnd(float n) { return fract(sin(n * 78.233) * 43758.5); }
        void main() {
          float k = u.z, life = fract(uTime * (0.28 + 0.4 * rnd(k)) + rnd(k + 9.0)), a = 6.28 * rnd(k + 3.0), wind = life * life;
          vec3 c = uAt + p + vec3(cos(a) * uSize.x * (0.4 + wind) + 0.06 * sin(uTime * 3.0 + k), sin(a) * uSize.x * (0.4 + wind), uSize.y * life);
          vec2 side = normalize(vec2(c.y - uEye.y, uEye.x - c.x) + 1e-5);
          float s = 0.0065 * (1.0 - life * 0.6);
          c += vec3(side * u.x * s, (u.y - 0.5) * s * 2.6); // longer than wide: the trace of its movement
          vP = vec3(smoothstep(0.0, 0.05, life) * smoothstep(1.0, 0.4, life) * step(0.35, rnd(floor(uTime * (0.28 + 0.4 * rnd(k)) + rnd(k + 9.0)) + k)), 0.0, 0.0); vU = u;
          gl_Position = projectionMatrix * viewMatrix * vec4(c.x, c.z, -c.y, 1.0);
        }`,
      uniforms: { uAt: { value: new T.Vector3(f.x, f.y, f.z + 0.05) }, uSize: { value: i ? [0.2, 1.5] : [0.14, 0.3] } },
    });
    return { ...f, all: [flame, halo, sparks] };
  });
  const corners = [[-1, 0], [1, 0], [1, 1], [-1, 1]], steam = mesh(Array(12).fill(0), corners.flatMap(([x, y]) => [x, y, 0]), quads(1), STEAM, { vertex: BILLBOARD, blend: "mix", order: 6.5, uniforms: { uAt: { value: new T.Vector3(...house.steam) }, uSize: { value: [0.24, 0.62] } } });

  function shafts(n, from, far, strength) {
    // n slices from one side of an opening to the other, each going down the way the sun shines
    const p = [], u = [];
    for (let i = 0; i < n; i++) {
      const [a, b] = from((i + 0.5) / n), to = (q) => q.map((v, k) => v - SUN[k] * far);
      p.push(...a, ...b, ...to(b), ...to(a));
      u.push(0, 0, strength, 1, 0, strength, 1, 1, strength, 0, 1, strength);
    }
    return mesh(p, u, quads(n), SHAFT, { order: 7 });
  }
  const mixed = (a, b, k) => a + (b - a) * k;
  const air = [
    { m: shafts(phone ? 6 : 11, (k) => [[2.65, mixed(22.2, 24.4, k), 5.62], [5.15, mixed(22.2, 24.4, k), 5.62]], 5.4, phone ? 0.05 : 0.028), x: 3.8, y: 24, z: 4, d: 7 },
    { m: shafts(phone ? 8 : 18, (k) => [[mixed(13.9, 24.4, k), 0.2, 3.0], [mixed(13.9, 24.4, k), 0.2, 5.35]], 11, phone ? 0.016 : 0.0085), x: 19, y: 4, z: 2, d: 14 },
  ];

  /* ---- blades of grass around the visitor: tufts from data/grass.bin, sorted into squares of 4 m */
  const LAWN = { cell: 4, near: phone ? 6 : 13, share: phone ? 0.45 : 1, cells: [] };
  function plant(raw) {
    const n = raw.length / 4, squares = new Map();
    for (let i = 0; i < n; i++) {
      const x = raw[i * 4] * 0.001 - 13, y = raw[i * 4 + 1] * 0.001 - 32, z = raw[i * 4 + 2] * 0.001 - 1.6, light = raw[i * 4 + 3], key = Math.floor(x / LAWN.cell) + ":" + Math.floor(y / LAWN.cell);
      if (!squares.has(key)) squares.set(key, { x: (Math.floor(x / LAWN.cell) + 0.5) * LAWN.cell, y: (Math.floor(y / LAWN.cell) + 0.5) * LAWN.cell, z, at: [], lit: [] });
      const s = squares.get(key);
      s.at.push(x, y, z);
      s.lit.push(((light & 255) / 255) ** 2 * 8, ((light >> 8) / 255) ** 2 * 8);
    }
    // One tuft: blades that lean outwards; p is the foot, u is side, height and number of the blade
    const p = [], u = [], index = [], blades = phone ? 5 : 8;
    for (let b = 0; b < blades; b++) {
      const a = b * 2.4, r = 0.075 * Math.sqrt((b + 0.5) / blades), first = p.length / 3;
      for (const [side, h] of [[-1, 0], [1, 0], [-0.75, 0.55], [0.75, 0.55], [0, 1]]) { p.push(r * Math.cos(a), r * Math.sin(a), a); u.push(side, h, b); }
      index.push(first, first + 1, first + 3, first, first + 3, first + 2, first + 2, first + 3, first + 4);
    }
    squares.forEach((s) => {
      const m = mesh(p, u, index, /* glsl */ `
        gl_FragColor = vec4(vU * vP.x * mix(vec3(1.0, 0.97, 0.9), vec3(1.0, 0.82, 0.6), uNight), 1.0);
        ${END}
        gl_FragColor.rgb = punch(gl_FragColor.rgb);`, { blend: "solid", order: 0.5, vertex: (common) => /* glsl */ `
        ${common}
        uniform float uTime, uNear;
        in vec3 p; in vec3 u; in vec3 at; in vec2 lit; out vec3 vP, vU;
        float rnd(vec2 q) { return fract(sin(dot(q, vec2(127.1, 311.7))) * 43758.5); }
        void main() {
          float r = rnd(at.xy * 37.0 + u.z), k = rnd(at.yx * 53.0 + u.z * 1.7), turn = 6.283 * rnd(at.xy * 11.0), c = cos(turn), s = sin(turn);
          mat2 m = mat2(c, s, -s, c);
          float away = distance(at.xy, uEye.xy), size = smoothstep(uNear, uNear * 0.6, away);
          float h = (0.028 + 0.034 * r) * size * u.y, a = p.z + turn + k, lean = (0.35 + 0.6 * k) * u.y * u.y * 0.034;
          vec2 wind = vec2(sin(uTime * 1.4 + at.x * 0.9 + at.y * 0.5), cos(uTime * 1.1 + at.y * 0.8)) * 0.004 * u.y * u.y;
          vec2 across = normalize(vec2(at.y - uEye.y, uEye.x - at.x) + 1e-4);
          vec3 w = at + vec3(m * p.xy + vec2(cos(a), sin(a)) * lean * size + wind + across * u.x * (0.0021 + 0.00035 * away) * size, h - 0.002);
          float light = mix(lit.x, lit.y, uNight);
          vP = vec3(light * (0.62 + 0.75 * u.y), 0.0, 0.0);
          vU = mix(uGreen, uGreen * mix(vec3(1.5, 1.18, 0.7), vec3(0.72, 0.95, 0.8), r), 0.75);
          gl_Position = projectionMatrix * viewMatrix * vec4(w.x, w.z, -w.y, 1.0);
        }`.replace("uniform float uTime, uNear;", "uniform float uTime, uNear; uniform vec3 uGreen;"), uniforms: { uNear: { value: LAWN.near }, uGreen: { value: new T.Vector3(...house.lawn) } } });
      const like = m.geometry, count = Math.ceil(s.at.length / 3 * LAWN.share), g = new T.BufferGeometry(), each = (list, size) => Object.assign(new T.BufferAttribute(new Float32Array(list), size), { isInstancedBufferAttribute: true, meshPerAttribute: 1 });
      g.isInstancedBufferGeometry = true; // our copy of three.js leaves the class out, but the renderer only looks at these marks
      g.setIndex(like.index);
      g.setAttribute("p", like.attributes.p);
      g.setAttribute("u", like.attributes.u);
      g.setAttribute("at", each(s.at.slice(0, count * 3), 3));
      g.setAttribute("lit", each(s.lit.slice(0, count * 2), 2));
      g.instanceCount = count;
      m.geometry = g;
      m.visible = false;
      const h = LAWN.cell / 2;
      LAWN.cells.push({ ...s, m, box: new T.Box3(new T.Vector3(s.x - h, s.z - 1, -s.y - h), new T.Vector3(s.x + h, s.z + 1, -s.y + h)) });
    });
  }
  if (ctx.grass) plant(ctx.grass);
  const look = new T.Matrix4();
  function drawLawn(camera, paper) {
    if (!LAWN.cells.length) return;
    look.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
    const flat = paper || shared.common.uRise.value < 1;
    LAWN.cells.forEach((c) => { c.m.visible = !flat && eye.z - c.z < 9 && Math.hypot(Math.max(0, Math.abs(eye.x - c.x) - 2), Math.max(0, Math.abs(eye.y - c.y) - 2)) < LAWN.near && ctx.visible(c.box, look); });
  }

  /* ---- the film screen */
  const [sx, sy0, sy1, sz0, sz1] = house.screen, [px, py, pz] = house.proj;
  const film = mesh([sx + 0.003, sy1, sz0, sx + 0.003, sy0, sz0, sx + 0.003, sy0, sz1, sx + 0.003, sy1, sz1], [1, 0, 0, 0, 0, 0, 0, 1, 0, 1, 1, 0], quads(1), FILM, { blend: "mix", order: 3 });
  const lens = [px, py, pz], beam = mesh([...lens, sx + 0.02, sy0, sz1, sx + 0.02, sy1, sz1, ...lens, sx + 0.02, sy0, sz0, sx + 0.02, sy0, sz1, ...lens, sx + 0.02, sy1, sz1, sx + 0.02, sy1, sz0], [0, 0, 0, 0, 1, 0, 1, 1, 0, 0, 0, 0, 0, 1, 0, 1, 1, 0, 0, 0, 0, 0, 1, 0, 1, 1, 0], [0, 1, 2, 3, 4, 5, 6, 7, 8], BEAM, { order: 7 });
  const show = { on: false, k: 0 }, curtain = parts.find((p) => p.kind === "curtain");
  function toggleFilm() {
    show.on = !show.on;
    curtain.goal = show.on ? 1 : 0;
    wake();
  }

  /* ---- the bed that turns */
  const bed = parts.find((p) => p.kind === "bed"), BED = { x: bed.hinge[0], y: bed.hinge[1] };
  bed.speed = 1 / 9;
  function turnBed() {
    if (bed.open !== bed.goal) return;
    bed.goal = bed.goal ? 0 : 1;
    wake();
  }

  /* ---- places to lie or sit: x, y, eye height, the way to look, and the tilt of the head */
  let pose = null;
  const DIR = { e: [1, 0], w: [-1, 0], n: [0, 1], s: [0, -1] };
  const LIE = t("Uzan", "Lie down"), SIT = t("Otur", "Sit down");
  const rests = [
    [LIE, 33.72, 25.16, 0.62, "w", 0.02, 31.9, 24.9], [LIE, 33.72, 26.08, 0.62, "w", 0.02, 31.9, 26.3], [LIE, 0.78, 14.95, 3.45, "e", 0.02, 2.6, 14.7],
    ...[29.2, 30.4, 31.6, 32.72].map((x) => [LIE, x, 25.3, 3.62, "s", 0.03]),
    ...[4.05, 4.87, 5.69, 6.51].map((y) => [SIT, 30.62, y, 1.1, "e", -0.18]),
    ...[7.27, 8.15, 9.03].map((y) => [SIT, 11.72, y, 0.7, "e", -0.05]), ...[12.62, 13.55].map((x) => [SIT, x, 9.82, 0.7, "s", -0.05]), ...[12.62, 13.55, 14.48].map((x) => [SIT, x, 6.48, 0.7, "n", -0.05]),
    ...[1.97, 2.92, 3.88].map((y) => [SIT, 7.82, y, 0.86, "w", 0.05]),
    [SIT, 33.05, 15.4, 0.95, "e", -0.08], [SIT, 33.05, 18.0, 0.95, "e", -0.08], [SIT, 30.0, 17.81, 0.84, "e", -0.05], [SIT, 30.0, 17.19, 0.84, "e", -0.05],
    [SIT, 8.3, 21.0, 3.98, "n", -0.03], [SIT, 9.4, 21.0, 3.98, "n", -0.03], [SIT, 8.3, 23.4, 3.98, "s", -0.03], [SIT, 9.4, 23.4, 3.98, "s", -0.03],
  ].map(([text, x, y, z, d, tilt, nx, ny]) => ({ text, x, y, z, dir: DIR[d], tilt, near: nx ? [nx, ny] : [x + DIR[d][0] * 0.4, y + DIR[d][1] * 0.4] }));
  const pit = house.fire[1];
  for (const a of [35, 80, 125, 170, 215, 260, 305]) {
    const c = Math.cos(a * Math.PI / 180), s = Math.sin(a * Math.PI / 180), l = Math.hypot(1.95 * c, 1.27 * s);
    rests.push({ text: SIT, x: pit.x + 1.95 * c, y: pit.y + 1.27 * s, z: 0.68, dir: [-1.95 * c / l, -1.27 * s / l], tilt: -0.16, near: [pit.x + 1.75 * c, pit.y + 1.1 * s] });
  }
  // On a swing: the head is given as distances from the bar it hangs from, forwards, to the right and down
  const swings = parts.filter((p) => p.kind === "swing"), SEATS = [[[-0.02, -0.4, -0.68], [-0.02, 0.4, -0.68]], [[0.06, 0, -0.7]], [[-0.1, 0, -1.56]]];
  swings.forEach((p, i) => {
    Object.assign(p, { angle: 0, size: 0, phase: 0, pace: Math.sqrt(9.81 / [1.5, 1.35, 2.3][i]) });
    const [cx, sy] = p.way;
    SEATS[i].forEach(([ahead, right, down]) => {
      const x = p.pivot[0] + cx * ahead + sy * right, y = p.pivot[1] + sy * ahead - cx * right, z = p.pivot[2] + down;
      rests.push({ text: t("Salıncağa otur", "Sit on the swing"), on: p, ahead, down, x0: x - cx * ahead, y0: y - sy * ahead, x, y, z, dir: p.way, tilt: -0.05, near: [x + cx * 0.75, y + sy * 0.75] });
    });
  });
  // Sways by itself while someone sits on it, and comes to rest after they get up
  function sway(p, dt) {
    const goal = pose && pose.on === p && !calm ? 1 : 0;
    if (!goal && !p.size) return false;
    p.size += (goal - p.size) * (1 - Math.exp(-dt / (goal ? 1.6 : 2.2)));
    if (!goal && p.size < 0.01) p.size = p.phase = 0;
    p.phase += p.pace * dt;
    p.angle = (p.amp * Math.PI / 180) * p.size * Math.sin(p.phase);
    setPart(p);
    return true;
  }
  function rest(r) {
    ctx.stopTour();
    pose = { ...r, from: { x: eye.x, y: eye.y, z: eye.z }, yaw: null };
    if (r.bed) pose.side = r.side;
    aim();
    eye.yaw += ((pose.to - eye.yaw + 3 * Math.PI) % (2 * Math.PI)) - Math.PI;
    eye.pitch = r.tilt;
    pose.last = bed.angle;
    pose.k = calm ? 1 : 0;
    ctx.keys.clear();
    wake();
  }
  // Where the head is; on the big bed this goes round with it
  function aim() {
    if (pose.bed) {
      const c = Math.cos(bed.angle), s = Math.sin(bed.angle);
      pose.x = BED.x - 0.7 * c - pose.side * 0.41 * s;
      pose.y = BED.y - 0.7 * s + pose.side * 0.41 * c;
      pose.dir = [c, s];
    }
    if (pose.on) {
      const { way, pivot, angle } = pose.on, s = Math.sin(angle), c = Math.cos(angle), ahead = pose.ahead * c - pose.down * s;
      pose.x = pose.x0 + way[0] * ahead;
      pose.y = pose.y0 + way[1] * ahead;
      pose.z = pivot[2] + pose.ahead * s + pose.down * c;
    }
    pose.to = Math.atan2(pose.dir[0], pose.dir[1]);
  }
  function leave() {
    if (!pose) return;
    const { from } = pose, { x, y } = eye;
    pose = null;
    Object.assign(eye, nearest(from.x, from.y, from.z) || from);
    Object.assign(ctx.drift, calm ? {} : { x: x - eye.x, y: y - eye.y });
    wake();
  }

  parts.forEach((p) => { if (p.shut) setPart(p); }); // modelled open, but it starts closed

  /* ---- what the action key does here */
  const spots = parts.filter((p) => p.seg).map((p) => {
    const x = (p.seg[0] + p.seg[2]) / 2, y = (p.seg[1] + p.seg[3]) / 2, name = p.kind === "slide" || p.shut ? [t("Bahçe kapısını aç", "Open the garden door"), t("Bahçe kapısını kapat", "Close the garden door")] : [t("Kapıyı aç", "Open the door"), t("Kapıyı kapat", "Close the door")];
    return { x, y, z: p.z, r: 1.8, text: () => name[p.goal], run: () => { p.goal = 1 - p.goal; } };
  });
  spots.push({ x: 4.6, y: 2.65, z: -0.34, r: 3.4, only: () => nearTv(), text: () => (show.on ? t("Filmi kapat", "Turn the film off") : t("Filmi başlat", "Start the film")), run: toggleFilm });

  /* ---- the robot mower: backs off its dock, drives round the house and mows the lawn with the motorcycle in lanes */
  const mower = parts.find((p) => p.kind === "mower"), mow = { on: false, away: false, i: 1, x: 0, y: 0, a: 0 };
  if (mower) {
    const { dock, go, mow: lanes, home } = house.mow, route = [...go.slice(0, -1), ...lanes, ...home.slice(1)], lawn = [go.length - 1, go.length + lanes.length - 2];
    Object.assign(mow, { x: dock[0], y: dock[1] });
    mow.text = () => (mow.on ? t("Robotu durdur", "Pause the robot") : mow.away ? t("Robot devam etsin", "Let the robot go on") : t("Çim biçmeyi başlat", "Start mowing"));
    mow.run = () => { mow.on = !mow.on; mow.away = true; };
    mow.step = (dt) => {
      if (!mow.on || (eye.z < 1 && Math.hypot(eye.x - mow.x, eye.y - mow.y) < 0.62)) return mow.on; // it waits for whoever stands in its way
      let left = dt;
      while (left > 1e-4) {
        const step = Math.min(left, 0.05), [x, y] = route[mow.i], dx = x - mow.x, dy = y - mow.y, d = Math.hypot(dx, dy), back = mow.i === 1;
        left -= step;
        if (d < 0.02) {
          if (++mow.i < route.length) continue;
          Object.assign(mow, { on: false, away: false, i: 1, x: dock[0], y: dock[1], a: 0 });
          break;
        }
        const turn = ((((back ? 0 : Math.atan2(dy, dx)) - mow.a + 3 * Math.PI) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI) - Math.PI;
        mow.a += clamp(turn, -2.4 * step, 2.4 * step);
        if (Math.abs(turn) > 0.35) continue;
        const cutting = mow.i > lawn[0] && mow.i <= lawn[1], near = mow.i === 1 || mow.i === route.length - 1, k = Math.min(d, step * (near ? 0.4 : cutting ? 0.95 : 1.8)) / d;
        mow.x += dx * k;
        mow.y += dy * k;
      }
      const u = mower.uniforms;
      u.uShift.value[0] = mow.x - dock[0];
      u.uShift.value[1] = mow.y - dock[1];
      u.uHinge.value.splice(0, 4, mow.x, mow.y, Math.sin(mow.a), Math.cos(mow.a));
      return true;
    };
  }
  function facing(x, y) {
    const d = Math.hypot(x - eye.x, y - eye.y) || 0.01;
    return { d, k: ((x - eye.x) * Math.sin(eye.yaw) + (y - eye.y) * Math.cos(eye.yaw)) / d };
  }
  const nearTv = () => eye.z < 0 && eye.x > 4.4 && eye.x < 10 && eye.y < 5.2 && eye.y > 0;
  function options() {
    const out = {};
    if (pose) {
      out.f = { text: t("Kalk", "Get up"), run: leave };
      if (pose.bed) out.r = { text: t("Yatağı döndür", "Turn the bed"), run: turnBed };
      else if (nearTv()) out.r = { text: spots[spots.length - 1].text(), run: toggleFilm };
      return out;
    }
    if (ctx.touring()) return out;
    let best = 1e9;
    const offer = (x, y, z, r, text, run, wide = 0.3) => {
      if (Math.abs(z - eye.z) > 0.75) return;
      const { d, k } = facing(x, y), score = d * (1.5 - k);
      if (d < r && (k > wide || d < 0.55) && score < best) { best = score; out.f = { text, run }; }
    };
    spots.forEach((s) => (!s.only || s.only()) && offer(s.x, s.y, s.z, s.r, s.text(), s.run));
    if (mower) offer(mow.x, mow.y, mower.z, 2.4, mow.text(), mow.run);
    rests.forEach((r) => offer(...r.near, r.z - (r.z > 2 ? 0.8 : 1), r.z > 2 ? 1.9 : 1.6, r.text, () => rest(r)));
    if (eye.z > 2 && Math.hypot(eye.x - BED.x, eye.y - BED.y) < 2.3) {
      const c = Math.cos(bed.angle), s = Math.sin(bed.angle), side = -(eye.x - BED.x) * s + (eye.y - BED.y) * c > 0 ? 1 : -1;
      offer(BED.x, BED.y, eye.z, 2.3, LIE, () => rest({ bed: true, side, z: bed.zb + 0.74, tilt: 0.02 }), 0.1);
      out.r = { text: t("Yatağı döndür", "Turn the bed"), run: turnBed };
    }
    if (tennis.ready) out.f = { text: tennis.ball ? t("Vur", "Hit") : t("Topu at", "Serve"), run: swing };
    return out;
  }

  /* ---- tennis against the wall */
  const WALL = 11.09, FLOOR = 2.86, COURT = [27.75, 34.2], BEST = "home-tennis";
  const tennis = { ready: false, ball: null, streak: 0, best: +(ctx.stored(BEST) || 0), swing: 0, note: 0 };
  // A racket from rings of small tubes: head, throat, handle and strings
  const racket = (() => {
    const p = [], u = [], index = [];
    const tube = (points, r, color, sides = 6, closed = false) => {
      const n = points.length, first = p.length / 3;
      points.forEach((a, i) => {
        const b = points[closed ? (i + 1) % n : Math.min(i + 1, n - 1)], c = points[closed ? (i + n - 1) % n : Math.max(i - 1, 0)], d = new T.Vector3(b[0] - c[0], b[1] - c[1], b[2] - c[2]).normalize();
        const w = new T.Vector3(0, 0, 1), v = new T.Vector3().crossVectors(d, w).normalize();
        for (let k = 0; k < sides; k++) { const q = (k / sides) * 2 * Math.PI, R = typeof r === "function" ? r(i / (n - 1)) : r; p.push(a[0] + R * (v.x * Math.cos(q)), a[1] + R * (v.y * Math.cos(q)), a[2] + R * Math.sin(q)); u.push(...color); }
      });
      for (let i = 0; i < (closed ? n : n - 1); i++) for (let k = 0; k < sides; k++) { const a = first + i * sides + k, b = first + i * sides + (k + 1) % sides, c = first + ((i + 1) % n) * sides + k, d = first + ((i + 1) % n) * sides + (k + 1) % sides; index.push(a, b, c, b, d, c); }
    };
    const wood = [0.38, 0.2, 0.08], cream = [0.62, 0.58, 0.48];
    tube(Array.from({ length: 40 }, (_, i) => { const a = (i / 40) * 2 * Math.PI; return [0.118 * Math.cos(a), 0.5 + 0.155 * Math.sin(a), 0]; }), 0.0095, wood, 8, true);
    for (const s of [-1, 1]) tube([[s * 0.075, 0.383, 0], [s * 0.035, 0.29, 0], [s * 0.008, 0.2, 0]], 0.0085, wood, 8);
    tube([[0, 0.21, 0], [0, 0.1, 0]], 0.0125, wood, 8);
    tube([[0, 0.13, 0], [0, 0.12, 0], [0, -0.05, 0], [0, -0.06, 0]], 0.0165, [0.16, 0.07, 0.03], 8);
    for (let i = -6; i <= 6; i++) { const x = i * 0.0165, h = 0.155 * Math.sqrt(1 - (x / 0.118) ** 2); tube([[x, 0.5 - h, 0], [x, 0.5 + h, 0]], 0.0009, cream, 3); }
    for (let i = -8; i <= 8; i++) { const y = i * 0.0175, w = 0.118 * Math.sqrt(1 - (y / 0.155) ** 2); tube([[-w, 0.5 + y, 0], [w, 0.5 + y, 0]], 0.0009, cream, 3); }
    // u.y of the camera is up: the vertex shader takes ready world positions, so use its own
    return mesh(p, u, index, SOLID, { blend: "solid", order: 3, vertex: (common) => /* glsl */ `
      ${common}
      uniform mat4 uHold; in vec3 p; in vec3 u; out vec3 vP, vU;
      void main() { vec4 w = uHold * vec4(p, 1.0); vP = vec3(w.x, -w.z, w.y); vU = u; gl_Position = projectionMatrix * viewMatrix * w; }`, uniforms: { uHold: { value: new T.Matrix4() } } });
  })();
  const round = new T.SphereGeometry(1, 20, 14), ballAt = { value: new T.Vector3() };
  const ballVertex = (common) => /* glsl */ `
    ${common}
    uniform vec3 uAt; uniform vec2 uSize; in vec3 p; in vec3 u; out vec3 vP, vU;
    void main() { vP = uAt + p * uSize.x; vU = u; gl_Position = projectionMatrix * viewMatrix * vec4(vP.x, vP.z, -vP.y, 1.0); }`;
  const ballMesh = mesh(round.attributes.position.array, Array.from({ length: round.attributes.position.count }, () => [0.55, 0.72, 0.06]).flat(), [...round.index.array], SOLID, { blend: "solid", order: 3, vertex: ballVertex, uniforms: { uAt: ballAt, uSize: { value: [0.038, 0] } } });
  const shadowAt = { value: new T.Vector3() }, shadow = mesh([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], [-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], quads(1), SHADOW, { blend: "mix", order: 2.5, vertex: ballVertex, uniforms: { uAt: shadowAt, uSize: { value: [0.09, 0] } } });

  function toWall(b) {
    // Aim at the wall above the net line, then let gravity bend the way there
    const fast = 9.5 + Math.min(tennis.streak, 24) * 0.22, aimX = clamp(eye.x + (Math.random() - 0.5) * 1.6, COURT[0] + 0.5, COURT[1] - 0.5), aimZ = FLOOR + 1.25 + Math.random() * 0.8, time = Math.max(0.2, (b.y - WALL) / fast);
    Object.assign(b, { vx: (aimX - b.x) / time, vy: -fast, vz: (aimZ - b.z) / time + 4.9 * time, bounces: 0, back: false });
  }
  function swing() {
    if (!tennis.ready || tennis.swing > 0.12) return;
    tennis.swing = 0.34;
    const b = tennis.ball, hold = new T.Vector3(eye.x + 0.35 * Math.cos(eye.yaw), eye.y - 0.35, FLOOR + 1.0);
    if (!b) {
      tennis.streak = 0;
      tennis.note = 0;
      tennis.ball = { x: hold.x, y: hold.y - 0.35, z: hold.z };
      toWall(tennis.ball);
      sound("hit");
    } else if (b.back && b.y > eye.y - 1.55 && b.y < eye.y + 0.5 && Math.abs(b.x - eye.x) < 1.55 && b.z < FLOOR + 2.4) {
      tennis.streak++;
      if (tennis.streak > tennis.best) { tennis.best = tennis.streak; ctx.store(BEST, tennis.best); }
      toWall(b);
      sound("hit");
    }
    wake();
  }
  function play(dt) {
    const near = !pose && !ctx.touring() && eye.z > 2.7 && eye.z < 3 && eye.x > 27.5 && eye.x < 34.5 && eye.y < 18 && eye.y > 11;
    tennis.ready = near && Math.cos(eye.yaw) < -0.25;
    let busy = false;
    if (tennis.swing > 0) { tennis.swing = Math.max(0, tennis.swing - dt); busy = true; }
    if (!near && tennis.ball) tennis.ball = null;
    const b = tennis.ball;
    if (b) {
      busy = true;
      for (let n = 0; n < 4; n++) {
        const h = dt / 4;
        b.vz -= 9.8 * h;
        b.x += b.vx * h; b.y += b.vy * h; b.z += b.vz * h;
        if (b.y < WALL && b.vy < 0) {
          b.y = WALL;
          b.vy = -b.vy * 0.8;
          const wide = Math.min(0.5 + tennis.streak * 0.05, 1.5), x = clamp(eye.x + (Math.random() * 2 - 1) * wide, COURT[0] + 0.3, COURT[1] - 0.3), time = Math.max(0.35, (eye.y - 0.6 - WALL) / b.vy);
          b.vx = (x - b.x) / time;
          // Lands once in front of the player and comes up to the hand
          b.vz = Math.max(-1, 4.9 * time * 0.62 - (b.z - FLOOR) / (time * 0.62));
          b.back = true;
          sound("wall");
        }
        if (b.z < FLOOR + 0.035 && b.vz < 0) { b.z = FLOOR + 0.035; b.vz = -b.vz * 0.78; b.bounces++; if (b.bounces < 4) sound("bounce"); }
      }
      if ((b.back && b.y > eye.y + 1.3) || b.bounces > 2 || b.y > 22) { tennis.ball = null; tennis.note = 4; }
    }
    if (tennis.note > 0) tennis.note -= dt;
    say.score(tennis.ready || b ? `${t("Seri", "Streak")} ${tennis.streak} · ${t("En iyi", "Best")} ${tennis.best}` : "");
    return busy;
  }

  /* ---- sounds, made on the spot */
  let audio = null, noise = null;
  function sound(kind) {
    const A = window.AudioContext || window.webkitAudioContext;
    if (!A || !navigator.userActivation?.hasBeenActive && !audio) return;
    if (!audio) {
      audio = new A();
      noise = audio.createBuffer(1, audio.sampleRate, audio.sampleRate);
      const d = noise.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    if (audio.state === "suspended") audio.resume();
    const now = audio.currentTime, gain = audio.createGain();
    gain.connect(audio.destination);
    const puff = (at, length, from, to, loud) => {
      const s = audio.createBufferSource(), f = audio.createBiquadFilter(), g = audio.createGain();
      s.buffer = noise;
      f.type = "bandpass"; f.Q.value = 0.8;
      f.frequency.setValueAtTime(from, at); f.frequency.exponentialRampToValueAtTime(to, at + length);
      g.gain.setValueAtTime(0.0001, at); g.gain.exponentialRampToValueAtTime(loud, at + length * 0.25); g.gain.exponentialRampToValueAtTime(0.0001, at + length);
      s.connect(f).connect(g).connect(gain);
      s.start(at, Math.random() * 0.6, length + 0.05);
    };
    const tone = (from, to, length, loud) => {
      const o = audio.createOscillator(), g = audio.createGain();
      o.frequency.setValueAtTime(from, now); o.frequency.exponentialRampToValueAtTime(to, now + length);
      g.gain.setValueAtTime(loud, now); g.gain.exponentialRampToValueAtTime(0.0001, now + length);
      o.connect(g).connect(gain);
      o.start(now); o.stop(now + length);
    };
    if (kind === "sand") { puff(now, 0.16, 2600, 1100, 0.11); puff(now + 0.09, 0.2, 4200, 1900, 0.06); } // the foot sinks in, then the grains run back
    if (kind === "hit") { tone(420, 190, 0.09, 0.22); puff(now, 0.05, 2400, 900, 0.2); }
    if (kind === "wall") { tone(210, 90, 0.08, 0.2); puff(now, 0.04, 1500, 600, 0.12); }
    if (kind === "bounce") tone(260, 120, 0.06, 0.12);
  }
  const inSand = (x, y) => {
    let c = false;
    const s = house.sand;
    for (let i = 0, j = s.length - 1; i < s.length; j = i++) if (s[i][1] > y !== s[j][1] > y && x < ((s[j][0] - s[i][0]) * (y - s[i][1])) / (s[j][1] - s[i][1]) + s[i][0]) c = !c;
    return c;
  };
  const feet = { x: 0, y: 0, way: 0 };

  /* ---- each frame */
  let offered = "";
  function update(dt) {
    let busy = false;
    parts.forEach((p) => {
      if (p.open === p.goal) return;
      const v = dt * (p.speed || (p.kind === "curtain" ? 0.4 : 1.25));
      p.open = calm ? p.goal : p.goal > p.open ? Math.min(p.goal, p.open + v) : Math.max(p.goal, p.open - v);
      setPart(p);
      busy = true;
    });
    // Nobody is swept off their feet by the bed
    if (bed.open !== bed.goal && !(pose && pose.bed) && eye.z > 2.5) {
      const dx = eye.x - BED.x, dy = eye.y - BED.y, d = Math.hypot(dx, dy);
      if (d < 1.5 && d > 0.01) { const spot = nearest(BED.x + (dx / d) * 1.6, BED.y + (dy / d) * 1.6, 2.85, 1); if (spot) Object.assign(eye, spot); }
    }
    ctx.blur(bed.open !== bed.goal && !calm ? 0.021 * (bed.goal > bed.open ? 1 : -1) * 6 * bed.open * (1 - bed.open) : 0, bed.angle);
    swings.forEach((p) => { if (sway(p, dt)) busy = true; });
    if (pose) {
      pose.k = Math.min(1, pose.k + dt * 1.5);
      aim();
      const k = 1 - Math.exp(-dt * 7);
      if (pose.bed) { eye.yaw -= bed.angle - pose.last; pose.last = bed.angle; }
      const stiff = pose.k >= 1 ? 1 : k;
      if (Math.hypot(pose.x - eye.x, pose.y - eye.y) > 1e-4) { eye.x += (pose.x - eye.x) * stiff; eye.y += (pose.y - eye.y) * stiff; busy = true; }
      if (pose.k < 1) busy = true;
    }
    if (play(dt)) busy = true;
    if (mower && mow.step(dt)) busy = true;
    const goal = show.on ? 1 : 0;
    if (show.k !== goal) { show.k = calm ? goal : clamp(show.k + Math.sign(goal - show.k) * dt * 0.7, 0, 1); busy = true; }
    film.material.uniforms.uPower.value = beam.material.uniforms.uPower.value = ease(show.k);
    // Fire and film only cost frames while someone can see them
    const nearFire = fires.filter((f) => Math.hypot(f.x - eye.x, f.y - eye.y) < (phone ? 8 : 15) && facing(f.x, f.y).k > 0.1);
    if (!calm && (nearFire.length || (show.k && nearTv()) || (!phone && LAWN.cells.some((c) => c.m.visible)))) busy = true;
    if (busy || !calm) time.value += calm ? 0 : dt;
    const s = Math.hypot(eye.x - feet.x, eye.y - feet.y);
    if (s > 0.001 && s < 1 && !pose && !ctx.hopping()) {
      feet.way += s;
      if (feet.way > 0.7) { feet.way = 0; if (eye.z > 2.6 && inSand(eye.x, eye.y)) sound("sand"); }
    }
    feet.x = eye.x; feet.y = eye.y;
    const o = body() ? options() : {}, key = [o.f && o.f.text, o.r && o.r.text].join("|");
    if (key !== offered) { offered = key; say.offer(o); }
    // Light that the fire and the film throw on what is around them
    const flick = 0.72 + 0.2 * Math.sin(time.value * 9.1) * Math.sin(time.value * 5.3) + 0.12 * Math.sin(time.value * 23);
    ctx.glow[3] = 0.1 * flick;
    ctx.glow[7] = 0.16 * flick;
    ctx.glow[11] = 0.5 * ease(show.k) * (0.93 + 0.07 * Math.sin(time.value * 0.7));
    return busy;
  }
  const body = () => document.body.classList.contains("is-walking");

  const hold = new T.Matrix4(), part = new T.Matrix4(), v = new T.Vector3();
  function draw(camera, night) {
    const far = (x, y, z, d) => (eye.x - x) ** 2 + (eye.y - y) ** 2 + 3 * (eye.z - z) ** 2 > d * d, paper = shared.common.uSketch.value > 0;
    drawLawn(camera, paper);
    fires.forEach((f) => f.all.forEach((m) => { m.visible = !paper && !far(f.x, f.y, f.z, 30); }));
    steam.visible = !paper && !far(...house.steam, 8);
    air.forEach((a) => { a.m.visible = !paper && night < 0.99 && !far(a.x, a.y, a.z, a.d); });
    film.visible = beam.visible = !paper && show.k > 0;
    racket.visible = tennis.ready && !paper;
    const b = tennis.ball;
    ballMesh.visible = shadow.visible = !!b && !paper;
    if (b) { ballAt.value.set(b.x, b.y, b.z); shadowAt.value.set(b.x, b.y, FLOOR + 0.006); }
    if (racket.visible) {
      const k = tennis.swing / 0.34, wave = Math.sin(k * Math.PI), side = Math.min(1, camera.aspect * 0.75), x = side * (0.46 - 0.4 * wave), y = -0.62 + 0.22 * wave, z = -0.82 - 0.2 * wave;
      const a = -0.2 + wave * 1.1, c = Math.cos(a), s = Math.sin(a), q = 0.35 + 0.35 * wave, cq = Math.cos(q), sq = Math.sin(q);
      part.set(c, -s * cq, s * sq, x, s, c * cq, -c * sq, y, 0, sq, cq, z, 0, 0, 0, 1);
      hold.multiplyMatrices(camera.matrixWorld, part);
      racket.material.uniforms.uHold.value.copy(hold);
      v.set(0, 0, 0);
    }
  }

  return {
    update, draw, leave, swing, mow,
    pose: () => pose,
    hide: (off) => extras.forEach((m) => { if (off) { m.userData.was = m.visible; m.visible = false; } else m.visible = m.userData.was; }),
    press(which) { const o = options()[which]; if (!o) return false; o.run(); wake(); return true; },
    tap() { if (!tennis.ready) return false; swing(); return true; },
    openAll() { parts.forEach((p) => { if (p.kind === "door") p.goal = 1; }); },
    // A closed door stops a step that would bring someone closer to it
    blocked(x, y, z, nx, ny) {
      return parts.some((p) => {
        if (!p.seg || Math.abs(z - p.z) > 1 || (p.kind === "slide" ? p.open > 0.75 : p.open > 0.6)) return false;
        const [x0, y0, x1, y1] = p.seg, far = (a, b) => { const k = clamp(((a - x0) * (x1 - x0) + (b - y0) * (y1 - y0)) / ((x1 - x0) ** 2 + (y1 - y0) ** 2), 0, 1); return Math.hypot(a - x0 - k * (x1 - x0), b - y0 - k * (y1 - y0)); };
        const d = far(nx, ny);
        return d < 0.24 && d < far(x, y);
      });
    },
  };
}
