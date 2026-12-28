export type PovId = "moon" | "mars" | "titan" | "europa";

export interface TerrainPalette {
  low: string;
  mid: string;
  high: string;
  peak: string;
  fog: string;
  sun: string;
  density: number;
  amp: number;
  seed: number;
}

export interface PovWorldDef {
  id: PovId;
  name: string;
  tab: string;
  hudName: string;
  accent: string;
  line: string;
  temp: string;
  gravity: string;
  sol: string;
  skyKind: "earth" | "sun" | "saturn" | "jupiter";
  sunGlow: number;
  terrain: TerrainPalette;
}

export const POV_WORLDS: PovWorldDef[] = [
  {
    id: "moon",
    name: "The Moon",
    tab: "Moon",
    hudName: "The Moon · Earth's sidekick",
    accent: "#d7dfef",
    line: "Footprints left here in 1969 are still fresh because there is no wind to blow them away.",
    temp: "−173 → 127°C",
    gravity: "0.17 g",
    sol: "29.5 Earth days",
    skyKind: "earth",
    sunGlow: 0.7,
    terrain: {
      low: "#343946",
      mid: "#666f80",
      high: "#9aa6b8",
      peak: "#e6edf7",
      fog: "#8793a9",
      sun: "#ffd9b8",
      density: 0.0024,
      amp: 1.0,
      seed: 1.37,
    },
  },
  {
    id: "mars",
    name: "Mars",
    tab: "Mars",
    hudName: "Mars · the red desert",
    accent: "#ff8a55",
    line: "Sunsets here are blue, and Olympus Mons is nearly three times as tall as Everest.",
    temp: "−63°C average",
    gravity: "0.38 g",
    sol: "24h 39m (one sol)",
    skyKind: "sun",
    sunGlow: 0.95,
    terrain: {
      low: "#6a2a17",
      mid: "#a94a26",
      high: "#d4773f",
      peak: "#f0b183",
      fog: "#e0834f",
      sun: "#ffb07a",
      density: 0.0027,
      amp: 1.28,
      seed: 4.06,
    },
  },
  {
    id: "titan",
    name: "Titan",
    tab: "Titan",
    hudName: "Titan · Saturn's hazy moon",
    accent: "#ffc978",
    line: "The only moon with a thick atmosphere, plus rivers and seas of liquid methane.",
    temp: "−179°C",
    gravity: "0.14 g",
    sol: "15.9 Earth days",
    skyKind: "saturn",
    sunGlow: 0.55,
    terrain: {
      low: "#452b12",
      mid: "#8a5a22",
      high: "#c58e3e",
      peak: "#f3c580",
      fog: "#e7a45a",
      sun: "#ffc27a",
      density: 0.0052,
      amp: 1.06,
      seed: 7.08,
    },
  },
  {
    id: "europa",
    name: "Europa",
    tab: "Europa",
    hudName: "Europa · Jupiter's icy moon",
    accent: "#a6ecff",
    line: "Beneath its icy shell, a hidden ocean may hold more water than all of Earth's.",
    temp: "−160°C",
    gravity: "0.13 g",
    sol: "3.55 Earth days",
    skyKind: "jupiter",
    sunGlow: 0.75,
    terrain: {
      low: "#26404f",
      mid: "#5c889e",
      high: "#a6d2e0",
      peak: "#f1fbff",
      fog: "#a8c8d8",
      sun: "#ffd8d2",
      density: 0.003,
      amp: 0.98,
      seed: 9.42,
    },
  },
];

export const POV_BY_ID: Record<PovId, PovWorldDef> = POV_WORLDS.reduce(
  (record, world) => {
    record[world.id] = world;
    return record;
  },
  {} as Record<PovId, PovWorldDef>
);
