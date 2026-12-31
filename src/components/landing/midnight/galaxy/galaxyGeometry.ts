// Deterministic galaxy. Disc plane is x/y with radius 1; z is thickness. No three.js here.

export type Tier = 'full' | 'balanced';

export interface Layer {
  count: number;
  position: Float32Array;
  color: Float32Array;
  /** Diameter in CSS pixels at the disc plane, for a disc of about 255px radius. */
  size: Float32Array;
  alpha: Float32Array;
  phase: Float32Array;
}

export const COUNTS: Record<Tier, { dust: number; stars: number; field: number }> = {
  full: { dust: 3600, stars: 12200, field: 520 },
  balanced: { dust: 1700, stars: 4400, field: 240 },
};

const rgb = (hex: string) => [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16) / 255);

const WHITE = rgb('#f4fbff');
const WARM = rgb('#fff0d8'); // a little warmth at the very centre
const PALE = rgb('#cbe9ff');
const ICE = rgb('#8fd4ff');
const CYAN = rgb('#60bfff');
const BLUE = rgb('#4f86f0');
const INDIGO = rgb('#4a5fc4');
const VIOLET = rgb('#9a7bf0');
const LAVENDER = rgb('#c39bff');
const AQUA = rgb('#71e8df');
const CORAL = rgb('#f4aa90');
const ORCHID = rgb('#b97cf2');
const EMBER = rgb('#a8806a'); // muted warm dust between the arms

// Two bright arms and two fainter ones.
const ARMS = [0, Math.PI, Math.PI * 0.52, Math.PI * 1.5];
const armFor = (roll: number) => ARMS[roll < 0.41 ? 0 : roll < 0.82 ? 1 : roll < 0.91 ? 2 : 3];

function createRandom(seed: number) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function createLayer(count: number): Layer {
  return {
    count,
    position: new Float32Array(count * 3),
    color: new Float32Array(count * 3),
    size: new Float32Array(count),
    alpha: new Float32Array(count),
    phase: new Float32Array(count),
  };
}

export function createGalaxy(tier: Tier, seed = 11) {
  const random = createRandom(seed);
  const gauss = () => Math.sqrt(-2 * Math.log(1 - random())) * Math.cos(2 * Math.PI * random());
  const pick = (...choices: number[][]) => choices[Math.floor(random() * choices.length)];

  // Arms wind clockwise outwards, so a counter-clockwise spin makes them trail.
  const onArm = (arm: number, radius: number, spread: number) => {
    const angle = arm - 3.8 * Math.log(1 + 2.6 * radius) + 0.17 * Math.sin(radius * 11 + arm * 3) + 0.08 * Math.sin(radius * 27 + arm);
    // Arm width swells and pinches along its length.
    const width = spread * (1 + 0.65 * Math.sin(radius * 14 + arm * 2.3));
    return [radius * Math.cos(angle) + gauss() * width, radius * Math.sin(angle) + gauss() * width];
  };
  // Darker gaps along each arm, so it reads as clouds rather than a rope.
  const lane = (radius: number, arm: number) => 0.66 + 0.34 * Math.min(1, Math.max(0, 0.6 + Math.sin(radius * 21 + arm * 5)));

  // Knots strung evenly along each arm: close enough to read as one ridge, uneven enough to clump.
  const knots = ARMS.flatMap((arm, index) => {
    const perArm = index < 2 ? 40 : 11;
    return Array.from({ length: perArm }, (_, step) => {
      const radius = 0.13 + ((step + random() * 0.8) / perArm) * (index < 2 ? 0.86 : 0.74);
      const [x, y] = onArm(arm, radius, 0.012);
      return { x, y, radius, scale: 0.55 + random() ** 2 * 1.3, color: pick(VIOLET, ORCHID, ORCHID, LAVENDER, CYAN, BLUE, BLUE) };
    });
  });
  const knot = () => knots[Math.floor(random() * knots.length)];

  const put = (layer: Layer, i: number, x: number, y: number, z: number, color: number[], size: number, alpha: number) => {
    layer.position.set([x, y, z], i * 3);
    layer.color.set(color, i * 3);
    layer.size[i] = size;
    layer.alpha[i] = alpha;
    layer.phase[i] = random() * Math.PI * 2;
  };

  // Each particle picks its population at random, so any prefix of a layer is a fair sample.
  // That is what lets the scene drop to fewer particles without rebuilding.
  const counts = COUNTS[tier];

  const dust = createLayer(counts.dust);
  for (let i = 0; i < dust.count; i += 1) {
    const kind = random();
    if (kind < 0.3) {
      const k = knot();
      const spread = 0.028 * k.scale;
      put(dust, i, k.x + gauss() * spread, k.y + gauss() * spread, gauss() * 0.02, k.color, (15 + random() * 24) * (0.55 + k.scale * 0.5) * (1.1 - k.radius * 0.3), 0.16 + random() * 0.22);
    } else if (kind < 0.82) {
      const radius = 0.06 + random() ** 0.9 * 0.92;
      const arm = armFor(random());
      // half broad wash, half small puffs that give the cottony grain
      const cotton = random() < 0.5;
      const [x, y] = onArm(arm, radius, (cotton ? 0.02 : 0.012) + radius * 0.034);
      const color = cotton ? pick(CYAN, ICE, BLUE, LAVENDER, ORCHID, VIOLET) : pick(BLUE, BLUE, BLUE, CYAN, INDIGO, VIOLET, ORCHID);
      const alpha = cotton ? 0.17 + random() * 0.17 : 0.15 - radius * 0.05 + random() * 0.06;
      put(dust, i, x, y, gauss() * 0.03, color, cotton ? 9 + random() * 11 : 24 + random() * 32, alpha * lane(radius, arm));
    } else if (kind < 0.87) {
      // warm specks hugging the trailing edge of an arm
      const radius = 0.2 + random() * 0.7;
      const [x, y] = onArm(armFor(random()) + 0.36, radius, 0.02);
      put(dust, i, x, y, gauss() * 0.02, EMBER, 9 + random() * 17, 0.12 + random() * 0.14);
    } else if (kind < 0.975) {
      // broad blue bed under the disc
      const radius = Math.sqrt(random()) * 0.85;
      const angle = random() * Math.PI * 2;
      put(dust, i, radius * Math.cos(angle), radius * Math.sin(angle), gauss() * 0.04, pick(BLUE, INDIGO), 44 + random() * 44, 0.015 + random() * 0.022);
    } else {
      // the nucleus itself
      put(dust, i, gauss() * 0.038, gauss() * 0.038, gauss() * 0.02, pick(PALE, ICE, WARM), 16 + random() * 34, 0.1 + random() * 0.12);
    }
  }

  const stars = createLayer(counts.stars);
  for (let i = 0; i < stars.count; i += 1) {
    const population = random();
    const rare = random();
    const sparkle = random() < 0.007;
    const size = sparkle ? 3.8 + random() * 2 : 1.1 + random() ** 3 * 2.1;
    if (population < 0.64) {
      let radius = 0.04 + random() ** 0.8 * 0.96;
      let x: number;
      let y: number;
      let shade = 1;
      if (random() < 0.5) {
        const k = knot();
        radius = k.radius;
        x = k.x + gauss() * 0.032 * k.scale;
        y = k.y + gauss() * 0.032 * k.scale;
      } else {
        const arm = armFor(random());
        [x, y] = onArm(arm, radius, 0.018 + radius * 0.048);
        shade = lane(radius, arm);
      }
      const color =
        rare < 0.006 ? CORAL : rare < 0.026 ? AQUA : rare < 0.08 ? WHITE
          : radius < 0.25 ? pick(PALE, ICE, ICE) : pick(ICE, CYAN, BLUE, BLUE, VIOLET, ORCHID, LAVENDER);
      put(stars, i, x, y, gauss() * 0.03 * (1.2 - radius), color, size, sparkle ? 1 : (0.34 + random() * 0.48) * shade);
    } else if (population < 0.81) {
      const radius = Math.abs(gauss()) * 0.075;
      const angle = random() * Math.PI * 2;
      put(stars, i, radius * Math.cos(angle), radius * Math.sin(angle), gauss() * 0.03, pick(WHITE, WHITE, PALE, WARM, ICE), size * 0.9, 0.35 + random() * 0.55);
    } else if (population < 0.89) {
      const radius = Math.sqrt(random()) * 0.95;
      const angle = random() * Math.PI * 2;
      // between the arms: kept faint so the gaps stay dark
      put(stars, i, radius * Math.cos(angle), radius * Math.sin(angle), gauss() * 0.04, pick(BLUE, INDIGO, CYAN), size * 0.75, 0.14 + random() * 0.24);
    } else if (population < 0.95) {
      // fine wisps peeling off the outer arms
      const radius = 0.45 + random() * 0.72;
      const [x, y] = onArm(armFor(random()) + 0.62, radius, 0.022);
      put(stars, i, x, y, gauss() * 0.08, pick(BLUE, ICE, LAVENDER), size * 0.85, 0.2 + random() * 0.45);
    } else {
      const radius = 0.5 + random() * 0.75;
      const angle = random() * Math.PI * 2;
      put(stars, i, radius * Math.cos(angle), radius * Math.sin(angle), gauss() * 0.16, rare < 0.03 ? CORAL : pick(BLUE, ICE, PALE), size, 0.18 + random() * 0.42);
    }
  }

  // Far stars stay still behind the turning disc.
  const field = createLayer(counts.field);
  for (let i = 0; i < field.count; i += 1) {
    put(field, i, (random() * 2 - 1) * 2.3, (random() * 2 - 1) * 1.7, -0.3 - random() * 0.5, pick(PALE, ICE, CYAN, WHITE), 0.8 + random() ** 2 * 1.7, 0.15 + random() * 0.45);
  }

  return { dust, stars, field };
}
