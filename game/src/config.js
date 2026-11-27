// Farmyard Dash — tuning constants. One place for every number that shapes
// how the run feels: speeds, jump physics, stage boundaries, spawn pacing.
export const VIEW_W = 960;
export const VIEW_H = 540;
export const GROUND_Y = 452;

export const TURKEY_X = 218;
export const TURKEY_W = 66;
export const TURKEY_H = 82;
export const TURKEY_DUCK_H = 46;

export const GRAVITY = 2500;
export const JUMP_VELOCITY = -860;
export const DUCK_SLIDE_BONUS = 26;

export const START_LIVES = 3;
export const ESCAPE_METERS = 1200;
export const KITCHEN_METERS = 500;

export const FARMER_START_GAP = 26;
export const FARMER_GAP_PER_HIT = 9;
export const FARMER_RECOVER_PER_SEC = 0.45;

export const CORN_POINTS = 25;
export const BEST_KEY = 'farmyard-dash-best';

// Speed in px/s grows with distance so the farmyard starts gentle and the
// kitchen feels like a sprint.
export function runSpeed(distanceMeters) {
  return Math.min(540, 235 + distanceMeters * 0.27);
}

// Pixels travelled per meter, so distance, speed and spawns stay in sync.
export const PX_PER_METER = 7;

export const PALETTE = {
  skyTop: '#f7b267',
  skyMid: '#f4845f',
  skyLow: '#e76f51',
  sun: '#ffd97a',
  hillFar: '#c98a4b',
  hillNear: '#a96b32',
  ground: '#8a5a2b',
  groundTop: '#b5773a',
  barnRed: '#a63d2f',
  barnRoof: '#7c2d22',
  fenceWood: '#6b4423',
  hay: '#e3b341',
  hayDark: '#c08d1e',
  puddle: '#5b8fb9',
  ovenBody: '#3d3d4d',
  ovenDoor: '#22222e',
  ovenGlow: '#ff7b2f',
  knifeBlade: '#dfe6ee',
  knifeHandle: '#5b2d1e',
  turkeyBody: '#8d5a2b',
  turkeyWing: '#6f4520',
  turkeyHead: '#e8b48a',
  turkeyWattle: '#d64545',
  turkeyTail: ['#c96f2e', '#e3a13c', '#8d5a2b', '#d64545', '#e3b341'],
  farmerShirt: '#4a7c59',
  farmerOveralls: '#33507a',
  farmerHat: '#e3b341',
  farmerSkin: '#e8b48a',
  hudPanel: 'rgba(43, 24, 8, 0.72)',
  hudText: '#fff3d6',
  accent: '#ffd97a',
};

export const STAGE_NAMES = {
  farmyard: 'Farmyard',
  kitchen: 'Kitchen',
};

export function stageFor(distanceMeters) {
  return distanceMeters >= KITCHEN_METERS ? 'kitchen' : 'farmyard';
}
