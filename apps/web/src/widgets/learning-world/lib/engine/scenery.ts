import * as THREE from 'three';

export const FLOOR = -18;
export const HAZE = new THREE.Color(0x0a1636);

const random = (() => {
  let seed = 7;
  return () => (seed = (seed * 48271) % 2147483647) / 2147483647;
})();

const between = (a: number, b: number) => a + random() * (b - a);

interface Part {
  x: number;
  y: number;
  z: number;
  w: number;
  h: number;
  d: number;
  turn: number;
  tone: number;
}

const vertex = `
attribute float tone;
varying vec3 vWorld;
varying vec3 vNormalW;
varying vec3 vLocal;
varying vec3 vSize;
varying float vTone;
void main(){
  mat4 m = modelMatrix * instanceMatrix;
  vec4 world = m * vec4(position, 1.0);
  vWorld = world.xyz;
  vNormalW = normalize(mat3(m) * normal);
  vSize = vec3(length(instanceMatrix[0].xyz), length(instanceMatrix[1].xyz), length(instanceMatrix[2].xyz));
  vLocal = position * vSize;
  vTone = tone;
  gl_Position = projectionMatrix * viewMatrix * world;
}`;

const fragment = `
uniform vec3 haze;
uniform float time;
varying vec3 vWorld;
varying vec3 vNormalW;
varying vec3 vLocal;
varying vec3 vSize;
varying float vTone;

float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }

float band(float coordinate, float low, float high){
  float soft = fwidth(coordinate) + 0.0001;
  float cell = fract(coordinate);
  float sharp = smoothstep(low - soft, low + soft, cell) - smoothstep(high - soft, high + soft, cell);
  return mix(sharp, high - low, clamp(soft * 2.4 - 0.4, 0.0, 1.0));
}

void main(){
  vec3 n = normalize(vNormalW);
  vec3 view = normalize(cameraPosition - vWorld);
  float roof = step(0.6, n.y);
  bool sideways = abs(vNormalW.x) > abs(vNormalW.z);
  float along = sideways ? vLocal.z : vLocal.x;
  float width = sideways ? vSize.z : vSize.x;
  float height = vSize.y;

  float key = clamp(dot(n, normalize(vec3(0.55, 0.65, 0.5))), 0.0, 1.0);
  float fill = clamp(dot(n, normalize(vec3(-0.7, 0.2, -0.3))), 0.0, 1.0);
  float rise = clamp((vWorld.y + 18.0) / 26.0, 0.0, 1.0);
  float fresnel = pow(1.0 - clamp(dot(n, view), 0.0, 1.0), 3.0);

  vec3 glass = mix(vec3(0.005, 0.010, 0.028), vec3(0.020, 0.048, 0.120), rise);
  glass += vec3(0.020, 0.045, 0.100) * key + vec3(0.022, 0.010, 0.050) * fill;
  vec3 mirrored = reflect(-view, n);
  glass += mix(vec3(0.006, 0.012, 0.030), vec3(0.050, 0.075, 0.190), smoothstep(-0.2, 0.7, mirrored.y)) * (0.35 + fresnel);

  vec3 color = glass;
  if (vTone < 0.5) {
    float columns = (along + width * 0.5) / 0.42;
    float floors = (vLocal.y + height * 0.5) / 0.52;
    float frame = band(columns, 0.12, 0.88) * band(floors, 0.22, 0.82);
    vec2 id = vec2(floor(columns), floor(floors)) + floor(vWorld.xz * 0.37);
    float level = hash(vec2(id.y, floor(vWorld.x + vWorld.z)));
    float cycle = floor(time * 0.06 + hash(id + 21.0) * 7.0) * step(0.9, hash(id + 5.0));
    float lit = step(0.86 - 0.18 * step(0.82, level), hash(id + cycle * 0.37));
    float distant = clamp(fwidth(columns) * 2.4 - 0.4, 0.0, 1.0);
    lit = mix(lit, 0.11, distant);
    vec3 warm = vec3(0.95, 0.66, 0.34);
    vec3 cool = vec3(0.36, 0.62, 0.95);
    vec3 lamp = mix(cool, warm, step(0.66, hash(id.yx + 3.0))) * (0.35 + 0.65 * hash(id + 9.0));
    vec3 window = mix(glass * 1.7 + vec3(0.004, 0.012, 0.035), lamp * 0.62, lit);
    color = mix(glass * 0.55, window, frame);
    float edge = 1.0 - smoothstep(0.0, fwidth(along) * 1.5 + 0.035, width * 0.5 - abs(along));
    color += vec3(0.035, 0.085, 0.190) * edge;
  } else if (vTone < 1.5) {
    color = vec3(0.022, 0.040, 0.095) + vec3(0.075, 0.115, 0.230) * key + vec3(0.030, 0.020, 0.070) * fill + vec3(0.05, 0.09, 0.2) * fresnel;
  } else {
    color = vTone < 2.5 ? vec3(0.30, 0.62, 1.00) : vTone < 3.5 ? vec3(0.55, 0.85, 0.30) : vTone < 4.5 ? vec3(1.00, 0.74, 0.40)
      : vec3(1.0, 0.12, 0.2) * (0.15 + 0.85 * step(0.8, fract(time * 0.55 + hash(floor(vWorld.xz)))));
  }

  if (roof > 0.5 && vTone < 1.5) {
    vec2 edgeDistance = vSize.xz * 0.5 - abs(vLocal.xz);
    float lip = 1.0 - smoothstep(0.05, 0.11, min(edgeDistance.x, edgeDistance.y));
    color = mix(vec3(0.010, 0.020, 0.052), vec3(0.060, 0.110, 0.240), lip);
  }

  float away = length(cameraPosition - vWorld);
  float fog = smoothstep(22.0, 150.0, away);
  float low = 1.0 - smoothstep(-18.0, -9.0, vWorld.y);
  color = mix(color, haze, clamp(fog + low * 0.42, 0.0, 0.96));
  gl_FragColor = vec4(color, 1.0);
}`;

function tower(parts: Part[], x: number, z: number, width: number, depth: number, height: number) {
  const turn = 0;
  const style = Math.floor(random() * 4);
  const add = (w: number, h: number, d: number, y: number, tone = 0, dx = 0, dz = 0) =>
    parts.push({ x: x + dx, y: y + h / 2, z: z + dz, w, h, d, turn, tone });
  const ledge = (w: number, d: number, y: number) => add(w + 0.18, 0.12, d + 0.18, y, 1);

  const podium = Math.min(2.2, height * 0.14);
  add(width * 1.3, podium, depth * 1.3, FLOOR);
  ledge(width * 1.3, depth * 1.3, FLOOR + podium);

  let top = FLOOR + podium;
  const tiers =
    style === 0 ? [1] : style === 1 ? [0.62, 0.26, 0.12] : style === 2 ? [0.76, 0.24] : [0.9, 0.1];
  let w = width;
  let d = depth;
  tiers.forEach((share, i) => {
    const h = (height - podium) * share;
    add(w, h, d, top);
    const corners = [-1, 1].flatMap((sx) => [-1, 1].map((sz) => [sx, sz] as const));
    corners.forEach(([sx, sz]) => add(0.09, h, 0.09, top, 1, (sx * w) / 2, (sz * d) / 2));
    if (style === 3 && i === 0)
      for (let k = 1; k < 4; k++)
        [-1, 1].forEach((side) => add(0.07, h, 0.14, top, 1, -w / 2 + (w * k) / 4, (side * d) / 2));
    top += h;
    ledge(w, d, top);
    w *= 0.74;
    d *= 0.74;
  });

  for (let y = FLOOR + podium + 2.6; y < top - 1.2; y += 2.6) {
    if (style === 3 || random() < 0.45) continue;
    const share = (y - FLOOR - podium) / (height - podium);
    if (style !== 0 && share > (tiers[0] ?? 1) - 0.06) break;
    ledge(width - 0.12, depth - 0.12, y);
  }
  add(width * 0.5, 0.07, 0.34, FLOOR + 0.62, 1, 0, depth * 0.65 + 0.16);
  add(width * 0.34, 0.5, 0.04, FLOOR, 4, 0, depth * 0.65 + 0.01);
  [-1, 1].forEach((sx) => add(0.04, w * 0.001 + 0.22, d * 1.3, top, 1, (sx * w * 1.3) / 2, 0));
  [-1, 1].forEach((sz) => add(w * 1.3, 0.22, 0.04, top, 1, 0, (sz * d * 1.3) / 2));
  for (let k = 0; k < 2; k++) {
    const ux = between(-0.3, 0.3) * w;
    add(0.26, 0.16, 0.22, top, 1, ux, (k ? 1 : -1) * d * 0.5);
    add(0.18, 0.03, 0.14, top + 0.16, 2, ux, (k ? 1 : -1) * d * 0.5);
  }
  const crownW = w * 0.8;
  const crownD = d * 0.8;
  add(crownW, 0.55, crownD, top + 0.12, 1);
  if (random() < 0.3) {
    add(crownW + 0.04, 0.05, crownD + 0.04, top + 0.5, random() < 0.8 ? 2 : 3);
  }
  if (style !== 0 && random() < 0.6) {
    const mast = between(1.6, 3.4);
    add(0.07, mast, 0.07, top + 0.67, 1);
    add(0.3, 0.04, 0.04, top + 0.67 + mast * 0.62, 1);
    add(0.04, 0.04, 0.3, top + 0.67 + mast * 0.8, 1);
    add(0.1, 0.1, 0.1, top + 0.67 + mast, 5);
  } else {
    add(crownW * 0.34, 0.28, crownD * 0.5, top + 0.67, 1, -crownW * 0.18, 0);
    add(crownW * 0.2, 0.18, crownD * 0.2, top + 0.67, 1, crownW * 0.24, crownD * 0.2);
  }
}

const AVENUE = 2.3;
const STREET = 1.2;
const PITCH = 9;
const FIRST_STREET = 8.5;
const CROSS = 6.5;

function plan() {
  const parts: Part[] = [];
  const heights: [number, number][] = [
    [4, 8],
    [5, 11],
    [8, 15],
    [10, 18],
    [11, 20],
  ];
  for (let z = 38; z > -100; z -= PITCH)
    for (const side of [-1, 1]) {
      if (random() < 0.8)
        tower(
          parts,
          side * 4.9,
          z + between(-1.4, 1.4),
          between(2, 2.8),
          between(2, 2.8),
          between(2, 3.8),
        );
      heights.forEach(([low, high], column) => {
        if (random() < 0.1) return;
        const x = side * (FIRST_STREET + PITCH / 2 + column * PITCH);
        tower(
          parts,
          x + between(-0.5, 0.5),
          z + between(-0.5, 0.5),
          between(2.8, 4.4),
          between(2.8, 4.4),
          between(low, high),
        );
      });
    }
  for (let x = -66; x <= 66; x += 7) {
    const centre = Math.max(0, 1 - Math.abs(x) / 60);
    tower(
      parts,
      x + between(-1.5, 1.5),
      between(-126, -110),
      between(3, 5),
      between(3, 5),
      between(12, 18) + centre * between(2, 11),
    );
  }
  const piece = (x: number, y: number, z: number, w: number, h: number, d: number, tone: number) =>
    parts.push({ x, y, z, w, h, d, turn: 0, tone });
  for (let z = 40; z > -92; z -= 4.5)
    for (const side of [-1, 1]) {
      const x = side * (AVENUE + 0.28);
      piece(x, FLOOR + 0.75, z, 0.06, 1.5, 0.06, 1);
      piece(x - side * 0.25, FLOOR + 1.5, z, 0.55, 0.05, 0.08, 1);
      piece(x - side * 0.45, FLOOR + 1.46, z, 0.22, 0.05, 0.14, 4);
    }
  return parts;
}

function city(scene: THREE.Object3D) {
  const parts = plan();
  const geometry = new THREE.BoxGeometry(1, 1, 1);
  const tones = new Float32Array(parts.length);
  const material = new THREE.ShaderMaterial({
    vertexShader: vertex,
    fragmentShader: fragment,
    uniforms: { haze: { value: HAZE }, time: { value: 0 } },
  });
  const mesh = new THREE.InstancedMesh(geometry, material, parts.length);
  const dummy = new THREE.Object3D();
  parts.forEach((part, i) => {
    dummy.position.set(part.x, part.y, part.z);
    dummy.rotation.y = part.turn;
    dummy.scale.set(part.w, part.h, part.d);
    dummy.updateMatrix();
    mesh.setMatrixAt(i, dummy.matrix);
    tones[i] = part.tone;
  });
  geometry.setAttribute('tone', new THREE.InstancedBufferAttribute(tones, 1));
  mesh.frustumCulled = false;
  scene.add(mesh);
  return (time: number) => (material.uniforms.time.value = time);
}

function ground(scene: THREE.Object3D) {
  const material = new THREE.ShaderMaterial({
    uniforms: { haze: { value: HAZE } },
    vertexShader:
      'varying vec3 vWorld; void main(){ vec4 w = modelMatrix * vec4(position,1.0); vWorld = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: `uniform vec3 haze; varying vec3 vWorld;
float under(float v, float limit){ float s = fwidth(v) + 0.0001; return 1.0 - smoothstep(limit - s, limit + s, v); }
float repeat(float v, float cell){ return abs(mod(v + cell * 0.5, cell) - cell * 0.5); }
float dash(float v, float cell){ return under(repeat(v, cell), cell * 0.27); }
void main(){
  float ax = abs(vWorld.x);
  bool main_ = ax < 5.0;
  float dx = main_ ? ax : repeat(ax - ${FIRST_STREET.toFixed(1)}, ${PITCH.toFixed(1)});
  float halfX = main_ ? ${AVENUE.toFixed(1)} : ${STREET.toFixed(1)};
  float dz = repeat(vWorld.z - ${CROSS.toFixed(1)}, ${PITCH.toFixed(1)});
  float halfZ = ${STREET.toFixed(1)};
  float roadX = under(dx, halfX);
  float roadZ = under(dz, halfZ);
  float road = max(roadX, roadZ);
  float cross = roadX * roadZ;

  float walk = max(under(dx, halfX + 0.5), under(dz, halfZ + 0.5));
  vec3 col = vec3(0.0030, 0.0065, 0.0190);
  col = mix(col, vec3(0.017, 0.030, 0.064), walk);
  col = mix(col, vec3(0.0055, 0.0090, 0.0180), road);

  float curbX = under(abs(dx - halfX), 0.045) * (1.0 - roadZ);
  float curbZ = under(abs(dz - halfZ), 0.045) * (1.0 - roadX);
  col += vec3(0.055, 0.140, 0.300) * max(curbX, curbZ);

  float solo = 1.0 - cross;
  float centreZ = main_ ? under(abs(dx - 0.09), 0.032) : under(dx, 0.035) * dash(vWorld.z, 1.1);
  col += vec3(0.42, 0.27, 0.07) * centreZ * roadX * (1.0 - under(dz, halfZ + 0.85));
  float lane = main_ ? under(abs(dx - 1.18), 0.03) * dash(vWorld.z, 1.1) : 0.0;
  col += vec3(0.16, 0.22, 0.36) * lane * solo * (1.0 - under(dz, halfZ + 0.85));
  float centreX = under(dz, 0.035) * dash(vWorld.x, 1.1);
  col += vec3(0.16, 0.22, 0.36) * centreX * (1.0 - under(dx, halfX + 0.85));

  float junction = floor((vWorld.z - ${CROSS.toFixed(1)} + ${(PITCH / 2).toFixed(1)}) / ${PITCH.toFixed(1)});
  float signal = main_ ? step(mod(junction + 1.0, 3.0), 0.5) : 0.0;
  float zebra = signal * roadX * under(abs(dz - (halfZ + 0.45)), 0.3) * dash(vWorld.x, 0.42);
  col += vec3(0.20, 0.27, 0.42) * zebra;

  float pool = length(vec2(ax - ${(AVENUE - 0.2).toFixed(2)}, repeat(vWorld.z - 4.0, 4.5)));
  col += vec3(0.085, 0.050, 0.018) * exp(-pool * pool * 1.3) * step(-92.0, vWorld.z);

  float fog = smoothstep(24.0, 140.0, length(cameraPosition - vWorld));
  gl_FragColor = vec4(mix(col, haze, fog), 1.0);
}`,
  });
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(340, 340), material);
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(0, FLOOR, -50);
  scene.add(floor);
}

export function scenery(scene: THREE.Object3D) {
  ground(scene);
  return city(scene);
}
