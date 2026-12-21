import * as THREE from "three";

let cachedHangerGeo: THREE.TubeGeometry | null = null;

export function createCurvedGarmentGeometry(): {
  geometry: THREE.PlaneGeometry;
  baseZ: Float32Array;
} {
  const width = 1.18;
  const height = 1.34;
  const geometry = new THREE.PlaneGeometry(width, height, 20, 24);
  const pos = geometry.attributes.position;
  const baseZ = new Float32Array(pos.count);

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const normX = x / (width / 2);
    const normY = (height / 2 - y) / height;

    // Gentle shoulder & chest fullness + natural vertical fabric drape
    const chestCurve = (1 - normX * normX * 0.88) * 0.08;
    const pleatWave = Math.sin(normX * Math.PI * 2.2) * 0.018 * (0.25 + normY * 0.75);
    const z = chestCurve + pleatWave;
    pos.setZ(i, z);
    baseZ[i] = z;
  }
  geometry.computeVertexNormals();
  return { geometry, baseZ };
}

// Sculpted boutique hanger bar that tucks behind the garment shoulders
export function getSharedHangerGeometry(): THREE.TubeGeometry {
  if (cachedHangerGeo) return cachedHangerGeo;
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.34, -0.23, -0.025),
    new THREE.Vector3(-0.15, -0.14, -0.018),
    new THREE.Vector3(0, -0.11, -0.012),
    new THREE.Vector3(0.15, -0.14, -0.018),
    new THREE.Vector3(0.34, -0.23, -0.025),
  ]);
  cachedHangerGeo = new THREE.TubeGeometry(curve, 20, 0.015, 10, false);
  return cachedHangerGeo;
}
