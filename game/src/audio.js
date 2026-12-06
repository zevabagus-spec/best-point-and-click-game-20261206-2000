// All sound is synthesised live with the Web Audio API: no audio files, no
// network, nothing to load. Every call is safe before the first user gesture
// (the context is created lazily and resumes on gesture) and safe when audio
// is unavailable at all.
let context = null;
let windNodes = null;

function ensureContext() {
  if (context) return context;
  try {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return null;
    context = new AudioContextClass();
  } catch {
    return null;
  }
  return context;
}

/** Resume the context from a user gesture; call from any click/key handler. */
export function unlockAudio() {
  const ctx = ensureContext();
  if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
  startWind();
}

function tone(frequency, duration, type, gainValue, when = 0) {
  const ctx = ensureContext();
  if (!ctx) return;
  try {
    const oscillator = ctx.createOscillator();
    const gain = ctx.createGain();
    const start = ctx.currentTime + when;
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, start);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(gainValue, start + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    oscillator.connect(gain);
    gain.connect(ctx.destination);
    oscillator.start(start);
    oscillator.stop(start + duration + 0.05);
  } catch {
    // Sound is garnish: never let it break the game.
  }
}

/** A short wooden click for hotspot presses. */
export function playClick() {
  tone(620, 0.07, 'triangle', 0.12);
  tone(310, 0.09, 'sine', 0.08, 0.01);
}

/** A bright two-note chime when an object joins the inventory. */
export function playPickup() {
  tone(880, 0.16, 'sine', 0.14);
  tone(1318, 0.28, 'sine', 0.12, 0.09);
}

/** A dull low thud for "that does not work here". */
export function playError() {
  tone(140, 0.18, 'sawtooth', 0.06);
}

/** The lamp catching: a soft whoosh up into a warm bell. */
export function playLampLit() {
  tone(220, 0.5, 'sine', 0.1);
  tone(330, 0.5, 'sine', 0.08, 0.08);
  tone(523, 0.7, 'sine', 0.12, 0.2);
  tone(784, 1.1, 'sine', 0.1, 0.35);
}

/** The harbour bell when the ship turns away: three slow tolls. */
export function playShipBell() {
  tone(392, 1.4, 'sine', 0.16);
  tone(392, 1.4, 'sine', 0.14, 1.5);
  tone(523, 1.8, 'sine', 0.14, 3.0);
}

/** Looping storm wind: filtered noise, quiet, started once. */
export function startWind() {
  const ctx = ensureContext();
  if (!ctx || windNodes) return;
  try {
    const length = ctx.sampleRate * 2;
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i += 1) data[i] = Math.random() * 2 - 1;
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.loop = true;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 420;
    const gain = ctx.createGain();
    gain.gain.value = 0.035;
    source.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    source.start();
    windNodes = { source, gain };
  } catch {
    windNodes = null;
  }
}
