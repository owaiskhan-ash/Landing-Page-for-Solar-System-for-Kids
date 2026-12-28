import * as THREE from "three";

/**
 * Additive glow blending that lets the transparent canvas composite correctly:
 * colour and coverage both accumulate (One/One) so glowing sprites never punch
 * opaque black holes into the CSS backdrop beneath the canvas.
 */
export const ADDITIVE = {
  transparent: true,
  depthWrite: false,
  blending: THREE.CustomBlending,
  blendEquation: THREE.AddEquation,
  blendSrc: THREE.OneFactor,
  blendDst: THREE.OneFactor,
  blendEquationAlpha: THREE.AddEquation,
  blendSrcAlpha: THREE.OneFactor,
  blendDstAlpha: THREE.OneFactor,
} as const;

/** Convert an sRGB hex string to raw RGB components for display-space shaders. */
export function rawColor(hex: string): THREE.Color {
  const value = hex.replace("#", "");
  const full =
    value.length === 3
      ? value
          .split("")
          .map((c) => c + c)
          .join("")
      : value;
  const r = parseInt(full.slice(0, 2), 16) / 255;
  const g = parseInt(full.slice(2, 4), 16) / 255;
  const b = parseInt(full.slice(4, 6), 16) / 255;
  return new THREE.Color(Number.isFinite(r) ? r : 1, Number.isFinite(g) ? g : 1, Number.isFinite(b) ? b : 1);
}

/** Ashima / Stefan Gustavson simplex noise, 3D. */
export const SIMPLEX_GLSL = /* glsl */ `
vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec4 mod289(vec4 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec4 permute(vec4 x) { return mod289(((x * 34.0) + 1.0) * x); }
vec4 taylorInvSqrt(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }

float snoise(vec3 v) {
  const vec2 C = vec2(1.0 / 6.0, 1.0 / 3.0);
  const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);
  vec3 i = floor(v + dot(v, C.yyy));
  vec3 x0 = v - i + dot(i, C.xxx);
  vec3 g = step(x0.yzx, x0.xyz);
  vec3 l = 1.0 - g;
  vec3 i1 = min(g.xyz, l.zxy);
  vec3 i2 = max(g.xyz, l.zxy);
  vec3 x1 = x0 - i1 + C.xxx;
  vec3 x2 = x0 - i2 + C.yyy;
  vec3 x3 = x0 - D.yyy;
  i = mod289(i);
  vec4 p = permute(permute(permute(
      i.z + vec4(0.0, i1.z, i2.z, 1.0))
    + i.y + vec4(0.0, i1.y, i2.y, 1.0))
    + i.x + vec4(0.0, i1.x, i2.x, 1.0));
  float n_ = 0.142857142857;
  vec3 ns = n_ * D.wyz - D.xzx;
  vec4 j = p - 49.0 * floor(p * ns.z * ns.z);
  vec4 x_ = floor(j * ns.z);
  vec4 y_ = floor(j - 7.0 * x_);
  vec4 x = x_ * ns.x + ns.yyyy;
  vec4 y = y_ * ns.x + ns.yyyy;
  vec4 h = 1.0 - abs(x) - abs(y);
  vec4 b0 = vec4(x.xy, y.xy);
  vec4 b1 = vec4(x.zw, y.zw);
  vec4 s0 = floor(b0) * 2.0 + 1.0;
  vec4 s1 = floor(b1) * 2.0 + 1.0;
  vec4 sh = -step(h, vec4(0.0));
  vec4 a0 = b0.xzyw + s0.xzyw * sh.xxyy;
  vec4 a1 = b1.xzyw + s1.xzyw * sh.zzww;
  vec3 p0 = vec3(a0.xy, h.x);
  vec3 p1 = vec3(a0.zw, h.y);
  vec3 p2 = vec3(a1.xy, h.z);
  vec3 p3 = vec3(a1.zw, h.w);
  vec4 norm = taylorInvSqrt(vec4(dot(p0, p0), dot(p1, p1), dot(p2, p2), dot(p3, p3)));
  p0 *= norm.x; p1 *= norm.y; p2 *= norm.z; p3 *= norm.w;
  vec4 m = max(0.6 - vec4(dot(x0, x0), dot(x1, x1), dot(x2, x2), dot(x3, x3)), 0.0);
  m = m * m;
  return 42.0 * dot(m * m, vec4(dot(p0, x0), dot(p1, x1), dot(p2, x2), dot(p3, x3)));
}
`;

export const NOISE_HELPERS = /* glsl */ `
float fbm(vec3 p) {
  float sum = 0.0;
  float amp = 0.5;
  for (int i = 0; i < 4; i++) {
    sum += amp * snoise(p);
    p = p * 2.03 + vec3(3.1, 1.7, 7.3);
    amp *= 0.5;
  }
  return sum;
}
float ridged(vec3 p) {
  float sum = 0.0;
  float amp = 0.5;
  for (int i = 0; i < 4; i++) {
    float n = 1.0 - abs(snoise(p));
    sum += amp * n * n;
    p = p * 2.07 + vec3(1.3, 7.1, 4.7);
    amp *= 0.5;
  }
  return sum;
}
`;

/* ------------------------------------------------------------------ planets */

export const planetVert = /* glsl */ `
varying vec3 vWPos;
varying vec3 vWNormal;
varying vec2 vUv;
void main() {
  vUv = uv;
  vec4 wp = modelMatrix * vec4(position, 1.0);
  vWPos = wp.xyz;
  vWNormal = normalize(mat3(modelMatrix) * normal);
  gl_Position = projectionMatrix * viewMatrix * wp;
}
`;

export const planetFrag = /* glsl */ `
precision highp float;
uniform sampler2D uMap;
uniform sampler2D uNight;
uniform sampler2D uClouds;
uniform sampler2D uSpec;
uniform sampler2D uNormal;
uniform float uHasNight;
uniform float uHasClouds;
uniform float uHasSpec;
uniform float uHasNormal;
uniform float uCloudDrift;
uniform float uTime;
uniform vec3 uSunDir;
varying vec3 vWPos;
varying vec3 vWNormal;
varying vec2 vUv;

// Cotangent-frame normal perturbation from screen-space derivatives.
vec3 perturbNormal(vec3 N, vec3 P, vec2 uv, vec3 mapN) {
  vec3 dp1 = dFdx(P);
  vec3 dp2 = dFdy(P);
  vec2 duv1 = dFdx(uv);
  vec2 duv2 = dFdy(uv);
  vec3 dp2perp = cross(dp2, N);
  vec3 dp1perp = cross(N, dp1);
  vec3 T = dp2perp * duv1.x + dp1perp * duv2.x;
  vec3 B = dp2perp * duv1.y + dp1perp * duv2.y;
  float invmax = inversesqrt(max(max(dot(T, T), dot(B, B)), 1e-12));
  mat3 tbn = mat3(T * invmax, B * invmax, N);
  return normalize(tbn * mapN);
}

void main() {
  vec3 N = normalize(vWNormal);
  vec3 L = normalize(uSunDir);
  vec3 V = normalize(cameraPosition - vWPos);

  if (uHasNormal > 0.5) {
    vec3 tn = texture2D(uNormal, vUv).xyz * 2.0 - 1.0;
    tn.xy *= 0.85;
    N = perturbNormal(N, vWPos, vUv, normalize(tn));
  }

  float ndl = dot(N, L);
  float diff = clamp((ndl + 0.04) / 1.04, 0.0, 1.0);
  float daylight = smoothstep(-0.12, 0.2, ndl);

  vec3 albedo = texture2D(uMap, vUv).rgb;
  vec3 col = albedo * (0.03 + 1.06 * diff);

  if (uHasClouds > 0.5) {
    float c = texture2D(uClouds, vec2(vUv.x + uTime * uCloudDrift, vUv.y)).r;
    float cover = smoothstep(0.12, 0.8, c) * 0.92;
    col = mix(col, vec3(0.97, 0.975, 0.99) * (0.03 + 1.06 * diff), cover);
  }

  if (uHasSpec > 0.5) {
    float mask = texture2D(uSpec, vUv).r;
    vec3 H = normalize(L + V);
    float s = pow(max(dot(N, H), 0.0), 56.0) * mask * 0.5;
    col += vec3(1.0, 0.97, 0.9) * s * step(0.0, ndl);
  }

  if (uHasNight > 0.5) {
    vec3 lights = texture2D(uNight, vUv).rgb;
    col += lights * 1.35 * (1.0 - smoothstep(0.02, 0.24, diff));
  }

  col = col / (1.0 + 0.06 * col);
  gl_FragColor = vec4(col, 1.0);
}
`;

export const atmoFrag = /* glsl */ `
precision highp float;
uniform vec3 uColor;
uniform vec3 uSunDir;
uniform float uStrength;
varying vec3 vWNormal;
varying vec3 vWPos;
void main() {
  vec3 N = normalize(vWNormal);
  vec3 V = normalize(cameraPosition - vWPos);
  float rim = pow(1.0 - clamp(dot(N, V), 0.0, 1.0), 3.0);
  float sun = smoothstep(-0.3, 0.55, dot(N, normalize(uSunDir)));
  float a = clamp(rim * uStrength * (0.22 + 0.95 * sun), 0.0, 1.0);
  gl_FragColor = vec4(uColor * a * 0.72, a * 0.72);
}
`;

/* ---------------------------------------------------------------- rings */

export const ringVert = /* glsl */ `
varying vec2 vP;
void main() {
  vP = position.xy;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

export const ringFrag = /* glsl */ `
precision highp float;
uniform vec3 uColA;
uniform vec3 uColB;
uniform float uInner;
uniform float uOuter;
uniform float uOpacity;
uniform sampler2D uRing;
uniform float uUseTex;
varying vec2 vP;
void main() {
  float r = length(vP);
  float t = (r - uInner) / (uOuter - uInner);
  if (t < 0.0 || t > 1.0) discard;
  if (uUseTex > 0.5) {
    // Real Cassini ring profile: radial strip sampled across the ring system.
    vec4 c = texture2D(uRing, vec2(t, 0.5));
    gl_FragColor = vec4(c.rgb, c.a * uOpacity);
    return;
  }
  float fine = sin(t * 230.0 + 1.2 * sin(t * 34.0)) * 0.5 + 0.5;
  float mid = sin(t * 64.0 + 1.7) * 0.5 + 0.5;
  float band = mix(0.45, 1.0, fine) * mix(0.7, 1.0, mid);
  float alpha = smoothstep(0.0, 0.05, t) * smoothstep(1.0, 0.93, t);
  alpha *= 0.3 + 0.65 * band;
  alpha *= uOpacity;
  vec3 col = mix(uColA, uColB, clamp(smoothstep(0.0, 1.0, t) * 0.8 + fine * 0.2, 0.0, 1.0));
  gl_FragColor = vec4(col, alpha);
}
`;

/* ------------------------------------------------------------------- sun */

export const sunFrag = /* glsl */ `
precision highp float;
uniform sampler2D uMap;
varying vec2 vUv;
varying vec3 vWPos;
varying vec3 vWNormal;
void main() {
  vec3 N = normalize(vWNormal);
  vec3 V = normalize(cameraPosition - vWPos);
  float mu = clamp(dot(N, V), 0.0, 1.0);
  vec3 tex = texture2D(uMap, vUv).rgb;
  vec3 col = tex * (0.7 + 0.5 * pow(mu, 0.5));
  col *= mix(vec3(0.92, 0.55, 0.3), vec3(1.0), smoothstep(0.0, 0.45, mu));
  gl_FragColor = vec4(col * 1.1, 1.0);
}
`;

/* --------------------------------------------------------------- corona */

export const coronaVert = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

export const coronaFrag = /* glsl */ `
precision highp float;
uniform float uTime;
uniform vec3 uColor;
uniform float uIntensity;
uniform float uSeed;
varying vec2 vUv;

float hash21(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}
float vnoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float a = hash21(i);
  float b = hash21(i + vec2(1.0, 0.0));
  float c = hash21(i + vec2(0.0, 1.0));
  float d = hash21(i + vec2(1.0, 1.0));
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}
float fbm2(vec2 p) {
  float sum = 0.0;
  float amp = 0.5;
  for (int i = 0; i < 4; i++) {
    sum += amp * vnoise(p);
    p = p * 2.07 + vec2(1.7, 9.2);
    amp *= 0.5;
  }
  return sum;
}

void main() {
  vec2 p = vUv * 2.0 - 1.0;
  float d = length(p);
  float ang = atan(p.y, p.x);
  float rays = 0.55 + 0.45 * fbm2(vec2(ang * 2.6 + uSeed, d * 2.4 - uTime * 0.06 + uSeed * 1.7));
  rays *= 0.7 + 0.3 * sin(ang * 11.0 + uTime * 0.15 + uSeed * 4.0);
  float edge = smoothstep(0.0, 0.14, 1.0 - d);
  float core = exp(-d * d * 2.2) * 0.55;
  float halo = pow(max(0.0, 1.0 - d), 3.2) * rays * 1.15;
  float a = clamp((core + halo) * edge * uIntensity, 0.0, 1.0);
  gl_FragColor = vec4(uColor * a, a);
}
`;

/* ------------------------------------------------------------- starfield */

export const starVert = /* glsl */ `
attribute float aSize;
attribute float aPhase;
attribute vec3 aColor;
uniform float uTime;
uniform float uPixelRatio;
varying vec3 vColor;
varying float vTwinkle;
void main() {
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  gl_Position = projectionMatrix * mv;
  vColor = aColor;
  vTwinkle = 0.65 + 0.35 * sin(uTime * (0.5 + aPhase * 1.3) + aPhase * 30.0);
  gl_PointSize = aSize * uPixelRatio * (0.8 + 0.45 * vTwinkle);
}
`;

export const starFrag = /* glsl */ `
precision mediump float;
varying vec3 vColor;
varying float vTwinkle;
void main() {
  vec2 uv = gl_PointCoord - 0.5;
  float d = length(uv);
  float core = exp(-d * d * 38.0);
  float halo = exp(-d * d * 6.0) * 0.22;
  float a = smoothstep(0.5, 0.16, d) * 0.9;
  vec3 col = vColor * (core * 1.5 + halo) * vTwinkle;
  gl_FragColor = vec4(col * a, a);
}
`;

/* -------------------------------------------------------- particle halos */

export const windVert = /* glsl */ `
attribute float aAngle;
attribute float aRadius;
attribute float aSpeed;
attribute float aY;
attribute float aSize;
attribute float aPhase;
uniform float uTime;
uniform float uPixelRatio;
uniform float uMinRadius;
uniform float uSpread;
varying float vAlpha;
void main() {
  float radius = uMinRadius + mod(aRadius + uTime * aSpeed * 2.4, uSpread);
  float ang = aAngle + uTime * aSpeed;
  vec2 p = vec2(cos(ang), sin(ang) * 0.42) * radius;
  vec3 pos = vec3(p.x, p.y + aY, sin(ang * 2.0) * 1.2);
  vec4 mv = modelViewMatrix * vec4(pos, 1.0);
  gl_Position = projectionMatrix * mv;
  vAlpha = (0.35 + 0.65 * sin(uTime * (0.6 + aPhase) + aPhase * 20.0) * 0.5 + 0.35) * smoothstep(uSpread, uSpread * 0.6, radius);
  gl_PointSize = aSize * uPixelRatio * (220.0 / max(6.0, -mv.z));
}
`;

export const windFrag = /* glsl */ `
precision mediump float;
uniform vec3 uColor;
varying float vAlpha;
void main() {
  vec2 uv = gl_PointCoord - 0.5;
  float d = length(uv);
  float a = smoothstep(0.5, 0.0, d) * clamp(vAlpha, 0.0, 1.0) * 0.8;
  gl_FragColor = vec4(uColor * a, a);
}
`;

/* -------------------------------------------------------------- terrain */

export const terrainVert = /* glsl */ `
varying vec3 vN;
varying vec3 vWPos;
varying vec3 vLoc;
void main() {
  vLoc = position;
  vec4 wp = modelMatrix * vec4(position, 1.0);
  vWPos = wp.xyz;
  vN = normalize(mat3(modelMatrix) * normal);
  gl_Position = projectionMatrix * viewMatrix * wp;
}
`;

export const terrainFrag = /* glsl */ `
precision highp float;
uniform vec3 uLow;
uniform vec3 uMid;
uniform vec3 uHigh;
uniform vec3 uPeak;
uniform vec3 uFogCol;
uniform vec3 uSunCol;
uniform vec3 uSunDir;
uniform float uFogDensity;
uniform float uSeed;
uniform float uTime;
varying vec3 vN;
varying vec3 vWPos;
varying vec3 vLoc;

float hash21(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}
float vnoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float a = hash21(i);
  float b = hash21(i + vec2(1.0, 0.0));
  float c = hash21(i + vec2(0.0, 1.0));
  float d = hash21(i + vec2(1.0, 1.0));
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}
float fbm2(vec2 p) {
  float sum = 0.0;
  float amp = 0.5;
  for (int i = 0; i < 4; i++) {
    sum += amp * vnoise(p);
    p = p * 2.07 + vec2(1.7, 9.2);
    amp *= 0.5;
  }
  return sum;
}

void main() {
  vec3 N = normalize(vN);
  vec3 L = normalize(uSunDir);
  float h = vLoc.y;
  vec2 uvw = vLoc.xz;
  float n = fbm2(uvw * 0.32 + vec2(uSeed, uSeed * 1.7));
  float fine = fbm2(uvw * 1.7 + vec2(uSeed * 2.3, uSeed));
  float grain = hash21(floor(uvw * 22.0)) * 0.5 + 0.5;
  vec3 col = mix(uLow, uMid, smoothstep(0.2, 4.5, h + n * 2.0));
  col = mix(col, uHigh, smoothstep(4.0, 16.0, h + n * 5.0));
  col = mix(col, uPeak, smoothstep(14.0, 32.0, h + n * 7.0));
  col *= 0.82 + 0.32 * n + 0.1 * fine + 0.06 * (grain - 0.5);
  float diff = clamp(dot(N, L) * 0.85 + 0.28, 0.0, 1.25);
  vec3 lit = col * diff;
  float slope = 1.0 - clamp(N.y, 0.0, 1.0);
  lit += uSunCol * pow(slope, 1.7) * 0.18 * clamp(dot(N, L) + 0.3, 0.0, 1.0);
  float dist = length(vWPos - cameraPosition);
  float fog = clamp(1.0 - exp(-dist * uFogDensity), 0.0, 1.0);
  lit = mix(lit, uFogCol, fog);
  gl_FragColor = vec4(lit, 1.0);
}
`;
