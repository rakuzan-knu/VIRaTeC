import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { gsap } from 'gsap';
import type { Station } from './station';
import type { Island } from './island';
import { LANDMARKS, hero, type Animate } from './models';
import type { Backdrop, Realm } from './realms';
import { learningSound as sound } from '@/features/play-learning-stop';

const LIME = 0xb5fa67;
const CYAN = 0x03c5ea;
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

interface Tile {
  group: THREE.Group;
  base: Island;
  tag: THREE.Sprite;
  landmark: THREE.Group;
  animate: Animate;
  beam: THREE.Mesh<THREE.CylinderGeometry, THREE.MeshBasicMaterial>;
  done: boolean;
}

function routeOf(from: THREE.Vector3, to: THREE.Vector3, i: number) {
  const side = new THREE.Vector3(i % 2 ? -1.9 : 1.9, -0.1, 0);
  const curve = new THREE.CatmullRomCurve3([from, from.clone().lerp(to, 0.5).add(side), to]);
  const outside = Array.from({ length: 401 }, (_, k) => k / 400).filter((u) => {
    const at = curve.getPointAt(u);
    return (
      Math.hypot(at.x - from.x, at.z - from.z) > 2.8 && Math.hypot(at.x - to.x, at.z - to.z) > 2.8
    );
  });
  const first = outside[0] ?? 0.35;
  const last = outside[outside.length - 1] ?? 0.65;
  const length = curve.getLength() * (last - first);
  const count = Math.max(3, Math.round(length / 1.2) + 1);
  const stones = Array.from({ length: count }, (_, k) =>
    curve.getPointAt(first + ((last - first) * k) / (count - 1)),
  );
  return { curve, points: [from, ...stones, to] };
}

interface Stone {
  group: THREE.Group;
  top: THREE.MeshStandardMaterial;
  rim: THREE.MeshBasicMaterial;
  height: number;
}

function label(step: string, title: string, color: number) {
  const canvas = document.createElement('canvas');
  canvas.width = 768;
  canvas.height = 210;
  const g = canvas.getContext('2d');
  if (!g) return new THREE.Sprite();
  g.fillStyle = 'rgba(3,18,46,.82)';
  g.beginPath();
  g.roundRect(60, 24, 648, 162, 34);
  g.fill();
  g.strokeStyle = `#${color.toString(16).padStart(6, '0')}`;
  g.lineWidth = 4;
  g.stroke();
  g.textAlign = 'center';
  g.fillStyle = g.strokeStyle;
  g.font = '600 32px Instrument Sans, sans-serif';
  g.fillText(step.toUpperCase(), 384, 76);
  g.fillStyle = '#ffffff';
  g.font = '700 62px Instrument Sans, sans-serif';
  g.fillText(title, 384, 148);
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;
  const sprite = new THREE.Sprite(
    new THREE.SpriteMaterial({ map, transparent: true, depthWrite: false }),
  );
  sprite.scale.set(3.7, 1.01, 1);
  return sprite;
}

export class World {
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(46, 1, 0.1, 400);
  private composer: EffectComposer;
  private tiles: Tile[] = [];
  private bot = hero();
  private focus = new THREE.Vector3();
  private stage = new THREE.Group();
  private realm!: Realm;
  private stations: readonly Station[] = [];
  private scroll = 0;
  private touched = 0;
  private lockedUntil = 0;
  private mouse = new THREE.Vector2();
  private clock = new THREE.Clock();
  private drones: THREE.Group[] = [];
  private backdrop: Backdrop = () => {};
  private bursts: { points: THREE.Points; velocity: THREE.Vector3[]; life: number }[] = [];
  private ray = new THREE.Raycaster();
  private sky: THREE.ShaderMaterial | null = null;
  private stones: Stone[][] = [];
  private bloom = new UnrealBloomPass(new THREE.Vector2(1, 1), 0.36, 0.45, 0.86);
  private frames = 0;
  private spent = 0;
  private quality = 0;
  private ratio = Math.min(devicePixelRatio, 1.75);
  fps = 60;
  private view = { dive: 0, fly: 1 };
  private state = { cheer: 0, air: 0 };
  private paused = false;
  current = 0;
  busy = false;
  onPick: (i: number) => void = () => {};
  private readonly events = new AbortController();
  private calls: gsap.core.Tween[] = [];

  constructor(canvas: HTMLCanvasElement, realm: Realm, stations: readonly Station[]) {
    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      powerPreference: 'high-performance',
    });
    this.renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.scene.fog = new THREE.FogExp2(realm.haze, realm.fog);
    this.composer = new EffectComposer(this.renderer);
    this.composer.renderTarget1.samples = 4;
    this.composer.renderTarget2.samples = 4;
    this.composer.addPass(new RenderPass(this.scene, this.camera));
    this.composer.addPass(this.bloom);
    this.composer.addPass(new OutputPass());
    this.lights();
    this.buildSky();
    this.scene.add(this.bot.root);
    this.load(realm, stations);
    this.bind(canvas);
    addEventListener('resize', () => this.resize(), { signal: this.events.signal });
    this.resize();
    this.renderer.setAnimationLoop(() => this.tick());
  }

  private sunlight = new THREE.DirectionalLight(0xffffff, 2);

  dispose() {
    this.events.abort();
    this.renderer.setAnimationLoop(null);
    this.calls.forEach((call) => call.kill());
    gsap.killTweensOf([this.view, this.state, this.bot.body.rotation, this.bot.body.scale]);
    this.clear();
    this.composer.dispose();
    this.bloom.dispose();
    this.renderer.dispose();
  }

  private lights() {
    this.scene.add(new THREE.HemisphereLight(0x9fc8ff, 0x1a0b3a, 1.3));
    const sun = this.sunlight;
    sun.intensity = 2;
    sun.position.set(6, 12, 8);
    const rim = new THREE.DirectionalLight(0x9a6bff, 1.6);
    rim.position.set(-8, 4, -6);
    this.scene.add(sun, rim);
  }

  private buildSky() {
    this.sky = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      fog: false,
      uniforms: {
        haze: { value: new THREE.Color() },
        zenith: { value: new THREE.Color() },
        glow: { value: new THREE.Color() },
      },
      vertexShader:
        'varying vec3 p; void main(){ p = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
      fragmentShader: `uniform vec3 haze; uniform vec3 zenith; uniform vec3 glow; varying vec3 p;
void main(){
  float h = p.y;
  vec3 col = mix(haze, zenith, smoothstep(-0.02,0.55,h));
  col += glow * 0.42 * exp(-pow((h-0.06)*6.0,2.0)) * smoothstep(-0.08,0.04,h);
  col += glow * 0.22 * exp(-pow((h-0.02)*14.0,2.0)) * pow(max(-p.z,0.0),4.0);
  gl_FragColor = vec4(col,1.0);
}`,
    });
    this.scene.add(new THREE.Mesh(new THREE.SphereGeometry(180, 48, 32), this.sky));
  }

  private positionOf(i: number) {
    return this.realm.point(i);
  }

  private clear() {
    this.scene.remove(this.stage);
    this.stage.traverse((node) => {
      if (node instanceof THREE.Sprite) {
        node.material.map?.dispose();
        node.material.dispose();
        return;
      }
      if (
        node instanceof THREE.Mesh ||
        node instanceof THREE.Points ||
        node instanceof THREE.Line
      ) {
        node.geometry.dispose();
        const materials = Array.isArray(node.material) ? node.material : [node.material];
        materials.forEach((m: THREE.Material) => m.dispose());
      }
    });
    this.stage = new THREE.Group();
    this.tiles = [];
    this.stones = [];
    this.drones = [];
  }

  load(realm: Realm, stations: readonly Station[]) {
    this.clear();
    this.realm = realm;
    this.stations = stations;
    this.scroll = 0;
    this.lockedUntil = performance.now() + 900;
    this.scene.fog = new THREE.FogExp2(realm.haze, realm.fog);
    this.sunlight.color.set(realm.sun);
    const uniforms = this.sky?.uniforms;
    (uniforms?.haze?.value as THREE.Color | undefined)?.set(realm.haze);
    (uniforms?.zenith?.value as THREE.Color | undefined)?.set(realm.zenith);
    (uniforms?.glow?.value as THREE.Color | undefined)?.set(realm.glow);
    this.scene.add(this.stage);
    this.buildTiles();
    this.buildPath();
    this.backdrop = realm.build(this.stage);
    if (realm.drones) this.buildDrones();
    this.buildStars();
    this.jumpTo(0);
  }

  private buildTiles() {
    this.stations.forEach((station, i) => {
      const group = new THREE.Group();
      group.position.copy(this.positionOf(i));
      const base = this.realm.plate(station.color);
      const made = (station.landmark ?? LANDMARKS[i] ?? LANDMARKS[0])(station.color);
      made.group.position.set(i % 2 ? 1.55 : -1.55, 0, -0.75);
      made.group.scale.setScalar(0.96);
      const tag = label(`${i + 1} · ${station.step}`, station.title, station.color);
      tag.position.set(i % 2 ? -0.5 : 0.5, 3.6, -0.6);
      const beam = new THREE.Mesh(
        new THREE.CylinderGeometry(1.6, 2.2, 14, 32, 1, true),
        new THREE.MeshBasicMaterial({
          color: station.color,
          transparent: true,
          opacity: 0,
          side: THREE.DoubleSide,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        }),
      );
      beam.position.y = 7;
      group.add(base.group, made.group, tag, beam);
      group.userData.index = i;
      this.stage.add(group);
      this.tiles.push({
        group,
        base,
        tag,
        landmark: made.group,
        animate: made.animate,
        beam,
        done: false,
      });
    });
  }

  private buildPath() {
    const sides = Math.min(this.realm.sides, 24);
    const turn = sides === 4 ? Math.PI / 4 : Math.PI / 6;
    const slab = new THREE.CylinderGeometry(0.52, 0.44, 0.2, sides);
    const edge = new THREE.TorusGeometry(0.5, 0.035, 6, sides);
    const core = new THREE.CircleGeometry(0.16, sides);
    const tail = new THREE.ConeGeometry(0.3, 0.6, 6);
    const pin = new THREE.CylinderGeometry(0.028, 0.028, 0.02, 8);
    const dash = new THREE.BoxGeometry(0.12, 0.008, 0.02);
    for (let i = 0; i < this.stations.length - 1; i++) {
      const route = routeOf(this.positionOf(i), this.positionOf(i + 1), i);
      this.stones.push(
        route.points.slice(1, -1).map((at) => {
          const group = new THREE.Group();
          const top = new THREE.MeshStandardMaterial({
            color: this.realm.stone,
            emissive: new THREE.Color(this.realm.stone).multiplyScalar(0.45),
            emissiveIntensity: 0.6,
            metalness: 0.45,
            roughness: 0.35,
            flatShading: true,
          });
          const rim = new THREE.MeshBasicMaterial({ color: this.realm.path });
          const body = new THREE.Mesh(slab, top);
          body.position.y = -0.1;
          const ring = new THREE.Mesh(edge, rim);
          ring.rotation.set(Math.PI / 2, 0, turn);
          ring.position.y = 0.01;
          const dot = new THREE.Mesh(core, rim);
          dot.rotation.x = -Math.PI / 2;
          dot.position.y = 0.012;
          const root = new THREE.Mesh(tail, top);
          root.rotation.x = Math.PI;
          root.position.y = -0.5;
          group.add(body, ring, dot, root);
          const collar = new THREE.Mesh(edge, rim);
          collar.rotation.set(Math.PI / 2, 0, turn);
          collar.scale.setScalar(0.82);
          collar.position.y = -0.24;
          group.add(collar);
          for (let k = 0; k < 6; k++) {
            const angle = (k / 6) * Math.PI * 2;
            const stud = new THREE.Mesh(pin, rim);
            stud.position.set(Math.cos(angle) * 0.36, 0.014, Math.sin(angle) * 0.36);
            const tick = new THREE.Mesh(dash, rim);
            tick.position.set(
              Math.cos(angle + Math.PI / 6) * 0.26,
              0.012,
              Math.sin(angle + Math.PI / 6) * 0.26,
            );
            tick.rotation.y = -(angle + Math.PI / 6);
            group.add(stud, tick);
          }
          group.position.copy(at);
          this.stage.add(group);
          return { group, top, rim, height: at.y };
        }),
      );
      const rail = new THREE.Mesh(
        new THREE.TubeGeometry(route.curve, 80, 0.025, 6),
        new THREE.MeshBasicMaterial({
          color: this.realm.path,
          transparent: true,
          opacity: 0.28,
          depthWrite: false,
        }),
      );
      rail.position.y = -0.42;
      this.stage.add(rail);
    }
  }

  private buildStars() {
    const positions = new Float32Array(420 * 3);
    for (let i = 0; i < 420; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 140;
      positions[i * 3 + 1] = Math.random() * 55 + 8;
      positions[i * 3 + 2] = Math.random() * -130 + 20;
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    this.stage.add(
      new THREE.Points(
        geometry,
        new THREE.PointsMaterial({
          color: 0x8fb8e8,
          size: 0.06,
          transparent: true,
          opacity: 0.7,
          fog: false,
        }),
      ),
    );
  }

  private buildDrones() {
    const shell = new THREE.MeshStandardMaterial({
      color: 0xc9d8ff,
      metalness: 0.85,
      roughness: 0.22,
    });
    const glass = new THREE.MeshStandardMaterial({
      color: 0x07122e,
      metalness: 0.9,
      roughness: 0.08,
    });
    const body = new THREE.CapsuleGeometry(0.16, 0.6, 6, 16).rotateZ(Math.PI / 2);
    const cabin = new THREE.SphereGeometry(0.15, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2);
    const wing = new THREE.BoxGeometry(0.34, 0.035, 0.66);
    const pod = new THREE.CylinderGeometry(0.06, 0.08, 0.26, 12).rotateZ(Math.PI / 2);
    const lamp = new THREE.SphereGeometry(0.035, 10, 8);
    const streak = new THREE.CylinderGeometry(0.004, 0.035, 1.9, 8).rotateZ(-Math.PI / 2);
    const fin = new THREE.BoxGeometry(0.16, 0.16, 0.014);
    const hoop = new THREE.TorusGeometry(0.075, 0.012, 8, 20).rotateY(Math.PI / 2);
    const stripe = new THREE.BoxGeometry(0.5, 0.018, 0.006);
    const white = new THREE.MeshBasicMaterial({ color: 0xeaf6ff });
    for (let i = 0; i < 10; i++) {
      const tint = i % 2 ? LIME : CYAN;
      const glow = new THREE.MeshBasicMaterial({ color: tint });
      const trail = new THREE.MeshBasicMaterial({
        color: tint,
        transparent: true,
        opacity: 0.3,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });
      const drone = new THREE.Group();
      const hull = new THREE.Mesh(body, shell);
      hull.scale.set(1, 0.62, 1);
      const dome = new THREE.Mesh(cabin, glass);
      dome.scale.set(1.7, 0.85, 0.9);
      dome.position.set(0.08, 0.07, 0);
      const wings = new THREE.Mesh(wing, shell);
      wings.position.set(-0.14, -0.02, 0);
      drone.add(hull, dome, wings);
      const keel = new THREE.Mesh(fin, shell);
      keel.position.set(-0.36, 0.11, 0);
      keel.rotation.z = 0.6;
      const beacon = new THREE.Mesh(lamp, new THREE.MeshBasicMaterial({ color: 0xff5470 }));
      beacon.position.set(-0.4, 0.2, 0);
      beacon.name = 'beacon';
      drone.add(keel, beacon);
      for (const side of [-1, 1]) {
        const line = new THREE.Mesh(stripe, glow);
        line.position.set(0, 0, side * 0.158);
        const intake = new THREE.Mesh(hoop, glow);
        intake.position.set(-0.04, -0.02, side * 0.34);
        drone.add(line, intake);
      }
      for (const side of [-1, 1]) {
        const engine = new THREE.Mesh(pod, shell);
        engine.position.set(-0.18, -0.02, side * 0.34);
        const flame = new THREE.Mesh(lamp, glow);
        flame.position.set(-0.33, -0.02, side * 0.34);
        const head = new THREE.Mesh(lamp, white);
        head.position.set(0.45, 0, side * 0.07);
        const tail = new THREE.Mesh(streak, trail);
        tail.position.set(-1.3, -0.02, side * 0.34);
        drone.add(engine, flame, head, tail);
      }
      this.stage.add(drone);
      this.drones.push(drone);
    }
  }

  private bind(canvas: HTMLCanvasElement) {
    let lastY = 0;
    let moved = 0;
    const clamp = (v: number) =>
      Math.max(-this.current, Math.min(this.stations.length - 1 - this.current, v));
    const peek = (delta: number) => {
      if (performance.now() < this.lockedUntil) return;
      this.touched = performance.now();
      this.scroll = clamp(this.scroll + delta);
    };
    const signal = this.events.signal;
    canvas.addEventListener('wheel', (e) => peek(e.deltaY * 0.003), { passive: true, signal });
    canvas.addEventListener(
      'pointerdown',
      (e) => {
        lastY = e.clientY;
        moved = 0;
      },
      { signal },
    );
    canvas.addEventListener(
      'pointermove',
      (e) => {
        this.mouse.set((e.clientX / innerWidth) * 2 - 1, (e.clientY / innerHeight) * 2 - 1);
        canvas.style.cursor = this.pick(e) === null ? 'grab' : 'pointer';
        if (!e.buttons) return;
        moved += Math.abs(e.clientY - lastY);
        peek((e.clientY - lastY) * 0.012);
        lastY = e.clientY;
      },
      { signal },
    );
    canvas.addEventListener(
      'pointerup',
      (e) => {
        if (moved > 8) return;
        const hit = this.pick(e);
        if (hit !== null) this.onPick(hit);
      },
      { signal },
    );
  }

  private pick(e: PointerEvent) {
    this.ray.setFromCamera(
      new THREE.Vector2((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1),
      this.camera,
    );
    const hit = this.ray
      .intersectObjects(
        this.tiles.map((t) => t.group),
        true,
      )
      .find((h) => !(h.object instanceof THREE.Sprite) || h.object.material.opacity > 0.2);
    let node: THREE.Object3D | null = hit?.object ?? null;
    while (node && node.userData.index === undefined) node = node.parent;
    return node ? (node.userData.index as number) : null;
  }

  private resize() {
    this.camera.aspect = innerWidth / innerHeight;
    this.camera.fov = this.camera.aspect < 0.8 ? 68 : 46;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(innerWidth, innerHeight);
    this.composer.setSize(innerWidth, innerHeight);
  }

  intro() {
    if (reduced) return void (this.view.fly = 0);
    sound.whoosh();
    gsap.to(this.view, { fly: 0, duration: 3.2, ease: 'power3.inOut' });
  }

  dive(on: boolean) {
    if (on) sound.whoosh();
    gsap.to(this.view, {
      dive: on ? 1 : 0,
      duration: reduced ? 0.01 : 0.9,
      ease: 'power3.inOut',
      onStart: () => {
        this.paused = false;
      },
      onComplete: () => {
        this.paused = on;
      },
    });
  }

  jumpTo(index: number) {
    this.current = index;
    this.bot.root.position.copy(this.positionOf(index));
    this.focus.copy(this.positionOf(index));
  }

  async hopTo(target: number) {
    if (this.busy) return;
    this.busy = true;
    this.scroll = 0;
    const quick = Math.abs(target - this.current) > 2 ? 0.7 : 1;
    while (this.current !== target) {
      const direction = Math.sign(target - this.current);
      const next = this.current + direction;
      const segment = Math.min(this.current, next);
      const route = routeOf(this.positionOf(segment), this.positionOf(segment + 1), segment).points;
      if (direction < 0) route.reverse();
      for (let k = 1; k < route.length; k++) {
        const landing = k === route.length - 1;
        const stone = landing
          ? null
          : this.stones[segment][direction > 0 ? k - 1 : route.length - 2 - k];
        await this.leap(
          route[k - 1],
          route[k],
          (reduced ? 0.04 : landing ? 0.6 : 0.27) * quick,
          landing ? 2.2 : 0.95,
          landing,
        );
        if (stone) this.press(stone, k);
      }
      this.current = next;
      this.land(next);
    }
    this.busy = false;
  }

  private leap(
    from: THREE.Vector3,
    to: THREE.Vector3,
    duration: number,
    height: number,
    flip: boolean,
  ) {
    const { body, root } = this.bot;
    const state = { t: 0 };
    const heading = Math.atan2(to.x - from.x, to.z - from.z);
    body.rotation.y %= Math.PI * 2;
    const turn =
      body.rotation.y +
      Math.atan2(Math.sin(heading - body.rotation.y), Math.cos(heading - body.rotation.y));
    return new Promise<void>((resolve) => {
      gsap
        .timeline({ onComplete: resolve })
        .to(body.scale, { x: 1.2, y: 0.76, z: 1.2, duration: duration * 0.22 })
        .to(body.rotation, { y: turn, duration: duration * 0.22 }, '<')
        .to(body.scale, { x: 0.86, y: 1.2, z: 0.86, duration: duration * 0.18 })
        .to(this.state, { air: 1, duration: duration * 0.3 }, '<')
        .to(
          state,
          {
            t: 1,
            duration,
            ease: 'none',
            onUpdate: () => {
              root.position.lerpVectors(from, to, state.t);
              root.position.y += Math.sin(state.t * Math.PI) * height;
              body.rotation.x = flip
                ? state.t * Math.PI * 2
                : Math.sin(state.t * Math.PI * 2) * 0.18;
            },
          },
          '<',
        )
        .set(body.rotation, { x: 0 })
        .to(this.state, { air: 0, duration: duration * 0.14 })
        .to(body.scale, { x: 1.26, y: 0.7, z: 1.26, duration: duration * 0.14 })
        .to(body.scale, { x: 1, y: 1, z: 1, duration: duration * 0.2 });
    });
  }

  private press(stone: Stone, step: number) {
    sound.hop(step);
    stone.rim.color.set(LIME);
    stone.top.emissive.set(0x2c8a3a);
    gsap.fromTo(
      stone.group.position,
      { y: stone.height - 0.34 },
      { y: stone.height, duration: 0.8, ease: 'elastic.out(1, 0.35)', overwrite: true },
    );
    gsap.fromTo(
      stone.group.scale,
      { x: 1.35, z: 1.35 },
      { x: 1, z: 1, duration: 0.5, ease: 'power2.out' },
    );
    this.burst(stone.group.position, LIME, 14);
    this.ripple(stone.group.position);
  }

  private ripple(at: THREE.Vector3) {
    const wave = new THREE.Mesh(
      new THREE.RingGeometry(0.5, 0.56, 6),
      new THREE.MeshBasicMaterial({
        color: LIME,
        transparent: true,
        side: THREE.DoubleSide,
        depthWrite: false,
      }),
    );
    wave.rotation.set(-Math.PI / 2, 0, Math.PI / 6);
    wave.position.copy(at).y += 0.06;
    this.scene.add(wave);
    gsap.to(wave.scale, { x: 2.3, y: 2.3, duration: 0.6, ease: 'power2.out' });
    gsap.to(wave.material, {
      opacity: 0,
      duration: 0.6,
      onComplete: () => {
        this.scene.remove(wave);
        wave.geometry.dispose();
        wave.material.dispose();
      },
    });
  }

  private land(index: number) {
    const to = this.positionOf(index);
    this.bot.root.position.copy(to);
    sound.hop(index);
    const color = this.stations[index]?.color ?? LIME;
    this.burst(to, color, 90);
    this.shock(to, color);
    gsap.fromTo(
      this.tiles[index].group.position,
      { y: to.y - 0.5 },
      { y: to.y, duration: 0.9, ease: 'elastic.out(1, 0.3)' },
    );
    gsap.fromTo(
      this.tiles[index].landmark.scale,
      { x: 0.3, y: 0.3, z: 0.3 },
      { x: 0.96, y: 0.96, z: 0.96, duration: 0.9, ease: 'elastic.out(1, 0.45)' },
    );
    gsap.to(this.bot.body.rotation, { y: 0, duration: 0.45, delay: 0.1 });
  }

  private shock(at: THREE.Vector3, color: number) {
    const wave = new THREE.Mesh(
      new THREE.RingGeometry(0.9, 1.05, 64),
      new THREE.MeshBasicMaterial({
        color,
        transparent: true,
        side: THREE.DoubleSide,
        depthWrite: false,
      }),
    );
    wave.rotation.x = -Math.PI / 2;
    wave.position.copy(at).y += 0.1;
    this.scene.add(wave);
    gsap.to(wave.scale, { x: 5, y: 5, duration: 1, ease: 'power2.out' });
    gsap.to(wave.material, {
      opacity: 0,
      duration: 1,
      onComplete: () => void this.scene.remove(wave),
    });
  }

  complete(i: number, celebrate = true) {
    const tile = this.tiles[i];
    tile.done = true;
    this.stones[i]?.forEach((stone) => {
      stone.rim.color.set(LIME);
      stone.top.emissive.set(0x2c8a3a);
    });
    tile.base.finish(LIME);
    if (!celebrate) return;
    this.cheer();
    gsap
      .timeline()
      .to(tile.beam.material, { opacity: 0.18, duration: 0.3 })
      .to(tile.beam.material, { opacity: 0, duration: 1.8 });
    this.burst(this.positionOf(i), LIME, 160);
    this.shock(this.positionOf(i), LIME);
  }

  cheer() {
    gsap
      .timeline()
      .to(this.state, { cheer: 1, duration: 0.25 })
      .to(this.state, { cheer: 0, duration: 0.4, delay: 1.4 });
    gsap.to(this.bot.body.rotation, {
      y: '+=' + Math.PI * 2,
      duration: 0.9,
      ease: 'back.inOut(1.4)',
    });
  }

  celebrate() {
    this.cheer();
    for (let i = 0; i < 16; i++) {
      const call = gsap.delayedCall(i * 0.22, () => {
        const at = this.positionOf(this.current).add(
          new THREE.Vector3((Math.random() - 0.5) * 11, 2 + Math.random() * 5, -Math.random() * 5),
        );
        sound.hop(i % 7);
        this.burst(at, this.stations[i % this.stations.length]?.color ?? LIME, 180);
      });
      this.calls.push(call);
    }
  }

  private burst(at: THREE.Vector3, color: number, amount: number) {
    if (reduced) return;
    const positions = new Float32Array(amount * 3);
    const velocity: THREE.Vector3[] = [];
    for (let i = 0; i < amount; i++) {
      positions.set([at.x, at.y + 0.15, at.z], i * 3);
      const angle = Math.random() * Math.PI * 2;
      const power = 1 + Math.random() * 4;
      velocity.push(
        new THREE.Vector3(Math.cos(angle) * power, Math.random() * 6, Math.sin(angle) * power),
      );
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const points = new THREE.Points(
      geometry,
      new THREE.PointsMaterial({
        color,
        size: 0.12,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    );
    points.frustumCulled = false;
    this.scene.add(points);
    this.bursts.push({ points, velocity, life: 1 });
  }

  private govern(raw: number) {
    this.frames++;
    this.spent += raw;
    if (this.spent < 2) return;
    this.fps = Math.round(this.frames / this.spent);
    this.frames = 0;
    this.spent = 0;
    if (this.fps >= 42 || this.quality >= 3 || document.hidden) return;
    this.quality++;
    if (this.quality === 3) this.bloom.enabled = false;
    else {
      this.ratio = this.quality === 1 ? Math.min(this.ratio, 1.25) : 1;
      this.renderer.setPixelRatio(this.ratio);
      this.composer.setPixelRatio(this.ratio);
      this.resize();
    }
  }

  private tick() {
    const raw = this.clock.getDelta();
    const dt = Math.min(raw, 0.05);
    if (this.paused) return;
    if (raw < 0.5) this.govern(raw);
    const time = this.clock.elapsedTime;
    const narrow = innerWidth < 700;
    this.bot.animate(reduced ? 0 : time, this.state.cheer, this.state.air);
    if (!this.busy && this.state.cheer < 0.05) {
      this.bot.head.rotation.y = THREE.MathUtils.lerp(
        this.bot.head.rotation.y,
        this.mouse.x * 0.6,
        0.08,
      );
      this.bot.head.rotation.x = THREE.MathUtils.lerp(
        this.bot.head.rotation.x,
        this.mouse.y * 0.25,
        0.08,
      );
    }
    if (performance.now() - this.touched > 1400) this.scroll *= 0.93;
    const view = THREE.MathUtils.clamp(this.current + this.scroll, 0, this.stations.length - 1);
    this.tiles.forEach((tile, i) => {
      if (!reduced && tile.landmark.visible && Math.abs(i - view) < 4) tile.animate(time + i);
      if (!reduced) tile.base.animate(time + i, i === this.current);
      tile.base.ring.rotation.z = time * 0.15 * (i % 2 ? -1 : 1);
      tile.base.ring.scale.setScalar(i === this.current ? 1.03 + Math.sin(time * 3) * 0.03 : 1);
      const gap = tile.group.position.z - this.focus.z;
      const behind = gap > 2;
      tile.landmark.visible = gap < 5;
      const near = THREE.MathUtils.clamp(
        (this.camera.position.distanceTo(tile.group.position) - 8) / 4,
        0,
        1,
      );
      const ahead = Math.max(0, i - view);
      tile.tag.material.opacity = THREE.MathUtils.lerp(
        tile.tag.material.opacity,
        behind ? 0 : near * Math.max(0, 1 - ahead * 0.34),
        1 - Math.exp(-dt * 8),
      );
      tile.tag.visible = tile.tag.material.opacity > 0.12;
    });
    this.backdrop(reduced ? 0 : time, this.focus);
    this.drones.forEach((drone, i) => {
      const direction = i % 2 ? 1 : -1;
      const x = (((reduced ? 0 : time) * (2 + (i % 4)) + i * 17) % 80) - 40;
      drone.position.set(
        x * direction,
        this.focus.y + 3 + (i % 5) * 1.5 + Math.sin(time + i) * 0.3,
        this.focus.z - 16 - (i % 7) * 7,
      );
      drone.rotation.set(
        Math.sin(time * 0.8 + i) * 0.16,
        direction > 0 ? 0 : Math.PI,
        Math.cos(time + i) * 0.07,
      );
      const beacon = drone.getObjectByName('beacon');
      if (beacon) beacon.visible = (time * 1.4 + i * 0.37) % 1 < 0.18;
    });
    this.bursts = this.bursts.filter((burst) => {
      burst.life -= dt * 0.75;
      const attribute = burst.points.geometry.attributes.position as THREE.BufferAttribute;
      burst.velocity.forEach((v, i) => {
        v.y -= 7 * dt;
        attribute.setXYZ(
          i,
          attribute.getX(i) + v.x * dt,
          attribute.getY(i) + v.y * dt,
          attribute.getZ(i) + v.z * dt,
        );
      });
      attribute.needsUpdate = true;
      (burst.points.material as THREE.PointsMaterial).opacity = Math.max(0, burst.life);
      if (burst.life > 0) return true;
      this.scene.remove(burst.points);
      burst.points.geometry.dispose();
      return false;
    });
    const last = this.stations.length - 1;
    const along = THREE.MathUtils.clamp(
      this.busy ? -this.bot.root.position.z / 8 : this.current + this.scroll,
      0,
      last,
    );
    const low = Math.floor(along);
    const anchor = this.positionOf(low).lerp(this.positionOf(Math.min(last, low + 1)), along - low);
    if (this.busy) anchor.set(this.bot.root.position.x, anchor.y, this.bot.root.position.z);
    this.focus.lerp(anchor, 1 - Math.exp(-dt * (this.busy ? 7 : 4.5)));
    const { fly, dive } = this.view;
    const orbit = fly * 1.4;
    const distance = (narrow ? 12.5 : 10) + fly * 24 - dive * 6;
    const sway = reduced ? 0 : this.mouse.x * 0.9 + Math.sin(time * 0.3) * 0.25;
    this.camera.position.set(
      this.focus.x * 0.8 + Math.sin(orbit) * distance + sway,
      this.focus.y + (narrow ? 5.4 : 4.3) + fly * 12 - dive * 2.4 - this.mouse.y * 0.4,
      this.focus.z + Math.cos(orbit) * distance,
    );
    this.camera.lookAt(
      this.focus.x,
      this.focus.y + (narrow ? -0.5 : 0.45) + dive * 0.8,
      this.focus.z - 1.4,
    );
    this.composer.render();
  }
}
