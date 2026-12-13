import * as THREE from 'three';
import {
  add,
  ball,
  box,
  cyl,
  gear,
  glow,
  holo,
  lathe,
  lineMaterial,
  metal,
  plinth,
  ring,
  type Model,
} from './models';

type Maker = (color: number) => Model;

const PALE = 0xdfe8ff;

function base(color: number, radius = 0.72) {
  const group = new THREE.Group();
  plinth(group, radius, color);
  return group;
}

function line(
  parent: THREE.Object3D,
  points: [number, number, number][],
  color: number,
  opacity = 0.8,
) {
  const geometry = new THREE.BufferGeometry().setFromPoints(
    points.map(([x, y, z]) => new THREE.Vector3(x, y, z)),
  );
  const object = new THREE.Line(geometry, lineMaterial(color, opacity));
  parent.add(object);
  return object;
}

function hoop(parent: THREE.Object3D, radius: number, color: number, y: number, thickness = 0.01) {
  const object = add(parent, ring(radius, thickness), glow(color, 1.1), 0, y);
  object.rotation.x = Math.PI / 2;
  return object;
}

function float(parent: THREE.Object3D, y: number) {
  const node = new THREE.Group();
  node.position.y = y;
  parent.add(node);
  return node;
}

export const book: Maker = (color) => {
  const group = base(color);
  const top = float(group, 1.05);
  const pages: THREE.Group[] = [];
  for (const side of [-1, 1]) {
    const leaf = new THREE.Group();
    add(leaf, box(0.66, 0.05, 0.9), metal(0x2c4a86), side * 0.34, -0.03);
    add(
      leaf,
      box(0.6, 0.06, 0.82),
      new THREE.MeshStandardMaterial({ color: PALE, roughness: 0.6 }),
      side * 0.33,
      0.02,
    );
    for (let i = 0; i < 6; i++)
      add(
        leaf,
        box(0.42 - (i % 3) * 0.06, 0.006, 0.018),
        glow(color, 0.9),
        side * 0.33,
        0.056,
        -0.28 + i * 0.11,
      );
    leaf.rotation.z = side * 0.22;
    top.add(leaf);
  }
  for (let i = 0; i < 5; i++) {
    const page = new THREE.Group();
    add(page, new THREE.PlaneGeometry(0.34, 0.46), holo(color, 0.3));
    top.add(page);
    pages.push(page);
  }
  add(group, cyl(0.03, 0.05, 0.75), metal(0xb9c8ee), 0, 0.6);
  top.rotation.x = 0.45;
  return {
    group,
    animate: (t) => {
      top.position.y = 1.05 + Math.sin(t * 1.3) * 0.05;
      pages.forEach((page, i) => {
        const k = (t * 0.25 + i / pages.length) % 1;
        page.position.set(Math.sin(k * 7 + i) * 0.4, 0.15 + k * 1.1, -0.1);
        page.rotation.set(-0.4, k * 5 + i, Math.sin(t + i) * 0.2);
        page.scale.setScalar(1 - k * 0.6);
      });
    },
  };
};

export const lens: Maker = (color) => {
  const group = base(color);
  const head = float(group, 1.15);
  add(head, ring(0.46, 0.07), metal(0xb9c8ee, 0.2));
  add(head, ring(0.39, 0.012), glow(color, 1.3), 0, 0, 0.05);
  add(head, new THREE.CircleGeometry(0.4, 40), holo(color, 0.22));
  const handle = add(head, cyl(0.06, 0.08, 0.55), metal(0x2c4a86), 0.45, -0.47);
  handle.rotation.z = Math.PI / 4;
  const bars = [0.14, 0.3, 0.22, 0.42].map((h, i) =>
    add(
      group,
      box(0.1, h, 0.1),
      glow(i === 3 ? color : 0x6f8fe0, 0.8),
      -0.33 + i * 0.22,
      0.24 + h / 2,
      -0.15,
    ),
  );
  return {
    group,
    animate: (t) => {
      head.position.x = Math.sin(t * 0.8) * 0.28;
      head.rotation.y = Math.sin(t * 0.8) * 0.35;
      bars.forEach((bar, i) => (bar.scale.y = 1 + Math.sin(t * 2 + i) * 0.12));
    },
  };
};

export const scales: Maker = (color) => {
  const group = base(color);
  add(
    group,
    lathe([
      [0.16, 0.22],
      [0.07, 0.36],
      [0.045, 1.45],
      [0.09, 1.52],
      [0, 1.6],
    ]),
    metal(0xb9c8ee, 0.22),
  );
  const beam = float(group, 1.42);
  add(beam, box(1.3, 0.05, 0.06), metal(0x2c4a86));
  const pans = [-1, 1].map((side) => {
    const pan = new THREE.Group();
    pan.position.x = side * 0.62;
    for (const dx of [-0.18, 0.18])
      line(
        pan,
        [
          [0, 0, 0],
          [dx, -0.55, 0],
        ],
        PALE,
        0.5,
      );
    add(
      pan,
      lathe([
        [0, -0.6],
        [0.2, -0.58],
        [0.26, -0.52],
      ]),
      metal(0x39589c, 0.2),
    );
    add(
      pan,
      side < 0 ? ball(0.1) : box(0.17, 0.17, 0.17),
      glow(side < 0 ? color : PALE, 0.8),
      0,
      -0.46,
    );
    beam.add(pan);
    return pan;
  });
  return {
    group,
    animate: (t) => {
      beam.rotation.z = Math.sin(t * 0.9) * 0.16;
      pans.forEach((pan) => (pan.rotation.z = -beam.rotation.z));
    },
  };
};

export const quill: Maker = (color) => {
  const group = base(color);
  add(
    group,
    box(0.95, 0.05, 0.72),
    new THREE.MeshStandardMaterial({ color: PALE, roughness: 0.55 }),
    0,
    0.26,
  );
  const pen = new THREE.Group();
  group.add(pen);
  add(pen, cyl(0.035, 0.05, 0.85), metal(0xb9c8ee, 0.2), 0, 0.52);
  add(pen, new THREE.ConeGeometry(0.035, 0.12, 12), glow(color, 1.4), 0, 0.04).rotation.x = Math.PI;
  const feather = add(pen, new THREE.SphereGeometry(0.16, 20, 14), holo(color, 0.5), 0, 0.98);
  feather.scale.set(0.45, 1.8, 0.14);
  const inked = [0, 1, 2, 3].map((i) =>
    add(group, box(0.7, 0.008, 0.022), glow(color, 1), -0.35, 0.292, -0.22 + i * 0.14),
  );
  return {
    group,
    animate: (t) => {
      const k = (t * 0.45) % 4;
      const row = Math.floor(k);
      const along = k - row;
      pen.position.set(
        -0.35 + along * 0.7,
        0.3 + Math.abs(Math.sin(t * 9)) * 0.02,
        -0.22 + row * 0.14,
      );
      pen.rotation.set(-0.15, 0, -0.45 + Math.sin(t * 7) * 0.05);
      inked.forEach((stroke, i) => {
        const size = i < row ? 1 : i === row ? along : 0.001;
        stroke.scale.x = Math.max(0.001, size);
        stroke.position.x = -0.35 + size * 0.35;
      });
    },
  };
};

export const aiCore: Maker = (color) => {
  const group = base(color);
  const core = float(group, 1.15);
  add(core, box(0.56, 0.56, 0.56, 0.1), metal(0x12275a, 0.25));
  for (const side of [-1, 1]) {
    add(core, box(0.34, 0.34, 0.02), glow(color, 0.9), 0, 0, side * 0.29);
    add(core, box(0.02, 0.34, 0.34), glow(color, 0.9), side * 0.29);
  }
  for (let i = -2; i <= 2; i++) {
    for (const side of [-1, 1]) {
      add(core, box(0.035, 0.14, 0.035), metal(0xb9c8ee), i * 0.1, side * 0.34);
      add(core, box(0.14, 0.035, 0.035), metal(0xb9c8ee), side * 0.34, i * 0.1);
    }
  }
  const orbits = [0, 1].map((i) => add(core, ring(0.6 + i * 0.12, 0.008), glow(color, 1)));
  return {
    group,
    animate: (t) => {
      core.rotation.y = t * 0.5;
      core.position.y = 1.15 + Math.sin(t * 1.6) * 0.07;
      orbits.forEach((o, i) => o.rotation.set(t * (0.7 + i * 0.3), t * 0.4 * (i ? -1 : 1), 0));
    },
  };
};

export const hourglass: Maker = (color) => {
  const group = base(color);
  const glass = float(group, 1.02);
  add(
    glass,
    lathe([
      [0.04, 0],
      [0.34, 0.5],
      [0.34, 0.62],
    ]),
    holo(color, 0.2),
  );
  add(
    glass,
    lathe([
      [0.34, -0.62],
      [0.34, -0.5],
      [0.04, 0],
    ]),
    holo(color, 0.2),
  );
  for (const y of [-0.66, 0.66]) add(glass, cyl(0.42, 0.42, 0.08), metal(0xb9c8ee, 0.2), 0, y);
  for (const a of [0, 2.09, 4.18])
    add(glass, cyl(0.018, 0.018, 1.3), metal(0x39589c), Math.cos(a) * 0.38, 0, Math.sin(a) * 0.38);
  const top = add(glass, new THREE.ConeGeometry(0.24, 0.32, 24), glow(color, 0.8), 0, 0.22);
  top.rotation.x = Math.PI;
  const bottom = add(glass, new THREE.ConeGeometry(0.28, 0.3, 24), glow(color, 0.8), 0, -0.47);
  const grain = add(glass, cyl(0.008, 0.008, 0.5, 6), glow(color, 1.4), 0, -0.2);
  return {
    group,
    animate: (t) => {
      const k = (t * 0.12) % 1;
      top.scale.setScalar(1 - k * 0.85);
      bottom.scale.setScalar(0.2 + k * 0.8);
      grain.visible = k < 0.96;
    },
  };
};

export const pieForge: Maker = (color) => {
  const group = base(color);
  const disc = float(group, 1.2);
  const shares = [0.4, 0.24, 0.18, 0.14, 0.04];
  const tones = [color, 0xb5fa67, 0xffd166, 0xff86b7, 0xc792ff];
  let start = 0;
  const slices = shares.map((share, i) => {
    const angle = share * Math.PI * 2;
    const shape = new THREE.Shape();
    shape.moveTo(0, 0);
    shape.absarc(0, 0, 0.58, start, start + angle - 0.04, false);
    shape.lineTo(0, 0);
    const mesh = add(
      disc,
      new THREE.ExtrudeGeometry(shape, {
        depth: 0.14,
        bevelEnabled: true,
        bevelSize: 0.012,
        bevelThickness: 0.012,
        curveSegments: 32,
      }),
      metal(tones[i] ?? color, 0.28),
    );
    const middle = start + angle / 2;
    start += angle;
    return { mesh, x: Math.cos(middle), y: Math.sin(middle) };
  });
  add(group, cyl(0.04, 0.06, 0.6), metal(0xb9c8ee), 0, 0.5);
  return {
    group,
    animate: (t) => {
      disc.rotation.y = Math.sin(t * 0.5) * 0.7;
      slices.forEach((slice, i) => {
        const out = Math.max(0, Math.sin(t * 1.1 - i * 1.25)) * 0.09;
        slice.mesh.position.set(slice.x * out, slice.y * out, 0);
      });
    },
  };
};

export const planet: Maker = (color) => {
  const group = base(color);
  const world = float(group, 1.2);
  add(world, ball(0.34), metal(color, 0.45));
  add(
    world,
    new THREE.SphereGeometry(0.36, 14, 10),
    new THREE.MeshBasicMaterial({ color: PALE, wireframe: true, transparent: true, opacity: 0.16 }),
  );
  const belt = add(world, new THREE.TorusGeometry(0.58, 0.05, 2, 72), holo(color, 0.6));
  belt.rotation.x = Math.PI / 2.3;
  const moons = [0, 1, 2].map((i) =>
    add(world, ball(0.05 + i * 0.015), glow(i === 1 ? 0xb5fa67 : PALE, 0.9)),
  );
  return {
    group,
    animate: (t) => {
      world.rotation.y = t * 0.3;
      moons.forEach((moon, i) => {
        const a = t * (0.9 - i * 0.2) + i * 2.1;
        moon.position.set(
          Math.cos(a) * (0.55 + i * 0.1),
          Math.sin(a * 0.7) * 0.2,
          Math.sin(a) * (0.55 + i * 0.1),
        );
      });
    },
  };
};

export const lighthouse: Maker = (color) => {
  const group = base(color);
  add(
    group,
    lathe([
      [0.34, 0.22],
      [0.22, 1.35],
      [0.3, 1.38],
      [0.3, 1.44],
      [0, 1.44],
    ]),
    new THREE.MeshStandardMaterial({ color: PALE, roughness: 0.45, metalness: 0.2 }),
  );
  for (let i = 0; i < 3; i++)
    add(group, cyl(0.31 - i * 0.033, 0.325 - i * 0.033, 0.11), metal(0x22407a), 0, 0.46 + i * 0.32);
  add(group, cyl(0.18, 0.18, 0.24), holo(color, 0.5), 0, 1.57);
  add(group, new THREE.ConeGeometry(0.24, 0.22, 16), metal(0x22407a), 0, 1.8);
  const lamp = float(group, 1.57);
  add(lamp, ball(0.08), glow(color, 2));
  for (const side of [-1, 1]) {
    const beam = add(
      lamp,
      new THREE.ConeGeometry(0.28, 1.6, 20, 1, true),
      holo(color, 0.12),
      side * 0.85,
    );
    beam.rotation.z = side * (Math.PI / 2);
  }
  return { group, animate: (t) => (lamp.rotation.y = t * 1.1) };
};

export const wave: Maker = (color) => {
  const group = base(color);
  const bars = Array.from({ length: 11 }, (_, i) => {
    const bar = add(group, box(0.07, 0.1, 0.07), metal(0x2c4a86), -0.55 + i * 0.11);
    return { bar, tip: add(group, ball(0.05), glow(color, 1.2), -0.55 + i * 0.11) };
  });
  const points = bars.map(({ bar }) => new THREE.Vector3(bar.position.x, 1, 0));
  const geometry = new THREE.BufferGeometry().setFromPoints(points);
  group.add(new THREE.Line(geometry, lineMaterial(color, 0.9)));
  const attribute = geometry.attributes.position as THREE.BufferAttribute;
  return {
    group,
    animate: (t) => {
      bars.forEach(({ bar, tip }, i) => {
        const y = 0.85 + Math.sin(i * 0.65 - t * 1.8) * 0.3 + i * 0.035;
        bar.scale.y = (y - 0.22) / 0.1;
        bar.position.y = 0.22 + (y - 0.22) / 2;
        tip.position.y = y + 0.06;
        attribute.setY(i, y + 0.06);
      });
      attribute.needsUpdate = true;
    },
  };
};

export const crystals: Maker = (color) => {
  const group = base(color);
  const shards = (
    [
      [0, 0.34, 0, 1.3],
      [-0.34, 0.2, 0.12, 0.9],
      [0.33, 0.22, 0.05, 0.8],
      [0.08, 0.15, -0.34, 0.7],
    ] as const
  ).map(([x, r, z, h]) => {
    const material = new THREE.MeshStandardMaterial({
      color,
      emissive: color,
      emissiveIntensity: 0.25,
      metalness: 0.3,
      roughness: 0.15,
      flatShading: true,
      transparent: true,
      opacity: 0.88,
    });
    const mesh = add(group, new THREE.OctahedronGeometry(r * 0.6), material, x, 0.22 + h * 0.45, z);
    mesh.scale.y = (h / (r * 1.2)) * 0.9;
    return mesh;
  });
  const motes = Array.from({ length: 8 }, () => add(group, ball(0.022), glow(PALE, 1.2)));
  return {
    group,
    animate: (t) => {
      shards.forEach((s, i) => (s.rotation.y = t * 0.25 * (i % 2 ? -1 : 1)));
      motes.forEach((m, i) => {
        const a = t * 0.5 + i * 0.8;
        m.position.set(Math.cos(a) * 0.6, 0.45 + ((t * 0.2 + i / 8) % 1) * 1.1, Math.sin(a) * 0.6);
      });
    },
  };
};

export const orbs: Maker = (color) => {
  const group = base(color);
  line(
    group,
    [
      [-0.55, 0.3, 0],
      [0.55, 0.3, 0],
    ],
    PALE,
    0.6,
  );
  line(
    group,
    [
      [-0.55, 0.3, 0],
      [-0.55, 1.6, 0],
    ],
    PALE,
    0.6,
  );
  line(
    group,
    [
      [-0.5, 0.45, 0],
      [0.5, 1.45, 0],
    ],
    color,
  );
  const dots = Array.from({ length: 12 }, (_, i) => {
    const x = -0.45 + i * 0.082;
    const y = 0.5 + i * 0.08 + Math.sin(i * 2.7) * 0.13;
    return {
      mesh: add(group, ball(0.055), glow(i === 11 ? 0xff86b7 : color, 1), x, i === 11 ? 0.55 : y),
      y: i === 11 ? 0.55 : y,
    };
  });
  return {
    group,
    animate: (t) =>
      dots.forEach(({ mesh, y }, i) => {
        mesh.position.y = y + Math.sin(t * 1.5 + i) * 0.035;
        mesh.position.z = Math.sin(t + i * 0.7) * 0.08;
      }),
  };
};

export const globe: Maker = (color) => {
  const group = base(color);
  add(group, cyl(0.04, 0.1, 0.45), metal(0xb9c8ee), 0, 0.42);
  const sphere = float(group, 1.15);
  add(sphere, ball(0.48), metal(0x14306a, 0.4));
  add(
    sphere,
    new THREE.SphereGeometry(0.49, 16, 12),
    new THREE.MeshBasicMaterial({ color, wireframe: true, transparent: true, opacity: 0.3 }),
  );
  for (const [lat, lon] of [
    [0.9, 0.2],
    [0.85, 0.05],
    [0.91, 0.36],
    [0.72, -0.06],
    [1.04, 0.31],
    [0.75, 0.22],
  ] as const) {
    add(
      sphere,
      ball(0.028),
      glow(0xb5fa67, 1.6),
      Math.cos(lat) * Math.sin(lon) * 0.5,
      Math.sin(lat) * 0.5,
      Math.cos(lat) * Math.cos(lon) * 0.5,
    );
  }
  const orbit = add(group, ring(0.66, 0.008), glow(color, 0.9), 0, 1.15);
  return {
    group,
    animate: (t) => {
      sphere.rotation.y = Math.sin(t * 0.35) * 1.2;
      orbit.rotation.set(1.2, t * 0.4, 0.3);
    },
  };
};

export const pin: Maker = (color) => {
  const group = base(color);
  const marker = float(group, 0.95);
  add(marker, ball(0.3), metal(color, 0.3), 0, 0.4);
  add(marker, new THREE.ConeGeometry(0.25, 0.55, 28), metal(color, 0.3), 0, 0.04).rotation.x =
    Math.PI;
  for (const side of [-1, 1]) add(marker, ball(0.11), glow(PALE, 0.9), 0, 0.42, side * 0.22);
  const waves = [0, 1, 2].map(() => hoop(group, 0.3, color, 0.26));
  return {
    group,
    animate: (t) => {
      marker.position.y = 0.95 + Math.abs(Math.sin(t * 1.8)) * 0.18;
      marker.rotation.y = t * 0.8;
      waves.forEach((w, i) => w.scale.setScalar(0.4 + ((t * 0.5 + i / 3) % 1) * 2));
    },
  };
};

export const compass: Maker = (color) => {
  const group = base(color);
  const dial = float(group, 1.05);
  add(dial, cyl(0.56, 0.56, 0.1, 48), metal(0x12275a, 0.3));
  add(dial, ring(0.56, 0.035), metal(0xb9c8ee, 0.2), 0, 0.05).rotation.x = Math.PI / 2;
  for (let i = 0; i < 32; i++) {
    const a = (i / 32) * Math.PI * 2;
    add(
      dial,
      box(0.012, 0.01, i % 8 ? 0.05 : 0.11),
      glow(color, 1),
      Math.sin(a) * 0.45,
      0.056,
      Math.cos(a) * 0.45,
    ).rotation.y = a;
  }
  const needle = new THREE.Group();
  needle.position.y = 0.1;
  dial.add(needle);
  add(needle, new THREE.ConeGeometry(0.07, 0.36, 4), glow(0xff86b7, 0.9), 0, 0, -0.18).rotation.x =
    -Math.PI / 2;
  add(needle, new THREE.ConeGeometry(0.07, 0.36, 4), metal(PALE), 0, 0, 0.18).rotation.x =
    Math.PI / 2;
  add(group, cyl(0.04, 0.07, 0.7), metal(0xb9c8ee), 0, 0.57);
  dial.rotation.x = 0.55;
  return {
    group,
    animate: (t) => (needle.rotation.y = Math.sin(t * 0.7) * 1.4 + Math.sin(t * 5) * 0.05),
  };
};

export const monoliths: Maker = (color) => {
  const group = base(color);
  const cells: { mesh: THREE.Mesh; row: number; column: number }[] = [];
  for (let row = 0; row < 4; row++) {
    for (let column = 0; column < 4; column++) {
      const mesh = add(
        group,
        box(0.22, 0.17, 0.08),
        row ? metal(0x2c4a86) : glow(color, 0.9),
        -0.36 + column * 0.24,
        1.3 - row * 0.21,
      );
      cells.push({ mesh, row, column });
    }
  }
  add(group, box(1.08, 0.92, 0.03), holo(color, 0.12), 0, 0.99, -0.07);
  return {
    group,
    animate: (t) => {
      const hot = Math.floor(t * 1.6) % 12;
      cells.forEach(({ mesh, row, column }) => {
        const on = row > 0 && (row - 1) * 4 + column === hot;
        mesh.position.z += ((on ? 0.14 : 0) - mesh.position.z) * 0.15;
        mesh.scale.setScalar(on ? 1.12 : 1);
      });
    },
  };
};

export const abacus: Maker = (color) => {
  const group = base(color);
  for (const side of [-1, 1])
    add(group, box(0.08, 1.2, 0.1), metal(0xb9c8ee, 0.2), side * 0.56, 0.84);
  const rows = [0, 1, 2, 3].map((r) => {
    const y = 0.45 + r * 0.26;
    add(group, cyl(0.012, 0.012, 1.1, 8), metal(0x39589c), 0, y).rotation.z = Math.PI / 2;
    return [0, 1, 2, 3, 4].map((i) =>
      add(group, ball(0.07), metal(r % 2 ? color : PALE, 0.3), -0.4 + i * 0.13, y),
    );
  });
  return {
    group,
    animate: (t) =>
      rows.forEach((beads, r) =>
        beads.forEach((bead, i) => {
          const shift =
            Math.max(0, Math.min(1, Math.sin(t * 0.9 + r * 1.4) * 2)) * (i > r % 3 ? 0.27 : 0);
          bead.position.x = -0.42 + i * 0.135 + shift;
        }),
      ),
  };
};

export const gauge: Maker = (color) => {
  const group = base(color);
  const face = float(group, 1.05);
  add(face, new THREE.TorusGeometry(0.55, 0.055, 12, 64, Math.PI), metal(0x39589c, 0.25));
  add(
    face,
    new THREE.TorusGeometry(0.46, 0.012, 8, 64, Math.PI * 0.72),
    glow(color, 1.3),
    0,
    0,
    0.02,
  ).rotation.z = Math.PI * 0.28;
  add(
    face,
    new THREE.TorusGeometry(0.46, 0.012, 8, 24, Math.PI * 0.26),
    glow(0xff5470, 1.2),
    0,
    0,
    0.02,
  );
  for (let i = 0; i <= 10; i++) {
    const a = (i / 10) * Math.PI;
    add(
      face,
      box(0.012, 0.07, 0.012),
      glow(PALE, 0.7),
      Math.cos(a) * 0.36,
      Math.sin(a) * 0.36,
    ).rotation.z = a - Math.PI / 2;
  }
  const needle = new THREE.Group();
  face.add(needle);
  add(needle, box(0.42, 0.028, 0.02), glow(PALE, 1), 0.2, 0, 0.05);
  add(face, cyl(0.07, 0.07, 0.09), metal(0xb9c8ee), 0, 0, 0.05).rotation.x = Math.PI / 2;
  add(group, box(0.1, 0.8, 0.08), metal(0x2c4a86), 0, 0.62, -0.08);
  return {
    group,
    animate: (t) => (needle.rotation.z = 1.4 + Math.sin(t * 0.8) * 0.9 + Math.sin(t * 6) * 0.03),
  };
};

export const screens: Maker = (color) => {
  const group = base(color);
  const wall = float(group, 1.15);
  const panels = (
    [
      [-0.34, 0.24],
      [0.34, 0.24],
      [-0.34, -0.24],
      [0.34, -0.24],
    ] as const
  ).map(([x, y], k) => {
    const panel = new THREE.Group();
    panel.position.set(x, y, 0);
    add(panel, box(0.62, 0.42, 0.04), metal(0x0b1b44, 0.3));
    add(panel, box(0.54, 0.34, 0.005), holo(color, 0.14), 0, 0, 0.025);
    const bars = [0, 1, 2, 3].map((i) =>
      add(
        panel,
        box(0.07, 0.2, 0.012),
        glow(k % 2 ? 0xb5fa67 : color, 0.9),
        -0.17 + i * 0.115,
        -0.04,
        0.035,
      ),
    );
    wall.add(panel);
    return { panel, bars };
  });
  add(group, cyl(0.035, 0.06, 0.7), metal(0xb9c8ee), 0, 0.5, -0.08);
  return {
    group,
    animate: (t) =>
      panels.forEach(({ panel, bars }, k) => {
        panel.position.z = Math.sin(t + k * 1.6) * 0.06;
        bars.forEach(
          (bar, i) => (bar.scale.y = 0.4 + Math.abs(Math.sin(t * 0.8 + i * 0.9 + k)) * 0.8),
        );
      }),
  };
};

export const shield: Maker = (color) => {
  const group = base(color);
  const emblem = float(group, 1.15);
  const shape = new THREE.Shape();
  shape.moveTo(0, -0.6);
  shape.quadraticCurveTo(0.52, -0.3, 0.48, 0.42);
  shape.quadraticCurveTo(0.22, 0.42, 0, 0.56);
  shape.quadraticCurveTo(-0.22, 0.42, -0.48, 0.42);
  shape.quadraticCurveTo(-0.52, -0.3, 0, -0.6);
  add(
    emblem,
    new THREE.ExtrudeGeometry(shape, {
      depth: 0.1,
      bevelEnabled: true,
      bevelSize: 0.03,
      bevelThickness: 0.03,
    }),
    metal(0x4a6cc0, 0.25),
    0,
    0,
    -0.05,
  );
  const rim: [number, number, number][] = shape
    .getPoints(24)
    .map((p) => [p.x * 1.08, p.y * 1.08, 0]);
  line(emblem, rim, color, 1);
  hoop(emblem, 0.72, color, 0, 0.014).rotation.x = 0;
  for (const side of [-1, 1]) {
    line(
      emblem,
      [
        [-0.2, 0, side * 0.1],
        [-0.05, -0.16, side * 0.1],
        [0.24, 0.18, side * 0.1],
      ],
      color,
    );
    add(emblem, box(0.2, 0.07, 0.03), glow(color, 1.4), -0.12, -0.09, side * 0.09).rotation.z =
      -0.82;
    add(emblem, box(0.44, 0.07, 0.03), glow(color, 1.4), 0.09, 0, side * 0.09).rotation.z = 0.86;
  }
  const guard = hoop(group, 0.66, color, 0.6);
  return {
    group,
    animate: (t) => {
      emblem.rotation.y = Math.sin(t * 0.8) * 0.7;
      guard.position.y = 0.45 + ((t * 0.35) % 1) * 1.3;
    },
  };
};

export const podium: Maker = (color) => {
  const group = base(color);
  for (const [x, h] of [
    [-0.36, 0.34],
    [0, 0.55],
    [0.36, 0.22],
  ] as const) {
    add(group, box(0.34, h, 0.4), metal(0x22407a, 0.3), x, 0.22 + h / 2);
    add(group, box(0.35, 0.02, 0.41), glow(color, 1), x, 0.23 + h);
  }
  const cup = float(group, 1.15);
  add(
    cup,
    lathe([
      [0.02, -0.28],
      [0.12, -0.26],
      [0.04, -0.2],
      [0.04, -0.08],
      [0.2, 0.06],
      [0.24, 0.3],
      [0.22, 0.3],
    ]),
    metal(0xffd166, 0.18),
  );
  for (const side of [-1, 1])
    add(
      cup,
      new THREE.TorusGeometry(0.11, 0.02, 8, 24, Math.PI),
      metal(0xffd166, 0.18),
      side * 0.22,
      0.16,
    ).rotation.z = -side * (Math.PI / 2);
  const sparks = Array.from({ length: 7 }, () =>
    add(group, new THREE.OctahedronGeometry(0.035), glow(0xffd166, 1.4)),
  );
  return {
    group,
    animate: (t) => {
      cup.rotation.y = t * 0.9;
      sparks.forEach((s, i) => {
        const a = t * 0.6 + i * 0.9;
        s.position.set(Math.cos(a) * 0.5, 1.15 + Math.sin(a * 2 + i) * 0.3, Math.sin(a) * 0.5);
        s.rotation.y = t * 3;
      });
    },
  };
};

export const bulb: Maker = (color) => {
  const group = base(color);
  const lamp = float(group, 1.2);
  add(
    lamp,
    lathe([
      [0.12, -0.28],
      [0.15, -0.14],
      [0.36, 0.14],
      [0.34, 0.36],
      [0.2, 0.5],
      [0, 0.54],
    ]),
    holo(color, 0.3),
  );
  for (let i = 0; i < 3; i++)
    add(lamp, ring(0.125, 0.022), metal(0xb9c8ee), 0, -0.3 - i * 0.055).rotation.x = Math.PI / 2;
  const filament = add(
    lamp,
    new THREE.TorusKnotGeometry(0.09, 0.012, 64, 6, 2, 5),
    glow(color, 1.8),
    0,
    0.14,
  );
  const rays = Array.from({ length: 10 }, (_, i) => {
    const a = (i / 10) * Math.PI * 2;
    const ray = add(
      lamp,
      box(0.16, 0.018, 0.018),
      glow(color, 1.2),
      Math.cos(a) * 0.55,
      0.14 + Math.sin(a) * 0.55,
    );
    ray.rotation.z = a;
    return ray;
  });
  return {
    group,
    animate: (t) => {
      filament.rotation.y = t;
      rays.forEach((r, i) => (r.scale.x = 0.5 + Math.max(0, Math.sin(t * 2.4 - i * 0.6)) * 0.8));
    },
  };
};

export const pipeline: Maker = (color) => {
  const group = base(color);
  const wheels = (
    [
      [-0.3, 0.75, 0.24],
      [0.14, 1.02, 0.3],
      [0.42, 0.58, 0.18],
    ] as const
  ).map(([x, y, r]) => {
    const wheel = gear(r, Math.round(r * 40), metal(r > 0.25 ? color : 0xb9c8ee, 0.3));
    wheel.position.set(x, y, 0);
    group.add(wheel);
    return { wheel, r };
  });
  const track: [number, number, number][] = [
    [-0.6, 0.32, 0.2],
    [-0.2, 0.32, 0.2],
    [0, 1.5, 0.2],
    [0.55, 1.5, 0.2],
  ];
  line(group, track, color);
  const packets = [0, 1, 2, 3].map(() => add(group, box(0.08, 0.08, 0.08), glow(PALE, 1)));
  const curve = new THREE.CatmullRomCurve3(
    track.map(([x, y, z]) => new THREE.Vector3(x, y, z)),
    false,
    'catmullrom',
    0.05,
  );
  return {
    group,
    animate: (t) => {
      wheels.forEach(({ wheel, r }, i) => (wheel.rotation.z = (t * 0.3 * (i % 2 ? -1 : 1)) / r));
      packets.forEach((p, i) => {
        p.position.copy(curve.getPointAt((t * 0.22 + i / 4) % 1));
        p.rotation.set(t, t, 0);
      });
    },
  };
};

export const megaphone: Maker = (color) => {
  const group = base(color);
  const horn = float(group, 1.05);
  const cone = add(
    horn,
    lathe([
      [0.09, -0.34],
      [0.13, -0.1],
      [0.34, 0.34],
      [0.37, 0.36],
    ]),
    metal(color, 0.3),
  );
  cone.rotation.z = -Math.PI / 2;
  add(horn, cyl(0.1, 0.1, 0.16), metal(0xb9c8ee), -0.4).rotation.z = Math.PI / 2;
  add(horn, box(0.09, 0.3, 0.09), metal(0x2c4a86), -0.18, -0.24);
  const calls = [0, 1, 2].map(() => {
    const call = add(horn, ring(0.3, 0.012), glow(color, 1.2));
    call.rotation.y = Math.PI / 2;
    return call;
  });
  add(group, cyl(0.035, 0.07, 0.6), metal(0xb9c8ee), -0.18, 0.5);
  return {
    group,
    animate: (t) => {
      horn.rotation.z = 0.16 + Math.sin(t * 1.2) * 0.05;
      calls.forEach((call, i) => {
        const k = (t * 0.6 + i / 3) % 1;
        call.position.x = 0.42 + k * 0.5;
        call.scale.setScalar(0.6 + k);
        call.visible = k < 0.85;
      });
    },
  };
};
