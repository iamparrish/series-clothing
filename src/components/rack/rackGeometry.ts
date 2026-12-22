import * as THREE from "three";

let cachedHangerGeo: THREE.BufferGeometry | null = null;
let cachedHookGeo: THREE.TubeGeometry | null = null;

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

/**
 * Continuous brushed-chrome hanger hook that wraps cleanly over the 0.028-radius rail
 * at (0, 0, 0) and curves smoothly down into the boutique collar ferrule at (0, -0.114, 0.056).
 */
export function getSharedHookGeometry(): THREE.TubeGeometry {
  if (cachedHookGeo) return cachedHookGeo;
  const hookCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, -0.018, 0.036),   // Front wrap tip hugging rail
    new THREE.Vector3(0, 0.018, 0.037),    // Front ascent
    new THREE.Vector3(0, 0.041, 0.002),    // Top arch crest directly over rail
    new THREE.Vector3(0, 0.014, -0.036),   // Back curve around rail
    new THREE.Vector3(0, -0.034, -0.026),  // S-bend transition behind rail
    new THREE.Vector3(0, -0.072, 0.026),   // Forward sweep to match collar Z
    new THREE.Vector3(0, -0.114, 0.056),   // Seat vertically into ferrule collar
  ]);
  cachedHookGeo = new THREE.TubeGeometry(hookCurve, 36, 0.0075, 12, false);
  return cachedHookGeo;
}

/**
 * Sculpted flat-chamfered boutique Chocopie wooden hanger crown & shoulder blades,
 * shaped to hug inside the garment neckline and slope right behind the tee shoulders.
 */
export function getSharedHangerGeometry(): THREE.BufferGeometry {
  if (cachedHangerGeo) return cachedHangerGeo;

  const shape = new THREE.Shape();
  // Start at top center yoke crown and trace clockwise
  shape.moveTo(-0.024, -0.114);
  shape.quadraticCurveTo(0, -0.107, 0.024, -0.114);
  // Right anatomical shoulder blade slope
  shape.bezierCurveTo(0.11, -0.128, 0.24, -0.172, 0.345, -0.228);
  // Rounded right shoulder end cap
  shape.quadraticCurveTo(0.362, -0.242, 0.342, -0.258);
  // Lower shoulder return curve
  shape.bezierCurveTo(0.23, -0.212, 0.11, -0.168, 0.028, -0.156);
  // Center neck arch underneath
  shape.quadraticCurveTo(0, -0.152, -0.028, -0.156);
  // Left shoulder lower return
  shape.bezierCurveTo(-0.11, -0.168, -0.23, -0.212, -0.342, -0.258);
  // Rounded left shoulder end cap
  shape.quadraticCurveTo(-0.362, -0.242, -0.345, -0.228);
  // Left upper shoulder slope back to center crown
  shape.bezierCurveTo(-0.24, -0.172, -0.11, -0.128, -0.024, -0.114);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.018,
    bevelEnabled: true,
    bevelThickness: 0.007,
    bevelSize: 0.006,
    bevelSegments: 3,
    curveSegments: 16,
  });

  // Center extrusion depth around Z=0 and bow gently toward chest shoulders (+Z at center)
  geo.translate(0, 0, -0.009);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const normX = x / 0.36;
    const shoulderArchZ = (1 - normX * normX) * 0.056;
    pos.setZ(i, pos.getZ(i) + shoulderArchZ);
  }
  geo.computeVertexNormals();
  cachedHangerGeo = geo;
  return cachedHangerGeo;
}
