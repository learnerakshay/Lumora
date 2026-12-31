// The WebGL half of the hero. Loaded only by dynamic import; React never re-renders per frame.
import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  DynamicDrawUsage,
  Group,
  NormalBlending,
  OrthographicCamera,
  PerspectiveCamera,
  Points,
  Scene,
  ShaderMaterial,
  WebGLRenderer,
} from 'three';
import { pointOnCurve, type Curve, type Point } from '../connectionPath';
import { createGalaxy, type Layer, type Tier } from './galaxyGeometry';
import { fragmentShader, vertexShader } from './galaxyShaders';

export interface StageLayout {
  width: number;
  height: number;
  core: Point;
  curves: Curve[];
}

export interface GalaxyScene {
  setLayout(layout: StageLayout): void;
  setActive(active: boolean[]): void;
  /** A packet down one stream; `flash` also lights the core as it arrives (a visitor's own choice). */
  pulse(index: number, delaySeconds?: number, flash?: boolean): void;
  setPointer(x: number, y: number): void;
  setRunning(running: boolean): void;
  dispose(releaseContext: boolean): void;
}

interface Options {
  tier: Tier;
  accents: readonly string[];
  onReady(): void;
  onFail(reason: string): void;
}

const FOV = 38;
const TURN_SECONDS = 60;
const START_ANGLE = 0.55;
const ROLL = 0.26; // major axis rises a little to the right
const PITCH = -0.46; // close to face-on, as in the approved prototype
const PACKETS = 4; // per stream; two show at rest
const TAIL = 8;
const PULSE_SECONDS = 0.72;
const FLASH_DELAY = 0.56; // as the packet reaches the core
const FLASH_SECONDS = 0.7;
const DPR_CAP: Record<Tier, number> = { full: 1.5, balanced: 1.25 };

const rgb = (hex: string) => [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16) / 255);
const clamp = (value: number, low: number, high: number) => Math.min(high, Math.max(low, value));
const smooth = (from: number, to: number, value: number) => {
  const t = clamp((value - from) / (to - from), 0, 1);
  return t * t * (3 - 2 * t);
};

function toGeometry(layer: Layer) {
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(layer.position, 3));
  geometry.setAttribute('color', new BufferAttribute(layer.color, 3));
  geometry.setAttribute('aSize', new BufferAttribute(layer.size, 1));
  geometry.setAttribute('aAlpha', new BufferAttribute(layer.alpha, 1));
  geometry.setAttribute('aPhase', new BufferAttribute(layer.phase, 1));
  return geometry;
}

export function createGalaxyScene(canvas: HTMLCanvasElement, { tier, accents, onReady, onFail }: Options): GalaxyScene {
  const renderer = new WebGLRenderer({
    canvas,
    alpha: true,
    antialias: false,
    depth: false,
    stencil: false,
    // Software rendering would stutter; those visitors get the still artwork instead.
    failIfMajorPerformanceCaveat: true,
  });
  renderer.autoClear = false;
  let broken = false;
  renderer.debug.onShaderError = () => {
    broken = true;
  };

  const gl = renderer.getContext();
  const maxPoint: number = gl.getParameter(gl.ALIASED_POINT_SIZE_RANGE)[1];
  let dpr = Math.min(window.devicePixelRatio || 1, DPR_CAP[tier]);

  const shared = { uTime: { value: 0 }, uDpr: { value: dpr }, uScale: { value: 1 }, uDistance: { value: 1 }, uMaxSize: { value: 64 } };
  const materials: ShaderMaterial[] = [];
  const lift = tier === 'balanced' ? 1.35 : 1; // fewer particles on phones, so each shines a bit more
  const geometries: BufferGeometry[] = [];

  const points = (
    geometry: BufferGeometry,
    look: { soft: number; drift?: number; wave?: number; twinkle?: number; fade?: number; flat?: boolean; additive: boolean },
  ) => {
    const material = new ShaderMaterial({
      vertexShader,
      fragmentShader,
      transparent: true,
      depthTest: false,
      depthWrite: false,
      premultipliedAlpha: true,
      blending: look.additive ? AdditiveBlending : NormalBlending,
      uniforms: {
        ...shared,
        ...(look.flat ? { uDistance: { value: 0 } } : {}),
        uSoft: { value: look.soft },
        uDrift: { value: look.drift ?? 0 },
        uWave: { value: look.wave ?? 0 },
        uTwinkle: { value: look.twinkle ?? 0 },
        uEdgeFade: { value: look.fade ?? 0 },
        uOpacity: { value: lift },
      },
    });
    materials.push(material);
    geometries.push(geometry);
    const object = new Points(geometry, material);
    object.frustumCulled = false;
    return object;
  };

  const galaxy = createGalaxy(tier);
  const dust = points(toGeometry(galaxy.dust), { soft: 1, drift: 0.012, wave: 0.16, fade: 1, additive: false });
  const stars = points(toGeometry(galaxy.stars), { soft: 0, drift: 0.008, wave: 0.28, twinkle: 0.1, fade: 1, additive: true });
  const field = points(toGeometry(galaxy.field), { soft: 0, twinkle: 0.35, fade: 1, additive: true });

  const scene = new Scene();
  const camera = new PerspectiveCamera(FOV, 1, 0.1, 100);
  const spin = new Group();
  const disc = new Group();
  const roll = new Group();
  dust.renderOrder = 1;
  stars.renderOrder = 2;
  spin.add(dust, stars);
  disc.rotation.x = PITCH;
  disc.add(spin);
  roll.rotation.z = ROLL;
  roll.add(disc);
  scene.add(field, roll);

  // Light packets live in a flat overlay measured in canvas pixels, on the same curves as the SVG.
  const paths = accents.length;
  const packetCount = paths * (PACKETS + 1) * TAIL; // +1 stream of slots per path for the one-shot pulse
  const packet: Layer = {
    count: packetCount,
    position: new Float32Array(packetCount * 3),
    color: new Float32Array(packetCount * 3),
    size: new Float32Array(packetCount),
    alpha: new Float32Array(packetCount),
    phase: new Float32Array(packetCount),
  };
  accents.forEach((accent, path) => {
    const tint = rgb(accent);
    for (let slot = 0; slot < (PACKETS + 1) * TAIL; slot += 1) {
      const head = slot % TAIL === 0 ? 0.62 : 0;
      packet.color.set(tint.map((channel) => channel + (1 - channel) * head), (path * (PACKETS + 1) * TAIL + slot) * 3);
    }
  });
  const packetGeometry = toGeometry(packet);
  ['position', 'aSize', 'aAlpha'].forEach((name) => (packetGeometry.getAttribute(name) as BufferAttribute).setUsage(DynamicDrawUsage));
  const overlay = new Scene();
  overlay.add(points(packetGeometry, { soft: 0, flat: true, additive: true }));

  // The core flash is one soft point per stream, drawn by the program that is already compiled. A DOM glow
  // over the canvas made the browser build new GPU shaders on the first press, which stalled it for ~0.6s.
  const flash: Layer = {
    count: paths,
    position: new Float32Array(paths * 3),
    color: new Float32Array(accents.flatMap(rgb)),
    size: new Float32Array(paths),
    alpha: new Float32Array(paths),
    phase: new Float32Array(paths),
  };
  const flashGeometry = toGeometry(flash);
  ['position', 'aSize', 'aAlpha'].forEach((name) => (flashGeometry.getAttribute(name) as BufferAttribute).setUsage(DynamicDrawUsage));
  const flashPoints = points(flashGeometry, { soft: 0.3, flat: true, additive: true });
  const flashMaxSize = { value: 64 };
  (flashPoints.material as ShaderMaterial).uniforms.uMaxSize = flashMaxSize; // it is larger than any star
  overlay.add(flashPoints);
  const flat = new OrthographicCamera(0, 1, 0, 1, -1, 1);

  let layout: StageLayout | null = null;
  let offset = { x: 0, y: 0 };
  let distance = 4;
  let time = 0;
  let running = false;
  let ready = false;
  let dead = false;
  let frameId = 0;
  let last = 0;
  let minInterval = 1000 / 60;
  const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
  let target = accents.map(() => false);
  const activity = accents.map(() => 0);
  const travelled = accents.map((_, index) => index * 0.27);
  const pulses = accents.map(() => Number.NEGATIVE_INFINITY);
  const flashes = accents.map(() => Number.NEGATIVE_INFINITY);

  const updatePackets = (dt: number) => {
    if (!layout) return;
    let at = 0;
    const write = (curve: Curve, t: number, size: number, alpha: number) => {
      const point = t >= 0 && t <= 1 ? pointOnCurve(curve, t) : curve[0];
      packet.position[at * 3] = point.x + offset.x;
      packet.position[at * 3 + 1] = point.y + offset.y;
      packet.size[at] = size;
      // Fade in off the card and out into the nucleus.
      packet.alpha[at] = t >= 0 && t <= 1 ? alpha * smooth(0, 0.08, t) * (1 - smooth(0.88, 1, t)) : 0;
      at += 1;
    };
    layout.curves.forEach((curve, path) => {
      const level = activity[path];
      travelled[path] += dt * (0.13 + level * 0.1);
      for (let index = 0; index < PACKETS; index += 1) {
        const t = (travelled[path] + index / PACKETS) % 1;
        const strength = index % 2 === 0 ? 0.9 + level * 0.1 : level;
        for (let tail = 0; tail < TAIL; tail += 1) {
          const fade = 1 - tail / TAIL;
          write(curve, t - tail * 0.011, tail === 0 ? 8 + level * 2.5 : 4.5 * fade + 2, strength * (tail === 0 ? 1 : fade * 0.6));
        }
      }
      const progress = (time - pulses[path]) / PULSE_SECONDS;
      const head = progress >= 0 && progress <= 1 ? smooth(0, 1, progress) * 0.97 : -1;
      for (let tail = 0; tail < TAIL; tail += 1) {
        const fade = 1 - tail / TAIL;
        write(curve, head < 0 ? -1 : head - tail * 0.028, tail === 0 ? 15 : 9 * fade + 2, fade);
      }
    });
    flashes.forEach((start, path) => {
      const t = (time - start) / FLASH_SECONDS;
      const on = t >= 0 && t <= 1;
      flash.position[path * 3] = layout!.core.x + offset.x;
      flash.position[path * 3 + 1] = layout!.core.y + offset.y;
      flash.size[path] = layout!.width * 0.2 * (0.6 + 0.75 * smooth(0, 1, t));
      flash.alpha[path] = on ? smooth(0, 0.35, t) * (1 - smooth(0.35, 1, t)) : 0;
    });
    [packetGeometry, flashGeometry].forEach((geometry) => {
      geometry.getAttribute('position').needsUpdate = true;
      geometry.getAttribute('aSize').needsUpdate = true;
      geometry.getAttribute('aAlpha').needsUpdate = true;
    });
  };

  const draw = (dt: number) => {
    if (dead || !layout) return;
    const ease = running ? 1 - Math.exp(-dt * 9) : 1;
    target.forEach((on, index) => {
      activity[index] += ((on ? 1 : 0) - activity[index]) * ease;
    });
    const follow = 1 - Math.exp(-dt * 3.5);
    pointer.x += (pointer.tx - pointer.x) * follow;
    pointer.y += (pointer.ty - pointer.y) * follow;
    shared.uTime.value = time;
    spin.rotation.z = START_ANGLE + (time * Math.PI * 2) / TURN_SECONDS;
    // Orbiting a camera that keeps looking at the origin leaves the nucleus, and so the
    // connector endpoints, exactly where they are.
    const yaw = pointer.x * 0.055;
    const pitch = -pointer.y * 0.045;
    camera.position.set(Math.sin(yaw) * Math.cos(pitch) * distance, Math.sin(pitch) * distance, Math.cos(yaw) * Math.cos(pitch) * distance);
    camera.lookAt(0, 0, 0);
    updatePackets(dt);

    renderer.clear();
    renderer.render(scene, camera);
    renderer.render(overlay, flat);

    if (broken) {
      dead = true;
      onFail('shader');
      return;
    }
    if (!ready) {
      ready = true;
      onReady();
    }
  };

  // Step quality down when frames stay slow, never back up, so it cannot oscillate.
  let level = 0;
  let warmup = 45;
  let total = 0;
  let samples = 0;
  const watch = (elapsed: number) => {
    if (elapsed > 250) return; // a stall from tab switching says nothing about the GPU
    if (warmup > 0) {
      warmup -= 1;
      return;
    }
    total += elapsed;
    samples += 1;
    if (samples < 60) return;
    const mean = total / samples;
    total = 0;
    samples = 0;
    if (mean <= (level < 2 ? 26 : 55)) return;
    level += 1;
    warmup = 45;
    if (level === 1) {
      [dust, stars, field].forEach((object) => object.geometry.setDrawRange(0, Math.ceil(object.geometry.getAttribute('position').count * 0.5)));
      dpr = Math.min(dpr, 1);
      if (layout) resize(layout);
    } else if (level === 2) {
      minInterval = 1000 / 30;
    } else {
      dead = true;
      onFail('slow');
    }
  };

  const loop = (now: number) => {
    if (!running || dead) return;
    frameId = requestAnimationFrame(loop);
    const elapsed = last ? now - last : minInterval;
    if (elapsed < minInterval - 3) return;
    last = now;
    const dt = Math.min(elapsed / 1000, 0.05);
    time += dt;
    watch(elapsed);
    draw(dt);
  };

  function resize(next: StageLayout) {
    const { width, height, core } = next;
    if (width < 1 || height < 1) return;
    // The canvas is centred on the core and overhangs the stage, so the halo is never cut square.
    const halfW = Math.max(core.x, width - core.x) * 1.1;
    const halfH = Math.max(core.y, height - core.y) * 1.08;
    const w = Math.round(halfW * 2);
    const h = Math.round(halfH * 2);
    offset = { x: w / 2 - core.x, y: h / 2 - core.y };
    renderer.setPixelRatio(dpr);
    renderer.setSize(w, h, false);
    canvas.style.left = `${core.x - w / 2}px`;
    canvas.style.top = `${core.y - h / 2}px`;
    canvas.style.width = `${w}px`;
    canvas.style.height = `${h}px`;

    const radius = Math.min(width * 0.41, height * 0.47);
    distance = h / 2 / (Math.tan((FOV * Math.PI) / 360) * radius);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    flat.right = w;
    flat.bottom = h;
    flat.updateProjectionMatrix();
    shared.uDpr.value = dpr;
    shared.uScale.value = clamp(radius / 255, 0.62, 1.15);
    shared.uDistance.value = distance;
    shared.uMaxSize.value = Math.min(maxPoint, 96 * dpr);
    flashMaxSize.value = Math.min(maxPoint, 300 * dpr);
  }

  return {
    setLayout(next) {
      layout = next;
      resize(next);
      draw(0); // resizing clears the canvas, so repaint in the same frame
    },
    setActive(active) {
      target = active;
      if (!running) draw(0);
    },
    pulse(index, delaySeconds = 0, flash = false) {
      if (!running) return;
      pulses[index] = time + delaySeconds;
      if (flash) flashes[index] = time + delaySeconds + FLASH_DELAY;
    },
    setPointer(x, y) {
      pointer.tx = x;
      pointer.ty = y;
    },
    setRunning(next) {
      if (dead || next === running) return;
      running = next;
      cancelAnimationFrame(frameId);
      last = 0;
      if (running) {
        warmup = Math.max(warmup, 20);
        frameId = requestAnimationFrame(loop);
      } else {
        draw(0);
      }
    },
    dispose(releaseContext) {
      dead = true;
      running = false;
      cancelAnimationFrame(frameId);
      geometries.forEach((geometry) => geometry.dispose());
      materials.forEach((material) => material.dispose());
      renderer.dispose();
      if (releaseContext) renderer.forceContextLoss();
    },
  };
}
