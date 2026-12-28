export interface PlanetRings {
  /** Radii are expressed in planet radii. */
  inner: number;
  outer: number;
  opacity: number;
  colors: [string, string];
}

export interface PlanetLook {
  /** 0 rocky, 1 gas, 2 earth-like, 3 ice giant */
  type: 0 | 1 | 2 | 3;
  /** A deep / B mid / C light / D accent / E storm (display-space sRGB). */
  cols: [string, string, string, string, string];
  bands: number;
  seed: number;
  polar: number;
  atmo: string;
  atmoStrength: number;
  rings?: PlanetRings;
  /** Camera distance on desktop / phone, in planet radii. */
  frame: number;
  frameM: number;
}

export interface WorldDef {
  id: string;
  name: string;
  tag: string;
  au: string;
  accent: string;
  blurb: string;
  stats: { label: string; value: string }[];
  radius: number;
  x: number;
  y: number;
  tiltZ: number;
  spin: number;
  look: PlanetLook;
}

export const WORLD_SPACING = 22;

export const WORLDS: WorldDef[] = [
  {
    id: "mercury",
    name: "Mercury",
    tag: "Rocky · small & speedy",
    au: "0.39",
    accent: "#d8c5ae",
    blurb:
      "A tiny, cratered world that races around the Sun faster than any other planet.",
    stats: [
      { label: "Width", value: "4,879 km" },
      { label: "Day", value: "59 Earth days" },
      { label: "Year", value: "88 Earth days" },
      { label: "Moons", value: "0" },
    ],
    radius: 0.6,
    x: -1.05,
    y: 0.16,
    tiltZ: 0.0005,
    spin: 0.11,
    look: {
      type: 0,
      cols: ["#4a443f", "#a2968a", "#ded5c8", "#5d554e", "#b9b0a4"],
      bands: 1,
      seed: 1.37,
      polar: 0.15,
      atmo: "#c9bba8",
      atmoStrength: 0.14,
      frame: 5.5,
      frameM: 8.2,
    },
  },
  {
    id: "venus",
    name: "Venus",
    tag: "Rocky · cloud-wrapped",
    au: "0.72",
    accent: "#f4c27a",
    blurb:
      "Earth's fiery twin, hidden under thick golden clouds — and the hottest planet of all.",
    stats: [
      { label: "Width", value: "12,104 km" },
      { label: "Day", value: "243 Earth days" },
      { label: "Year", value: "225 Earth days" },
      { label: "Moons", value: "0" },
    ],
    radius: 0.95,
    x: 1.06,
    y: -0.2,
    tiltZ: 3.0956,
    spin: 0.035,
    look: {
      type: 1,
      cols: ["#b07a3e", "#e8c98c", "#fff1cb", "#c98a48", "#f0cf95"],
      bands: 3.3,
      seed: 2.24,
      polar: 0,
      atmo: "#ffd9a0",
      atmoStrength: 0.62,
      frame: 6.0,
      frameM: 8.8,
    },
  },
  {
    id: "earth",
    name: "Earth",
    tag: "Rocky · our home",
    au: "1.00",
    accent: "#7fc4ff",
    blurb:
      "The only world we know with liquid oceans, breathable air and trees to climb.",
    stats: [
      { label: "Width", value: "12,742 km" },
      { label: "Day", value: "24 hours" },
      { label: "Year", value: "365.25 days" },
      { label: "Moons", value: "1" },
    ],
    radius: 1.0,
    x: -0.88,
    y: 0.18,
    tiltZ: 0.409,
    spin: 0.06,
    look: {
      type: 2,
      cols: ["#082a52", "#1f6fa8", "#2f6b48", "#b39a6a", "#f4fbff"],
      bands: 1,
      seed: 4.72,
      polar: 0,
      atmo: "#6fb9ff",
      atmoStrength: 1.0,
      frame: 5.5,
      frameM: 8.2,
    },
  },
  {
    id: "mars",
    name: "Mars",
    tag: "Rocky · the red planet",
    au: "1.52",
    accent: "#ff8a5c",
    blurb:
      "A rusty desert with the tallest volcano and the deepest canyon in the solar system.",
    stats: [
      { label: "Width", value: "6,779 km" },
      { label: "Day", value: "24h 37m" },
      { label: "Year", value: "687 Earth days" },
      { label: "Moons", value: "2" },
    ],
    radius: 0.75,
    x: 1.2,
    y: -0.12,
    tiltZ: 0.4397,
    spin: 0.075,
    look: {
      type: 0,
      cols: ["#6f2e19", "#c2603a", "#e2a074", "#3e1c12", "#e8c0a0"],
      bands: 1,
      seed: 5.41,
      polar: 0.9,
      atmo: "#ff9d6e",
      atmoStrength: 0.4,
      frame: 5.5,
      frameM: 8.2,
    },
  },
  {
    id: "jupiter",
    name: "Jupiter",
    tag: "Gas giant · the big one",
    au: "5.20",
    accent: "#e8b586",
    blurb:
      "Big enough to swallow 1,300 Earths, with a storm that has raged for centuries.",
    stats: [
      { label: "Width", value: "139,820 km" },
      { label: "Day", value: "9h 56m" },
      { label: "Year", value: "12 Earth years" },
      { label: "Moons", value: "97" },
    ],
    radius: 2.2,
    x: -0.55,
    y: 0.12,
    tiltZ: 0.0546,
    spin: 0.05,
    look: {
      type: 1,
      cols: ["#8f5a3c", "#e2c39a", "#f7ead4", "#b26b45", "#c65a3c"],
      bands: 8.2,
      seed: 6.18,
      polar: 0,
      atmo: "#ffd1a0",
      atmoStrength: 0.16,
      rings: { inner: 1.29, outer: 1.81, opacity: 0.2, colors: ["#c9b6a0", "#8a7666"] },
      frame: 6.6,
      frameM: 9.5,
    },
  },
  {
    id: "saturn",
    name: "Saturn",
    tag: "Gas giant · ringed beauty",
    au: "9.58",
    accent: "#f1d8a4",
    blurb:
      "Famous for its glittering rings — billions of pieces of ice, each on its own orbit.",
    stats: [
      { label: "Width", value: "116,460 km" },
      { label: "Day", value: "10h 33m" },
      { label: "Year", value: "29.4 Earth years" },
      { label: "Moons", value: "274" },
    ],
    radius: 1.95,
    x: 0.95,
    y: 0.2,
    tiltZ: 0.4665,
    spin: 0.045,
    look: {
      type: 1,
      cols: ["#a98a58", "#e6d1a3", "#fdf4dc", "#c9a76a", "#d9b47a"],
      bands: 11.5,
      seed: 7.43,
      polar: 0,
      atmo: "#ffe0a8",
      atmoStrength: 0.22,
      rings: { inner: 1.24, outer: 2.27, opacity: 0.98, colors: ["#f4e2c0", "#a88a5c"] },
      frame: 8.8,
      frameM: 10.0,
    },
  },
  {
    id: "uranus",
    name: "Uranus",
    tag: "Ice giant · sideways",
    au: "19.2",
    accent: "#9be8ea",
    blurb:
      "A pale-blue world tipped on its side, rolling around the Sun like a barrel.",
    stats: [
      { label: "Width", value: "50,724 km" },
      { label: "Day", value: "17h 14m" },
      { label: "Year", value: "84 Earth years" },
      { label: "Moons", value: "28" },
    ],
    radius: 1.3,
    x: -1.0,
    y: -0.15,
    tiltZ: 1.7061,
    spin: 0.055,
    look: {
      type: 3,
      cols: ["#3f8c9c", "#7cc4cc", "#a9e2e2", "#2c6577", "#7fd6dc"],
      bands: 2.2,
      seed: 8.17,
      polar: 0,
      atmo: "#9fe9ff",
      atmoStrength: 0.3,
      rings: { inner: 1.64, outer: 2.0, opacity: 0.26, colors: ["#bcdce6", "#5f9aa8"] },
      frame: 6.8,
      frameM: 11.2,
    },
  },
  {
    id: "neptune",
    name: "Neptune",
    tag: "Ice giant · windy & blue",
    au: "30.1",
    accent: "#6f96ff",
    blurb:
      "The farthest planet, where winds reach 2,000 km/h and one year takes 165 Earth years.",
    stats: [
      { label: "Width", value: "49,244 km" },
      { label: "Day", value: "16h 06m" },
      { label: "Year", value: "165 Earth years" },
      { label: "Moons", value: "16" },
    ],
    radius: 1.25,
    x: 0.85,
    y: 0.14,
    tiltZ: 0.4942,
    spin: 0.05,
    look: {
      type: 3,
      cols: ["#1b3c9a", "#4f7dff", "#8fb4ff", "#12276e", "#9bbcff"],
      bands: 3.0,
      seed: 9.36,
      polar: 0,
      atmo: "#6f9dff",
      atmoStrength: 0.5,
      rings: { inner: 1.66, outer: 2.5, opacity: 0.2, colors: ["#bcd1ff", "#5a7be0"] },
      frame: 6.8,
      frameM: 11.2,
    },
  },
];

export const EARTH_LOOK: PlanetLook = WORLDS[2].look;

export const MOON_LOOK: PlanetLook = {
  type: 0,
  cols: ["#3e3c39", "#8a857c", "#d8d2c6", "#59544d", "#b9b2a6"],
  bands: 1,
  seed: 12.4,
  polar: 0.7,
  atmo: "#cfd6e2",
  atmoStrength: 0.2,
  frame: 5.2,
  frameM: 7.5,
};

/** Light direction (planet → sun) used for the fly-by rail. */
export const RAIL_SUN_DIR: [number, number, number] = [0.55, 0.35, 0.75];

export interface SearchObject {
  label: string;
  kind: "planet" | "star" | "moon" | "pov" | "spacecraft";
  hint: string;
  target:
    | { type: "world"; index: number }
    | { type: "act"; id: "sun" | "features" | "pov" }
    | { type: "pov"; id: "moon" | "mars" | "titan" | "europa" };
}

export const SEARCH_OBJECTS: SearchObject[] = [
  { label: "Sun", kind: "star", hint: "Our star", target: { type: "act", id: "sun" } },
  ...WORLDS.map((world, index) => ({
    label: world.name,
    kind: "planet" as const,
    hint: `${world.au} AU from the Sun`,
    target: { type: "world" as const, index },
  })),
  { label: "Moon", kind: "moon", hint: "Earth's sidekick", target: { type: "pov", id: "moon" } },
  { label: "Titan", kind: "moon", hint: "Stand on it · Surface POV", target: { type: "pov", id: "titan" } },
  { label: "Europa", kind: "moon", hint: "Stand on it · Surface POV", target: { type: "pov", id: "europa" } },
  { label: "Mars", kind: "pov", hint: "Stand on it · Surface POV", target: { type: "pov", id: "mars" } },
  { label: "Moon Lab", kind: "spacecraft", hint: "Experiment in the lunar lab", target: { type: "act", id: "features" } },
  { label: "ISS", kind: "spacecraft", hint: "International Space Station", target: { type: "act", id: "features" } },
  { label: "Hubble", kind: "spacecraft", hint: "Hubble Space Telescope", target: { type: "act", id: "features" } },
  { label: "JWST", kind: "spacecraft", hint: "James Webb Space Telescope", target: { type: "act", id: "features" } },
  { label: "Kepler", kind: "spacecraft", hint: "Kepler Space Telescope", target: { type: "act", id: "features" } },
];
