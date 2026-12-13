import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

export type Animate = (time: number) => void;

export interface Model {
  group: THREE.Group;
  animate: Animate;
}

export const metal = (color: number, roughness = 0.3) =>
  new THREE.MeshStandardMaterial({ color, metalness: 0.75, roughness });
export const glow = (color: number, intensity = 1.1) =>
  new THREE.MeshStandardMaterial({
    color,
    emissive: color,
    emissiveIntensity: intensity,
    roughness: 0.4,
  });
export const holo = (color: number, opacity = 0.28) =>
  new THREE.MeshBasicMaterial({
    color,
    transparent: true,
    opacity,
    side: THREE.DoubleSide,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
export const lineMaterial = (color: number, opacity = 0.7) =>
  new THREE.LineBasicMaterial({
    color,
    transparent: true,
    opacity,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });

export function add<G extends THREE.BufferGeometry, M extends THREE.Material>(
  parent: THREE.Object3D,
  geometry: G,
  material: M,
  x = 0,
  y = 0,
  z = 0,
) {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(x, y, z);
  parent.add(mesh);
  return mesh;
}

export const box = (w: number, h: number, d: number, r = 0.03) =>
  new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.2, h / 2.2, d / 2.2));
export const cyl = (a: number, b: number, h: number, s = 32) =>
  new THREE.CylinderGeometry(a, b, h, s);
export const ring = (r: number, t: number) => new THREE.TorusGeometry(r, t, 10, 72);
export const ball = (r: number) => new THREE.SphereGeometry(r, 24, 18);
export const lathe = (points: [number, number][], segments = 40) =>
  new THREE.LatheGeometry(
    points.map(([x, y]) => new THREE.Vector2(x, y)),
    segments,
  );

export function bolts(
  parent: THREE.Object3D,
  radius: number,
  y: number,
  count: number,
  material: THREE.Material,
  size = 0.028,
) {
  const geometry = new THREE.CylinderGeometry(size, size, size * 1.2, 6);
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2;
    add(parent, geometry, material, Math.cos(a) * radius, y, Math.sin(a) * radius);
  }
}

export function plinth(parent: THREE.Object3D, radius: number, color: number) {
  const steel = metal(0x1a356b, 0.35);
  add(parent, cyl(radius, radius * 1.14, 0.1, 40), steel, 0, 0.05);
  add(parent, cyl(radius * 0.82, radius * 0.9, 0.12, 40), metal(0x2c4a86, 0.3), 0, 0.16);
  add(parent, ring(radius * 0.86, 0.012), glow(color, 1.3), 0, 0.22).rotation.x = Math.PI / 2;
  bolts(parent, radius * 0.95, 0.11, 14, metal(0xb9c8ee, 0.25));
}

export function gear(radius: number, teeth: number, material: THREE.Material) {
  const group = new THREE.Group();
  add(group, cyl(radius, radius, 0.08), material).rotation.x = Math.PI / 2;
  add(group, cyl(radius * 0.3, radius * 0.3, 0.13), metal(0x0b1b44)).rotation.x = Math.PI / 2;
  const tooth = new THREE.BoxGeometry(radius * 0.22, radius * 0.26, 0.08);
  for (let i = 0; i < teeth; i++) {
    const a = (i / teeth) * Math.PI * 2;
    add(
      group,
      tooth,
      material,
      Math.cos(a) * radius * 1.08,
      Math.sin(a) * radius * 1.08,
      0,
    ).rotation.z = a - Math.PI / 2;
  }
  return group;
}

const smooth = (v: number) => v * v * (3 - 2 * v);

function observatory(color: number): Model {
  const group = new THREE.Group();
  plinth(group, 0.62, color);
  const white = metal(0xdfe8ff, 0.2);
  const steel = metal(0x8fa9d8, 0.25);
  const dark = metal(0x0e1d48, 0.3);
  add(
    group,
    lathe([
      [0.2, 0],
      [0.13, 0.16],
      [0.1, 0.62],
      [0.16, 0.78],
      [0, 0.8],
    ]),
    steel,
    0,
    0.22,
  );
  const turret = new THREE.Group();
  turret.position.y = 1.05;
  add(turret, cyl(0.24, 0.24, 0.1), dark);
  bolts(turret, 0.2, 0.06, 8, white, 0.022);
  [-0.4, 0.4].forEach((z) => {
    add(turret, box(0.14, 0.7, 0.07), steel, 0, 0.36, z);
    const cap = add(turret, cyl(0.1, 0.1, 0.1), white, 0, 0.62, z);
    cap.rotation.x = Math.PI / 2;
  });
  const gears = [gear(0.19, 12, steel), gear(0.12, 9, metal(0xffd166, 0.25))];
  gears[0]?.position.set(0, 0.6, 0.49);
  gears[1]?.position.set(0.24, 0.42, 0.49);
  turret.add(...gears);
  const scope = new THREE.Group();
  scope.position.y = 0.62;
  const along = (mesh: THREE.Mesh) => {
    mesh.rotation.z = Math.PI / 2;
    return mesh;
  };
  along(add(scope, cyl(0.25, 0.27, 0.72), white, -0.08));
  along(add(scope, cyl(0.33, 0.3, 0.46), white, -0.66));
  along(add(scope, cyl(0.19, 0.21, 0.34), steel, 0.45));
  along(add(scope, cyl(0.09, 0.11, 0.24), dark, 0.74));
  along(add(scope, cyl(0.13, 0.13, 0.06), dark, 0.88));
  [-0.89, -0.44, -0.2, 0.28].forEach((x, i) => {
    add(
      scope,
      ring(i === 0 ? 0.335 : i === 1 ? 0.305 : 0.265, i === 0 ? 0.035 : 0.02),
      i % 3 === 0 ? glow(color, 1.4) : dark,
      x,
    ).rotation.y = Math.PI / 2;
  });
  along(add(scope, cyl(0.055, 0.055, 0.56), dark, 0.02)).position.y = 0.33;
  along(add(scope, cyl(0.065, 0.065, 0.05), glow(color), -0.28)).position.y = 0.33;
  const lens = add(scope, new THREE.CircleGeometry(0.31, 48), holo(color, 0.85), -0.9);
  lens.rotation.y = -Math.PI / 2;
  const iris = add(scope, new THREE.RingGeometry(0.11, 0.16, 6), holo(0xffffff, 0.6), -0.905);
  iris.rotation.y = -Math.PI / 2;
  turret.add(scope);
  group.add(turret);

  const sky = new THREE.Group();
  sky.position.y = 1.75;
  const stars = Array.from({ length: 9 }, (_, i) => {
    const a = (i / 9) * Math.PI * 2;
    return new THREE.Vector3(Math.cos(a) * 1.2, Math.sin(i * 2.3) * 0.34, Math.sin(a) * 1.2);
  });
  const dots = stars.map((p, i) =>
    add(
      sky,
      new THREE.OctahedronGeometry(i % 3 === 0 ? 0.065 : 0.04),
      glow(color, 2),
      p.x,
      p.y,
      p.z,
    ),
  );
  sky.add(
    new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(stars), lineMaterial(color, 0.4)),
  );
  group.add(sky);
  return {
    group,
    animate: (t) => {
      const phase = (t * 0.22) % 3;
      const index = Math.floor(phase);
      const aim = [-0.8, 0.5, 0.05];
      const from = aim[index] ?? 0;
      const to = aim[(index + 1) % 3] ?? 0;
      const move = smooth(Math.min(1, (phase - index) * 1.8));
      turret.rotation.y = from + (to - from) * move;
      scope.rotation.z = -0.3 + Math.sin(t * 0.7) * 0.14;
      gears[0]?.rotation.set(0, 0, turret.rotation.y * 3);
      gears[1]?.rotation.set(0, 0, -turret.rotation.y * 4.8);
      iris.rotation.x = t * 0.8;
      lens.material.opacity = move >= 1 ? 0.6 + Math.sin(t * 9) * 0.3 : 0.45;
      sky.rotation.y = t * 0.25;
      dots.forEach((dot, i) => {
        dot.scale.setScalar(1 + Math.max(0, Math.sin(t * 2.4 + i * 1.9)) * 0.8);
        dot.rotation.y = t * 2 + i;
      });
    },
  };
}

function refinery(color: number): Model {
  const group = new THREE.Group();
  const shell = metal(0x122350, 0.35);
  const trim = metal(0x3b5aa0, 0.3);
  const leds: THREE.Mesh[] = [];
  const blades: THREE.Group[] = [];
  const drawers: THREE.Group[] = [];
  [-0.56, 0.56].forEach((x, r) => {
    add(group, box(0.86, 0.12, 0.7), trim, x, 0.06);
    add(group, box(0.8, 1.9, 0.6, 0.07), shell, x, 1.07);
    add(group, box(0.86, 0.09, 0.66), trim, x, 2.06);
    [-0.39, 0.39].forEach((dx) => add(group, box(0.04, 1.78, 0.04), trim, x + dx, 1.07, 0.3));
    for (let i = 0; i < 7; i++) {
      const drawer = new THREE.Group();
      drawer.position.set(x, 0.3 + i * 0.245, 0.3);
      add(drawer, box(0.68, 0.19, 0.06, 0.015), metal(0x24407e, 0.35), 0, 0, 0.01);
      add(drawer, box(0.16, 0.022, 0.03, 0.008), trim, -0.17, -0.045, 0.055);
      for (let v = 0; v < 4; v++)
        add(
          drawer,
          new THREE.BoxGeometry(0.018, 0.09, 0.01),
          metal(0x050d28),
          -0.27 + v * 0.045,
          0.025,
          0.045,
        );
      for (let k = 0; k < 3; k++)
        leds.push(
          add(
            drawer,
            ball(0.024),
            glow((i + k + r) % 4 ? color : 0xb5fa67, 1.8),
            0.1 + k * 0.08,
            0,
            0.05,
          ),
        );
      group.add(drawer);
      drawers.push(drawer);
    }
    add(group, ring(0.2, 0.025), trim, x, 2.12).rotation.x = Math.PI / 2;
    const fan = new THREE.Group();
    fan.position.set(x, 2.12, 0);
    for (let b = 0; b < 5; b++) {
      const arm = new THREE.Group();
      arm.rotation.y = (b / 5) * Math.PI * 2;
      add(arm, box(0.17, 0.012, 0.07, 0.005), metal(0xc3d2f5, 0.2), 0.09).rotation.x = 0.4;
      fan.add(arm);
    }
    add(fan, cyl(0.04, 0.04, 0.05), glow(color));
    group.add(fan);
    blades.push(fan);
  });
  const pipe = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.56, 2.1, -0.2),
    new THREE.Vector3(-0.3, 2.75, -0.3),
    new THREE.Vector3(0.3, 2.75, -0.3),
    new THREE.Vector3(0.56, 2.1, -0.2),
  ]);
  add(group, new THREE.TubeGeometry(pipe, 48, 0.05, 10), metal(0x54699f, 0.25));
  const pulses = [0, 1, 2].map(() => add(group, ring(0.062, 0.018), glow(color, 2)));
  const tangent = new THREE.Vector3();
  const forward = new THREE.Vector3(0, 0, 1);
  const funnel = add(
    group,
    new THREE.CylinderGeometry(0.55, 0.13, 0.55, 32, 1, true),
    holo(color, 0.4),
    0,
    2.45,
    0.12,
  );
  const lips = [
    [0.55, 2.73],
    [0.36, 2.55],
    [0.13, 2.17],
  ].map(([r, y]) => {
    const lip = add(group, ring(r ?? 0.3, 0.014), glow(color, 1.2), 0, y ?? 2.4, 0.12);
    lip.rotation.x = Math.PI / 2;
    return lip;
  });
  const cubes = [0, 1, 2, 3, 4, 5].map((i) =>
    add(group, box(0.13, 0.13, 0.13, 0.02), glow(i % 3 === 2 ? 0xff4d6d : color, 1), 0, 3, 0.12),
  );
  return {
    group,
    animate: (t) => {
      leds.forEach((l, i) =>
        l.scale.setScalar(Math.sin(t * 6 + i * 1.7) + Math.sin(t * 2.3 + i) > 0 ? 1.15 : 0.5),
      );
      blades.forEach((fan, i) => (fan.rotation.y = t * (i ? -9 : 9)));
      drawers.forEach(
        (drawer, i) =>
          (drawer.position.z = 0.3 + Math.max(0, Math.sin(t * 1.3 - i * 1.9) - 0.82) * 0.9),
      );
      pulses.forEach((pulse, i) => {
        const u = (t * 0.5 + i / 3) % 1;
        pipe.getPointAt(u, pulse.position);
        pipe.getTangentAt(u, tangent);
        pulse.quaternion.setFromUnitVectors(forward, tangent);
      });
      funnel.rotation.y = t;
      lips.forEach((lip, i) => lip.scale.setScalar(1 + Math.sin(t * 4 - i * 1.2) * 0.04));
      cubes.forEach((c, i) => {
        const p = (t * 0.4 + i / 6) % 1;
        const bad = i % 3 === 2;
        if (p < 0.7) {
          const k = p / 0.7;
          c.position.set(
            Math.sin(i * 2 + k * 8) * 0.45 * (1 - k),
            3.6 - k * 1.25,
            0.12 + Math.cos(i * 2 + k * 8) * 0.45 * (1 - k),
          );
          c.scale.setScalar(Math.min(1, k * 5));
        } else {
          const k = (p - 0.7) / 0.3;
          c.position.set(
            bad ? k * 1.1 : 0,
            bad ? 2.35 + Math.sin(k * Math.PI) * 0.5 - k * 0.5 : 2.35 - k * 0.5,
            bad ? 0.12 + k * 0.6 : 0.12,
          );
          c.scale.setScalar(1 - k);
        }
        c.rotation.set(t * 2 + i, t + i, 0);
      });
    },
  };
}

function anvil() {
  const shape = new THREE.Shape();
  const points: [number, number][] = [
    [-0.7, 0.3],
    [0.55, 0.3],
    [1.15, 0.22],
    [0.55, 0.06],
    [0.24, 0],
    [0.18, -0.24],
    [0.42, -0.42],
    [-0.42, -0.42],
    [-0.18, -0.24],
    [-0.24, 0],
    [-0.7, 0.08],
  ];
  points.forEach(([x, y], i) => (i ? shape.lineTo(x, y) : shape.moveTo(x, y)));
  return new THREE.ExtrudeGeometry(shape, {
    depth: 0.4,
    bevelEnabled: true,
    bevelSize: 0.035,
    bevelThickness: 0.035,
    bevelSegments: 3,
  }).translate(0, 0, -0.2);
}

function forgeModel(color: number): Model {
  const group = new THREE.Group();
  const iron = metal(0x2b3d6e, 0.35);
  const steel = metal(0x9fb0d8, 0.18);
  add(group, box(1.1, 0.22, 0.75, 0.05), metal(0x17264f, 0.4), 0, 0.11);
  add(group, box(0.92, 0.12, 0.6), iron, 0, 0.28);
  add(group, anvil(), steel, 0, 0.76);
  [-0.42, 0.42].forEach((x) =>
    [-0.26, 0.26].forEach((z) => add(group, cyl(0.035, 0.035, 0.05, 8), steel, x, 0.35, z)),
  );
  const hot = add(group, box(0.7, 0.12, 0.24, 0.02), glow(color, 2.4), -0.05, 1.16);
  const seams = [-0.22, 0.02, 0.26].map((x) =>
    add(group, new THREE.BoxGeometry(0.02, 0.125, 0.245), glow(0xfff1c1, 2.5), x - 0.05, 1.16),
  );

  add(group, box(0.66, 1.05, 0.5, 0.08), metal(0x2a1d3f, 0.5), 0.05, 0.6, -0.72);
  add(group, box(0.42, 0.38, 0.06, 0.1), metal(0x050914), 0.05, 0.52, -0.455);
  const flames = [0, 1, 2, 3, 4].map((i) =>
    add(
      group,
      new THREE.ConeGeometry(0.06, 0.24, 10),
      glow(i % 2 ? 0xffd166 : 0xff7a3d, 2.2),
      -0.07 + i * 0.06,
      0.48,
      -0.42,
    ),
  );
  add(group, cyl(0.12, 0.16, 0.7), iron, 0.05, 1.45, -0.72);
  add(group, ring(0.14, 0.025), steel, 0.05, 1.8, -0.72).rotation.x = Math.PI / 2;
  const smoke = [0, 1, 2].map(() =>
    add(group, ring(0.11, 0.02), holo(color, 0.5), 0.05, 1.9, -0.72),
  );

  add(group, box(0.2, 1.2, 0.2), iron, -1.12, 0.6);
  add(group, cyl(0.2, 0.24, 0.1), iron, -1.12, 0.05);
  const hammer = new THREE.Group();
  hammer.position.set(-1.12, 1.34, 0);
  const axle = add(hammer, cyl(0.13, 0.13, 0.3), steel);
  axle.rotation.x = Math.PI / 2;
  bolts(hammer, 0.07, 0, 4, glow(color), 0.02);
  add(hammer, box(0.86, 0.11, 0.11), metal(0x54699f, 0.3), 0.43);
  add(hammer, cyl(0.035, 0.035, 0.6, 10), steel, 0.34, -0.09).rotation.z = Math.PI / 2;
  add(hammer, box(0.36, 0.5, 0.34, 0.05), metal(0xc3d0f0, 0.16), 1.02);
  [-0.17, 0.17].forEach((y) => add(hammer, box(0.39, 0.05, 0.37, 0.01), glow(color, 1.2), 1.02, y));
  group.add(hammer);
  const sparks = Array.from({ length: 34 }, () =>
    add(group, box(0.085, 0.014, 0.014, 0.004), glow(0xffd166, 3), 0, 1.2, 0),
  );
  const shock = add(group, ring(0.3, 0.012), holo(0xffd166, 0.9), -0.05, 1.22);
  shock.rotation.x = Math.PI / 2;
  return {
    group,
    animate: (t) => {
      const p = (t * 0.85) % 1;
      hammer.rotation.z =
        p < 0.68
          ? smooth(p / 0.68) * 1.25
          : p < 0.76
            ? 1.25 * (1 - ((p - 0.68) / 0.08) ** 2) - 0.03
            : -0.03 + 0.03 * smooth((p - 0.76) / 0.24);
      const after = ((p - 0.76 + 1) % 1) / 0.5;
      const live = after < 1;
      hot.scale.set(1 + (live ? (1 - after) * 0.14 : 0), 1 - (live ? (1 - after) * 0.45 : 0), 1);
      seams.forEach((seam, i) => (seam.scale.y = hot.scale.y * (0.7 + Math.sin(t * 8 + i) * 0.3)));
      sparks.forEach((s, i) => {
        const a = i * 2.39;
        const reach = 0.5 + ((i * 7) % 11) / 9;
        const up = 0.7 + ((i * 5) % 7) / 6;
        s.visible = live;
        s.position.set(
          -0.05 + Math.cos(a) * reach * after,
          1.22 + up * after - 1.9 * after * after,
          Math.sin(a) * reach * after * 0.8,
        );
        s.rotation.set(0, -a, Math.atan2(up - 3.8 * after, reach));
        s.scale.setScalar(1 - after * 0.85);
      });
      shock.visible = live;
      shock.scale.setScalar(0.6 + after * 2.6);
      shock.material.opacity = Math.max(0, 0.9 * (1 - after));
      flames.forEach((f, i) => {
        const flicker = 0.7 + Math.abs(Math.sin(t * 11 + i * 2.1)) * 0.6;
        f.scale.set(1, flicker, 1);
        f.position.y = 0.38 + flicker * 0.11;
      });
      smoke.forEach((puff, i) => {
        const u = (t * 0.45 + i / 3) % 1;
        puff.position.y = 1.85 + u * 0.8;
        puff.rotation.x = Math.PI / 2 + Math.sin(t + i) * 0.2;
        puff.scale.setScalar(0.8 + u * 1.3);
        puff.material.opacity = 0.5 * (1 - u);
      });
    },
  };
}

function reactor(color: number): Model {
  const group = new THREE.Group();
  plinth(group, 0.78, color);
  const steel = metal(0x54699f, 0.25);
  const pale = metal(0xdbe6ff, 0.15);
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * Math.PI * 2;
    add(
      group,
      new THREE.BoxGeometry(0.035, 0.09, 0.09),
      glow(color, 0.5),
      Math.cos(a) * 0.68,
      0.16,
      Math.sin(a) * 0.68,
    ).rotation.y = -a;
  }
  add(
    group,
    lathe([
      [0.36, 0],
      [0.3, 0.1],
      [0.16, 0.22],
      [0.26, 0.34],
      [0.2, 0.4],
      [0, 0.4],
    ]),
    steel,
    0,
    0.22,
  );
  const coils: THREE.Mesh[] = [];
  [0, 1, 2].forEach((i) => {
    const a = (i / 3) * Math.PI * 2 + 0.5;
    const x = Math.cos(a) * 0.62;
    const z = Math.sin(a) * 0.62;
    add(group, cyl(0.04, 0.08, 1.15, 12), steel, x, 0.8, z);
    [0.5, 0.68, 0.86, 1.04].forEach((y) => {
      const coil = add(group, ring(0.085, 0.022), glow(color, 0.55), x, y, z);
      coil.rotation.x = Math.PI / 2;
      coils.push(coil);
    });
    add(group, ball(0.11), glow(color, 1), x, 1.42, z);
    add(group, ring(0.15, 0.012), pale, x, 1.42, z).rotation.x = Math.PI / 2;
  });
  const core = add(group, new THREE.IcosahedronGeometry(0.34, 1), glow(color, 0.75), 0, 1.5);
  const cage = new THREE.LineSegments(
    new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(0.52, 1)),
    lineMaterial(color, 0.8),
  );
  cage.position.y = 1.5;
  group.add(cage);
  add(group, ball(0.62), holo(color, 0.05), 0, 1.5);
  const rings = [0.8, 0.98, 1.16].map((r, i) => {
    const gimbal = new THREE.Group();
    gimbal.position.y = 1.5;
    add(gimbal, ring(r, 0.032), i === 1 ? glow(0x03c5ea, 1.2) : pale);
    add(gimbal, ring(r - 0.06, 0.008), glow(color, 0.8));
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * Math.PI * 2;
      add(
        gimbal,
        box(0.07, 0.13, 0.09, 0.015),
        k % 4 === 0 ? glow(color, 1.6) : steel,
        Math.cos(a) * r,
        Math.sin(a) * r,
        0,
      ).rotation.z = a - Math.PI / 2;
    }
    group.add(gimbal);
    return gimbal;
  });
  const arcs = [0, 1, 2].map(() => {
    const geometry = new THREE.BufferGeometry().setFromPoints(
      Array.from({ length: 10 }, () => new THREE.Vector3()),
    );
    const arc = new THREE.Line(geometry, lineMaterial(0xffffff, 0.9));
    arc.frustumCulled = false;
    group.add(arc);
    return arc;
  });
  const motes = Array.from({ length: 12 }, () => add(group, ball(0.028), glow(0xffffff, 2)));
  return {
    group,
    animate: (t) => {
      rings.forEach((r, i) =>
        r.rotation.set(t * (0.6 + i * 0.25), t * (0.9 - i * 0.35) + i, t * 0.2 * i),
      );
      core.rotation.set(t, t * 1.3, 0);
      core.scale.setScalar(1 + Math.sin(t * 5) * 0.09);
      cage.rotation.set(-t * 0.5, -t * 0.8, 0);
      coils.forEach((coil, i) =>
        coil.scale.setScalar(1 + Math.max(0, Math.sin(t * 6 - (i % 4) * 1.3)) * 0.35),
      );
      arcs.forEach((arc, i) => {
        const a = (i / 3) * Math.PI * 2 + 0.5;
        const beat = Math.floor(t * 18) + i * 7;
        arc.visible = Math.sin(t * 2.3 + i * 2.1) > 0.35;
        const position = arc.geometry.getAttribute('position');
        for (let k = 0; k < position.count; k++) {
          const u = k / (position.count - 1);
          const jitter = Math.sin(u * Math.PI) * 0.14;
          position.setXYZ(
            k,
            Math.cos(a) * 0.62 * (1 - u) + Math.sin(beat * 13.7 + k * 5.1) * jitter,
            1.42 + u * 0.08 + Math.sin(beat * 7.3 + k * 3.7) * jitter,
            Math.sin(a) * 0.62 * (1 - u) + Math.sin(beat * 3.1 + k * 9.2) * jitter,
          );
        }
        position.needsUpdate = true;
      });
      motes.forEach((mote, i) => {
        const a = t * (1.6 + (i % 3) * 0.5) + i * 2.1;
        const tilt = (i % 4) * 0.8;
        mote.position.set(
          Math.cos(a) * 0.68,
          1.5 + Math.sin(a) * Math.sin(tilt) * 0.68,
          Math.sin(a) * Math.cos(tilt) * 0.68,
        );
      });
    },
  };
}

function voiceTower(color: number): Model {
  const group = new THREE.Group();
  plinth(group, 0.56, color);
  const chrome = metal(0xe8eefc, 0.16);
  const steel = metal(0x8fa9d8, 0.25);
  const bars = Array.from({ length: 28 }, (_, i) => {
    const a = (i / 28) * Math.PI * 2;
    const geometry = new THREE.BoxGeometry(0.045, 0.3, 0.045).translate(0, 0.15, 0);
    return add(
      group,
      geometry,
      glow(i % 7 === 0 ? 0x03c5ea : color, 0.9),
      Math.cos(a) * 0.72,
      0.1,
      Math.sin(a) * 0.72,
    );
  });
  add(
    group,
    lathe([
      [0.13, 0],
      [0.08, 0.1],
      [0.065, 0.7],
      [0.11, 0.76],
      [0, 0.78],
    ]),
    steel,
    0,
    0.22,
  );
  const yoke = add(group, new THREE.TorusGeometry(0.47, 0.045, 12, 48, Math.PI), steel, 0, 1.7);
  yoke.rotation.z = Math.PI;
  add(group, box(0.16, 0.14, 0.16), steel, 0, 1.17);
  [-0.47, 0.47].forEach((x) => {
    add(group, cyl(0.085, 0.085, 0.09), chrome, x, 1.7).rotation.z = Math.PI / 2;
    add(group, cyl(0.035, 0.035, 0.14, 12), glow(color), x * 1.1, 1.7).rotation.z = Math.PI / 2;
  });
  const head = new THREE.Group();
  head.position.y = 1.78;
  add(head, new THREE.CapsuleGeometry(0.27, 0.46, 10, 32), metal(0x0c1a40, 0.4));
  const mesh = new THREE.LineSegments(
    new THREE.WireframeGeometry(new THREE.CapsuleGeometry(0.315, 0.46, 8, 26)),
    lineMaterial(0xdfe8ff, 0.3),
  );
  head.add(mesh);
  [-0.23, 0, 0.23].forEach(
    (y) => (add(head, ring(0.322, y ? 0.022 : 0.04), chrome, 0, y).rotation.x = Math.PI / 2),
  );
  for (let i = 0; i < 4; i++)
    add(head, new THREE.TorusGeometry(0.318, 0.012, 8, 40, Math.PI), chrome).rotation.set(
      0,
      (i / 4) * Math.PI,
      Math.PI / 2,
    );
  const tally = add(head, ball(0.038), glow(0xff4d6d, 2.4), 0, 0, 0.35);
  group.add(head);
  const waves = [0, 1, 2, 3].map(() => add(group, ring(0.55, 0.014), holo(color, 0.7), 0, 1.78));
  const bubbles = [-1.15, 1.15].map((x, i) => {
    const bubble = new THREE.Group();
    const tone = i ? 0x03c5ea : color;
    add(bubble, box(0.68, 0.46, 0.09, 0.14), glow(tone, 0.6));
    add(bubble, box(0.56, 0.34, 0.02, 0.09), metal(0x07122e, 0.3), 0, 0, 0.055);
    const dots = [-0.15, 0, 0.15].map((d) => add(bubble, ball(0.045), glow(tone, 1.4), d, 0, 0.09));
    add(bubble, new THREE.ConeGeometry(0.09, 0.2, 3), glow(tone, 0.6), -x * 0.18, -0.3).rotation.z =
      Math.PI;
    bubble.position.set(x, 2.35, 0);
    group.add(bubble);
    return { bubble, dots };
  });
  return {
    group,
    animate: (t) => {
      const voice = Math.max(0.15, Math.abs(Math.sin(t * 2.1) * Math.sin(t * 3.7 + 1)));
      bars.forEach(
        (bar, i) => (bar.scale.y = 0.15 + voice * (0.5 + Math.abs(Math.sin(t * 7 + i * 1.3)))),
      );
      head.rotation.y = Math.sin(t * 0.7) * 0.35;
      tally.scale.setScalar(Math.sin(t * 5) > 0 ? 1.2 : 0.6);
      waves.forEach((w, i) => {
        const p = (t * 0.55 + i / 4) % 1;
        w.scale.setScalar(0.7 + p * 1.7);
        w.material.opacity = 0.75 * (1 - p) * voice;
      });
      bubbles.forEach(({ bubble, dots }, i) => {
        bubble.position.y = 2.35 + Math.sin(t * 1.8 + i * 3) * 0.16;
        bubble.rotation.y = Math.sin(t * 0.9 + i) * 0.3;
        dots.forEach(
          (dot, k) => (dot.position.y = Math.max(0, Math.sin(t * 6 - k * 0.9 + i * 2)) * 0.07),
        );
      });
    },
  };
}

function court(color: number): Model {
  const group = new THREE.Group();
  const gold = metal(0xf2c76e, 0.24);
  const bright = metal(0xffe3a8, 0.14);
  const marble = metal(0x22346a, 0.3);
  add(group, box(1.5, 0.12, 1, 0.03), marble, 0, 0.06);
  add(group, box(1.3, 0.09, 0.84, 0.02), gold, 0, 0.165);
  add(
    group,
    lathe([
      [0.34, 0],
      [0.28, 0.08],
      [0.14, 0.14],
      [0.12, 0.2],
      [0, 0.2],
    ]),
    gold,
    0,
    0.2,
  );
  add(group, cyl(0.075, 0.095, 1.55, 16), gold, 0, 1.15);
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    add(group, cyl(0.012, 0.014, 1.45, 6), bright, Math.cos(a) * 0.088, 1.14, Math.sin(a) * 0.088);
  }
  [0.45, 1.85].forEach(
    (y) => (add(group, ring(0.11, 0.028), bright, 0, y).rotation.x = Math.PI / 2),
  );
  const gem = add(group, new THREE.OctahedronGeometry(0.15), glow(color, 1.8), 0, 2.32);
  const halo = add(group, ring(0.24, 0.012), glow(color, 1.2), 0, 2.32);
  const beam = new THREE.Group();
  beam.position.y = 2;
  add(beam, box(2.16, 0.07, 0.09), gold);
  add(beam, box(1.2, 0.035, 0.11), bright, 0, 0.045);
  add(beam, cyl(0.12, 0.12, 0.17), bright).rotation.x = Math.PI / 2;
  const link = new THREE.TorusGeometry(0.028, 0.008, 6, 12);
  const pans = [-1.05, 1.05].map((x, i) => {
    add(beam, ball(0.065), bright, x);
    const pan = new THREE.Group();
    pan.position.x = x;
    for (let s = 0; s < 3; s++) {
      const a = (s / 3) * Math.PI * 2 + 0.3;
      for (let k = 1; k <= 11; k++) {
        const u = k / 11;
        add(pan, link, gold, Math.cos(a) * 0.3 * u, -0.7 * u, Math.sin(a) * 0.3 * u).rotation.y =
          k % 2 ? a : a + Math.PI / 2;
      }
    }
    add(
      pan,
      lathe([
        [0, 0],
        [0.24, 0.015],
        [0.36, 0.08],
        [0.39, 0.13],
        [0.36, 0.13],
        [0.24, 0.05],
        [0, 0.04],
      ]),
      gold,
      0,
      -0.8,
    );
    add(
      pan,
      i ? ball(0.16) : box(0.26, 0.26, 0.26, 0.04),
      glow(i ? color : 0xb5fa67, 1.1),
      0,
      -0.55,
    );
    beam.add(pan);
    return pan;
  });
  group.add(beam);
  add(group, cyl(0.2, 0.23, 0.11), marble, 0.55, 0.265, 0.42);
  add(group, ring(0.19, 0.012), gold, 0.55, 0.32, 0.42).rotation.x = Math.PI / 2;
  const gavel = new THREE.Group();
  gavel.position.set(0.98, 0.45, 0.42);
  add(gavel, cyl(0.028, 0.034, 0.52, 10), gold, -0.22).rotation.z = Math.PI / 2;
  const mallet = new THREE.Group();
  mallet.position.x = -0.44;
  add(mallet, cyl(0.1, 0.1, 0.24), marble);
  [-0.09, 0.09].forEach(
    (y) => (add(mallet, ring(0.105, 0.018), gold, 0, y).rotation.x = Math.PI / 2),
  );
  gavel.add(mallet);
  group.add(gavel);
  const knock = add(group, ring(0.22, 0.01), holo(color, 0.9), 0.55, 0.34, 0.42);
  knock.rotation.x = Math.PI / 2;
  return {
    group,
    animate: (t) => {
      beam.rotation.z = Math.sin(t * 1.1) * 0.16 + Math.sin(t * 2.9) * 0.035;
      pans.forEach((p, i) =>
        p.rotation.set(
          Math.sin(t * 1.7 + i * 2) * 0.05,
          0,
          -beam.rotation.z + Math.sin(t * 2.2 + i) * 0.04,
        ),
      );
      gem.rotation.y = t * 1.4;
      halo.rotation.set(Math.PI / 2 + Math.sin(t * 1.3) * 0.5, Math.cos(t * 1.3) * 0.5, 0);
      const p = (t * 0.45) % 1;
      gavel.rotation.z =
        p < 0.6
          ? 0
          : p < 0.82
            ? -smooth((p - 0.6) / 0.22) * 1
            : p < 0.88
              ? -1 + ((p - 0.82) / 0.06) ** 2
              : 0;
      const after = (p - 0.88) / 0.12;
      knock.visible = after >= 0;
      knock.scale.setScalar(1 + Math.max(0, after) * 1.4);
      knock.material.opacity = Math.max(0, 0.9 * (1 - after));
    },
  };
}

function chair(color: number) {
  const group = new THREE.Group();
  const shell = metal(0x2a2154, 0.45);
  const steel = metal(0x8fa0c8, 0.2);
  add(group, box(0.34, 0.08, 0.32, 0.04), shell, 0, 0.5);
  add(group, box(0.32, 0.42, 0.07, 0.05), shell, 0, 0.76, 0.16).rotation.x = 0.14;
  add(group, box(0.2, 0.025, 0.02, 0.008), glow(color, 0.9), 0, 0.92, 0.215);
  add(group, cyl(0.03, 0.03, 0.34, 10), steel, 0, 0.3);
  for (let i = 0; i < 4; i++) {
    const leg = new THREE.Group();
    leg.rotation.y = (i / 4) * Math.PI * 2;
    add(leg, box(0.2, 0.03, 0.04, 0.01), steel, 0.1, 0.14);
    add(leg, ball(0.028), shell, 0.2, 0.11);
    group.add(leg);
  }
  return group;
}

function boardroom(color: number): Model {
  const group = new THREE.Group();
  const gold = metal(0xffd166, 0.15);
  add(group, cyl(0.92, 0.92, 0.07, 56), metal(0x3c2a63, 0.22), 0, 0.72);
  add(group, ring(0.92, 0.018), glow(color, 1.2), 0, 0.72).rotation.x = Math.PI / 2;
  add(group, ring(0.5, 0.007), glow(color, 0.8), 0, 0.76).rotation.x = Math.PI / 2;
  add(
    group,
    lathe([
      [0.42, 0],
      [0.36, 0.06],
      [0.11, 0.16],
      [0.09, 0.56],
      [0.24, 0.68],
      [0, 0.68],
    ]),
    metal(0x1d1540, 0.3),
    0,
    0,
  );
  const chairs = [0.55, 2.59, 4.25].map((a) => {
    const seat = chair(color);
    seat.position.set(Math.cos(a) * 1.14, 0, Math.sin(a) * 0.95);
    seat.rotation.y = Math.atan2(Math.cos(a), Math.sin(a));
    group.add(seat);
    return { seat, base: seat.rotation.y };
  });
  [-0.95, 0.95].forEach((x) =>
    add(group, box(0.07, 1.4, 0.07), metal(0x8fa0c8, 0.2), x, 0.7, -0.86),
  );
  add(group, box(2.14, 1.28, 0.08, 0.06), metal(0x0b1640, 0.25), 0, 1.95, -0.86);
  add(group, new THREE.PlaneGeometry(2, 1.14), holo(color, 0.2), 0, 1.95, -0.81);
  [1.62, 1.87, 2.12, 2.37].forEach((y) =>
    add(group, new THREE.PlaneGeometry(1.8, 0.008), holo(color, 0.45), 0, y, -0.805),
  );
  const heights = [0.72, 0.5, 0.62, 0.34, 0.33];
  const bars = heights.map((h, i) => {
    const geometry = box(0.2, h, 0.05, 0.015);
    geometry.translate(0, h / 2, 0);
    return add(
      group,
      geometry,
      glow(i === 0 ? 0xb5fa67 : color, 0.95),
      -0.72 + i * 0.36,
      1.5,
      -0.77,
    );
  });
  const trend = new THREE.Line(
    new THREE.BufferGeometry().setFromPoints(
      heights.map((h, i) => new THREE.Vector3(-0.72 + i * 0.36, 1.56 + h, -0.73)),
    ),
    lineMaterial(0xffffff, 0.9),
  );
  group.add(trend);
  const points = heights.map((h, i) =>
    add(group, ball(0.032), glow(0xffffff, 1.8), -0.72 + i * 0.36, 1.56 + h, -0.73),
  );
  const trophy = new THREE.Group();
  add(
    trophy,
    lathe([
      [0.02, 0],
      [0.18, 0],
      [0.17, 0.05],
      [0.05, 0.11],
      [0.045, 0.27],
      [0.09, 0.32],
      [0.23, 0.43],
      [0.27, 0.68],
      [0.23, 0.68],
      [0.2, 0.47],
      [0, 0.38],
    ]),
    gold,
  );
  [-1, 1].forEach((s) =>
    add(trophy, new THREE.TorusGeometry(0.13, 0.024, 8, 24), gold, s * 0.29, 0.53),
  );
  add(trophy, new THREE.OctahedronGeometry(0.075), glow(0xffd166, 2), 0, 0.82);
  trophy.position.set(0.15, 0.76, 0);
  trophy.scale.setScalar(0.8);
  group.add(trophy);
  add(group, box(0.34, 0.02, 0.24, 0.008), metal(0xc3d0f0, 0.2), -0.46, 0.765, 0.26).rotation.y =
    0.3;
  const lid = add(group, box(0.34, 0.23, 0.015, 0.006), glow(0x03c5ea, 0.6), -0.49, 0.87, 0.15);
  lid.rotation.set(-0.3, 0.3, 0);
  const sparkle = [0, 1, 2, 3].map(() =>
    add(group, new THREE.OctahedronGeometry(0.03), glow(0xffffff, 2.5)),
  );
  return {
    group,
    animate: (t) => {
      const tops = bars.map((bar, i) => {
        bar.scale.y = 0.82 + Math.sin(t * 1.6 + i * 1.1) * 0.18;
        return 1.56 + (heights[i] ?? 0) * bar.scale.y;
      });
      const position = trend.geometry.getAttribute('position');
      tops.forEach((y, i) => {
        position.setY(i, y);
        const point = points[i];
        if (point) point.position.y = y;
      });
      position.needsUpdate = true;
      chairs.forEach(
        ({ seat, base }, i) => (seat.rotation.y = base + Math.sin(t * 0.8 + i * 2.2) * 0.35),
      );
      trophy.rotation.y = t * 0.9;
      trophy.position.y = 0.8 + Math.sin(t * 2) * 0.05;
      sparkle.forEach((s, i) => {
        const a = t * 1.5 + i * 1.57;
        s.position.set(
          0.15 + Math.cos(a) * 0.38,
          1.16 + Math.sin(t * 3 + i) * 0.18,
          Math.sin(a) * 0.38,
        );
        s.scale.setScalar(Math.max(0.1, Math.sin(t * 4 + i * 2)));
      });
    },
  };
}

export const LANDMARKS = [observatory, refinery, forgeModel, reactor, voiceTower, court, boardroom];

export function hero() {
  const root = new THREE.Group();
  const body = new THREE.Group();
  const skin = new THREE.MeshPhysicalMaterial({
    color: 0xc4ff7d,
    emissive: 0x4c8a1e,
    emissiveIntensity: 0.06,
    roughness: 0.22,
    clearcoat: 1,
    clearcoatRoughness: 0.15,
  });
  const dark = metal(0x061636, 0.12);
  const joint = metal(0x39589c, 0.25);
  const light = glow(0x6ff0ff, 1.15);

  const torso = add(body, new THREE.CapsuleGeometry(0.3, 0.18, 12, 40), skin, 0, 0.56);
  torso.scale.set(1.05, 1, 0.92);
  add(body, ring(0.275, 0.022), joint, 0, 0.36).rotation.x = Math.PI / 2;
  add(body, ring(0.2, 0.03), dark, 0, 0.89).rotation.x = Math.PI / 2;
  add(body, box(0.38, 0.25, 0.06, 0.03), joint, 0, 0.57, 0.265);
  add(body, box(0.33, 0.2, 0.04, 0.02), dark, 0, 0.57, 0.29);
  const chart = [-0.1, -0.033, 0.033, 0.1].map((x) => {
    const geometry = new THREE.BoxGeometry(0.042, 0.13, 0.012).translate(0, 0.065, 0);
    return add(body, geometry, light, x, 0.5, 0.315);
  });
  [-0.215, 0.215].forEach((x) => add(body, ball(0.022), glow(0xb5fa67, 1.8), x, 0.72, 0.25));
  add(body, box(0.42, 0.42, 0.2, 0.08), metal(0x1d3f7a, 0.3), 0, 0.62, -0.32);
  add(body, box(0.2, 0.08, 0.03, 0.01), light, 0, 0.74, -0.43);
  const flames = [-0.12, 0.12].map((x) => {
    add(body, cyl(0.075, 0.055, 0.14, 16), joint, x, 0.4, -0.35);
    add(body, ring(0.055, 0.012), light, x, 0.33, -0.35).rotation.x = Math.PI / 2;
    const geometry = new THREE.ConeGeometry(0.055, 0.45, 14)
      .rotateX(Math.PI)
      .translate(0, -0.225, 0);
    return add(body, geometry, holo(0x6ff0ff, 0.85), x, 0.32, -0.35);
  });

  const head = new THREE.Group();
  head.position.y = 1.22;
  add(head, box(0.92, 0.72, 0.74, 0.3), skin);
  add(head, box(0.74, 0.48, 0.08, 0.18), joint, 0, -0.01, 0.34);
  add(head, box(0.68, 0.42, 0.08, 0.16), dark, 0, -0.01, 0.37);
  add(head, box(0.2, 0.014, 0.004, 0.002), holo(0xffffff, 0.5), -0.17, 0.14, 0.415).rotation.z =
    0.18;
  const eyes = [-0.16, 0.16].map((x) =>
    add(head, new THREE.CapsuleGeometry(0.055, 0.07, 6, 16), light, x, 0.02, 0.42),
  );
  const joy = [-0.16, 0.16].map((x) =>
    add(head, new THREE.TorusGeometry(0.065, 0.022, 10, 20, Math.PI), light, x, 0, 0.42),
  );
  const smile = add(
    head,
    new THREE.TorusGeometry(0.07, 0.013, 8, 20, Math.PI),
    light,
    0,
    -0.11,
    0.42,
  );
  smile.rotation.z = Math.PI;
  [-1, 1].forEach((side) => {
    add(head, cyl(0.18, 0.18, 0.11), joint, side * 0.49).rotation.z = Math.PI / 2;
    add(head, cyl(0.12, 0.12, 0.06), dark, side * 0.57).rotation.z = Math.PI / 2;
    add(head, ring(0.09, 0.018), light, side * 0.605).rotation.y = Math.PI / 2;
    add(head, ball(0.022), skin, side * 0.3, 0.33, 0.22);
  });
  add(head, box(0.22, 0.05, 0.2, 0.02), joint, 0, 0.37);
  const antenna = new THREE.Group();
  antenna.position.y = 0.38;
  add(antenna, cyl(0.014, 0.02, 0.25, 8), metal(0x8fa9d8), 0, 0.12);
  [0.05, 0.1].forEach(
    (y) => (add(antenna, ring(0.032, 0.008), joint, 0, y).rotation.x = Math.PI / 2),
  );
  const bulb = add(antenna, ball(0.08), light, 0, 0.28);
  head.add(antenna);
  body.add(head);

  const limbs = [-1, 1].map((side) => {
    const arm = new THREE.Group();
    arm.position.set(side * 0.37, 0.74, 0);
    add(arm, ball(0.11), joint);
    add(arm, new THREE.CapsuleGeometry(0.07, 0.11, 8, 16), skin, side * 0.04, -0.13);
    add(arm, ball(0.063), joint, side * 0.06, -0.23);
    add(arm, new THREE.CapsuleGeometry(0.063, 0.09, 8, 16), skin, side * 0.075, -0.33);
    add(arm, ring(0.068, 0.014), light, side * 0.085, -0.39).rotation.x = Math.PI / 2;
    add(arm, ball(0.08), dark, side * 0.09, -0.45);
    [-0.04, 0.04].forEach((z) =>
      add(arm, new THREE.CapsuleGeometry(0.022, 0.06, 4, 8), dark, side * 0.1, -0.52, z),
    );
    add(arm, new THREE.CapsuleGeometry(0.022, 0.05, 4, 8), dark, side * 0.03, -0.49).rotation.z =
      side * 0.7;
    const leg = new THREE.Group();
    leg.position.set(side * 0.16, 0.34, 0);
    add(leg, ball(0.085), joint);
    add(leg, cyl(0.068, 0.062, 0.12, 14), dark, 0, -0.09);
    add(leg, ball(0.066), joint, 0, -0.15);
    add(leg, box(0.23, 0.13, 0.33, 0.06), skin, 0, -0.23, 0.05);
    add(leg, box(0.2, 0.025, 0.29, 0.01), light, 0, -0.3, 0.05);
    body.add(arm, leg);
    return { arm, leg, side };
  });

  const orbit = new THREE.Group();
  orbit.position.y = 0.8;
  orbit.rotation.z = 0.35;
  add(orbit, ring(0.86, 0.012), glow(0x03c5ea, 1.4)).rotation.x = Math.PI / 2;
  add(
    orbit,
    new THREE.TorusGeometry(0.92, 0.006, 6, 72, Math.PI * 1.2),
    glow(0xb5fa67, 1.2),
  ).rotation.x = Math.PI / 2;
  const satellites = [0, 1, 2].map((i) =>
    add(orbit, i ? new THREE.OctahedronGeometry(0.05) : ball(0.085), light),
  );
  body.add(orbit);
  const lamp = new THREE.PointLight(0xb5fa67, 1.6, 6);
  lamp.position.set(0, 1.2, 0.6);
  root.add(body, lamp);
  return {
    root,
    body,
    head,
    animate: (t: number, cheer: number, air: number) => {
      orbit.rotation.y = t * 1.8;
      satellites.forEach((s, i) => {
        const a = (i / 3) * Math.PI * 2 + t * i * 0.4;
        s.position.set(Math.cos(a) * 0.86, 0, Math.sin(a) * 0.86);
        s.rotation.y = t * 3;
      });
      body.position.y = Math.sin(t * 2.6) * 0.04 * (1 - air);
      torso.scale.y = 1 + Math.sin(t * 2.6) * 0.012;
      const happy = cheer > 0.3;
      const blink = t % 3.4 > 3.25 ? 0.12 : 1;
      eyes.forEach((e) => {
        e.visible = !happy;
        e.scale.y = blink;
      });
      joy.forEach((e) => (e.visible = happy));
      smile.scale.setScalar(1 + cheer * 0.7);
      antenna.rotation.z = Math.sin(t * 3.1) * 0.12 + air * Math.sin(t * 22) * 0.2;
      bulb.scale.setScalar(1 + Math.max(0, Math.sin(t * 4)) * 0.18);
      chart.forEach(
        (bar, i) =>
          (bar.scale.y = 0.45 + Math.abs(Math.sin(t * 1.4 + i * 1.3)) * 0.55 + cheer * 0.2),
      );
      const wave = Math.max(0, Math.sin(t * 0.55) - 0.86) * 7.1 * (1 - air);
      limbs.forEach(({ arm, leg, side }, i) => {
        const greeting = side > 0 ? wave * (2.1 + Math.sin(t * 11) * 0.3) : 0;
        arm.rotation.z =
          side *
          (0.22 +
            Math.sin(t * 2.6 + i) * 0.06 +
            cheer * (2.3 + Math.sin(t * 18) * 0.3) +
            air * 1.5 +
            greeting);
        arm.rotation.x = -air * 0.5;
        leg.rotation.x = -air * (0.9 + side * 0.25);
        leg.position.y = 0.34 + air * 0.08;
      });
      flames.forEach((flame, i) => {
        const power = air * (0.8 + Math.sin(t * 40 + i * 2) * 0.2);
        flame.visible = power > 0.04;
        flame.scale.set(0.6 + power * 0.5, power * 1.3, 0.6 + power * 0.5);
      });
    },
  };
}
