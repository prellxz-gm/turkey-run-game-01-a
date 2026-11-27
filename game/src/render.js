// Farmyard Dash — all canvas drawing: sky, barn and kitchen backdrops,
// the turkey, the chasing farmer, every hazard and pickup, the HUD and the
// menu screens. Nothing here decides game rules; it only paints the world.
import {
  VIEW_W, VIEW_H, GROUND_Y, TURKEY_X, TURKEY_W, TURKEY_H, TURKEY_DUCK_H,
  ESCAPE_METERS, KITCHEN_METERS, FARMER_START_GAP, PALETTE, STAGE_NAMES,
} from './config.js';
import { turkeyBox } from './world.js';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawSky(ctx, world, scrollX) {
  const g = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
  g.addColorStop(0, PALETTE.skyTop);
  g.addColorStop(0.55, PALETTE.skyMid);
  g.addColorStop(1, PALETTE.skyLow);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW_W, GROUND_Y);
  // Low autumn sun.
  ctx.fillStyle = PALETTE.sun;
  ellipse(ctx, 800, 92, 46, 46);
  ctx.fillStyle = 'rgba(255, 217, 122, 0.35)';
  ellipse(ctx, 800, 92, 66, 66);
  // Drifting clouds.
  ctx.fillStyle = 'rgba(255, 243, 214, 0.85)';
  for (let i = 0; i < 3; i++) {
    const cx = ((i * 397 + 120 - scrollX * 0.12) % (VIEW_W + 240) + VIEW_W + 240) % (VIEW_W + 240) - 120;
    ellipse(ctx, cx, 66 + i * 34, 52, 16);
    ellipse(ctx, cx + 34, 74 + i * 34, 40, 13);
  }
  // Rolling hills.
  ctx.fillStyle = PALETTE.hillFar;
  ctx.beginPath();
  ctx.moveTo(0, GROUND_Y);
  for (let x = 0; x <= VIEW_W; x += 16) {
    ctx.lineTo(x, GROUND_Y - 58 - Math.sin((x + scrollX * 0.3) * 0.008) * 26);
  }
  ctx.lineTo(VIEW_W, GROUND_Y);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.hillNear;
  ctx.beginPath();
  ctx.moveTo(0, GROUND_Y);
  for (let x = 0; x <= VIEW_W; x += 16) {
    ctx.lineTo(x, GROUND_Y - 26 - Math.sin((x + scrollX * 0.55) * 0.011 + 2) * 16);
  }
  ctx.lineTo(VIEW_W, GROUND_Y);
  ctx.closePath();
  ctx.fill();
}

function drawBarn(ctx, scrollX) {
  const bx = 660 - ((scrollX * 0.45) % 1400);
  if (bx < -260 || bx > VIEW_W + 40) return;
  const by = GROUND_Y - 190;
  ctx.fillStyle = PALETTE.barnRed;
  ctx.fillRect(bx, by + 50, 210, 140);
  ctx.fillStyle = PALETTE.barnRoof;
  ctx.beginPath();
  ctx.moveTo(bx - 14, by + 56);
  ctx.lineTo(bx + 105, by - 6);
  ctx.lineTo(bx + 224, by + 56);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#fff3d6';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(bx + 105, by + 66);
  ctx.lineTo(bx + 105, by + 190);
  ctx.moveTo(bx + 55, by + 66);
  ctx.lineTo(bx + 155, by + 66);
  ctx.moveTo(bx + 55, by + 190);
  ctx.lineTo(bx + 155, by + 190);
  ctx.stroke();
  ctx.fillStyle = '#2b1808';
  ctx.fillRect(bx + 82, by + 118, 46, 72);
}

function drawKitchenBackdrop(ctx, scrollX) {
  ctx.fillStyle = '#7a4a2b';
  ctx.fillRect(0, 0, VIEW_W, GROUND_Y);
  ctx.fillStyle = '#8f5a34';
  for (let y = 0; y < GROUND_Y; y += 46) {
    ctx.fillRect(0, y, VIEW_W, 3);
  }
  for (let x = -((scrollX * 0.2) % 92); x < VIEW_W; x += 92) {
    ctx.fillRect(x, 0, 3, GROUND_Y);
  }
  // Window with evening light, below the HUD panel.
  ctx.fillStyle = '#2b1808';
  ctx.fillRect(96, 110, 170, 130);
  ctx.fillStyle = '#ffd97a';
  ctx.fillRect(106, 120, 150, 110);
  ctx.fillStyle = '#2b1808';
  ctx.fillRect(176, 120, 10, 110);
  ctx.fillRect(106, 170, 150, 10);
  // Hanging pots and a shelf of jars.
  ctx.strokeStyle = '#2b1808';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(430, 0);
  ctx.lineTo(430, 44);
  ctx.moveTo(560, 0);
  ctx.lineTo(560, 44);
  ctx.stroke();
  ctx.fillStyle = '#3d3d4d';
  ellipse(ctx, 430, 66, 34, 20);
  ellipse(ctx, 560, 66, 30, 18);
  ctx.fillStyle = '#5b3a1e';
  ctx.fillRect(640, 150, 220, 12);
  ctx.fillStyle = '#c96f2e';
  ctx.fillRect(660, 116, 26, 34);
  ctx.fillStyle = '#4a7c59';
  ctx.fillRect(700, 112, 26, 38);
  ctx.fillStyle = '#e3b341';
  ctx.fillRect(740, 118, 26, 32);
}

function drawGround(ctx, world, scrollX) {
  const kitchen = world.stage === 'kitchen';
  ctx.fillStyle = kitchen ? '#4a3220' : PALETTE.ground;
  ctx.fillRect(0, GROUND_Y, VIEW_W, VIEW_H - GROUND_Y);
  ctx.fillStyle = kitchen ? '#6b4a2f' : PALETTE.groundTop;
  ctx.fillRect(0, GROUND_Y, VIEW_W, 12);
  ctx.strokeStyle = kitchen ? 'rgba(0,0,0,0.25)' : 'rgba(43,24,8,0.35)';
  ctx.lineWidth = 2;
  if (kitchen) {
    for (let x = -((scrollX) % 64); x < VIEW_W; x += 64) {
      ctx.beginPath();
      ctx.moveTo(x, GROUND_Y + 12);
      ctx.lineTo(x, VIEW_H);
      ctx.stroke();
    }
  } else {
    ctx.fillStyle = '#7c9a4d';
    for (let x = -((scrollX) % 90); x < VIEW_W; x += 90) {
      ctx.beginPath();
      ctx.moveTo(x, GROUND_Y + 12);
      ctx.lineTo(x + 6, GROUND_Y - 8);
      ctx.lineTo(x + 12, GROUND_Y + 12);
      ctx.closePath();
      ctx.fill();
    }
  }
}

function drawFence(ctx, x, w, h) {
  ctx.fillStyle = PALETTE.fenceWood;
  ctx.fillRect(x, GROUND_Y - h, 8, h);
  ctx.fillRect(x + w - 8, GROUND_Y - h, 8, h);
  ctx.fillRect(x - 4, GROUND_Y - h + 12, w + 8, 10);
  ctx.fillRect(x - 4, GROUND_Y - h + 38, w + 8, 10);
  ctx.fillStyle = '#8a5a2b';
  ctx.fillRect(x, GROUND_Y - h, 8, 6);
  ctx.fillRect(x + w - 8, GROUND_Y - h, 8, 6);
}

function drawHayBale(ctx, x, w, h) {
  ctx.fillStyle = PALETTE.hay;
  ellipse(ctx, x + w / 2, GROUND_Y - h / 2, w / 2, h / 2);
  ctx.strokeStyle = PALETTE.hayDark;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(x + w / 2, GROUND_Y - h / 2, w / 2 - 9, h / 2 - 9, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(x + w / 2, GROUND_Y - h / 2, w / 4, h / 4, 0, 0, Math.PI * 2);
  ctx.stroke();
}

function drawPuddle(ctx, x, w, time) {
  ctx.fillStyle = PALETTE.puddle;
  ellipse(ctx, x + w / 2, GROUND_Y - 8, w / 2, 12);
  ctx.fillStyle = 'rgba(255,255,255,0.5)';
  const shimmer = Math.sin(time * 3 + x * 0.05) * 4;
  ellipse(ctx, x + w / 2 - 14 + shimmer, GROUND_Y - 10, 18, 3);
}

function drawWashLine(ctx, x, w, time) {
  ctx.strokeStyle = '#2b1808';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x - 8, GROUND_Y - 96);
  ctx.lineTo(x + w + 8, GROUND_Y - 96);
  ctx.stroke();
  ctx.fillStyle = PALETTE.fenceWood;
  ctx.fillRect(x - 10, GROUND_Y - 96, 6, 96);
  ctx.fillRect(x + w + 4, GROUND_Y - 96, 6, 96);
  const sway = Math.sin(time * 2.2 + x) * 3;
  ctx.fillStyle = '#fff3d6';
  ctx.fillRect(x + 4, GROUND_Y - 96, 18, 26 + sway);
  ctx.fillStyle = '#e76f51';
  ctx.fillRect(x + 30, GROUND_Y - 96, 18, 22 - sway);
}

function drawOven(ctx, ob, time) {
  const x = ob.x;
  const w = ob.w;
  const top = GROUND_Y - ob.h;
  ctx.fillStyle = PALETTE.ovenBody;
  roundRect(ctx, x, top, w, ob.h, 8);
  ctx.fill();
  ctx.fillStyle = PALETTE.ovenDoor;
  roundRect(ctx, x + 12, top + 22, w - 24, 52, 6);
  ctx.fill();
  const flicker = 0.55 + Math.sin(time * 11 + x) * 0.25 + Math.sin(time * 23) * 0.15;
  ctx.fillStyle = `rgba(255, 123, 47, ${Math.max(0.25, Math.min(1, flicker))})`;
  roundRect(ctx, x + 20, top + 30, w - 40, 36, 4);
  ctx.fill();
  ctx.fillStyle = '#ffd97a';
  ctx.fillRect(x + 18, top + 8, 26, 6);
  ctx.fillRect(x + w - 44, top + 8, 26, 6);
  // Heat shimmer marks above the oven mouth.
  ctx.fillStyle = 'rgba(255, 123, 47, 0.8)';
  ctx.font = 'bold 20px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('HOT!', x + w / 2, top - 10);
  // Flame licks on the floor in front.
  ctx.fillStyle = '#ff7b2f';
  for (let i = 0; i < 3; i++) {
    const fx = x + 16 + i * 36 + Math.sin(time * 9 + i * 2) * 3;
    ctx.beginPath();
    ctx.moveTo(fx, GROUND_Y);
    ctx.quadraticCurveTo(fx + 7, GROUND_Y - 26, fx + 14, GROUND_Y);
    ctx.closePath();
    ctx.fill();
  }
}

function drawKnife(ctx, ob) {
  const swing = Math.sin(ob.swingPhase) * 0.85;
  const pivotX = ob.x + ob.w / 2;
  const pivotY = GROUND_Y - 168;
  const len = 132;
  const tipX = pivotX + Math.sin(swing) * len;
  const tipY = pivotY + Math.cos(swing) * len;
  // Rope from the ceiling rail.
  ctx.strokeStyle = '#2b1808';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(pivotX, pivotY - 22);
  ctx.lineTo(pivotX, pivotY);
  ctx.stroke();
  ctx.fillStyle = '#2b1808';
  ellipse(ctx, pivotX, pivotY - 22, 10, 6);
  // The blade, pointing along the swing.
  ctx.save();
  ctx.translate(tipX, tipY);
  ctx.rotate(swing);
  ctx.fillStyle = PALETTE.knifeBlade;
  ctx.beginPath();
  ctx.moveTo(-9, -58);
  ctx.lineTo(9, -58);
  ctx.lineTo(9, 18);
  ctx.lineTo(0, 34);
  ctx.lineTo(-9, 18);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.knifeHandle;
  roundRect(ctx, -8, -78, 16, 22, 5);
  ctx.fill();
  ctx.restore();
  // Danger glint.
  ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
  ellipse(ctx, tipX - 4, tipY - 30, 2, 10);
}

function drawCorn(ctx, c, time) {
  const y = c.y + Math.sin(c.bob) * 4;
  ctx.save();
  ctx.translate(c.x, y);
  ctx.rotate(Math.sin(time * 2 + c.x * 0.1) * 0.12);
  ctx.fillStyle = '#e3b341';
  ellipse(ctx, 0, 0, 11, 17);
  ctx.strokeStyle = '#c08d1e';
  ctx.lineWidth = 2;
  for (let i = -1; i <= 1; i++) {
    ctx.beginPath();
    ctx.moveTo(i * 6, -12);
    ctx.lineTo(i * 6, 12);
    ctx.stroke();
  }
  ctx.fillStyle = '#7c9a4d';
  ctx.beginPath();
  ctx.moveTo(-8, 12);
  ctx.quadraticCurveTo(-16, 24, -6, 18);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(8, 12);
  ctx.quadraticCurveTo(16, 24, 6, 18);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function drawTurkey(ctx, world, atX, atFeetY, atH) {
  const t = world.turkey;
  const box = turkeyBox(world);
  const runCycle = world.phase === 'playing' ? Math.sin(world.time * 16) : 0;
  const invulnerable = world.time < world.invulnerableUntil && world.phase === 'playing';
  if (invulnerable && Math.floor(world.time * 14) % 2 === 0) return; // blink while hurt
  // Optional override: pose the turkey somewhere else (e.g. the title card).
  const cx = atX !== undefined ? atX : box.x + box.w / 2;
  const feetY = atFeetY !== undefined ? atFeetY : box.y + box.h;
  const height = atH !== undefined ? atH : box.h;
  ctx.save();
  if (t.ducking) ctx.translate(0, 10);
  // Fanned tail feathers.
  const tailColors = PALETTE.turkeyTail;
  for (let i = 0; i < 5; i++) {
    const angle = -0.9 + i * 0.45 + runCycle * 0.02;
    ctx.save();
    ctx.translate(cx - 26, feetY - height * 0.55);
    ctx.rotate(angle);
    ctx.fillStyle = tailColors[i % tailColors.length];
    ellipse(ctx, 0, -26, 9, 30);
    ctx.restore();
  }
  // Body.
  ctx.fillStyle = PALETTE.turkeyBody;
  ellipse(ctx, cx, feetY - height * 0.42, 34, 30);
  // Wing, flapping with the run.
  ctx.fillStyle = PALETTE.turkeyWing;
  ctx.save();
  ctx.translate(cx - 6, feetY - height * 0.45);
  ctx.rotate(-0.5 + runCycle * 0.35);
  ellipse(ctx, -12, 0, 20, 11);
  ctx.restore();
  // Legs.
  ctx.strokeStyle = '#e3a13c';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  const legSwing = t.grounded ? runCycle * 12 : 8;
  ctx.beginPath();
  ctx.moveTo(cx - 8, feetY - 8);
  ctx.lineTo(cx - 8 + legSwing, feetY + 2);
  ctx.moveTo(cx + 10, feetY - 8);
  ctx.lineTo(cx + 10 - legSwing, feetY + 2);
  ctx.stroke();
  // Head and beak, looking ahead.
  ctx.fillStyle = PALETTE.turkeyHead;
  ellipse(ctx, cx + 30, feetY - height + 12, 15, 14);
  ctx.fillStyle = '#f4a259';
  ctx.beginPath();
  ctx.moveTo(cx + 42, feetY - height + 8);
  ctx.lineTo(cx + 56, feetY - height + 13);
  ctx.lineTo(cx + 42, feetY - height + 18);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.turkeyWattle;
  ellipse(ctx, cx + 38, feetY - height + 24, 5, 8);
  ctx.fillStyle = '#2b1808';
  ellipse(ctx, cx + 34, feetY - height + 8, 2.5, 2.5);
  // Panic sweat when the farmer is close.
  if (world.farmerGap < 12) {
    ctx.fillStyle = '#7fb3d5';
    ellipse(ctx, cx + 22, feetY - height - 6, 4, 6);
  }
  ctx.restore();
}

export function drawFarmer(ctx, world) {
  // The farmer runs in from the left edge; the fewer lives left, the more
  // of him the player sees. He never quite catches the turkey until 3 hits.
  const closeness = 1 - world.farmerGap / FARMER_START_GAP;
  const fx = -30 + closeness * 118;
  if (fx < -60) return;
  const feetY = GROUND_Y + 2;
  const runCycle = world.phase === 'playing' ? Math.sin(world.time * 15 + 1) : 0;
  const bob = Math.abs(Math.sin(world.time * 15)) * 4;
  ctx.save();
  ctx.translate(fx, -bob);
  // Legs.
  ctx.strokeStyle = PALETTE.farmerOveralls;
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(28, feetY - 52);
  ctx.lineTo(28 + runCycle * 10, feetY);
  ctx.moveTo(48, feetY - 52);
  ctx.lineTo(48 - runCycle * 10, feetY);
  ctx.stroke();
  // Body: overalls + shirt.
  ctx.fillStyle = PALETTE.farmerShirt;
  roundRect(ctx, 12, feetY - 108, 64, 58, 10);
  ctx.fill();
  ctx.fillStyle = PALETTE.farmerOveralls;
  ctx.fillRect(20, feetY - 62, 48, 14);
  ctx.fillStyle = '#d64545';
  ctx.fillRect(34, feetY - 92, 8, 30);
  // Arms pumping, one hand reaching for the turkey.
  ctx.strokeStyle = PALETTE.farmerShirt;
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(16, feetY - 96);
  ctx.lineTo(-6 - runCycle * 6, feetY - 78);
  ctx.moveTo(72, feetY - 96);
  ctx.lineTo(96 + runCycle * 6, feetY - 84);
  ctx.stroke();
  ctx.fillStyle = PALETTE.farmerSkin;
  ellipse(ctx, 96 + runCycle * 6, feetY - 84, 7, 7);
  // Head + straw hat.
  ctx.fillStyle = PALETTE.farmerSkin;
  ellipse(ctx, 44, feetY - 124, 17, 16);
  ctx.fillStyle = PALETTE.farmerHat;
  ellipse(ctx, 44, feetY - 134, 30, 9);
  ctx.fillRect(28, feetY - 152, 32, 20);
  ctx.fillStyle = '#8a5a2b';
  ctx.fillRect(28, feetY - 138, 32, 5);
  // Angry eyes and moustache.
  ctx.strokeStyle = '#2b1808';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(50, feetY - 130);
  ctx.lineTo(58, feetY - 128);
  ctx.moveTo(62, feetY - 130);
  ctx.lineTo(68, feetY - 128);
  ctx.stroke();
  ctx.fillStyle = '#2b1808';
  ctx.fillRect(52, feetY - 116, 18, 4);
  ctx.restore();
  // Shout bubble when he gains ground.
  if (world.time < world.flashUntil && world.flashText.startsWith('STUMBLE')) {
    ctx.fillStyle = '#fff3d6';
    roundRect(ctx, fx + 60, feetY - 200, 150, 40, 10);
    ctx.fill();
    ctx.fillStyle = '#2b1808';
    ctx.font = 'bold 17px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Come back here!', fx + 135, feetY - 175);
  }
}

function drawHearts(ctx, lives, x, y) {
  for (let i = 0; i < 3; i++) {
    const hx = x + i * 30;
    ctx.fillStyle = i < lives ? '#d64545' : 'rgba(255,255,255,0.25)';
    ctx.beginPath();
    ctx.moveTo(hx, y + 8);
    ctx.bezierCurveTo(hx - 10, y - 4, hx - 2, y - 10, hx, y - 2);
    ctx.bezierCurveTo(hx + 2, y - 10, hx + 10, y - 4, hx, y + 8);
    ctx.fill();
  }
}

export function drawHud(ctx, world) {
  ctx.fillStyle = PALETTE.hudPanel;
  roundRect(ctx, 14, 12, 330, 74, 12);
  ctx.fill();
  ctx.fillStyle = PALETTE.hudText;
  ctx.textAlign = 'left';
  ctx.font = 'bold 24px sans-serif';
  ctx.fillText(`SCORE ${world.score}`, 28, 42);
  ctx.font = 'bold 17px sans-serif';
  ctx.fillText(`${Math.floor(world.distance)} m`, 28, 68);
  drawHearts(ctx, world.lives, 210, 34);
  ctx.fillStyle = PALETTE.hudText;
  ctx.font = 'bold 15px sans-serif';
  ctx.fillText('BEST ' + Math.max(world.best, world.score), 210, 74);

  // Stage tag, top right.
  ctx.fillStyle = PALETTE.hudPanel;
  roundRect(ctx, VIEW_W - 214, 12, 200, 40, 12);
  ctx.fill();
  ctx.fillStyle = PALETTE.accent;
  ctx.font = 'bold 19px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(STAGE_NAMES[world.stage].toUpperCase(), VIEW_W - 114, 39);

  // Farmer distance meter: a bar with the farmer closing from the left.
  ctx.fillStyle = PALETTE.hudPanel;
  roundRect(ctx, 14, 96, 330, 30, 10);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.2)';
  roundRect(ctx, 24, 106, 310, 10, 5);
  ctx.fill();
  const danger = 1 - world.farmerGap / FARMER_START_GAP;
  ctx.fillStyle = danger > 0.6 ? '#d64545' : PALETTE.accent;
  roundRect(ctx, 24, 106, 310 * danger, 10, 5);
  ctx.fill();
  ctx.fillStyle = PALETTE.hudText;
  ctx.font = 'bold 12px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('FARMER', 28, 122);
  ctx.textAlign = 'right';
  ctx.fillText(`${Math.round(world.farmerGap)} m behind`, 330, 122);

  // Escape progress: a thin bar across the bottom.
  const progress = Math.min(1, world.distance / ESCAPE_METERS);
  ctx.fillStyle = 'rgba(43, 24, 8, 0.55)';
  ctx.fillRect(0, VIEW_H - 14, VIEW_W, 14);
  ctx.fillStyle = '#7c9a4d';
  ctx.fillRect(0, VIEW_H - 14, VIEW_W * progress, 14);
  ctx.fillStyle = PALETTE.hudText;
  ctx.font = 'bold 11px sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(`${Math.floor(world.distance)} / ${ESCAPE_METERS} m to freedom`, VIEW_W - 10, VIEW_H - 3);

  // Flash banner.
  if (world.time < world.flashUntil && world.flashText) {
    ctx.fillStyle = 'rgba(43, 24, 8, 0.78)';
    roundRect(ctx, VIEW_W / 2 - 300, 150, 600, 52, 12);
    ctx.fill();
    ctx.fillStyle = PALETTE.accent;
    ctx.font = 'bold 24px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(world.flashText, VIEW_W / 2, 184);
  }
}

function panel(ctx, x, y, w, h) {
  ctx.fillStyle = 'rgba(43, 24, 8, 0.82)';
  roundRect(ctx, x, y, w, h, 16);
  ctx.fill();
  ctx.strokeStyle = PALETTE.accent;
  ctx.lineWidth = 3;
  roundRect(ctx, x, y, w, h, 16);
  ctx.stroke();
}

function bigButton(ctx, label, x, y, w) {
  ctx.fillStyle = PALETTE.accent;
  roundRect(ctx, x, y, w, 52, 12);
  ctx.fill();
  ctx.fillStyle = '#2b1808';
  ctx.font = 'bold 22px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(label, x + w / 2, y + 34);
}

export function drawTitle(ctx, world) {
  ctx.fillStyle = 'rgba(43, 24, 8, 0.45)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  panel(ctx, 130, 62, 700, 400);
  ctx.fillStyle = PALETTE.accent;
  ctx.font = 'bold 62px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('FARMYARD DASH', VIEW_W / 2, 140);
  ctx.fillStyle = PALETTE.hudText;
  ctx.font = 'bold 21px sans-serif';
  ctx.fillText('A turkey escapes becoming Thanksgiving dinner.', VIEW_W / 2, 178);
  ctx.font = '18px sans-serif';
  ctx.fillText('Outrun the farmer. Dodge fences, hay bales and puddles.', VIEW_W / 2, 208);
  ctx.fillText('In the kitchen, jump the OVEN and time the CARVING KNIFE.', VIEW_W / 2, 234);
  ctx.fillText('Grab corn for points. Reach 1200 m and you are free.', VIEW_W / 2, 260);
  ctx.fillStyle = PALETTE.accent;
  ctx.font = 'bold 19px sans-serif';
  ctx.fillText('SPACE / CLICK — jump      DOWN — duck & slide', VIEW_W / 2, 306);
  ctx.fillText('R — restart      P — pause      M — mute', VIEW_W / 2, 332);
  bigButton(ctx, 'PRESS SPACE OR CLICK TO START', 250, 362, 460);
  ctx.fillStyle = PALETTE.hudText;
  ctx.font = '16px sans-serif';
  ctx.fillText(world.best > 0 ? `Best score: ${world.best}` : 'No best score yet — make this turkey fly!', VIEW_W / 2, 448);
  // The hero turkey, standing at the right edge looking back at the farmer.
  drawTurkey(ctx, world, 900, 512, 96);
}

export function drawPaused(ctx) {
  ctx.fillStyle = 'rgba(43, 24, 8, 0.55)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  panel(ctx, 280, 190, 400, 150);
  ctx.fillStyle = PALETTE.hudText;
  ctx.font = 'bold 40px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('PAUSED', VIEW_W / 2, 250);
  ctx.font = '18px sans-serif';
  ctx.fillText('Press P or click to keep running.', VIEW_W / 2, 292);
}

export function drawCaught(ctx, world) {
  ctx.fillStyle = 'rgba(60, 10, 5, 0.55)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  panel(ctx, 170, 96, 620, 330);
  ctx.fillStyle = '#ff8a7a';
  ctx.font = 'bold 54px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('CAUGHT!', VIEW_W / 2, 168);
  ctx.fillStyle = PALETTE.hudText;
  ctx.font = 'bold 23px sans-serif';
  ctx.fillText('Caught by the farmer! Thanksgiving dinner it is...', VIEW_W / 2, 210);
  ctx.font = 'bold 22px sans-serif';
  ctx.fillText(`Score ${world.score}   •   Distance ${Math.floor(world.distance)} m`, VIEW_W / 2, 258);
  ctx.fillText(`Corn grabbed: ${world.corn}   •   Best: ${Math.max(world.best, world.score)}`, VIEW_W / 2, 290);
  ctx.font = '18px sans-serif';
  ctx.fillText('The farmer was faster this time. Gobble again?', VIEW_W / 2, 322);
  bigButton(ctx, 'RUN AGAIN  (R / CLICK)', 280, 348, 400);
}

export function drawEscaped(ctx, world) {
  ctx.fillStyle = 'rgba(20, 50, 20, 0.5)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  panel(ctx, 150, 76, 660, 360);
  ctx.fillStyle = PALETTE.accent;
  ctx.font = 'bold 54px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('ESCAPED!', VIEW_W / 2, 148);
  ctx.fillStyle = PALETTE.hudText;
  ctx.font = 'bold 22px sans-serif';
  ctx.fillText('Escaped! Thanksgiving is safe... for now.', VIEW_W / 2, 190);
  ctx.font = 'bold 22px sans-serif';
  ctx.fillText(`Score ${world.score}   •   Distance ${Math.floor(world.distance)} m`, VIEW_W / 2, 238);
  ctx.fillText(`Corn grabbed: ${world.corn}   •   Best: ${Math.max(world.best, world.score)}`, VIEW_W / 2, 270);
  ctx.font = '18px sans-serif';
  ctx.fillText('The turkey lives to gobble another day.', VIEW_W / 2, 302);
  bigButton(ctx, 'RUN AGAIN  (R / CLICK)', 280, 352, 400);
}

export function renderFrame(ctx, world, scrollX) {
  ctx.clearRect(0, 0, VIEW_W, VIEW_H);
  ctx.save();
  if (world.time < world.shakeUntil && world.phase === 'playing') {
    const s = world.shakePower * (world.shakeUntil - world.time) / 0.35;
    ctx.translate((Math.random() - 0.5) * s * 2, (Math.random() - 0.5) * s * 2);
  }
  if (world.stage === 'kitchen') drawKitchenBackdrop(ctx, scrollX);
  else drawSky(ctx, world, scrollX);
  if (world.stage === 'farmyard') drawBarn(ctx, scrollX);
  drawGround(ctx, world, scrollX);
  for (const c of world.corns) drawCorn(ctx, c, world.time);
  for (const ob of world.obstacles) {
    if (ob.kind === 'fence') drawFence(ctx, ob.x, ob.w, ob.h);
    else if (ob.kind === 'hay') drawHayBale(ctx, ob.x, ob.w, ob.h);
    else if (ob.kind === 'puddle') drawPuddle(ctx, ob.x, ob.w, world.time);
    else if (ob.kind === 'washline') drawWashLine(ctx, ob.x, ob.w, world.time);
    else if (ob.kind === 'oven') drawOven(ctx, ob, world.time);
    else if (ob.kind === 'knife') drawKnife(ctx, ob);
  }
  drawFarmer(ctx, world);
  drawTurkey(ctx, world);
  ctx.restore();

  if (world.phase === 'playing' || world.phase === 'paused') drawHud(ctx, world);
  if (world.phase === 'title') drawTitle(ctx, world);
  else if (world.phase === 'paused') drawPaused(ctx);
  else if (world.phase === 'caught') drawCaught(ctx, world);
  else if (world.phase === 'escaped') drawEscaped(ctx, world);
}
