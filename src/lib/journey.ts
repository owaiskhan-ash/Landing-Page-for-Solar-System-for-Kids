import type Lenis from "lenis";
import { clamp, easeInOutCubic } from "./math";

export type ActId = "hero" | "sun" | "worlds" | "pov" | "features" | "finale";

export interface ActDef {
  id: ActId;
  label: string;
  short: string;
  /** Relative scroll duration, in "design units". The six acts sum to 1000. */
  duration: number;
  accent: string;
}

export const ACTS: ActDef[] = [
  { id: "hero", label: "Launch", short: "Launch", duration: 110, accent: "#ffb15c" },
  { id: "sun", label: "The Sun", short: "The Sun", duration: 150, accent: "#ff9a4d" },
  { id: "worlds", label: "The Worlds", short: "Worlds", duration: 340, accent: "#8fc7ff" },
  { id: "pov", label: "Surface POV", short: "Surface POV", duration: 200, accent: "#ff8a5c" },
  { id: "features", label: "Why SOL", short: "Why SOL", duration: 110, accent: "#b49bff" },
  { id: "finale", label: "Blast off", short: "Blast off", duration: 90, accent: "#ffd9a0" },
];

export const ACT_IDS = ACTS.map((act) => act.id);
export const TOTAL_UNITS = ACTS.reduce((sum, act) => sum + act.duration, 0);
export const SCROLL_UNITS = TOTAL_UNITS;

/** The first 9% of each act is a cinematic warp from the previous stage. */
export const TRANSITION = 0.09;

export const ACT_START_UNITS = ACTS.reduce<number[]>((starts, _act, index) => {
  starts.push(index === 0 ? 0 : starts[index - 1] + ACTS[index - 1].duration);
  return starts;
}, []);

export const actStartT = (index: number) =>
  ACT_START_UNITS[index] / TOTAL_UNITS;

export const actEndT = (index: number) =>
  (ACT_START_UNITS[index] + ACTS[index].duration) / TOTAL_UNITS;

/** Convert an act's local progress (0–1) into global scroll progress (0–1). */
export const tForLocal = (index: number, local = 0) =>
  (ACT_START_UNITS[index] + ACTS[index].duration * clamp(local)) / TOTAL_UNITS;

export function actIndexAt(t: number) {
  const units = clamp(t) * TOTAL_UNITS;
  let index = 0;
  for (let i = 0; i < ACTS.length; i++) {
    if (units >= ACT_START_UNITS[i]) index = i;
  }
  return index;
}

export function localProgressAt(t: number, index = actIndexAt(t)) {
  const units = clamp(t) * TOTAL_UNITS;
  return clamp(
    (units - ACT_START_UNITS[index]) / ACTS[index].duration
  );
}

/** Scroll progress that frames world i in its stable "held" pose. */
export const worldTargetT = (worldIndex: number, f = 0.3) =>
  tForLocal(2, (clamp(worldIndex, 0, 7) + f) / 8);

export const NAV_TARGETS: Record<ActId, number> = {
  hero: 0,
  sun: tForLocal(1, 0.13),
  worlds: tForLocal(2, 0.05),
  pov: tForLocal(3, 0.12),
  features: tForLocal(4, 0.12),
  finale: tForLocal(5, 0.14),
};

/** Mutable, render-free journey state read by the camera rig every frame. */
export const journey = {
  t: 0,
  actIndex: 0,
  local: 0,
  px: 0,
  py: 0,
  range: 1,
};

/** Shared Lenis instance so any button can glide the page. */
export const nav: { lenis: Lenis | null } = { lenis: null };

export const WORLD_FOCUS = {
  holdEnd: 0.8,
  activeSwitch: 0.86,
};

export interface WorldFocus {
  /** Currently occupied planet slot. */
  index: number;
  /** 0–1 progress inside that slot. */
  fraction: number;
  /** 0–1 travel from planet i to i+1 (eased). */
  travel: number;
  /** 0–1 "sitting on the planet" progress. */
  hold: number;
  /** World whose card is currently shown. */
  active: number;
}

export function worldFocusAt(progress: number): WorldFocus {
  const w = clamp(progress, 0, 0.999999);
  const x = w * 8;
  const index = Math.min(7, Math.floor(x));
  const fraction = x - index;
  const last = index === 7;
  const rawTravel = last
    ? 0
    : clamp((fraction - WORLD_FOCUS.holdEnd) / (1 - WORLD_FOCUS.holdEnd));
  const travel = easeInOutCubic(rawTravel);
  const hold = clamp(fraction / WORLD_FOCUS.holdEnd);
  const active = last
    ? 7
    : fraction > WORLD_FOCUS.activeSwitch
      ? Math.min(index + 1, 7)
      : index;
  return { index, fraction, travel, hold, active };
}

export function scrollRangePx() {
  if (typeof document === "undefined") return 1;
  return Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
}

const easeOutQuart = (t: number) => 1 - Math.pow(1 - t, 4);

export function goToT(target: number) {
  if (typeof window === "undefined") return;
  const t = clamp(target);
  const y = t * scrollRangePx();
  const lenis = nav.lenis;
  if (lenis) {
    const distance = Math.abs(y - window.scrollY) / Math.max(1, window.innerHeight);
    lenis.scrollTo(y, {
      duration: clamp(distance * 0.5, 0.9, 2.6),
      easing: easeOutQuart,
      force: true,
      lock: false,
    });
  } else {
    window.scrollTo({ top: y, behavior: "smooth" });
  }
}

export function goToAct(id: ActId, local?: number) {
  const index = ACTS.findIndex((act) => act.id === id);
  if (index < 0) return;
  goToT(local === undefined ? NAV_TARGETS[id] : tForLocal(index, local));
}

export function goToWorld(worldIndex: number) {
  goToT(worldTargetT(worldIndex));
}
