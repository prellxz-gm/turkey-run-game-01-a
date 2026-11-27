// Farmyard Dash — the world: run state, obstacle and corn spawns, physics,
// collisions, the farmer closing in, and the farmyard-to-kitchen stage flip.
// Rendering lives in render.js; this file only decides what is true.
import {
  GROUND_Y, TURKEY_X, TURKEY_W, TURKEY_H, TURKEY_DUCK_H,
  GRAVITY, JUMP_VELOCITY, DUCK_SLIDE_BONUS, START_LIVES,
  ESCAPE_METERS, KITCHEN_METERS, FARMER_START_GAP, FARMER_GAP_PER_HIT,
  FARMER_RECOVER_PER_SEC, CORN_POINTS, PX_PER_METER,
  runSpeed, stageFor,
} from './config.js';

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function nextRandom() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const FARMYARD_KINDS = ['fence', 'hay', 'puddle', 'washline'];
const KITCHEN_KINDS = ['oven', 'knife', 'fence', 'hay', 'washline'];

function obstacleSize(kind) {
  switch (kind) {
    case 'fence': return { w: 34, h: 74 };
    case 'hay': return { w: 78, h: 58 };
    case 'puddle': return { w: 96, h: 26 };
    case 'washline': return { w: 60, h: 96, duckUnder: true };
    case 'oven': return { w: 118, h: 96 };
    case 'knife': return { w: 26, h: 150, swinging: true };
    default: return { w: 40, h: 60 };
  }
}

export function createWorld(seed) {
  const rng = mulberry32(seed || 20261127);
  return {
    phase: 'title',
    time: 0,
    distance: 0,
    score: 0,
    corn: 0,
    lives: START_LIVES,
    farmerGap: FARMER_START_GAP,
    stage: 'farmyard',
    stageAnnounced: false,
    turkey: { y: GROUND_Y, vy: 0, ducking: false, grounded: true },
    obstacles: [],
    corns: [],
    spawnIn: 1.1,
    invulnerableUntil: 0,
    shakeUntil: 0,
    shakePower: 0,
    flashUntil: 0,
    flashText: '',
    best: 0,
    rng,
    events: [],
  };
}

export function turkeyBox(world) {
  const t = world.turkey;
  const h = t.ducking ? TURKEY_DUCK_H : TURKEY_H;
  return { x: TURKEY_X, y: t.y - h, w: TURKEY_W, h };
}

function boxesOverlap(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

function obstacleBox(ob) {
  if (ob.kind === 'knife') {
    // The blade hangs from the ceiling and sweeps; its danger zone is a
    // circle around the blade tip, approximated here as a small box.
    const swing = Math.sin(ob.swingPhase) * 0.85;
    const pivotX = ob.x + ob.w / 2;
    const pivotY = GROUND_Y - 168;
    const len = 132;
    const tipX = pivotX + Math.sin(swing) * len;
    const tipY = pivotY + Math.cos(swing) * len;
    return { x: tipX - 13, y: tipY - 34, w: 26, h: 44, tipX, tipY, swing };
  }
  if (ob.duckUnder) {
    // A washing line hangs high: only a standing turkey clips it.
    return { x: ob.x, y: GROUND_Y - ob.h, w: ob.w, h: 34 };
  }
  return { x: ob.x, y: GROUND_Y - ob.h, w: ob.w, h: ob.h };
}

export function spawnObstacle(world) {
  const kinds = world.stage === 'kitchen' ? KITCHEN_KINDS : FARMYARD_KINDS;
  const kind = kinds[Math.floor(world.rng() * kinds.length)];
  const size = obstacleSize(kind);
  const ob = {
    kind,
    x: 1000,
    w: size.w,
    h: size.h,
    duckUnder: !!size.duckUnder,
    swinging: !!size.swinging,
    swingPhase: world.rng() * Math.PI * 2,
    swingSpeed: 2.1 + world.rng() * 0.9,
    passed: false,
    hit: false,
  };
  world.obstacles.push(ob);
  // Corn often trails an obstacle so a good jump pays off.
  if (world.rng() < 0.55) {
    const arc = kind === 'puddle' || kind === 'oven' || kind === 'hay';
    for (let i = 0; i < 3; i++) {
      world.corns.push({
        x: 1020 + i * 34,
        y: arc ? GROUND_Y - 128 : GROUND_Y - 44,
        taken: false,
        bob: world.rng() * Math.PI * 2,
      });
    }
  }
}

export function spawnCornRow(world) {
  const high = world.rng() < 0.4;
  for (let i = 0; i < 3; i++) {
    world.corns.push({
      x: 1000 + i * 36,
      y: high ? GROUND_Y - 132 : GROUND_Y - 46,
      taken: false,
      bob: world.rng() * Math.PI * 2,
    });
  }
}

function nextSpawnDelay(world) {
  const base = world.stage === 'kitchen' ? 0.95 : 1.25;
  const density = Math.min(0.45, world.distance / 2400);
  return Math.max(0.55, base - density) * (0.85 + world.rng() * 0.4);
}

export function startRun(world) {
  world.phase = 'playing';
  world.time = 0;
  world.distance = 0;
  world.score = 0;
  world.corn = 0;
  world.lives = START_LIVES;
  world.farmerGap = FARMER_START_GAP;
  world.stage = 'farmyard';
  world.stageAnnounced = false;
  world.turkey = { y: GROUND_Y, vy: 0, ducking: false, grounded: true };
  world.obstacles = [];
  world.corns = [];
  world.spawnIn = 1.0;
  world.invulnerableUntil = 0;
  world.shakeUntil = 0;
  world.flashUntil = 0;
  world.flashText = '';
  world.events = [];
}

function registerHit(world, cause) {
  if (world.time < world.invulnerableUntil) return;
  world.lives -= 1;
  world.farmerGap = Math.max(2, world.farmerGap - FARMER_GAP_PER_HIT);
  world.invulnerableUntil = world.time + 1.4;
  world.shakeUntil = world.time + 0.35;
  world.shakePower = 9;
  world.flashUntil = world.time + 1.1;
  world.flashText = world.lives > 0 ? 'STUMBLE! The farmer gains!' : '';
  world.events.push({ type: 'hit', at: world.time, cause });
  if (world.lives <= 0) {
    world.phase = 'caught';
    world.events.push({ type: 'caught', at: world.time });
  }
}

export function updateWorld(world, dt, input) {
  if (world.phase !== 'playing') return;
  world.time += dt;

  const speed = runSpeed(world.distance);
  const dx = speed * dt;
  world.distance += (dx / PX_PER_METER) * 0.62;
  world.score = Math.floor(world.distance) + world.corn * CORN_POINTS;

  // Stage flip: the farmyard ends and the kitchen begins.
  const nextStage = stageFor(world.distance);
  if (nextStage !== world.stage) {
    world.stage = nextStage;
    world.stageAnnounced = true;
    world.flashUntil = world.time + 1.6;
    world.flashText = 'INTO THE KITCHEN! Watch the oven and the knife!';
    world.events.push({ type: 'stage', at: world.time, stage: nextStage });
  }

  // The farmer recovers a little ground when the turkey runs clean.
  if (world.time > world.invulnerableUntil) {
    world.farmerGap = Math.min(FARMER_START_GAP, world.farmerGap + FARMER_RECOVER_PER_SEC * dt);
  }

  // Turkey physics: jump, gravity, duck-slide.
  const t = world.turkey;
  t.ducking = input.isDucking() && t.grounded;
  if (input.consumeJump() && t.grounded) {
    t.vy = JUMP_VELOCITY;
    t.grounded = false;
    t.ducking = false;
    world.events.push({ type: 'jump', at: world.time });
  }
  if (!t.grounded) {
    t.vy += GRAVITY * dt;
    t.y += t.vy * dt;
    if (t.y >= GROUND_Y) {
      t.y = GROUND_Y;
      t.vy = 0;
      t.grounded = true;
    }
  }
  const slide = t.ducking ? DUCK_SLIDE_BONUS * dt : 0;

  // Spawning.
  world.spawnIn -= dt;
  if (world.spawnIn <= 0) {
    if (world.rng() < 0.22) spawnCornRow(world);
    else spawnObstacle(world);
    world.spawnIn = nextSpawnDelay(world);
  }

  // Move everything left; swing the knives.
  for (const ob of world.obstacles) {
    ob.x -= dx + slide;
    if (ob.swinging) ob.swingPhase += ob.swingSpeed * dt;
  }
  for (const c of world.corns) {
    c.x -= dx + slide;
    c.bob += dt * 5;
  }
  world.obstacles = world.obstacles.filter((o) => o.x + o.w > -80);
  world.corns = world.corns.filter((c) => c.x > -40);

  // Corn pickups.
  const tb = turkeyBox(world);
  for (const c of world.corns) {
    if (c.taken) continue;
    const bobY = c.y + Math.sin(c.bob) * 4;
    if (boxesOverlap(tb, { x: c.x - 14, y: bobY - 16, w: 28, h: 32 })) {
      c.taken = true;
      world.corn += 1;
      world.events.push({ type: 'pickup', at: world.time });
    }
  }
  world.corns = world.corns.filter((c) => !c.taken);

  // Hazard collisions.
  for (const ob of world.obstacles) {
    if (ob.hit || ob.passed) continue;
    const obb = obstacleBox(ob);
    if (boxesOverlap(tb, obb)) {
      ob.hit = true;
      registerHit(world, ob.kind);
      if (world.phase !== 'playing') return;
    } else if (ob.x + ob.w < TURKEY_X) {
      ob.passed = true;
    }
  }

  // Escape!
  if (world.distance >= ESCAPE_METERS) {
    world.phase = 'escaped';
    world.events.push({ type: 'escaped', at: world.time });
  }
}
