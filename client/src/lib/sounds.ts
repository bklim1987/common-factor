/**
 * Lightweight Web Audio SFX for Common Factor.
 * Tuned for ages ~10–12: playful sparkle, not babyish toys.
 * Versus: player1 → left channel, player2 → right channel.
 */

export type SoundSide = 'left' | 'right' | 'center';

let audioCtx: AudioContext | null = null;
let unlocked = false;

function getCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!Ctx) return null;
    audioCtx = new Ctx();
  }
  return audioCtx;
}

/** Call from a user gesture so browsers allow playback. */
export function unlockAudio(): void {
  const ctx = getCtx();
  if (!ctx) return;
  if (ctx.state === 'suspended') {
    void ctx.resume();
  }
  unlocked = true;
}

function ensureReady(): AudioContext | null {
  const ctx = getCtx();
  if (!ctx) return null;
  if (ctx.state === 'suspended') {
    void ctx.resume();
  }
  if (!unlocked && ctx.state !== 'running') return null;
  unlocked = true;
  return ctx;
}

function panValue(side: SoundSide = 'center'): number {
  if (side === 'left') return -1;
  if (side === 'right') return 1;
  return 0;
}

function createBus(ctx: AudioContext, side: SoundSide = 'center'): AudioNode {
  const pan = ctx.createStereoPanner();
  pan.pan.setValueAtTime(panValue(side), ctx.currentTime);
  pan.connect(ctx.destination);
  return pan;
}

function tone(
  ctx: AudioContext,
  dest: AudioNode,
  {
    freq,
    start,
    dur,
    type = 'sine',
    gain = 0.12,
    attack = 0.008,
    decay,
    detune = 0,
  }: {
    freq: number;
    start: number;
    dur: number;
    type?: OscillatorType;
    gain?: number;
    attack?: number;
    decay?: number;
    detune?: number;
  },
) {
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  if (detune) osc.detune.setValueAtTime(detune, start);

  const peak = Math.max(0.0001, gain);
  const release = decay ?? dur * 0.85;
  g.gain.setValueAtTime(0.0001, start);
  g.gain.exponentialRampToValueAtTime(peak, start + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, start + Math.max(attack + 0.01, release));

  osc.connect(g);
  g.connect(dest);
  osc.start(start);
  osc.stop(start + dur + 0.02);
}

function softNoiseBurst(
  ctx: AudioContext,
  dest: AudioNode,
  start: number,
  dur: number,
  gain = 0.04,
) {
  const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) {
    data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  }
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = 1800;
  filter.Q.value = 0.9;
  const g = ctx.createGain();
  g.gain.setValueAtTime(gain, start);
  g.gain.exponentialRampToValueAtTime(0.0001, start + dur);
  src.connect(filter);
  filter.connect(g);
  g.connect(dest);
  src.start(start);
  src.stop(start + dur + 0.02);
}

/** Soft “plink” when a number or multiplier lands in a circle. */
export function playPlace(side: SoundSide = 'center'): void {
  const ctx = ensureReady();
  if (!ctx) return;
  const bus = createBus(ctx, side);
  const t = ctx.currentTime;
  const base = 620 + Math.random() * 80;
  softNoiseBurst(ctx, bus, t, 0.04, 0.035);
  tone(ctx, bus, { freq: base, start: t, dur: 0.11, type: 'triangle', gain: 0.1, attack: 0.004, decay: 0.09 });
  tone(ctx, bus, { freq: base * 1.5, start: t + 0.012, dur: 0.09, type: 'sine', gain: 0.055, attack: 0.004, decay: 0.08 });
}

/** Bright “locked in” cue when one side finishes answering. */
export function playSubmit(side: SoundSide = 'center'): void {
  const ctx = ensureReady();
  if (!ctx) return;
  const bus = createBus(ctx, side);
  const t = ctx.currentTime;
  tone(ctx, bus, { freq: 523.25, start: t, dur: 0.12, type: 'triangle', gain: 0.11, decay: 0.1 });
  tone(ctx, bus, { freq: 659.25, start: t + 0.07, dur: 0.14, type: 'triangle', gain: 0.12, decay: 0.12 });
  tone(ctx, bus, { freq: 783.99, start: t + 0.14, dur: 0.18, type: 'sine', gain: 0.09, decay: 0.16 });
}

/** Short celebratory arpeggio when a winner is revealed. */
export function playWinner(side: SoundSide = 'center'): void {
  const ctx = ensureReady();
  if (!ctx) return;
  const bus = createBus(ctx, side);
  const t = ctx.currentTime;
  const notes = [523.25, 659.25, 783.99, 1046.5];
  notes.forEach((freq, i) => {
    const start = t + i * 0.09;
    tone(ctx, bus, { freq, start, dur: 0.28, type: 'triangle', gain: 0.11, decay: 0.24 });
    tone(ctx, bus, { freq: freq * 2, start, dur: 0.22, type: 'sine', gain: 0.035, decay: 0.2 });
  });
  softNoiseBurst(ctx, bus, t + 0.28, 0.08, 0.03);
}

/**
 * Friendly draw cue: same motif on both ears, slightly offset —
 * reads as “even” rather than a win fanfare.
 */
export function playDraw(): void {
  const ctx = ensureReady();
  if (!ctx) return;
  const left = createBus(ctx, 'left');
  const right = createBus(ctx, 'right');
  const t = ctx.currentTime;
  const motif = [392, 493.88, 587.33];

  motif.forEach((freq, i) => {
    const start = t + i * 0.1;
    tone(ctx, left, { freq, start, dur: 0.22, type: 'triangle', gain: 0.09, decay: 0.2 });
    tone(ctx, right, { freq, start: start + 0.035, dur: 0.22, type: 'triangle', gain: 0.09, decay: 0.2 });
  });
  softNoiseBurst(ctx, left, t + 0.28, 0.06, 0.025);
  softNoiseBurst(ctx, right, t + 0.3, 0.06, 0.025);
}

/** Gentler success for solo correct (centered). */
export function playSuccess(): void {
  const ctx = ensureReady();
  if (!ctx) return;
  const bus = createBus(ctx, 'center');
  const t = ctx.currentTime;
  tone(ctx, bus, { freq: 587.33, start: t, dur: 0.14, type: 'triangle', gain: 0.1, decay: 0.12 });
  tone(ctx, bus, { freq: 880, start: t + 0.1, dur: 0.22, type: 'sine', gain: 0.1, decay: 0.2 });
}

export function playerSide(player: 'player1' | 'player2'): SoundSide {
  return player === 'player1' ? 'left' : 'right';
}
