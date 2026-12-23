/** All sound is synthesised or spoken by the browser: no audio files, no licences. */
let ctx: AudioContext | null = null;
let musicGain: GainNode;
let sfxGain: GainNode;
let timer = 0;

export function initAudio(music: number, sfx: number) {
  if (ctx) { void ctx.resume(); return; }
  const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  if (!AC) return;
  ctx = new AC();
  musicGain = ctx.createGain();
  sfxGain = ctx.createGain();
  musicGain.connect(ctx.destination);
  sfxGain.connect(ctx.destination);
  setVolumes(music, sfx);
  startAmbience();
}

export function setVolumes(music: number, sfx: number) {
  if (!ctx) return;
  musicGain.gain.value = music * 0.35;
  sfxGain.gain.value = sfx * 0.5;
}

function tone(out: GainNode, freq: number, at: number, len: number, type: OscillatorType = 'sine', peak = 0.5) {
  if (!ctx) return;
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type;
  o.frequency.value = freq;
  const t = ctx.currentTime + at;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(peak, t + Math.min(0.08, len / 4));
  g.gain.exponentialRampToValueAtTime(0.0001, t + len);
  o.connect(g).connect(out);
  o.start(t);
  o.stop(t + len + 0.05);
}

const play = (notes: number[], gap: number, len: number, type: OscillatorType = 'triangle') =>
  notes.forEach((n, i) => tone(sfxGain, n, i * gap, len, type, 0.4));

export const sfx = {
  click: () => play([520], 0, 0.08, 'sine'),
  good: () => play([660, 880], 0.09, 0.22),
  bad: () => play([220, 185], 0.12, 0.25, 'sine'),
  coin: () => play([990, 1320], 0.06, 0.15, 'square'),
  awaken: () => play([523, 659, 784, 1047, 1319], 0.1, 0.55),
  quest: () => play([392, 523, 659, 784], 0.14, 0.6),
  wisp: () => play([311, 233, 175], 0.1, 0.4, 'sawtooth'),
  // the race: short, so that they never cover the voice
  pearl: () => play([1175], 0, 0.07, 'sine'),
  bump: () => play([110, 82], 0.05, 0.16, 'triangle'),
  count: () => play([392], 0, 0.18),
  go: () => play([784, 1047], 0.05, 0.4),
};

/** Small sounds that tell where you are; called every few seconds, follows the music volume. */
export function ambience(zone: string | null, night: boolean, raining: boolean) {
  if (!ctx || ctx.state !== 'running') return;
  const chirp = (base: number, n: number, gap: number, len: number, peak: number, type: OscillatorType = 'sine') => {
    for (let i = 0; i < n; i++) tone(musicGain, base * (1 + (i % 2) * 0.12 + Math.random() * 0.04), i * gap, len, type, peak);
  };
  if (raining) return chirp(2600, 14, 0.07, 0.04, 0.03, 'triangle');
  if (night) return chirp(4200, 6, 0.09, 0.05, 0.05); // crickets
  if (zone === 'harbor' || zone === 'lighthouse') return chirp(880, 2, 0.35, 0.3, 0.07, 'sawtooth'); // gulls
  if (zone === 'forest' || zone === 'farm' || zone === null) return chirp(2000 + Math.random() * 900, 3, 0.13, 0.09, 0.09); // birds
  chirp(1320, 1, 0, 0.9, 0.04); // a distant bell in the village and town
}

function startAmbience() {
  if (!ctx) return;
  // surf: looped noise through a slowly swelling low-pass filter
  const buf = ctx.createBuffer(1, ctx.sampleRate * 4, ctx.sampleRate);
  const data = buf.getChannelData(0);
  let last = 0;
  for (let i = 0; i < data.length; i++) data[i] = last = (last + (Math.random() * 2 - 1) * 0.04) * 0.995;
  const src = ctx.createBufferSource();
  src.buffer = buf;
  src.loop = true;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 600;
  const lfo = ctx.createOscillator(), depth = ctx.createGain();
  lfo.frequency.value = 0.12;
  depth.gain.value = 250;
  lfo.connect(depth).connect(filter.frequency);
  lfo.start();
  const level = ctx.createGain();
  level.gain.value = 0.22;
  src.connect(filter).connect(level).connect(musicGain);
  src.start();

  // music: unhurried pentatonic phrases over a soft bass, never the same loop twice
  const scale = [262, 294, 330, 392, 440, 523, 587, 659];
  const roots = [131, 110, 87, 98];
  let bar = 0, step = 3;
  const playBar = () => {
    if (!ctx || ctx.state !== 'running') return;
    tone(musicGain, roots[bar % 4], 0, 3.8, 'sine', 0.3);
    for (let i = 0; i < 5; i++) {
      if (Math.random() < 0.3) continue;
      step = Math.max(0, Math.min(scale.length - 1, step + Math.floor(Math.random() * 5) - 2));
      tone(musicGain, scale[step], i * 0.75, 1.3, 'triangle', 0.13);
    }
    bar++;
  };
  clearInterval(timer);
  timer = window.setInterval(playBar, 3750);
}

// ---------- speech ----------

export const canSpeak = () => typeof speechSynthesis !== 'undefined' && speechSynthesis.getVoices().some((v) => v.lang.startsWith('en'));

if (typeof speechSynthesis !== 'undefined') speechSynthesis.getVoices();

export function say(text: string, rate = 0.9, voice?: number) {
  if (typeof speechSynthesis === 'undefined') return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  const voices = speechSynthesis.getVoices().filter((v) => v.lang.startsWith('en'));
  // ear training passes a number to rotate through the English voices the machine has
  u.voice = voice !== undefined && voices.length ? voices[voice % voices.length] : voices.find((v) => v.localService && v.lang === 'en-US') ?? voices.find((v) => v.lang === 'en-US') ?? voices[0] ?? null;
  u.lang = u.voice?.lang ?? 'en-US';
  u.rate = rate;
  speechSynthesis.speak(u);
}

interface Recognition {
  lang: string; interimResults: boolean; maxAlternatives: number;
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: (() => void) | null; onend: (() => void) | null;
  start(): void; abort(): void;
}
type RecognitionCtor = new () => Recognition;
const Ctor = (): RecognitionCtor | undefined => {
  const w = window as unknown as { SpeechRecognition?: RecognitionCtor; webkitSpeechRecognition?: RecognitionCtor };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition;
};
export const canRecognise = () => !!Ctor();

/** Resolves with every alternative heard; empty array on silence, refusal or error. */
export function listen(): Promise<string[]> {
  return new Promise((resolve) => {
    const C = Ctor();
    if (!C) return resolve([]);
    const r = new C();
    r.lang = 'en-US';
    r.interimResults = false;
    r.maxAlternatives = 4;
    let out: string[] = [];
    let done = false;
    const finish = () => { if (!done) { done = true; clearTimeout(limit); resolve(out); } };
    const limit = setTimeout(() => { r.abort(); finish(); }, 8000);
    r.onresult = (e) => { out = Array.from(e.results[0]).map((a) => a.transcript); };
    r.onerror = finish;
    r.onend = finish;
    try { r.start(); } catch { finish(); }
  });
}
