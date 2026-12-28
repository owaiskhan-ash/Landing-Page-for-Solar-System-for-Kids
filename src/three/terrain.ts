import * as THREE from "three";
import { smoothstep } from "@/lib/math";

/**
 * The surface POV camera and terrain mesh share this deterministic height
 * field so the camera always walks just above the ground.
 */
function hash2(x: number, y: number) {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
  return n - Math.floor(n);
}

function vnoise(x: number, y: number) {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const xf = x - xi;
  const yf = y - yi;
  const u = xf * xf * (3 - 2 * xf);
  const v = yf * yf * (3 - 2 * yf);
  const a = hash2(xi, yi);
  const b = hash2(xi + 1, yi);
  const c = hash2(xi, yi + 1);
  const d = hash2(xi + 1, yi + 1);
  return a * (1 - u) * (1 - v) + b * u * (1 - v) + c * (1 - u) * v + d * u * v;
}

function fbm2(x: number, y: number, octaves = 4) {
  let sum = 0;
  let amp = 0.5;
  let norm = 0;
  let fx = x;
  let fy = y;
  for (let i = 0; i < octaves; i++) {
    sum += amp * vnoise(fx, fy);
    norm += amp;
    const nx = fx * 2.03 + 1.7;
    const ny = fy * 2.03 + 9.2;
    fx = nx;
    fy = ny;
    amp *= 0.5;
  }
  return sum / norm;
}

function ridged2(x: number, y: number, octaves = 4) {
  let sum = 0;
  let amp = 0.5;
  let norm = 0;
  let fx = x;
  let fy = y;
  for (let i = 0; i < octaves; i++) {
    const n = 1 - Math.abs(vnoise(fx, fy) * 2 - 1);
    sum += amp * n * n;
    norm += amp;
    const nx = fx * 2.07 + 1.3;
    const ny = fy * 2.07 + 4.7;
    fx = nx;
    fy = ny;
    amp *= 0.5;
  }
  return sum / norm;
}

/** Raw height (before per-world amplitude). x runs left/right, z runs forward toward −z. */
export function rawTerrainHeight(x: number, z: number, seed: number) {
  const far = smoothstep(34, 190, -z);
  const roll = fbm2(x * 0.034 + seed * 2.3, z * 0.034 + seed, 4) * 2 - 1;
  const roll2 = fbm2(x * 0.012 + seed, z * 0.012 - seed, 3) * 2 - 1;
  const ridges = ridged2(x * 0.017 + seed * 1.9, z * 0.017 + seed * 0.7, 4);
  const range = 0.55 + 0.45 * vnoise(x * 0.006 + seed * 3, 11.3);
  const farFactor = far * far;
  const farH =
    farFactor * (Math.pow(ridges, 1.65) * 42 * range + 6 * (roll2 * 0.5 + 0.5));
  const nearH = roll * 1.05 * (1 - 0.6 * far) + roll2 * 0.5;
  const detail = (vnoise(x * 0.45 + seed, z * 0.45) * 0.12 - 0.06) * (1 - far * 0.5);
  return nearH + farH + detail;
}

export function terrainHeightAt(
  x: number,
  z: number,
  seed: number,
  amplitude: number
) {
  return rawTerrainHeight(x, z, seed) * amplitude;
}

/**
 * Builds one large heightfield heading toward −z. Resolution is intentionally
 * modest so phones can render the surface at a smooth frame rate.
 */
export function buildTerrainGeometry(seed: number, amplitude: number) {
  const cols = 150;
  const rows = 170;
  const xMin = -250;
  const xMax = 250;
  const zNear = 56;
  const zFar = -540;

  const count = (cols + 1) * (rows + 1);
  const positions = new Float32Array(count * 3);
  const indices = new Uint32Array(cols * rows * 6);

  let p = 0;
  for (let j = 0; j <= rows; j++) {
    const v = j / rows;
    // Bias rows slightly toward the camera where detail is visible.
    const vz = Math.pow(v, 1.08);
    const z = zNear + (zFar - zNear) * vz;
    for (let i = 0; i <= cols; i++) {
      const u = i / cols;
      const x = xMin + (xMax - xMin) * u;
      positions[p++] = x;
      positions[p++] = rawTerrainHeight(x, z, seed) * amplitude;
      positions[p++] = z;
    }
  }

  let k = 0;
  const stride = cols + 1;
  for (let j = 0; j < rows; j++) {
    for (let i = 0; i < cols; i++) {
      const a = j * stride + i;
      const b = a + 1;
      const c = a + stride;
      const d = c + 1;
      indices[k++] = a;
      indices[k++] = b;
      indices[k++] = c;
      indices[k++] = b;
      indices[k++] = d;
      indices[k++] = c;
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geometry.setIndex(new THREE.BufferAttribute(indices, 1));
  geometry.computeVertexNormals();
  geometry.computeBoundingSphere();
  return geometry;
}
