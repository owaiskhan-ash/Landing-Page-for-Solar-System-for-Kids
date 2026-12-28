import { lerp, portraitAmount, smoothstep } from "@/lib/math";
import { POV_BY_ID, type PovId } from "@/lib/pov";
import { WORLDS, WORLD_SPACING } from "@/lib/worlds";
import { worldFocusAt } from "@/lib/journey";
import { terrainHeightAt } from "./terrain";

/** Every stage lives 900 units further along +X in the same endless sky. */
export const STAGE_BASE: [number, number, number][] = [
  [0, 0, 0],
  [900, 0, 0],
  [1800, 0, 0],
  [2700, 0, 0],
  [3600, 0, 0],
  [4500, 0, 0],
];

export interface Pose {
  x: number;
  y: number;
  z: number;
  tx: number;
  ty: number;
  tz: number;
  fov: number;
  roll: number;
}

export function createPose(): Pose {
  return { x: 0, y: 0, z: 8, tx: 0, ty: 0, tz: 0, fov: 34, roll: 0 };
}

/* ------------------------------------------------------------------ hero */

function poseHero(p: Pose, u: number, pf: number, time: number, px: number, py: number) {
  const e = smoothstep(0, 1, u);
  p.x = lerp(0.1, -0.28, e) + px * 0.16 * (1 - 0.3 * pf);
  p.y = lerp(0.18, 0.05, e) + py * 0.1 - pf * 0.05;
  p.z = lerp(7.8, 6.95, e) - pf * 0.2;
  p.tx = lerp(0.02, 0.1, e);
  p.ty = lerp(-0.03, 0.0, e) + py * 0.02;
  p.tz = 0;
  p.fov = 33;
  p.roll = Math.sin(time * 0.12) * 0.006 + px * 0.008;
}

/* ------------------------------------------------------------------- sun */

function poseSun(p: Pose, u: number, pf: number, time: number, px: number, py: number) {
  const e = smoothstep(0, 1, u);
  const base = STAGE_BASE[1];

  // Desktop: slide in for a stately close-up while the star stays on the right.
  const dsx = lerp(0.8, 1.4, e);
  const dsy = lerp(2.8, 1.3, e);
  const dsz = lerp(58, 42, e);
  const dlx = lerp(-3.0, -3.4, e);
  const dly = lerp(0.55, 0.3, e);

  // Portrait: the star floats above the copy.
  const msx = 0;
  const msy = lerp(3.6, 2.4, e);
  const msz = lerp(66, 54, e);
  const mlx = 0;
  const mly = lerp(-3.6, -4.4, e);

  p.x = base[0] + lerp(dsx, msx, pf) + px * 0.35 * (1 - 0.4 * pf);
  p.y = lerp(dsy, msy, pf) + py * 0.22;
  p.z = lerp(dsz, msz, pf);
  p.tx = base[0] + lerp(dlx, mlx, pf);
  p.ty = lerp(dly, mly, pf) + py * 0.08;
  p.tz = 0;
  p.fov = 33;
  p.roll = Math.sin(time * 0.1) * 0.005 + px * 0.008;
}

/* ---------------------------------------------------------------- worlds */

function poseWorlds(
  p: Pose,
  u: number,
  pf: number,
  time: number,
  px: number,
  py: number
) {
  const base = STAGE_BASE[2];
  const focus = worldFocusAt(u);
  const i = focus.index;
  const j = Math.min(i + 1, 7);
  const tr = focus.travel;

  const a = WORLDS[i];
  const b = WORLDS[j];
  const cx = lerp(a.x, b.x, tr);
  const cy = lerp(a.y, b.y, tr);
  const cz = lerp(-WORLD_SPACING * i, -WORLD_SPACING * j, tr);

  const d0 = a.radius * lerp(a.look.frame, a.look.frameM, pf);
  const d1 = b.radius * lerp(b.look.frame, b.look.frameM, pf);
  const arc = Math.sin(Math.PI * tr);
  const d = lerp(d0, d1, tr) * (1.02 - 0.055 * focus.hold) * (1 - 0.05 * arc);

  const dir = i % 2 === 0 ? 1 : -1;
  const yaw = dir * (focus.hold * 0.16 - 0.08) + px * 0.03 + arc * 0.06 * dir;

  const camX = cx + d * Math.sin(yaw) + arc * 0.12 * d * dir + px * d * 0.028;
  const camY = cy + 0.015 * d + arc * 0.36 * d - py * d * 0.022;
  const camZ = cz + d * Math.cos(yaw);

  const composeX = -(1 - pf) * 0.115 * d;
  // On portrait, look slightly below the planet center so the globe sits higher
  // in the open space above the bottom world card HUD.
  const composeY = lerp(-0.022, -0.068, pf) * d;

  p.x = base[0] + camX;
  p.y = camY;
  p.z = base[2] + camZ;
  p.tx = base[0] + cx + composeX;
  p.ty = cy + composeY;
  p.tz = cz;
  p.fov = 34;
  p.roll =
    Math.sin(Math.PI * tr) * 0.075 * dir +
    px * 0.007 +
    Math.sin(time * 0.11) * 0.0025;
}

/* ------------------------------------------------------------------- pov */

function posePov(
  p: Pose,
  u: number,
  pf: number,
  povId: PovId,
  time: number,
  px: number,
  py: number
) {
  const base = STAGE_BASE[3];
  const world = POV_BY_ID[povId];
  const { seed, amp } = world.terrain;

  const tt = smoothstep(0.02, 0.95, u);
  const z = lerp(14, -21, tt);
  const x = Math.sin(z * 0.09 + seed) * 2.2 + seed * 0.14;
  const ground = terrainHeightAt(x, z, seed, amp);
  const stepBob =
    Math.sin(time * 1.15 + z * 0.3) * 0.035 * (1 - pf * 0.4) +
    Math.sin(time * 0.5) * 0.025;
  const camY = ground + 2.05 + stepBob;

  p.x = base[0] + x;
  p.y = camY;
  p.z = base[2] + z;
  p.tx = base[0] + x + px * 3.6 + Math.sin(z * 0.07 + seed) * 1.3;
  p.ty = camY + 2.05 + py * 1.25 + Math.sin(time * 0.35) * 0.06;
  p.tz = base[2] + z - 36;
  p.fov = lerp(38, 46, pf);
  p.roll = Math.sin(time * 0.3) * 0.004 + px * 0.012;
}

/* -------------------------------------------------------------- features */

function poseFeatures(
  p: Pose,
  u: number,
  pf: number,
  time: number,
  px: number,
  py: number
) {
  const base = STAGE_BASE[4];
  const e = smoothstep(0, 1, u);

  const dx = lerp(0.2, -0.3, e);
  const dy = lerp(0.5, 0.35, e);
  const dz = lerp(12.8, 11.8, e);
  const dlx = lerp(-0.25, -0.45, e);
  const dly = lerp(-0.05, 0.0, e);

  const mx = 0;
  const my = lerp(1.1, 0.95, e);
  const mz = lerp(15.5, 14.6, e);
  const mlx = 0;
  const mly = lerp(2.15, 2.0, e);

  p.x = base[0] + lerp(dx, mx, pf) + px * 0.3;
  p.y = lerp(dy, my, pf) + py * 0.2;
  p.z = lerp(dz, mz, pf);
  p.tx = base[0] + lerp(dlx, mlx, pf);
  p.ty = lerp(dly, mly, pf) + py * 0.05;
  p.tz = 0;
  p.fov = lerp(31, 33, pf);
  p.roll = Math.sin(time * 0.09) * 0.004 + px * 0.006;
}

/* ---------------------------------------------------------------- finale */

function poseFinale(
  p: Pose,
  u: number,
  pf: number,
  time: number,
  px: number,
  py: number
) {
  const base = STAGE_BASE[5];
  const k = smoothstep(0, 1, u);

  const dx = lerp(2, -2, k);
  const dy = lerp(36, 33, k);
  const dz = lerp(24, 22.5, k);
  const dlx = lerp(-4.0, -4.2, k);
  const dly = lerp(0.5, 0.4, k);

  const mx = 0;
  const my = lerp(76, 71, k);
  const mz = lerp(52, 49, k);
  const mlx = 0;
  const mly = lerp(-13, -15, k);

  const drift = Math.sin(time * 0.06);

  p.x =
    base[0] +
    lerp(dx, mx, pf) +
    drift * 0.9 * (1 - pf) +
    px * (1.1 - 0.7 * pf);
  p.y = lerp(dy, my, pf) + Math.cos(time * 0.05) * 0.5 + py * 0.6;
  p.z = lerp(dz, mz, pf);
  p.tx = base[0] + lerp(dlx, mlx, pf);
  p.ty = lerp(dly, mly, pf);
  p.tz = 0;
  p.fov = lerp(lerp(33, 35, k), lerp(34, 36, k), pf);
  p.roll = lerp(0.0, 0.012, k) * (1 - pf) + Math.sin(time * 0.1) * 0.002;
}

/* ------------------------------------------------------------ dispatcher */

/**
 * Fills `p` with the ideal camera pose for an act at local progress `u`.
 * Used both for the live camera and for blending the warp between acts.
 */
export function computePose(
  p: Pose,
  actIndex: number,
  u: number,
  aspect: number,
  povId: PovId,
  time: number,
  px: number,
  py: number
) {
  const pf = portraitAmount(aspect);
  switch (actIndex) {
    case 0:
      poseHero(p, u, pf, time, px, py);
      break;
    case 1:
      poseSun(p, u, pf, time, px, py);
      break;
    case 2:
      poseWorlds(p, u, pf, time, px, py);
      break;
    case 3:
      posePov(p, u, pf, povId, time, px, py);
      break;
    case 4:
      poseFeatures(p, u, pf, time, px, py);
      break;
    default:
      poseFinale(p, u, pf, time, px, py);
      break;
  }
}

/** The camera pose used by each stage to frame its models responsively. */
export function frameFor(aspect: number) {
  return portraitAmount(aspect);
}
