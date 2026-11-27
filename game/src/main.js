// Farmyard Dash — entry point: the animation loop, phase transitions and
// the wiring between input, world, rendering and sound. The game boots on
// the title screen, runs at the display's refresh rate, and never needs the
// network: everything it loads is a file under game/.
import { VIEW_W, VIEW_H, BEST_KEY, runSpeed } from './config.js';
import { createWorld, startRun, updateWorld } from './world.js';
import { renderFrame } from './render.js';
import { createInput } from './input.js';
import {
  unlockAudio, playJump, playPickup, playHit, playGobble,
  playCaught, playEscape, playStageChange, toggleMute,
} from './audio.js';
import { readShotParams, applyShotState } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusLine = document.getElementById('status');

function fitCanvas() {
  const scale = Math.min(window.innerWidth / VIEW_W, window.innerHeight / VIEW_H);
  canvas.width = VIEW_W;
  canvas.height = VIEW_H;
  canvas.style.width = `${Math.floor(VIEW_W * scale)}px`;
  canvas.style.height = `${Math.floor(VIEW_H * scale)}px`;
}

function loadBest() {
  try {
    return Number(window.localStorage.getItem(BEST_KEY) || '0') || 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Best score is a nicety; private mode must never break the run.
  }
}

function announce(text) {
  if (statusLine) statusLine.textContent = text;
}

const params = readShotParams();
const world = createWorld(params.seed);
world.best = loadBest();
let scrollX = 0;
let frozenShot = false;
let lastTime = performance.now();
let handledEvents = 0;

if (params.shot) {
  applyShotState(world, params.shot, params.endKind);
  frozenShot = true;
  // The play shot wants open field so the fence reads clearly: push the
  // barn off-screen; other shots keep the default scroll.
  scrollX = params.shot === 'play' ? 2100 : 420;
} else if (params.warp > 0) {
  // Debug shortcut for playtesting the kitchen and the escape: start the
  // run already that far down the road.
  startRun(world);
  world.distance = params.warp;
  if (params.warp >= 500) world.stage = 'kitchen';
}

function drainEvents() {
  for (let i = handledEvents; i < world.events.length; i++) {
    const event = world.events[i];
    if (event.type === 'jump') playJump();
    else if (event.type === 'pickup') playPickup();
    else if (event.type === 'hit') {
      playHit();
      playGobble();
      announce('The turkey stumbled! The farmer gains ground.');
    } else if (event.type === 'caught') {
      playCaught();
      announce(`Caught by the farmer! Score ${world.score}. Press R to run again.`);
    } else if (event.type === 'escaped') {
      playEscape();
      announce(`Escaped! Score ${world.score}. Press R to run again.`);
    } else if (event.type === 'stage') {
      playStageChange();
      announce('Into the kitchen! Watch the oven and the carving knife.');
    }
  }
  handledEvents = world.events.length;
}

function finishRun() {
  if (world.score > world.best) {
    world.best = world.score;
    saveBest(world.best);
  }
}

const input = createInput(canvas, {
  onGesture() {
    unlockAudio();
  },
  onMuteToggle() {
    const nowMuted = toggleMute();
    announce(nowMuted ? 'Sound muted.' : 'Sound on.');
  },
  onBlur() {
    if (world.phase === 'playing' && !frozenShot) {
      world.phase = 'paused';
      announce('Paused. Press P or click to keep running.');
    }
  },
});

function step(now) {
  const dt = Math.min(0.05, Math.max(0, (now - lastTime) / 1000));
  lastTime = now;

  if (!frozenShot) {
    if (input.consumePause() && (world.phase === 'playing' || world.phase === 'paused')) {
      world.phase = world.phase === 'playing' ? 'paused' : 'playing';
      announce(world.phase === 'paused' ? 'Paused.' : 'Running!');
    }

    if (world.phase === 'title') {
      world.time += dt;
      if (input.consumeStart()) {
        startRun(world);
        handledEvents = 0;
        announce('Running! Jump the fences, duck the washing lines, grab the corn.');
      }
    } else if (world.phase === 'playing') {
      const wasPhase = world.phase;
      updateWorld(world, dt, input);
      scrollX += runSpeed(world.distance) * dt;
      drainEvents();
      if (world.phase !== 'playing' && wasPhase === 'playing') finishRun();
    } else if (world.phase === 'paused') {
      if (input.consumeStart() || input.consumeJump()) {
        world.phase = 'playing';
        announce('Running!');
      }
    } else if (world.phase === 'caught' || world.phase === 'escaped') {
      world.time += dt;
      if (input.consumeRestart()) {
        startRun(world);
        handledEvents = 0;
        scrollX = 0;
        announce('Running! Jump the fences, duck the washing lines, grab the corn.');
      }
    }
    // Clear stale queues so a tap on one screen never fires on the next.
    input.consumeJump();
    input.consumeStart();
    input.consumeRestart();
  } else {
    world.time += dt * 0.2;
  }

  renderFrame(ctx, world, scrollX);
  requestAnimationFrame(step);
}

fitCanvas();
window.addEventListener('resize', fitCanvas);
announce('Farmyard Dash. Press Space or click to start.');
// Read-only debug hook for automated playtesting: phase, score and what is
// on screen right now. It changes nothing about the game.
window.__dbg = () => ({
  phase: world.phase,
  distance: Math.floor(world.distance),
  score: world.score,
  lives: world.lives,
  corn: world.corn,
  stage: world.stage,
  farmerGap: Math.round(world.farmerGap * 10) / 10,
  obstacles: world.obstacles.map((o) => o.kind),
  turkeyY: Math.round(world.turkey.y),
  grounded: world.turkey.grounded,
});
requestAnimationFrame(step);
