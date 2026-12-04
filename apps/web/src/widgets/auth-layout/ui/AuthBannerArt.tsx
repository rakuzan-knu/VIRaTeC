import { useEffect, useRef } from 'react';
import { BRAND_COLORS } from '@/shared/config/brand';

interface Vec3 {
  x: number;
  y: number;
  z: number;
}

interface OrbitSpec {
  rx: number;
  ry: number;
  tiltX: number;
  tiltY: number;
  tiltZ: number;
  strokeWidth: number;
  baseAlpha: number;
  frontAlpha: number;
  dashed?: boolean;
}

type PlanetKind = 'ringed' | 'moon-host' | 'crystal' | 'orb';

interface PlanetSpec {
  orbitIndex: number;
  angle: number;
  speed: number;
  radius: number;
  color: string;
  secondaryColor: string;
  glowColor: string;
  trailLength: number;
  kind: PlanetKind;
}

interface Star {
  x: number;
  y: number;
  r: number;
  phase: number;
  speed: number;
  tint: string;
}

interface DustParticle {
  orbitIndex: number;
  angle: number;
  speed: number;
  radialOffset: number;
  verticalOffset: number;
  size: number;
  alpha: number;
  color: string;
}

interface ShootingComet {
  x: number;
  y: number;
  vx: number;
  vy: number;
  length: number;
  life: number;
  maxLife: number;
  color: string;
  width: number;
}

const DEG = Math.PI / 180;
const FOV = 900;

const ORBITS: OrbitSpec[] = [
  // Inner hero equatorial ring
  {
    rx: 158,
    ry: 158,
    tiltX: 70 * DEG,
    tiltY: -18 * DEG,
    tiltZ: -20 * DEG,
    strokeWidth: 2.2,
    baseAlpha: 0.16,
    frontAlpha: 0.78,
  },
  // Mid gyroscopic cross-plane ring
  {
    rx: 252,
    ry: 252,
    tiltX: 65 * DEG,
    tiltY: 24 * DEG,
    tiltZ: 15 * DEG,
    strokeWidth: 1.4,
    baseAlpha: 0.11,
    frontAlpha: 0.38,
  },
  // Outer wide constellation ring
  {
    rx: 365,
    ry: 365,
    tiltX: 74 * DEG,
    tiltY: -12 * DEG,
    tiltZ: -28 * DEG,
    strokeWidth: 1.1,
    baseAlpha: 0.08,
    frontAlpha: 0.24,
    dashed: true,
  },
];

const PLANETS: PlanetSpec[] = [
  // 1. Hero Ringed Lime World (Saturn-style)
  {
    orbitIndex: 0,
    angle: 0.35,
    speed: 0.56,
    radius: 11.5,
    color: BRAND_COLORS.lime,
    secondaryColor: '#4be89c',
    glowColor: 'rgba(181, 250, 103, 0.6)',
    trailLength: 1.25,
    kind: 'ringed',
  },
  // 2. Inner fast crystal diamond satellite
  {
    orbitIndex: 0,
    angle: Math.PI + 0.6,
    speed: 0.56,
    radius: 6.5,
    color: '#e8fdff',
    secondaryColor: BRAND_COLORS.cyan,
    glowColor: 'rgba(0, 179, 255, 0.55)',
    trailLength: 0.85,
    kind: 'crystal',
  },
  // 3. Mid Oceanic Cyan World with its own orbiting sub-moon
  {
    orbitIndex: 1,
    angle: 1.5,
    speed: -0.34,
    radius: 9,
    color: BRAND_COLORS.cyan,
    secondaryColor: '#0066cc',
    glowColor: 'rgba(0, 179, 255, 0.58)',
    trailLength: 1.05,
    kind: 'moon-host',
  },
  // 4. Mid luminous white-cyan orb
  {
    orbitIndex: 1,
    angle: 4.65,
    speed: -0.34,
    radius: 5,
    color: '#ffffff',
    secondaryColor: BRAND_COLORS.cyan,
    glowColor: 'rgba(255, 255, 255, 0.5)',
    trailLength: 0.7,
    kind: 'orb',
  },
  // 5. Outer lime world
  {
    orbitIndex: 2,
    angle: 2.2,
    speed: 0.21,
    radius: 7,
    color: BRAND_COLORS.lime,
    secondaryColor: '#29b885',
    glowColor: 'rgba(181, 250, 103, 0.48)',
    trailLength: 0.85,
    kind: 'orb',
  },
  // 6. Outer crystal probe
  {
    orbitIndex: 2,
    angle: 5.25,
    speed: 0.21,
    radius: 6.2,
    color: BRAND_COLORS.cyan,
    secondaryColor: '#ffffff',
    glowColor: 'rgba(0, 179, 255, 0.48)',
    trailLength: 0.8,
    kind: 'crystal',
  },
];

const STARS: Star[] = Array.from({ length: 58 }, (_, i) => {
  const seed = (i + 1) * 137.508;
  const tints = ['#ffffff', '#d4f6ff', '#e8ffd1'];
  return {
    x: Math.sin(seed * 1.3) * 0.5 + 0.5,
    y: Math.cos(seed * 2.1) * 0.5 + 0.5,
    r: 0.65 + (i % 3) * 0.48,
    phase: seed,
    speed: 0.8 + (i % 5) * 0.4,
    tint: tints[i % tints.length],
  };
});

// 72 volumetric stardust particles orbiting in the inner & mid rings
const DUST: DustParticle[] = Array.from({ length: 72 }, (_, i) => {
  const seed = (i + 1) * 91.73;
  const orbitIndex = i < 44 ? 0 : 1;
  return {
    orbitIndex,
    angle: (i / (orbitIndex === 0 ? 44 : 28)) * Math.PI * 2 + Math.sin(seed) * 0.2,
    speed: orbitIndex === 0 ? 0.22 + (i % 5) * 0.04 : -0.14 - (i % 4) * 0.03,
    radialOffset: Math.sin(seed * 2.3) * (orbitIndex === 0 ? 18 : 26),
    verticalOffset: Math.cos(seed * 3.1) * (orbitIndex === 0 ? 10 : 14),
    size: 0.8 + (i % 3) * 0.55,
    alpha: 0.22 + (i % 4) * 0.14,
    color: i % 3 === 0 ? BRAND_COLORS.lime : i % 2 === 0 ? BRAND_COLORS.cyan : '#ffffff',
  };
});

// 3D Octahedron vertices & edges for crystal satellites
const OCTA_VERTS: Vec3[] = [
  { x: 0, y: -1.4, z: 0 },
  { x: 1, y: 0, z: 0 },
  { x: 0, y: 0, z: 1 },
  { x: -1, y: 0, z: 0 },
  { x: 0, y: 0, z: -1 },
  { x: 0, y: 1.4, z: 0 },
];
const OCTA_EDGES: [number, number][] = [
  [0, 1],
  [0, 2],
  [0, 3],
  [0, 4],
  [5, 1],
  [5, 2],
  [5, 3],
  [5, 4],
  [1, 2],
  [2, 3],
  [3, 4],
  [4, 1],
];

function rotate3D(p: Vec3, ax: number, ay: number, az: number): Vec3 {
  const cx = Math.cos(ax);
  const sx = Math.sin(ax);
  const y1 = p.y * cx - p.z * sx;
  const z1 = p.y * sx + p.z * cx;

  const cy = Math.cos(ay);
  const sy = Math.sin(ay);
  const x2 = p.x * cy + z1 * sy;
  const z2 = -p.x * sy + z1 * cy;

  const cz = Math.cos(az);
  const sz = Math.sin(az);
  return {
    x: x2 * cz - y1 * sz,
    y: x2 * sz + y1 * cz,
    z: z2,
  };
}

function orbitPoint3D(
  orbit: OrbitSpec,
  angle: number,
  parallaxX: number,
  parallaxY: number,
  radialOffset = 0,
  verticalOffset = 0,
): Vec3 {
  const local: Vec3 = {
    x: Math.cos(angle) * (orbit.rx + radialOffset),
    y: Math.sin(angle) * (orbit.ry + radialOffset),
    z: verticalOffset,
  };
  const tilted = rotate3D(local, orbit.tiltX, orbit.tiltY, orbit.tiltZ);
  return rotate3D(tilted, parallaxY * 0.16, parallaxX * 0.2, 0);
}

function project(p: Vec3, cx: number, cy: number, scaleUnit: number) {
  const perspective = FOV / (FOV - p.z);
  return {
    x: cx + p.x * perspective * scaleUnit,
    y: cy + p.y * perspective * scaleUnit,
    z: p.z,
    scale: perspective * scaleUnit,
  };
}

function drawVEmblem(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  scale: number,
  floatY: number,
  energy: number,
  parallaxX: number,
  parallaxY: number,
  timeSec: number,
) {
  ctx.save();
  ctx.translate(cx, cy + floatY);
  ctx.scale(scale, scale);

  // Volumetric core aura reacting to hero planet proximity
  const aura = ctx.createRadialGradient(0, -24, 14, 0, -24, 165);
  aura.addColorStop(0, `rgba(0, 179, 255, ${(0.28 + energy * 0.16).toFixed(3)})`);
  aura.addColorStop(0.5, `rgba(181, 250, 103, ${(0.16 + energy * 0.12).toFixed(3)})`);
  aura.addColorStop(1, 'rgba(0, 179, 255, 0)');
  ctx.fillStyle = aura;
  ctx.beginPath();
  ctx.arc(0, -24, 165, 0, Math.PI * 2);
  ctx.fill();

  // 3D Extruded bevel layers (shifts subtly with parallax for true 3D thickness!)
  const depthX = -parallaxX * 5.5;
  const depthY = -parallaxY * 4.5 + 3.5;
  for (let layer = 5; layer >= 1; layer--) {
    const t = layer / 5;
    ctx.beginPath();
    ctx.moveTo(-58 + depthX * t, -118 + depthY * t);
    ctx.lineTo(0 + depthX * t, 32 + depthY * t);
    ctx.lineTo(58 + depthX * t, -118 + depthY * t);
    ctx.lineWidth = 36;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = `rgba(6, 46, 86, ${(0.45 - t * 0.25).toFixed(3)})`;
    ctx.stroke();
  }

  // Main luminous V gradient
  const vGrad = ctx.createLinearGradient(-64, -90, 64, 45);
  vGrad.addColorStop(0, BRAND_COLORS.cyan);
  vGrad.addColorStop(0.5, '#5be7c4');
  vGrad.addColorStop(1, BRAND_COLORS.lime);

  ctx.save();
  ctx.shadowColor = 'rgba(0, 179, 255, 0.5)';
  ctx.shadowBlur = 34;
  ctx.beginPath();
  ctx.moveTo(-58, -118);
  ctx.lineTo(0, 32);
  ctx.lineTo(58, -118);
  ctx.lineWidth = 36;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = vGrad;
  ctx.stroke();
  ctx.restore();

  // Traveling specular light-pulse along the V glass ridge
  const shimmerPos = ((timeSec * 0.35) % 1.8) - 0.4;
  const rimGrad = ctx.createLinearGradient(-65, -120 + shimmerPos * 160, 65, 40 + shimmerPos * 160);
  rimGrad.addColorStop(0, 'rgba(255, 255, 255, 0.08)');
  rimGrad.addColorStop(0.45, 'rgba(255, 255, 255, 0.72)');
  rimGrad.addColorStop(0.55, 'rgba(255, 255, 255, 0.72)');
  rimGrad.addColorStop(1, 'rgba(255, 255, 255, 0.08)');

  ctx.beginPath();
  ctx.moveTo(-56, -116);
  ctx.lineTo(0, 26);
  ctx.lineTo(56, -116);
  ctx.lineWidth = 4.5;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = rimGrad;
  ctx.stroke();

  ctx.restore();
}

export function AuthBannerArt() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let width = 0;
    let height = 0;
    let dpr = 1;
    let frameId = 0;
    let running = false;
    let startTime = performance.now();
    let lastTime = startTime;
    let nextCometIn = 1.4;
    const comets: ShootingComet[] = [];

    const pointer = { targetX: 0, targetY: 0, x: 0, y: 0 };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.round(width * dpr));
      canvas.height = Math.max(1, Math.round(height * dpr));
    };

    const spawnComet = () => {
      const fromTop = Math.random() > 0.35;
      const startX = fromTop ? width * (0.2 + Math.random() * 0.85) : width + 30;
      const startY = fromTop ? -20 : height * (0.08 + Math.random() * 0.45);
      const speed = 380 + Math.random() * 260;
      const angle = (132 + Math.random() * 22) * DEG;
      comets.push({
        x: startX,
        y: startY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        length: 95 + Math.random() * 90,
        life: 0,
        maxLife: 1.1 + Math.random() * 0.8,
        color: Math.random() > 0.4 ? BRAND_COLORS.cyan : BRAND_COLORS.lime,
        width: 1.4 + Math.random() * 1.1,
      });
    };

    const drawOrbitHalf = (
      orbit: OrbitSpec,
      front: boolean,
      cx: number,
      cy: number,
      scaleUnit: number,
    ) => {
      const steps = 96;
      ctx.save();
      ctx.lineWidth = orbit.strokeWidth * scaleUnit;
      if (orbit.dashed) ctx.setLineDash([2.5 * scaleUnit, 8 * scaleUnit]);

      let drawing = false;
      ctx.beginPath();
      for (let i = 0; i <= steps; i++) {
        const a = (i / steps) * Math.PI * 2;
        const p3 = orbitPoint3D(orbit, a, pointer.x, pointer.y);
        if (p3.z >= 0 === front) {
          const pt = project(p3, cx, cy, scaleUnit);
          if (!drawing) {
            ctx.moveTo(pt.x, pt.y);
            drawing = true;
          } else {
            ctx.lineTo(pt.x, pt.y);
          }
        } else {
          drawing = false;
        }
      }

      ctx.strokeStyle = `rgba(255, 255, 255, ${front ? orbit.frontAlpha : orbit.baseAlpha})`;
      ctx.stroke();
      ctx.restore();
    };

    const drawDustPass = (
      timeSec: number,
      front: boolean,
      cx: number,
      cy: number,
      scaleUnit: number,
    ) => {
      for (const d of DUST) {
        const p3 = orbitPoint3D(
          ORBITS[d.orbitIndex],
          d.angle + timeSec * d.speed,
          pointer.x,
          pointer.y,
          d.radialOffset,
          d.verticalOffset,
        );
        if (p3.z >= 0 !== front) continue;
        const pt = project(p3, cx, cy, scaleUnit);
        ctx.fillStyle = d.color;
        ctx.globalAlpha = d.alpha * (front ? 1 : 0.45);
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, d.size * pt.scale, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    };

    const drawCrystalModel = (
      ptX: number,
      ptY: number,
      r: number,
      color: string,
      timeSec: number,
    ) => {
      const verts = OCTA_VERTS.map((v) => {
        const rot = rotate3D(v, timeSec * 1.1, timeSec * 1.7, 0.35);
        return { x: ptX + rot.x * r * 1.15, y: ptY + rot.y * r * 1.15 };
      });
      ctx.save();
      ctx.strokeStyle = color;
      ctx.lineWidth = Math.max(1, r * 0.16);
      ctx.lineJoin = 'round';
      ctx.beginPath();
      for (const [a, b] of OCTA_EDGES) {
        ctx.moveTo(verts[a].x, verts[a].y);
        ctx.lineTo(verts[b].x, verts[b].y);
      }
      ctx.stroke();
      // Glowing core inside crystal
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(ptX, ptY, r * 0.35, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    };

    const drawPlanetAndTrail = (
      planet: PlanetSpec,
      timeSec: number,
      front: boolean,
      cx: number,
      cy: number,
      scaleUnit: number,
    ) => {
      const orbit = ORBITS[planet.orbitIndex];
      const headAngle = planet.angle + timeSec * planet.speed;
      const trailSteps = 26;
      const dir = planet.speed >= 0 ? -1 : 1;

      // Tapering plasma comet trail
      for (let i = 0; i < trailSteps; i++) {
        const t0 = i / trailSteps;
        const t1 = (i + 1) / trailSteps;
        const p0 = orbitPoint3D(
          orbit,
          headAngle + dir * t0 * planet.trailLength,
          pointer.x,
          pointer.y,
        );
        const p1 = orbitPoint3D(
          orbit,
          headAngle + dir * t1 * planet.trailLength,
          pointer.x,
          pointer.y,
        );
        if ((p0.z + p1.z) * 0.5 >= 0 !== front) continue;

        const pt0 = project(p0, cx, cy, scaleUnit);
        const pt1 = project(p1, cx, cy, scaleUnit);
        ctx.beginPath();
        ctx.moveTo(pt0.x, pt0.y);
        ctx.lineTo(pt1.x, pt1.y);
        ctx.strokeStyle = planet.color;
        ctx.globalAlpha = (1 - t0) * (1 - t0) * (front ? 0.88 : 0.35);
        ctx.lineWidth = Math.max(0.8, planet.radius * 0.4 * (1 - t0) * pt0.scale);
        ctx.lineCap = 'round';
        ctx.stroke();
      }
      ctx.globalAlpha = 1;

      const head3 = orbitPoint3D(orbit, headAngle, pointer.x, pointer.y);
      if (head3.z >= 0 !== front) return;

      const pt = project(head3, cx, cy, scaleUnit);
      const r = planet.radius * pt.scale;
      const depthAlpha = front ? 1 : Math.max(0.38, 0.72 + head3.z / 700);

      ctx.save();
      ctx.globalAlpha = depthAlpha;

      // Outer atmospheric bloom
      const halo = ctx.createRadialGradient(pt.x, pt.y, r * 0.2, pt.x, pt.y, r * 3.8);
      halo.addColorStop(0, planet.glowColor);
      halo.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, r * 3.8, 0, Math.PI * 2);
      ctx.fill();

      if (planet.kind === 'crystal') {
        drawCrystalModel(pt.x, pt.y, r, planet.color, timeSec);
        ctx.restore();
        return;
      }

      // Back half of Saturn ring (for ringed planet)
      if (planet.kind === 'ringed') {
        ctx.save();
        ctx.translate(pt.x, pt.y);
        ctx.rotate(-0.42);
        ctx.beginPath();
        ctx.ellipse(0, 0, r * 2.25, r * 0.62, 0, Math.PI, Math.PI * 2);
        ctx.strokeStyle = 'rgba(220, 255, 190, 0.5)';
        ctx.lineWidth = Math.max(1.2, r * 0.16);
        ctx.stroke();
        ctx.restore();
      }

      // 3D lit sphere (illuminated by the V core)
      const dx = cx - pt.x;
      const dy = cy - pt.y;
      const dist = Math.hypot(dx, dy) || 1;
      const litX = pt.x + (dx / dist) * r * 0.36;
      const litY = pt.y + (dy / dist) * r * 0.36;

      const sphereGrad = ctx.createRadialGradient(litX, litY, r * 0.1, pt.x, pt.y, r);
      sphereGrad.addColorStop(0, '#ffffff');
      sphereGrad.addColorStop(0.32, planet.color);
      sphereGrad.addColorStop(0.75, planet.secondaryColor);
      sphereGrad.addColorStop(1, 'rgba(8, 18, 36, 0.92)');

      ctx.fillStyle = sphereGrad;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, r, 0, Math.PI * 2);
      ctx.fill();

      // Subtle Fresnel atmospheric rim
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.32)';
      ctx.lineWidth = Math.max(0.7, r * 0.08);
      ctx.stroke();

      // Front half of Saturn ring (sweeps over the planet!)
      if (planet.kind === 'ringed') {
        ctx.save();
        ctx.translate(pt.x, pt.y);
        ctx.rotate(-0.42);
        ctx.beginPath();
        ctx.ellipse(0, 0, r * 2.25, r * 0.62, 0, 0, Math.PI);
        ctx.strokeStyle = 'rgba(230, 255, 200, 0.92)';
        ctx.lineWidth = Math.max(1.4, r * 0.18);
        ctx.stroke();
        ctx.restore();
      }

      // Orbiting sub-moon around moon-host planet
      if (planet.kind === 'moon-host') {
        const moonAngle = timeSec * 2.4;
        const mx = pt.x + Math.cos(moonAngle) * r * 2.15;
        const my = pt.y + Math.sin(moonAngle) * r * 0.85;
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(mx, my, Math.max(1.6, r * 0.24), 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    };

    const render = (now: number) => {
      if (width === 0 || height === 0) return;
      const deltaSec = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      const timeSec = reducedMotion.matches ? 0 : (now - startTime) / 1000;

      pointer.x += (pointer.targetX - pointer.x) * 0.06;
      pointer.y += (pointer.targetY - pointer.y) * 0.06;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      const cx = width * 0.65;
      const cy = height * 0.755;
      const scaleUnit = Math.min(width / 560, height / 760) * 0.96;

      // 1. Ambient volumetric nebula glow
      const driftX = Math.sin(timeSec * 0.25) * 20;
      const driftY = Math.cos(timeSec * 0.2) * 16;

      const cyanNebula = ctx.createRadialGradient(
        width * 0.14 + driftX,
        height * 0.92 + driftY,
        10,
        width * 0.14 + driftX,
        height * 0.92 + driftY,
        width * 0.75,
      );
      cyanNebula.addColorStop(0, 'rgba(0, 179, 255, 0.38)');
      cyanNebula.addColorStop(1, 'rgba(0, 179, 255, 0)');
      ctx.fillStyle = cyanNebula;
      ctx.fillRect(0, 0, width, height);

      const limeNebula = ctx.createRadialGradient(
        width * 0.92 - driftX,
        height * 0.62 - driftY,
        10,
        width * 0.92 - driftX,
        height * 0.62 - driftY,
        width * 0.58,
      );
      limeNebula.addColorStop(0, 'rgba(181, 250, 103, 0.25)');
      limeNebula.addColorStop(1, 'rgba(181, 250, 103, 0)');
      ctx.fillStyle = limeNebula;
      ctx.fillRect(0, 0, width, height);

      // 2. Twinkling deep-space starfield
      for (const star of STARS) {
        const twinkle = 0.14 + 0.3 * (0.5 + 0.5 * Math.sin(timeSec * star.speed + star.phase));
        ctx.fillStyle = star.tint;
        ctx.globalAlpha = twinkle;
        ctx.beginPath();
        ctx.arc(star.x * width, star.y * height, star.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // 3. Deep-space shooting comets in background
      if (!reducedMotion.matches) {
        nextCometIn -= deltaSec;
        if (nextCometIn <= 0) {
          spawnComet();
          nextCometIn = 2.2 + Math.random() * 2.8;
        }
        for (let i = comets.length - 1; i >= 0; i--) {
          const c = comets[i];
          c.life += deltaSec;
          c.x += c.vx * deltaSec;
          c.y += c.vy * deltaSec;
          if (c.life >= c.maxLife) {
            comets.splice(i, 1);
            continue;
          }
          const progress = c.life / c.maxLife;
          const fade = Math.sin(progress * Math.PI);
          const speed = Math.hypot(c.vx, c.vy) || 1;
          const tailX = c.x - (c.vx / speed) * c.length;
          const tailY = c.y - (c.vy / speed) * c.length;

          const grad = ctx.createLinearGradient(c.x, c.y, tailX, tailY);
          grad.addColorStop(0, `rgba(255, 255, 255, ${(0.95 * fade).toFixed(3)})`);
          grad.addColorStop(0.25, c.color);
          grad.addColorStop(1, 'rgba(0, 0, 0, 0)');

          ctx.save();
          ctx.globalAlpha = fade;
          ctx.strokeStyle = grad;
          ctx.lineWidth = c.width;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(c.x, c.y);
          ctx.lineTo(tailX, tailY);
          ctx.stroke();

          // Blazing comet head
          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.arc(c.x, c.y, c.width * 1.15, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }

      // 4. Dynamic constellation energy filaments between nearby planets
      const planetPositions = PLANETS.map((p) => {
        const p3 = orbitPoint3D(
          ORBITS[p.orbitIndex],
          p.angle + timeSec * p.speed,
          pointer.x,
          pointer.y,
        );
        return { p3, pt: project(p3, cx, cy, scaleUnit) };
      });
      for (let i = 0; i < planetPositions.length; i++) {
        for (let j = i + 1; j < planetPositions.length; j++) {
          const a = planetPositions[i];
          const b = planetPositions[j];
          const dist3D = Math.hypot(a.p3.x - b.p3.x, a.p3.y - b.p3.y, a.p3.z - b.p3.z);
          if (dist3D < 250) {
            const alpha = (1 - dist3D / 250) * 0.18;
            ctx.beginPath();
            ctx.moveTo(a.pt.x, a.pt.y);
            ctx.lineTo(b.pt.x, b.pt.y);
            ctx.strokeStyle = `rgba(180, 238, 255, ${alpha.toFixed(3)})`;
            ctx.lineWidth = 0.85;
            ctx.stroke();
          }
        }
      }

      // 5. BACK PASS (z < 0)
      for (const orbit of ORBITS) drawOrbitHalf(orbit, false, cx, cy, scaleUnit);
      drawDustPass(timeSec, false, cx, cy, scaleUnit);
      for (const planet of PLANETS) drawPlanetAndTrail(planet, timeSec, false, cx, cy, scaleUnit);

      // 6. CENTER PASS (z = 0): 3D Extruded V Emblem
      const heroPlanetZ = planetPositions[0]?.p3.z ?? 0;
      const energy = Math.max(0, heroPlanetZ / ORBITS[0].rx);
      const floatY = reducedMotion.matches ? 0 : Math.sin(timeSec * 1.15) * 6 * scaleUnit;
      drawVEmblem(ctx, cx, cy, scaleUnit, floatY, energy, pointer.x, pointer.y, timeSec);

      // 7. FRONT PASS (z >= 0)
      for (const orbit of ORBITS) drawOrbitHalf(orbit, true, cx, cy, scaleUnit);
      drawDustPass(timeSec, true, cx, cy, scaleUnit);
      for (const planet of PLANETS) drawPlanetAndTrail(planet, timeSec, true, cx, cy, scaleUnit);
    };

    const tick = (now: number) => {
      render(now);
      if (running && !reducedMotion.matches) {
        frameId = requestAnimationFrame(tick);
      }
    };

    const start = () => {
      if (running) return;
      running = true;
      lastTime = performance.now();
      frameId = requestAnimationFrame(tick);
    };

    const stop = () => {
      running = false;
      cancelAnimationFrame(frameId);
    };

    const handlePointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      pointer.targetX = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      pointer.targetY = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    };

    const handlePointerLeave = () => {
      pointer.targetX = 0;
      pointer.targetY = 0;
    };

    const handleVisibility = () => {
      if (document.hidden) stop();
      else start();
    };

    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    document.addEventListener('pointerleave', handlePointerLeave);
    document.addEventListener('visibilitychange', handleVisibility);

    if (reducedMotion.matches) {
      render(performance.now());
    } else {
      start();
    }

    return () => {
      stop();
      observer.disconnect();
      window.removeEventListener('pointermove', handlePointerMove);
      document.removeEventListener('pointerleave', handlePointerLeave);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 size-full"
    />
  );
}
