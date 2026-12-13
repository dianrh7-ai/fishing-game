// Tiny WebAudio synth: every sound is made here, no audio files.
// The context is created on the first user gesture and every call is
// wrapped so a silent or blocked environment can never break the game.

let ctx = null;
let muted = false;

export function setMuted(value) { muted = !!value; }
export function isMuted() { return muted; }

export function unlockAudio() {
  try {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) ctx = new AC();
    }
    if (ctx && ctx.state === "suspended") ctx.resume();
  } catch (err) { /* audio is decoration, never a blocker */ }
}

function tone(freq, dur, type = "sine", gain = 0.12, slideTo = null, delay = 0) {
  if (muted || !ctx) return;
  try {
    const t0 = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), t0 + dur);
    amp.gain.setValueAtTime(gain, t0);
    amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(amp).connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  } catch (err) { /* ignore */ }
}

function noiseBurst(dur, gain = 0.08, delay = 0) {
  if (muted || !ctx) return;
  try {
    const t0 = ctx.currentTime + delay;
    const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
    const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 900;
    const amp = ctx.createGain();
    amp.gain.setValueAtTime(gain, t0);
    amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(filter).connect(amp).connect(ctx.destination);
    src.start(t0);
  } catch (err) { /* ignore */ }
}

export const sfx = {
  cast() { tone(500, 0.28, "sine", 0.07, 1200); },
  splash() { noiseBurst(0.3, 0.12); tone(320, 0.18, "sine", 0.06, 140); },
  nibble() { tone(880, 0.07, "triangle", 0.06); },
  bite() { tone(1175, 0.12, "square", 0.07); tone(1568, 0.16, "square", 0.07, null, 0.1); },
  hook() { tone(660, 0.1, "triangle", 0.1, 990); noiseBurst(0.15, 0.08); },
  reelTick() { tone(1400 + Math.random() * 300, 0.03, "square", 0.018); },
  surge() { tone(220, 0.3, "sawtooth", 0.05, 110); },
  snap() { noiseBurst(0.12, 0.16); tone(900, 0.35, "sawtooth", 0.09, 90); },
  escape() { tone(520, 0.3, "triangle", 0.08, 240); },
  catchFish(big = false) {
    const notes = big ? [523, 659, 784, 1047, 1319] : [523, 659, 784, 1047];
    notes.forEach((n, i) => tone(n, 0.22, "triangle", 0.11, null, i * 0.09));
    noiseBurst(0.35, 0.07, 0.05);
  },
  coin() { tone(1568, 0.09, "square", 0.05); tone(2093, 0.14, "square", 0.05, null, 0.07); },
  buy() { tone(784, 0.1, "triangle", 0.1); tone(1175, 0.16, "triangle", 0.1, null, 0.08); },
  denied() { tone(196, 0.18, "square", 0.06, 147); },
  thunder() { noiseBurst(0.7, 0.16); tone(70, 0.8, "sawtooth", 0.07, 42); },
  rain() { noiseBurst(0.5, 0.05); tone(660, 0.2, "triangle", 0.05, 880); },
  quest() { [784, 988, 1175, 1568].forEach((n, i) => tone(n, 0.24, "triangle", 0.11, null, i * 0.09)); },
  boss() { [196, 196, 262, 392].forEach((n, i) => tone(n, 0.34, "sawtooth", 0.08, null, i * 0.17)); noiseBurst(0.5, 0.1, 0.1); },
  golden() { [1047, 1319, 1568, 2093].forEach((n, i) => tone(n, 0.3, "sine", 0.1, null, i * 0.1)); },
  end(win) {
    const notes = win ? [523, 659, 784, 1047, 784, 1047] : [392, 349, 330, 262];
    notes.forEach((n, i) => tone(n, 0.32, "triangle", 0.1, null, i * 0.16));
  },
};
