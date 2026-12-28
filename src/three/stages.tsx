import { useEffect, useMemo, useRef } from "react";
import { useFrame, useLoader, useThree } from "@react-three/fiber";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import * as THREE from "three";
import { journey } from "@/lib/journey";
import { lerp, mulberry32, portraitAmount } from "@/lib/math";
import { POV_BY_ID, type PovId, type PovWorldDef } from "@/lib/pov";
import {
  EARTH_LOOK,
  MOON_LOOK,
  RAIL_SUN_DIR,
  WORLDS,
  WORLD_SPACING,
  type PlanetLook,
} from "@/lib/worlds";
import { STAGE_BASE } from "./camera";
import { PLANE, SPHERE_HI } from "./geometry";
import { useStageVisible } from "./hooks";
import { useBodyMaps, type BodyKey } from "./textures";
import jwstUrl from "@/assets/models/jwst";
import { OrbitLine, Planet } from "./Planet";
import { buildTerrainGeometry } from "./terrain";
import {
  ADDITIVE,
  coronaFrag,
  coronaVert,
  planetVert,
  rawColor,
  sunFrag,
  terrainFrag,
  terrainVert,
  windFrag,
  windVert,
} from "./shaders";

type Vec3 = [number, number, number];

/* ================================================================== corona */

function Corona({
  scale,
  intensity,
  color,
  seed,
}: {
  scale: number;
  intensity: number;
  color: string;
  seed: number;
}) {
  const meshRef = useRef<THREE.Mesh>(null!);
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: {
          uTime: { value: 0 },
          uColor: { value: rawColor(color) },
          uIntensity: { value: intensity },
          uSeed: { value: seed },
        },
        vertexShader: coronaVert,
        fragmentShader: coronaFrag,
        toneMapped: false,
        ...ADDITIVE,
      }),
    [color, intensity, seed]
  );

  useFrame(({ camera, clock }) => {
    const mesh = meshRef.current;
    if (!mesh) return;
    mesh.quaternion.copy(camera.quaternion);
    material.uniforms.uTime.value = clock.elapsedTime;
  });

  return (
    <mesh
      ref={meshRef}
      geometry={PLANE}
      scale={scale}
      material={material}
      renderOrder={4}
      frustumCulled={false}
    />
  );
}

/* ==================================================================== hero */

export function HeroStage() {
  const rootRef = useRef<THREE.Group>(null!);
  const earthPivotRef = useRef<THREE.Group>(null!);
  const moonRef = useRef<THREE.Group>(null!);
  const size = useThree((state) => state.size);
  useStageVisible(rootRef, 0);

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    const u = journey.local;
    const pf = portraitAmount(size.width / size.height);
    const pivot = earthPivotRef.current;
    if (!pivot) return;

    pivot.position.set(lerp(1.7, 0.04, pf), lerp(-0.18, 1.0, pf), lerp(0, -0.3, pf));
    pivot.scale.setScalar(lerp(1.5, 0.98, pf));

    const ang = t * 0.22 + u * 1.6;
    moonRef.current?.position.set(
      Math.cos(ang) * 2.05,
      Math.sin(ang) * 2.05 * 0.55,
      Math.sin(ang) * 2.05 * 1.55
    );
  });

  return (
    <group ref={rootRef} position={STAGE_BASE[0]}>
      <group ref={earthPivotRef}>
        <Planet
          body="earth"
          look={EARTH_LOOK}
          radius={1}
          tiltZ={0.41}
          sunDir={[0.84, 0.38, 0.42]}
          spin={0.055}
          detail="hi"
        />
        <OrbitLine
          radius={2.05}
          opacity={0.2}
          yScale={0.55}
          zScale={1.55}
          segments={140}
        />
        <group ref={moonRef}>
          <Planet
            body="moon"
            look={MOON_LOOK}
            radius={0.17}
            tiltZ={0.1}
            sunDir={[0.84, 0.38, 0.42]}
            spin={0.02}
            detail="mid"
          />
        </group>
      </group>
    </group>
  );
}

/* ===================================================================== sun */

function makeWindGeometry() {
  const count = 280;
  const rand = mulberry32(77);
  const geometry = new THREE.BufferGeometry();
  const position = new Float32Array(count * 3);
  const aAngle = new Float32Array(count);
  const aRadius = new Float32Array(count);
  const aSpeed = new Float32Array(count);
  const aY = new Float32Array(count);
  const aSize = new Float32Array(count);
  const aPhase = new Float32Array(count);

  for (let i = 0; i < count; i++) {
    aAngle[i] = rand() * Math.PI * 2;
    aRadius[i] = Math.pow(rand(), 0.7);
    aSpeed[i] = 0.06 + rand() * 0.12;
    aY[i] = (rand() - 0.5) * 3.2;
    aSize[i] = 0.5 + rand() * 1.1;
    aPhase[i] = rand();
  }

  geometry.setAttribute("position", new THREE.BufferAttribute(position, 3));
  geometry.setAttribute("aAngle", new THREE.BufferAttribute(aAngle, 1));
  geometry.setAttribute("aRadius", new THREE.BufferAttribute(aRadius, 1));
  geometry.setAttribute("aSpeed", new THREE.BufferAttribute(aSpeed, 1));
  geometry.setAttribute("aY", new THREE.BufferAttribute(aY, 1));
  geometry.setAttribute("aSize", new THREE.BufferAttribute(aSize, 1));
  geometry.setAttribute("aPhase", new THREE.BufferAttribute(aPhase, 1));
  return geometry;
}

export function SunStage() {
  const rootRef = useRef<THREE.Group>(null!);
  const sunRef = useRef<THREE.Group>(null!);
  const bodyRef = useRef<THREE.Mesh>(null!);
  const size = useThree((state) => state.size);
  const gl = useThree((state) => state.gl);
  useStageVisible(rootRef, 1);

  const sunTex = useBodyMaps("sun").day;
  const sunMaterial = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: {
          uTime: { value: 0 },
          uMap: { value: sunTex },
        },
        vertexShader: planetVert,
        fragmentShader: sunFrag,
      }),
    [sunTex]
  );

  const windGeometry = useMemo(makeWindGeometry, []);
  const windMaterial = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: {
          uTime: { value: 0 },
          uPixelRatio: { value: 1 },
          uColor: { value: rawColor("#ffb15c") },
          uMinRadius: { value: 15.5 },
          uSpread: { value: 27 },
        },
        vertexShader: windVert,
        fragmentShader: windFrag,
        toneMapped: false,
        ...ADDITIVE,
      }),
    []
  );

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    const u = journey.local;
    const pf = portraitAmount(size.width / size.height);
    const group = sunRef.current;
    if (!group) return;

    group.position.set(lerp(5.15, 0.15, pf), lerp(0.2, 3.6, pf), lerp(0, -3, pf));
    group.scale.setScalar(lerp(1, 0.72, pf));

    if (bodyRef.current) bodyRef.current.rotation.y = t * 0.018 + u * 0.12;

    sunMaterial.uniforms.uTime.value = t;
    windMaterial.uniforms.uTime.value = t;
    windMaterial.uniforms.uPixelRatio.value = gl.getPixelRatio();
  });

  return (
    <group ref={rootRef} position={STAGE_BASE[1]}>
      <group ref={sunRef}>
        <mesh ref={bodyRef} geometry={SPHERE_HI} scale={8} material={sunMaterial} />
        <Corona scale={56} intensity={0.95} color="#ff9a45" seed={1.3} />
        <Corona scale={126} intensity={0.32} color="#ff7a2a" seed={4.1} />
        <points geometry={windGeometry} material={windMaterial} frustumCulled={false} />
      </group>
    </group>
  );
}

/* ================================================================== worlds */

function makeBeltGeometry() {
  const count = 720;
  const rand = mulberry32(31);
  const positions = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    positions[i * 3] = (rand() * 2 - 1) * 6.5;
    positions[i * 3 + 1] = (rand() * 2 - 1) * 4.2;
    positions[i * 3 + 2] = -10 - rand() * 150 + (rand() * 2 - 1) * 1.4;
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  return geometry;
}

export function WorldsStage() {
  const rootRef = useRef<THREE.Group>(null!);
  useStageVisible(rootRef, 2);

  const beltGeometry = useMemo(makeBeltGeometry, []);
  const beltMaterial = useMemo(
    () =>
      new THREE.PointsMaterial({
        color: new THREE.Color("#d8c5ae"),
        size: 1.35,
        sizeAttenuation: false,
        transparent: true,
        opacity: 0.6,
        depthWrite: false,
        toneMapped: false,
      }),
    []
  );

  return (
    <group ref={rootRef} position={STAGE_BASE[2]}>
      {WORLDS.map((world, index) => (
        <group key={world.id} position={[world.x, world.y, -WORLD_SPACING * index]}>
          <Planet
            body={world.id as BodyKey}
            look={world.look}
            radius={world.radius}
            tiltZ={world.tiltZ}
            sunDir={RAIL_SUN_DIR}
            spin={world.spin}
            detail="hi"
          />
          <OrbitLine
            radius={world.radius * (world.look.rings ? 2.9 : 2.25)}
            opacity={world.radius > 1.5 ? 0.15 : 0.11}
            tilt={[0.32 + index * 0.06, 0, index * 0.24]}
          />
        </group>
      ))}
      <points geometry={beltGeometry} material={beltMaterial} frustumCulled={false} />
    </group>
  );
}

/* ===================================================================== pov */

function Terrain({ world }: { world: PovWorldDef }) {
  const geometry = useMemo(
    () => buildTerrainGeometry(world.terrain.seed, world.terrain.amp),
    [world]
  );
  useEffect(() => () => geometry.dispose(), [geometry]);

  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: {
          uLow: { value: rawColor(world.terrain.low) },
          uMid: { value: rawColor(world.terrain.mid) },
          uHigh: { value: rawColor(world.terrain.high) },
          uPeak: { value: rawColor(world.terrain.peak) },
          uFogCol: { value: rawColor(world.terrain.fog) },
          uSunCol: { value: rawColor(world.terrain.sun) },
          uSunDir: { value: new THREE.Vector3(-0.55, 0.55, 0.62).normalize() },
          uFogDensity: { value: world.terrain.density },
          uSeed: { value: world.terrain.seed },
          uTime: { value: 0 },
        },
        vertexShader: terrainVert,
        fragmentShader: terrainFrag,
      }),
    [world]
  );

  useFrame(({ clock }) => {
    material.uniforms.uTime.value = clock.elapsedTime;
  });

  return <mesh geometry={geometry} material={material} frustumCulled={false} />;
}

const SKY_PLANETS: Record<
  "earth" | "saturn" | "jupiter",
  { position: Vec3; radius: number; look: PlanetLook; tiltZ: number; spin: number; sunDir: Vec3 }
> = {
  earth: {
    position: [-82, 52, -260],
    radius: 30,
    look: EARTH_LOOK,
    tiltZ: 0.35,
    spin: 0.006,
    sunDir: [-0.45, 0.35, 0.85],
  },
  saturn: {
    position: [62, 46, -300],
    radius: 36,
    look: WORLDS[5].look,
    tiltZ: 0.32,
    spin: 0.005,
    sunDir: [-0.5, 0.35, 0.8],
  },
  jupiter: {
    position: [40, 50, -330],
    radius: 56,
    look: WORLDS[4].look,
    tiltZ: 0.15,
    spin: 0.007,
    sunDir: [0.45, 0.35, 0.82],
  },
};

export function PovStage({ povId }: { povId: PovId }) {
  const rootRef = useRef<THREE.Group>(null!);
  const skyRef = useRef<THREE.Group>(null!);
  const glowRef = useRef<THREE.Group>(null!);
  useStageVisible(rootRef, 3);

  const world = POV_BY_ID[povId];
  const size = useThree((state) => state.size);
  const sky = world.skyKind === "sun" ? null : SKY_PLANETS[world.skyKind];

  useFrame(() => {
    const pf = portraitAmount(size.width / size.height);
    const skyGroup = skyRef.current;
    const glowGroup = glowRef.current;
    if (skyGroup && sky) {
      skyGroup.position.set(
        sky.position[0] * (1 - pf) + sky.position[0] * 0.12 * pf,
        sky.position[1],
        sky.position[2]
      );
      skyGroup.scale.setScalar(lerp(1, 0.72, pf));
    }
    if (glowGroup) {
      glowGroup.position.set(lerp(-92, -12, pf), lerp(14, 20, pf), -430);
      glowGroup.scale.setScalar(lerp(1, 0.72, pf));
    }
  });

  return (
    <group ref={rootRef} position={STAGE_BASE[3]}>
      <Terrain world={world} />

      {sky && (
        <group ref={skyRef} position={sky.position}>
          <Planet
            body={sky.look === EARTH_LOOK ? "earth" : sky.look === WORLDS[5].look ? "saturn" : "jupiter"}
            look={sky.look}
            radius={sky.radius}
            tiltZ={sky.tiltZ}
            sunDir={sky.sunDir}
            spin={sky.spin}
            detail="mid"
          />
        </group>
      )}

      <group ref={glowRef} position={[-92, 14, -430]}>
        <Corona scale={110} intensity={world.sunGlow} color="#ff9b52" seed={2.2} />
      </group>
    </group>
  );
}

/* ============================================================ telescope stage */

/** Real NASA JWST mesh (GSFC). Model units are metres; we scale its 21.2 m sunshield to this span. */
const JWST_SPAN = 4.6;

function JwstModel() {
  const gltf = useLoader(GLTFLoader, jwstUrl);
  const holder = useMemo(() => {
    const root = gltf.scene.clone(true);
    const box = new THREE.Box3().setFromObject(root);
    const size = box.getSize(new THREE.Vector3());
    const center = box.getCenter(new THREE.Vector3());
    const scale = JWST_SPAN / Math.max(size.x, size.y, size.z, 1e-6);
    root.scale.setScalar(scale);
    root.position.copy(center).multiplyScalar(-scale);
    const group = new THREE.Group();
    group.add(root);
    return group;
  }, [gltf]);
  return <primitive object={holder} />;
}

export function FeaturesStage() {
  const rootRef = useRef<THREE.Group>(null!);
  const jwstRef = useRef<THREE.Group>(null!);
  const modelRef = useRef<THREE.Group>(null!);
  const size = useThree((state) => state.size);
  useStageVisible(rootRef, 4);

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    const u = journey.local;
    const pf = portraitAmount(size.width / size.height);
    const rig = jwstRef.current;
    const model = modelRef.current;
    if (!rig || !model) return;

    rig.position.set(lerp(2.2, 0.1, pf), lerp(0.2, 2.5, pf) + Math.sin(t * 0.35) * 0.06, lerp(0, -1.4, pf));
    rig.scale.setScalar(lerp(1.0, 0.5, pf));

    model.rotation.set(
      0.62 + 0.03 * Math.sin(t * 0.28),
      0.5 + 0.18 * Math.sin(t * 0.19) + u * 0.5 + journey.px * 0.06,
      -0.08 + 0.02 * Math.sin(t * 0.23)
    );
  });

  return (
    <group ref={rootRef} position={STAGE_BASE[4]}>
      <directionalLight position={[8, 9, 10]} intensity={1.9} color="#ffe2bd" />
      <directionalLight position={[-8, -4, 6]} intensity={0.75} color="#7f9bff" />
      <pointLight position={[2.4, 0.9, 4.0]} intensity={16} distance={24} color="#ffb36a" />

      <group ref={jwstRef}>
        <group ref={modelRef}>
          <JwstModel />
        </group>
      </group>
    </group>
  );
}

/* ================================================================== finale */

const ORBITS = [3.1, 4.3, 5.6, 6.8, 9.5, 11.6, 13.4, 15.2];
const ORRERY_SIZES = [0.18, 0.28, 0.3, 0.24, 0.78, 0.68, 0.46, 0.44];
const ORRERY_SPEEDS = [0.34, 0.26, 0.21, 0.17, 0.095, 0.072, 0.055, 0.043].map(
  (speed) => speed * 0.55
);
const ORRERY_PHASES = [0.4, 2.3, 4.2, 1.1, 5.3, 2.9, 0.7, 4.0];

interface OrrerySpec {
  world: (typeof WORLDS)[number];
  index: number;
  orbit: number;
  size: number;
  speed: number;
  phase: number;
}

const ORRERY: OrrerySpec[] = WORLDS.map((world, index) => ({
  world,
  index,
  orbit: ORBITS[index],
  size: ORRERY_SIZES[index],
  speed: ORRERY_SPEEDS[index],
  phase: ORRERY_PHASES[index],
}));

function OrreryBody({ spec }: { spec: OrrerySpec }) {
  const ref = useRef<THREE.Group>(null!);
  const base = STAGE_BASE[5];

  useFrame(({ clock }) => {
    const group = ref.current;
    if (!group) return;
    const t = clock.elapsedTime;
    const ang =
      spec.phase + t * spec.speed + journey.local * (0.22 + spec.index * 0.035);
    group.position.set(Math.cos(ang) * spec.orbit, 0, Math.sin(ang) * spec.orbit);
  });

  return (
    <group ref={ref}>
      <Planet
        body={spec.world.id as BodyKey}
        look={spec.world.look}
        radius={spec.size}
        tiltZ={spec.world.tiltZ}
        sunWorld={[base[0], 0, base[2]]}
        spin={spec.world.spin * 3.2}
        detail="mid"
        atmosphereScale={1.06}
      />
    </group>
  );
}

function makeFinaleBelt() {
  const count = 620;
  const rand = mulberry32(909);
  const positions = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const angle = rand() * Math.PI * 2;
    const radius = 7.5 + rand() * 1.1;
    positions[i * 3] = Math.cos(angle) * radius;
    positions[i * 3 + 1] = (rand() - 0.5) * 0.36;
    positions[i * 3 + 2] = Math.sin(angle) * radius;
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  return geometry;
}

export function FinaleStage() {
  const rootRef = useRef<THREE.Group>(null!);
  const beltRef = useRef<THREE.Points>(null!);
  useStageVisible(rootRef, 5);

  const sunTex = useBodyMaps("sun").day;
  const sunMaterial = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: {
          uTime: { value: 0 },
          uMap: { value: sunTex },
        },
        vertexShader: planetVert,
        fragmentShader: sunFrag,
      }),
    [sunTex]
  );

  const beltGeometry = useMemo(makeFinaleBelt, []);
  const beltMaterial = useMemo(
    () =>
      new THREE.PointsMaterial({
        color: new THREE.Color("#d8c5ae"),
        size: 1.2,
        sizeAttenuation: false,
        transparent: true,
        opacity: 0.55,
        depthWrite: false,
        toneMapped: false,
      }),
    []
  );

  useFrame(({ clock }) => {
    sunMaterial.uniforms.uTime.value = clock.elapsedTime;
    if (beltRef.current) beltRef.current.rotation.y = clock.elapsedTime * 0.02;
  });

  return (
    <group ref={rootRef} position={STAGE_BASE[5]}>
      <group scale={1.0}>
        <mesh geometry={SPHERE_HI} scale={1.5} material={sunMaterial} />
        <Corona scale={11} intensity={0.95} color="#ff9a45" seed={2.7} />
        <Corona scale={26} intensity={0.32} color="#ff7a2a" seed={5.5} />

        {ORRERY.map((spec) => (
          <OrreryBody key={spec.world.id} spec={spec} />
        ))}
        {ORRERY.map((spec, index) => (
          <OrbitLine
            key={`orbit-${spec.world.id}`}
            radius={spec.orbit}
            opacity={index < 4 ? 0.15 : 0.22}
            segments={220}
          />
        ))}

        <points
          ref={beltRef}
          geometry={beltGeometry}
          material={beltMaterial}
          frustumCulled={false}
        />
      </group>
    </group>
  );
}
