import * as THREE from "three";

// Single shared garment cloth geometry across all 36 pieces (massive GPU memory savings)
let cachedGarmentGeo: THREE.PlaneGeometry | null = null;
let cachedHangerGeo: THREE.TubeGeometry | null = null;

export function getSharedGarmentGeometry(): THREE.PlaneGeometry {
  if (cachedGarmentGeo) return cachedGarmentGeo;
  const width = 1.18;
  const height = 1.34;
  const geo = new THREE.PlaneGeometry(width, height, 18, 22);
  const pos = geo.attributes.position;

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const normX = x / (width / 2); // -1..1
    const normY = (height / 2 - y) / height; // 0 top .. 1 bottom

    // Sculpted chest fullness + natural vertical drape folds
    const chestCurve = (1 - normX * normX * 0.85) * 0.085;
    const pleatWave = Math.sin(normX * Math.PI * 2.2) * 0.02 * (0.25 + normY * 0.75);
    pos.setZ(i, chestCurve + pleatWave);
  }
  geo.computeVertexNormals();
  cachedGarmentGeo = geo;
  return geo;
}

export function getSharedHangerGeometry(): THREE.TubeGeometry {
  if (cachedHangerGeo) return cachedHangerGeo;
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.35, -0.25, 0),
    new THREE.Vector3(-0.15, -0.14, 0),
    new THREE.Vector3(0, -0.11, 0),
    new THREE.Vector3(0.15, -0.14, 0),
    new THREE.Vector3(0.35, -0.25, 0),
  ]);
  cachedHangerGeo = new THREE.TubeGeometry(curve, 18, 0.012, 8, false);
  return cachedHangerGeo;
}
