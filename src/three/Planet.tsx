import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { PlanetLook } from "@/lib/worlds";
import { SPHERE_HI, SPHERE_LO, SPHERE_MID } from "./geometry";
import {
  ADDITIVE,
  atmoFrag,
  planetFrag,
  planetVert,
  rawColor,
  ringFrag,
  ringVert,
} from "./shaders";
import { BLACK_TEXTURE, useBodyMaps, type BodyKey } from "./textures";

type Vec3 = [number, number, number];

export interface PlanetProps {
  /** Which real map set to wrap around the sphere. */
  body: BodyKey;
  look: PlanetLook;
  radius: number;
  /** Fixed world-space direction from the planet toward its sun. */
  sunDir?: Vec3;
  /** When given, the sun direction is computed from this world-space point. */
  sunWorld?: Vec3;
  spin?: number;
  spinOffset?: number;
  /** Axial tilt (obliquity) in radians, about the view-plane Z axis. */
  tiltZ?: number;
  detail?: "hi" | "mid" | "lo";
  atmosphereScale?: number;
}

export function Planet({
  body,
  look,
  radius,
  sunDir = [0.55, 0.35, 0.75],
  sunWorld,
  spin = 0.06,
  spinOffset = 0,
  tiltZ = 0,
  detail = "hi",
  atmosphereScale = 1.045,
}: PlanetProps) {
  const rootRef = useRef<THREE.Group>(null!);
  const sphereRef = useRef<THREE.Mesh>(null!);
  const geometry =
    detail === "hi" ? SPHERE_HI : detail === "mid" ? SPHERE_MID : SPHERE_LO;

  const maps = useBodyMaps(body);

  const uniforms = useMemo(
    () => ({
      uMap: { value: maps.day as THREE.Texture },
      uNight: { value: maps.night ?? BLACK_TEXTURE },
      uClouds: { value: maps.clouds ?? BLACK_TEXTURE },
      uSpec: { value: maps.spec ?? BLACK_TEXTURE },
      uNormal: { value: maps.normal ?? BLACK_TEXTURE },
      uHasNight: { value: maps.night ? 1 : 0 },
      uHasClouds: { value: maps.clouds ? 1 : 0 },
      uHasSpec: { value: maps.spec ? 1 : 0 },
      uHasNormal: { value: maps.normal ? 1 : 0 },
      uCloudDrift: { value: 0.0014 },
      uTime: { value: 0 },
      uSunDir: { value: new THREE.Vector3(0.55, 0.35, 0.75).normalize() },
    }),
    [maps]
  );

  const atmosphereUniforms = useMemo(
    () => ({
      uColor: { value: rawColor(look.atmo) },
      uSunDir: { value: new THREE.Vector3(0.55, 0.35, 0.75).normalize() },
      uStrength: { value: 0.9 },
    }),
    [look]
  );

  const ringGeometry = useMemo(() => {
    if (!look.rings) return null;
    return new THREE.RingGeometry(
      radius * look.rings.inner,
      radius * look.rings.outer,
      256,
      2
    );
  }, [look, radius]);

  useEffect(() => () => ringGeometry?.dispose(), [ringGeometry]);

  const ringUniforms = useMemo(() => {
    if (!look.rings) return null;
    return {
      uColA: { value: rawColor(look.rings.colors[0]) },
      uColB: { value: rawColor(look.rings.colors[1]) },
      uInner: { value: radius * look.rings.inner },
      uOuter: { value: radius * look.rings.outer },
      uOpacity: { value: look.rings.opacity },
      uRing: { value: maps.ring ?? BLACK_TEXTURE },
      uUseTex: { value: maps.ring ? 1 : 0 },
    };
  }, [look, radius, maps]);

  const tmpWorld = useMemo(() => new THREE.Vector3(), []);
  const tmpDir = useMemo(() => new THREE.Vector3(), []);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    uniforms.uTime.value = t;

    if (sphereRef.current) {
      sphereRef.current.rotation.y = spinOffset + t * spin;
    }

    if (sunWorld && rootRef.current) {
      rootRef.current.getWorldPosition(tmpWorld);
      tmpDir
        .set(sunWorld[0], sunWorld[1], sunWorld[2])
        .sub(tmpWorld)
        .normalize();
    } else {
      tmpDir.set(sunDir[0], sunDir[1], sunDir[2]).normalize();
    }
    uniforms.uSunDir.value.copy(tmpDir);
    atmosphereUniforms.uSunDir.value.copy(tmpDir);
  });

  return (
    <group ref={rootRef}>
      <group rotation={[0, 0, tiltZ]}>
        <mesh ref={sphereRef} geometry={geometry} scale={radius}>
          <shaderMaterial
            vertexShader={planetVert}
            fragmentShader={planetFrag}
            uniforms={uniforms}
          />
        </mesh>

        {look.atmoStrength > 0.01 && (
          <mesh geometry={geometry} scale={radius * atmosphereScale} renderOrder={3}>
            <shaderMaterial
              vertexShader={planetVert}
              fragmentShader={atmoFrag}
              uniforms={atmosphereUniforms}
              {...ADDITIVE}
            />
          </mesh>
        )}

        {look.rings && ringGeometry && ringUniforms && (
          <mesh geometry={ringGeometry} rotation={[-Math.PI / 2, 0, 0]} renderOrder={2}>
            <shaderMaterial
              vertexShader={ringVert}
              fragmentShader={ringFrag}
              uniforms={ringUniforms}
              transparent
              depthWrite={false}
              side={THREE.DoubleSide}
            />
          </mesh>
        )}
      </group>
    </group>
  );
}

/* ------------------------------------------------------------ orbit rails */

export interface OrbitLineProps {
  radius: number;
  opacity?: number;
  color?: string;
  tilt?: [number, number, number];
  yScale?: number;
  zScale?: number;
  segments?: number;
}

export function OrbitLine({
  radius,
  opacity = 0.14,
  color = "#f3eee4",
  tilt = [0, 0, 0],
  yScale = 1,
  zScale = 1,
  segments = 160,
}: OrbitLineProps) {
  const geometry = useMemo(() => {
    const points = new Float32Array((segments + 1) * 3);
    for (let i = 0; i <= segments; i++) {
      const a = (i / segments) * Math.PI * 2;
      points[i * 3] = Math.cos(a) * radius;
      points[i * 3 + 1] = Math.sin(a) * radius * yScale;
      points[i * 3 + 2] = Math.sin(a) * radius * zScale;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(points, 3));
    return geo;
  }, [radius, yScale, zScale, segments]);

  useEffect(() => () => geometry.dispose(), [geometry]);

  const material = useMemo(
    () =>
      new THREE.LineBasicMaterial({
        color,
        transparent: true,
        opacity,
        depthWrite: false,
        toneMapped: false,
      }),
    [color, opacity]
  );

  useEffect(() => () => material.dispose(), [material]);

  return <lineLoop geometry={geometry} material={material} rotation={tilt} frustumCulled={false} />;
}
