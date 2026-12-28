import { useMemo } from "react";
import * as THREE from "three";
import { useLoader } from "@react-three/fiber";
import sunMap from "@/assets/planets/sun.webp";
import mercuryMap from "@/assets/planets/mercury.webp";
import venusMap from "@/assets/planets/venus_atmosphere.webp";
import earthDay from "@/assets/planets/earth_day.webp";
import earthNight from "@/assets/planets/earth_night.webp";
import earthClouds from "@/assets/planets/earth_clouds.webp";
import earthSpec from "@/assets/planets/earth_specular.webp";
import earthNormal from "@/assets/planets/earth_normal.webp";
import moonMap from "@/assets/planets/moon.webp";
import marsMap from "@/assets/planets/mars.webp";
import jupiterMap from "@/assets/planets/jupiter.webp";
import saturnMap from "@/assets/planets/saturn.webp";
import saturnRing from "@/assets/planets/saturn_ring.webp";
import uranusMap from "@/assets/planets/uranus.webp";
import neptuneMap from "@/assets/planets/neptune.webp";

/**
 * Real planetary maps (equirectangular, 4096×2048 wherever the source
 * provides it). Earth carries its full set: day, night lights, clouds,
 * ocean specular mask and tangent-space normals.
 */
export type BodyKey =
  | "sun"
  | "mercury"
  | "venus"
  | "earth"
  | "moon"
  | "mars"
  | "jupiter"
  | "saturn"
  | "uranus"
  | "neptune";

type MapName = "day" | "night" | "clouds" | "spec" | "normal" | "ring";

export type BodyMaps = Partial<Record<MapName, THREE.Texture>> & {
  day: THREE.Texture;
};

const FILES: Record<BodyKey, Partial<Record<MapName, string>> & { day: string }> = {
  sun: { day: sunMap },
  mercury: { day: mercuryMap },
  venus: { day: venusMap },
  earth: {
    day: earthDay,
    night: earthNight,
    clouds: earthClouds,
    spec: earthSpec,
    normal: earthNormal,
  },
  moon: { day: moonMap },
  mars: { day: marsMap },
  jupiter: { day: jupiterMap },
  saturn: { day: saturnMap, ring: saturnRing },
  uranus: { day: uranusMap },
  neptune: { day: neptuneMap },
};

/** 1×1 black stand-in so optional samplers always have a valid binding. */
export const BLACK_TEXTURE = (() => {
  const tex = new THREE.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1);
  tex.needsUpdate = true;
  return tex;
})();

/** Suspends until every map for a body is decoded, then returns them by role. */
export function useBodyMaps(body: BodyKey): BodyMaps {
  const files = FILES[body];
  const names = Object.keys(files) as MapName[];
  const urls = names.map((name) => files[name] as string);
  const textures = useLoader(THREE.TextureLoader, urls) as THREE.Texture[];

  return useMemo(() => {
    const out = {} as BodyMaps;
    names.forEach((name, index) => {
      const tex = textures[index];
      // Maps are authored in display sRGB; sampling them raw keeps the
      // established look of the scene (no double gamma).
      tex.colorSpace = THREE.NoColorSpace;
      tex.wrapS = name === "ring" ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping;
      tex.wrapT = THREE.ClampToEdgeWrapping;
      tex.anisotropy = 8;
      out[name] = tex;
    });
    return out;
    // `names` is derived from the constant FILES table for this body.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [textures]);
}
