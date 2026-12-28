import { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { TRANSITION, journey } from "@/lib/journey";
import { easeInOutCubic, lerp, mulberry32 } from "@/lib/math";
import type { PovId } from "@/lib/pov";
import {
  STAGE_BASE,
  computePose,
  createPose,
  type Pose,
} from "./camera";
import { ADDITIVE, rawColor, starFrag, starVert } from "./shaders";
import {
  FeaturesStage,
  FinaleStage,
  HeroStage,
  PovStage,
  SunStage,
  WorldsStage,
} from "./stages";

/* --------------------------------------------------------------- starfield */

const STAR_COLORS = ["#fff4e2", "#dfe8ff", "#ffd9b0", "#bcd4ff", "#ffe9c9"];

function Starfield() {
  const geometry = useMemo(() => {
    const count = 5600;
    const rand = mulberry32(20260214);
    const center = STAGE_BASE[2];
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const sizes = new Float32Array(count);
    const phases = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      const theta = rand() * Math.PI * 2;
      const cosPhi = rand() * 2 - 1;
      const sinPhi = Math.sqrt(Math.max(0, 1 - cosPhi * cosPhi));
      const radius = 2650 + rand() * 1850;
      positions[i * 3] = center[0] + Math.cos(theta) * sinPhi * radius;
      positions[i * 3 + 1] = center[1] + cosPhi * radius * 0.82;
      positions[i * 3 + 2] = center[2] + Math.sin(theta) * sinPhi * radius;

      const tint = rawColor(STAR_COLORS[Math.floor(rand() * STAR_COLORS.length)]);
      const brightness = 0.55 + rand() * 0.45;
      colors[i * 3] = tint.r * brightness;
      colors[i * 3 + 1] = tint.g * brightness;
      colors[i * 3 + 2] = tint.b * brightness;

      sizes[i] = 0.9 + Math.pow(rand(), 3) * 2.7;
      phases[i] = rand();
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geo.setAttribute("aColor", new THREE.BufferAttribute(colors, 3));
    geo.setAttribute("aSize", new THREE.BufferAttribute(sizes, 1));
    geo.setAttribute("aPhase", new THREE.BufferAttribute(phases, 1));
    geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(...center), 4600);
    return geo;
  }, []);

  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: {
          uTime: { value: 0 },
          uPixelRatio: { value: 1 },
        },
        vertexShader: starVert,
        fragmentShader: starFrag,
        toneMapped: false,
        ...ADDITIVE,
      }),
    []
  );

  useFrame(({ clock, gl }) => {
    material.uniforms.uTime.value = clock.elapsedTime;
    material.uniforms.uPixelRatio.value = Math.min(1.75, gl.getPixelRatio());
  });

  return (
    <points
      geometry={geometry}
      material={material}
      frustumCulled={false}
      renderOrder={-1}
    />
  );
}

/* --------------------------------------------------------------- camera rig */

function CameraRig({ povId }: { povId: PovId }) {
  const camera = useThree((state) => state.camera) as THREE.PerspectiveCamera;
  const size = useThree((state) => state.size);

  const poseRef = useRef<Pose>(createPose());
  const prevPoseRef = useRef<Pose>(createPose());
  const posRef = useRef(new THREE.Vector3(0.1, 0.18, 7.8));
  const targetRef = useRef(new THREE.Vector3(0, 0, 0));
  const fovRef = useRef(33);
  const rollRef = useRef(0);
  const initializedRef = useRef(false);

  useFrame((state, delta) => {
    const time = state.clock.elapsedTime;
    const aspect = size.width / Math.max(1, size.height);
    const index = journey.actIndex;
    const local = journey.local;

    const pose = poseRef.current;
    computePose(pose, index, local, aspect, povId, time, journey.px, journey.py);

    // Cinematic warp from the previous stage into this one.
    if (index > 0 && local < TRANSITION) {
      const prev = prevPoseRef.current;
      computePose(prev, index - 1, 1, aspect, povId, time, journey.px, journey.py);
      const e = easeInOutCubic(local / TRANSITION);
      pose.x = lerp(prev.x, pose.x, e);
      pose.y = lerp(prev.y, pose.y, e);
      pose.z = lerp(prev.z, pose.z, e);
      pose.tx = lerp(prev.tx, pose.tx, e);
      pose.ty = lerp(prev.ty, pose.ty, e);
      pose.tz = lerp(prev.tz, pose.tz, e);
      pose.fov = lerp(prev.fov, pose.fov, e);
      pose.roll = lerp(prev.roll, pose.roll, e);
      const bell = Math.sin(Math.PI * e);
      pose.fov += bell * 6.5;
      pose.roll += bell * 0.045;
    }

    const dx = pose.x - posRef.current.x;
    const dy = pose.y - posRef.current.y;
    const dz = pose.z - posRef.current.z;
    const distanceSq = dx * dx + dy * dy + dz * dz;
    const snap = !initializedRef.current || distanceSq > 130 * 130;

    if (snap) {
      posRef.current.set(pose.x, pose.y, pose.z);
      targetRef.current.set(pose.tx, pose.ty, pose.tz);
      fovRef.current = pose.fov;
      rollRef.current = pose.roll;
    } else {
      const k = 1 - Math.exp(-7.5 * Math.min(delta, 0.05));
      posRef.current.x += (pose.x - posRef.current.x) * k;
      posRef.current.y += (pose.y - posRef.current.y) * k;
      posRef.current.z += (pose.z - posRef.current.z) * k;
      targetRef.current.x += (pose.tx - targetRef.current.x) * k;
      targetRef.current.y += (pose.ty - targetRef.current.y) * k;
      targetRef.current.z += (pose.tz - targetRef.current.z) * k;
      fovRef.current += (pose.fov - fovRef.current) * k;
      rollRef.current += (pose.roll - rollRef.current) * k;
    }

    initializedRef.current = true;

    camera.position.copy(posRef.current);
    camera.up.set(0, 1, 0);
    camera.lookAt(targetRef.current);
    camera.rotateZ(rollRef.current);

    if (Math.abs(camera.fov - fovRef.current) > 0.01) {
      camera.fov = fovRef.current;
      camera.updateProjectionMatrix();
    }
  });

  return null;
}

/* ----------------------------------------------------------- reflections */

/**
 * A soft studio environment gives the gold telescope mirror and its kapton
 * sunshield real specular response. Planets use raw shaders, so they ignore it.
 */
function StageEnvironment() {
  const gl = useThree((state) => state.gl);
  const scene = useThree((state) => state.scene);

  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    const target = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = target.texture;
    scene.environmentIntensity = 0.7;
    return () => {
      scene.environment = null;
      target.dispose();
      pmrem.dispose();
    };
  }, [gl, scene]);

  return null;
}

/* ------------------------------------------------------------- ready signal */

function ReadySignal({ onReady }: { onReady: () => void }) {
  const framesRef = useRef(0);
  const firedRef = useRef(false);

  useFrame(() => {
    framesRef.current += 1;
    if (framesRef.current > 2 && !firedRef.current) {
      firedRef.current = true;
      onReady();
    }
  });

  return null;
}

/* -------------------------------------------------------------------- scene */

const GL_OPTIONS: THREE.WebGLRendererParameters = {
  antialias: true,
  alpha: true,
  powerPreference: "high-performance",
  premultipliedAlpha: true,
};

export function Scene({ povId, onReady }: { povId: PovId; onReady: () => void }) {
  return (
    <Canvas
      dpr={[1, 1.6]}
      gl={GL_OPTIONS}
      camera={{ fov: 33, near: 0.08, far: 9000, position: [0.1, 0.18, 7.8] }}
      style={{
        position: "absolute",
        inset: 0,
        width: "100%",
        height: "100%",
        pointerEvents: "none",
      }}
    >
      <ReadySignal onReady={onReady} />
      <StageEnvironment />
      <CameraRig povId={povId} />
      <Starfield />
      <HeroStage />
      <SunStage />
      <WorldsStage />
      <PovStage povId={povId} />
      <FeaturesStage />
      <FinaleStage />
    </Canvas>
  );
}
