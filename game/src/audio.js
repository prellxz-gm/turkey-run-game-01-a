// Farmyard Dash — synthesized sound effects. Every sound is built from
// oscillators in code; there are no audio files and no network requests.
// The context is created lazily on the first player gesture so browsers
// never block it, and everything degrades silently when audio is absent.
let ctx = null;
let muted = false;

export function unlockAudio() {
  if (ctx) {
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    return;
  }
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
  } catch {
    ctx = null;
  }
}

export function toggleMute() {
  muted = !muted;
  return muted;
}

export function isMuted() {
  return muted;
}

function tone(freq, dur, type, vol, slideTo, delay) {
  if (!ctx || muted) return;
  try {
    const t0 = ctx.currentTime + (delay || 0);
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t0 + dur);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(vol, t0 + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  } catch {
    // Audio is garnish; a failed blip must never break the run.
  }
}

function noiseBurst(dur, vol, delay) {
  if (!ctx || muted) return;
  try {
    const t0 = ctx.currentTime + (delay || 0);
    const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
    const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(vol, t0);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 900;
    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    src.start(t0);
  } catch {
    // See tone(): sound never breaks the game.
  }
}

export function playJump() {
  tone(280, 0.16, 'square', 0.10, 620);
}

export function playPickup() {
  tone(880, 0.09, 'sine', 0.14, 1320);
  tone(1320, 0.12, 'sine', 0.10, 1760, 0.06);
}

export function playHit() {
  noiseBurst(0.18, 0.22);
  tone(140, 0.22, 'sawtooth', 0.16, 55);
}

export function playGobble() {
  tone(320, 0.07, 'square', 0.08, 210);
  tone(300, 0.07, 'square', 0.08, 190, 0.09);
  tone(340, 0.09, 'square', 0.08, 230, 0.18);
}

export function playCaught() {
  tone(392, 0.22, 'triangle', 0.16, 370);
  tone(311, 0.22, 'triangle', 0.16, 294, 0.20);
  tone(233, 0.5, 'triangle', 0.18, 110, 0.40);
  noiseBurst(0.3, 0.12, 0.1);
}

export function playEscape() {
  const notes = [523, 659, 784, 1047];
  notes.forEach((n, i) => tone(n, 0.22, 'triangle', 0.14, n, i * 0.11));
  tone(1319, 0.5, 'sine', 0.12, 1319, 0.46);
}

export function playStageChange() {
  tone(523, 0.12, 'square', 0.09, 523);
  tone(784, 0.18, 'square', 0.09, 784, 0.1);
}
