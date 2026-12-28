import * as THREE from "three";

/** Shared low-level geometry, created once for the whole experience. */
export const SPHERE_HI = new THREE.SphereGeometry(1, 96, 64);
export const SPHERE_MID = new THREE.SphereGeometry(1, 64, 44);
export const SPHERE_LO = new THREE.SphereGeometry(1, 36, 24);
export const PLANE = new THREE.PlaneGeometry(1, 1);
