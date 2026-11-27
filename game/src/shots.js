// Farmyard Dash — deterministic screenshot states. The ?shot= query param
// poses the game for a reproducible render: title, a mid-run play scene,
// the kitchen stage with oven and knife, or an end screen. Nothing here
// changes how the game plays; it only stages a moment for the camera.
import { GROUND_Y, KITCHEN_METERS } from './config.js';
import { createWorld, startRun } from './world.js';

export function readShotParams() {
  const params = new URLSearchParams(window.location.search);
  return {
    shot: params.get('shot'),
    seed: Number(params.get('seed') || '7'),
    endKind: params.get('end') || 'caught',
    warp: Number(params.get('warp') || '0'),
  };
}

// Fill the scene with a believable mid-run moment: hazards on screen, corn
// in the air, the farmer already close behind.
function stagePlayScene(world, kitchen) {
  world.phase = 'playing';
  world.distance = kitchen ? KITCHEN_METERS + 120 : 210;
  world.stage = kitchen ? 'kitchen' : 'farmyard';
  world.score = Math.floor(world.distance) + world.corn * 25;
  world.corn = 6;
  world.score = Math.floor(world.distance) + 6 * 25;
  world.lives = 2;
  world.farmerGap = 9;
  world.time = 4.2;
  if (kitchen) {
    world.obstacles = [
      { kind: 'oven', x: 620, w: 118, h: 96, duckUnder: false, swinging: false, swingPhase: 0, swingSpeed: 0, passed: false, hit: false },
      { kind: 'knife', x: 780, w: 26, h: 150, duckUnder: false, swinging: true, swingPhase: 0.9, swingSpeed: 2.4, passed: false, hit: false },
      { kind: 'washline', x: 470, w: 60, h: 96, duckUnder: true, swinging: false, swingPhase: 0, swingSpeed: 0, passed: false, hit: false },
    ];
    world.corns = [
      { x: 560, y: GROUND_Y - 132, taken: false, bob: 0.4 },
      { x: 596, y: GROUND_Y - 132, taken: false, bob: 1.2 },
      { x: 632, y: GROUND_Y - 132, taken: false, bob: 2.1 },
    ];
  } else {
    world.obstacles = [
      { kind: 'fence', x: 560, w: 34, h: 74, duckUnder: false, swinging: false, swingPhase: 0, swingSpeed: 0, passed: false, hit: false },
      { kind: 'hay', x: 700, w: 78, h: 58, duckUnder: false, swinging: false, swingPhase: 0, swingSpeed: 0, passed: false, hit: false },
      { kind: 'puddle', x: 840, w: 96, h: 26, duckUnder: false, swinging: false, swingPhase: 0, swingSpeed: 0, passed: false, hit: false },
    ];
    world.corns = [
      { x: 500, y: GROUND_Y - 132, taken: false, bob: 0.4 },
      { x: 536, y: GROUND_Y - 132, taken: false, bob: 1.2 },
      { x: 572, y: GROUND_Y - 132, taken: false, bob: 2.1 },
      { x: 660, y: GROUND_Y - 46, taken: false, bob: 0.9 },
    ];
  }
  // The turkey mid-jump over the first hazard reads best on camera.
  world.turkey.y = GROUND_Y - 96;
  world.turkey.vy = -320;
  world.turkey.grounded = false;
}

export function applyShotState(world, shot, endKind) {
  if (shot === 'title') {
    world.phase = 'title';
    world.best = 1250;
    return true;
  }
  if (shot === 'play') {
    stagePlayScene(world, false);
    return true;
  }
  if (shot === 'kitchen') {
    stagePlayScene(world, true);
    return true;
  }
  if (shot === 'end') {
    world.phase = endKind === 'escaped' ? 'escaped' : 'caught';
    world.distance = endKind === 'escaped' ? 1200 : 643;
    world.score = endKind === 'escaped' ? 3420 : 1185;
    world.corn = endKind === 'escaped' ? 41 : 18;
    world.lives = 0;
    world.best = 3420;
    world.stage = endKind === 'escaped' ? 'kitchen' : 'farmyard';
    return true;
  }
  return false;
}

export function worldForShot(shot, seed, endKind) {
  const world = createWorld(seed);
  if (shot) applyShotState(world, shot, endKind);
  return world;
}

export { startRun };
