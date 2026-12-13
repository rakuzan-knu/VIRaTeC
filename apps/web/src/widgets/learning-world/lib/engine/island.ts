import * as THREE from 'three';

export interface Island {
  group: THREE.Group;
  top: THREE.Mesh<THREE.CylinderGeometry, THREE.MeshStandardMaterial>;
  ring: THREE.Mesh<THREE.TorusGeometry, THREE.MeshBasicMaterial>;
  animate: (time: number, active: boolean) => void;
  finish: (color: number) => void;
  reset: () => void;
}

const basic = (color: number, opacity = 1) =>
  new THREE.MeshBasicMaterial({
    color,
    transparent: opacity < 1,
    opacity,
    depthWrite: opacity >= 1,
  });

export function island(color: number): Island {
  const group = new THREE.Group();
  const stone = new THREE.MeshStandardMaterial({
    color: 0x122658,
    metalness: 0.6,
    roughness: 0.32,
    flatShading: true,
  });
  const plate = new THREE.MeshStandardMaterial({
    color: 0x24468c,
    metalness: 0.55,
    roughness: 0.32,
  });
  const deep = new THREE.MeshStandardMaterial({ color: 0x081535, metalness: 0.6, roughness: 0.4 });
  const accent = basic(color);
  const add = <G extends THREE.BufferGeometry, M extends THREE.Material>(
    geometry: G,
    material: M,
    x = 0,
    y = 0,
    z = 0,
  ) => {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(x, y, z);
    group.add(mesh);
    return mesh;
  };
  const around = (
    count: number,
    radius: number,
    make: (angle: number, x: number, z: number, i: number) => void,
    shift = 0,
  ) => {
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2 + shift;
      make(angle, Math.sin(angle) * radius, Math.cos(angle) * radius, i);
    }
  };
  const flat = <G extends THREE.BufferGeometry, M extends THREE.Material>(
    geometry: G,
    material: M,
    y: number,
  ) => {
    const mesh = add(geometry, material, 0, y, 0);
    mesh.rotation.x = -Math.PI / 2;
    return mesh;
  };

  const top = add(
    new THREE.CylinderGeometry(2.3, 2.5, 0.22, 8),
    new THREE.MeshStandardMaterial({ color: 0x1a3672, metalness: 0.45, roughness: 0.4 }),
    0,
    -0.11,
  );
  add(new THREE.CylinderGeometry(2.55, 2.55, 0.09, 8), plate, 0, -0.26);
  add(new THREE.CylinderGeometry(2.42, 2.1, 0.34, 8), deep, 0, -0.47);
  add(new THREE.CylinderGeometry(2.28, 1.9, 0.14, 8), stone, 0, -0.72);
  around(8, 2.19, (angle, x, z) => {
    const panel = add(new THREE.BoxGeometry(1.1, 0.19, 0.04), stone, x, -0.47, z);
    panel.rotation.y = angle;
    for (let k = -2; k <= 2; k++) {
      const slit = add(
        new THREE.BoxGeometry(0.07, 0.035, 0.02),
        basic(color, 0.85),
        x + Math.cos(angle) * k * 0.15 + Math.sin(angle) * 0.04,
        -0.47,
        z - Math.sin(angle) * k * 0.15 + Math.cos(angle) * 0.04,
      );
      slit.rotation.y = angle;
    }
  });
  around(16, 1.72, (angle, x, z, i) => {
    const slab = add(
      new THREE.BoxGeometry(0.5, 0.012, 0.52),
      i % 2 ? plate : top.material,
      x,
      0.004,
      z,
    );
    slab.rotation.y = angle;
  });
  around(
    8,
    1.25,
    (angle, x, z) => {
      const seam = add(
        new THREE.BoxGeometry(0.018, 0.008, 1.5),
        basic(color, 0.35),
        x * 1.22,
        0.014,
        z * 1.22,
      );
      seam.rotation.y = angle;
    },
    Math.PI / 8,
  );
  around(48, 1.98, (angle, x, z, i) => {
    const tick = add(
      new THREE.BoxGeometry(0.018, 0.006, i % 6 === 0 ? 0.16 : 0.07),
      basic(color, i % 6 === 0 ? 0.9 : 0.4),
      x,
      0.016,
      z,
    );
    tick.rotation.y = angle;
  });
  around(8, 2.06, (_angle, x, z) => {
    add(new THREE.CylinderGeometry(0.075, 0.085, 0.035, 12), deep, x, 0.02, z);
    add(new THREE.CylinderGeometry(0.035, 0.035, 0.042, 10), plate, x, 0.022, z);
  });

  const ring = flat(new THREE.TorusGeometry(2.1, 0.028, 8, 8), accent, 0.035);
  ring.rotation.x = Math.PI / 2;
  flat(new THREE.RingGeometry(0.75, 0.84, 48), basic(color, 0.65), 0.022);
  flat(new THREE.RingGeometry(0.52, 0.54, 48), basic(color, 0.45), 0.022);
  const dial = flat(
    new THREE.RingGeometry(0.9, 0.95, 48, 1, 0, Math.PI * 1.35),
    basic(color, 0.8),
    0.024,
  );
  const counter = flat(
    new THREE.RingGeometry(1.02, 1.04, 48, 1, 0, Math.PI * 0.7),
    basic(color, 0.6),
    0.024,
  );
  const scan = flat(new THREE.RingGeometry(0.96, 1, 64), basic(color, 0.5), 0.03);

  const lamps: THREE.Mesh[] = [];
  around(
    8,
    2.3,
    (angle, x, z) => {
      add(new THREE.CylinderGeometry(0.075, 0.1, 0.07, 12), plate, x, 0.03, z);
      add(new THREE.CylinderGeometry(0.034, 0.05, 0.3, 10), stone, x, 0.2, z);
      const cap = add(new THREE.TorusGeometry(0.05, 0.012, 6, 16), plate, x, 0.35, z);
      cap.rotation.x = Math.PI / 2;
      lamps.push(add(new THREE.OctahedronGeometry(0.07), accent, x, 0.41, z));
      const next = angle + Math.PI / 4;
      const toX = Math.sin(next) * 2.3;
      const toZ = Math.cos(next) * 2.3;
      const rail = add(
        new THREE.CylinderGeometry(0.009, 0.009, Math.hypot(toX - x, toZ - z), 6),
        basic(color, 0.35),
        (x + toX) / 2,
        0.27,
        (z + toZ) / 2,
      );
      rail.rotation.set(Math.PI / 2, 0, -Math.atan2(toX - x, toZ - z), 'ZXY');
    },
    Math.PI / 8,
  );

  const rock = add(new THREE.ConeGeometry(1.75, 2.3, 8), stone, 0, -1.94);
  rock.rotation.x = Math.PI;
  [
    [1.42, -1.2],
    [0.98, -1.82],
    [0.55, -2.4],
  ].forEach(([radius, y]) => {
    const band = add(
      new THREE.TorusGeometry((radius ?? 1) + 0.04, 0.05, 6, 8),
      plate,
      0,
      y ?? -1,
      0,
    );
    band.rotation.x = Math.PI / 2;
  });
  const flames: THREE.Mesh[] = [];
  around(
    4,
    1.75,
    (angle, x, z) => {
      const arm = add(new THREE.BoxGeometry(0.16, 0.12, 0.75), deep, x * 0.82, -0.86, z * 0.82);
      arm.rotation.y = angle;
      add(new THREE.CylinderGeometry(0.2, 0.25, 0.42, 16), plate, x, -0.95, z);
      add(new THREE.CylinderGeometry(0.17, 0.13, 0.14, 16), deep, x, -1.22, z);
      const lip = add(new THREE.TorusGeometry(0.14, 0.022, 8, 20), accent, x, -1.3, z);
      lip.rotation.x = Math.PI / 2;
      const flame = add(
        new THREE.ConeGeometry(0.12, 0.8, 14).rotateX(Math.PI).translate(0, -0.4, 0),
        basic(color, 0.5),
        x,
        -1.31,
        z,
      );
      flame.material.blending = THREE.AdditiveBlending;
      flames.push(flame);
    },
    Math.PI / 4,
  );
  const crystal = add(
    new THREE.OctahedronGeometry(0.32),
    new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 1.3 }),
    0,
    -3.55,
  );
  crystal.scale.y = 1.8;
  const orbit = add(new THREE.TorusGeometry(0.62, 0.014, 6, 48), accent, 0, -3.55);

  return {
    group,
    top,
    ring,
    animate: (time, active) => {
      dial.rotation.z = time * (active ? 0.9 : 0.25);
      counter.rotation.z = -time * (active ? 1.5 : 0.4);
      const wave = (time * 0.45) % 1;
      scan.visible = active;
      scan.scale.setScalar(0.75 + wave * 1.35);
      scan.material.opacity = 0.55 * (1 - wave);
      lamps.forEach((lamp, i) => {
        const chase = active ? Math.max(0, Math.sin(time * 4 - i * 0.785)) : 0;
        lamp.scale.setScalar(1 + chase * 0.8);
        lamp.rotation.y = time * 1.5 + i;
      });
      flames.forEach((flame, i) =>
        flame.scale.set(1, 0.8 + Math.abs(Math.sin(time * 9 + i * 1.7)) * 0.35, 1),
      );
      crystal.rotation.y = time * 0.8;
      orbit.rotation.set(Math.PI / 2 + Math.sin(time * 0.9) * 0.45, Math.cos(time * 0.9) * 0.45, 0);
    },
    finish: (done) => {
      top.material.color.set(0x2a6b48);
      accent.color.set(done);
    },
    reset: () => {
      top.material.color.set(0x1a3672);
      accent.color.set(color);
    },
  };
}
