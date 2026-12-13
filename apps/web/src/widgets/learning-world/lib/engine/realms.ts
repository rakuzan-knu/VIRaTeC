import * as THREE from 'three';
import { island, type Island } from './island';
import { HAZE, scenery } from './scenery';

export type Backdrop = (time: number, focus: THREE.Vector3) => void;

export interface Realm {
  name: string;
  haze: number;
  zenith: number;
  glow: number;
  path: number;
  stone: number;
  sides: number;
  fog: number;
  sun: number;
  drones: boolean;
  point: (i: number) => THREE.Vector3;
  plate: (color: number) => Island;
  build: (stage: THREE.Group) => Backdrop;
}

const at = (x: number, y: number, i: number) => new THREE.Vector3(x, y, -i * 8);

function seeded(seed: number) {
  let state = seed;
  return () => {
    state = (state * 16807) % 2147483647;
    return (state - 1) / 2147483646;
  };
}

const solid = (color: number, roughness = 0.55, metalness = 0.35, flat = true) =>
  new THREE.MeshStandardMaterial({ color, roughness, metalness, flatShading: flat });
const light = (color: number, opacity = 1) =>
  new THREE.MeshBasicMaterial({
    color,
    transparent: opacity < 1,
    opacity,
    depthWrite: opacity >= 1,
    side: THREE.DoubleSide,
  });

function mesh<G extends THREE.BufferGeometry, M extends THREE.Material>(
  parent: THREE.Object3D,
  geometry: G,
  material: M,
  x = 0,
  y = 0,
  z = 0,
) {
  const object = new THREE.Mesh(geometry, material);
  object.position.set(x, y, z);
  parent.add(object);
  return object;
}

function scatter(
  parent: THREE.Object3D,
  geometry: THREE.BufferGeometry,
  material: THREE.Material,
  count: number,
  place: (dummy: THREE.Object3D, i: number) => void,
) {
  const object = new THREE.InstancedMesh(geometry, material, count);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < count; i++) {
    dummy.position.set(0, 0, 0);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
    place(dummy, i);
    dummy.updateMatrix();
    object.setMatrixAt(i, dummy.matrix);
  }
  parent.add(object);
  return object;
}

const aside = (random: () => number, near: number, spread: number) =>
  (random() < 0.5 ? -1 : 1) * (near + random() * spread);
const depth = (random: () => number) => 14 - random() * 110;

interface Plate {
  sides: number;
  top: number;
  body: number;
  under: 'stack' | 'disc' | 'pier' | 'crystal' | 'terrace' | 'block' | 'console' | 'rock';
  turn?: number;
}

function platform(spec: Plate, color: number): Island {
  const group = new THREE.Group();
  const turn = spec.turn ?? 0;
  const body = solid(spec.body);
  const accent = light(color);
  const prism = (
    radiusTop: number,
    radiusBottom: number,
    height: number,
    y: number,
    material: THREE.Material,
    sides = spec.sides,
  ) => {
    const object = mesh(
      group,
      new THREE.CylinderGeometry(radiusTop, radiusBottom, height, sides),
      material,
      0,
      y,
    );
    object.rotation.y = turn;
    return object;
  };
  const edge = (radius: number, y: number, thickness = 0.025, sides = spec.sides) => {
    const object = mesh(group, new THREE.TorusGeometry(radius, thickness, 6, sides), accent, 0, y);
    object.rotation.set(-Math.PI / 2, 0, turn - Math.PI / 2);
    return object;
  };
  const top = mesh(
    group,
    new THREE.CylinderGeometry(2.35, 2.35, 0.2, spec.sides),
    new THREE.MeshStandardMaterial({ color: spec.top, roughness: 0.5, metalness: 0.3 }),
    0,
    -0.1,
  );
  top.rotation.y = turn;
  edge(2.33, 0.012);
  const inlay = edge(1.45, 0.012, 0.012);
  const spin: THREE.Object3D[] = [];
  const bob: THREE.Object3D[] = [];
  if (spec.under === 'stack') {
    [2.45, 2.3, 2.5, 2.2].forEach((radius, i) => {
      const slab = prism(
        radius,
        radius,
        0.16,
        -0.34 - i * 0.24,
        i % 2 ? solid(0xd9d2c2, 0.8, 0.05) : body,
      );
      slab.rotation.y = turn + (i - 1.5) * 0.09;
    });
    mesh(group, new THREE.BoxGeometry(0.22, 0.02, 1.5), accent, 1.1, -0.2, 2);
  }
  if (spec.under === 'disc') {
    prism(2.5, 2.2, 0.3, -0.4, body);
    prism(2.2, 0.5, 1.1, -1.1, solid(spec.top));
    const halo = mesh(
      group,
      new THREE.TorusGeometry(2.95, 0.018, 6, 96),
      light(color, 0.55),
      0,
      -0.45,
    );
    halo.rotation.x = -Math.PI / 2;
    for (let i = 0; i < 24; i++) {
      const angle = (i / 24) * Math.PI * 2;
      const tick = mesh(
        group,
        new THREE.BoxGeometry(0.05, 0.02, 0.34),
        accent,
        Math.sin(angle) * 1.9,
        0.015,
        Math.cos(angle) * 1.9,
      );
      tick.rotation.y = angle;
    }
  }
  if (spec.under === 'pier') {
    prism(2.5, 2.5, 0.2, -0.3, solid(0x1b2f4f, 0.8, 0.1));
    for (let i = 0; i < 9; i++) {
      const angle = (i / 9) * Math.PI * 2;
      mesh(
        group,
        new THREE.CylinderGeometry(0.12, 0.14, 2.6, 10),
        body,
        Math.sin(angle) * 2.1,
        -1.6,
        Math.cos(angle) * 2.1,
      );
      mesh(
        group,
        new THREE.SphereGeometry(0.075, 10, 8),
        accent,
        Math.sin(angle) * 2.35,
        0.08,
        Math.cos(angle) * 2.35,
      );
    }
    const ripple = mesh(
      group,
      new THREE.TorusGeometry(2.9, 0.012, 6, 96),
      light(color, 0.4),
      0,
      -1.9,
    );
    ripple.rotation.x = -Math.PI / 2;
    bob.push(ripple);
  }
  if (spec.under === 'crystal') {
    prism(2.45, 2, 0.35, -0.38, body);
    const spike = mesh(
      group,
      new THREE.ConeGeometry(1.9, 2.4, spec.sides),
      solid(spec.top, 0.2, 0.5),
      0,
      -1.75,
    );
    spike.rotation.x = Math.PI;
    for (let i = 0; i < 6; i++) {
      const angle = (i / 6) * Math.PI * 2 + 0.5;
      const shard = mesh(
        group,
        new THREE.OctahedronGeometry(0.16),
        accent,
        Math.sin(angle) * 2.8,
        -0.6,
        Math.cos(angle) * 2.8,
      );
      shard.scale.y = 2;
      bob.push(shard);
    }
  }
  if (spec.under === 'terrace') {
    [2.55, 2.85, 3.1].forEach((radius, i) => {
      const y = -0.34 - i * 0.26;
      prism(
        radius - 0.12,
        radius,
        0.22,
        y,
        solid([0x1f5a52, 0x17463f, 0x0f322f][i] ?? spec.body, 0.85, 0.05),
        11,
      ).rotation.y = i * 0.7;
      const contour = mesh(
        group,
        new THREE.TorusGeometry(radius - 0.1, 0.01, 4, 11),
        light(color, 0.6),
        0,
        y + 0.12,
      );
      contour.rotation.set(-Math.PI / 2, 0, i * 0.7);
    });
  }
  if (spec.under === 'block') {
    prism(2.45, 2.45, 0.5, -0.46, body);
    prism(1.9, 1.9, 0.4, -0.92, solid(spec.top));
    prism(1.3, 1.3, 0.4, -1.34, body);
    for (let i = -3; i <= 3; i++) {
      mesh(group, new THREE.BoxGeometry(0.012, 0.008, 3.1), light(color, 0.28), i * 0.45, 0.012);
      mesh(group, new THREE.BoxGeometry(3.1, 0.008, 0.012), light(color, 0.28), 0, 0.012, i * 0.45);
    }
  }
  if (spec.under === 'console') {
    prism(2.5, 1.7, 0.6, -0.5, body);
    prism(0.6, 0.9, 1.4, -1.5, solid(spec.top));
    for (let i = 0; i < spec.sides; i++) {
      const angle = (i / spec.sides) * Math.PI * 2 + turn + Math.PI / spec.sides;
      const panel = mesh(
        group,
        new THREE.BoxGeometry(0.9, 0.24, 0.04),
        light(color, 0.45),
        Math.sin(angle) * 2.06,
        -0.5,
        Math.cos(angle) * 2.06,
      );
      panel.rotation.y = angle;
    }
    const orbit = mesh(
      group,
      new THREE.TorusGeometry(2.9, 0.02, 6, 80, Math.PI * 1.3),
      accent,
      0,
      -0.5,
    );
    orbit.rotation.x = -Math.PI / 2;
    spin.push(orbit);
  }
  if (spec.under === 'rock') {
    prism(2.45, 2.7, 0.3, -0.34, solid(0xdfe6f2, 0.9, 0.05));
    prism(2.7, 1.9, 0.9, -0.94, body);
    const root = mesh(
      group,
      new THREE.ConeGeometry(1.9, 2.2, spec.sides),
      solid(spec.top, 0.95, 0.05),
      0,
      -2.5,
    );
    root.rotation.set(Math.PI, 0.4, 0);
    mesh(group, new THREE.CylinderGeometry(0.03, 0.03, 1.1, 6), solid(0xb9c8ee), 1.7, 0.55, -1.2);
    mesh(group, new THREE.PlaneGeometry(0.55, 0.32), accent, 1.98, 0.93, -1.2);
  }
  const motes = Array.from({ length: 5 }, () =>
    mesh(group, new THREE.SphereGeometry(0.035, 8, 6), accent),
  );
  const ring = mesh(group, new THREE.TorusGeometry(2.62, 0.016, 6, 72), accent, 0, 0.02);
  ring.rotation.x = Math.PI / 2;
  return {
    group,
    top: top as Island['top'],
    ring: ring as Island['ring'],
    animate: (time, active) => {
      motes.forEach((mote, i) => {
        const angle = time * (active ? 0.8 : 0.35) + (i / 5) * Math.PI * 2;
        mote.position.set(
          Math.cos(angle) * 2.75,
          -0.1 + Math.sin(time * 1.4 + i) * 0.3,
          Math.sin(angle) * 2.75,
        );
      });
      spin.forEach((o) => (o.rotation.z = time * 0.5));
      bob.forEach((o, i) => {
        if (spec.under === 'pier') o.scale.setScalar(1 + ((time * 0.3) % 1) * 0.18);
        else o.position.y = -0.6 + Math.sin(time * 1.2 + i) * 0.25;
      });
      inlay.rotation.z = time * 0.08;
    },
    finish: (done) => {
      accent.color.set(done);
      (top.material as THREE.MeshStandardMaterial).emissive.set(done).multiplyScalar(0.1);
    },
    reset: () => {
      accent.color.set(color);
      (top.material as THREE.MeshStandardMaterial).emissive.set(0x000000);
    },
  };
}

function library(stage: THREE.Group): Backdrop {
  const random = seeded(11);
  const tints = [0x2a2350, 0x3a2a44, 0x1f2c55, 0x35304f];
  tints.forEach((tint) =>
    scatter(stage, new THREE.BoxGeometry(1, 1, 1), solid(tint, 0.8, 0.1), 90, (d) => {
      const height = 4 + random() * 12;
      d.position.set(aside(random, 13, 30), -9 + height / 2, depth(random));
      d.scale.set(1.4 + random() * 1.6, height, 1 + random());
      d.rotation.y = random() * 0.3;
    }),
  );
  scatter(stage, new THREE.BoxGeometry(0.16, 0.9, 0.06), light(0xf2c879, 0.55), 260, (d) => {
    d.position.set(aside(random, 12.2, 26), -7 + random() * 11, depth(random));
  });
  const floor = mesh(
    stage,
    new THREE.PlaneGeometry(200, 220),
    solid(0x120d24, 0.9, 0.1),
    0,
    -9,
    -40,
  );
  floor.rotation.x = -Math.PI / 2;
  const pages = Array.from({ length: 46 }, (_, i) => {
    const page = mesh(
      stage,
      new THREE.PlaneGeometry(0.7, 0.95),
      light(i % 5 ? 0xe9e2d0 : 0xc9b6ff, 0.5),
      aside(random, 5, 12),
      random() * 9 - 2,
      depth(random),
    );
    return { page, y: page.position.y, speed: 0.3 + random() * 0.6 };
  });
  return (time) =>
    pages.forEach(({ page, y, speed }, i) => {
      page.position.y = y + Math.sin(time * speed + i) * 0.7;
      page.rotation.set(
        Math.sin(time * speed * 0.7 + i) * 0.5,
        time * speed * 0.4 + i,
        Math.cos(time * speed + i) * 0.25,
      );
    });
}

function orbit(stage: THREE.Group): Backdrop {
  const random = seeded(23);
  const tones = [0xffb86b, 0xff86b7, 0x6f8fe0, 0xb5fa67, 0xc792ff];
  const worlds = Array.from({ length: 6 }, (_, i) => {
    const group = new THREE.Group();
    group.position.set((i % 2 ? 1 : -1) * (16 + random() * 16), -3 + random() * 12, -10 - i * 17);
    const radius = 2 + random() * 3;
    mesh(
      group,
      new THREE.SphereGeometry(radius, 32, 24),
      solid(tones[i % 5] ?? 0xffffff, 0.75, 0.1, false),
    );
    let start = 0;
    [0.4, 0.25, 0.2, 0.15].forEach((share, k) => {
      const arc = mesh(
        group,
        new THREE.RingGeometry(
          radius * 1.35,
          radius * (1.55 + (k % 2) * 0.12),
          48,
          1,
          start,
          share * Math.PI * 2 - 0.05,
        ),
        light(tones[(i + k + 1) % 5] ?? 0xffffff, 0.45),
      );
      arc.rotation.x = -Math.PI / 2.4;
      start += share * Math.PI * 2;
    });
    stage.add(group);
    return group;
  });
  const rocks = scatter(
    stage,
    new THREE.DodecahedronGeometry(0.28),
    solid(0x3b3560, 0.9, 0.1),
    320,
    (d) => {
      d.position.set(aside(random, 9, 22), -8 + random() * 4, depth(random));
      d.rotation.set(random() * 3, random() * 3, 0);
      d.scale.setScalar(0.3 + random() * 1.4);
    },
  );
  const comets = Array.from({ length: 5 }, () => {
    const comet = new THREE.Group();
    mesh(comet, new THREE.SphereGeometry(0.12, 10, 8), light(0xfff2df));
    mesh(comet, new THREE.ConeGeometry(0.11, 2.6, 10), light(0xffb86b, 0.35), -1.35).rotation.z =
      Math.PI / 2;
    stage.add(comet);
    return comet;
  });
  return (time, focus) => {
    worlds.forEach((world, i) => (world.rotation.y = time * 0.06 * (i % 2 ? 1 : -1)));
    rocks.position.x = Math.sin(time * 0.1) * 0.6;
    comets.forEach((comet, i) => {
      const k = (time * 0.07 + i * 0.21) % 1;
      comet.position.set(-30 + k * 60, focus.y + 5 + i * 1.6 - k * 3, focus.z - 18 - i * 9);
      comet.rotation.z = -0.05;
    });
  };
}

function ocean(stage: THREE.Group): Backdrop {
  const random = seeded(37);
  const uniforms = { time: { value: 0 } };
  const water = new THREE.ShaderMaterial({
    uniforms,
    vertexShader: `uniform float time; varying vec3 w; varying float h;
void main(){
  vec4 p = modelMatrix * vec4(position,1.0);
  h = sin(p.x*0.35+time*1.1)*0.45 + sin(p.z*0.28+time*0.8)*0.55 + sin((p.x+p.z)*0.9+time*1.7)*0.12;
  p.y += h;
  w = p.xyz;
  gl_Position = projectionMatrix * viewMatrix * p;
}`,
    fragmentShader: `uniform float time; varying vec3 w; varying float h;
void main(){
  vec3 col = mix(vec3(0.002,0.016,0.038), vec3(0.008,0.075,0.12), smoothstep(-0.8,0.9,h));
  float lines = smoothstep(0.93,1.0,sin(w.z*1.3+sin(w.x*0.22+time*0.6)*3.2));
  col += vec3(0.02,0.24,0.34) * lines * 0.45;
  float fade = exp(-length(w.xz - cameraPosition.xz)*0.022);
  gl_FragColor = vec4(mix(vec3(0.004,0.022,0.044), col, fade),1.0);
}`,
  });
  const sea = mesh(stage, new THREE.PlaneGeometry(200, 220, 180, 200), water, 0, -5.4, -40);
  sea.rotation.x = -Math.PI / 2;
  const towers = Array.from({ length: 5 }, (_, i) => {
    const group = new THREE.Group();
    group.position.set((i % 2 ? 1 : -1) * (15 + random() * 10), -5, -12 - i * 19);
    mesh(group, new THREE.ConeGeometry(2.6, 2.4, 7), solid(0x14243f, 0.9, 0.05), 0, 0.4);
    mesh(
      group,
      new THREE.CylinderGeometry(0.45, 0.65, 4.6, 16),
      solid(0xd5def2, 0.6, 0.1, false),
      0,
      3.6,
    );
    mesh(group, new THREE.SphereGeometry(0.42, 16, 12), light(0x4fd8ff), 0, 6.2);
    const beam = mesh(
      group,
      new THREE.ConeGeometry(1.1, 12, 20, 1, true),
      light(0x4fd8ff, 0.07),
      0,
      6.2,
    );
    beam.geometry.translate(0, -6, 0);
    beam.rotation.z = Math.PI / 2;
    const pivot = new THREE.Group();
    pivot.position.y = 6.2;
    beam.position.set(0, 0, 0);
    pivot.add(beam);
    group.add(pivot);
    stage.add(group);
    return pivot;
  });
  const aurora = [0, 1, 2].map((i) => {
    const points = Array.from(
      { length: 60 },
      (_, k) => new THREE.Vector3(-70 + k * 2.4, 16 + i * 3 + Math.sin(k * 0.35 + i) * 2, -95),
    );
    const tube = mesh(
      stage,
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), 200, 0.12, 6),
      light([0x4fd8ff, 0xb5fa67, 0xc792ff][i] ?? 0x4fd8ff, 0.3),
    );
    return tube;
  });
  return (time) => {
    uniforms.time.value = time;
    towers.forEach((pivot, i) => (pivot.rotation.y = time * 0.5 + i));
    aurora.forEach((tube, i) => (tube.position.y = Math.sin(time * 0.3 + i * 2) * 1.2));
  };
}

function constellation(stage: THREE.Group): Backdrop {
  const random = seeded(41);
  const tones = [0xd69bff, 0x4fd8ff, 0xffffff];
  const clouds = Array.from({ length: 14 }, (_, c) => {
    const group = new THREE.Group();
    group.position.set(aside(random, 14, 24), -8 + random() * 20, depth(random));
    const points = Array.from(
      { length: 9 },
      (_, i) =>
        new THREE.Vector3(
          i * 0.9 - 3.6 + random(),
          i * 0.45 - 1.8 + (random() - 0.5) * 2.4,
          (random() - 0.5) * 2,
        ),
    );
    points.forEach((p) =>
      mesh(
        group,
        new THREE.OctahedronGeometry(0.12 + random() * 0.18),
        light(tones[c % 3] ?? 0xffffff, 0.9),
        p.x,
        p.y,
        p.z,
      ),
    );
    group.add(
      new THREE.Line(
        new THREE.BufferGeometry().setFromPoints(points),
        new THREE.LineBasicMaterial({
          color: tones[c % 3] ?? 0xffffff,
          transparent: true,
          opacity: 0.22,
        }),
      ),
    );
    stage.add(group);
    return group;
  });
  const shards = scatter(
    stage,
    new THREE.OctahedronGeometry(0.7),
    solid(0x3a2a6e, 0.25, 0.6),
    150,
    (d) => {
      d.position.set(aside(random, 10, 28), -13 + random() * 6, depth(random));
      d.scale.set(1, 1.6 + random() * 3, 1);
      d.rotation.set((random() - 0.5) * 0.7, random() * 3, (random() - 0.5) * 0.7);
    },
  );
  [30, 44, 62].forEach((radius, i) => {
    const loop = mesh(
      stage,
      new THREE.TorusGeometry(radius, 0.04, 6, 160),
      light(tones[i] ?? 0xffffff, 0.12),
      0,
      -6,
      -55,
    );
    loop.rotation.x = -Math.PI / 2;
  });
  return (time) => {
    clouds.forEach((cloud, i) => {
      cloud.rotation.y = Math.sin(time * 0.15 + i) * 0.5;
      cloud.scale.setScalar(1 + Math.sin(time * 0.8 + i * 2) * 0.03);
    });
    shards.position.y = Math.sin(time * 0.4) * 0.35;
  };
}

function archipelago(stage: THREE.Group): Backdrop {
  const random = seeded(53);
  const sea = mesh(
    stage,
    new THREE.PlaneGeometry(200, 220),
    solid(0x06222a, 0.35, 0.4, false),
    0,
    -7,
    -40,
  );
  sea.rotation.x = -Math.PI / 2;
  const greens = [0x0f3a36, 0x165048, 0x1f695c, 0x2a8471];
  const spots = Array.from({ length: 26 }, () => ({
    x: aside(random, 9, 30),
    z: depth(random),
    r: 2 + random() * 4.5,
    turn: random() * 3,
  }));
  greens.forEach((green, level) => {
    scatter(
      stage,
      new THREE.CylinderGeometry(0.93, 1, 0.55, 11),
      solid(green, 0.85, 0.05),
      spots.length,
      (d, i) => {
        const spot = spots[i];
        if (!spot) return;
        const radius = spot.r * (1 - level * 0.23);
        d.position.set(spot.x + level * 0.25, -6.8 + level * 0.55, spot.z);
        d.scale.set(radius, 1, radius * 0.8);
        d.rotation.y = spot.turn + level * 0.6;
      },
    );
    scatter(
      stage,
      new THREE.TorusGeometry(1, 0.008, 4, 11).rotateX(Math.PI / 2),
      light(0x5eead4, 0.3),
      spots.length,
      (d, i) => {
        const spot = spots[i];
        if (!spot) return;
        const radius = spot.r * (1.12 - level * 0.23);
        d.position.set(spot.x + level * 0.25, -6.6 + level * 0.55, spot.z);
        d.scale.set(radius, 1, radius * 0.8);
        d.rotation.y = spot.turn + level * 0.6;
      },
    );
  });
  const balloons = Array.from({ length: 7 }, (_, i) => {
    const group = new THREE.Group();
    const tone = [0x5eead4, 0xffb86b, 0xff86b7, 0x8ea6ff][i % 4] ?? 0x5eead4;
    const envelope = mesh(group, new THREE.SphereGeometry(0.75, 12, 10), solid(tone, 0.55, 0.1));
    envelope.scale.y = 1.2;
    mesh(group, new THREE.TorusGeometry(0.76, 0.02, 6, 40), light(0xffffff, 0.6)).rotation.x =
      Math.PI / 2;
    mesh(group, new THREE.BoxGeometry(0.34, 0.26, 0.34), solid(0x6b4a32, 0.9, 0), 0, -1.45);
    for (const side of [-1, 1])
      mesh(
        group,
        new THREE.CylinderGeometry(0.008, 0.008, 0.6, 4),
        light(0xcfd8ee, 0.5),
        side * 0.17,
        -1.05,
      ).rotation.z = side * 0.2;
    group.position.set(aside(random, 10, 12), 1 + random() * 8, -8 - i * 11);
    stage.add(group);
    return { group, y: group.position.y };
  });
  return (time) =>
    balloons.forEach(({ group, y }, i) => {
      group.position.y = y + Math.sin(time * 0.45 + i) * 0.8;
      group.rotation.y = time * 0.1 + i;
    });
}

function archive(stage: THREE.Group): Backdrop {
  const random = seeded(67);
  const floor = mesh(
    stage,
    new THREE.PlaneGeometry(200, 220),
    solid(0x17110a, 0.9, 0.1),
    0,
    -8,
    -40,
  );
  floor.rotation.x = -Math.PI / 2;
  const grid = new THREE.GridHelper(220, 88, 0xffd166, 0xffd166);
  grid.position.set(0, -7.95, -40);
  (grid.material as THREE.Material).opacity = 0.16;
  (grid.material as THREE.Material).transparent = true;
  stage.add(grid);
  const slots: [number, number, number][] = [];
  for (let column = -10; column <= 10; column++) {
    if (Math.abs(column) < 4) continue;
    for (let row = 0; row < 36; row++)
      slots.push([column * 3.6, 10 - row * 3.4, 1 + Math.floor(random() * random() * 7)]);
  }
  scatter(
    stage,
    new THREE.BoxGeometry(2, 1, 2),
    solid(0x2b2236, 0.6, 0.35),
    slots.length,
    (d, i) => {
      const [x, z, h] = slots[i] ?? [0, 0, 1];
      d.position.set(x, -8 + h * 0.7, z);
      d.scale.y = h * 1.4;
    },
  );
  scatter(
    stage,
    new THREE.BoxGeometry(2.02, 0.07, 2.02),
    light(0xffd166, 0.7),
    slots.length,
    (d, i) => {
      const [x, z, h] = slots[i] ?? [0, 0, 1];
      d.position.set(x, -8 + h * 1.4 + 0.02, z);
    },
  );
  const sun = mesh(stage, new THREE.CircleGeometry(13, 64), light(0xffc266, 0.28), 0, 5, -125);
  const cubes = Array.from({ length: 16 }, (_, i) => {
    const cube = mesh(
      stage,
      new THREE.BoxGeometry(0.55, 0.55, 0.55),
      solid(i % 3 ? 0x8a6a2a : 0xffd166, 0.35, 0.6),
      aside(random, 8, 12),
      random() * 8,
      depth(random),
    );
    return { cube, y: cube.position.y };
  });
  return (time) => {
    sun.scale.setScalar(1 + Math.sin(time * 0.4) * 0.03);
    cubes.forEach(({ cube, y }, i) => {
      cube.position.y = y + Math.sin(time * 0.7 + i) * 0.6;
      cube.rotation.set(time * 0.25 + i, time * 0.35, 0);
    });
  };
}

function control(stage: THREE.Group): Backdrop {
  const random = seeded(79);
  const tones = [0xff86b7, 0x4fd8ff, 0xb5fa67, 0xffd166];
  const screens = Array.from({ length: 22 }, (_, i) => {
    const group = new THREE.Group();
    const side = i % 2 ? 1 : -1;
    group.position.set(side * (14 + random() * 14), -5 + random() * 13, 4 - i * 4.6);
    group.rotation.y = -side * 0.55;
    const tone = tones[i % 4] ?? 0xffffff;
    mesh(group, new THREE.PlaneGeometry(5, 3), light(0x0c1634, 0.85));
    const frame = new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.PlaneGeometry(5, 3)),
      new THREE.LineBasicMaterial({ color: tone, transparent: true, opacity: 0.55 }),
    );
    group.add(frame);
    const bars: THREE.Mesh[] = [];
    if (i % 3 === 0)
      mesh(
        group,
        new THREE.RingGeometry(0.7, 1, 48, 1, 0, Math.PI * (0.6 + random())),
        light(tone, 0.6),
        0,
        0,
        0.02,
      );
    else
      for (let k = 0; k < 9; k++) {
        const height = 0.4 + random() * 1.8;
        const bar = mesh(
          group,
          new THREE.PlaneGeometry(0.26, height),
          light(tone, 0.5),
          -1.9 + k * 0.47,
          -1.25 + height / 2,
          0.02,
        );
        bars.push(bar);
      }
    stage.add(group);
    return { group, bars, y: group.position.y };
  });
  const floor = mesh(
    stage,
    new THREE.PlaneGeometry(200, 220),
    solid(0x0b0a1c, 0.4, 0.6, false),
    0,
    -9,
    -40,
  );
  floor.rotation.x = -Math.PI / 2;
  [5, 9, 14, 20, 27].forEach((radius, i) => {
    for (const z of [-8, -52]) {
      const loop = mesh(
        stage,
        new THREE.RingGeometry(radius, radius + 0.06, 96),
        light(tones[i % 4] ?? 0xffffff, 0.22),
        0,
        -8.9,
        z,
      );
      loop.rotation.x = -Math.PI / 2;
    }
  });
  return (time) =>
    screens.forEach(({ group, bars, y }, i) => {
      group.position.y = y + Math.sin(time * 0.5 + i) * 0.35;
      bars.forEach((bar, k) => (bar.scale.y = 0.75 + Math.sin(time * 0.9 + k * 0.8 + i) * 0.25));
    });
}

function summit(stage: THREE.Group): Backdrop {
  const random = seeded(97);
  const peaks = Array.from({ length: 70 }, () => ({
    x: aside(random, 15, 45),
    z: depth(random) - 8,
    h: 6 + random() * 15,
    r: 4 + random() * 7,
    turn: random() * 3,
  }));
  scatter(
    stage,
    new THREE.ConeGeometry(1, 1, 7),
    solid(0x2a2c4e, 0.95, 0.05),
    peaks.length,
    (d, i) => {
      const p = peaks[i];
      if (!p) return;
      d.position.set(p.x, -12 + p.h / 2, p.z);
      d.scale.set(p.r, p.h, p.r);
      d.rotation.y = p.turn;
    },
  );
  scatter(
    stage,
    new THREE.ConeGeometry(1.02, 1, 7),
    solid(0xf2e4e0, 0.85, 0.05),
    peaks.length,
    (d, i) => {
      const p = peaks[i];
      if (!p) return;
      d.position.set(p.x, -12 + p.h * 0.86, p.z);
      d.scale.set(p.r * 0.28, p.h * 0.28, p.r * 0.28);
      d.rotation.y = p.turn;
    },
  );
  const sun = mesh(stage, new THREE.CircleGeometry(10, 64), light(0xffd98a, 0.75), 0, 13, -130);
  const halo = mesh(stage, new THREE.CircleGeometry(17, 64), light(0xff9a6b, 0.16), 0, 13, -131);
  const clouds = Array.from({ length: 26 }, () => {
    const cloud = mesh(
      stage,
      new THREE.SphereGeometry(2.6, 12, 8),
      light(0xffd9d0, 0.1),
      aside(random, 6, 30),
      -7 + random() * 2,
      depth(random),
    );
    cloud.scale.set(2.4, 0.3, 1.2);
    return { cloud, x: cloud.position.x };
  });
  const birds = Array.from({ length: 9 }, () => {
    const bird = new THREE.Group();
    const wings = [-1, 1].map((side) => {
      const wing = mesh(
        bird,
        new THREE.PlaneGeometry(0.5, 0.09).translate(side * 0.25, 0, 0),
        light(0xfff0e2, 0.85),
      );
      return { wing, side };
    });
    stage.add(bird);
    return { bird, wings };
  });
  return (time, focus) => {
    sun.scale.setScalar(1 + Math.sin(time * 0.3) * 0.02);
    halo.scale.setScalar(1 + Math.sin(time * 0.5) * 0.05);
    clouds.forEach(({ cloud, x }, i) => (cloud.position.x = x + Math.sin(time * 0.08 + i) * 3));
    birds.forEach(({ bird, wings }, i) => {
      const k = (time * 0.025 + i * 0.013) % 1;
      bird.position.set(
        -28 + k * 56 + (i % 3),
        focus.y + 6 + (i % 4) * 0.5,
        focus.z - 30 - (i % 3) * 1.5,
      );
      wings.forEach(({ wing, side }) => (wing.rotation.z = side * Math.sin(time * 6 + i) * 0.5));
    });
  };
}

const sideways = (amount: number, step: number) => (i: number) => Math.sin(i * step) * amount;

function realm(spec: Omit<Realm, 'plate' | 'drones' | 'sides'> & { plate: Plate }): Realm {
  return {
    ...spec,
    sides: spec.plate.sides,
    drones: false,
    plate: (color) => platform(spec.plate, color),
  };
}

const wide = sideways(5.2, 1.57);

export const REALMS: Realm[] = [
  realm({
    name: 'The Library',
    haze: 0x1c1433,
    zenith: 0x05040f,
    glow: 0x6a4a9a,
    path: 0xc9b6ff,
    stone: 0x3a2e68,
    fog: 0.015,
    sun: 0xffe9c4,
    point: (i) => at(sideways(3.6, 1.3)(i), i * 0.45, i),
    plate: { sides: 4, top: 0x2b2452, body: 0x3f2f63, under: 'stack', turn: Math.PI / 4 },
    build: library,
  }),
  {
    name: 'Data City',
    haze: new THREE.Color(HAZE).getHex(),
    zenith: 0x01030f,
    glow: 0x2a2266,
    path: 0x03c5ea,
    stone: 0x1d4290,
    fog: 0.014,
    sun: 0xffffff,
    sides: 6,
    drones: true,
    point: (i) => at(Math.sin(i * 1.15) * 4.6, i * 0.85, i),
    plate: island,
    build: scenery,
  },
  realm({
    name: 'Orbit',
    haze: 0x190f2e,
    zenith: 0x020109,
    glow: 0x7a3a2a,
    path: 0xffb86b,
    stone: 0x4a2f55,
    fog: 0.008,
    sun: 0xffd9b0,
    point: (i) => at(wide(i), Math.sin(i * 0.9) * 1.6, i),
    plate: { sides: 40, top: 0x33234f, body: 0x241a3d, under: 'disc' },
    build: orbit,
  }),
  realm({
    name: 'Signal Sea',
    haze: 0x06233f,
    zenith: 0x01040c,
    glow: 0x0a5a66,
    path: 0x4fd8ff,
    stone: 0x164a6e,
    fog: 0.012,
    sun: 0xcfefff,
    point: (i) => at(sideways(3, 0.8)(i), Math.sin(i * 1.6) * 1.3, i),
    plate: { sides: 24, top: 0x12385a, body: 0x0d2540, under: 'pier' },
    build: ocean,
  }),
  realm({
    name: 'Constellation',
    haze: 0x140d35,
    zenith: 0x02010a,
    glow: 0x4a2a8a,
    path: 0xd69bff,
    stone: 0x3b2a75,
    fog: 0.008,
    sun: 0xe9d8ff,
    point: (i) =>
      at([0, -4.2, 2.6, -1.8, 4.6, 0.4, -3.4, 3][i % 8] ?? 0, i * 1.05 + (i % 2 ? 0.5 : 0), i),
    plate: { sides: 6, top: 0x2a1d5c, body: 0x1d1442, under: 'crystal' },
    build: constellation,
  }),
  realm({
    name: 'Atlas Islands',
    haze: 0x0b3238,
    zenith: 0x020a12,
    glow: 0x1d6a5a,
    path: 0x5eead4,
    stone: 0x1f5a52,
    fog: 0.012,
    sun: 0xfff1d6,
    point: (i) => at(sideways(5.6, 0.9)(i), i * 0.3, i),
    plate: { sides: 11, top: 0x14403c, body: 0x103230, under: 'terrace' },
    build: archipelago,
  }),
  realm({
    name: 'Grid Archive',
    haze: 0x241a14,
    zenith: 0x05040a,
    glow: 0x8a5a1a,
    path: 0xffd166,
    stone: 0x4d3a22,
    fog: 0.011,
    sun: 0xffe2a8,
    point: (i) => at([0, 3.8, 3.8, -3.8, -3.8, 0][i % 6] ?? 0, i * 0.7, i),
    plate: { sides: 4, top: 0x2e2536, body: 0x221b28, under: 'block', turn: Math.PI / 4 },
    build: archive,
  }),
  realm({
    name: 'Control Room',
    haze: 0x1a1030,
    zenith: 0x03020c,
    glow: 0x6a2250,
    path: 0xff86b7,
    stone: 0x4a2250,
    fog: 0.012,
    sun: 0xffe0ee,
    point: (i) => at(i % 2 ? 3 : -3, i * 0.55, i),
    plate: { sides: 8, top: 0x2b1b45, body: 0x1d1233, under: 'console', turn: Math.PI / 8 },
    build: control,
  }),
  realm({
    name: 'The Summit',
    haze: 0x4a2a46,
    zenith: 0x0b0a24,
    glow: 0xb8603a,
    path: 0xffe27a,
    stone: 0x4a4266,
    fog: 0.008,
    sun: 0xffd3a0,
    point: (i) => at(sideways(4.4, 1.4)(i), i * 1.55, i),
    plate: { sides: 7, top: 0x35335c, body: 0x2c2a4a, under: 'rock' },
    build: summit,
  }),
];
