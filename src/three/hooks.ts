import type { RefObject } from "react";
import { useFrame } from "@react-three/fiber";
import type * as THREE from "three";
import { TRANSITION, journey } from "@/lib/journey";

/**
 * Stages are spread far apart in X. Only the current stage and the one we are
 * warping away from are rendered, chosen straight from the scroll state so no
 * React re-render is needed at the end of a warp.
 */
export function useStageVisible(ref: RefObject<THREE.Group | null>, index: number) {
  useFrame(() => {
    const group = ref.current;
    if (!group) return;
    const active = journey.actIndex;
    group.visible =
      active === index ||
      (active === index + 1 && journey.local < TRANSITION);
  });
}
